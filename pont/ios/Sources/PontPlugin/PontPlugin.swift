import AVFoundation
import Capacitor
import CryptoKit
import Foundation
import UIKit

/// Partie native de la manette. Evenements : ouvert {id}, message {id, d}, ferme {id, raison}, son {d, hz}.
@objc(PontPlugin)
public class PontPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "PontPlugin"
    public let jsName = "Pont"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "connecter", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "envoyer", returnType: CAPPluginReturnNone),
        CAPPluginMethod(name: "fermer", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "ouvrirMicro", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "fermerMicro", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "vibrer", returnType: CAPPluginReturnNone),
        CAPPluginMethod(name: "eveiller", returnType: CAPPluginReturnPromise)
    ]
    private var lien: Lien?
    private let micro = Micro()

    // MARK: connexion au PC
    @objc func connecter(_ call: CAPPluginCall) {
        guard let texte = call.getString("url"), let url = URL(string: texte), url.scheme == "wss", let hote = url.host, Lien.local(hote),
              let empreinte = call.getString("empreinte"), empreinte.count == 43 else { return call.reject("adresse refusee") }
        let id = call.getInt("id") ?? 0
        DispatchQueue.main.async {
            self.lien?.fermer()
            self.lien = Lien(url: url, empreinte: empreinte) { [weak self] nom, donnees in
                var d = donnees; d["id"] = id
                self?.notifyListeners(nom, data: d)
            }
            call.resolve()
        }
    }

    @objc func envoyer(_ call: CAPPluginCall) {
        guard let d = call.getString("d") else { return }
        DispatchQueue.main.async { self.lien?.envoyer(d) }
    }

    @objc func fermer(_ call: CAPPluginCall) {
        DispatchQueue.main.async { self.lien?.fermer(); self.lien = nil; call.resolve() }
    }

    // MARK: micro
    @objc func ouvrirMicro(_ call: CAPPluginCall) {
        AVAudioSession.sharedInstance().requestRecordPermission { ok in
            DispatchQueue.main.async {
                guard ok else { return call.resolve(["ok": false]) }
                let pret = self.micro.ouvrir { [weak self] octets, hz in self?.notifyListeners("son", data: ["d": octets.base64EncodedString(), "hz": hz]) }
                call.resolve(["ok": pret])
            }
        }
    }

    @objc func fermerMicro(_ call: CAPPluginCall) {
        DispatchQueue.main.async { self.micro.fermer(); call.resolve() }
    }

    // MARK: vibrations et ecran
    /// motif : durees en ms, une vibration puis une pause, comme navigator.vibrate
    @objc func vibrer(_ call: CAPPluginCall) {
        let motif = call.getArray("motif", Double.self) ?? []
        DispatchQueue.main.async {
            var quand = 0.0
            for (i, ms) in motif.prefix(20).enumerated() {
                if i % 2 == 0 && ms > 0 {
                    let style: UIImpactFeedbackGenerator.FeedbackStyle = ms < 25 ? .light : ms < 60 ? .medium : .heavy
                    var t = 0.0
                    repeat {      // un choc dure peu : une longue vibration est une suite de chocs
                        DispatchQueue.main.asyncAfter(deadline: .now() + (quand + t) / 1000) { UIImpactFeedbackGenerator(style: style).impactOccurred() }
                        t += 70
                    } while t < min(ms, 1200)
                }
                quand += ms
            }
        }
    }

    @objc func eveiller(_ call: CAPPluginCall) {
        let oui = call.getBool("oui") ?? true
        DispatchQueue.main.async { UIApplication.shared.isIdleTimerDisabled = oui; call.resolve() }
    }
}

/// Une connexion wss. Le certificat du PC est fait maison : on n'accepte que celui dont l'empreinte etait dans le QR code.
final class Lien: NSObject, URLSessionWebSocketDelegate {
    private let empreinte: String
    private let dire: (String, [String: Any]) -> Void
    private var session: URLSession?
    private var tache: URLSessionWebSocketTask?
    private var fini = false

    init(url: URL, empreinte: String, dire: @escaping (String, [String: Any]) -> Void) {
        self.empreinte = empreinte
        self.dire = dire
        super.init()
        let c = URLSessionConfiguration.ephemeral
        c.timeoutIntervalForRequest = 8
        c.connectionProxyDictionary = [:]
        let s = URLSession(configuration: c, delegate: self, delegateQueue: .main)
        var q = URLRequest(url: url)
        q.setValue("https://\(url.host ?? ""):\(url.port ?? 443)", forHTTPHeaderField: "Origin")
        let t = s.webSocketTask(with: q)
        t.maximumMessageSize = 4 << 20
        session = s
        tache = t
        t.resume()
    }

    /// Seulement un PC du meme reseau
    static func local(_ h: String) -> Bool {
        let p = h.split(separator: ".", omittingEmptySubsequences: false).compactMap { Int($0) }
        guard p.count == 4, p.allSatisfy({ (0...255).contains($0) }) else { return false }
        return p[0] == 10 || p[0] == 127 || (p[0] == 172 && (16...31).contains(p[1])) || (p[0] == 192 && p[1] == 168) || (p[0] == 169 && p[1] == 254) || (p[0] == 100 && (64...127).contains(p[1]))
    }

    func envoyer(_ d: String) {
        tache?.send(.string(d)) { [weak self] e in if let e { DispatchQueue.main.async { self?.finir(e.localizedDescription) } } }
    }

    func fermer() {
        fini = true
        tache?.cancel(with: .normalClosure, reason: nil)
        session?.invalidateAndCancel()
    }

    private func finir(_ raison: String) {
        if fini { return }
        fini = true
        session?.invalidateAndCancel()
        dire("ferme", ["raison": raison])
    }

    private func ecouter() {
        tache?.receive { [weak self] r in
            DispatchQueue.main.async {
                guard let self, !self.fini else { return }
                switch r {
                case .success(let m):
                    if case .string(let d) = m { self.dire("message", ["d": d]) }
                    self.ecouter()
                case .failure(let e): self.finir(e.localizedDescription)
                }
            }
        }
    }

    func urlSession(_ session: URLSession, webSocketTask: URLSessionWebSocketTask, didOpenWithProtocol p: String?) {
        dire("ouvert", [:])
        ecouter()
    }

    func urlSession(_ session: URLSession, webSocketTask: URLSessionWebSocketTask, didCloseWith code: URLSessionWebSocketTask.CloseCode, reason: Data?) {
        finir("ferme \(code.rawValue)")
    }

    func urlSession(_ session: URLSession, task: URLSessionTask, didCompleteWithError error: Error?) {
        finir(error?.localizedDescription ?? "fin")
    }

    func urlSession(_ session: URLSession, didReceive defi: URLAuthenticationChallenge, completionHandler rendre: @escaping (URLSession.AuthChallengeDisposition, URLCredential?) -> Void) {
        guard defi.protectionSpace.authenticationMethod == NSURLAuthenticationMethodServerTrust, let confiance = defi.protectionSpace.serverTrust,
              let feuille = (SecTrustCopyCertificateChain(confiance) as? [SecCertificate])?.first else { return rendre(.cancelAuthenticationChallenge, nil) }
        let e = Data(SHA256.hash(data: SecCertificateCopyData(feuille) as Data)).base64EncodedString()
            .replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
        if e == empreinte { rendre(.useCredential, URLCredential(trust: confiance)) } else { rendre(.cancelAuthenticationChallenge, nil) }
    }
}

/// Son brut du micro (sans reduction de bruit : elle efface les souffles), en 16 kHz mono 16 bits. Rien n'est enregistre ni envoye au PC : la page n'en tire qu'un niveau.
final class Micro {
    private var moteur: AVAudioEngine?

    func ouvrir(_ dire: @escaping (Data, Double) -> Void) -> Bool {
        fermer()
        let s = AVAudioSession.sharedInstance()
        do {
            try s.setCategory(.playAndRecord, mode: .measurement, options: [.mixWithOthers, .defaultToSpeaker])
            try s.setPreferredIOBufferDuration(0.02)
            try s.setActive(true)
        } catch { return false }
        let m = AVAudioEngine(), entree = m.inputNode, venu = entree.outputFormat(forBus: 0)
        guard venu.sampleRate > 0, venu.channelCount > 0, let voulu = AVAudioFormat(commonFormat: .pcmFormatInt16, sampleRate: 16000, channels: 1, interleaved: true),
              let conv = AVAudioConverter(from: venu, to: voulu) else { return false }
        entree.installTap(onBus: 0, bufferSize: AVAudioFrameCount(venu.sampleRate * 0.04), format: venu) { b, _ in
            let place = AVAudioFrameCount(Double(b.frameLength) * 16000 / venu.sampleRate) + 32
            guard let o = AVAudioPCMBuffer(pcmFormat: voulu, frameCapacity: place) else { return }
            var donne = false
            conv.convert(to: o, error: nil) { _, etat in
                if donne { etat.pointee = .noDataNow; return nil }
                donne = true
                etat.pointee = .haveData
                return b
            }
            guard o.frameLength > 0, let p = o.int16ChannelData else { return }
            dire(Data(bytes: p[0], count: Int(o.frameLength) * 2), 16000)
        }
        m.prepare()
        do { try m.start() } catch { entree.removeTap(onBus: 0); return false }
        moteur = m
        return true
    }

    func fermer() {
        guard let m = moteur else { return }
        m.inputNode.removeTap(onBus: 0)
        m.stop()
        moteur = nil
        try? AVAudioSession.sharedInstance().setCategory(.ambient, mode: .default)
    }
}
