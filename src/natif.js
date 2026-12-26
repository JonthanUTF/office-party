// Debut de l'application : trouver le PC (QR code), puis lancer la manette (/app.js) avec une connexion, un micro et des vibrations natifs.
import { App } from '@capacitor/app';
import { CapacitorBarcodeScanner, CapacitorBarcodeScannerTypeHint } from '@capacitor/barcode-scanner';
import { Pont } from '../pont/dist/index.js';
import { lireAdresse } from './adresse.js';
import { Demo } from './demo.js';

let echec = '';
const lire = () => { try { return lireAdresse(localStorage.getItem('upg_pc') || ''); } catch { return null; } };
let demo = false, pc = lire(), numero = 0, lancee = false, lanceeA = 0, premier = true, depuis = 0; const prises = new Map();

// ---------------------------------------------------------------- une prise se comporte comme un WebSocket du navigateur
class Prise {
  constructor() {
    this.readyState = 0; this.id = ++numero; prises.set(this.id, this);
    Pont.connecter({ id: this.id, url: `wss://${pc.hote}/ws${MARQUE && '?app=' + MARQUE}`, empreinte: pc.empreinte }).catch(e => fermee(this, String(e)));
  }
  send(d) { if (this.readyState === 1) Pont.envoyer({ d }); }
  close() { if (this.readyState > 1) return; this.readyState = 3; prises.delete(this.id); if (this.id === numero) Pont.fermer(); }
}
function fermee(s) { if (s.readyState === 3) return; s.readyState = 3; prises.delete(s.id); depuis = depuis || Date.now(); if (s.onclose) s.onclose({}); }
Pont.addListener('ouvert', ({ id }) => { const s = prises.get(id); if (!s) return; s.readyState = 1; depuis = 0; echec = ''; secours.hidden = panne.hidden = true; if (s.onopen) s.onopen({}); });
Pont.addListener('message', ({ id, d }) => { if (d === '{"t":"version"}') { vieille.hidden = false; setTimeout(() => { vieille.hidden = true; }, 9000); return; } const s = prises.get(id); if (s && s.onmessage) s.onmessage({ data: d }); });
Pont.addListener('ferme', ({ id, raison }) => { const s = prises.get(id); if (!s) return; if (!s.readyState) { echec = String(raison || ''); expliquer(); } fermee(s); });

let ecoute = null;
Pont.addListener('son', ({ d, hz }) => { if (!ecoute) return; const b = atob(d), o = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); ecoute(new Int16Array(o.buffer), hz); });
window.NATIF = {
  prise: () => demo ? new Demo() : new Prise(),
  /** Donne le son brut a f(Int16Array, hz) ; rend de quoi arreter, ou null si refuse */
  micro: async f => { ecoute = f; const { ok } = await Pont.ouvrirMicro(); if (!ok) { ecoute = null; return null; } return () => { ecoute = null; Pont.fermerMicro(); }; }
};
Object.defineProperty(navigator, 'vibrate', { configurable: true, value: m => { Pont.vibrer({ motif: [].concat(m) }); return true; } });      // l'iPhone n'a pas de vibration dans une page

// ---------------------------------------------------------------- accueil
const el = (n, p = {}, ...e) => { const x = Object.assign(document.createElement(n), p); x.append(...e); return x; };
const dit = el('p', { id: 'acc_dit' }), scan = el('button', { type: 'button', className: 'gros' }, 'Scanner le QR code'), encore = el('button', { type: 'button', className: 'gros second' }, 'Rejoindre la dernière partie'), seul = el('button', { type: 'button', id: 'seul' }, 'Essayer sans PC');
const accueil = el('section', { id: 'accueil' }, el('h1', { className: 'titre' }, el('img', { src: '/jeux/ui/logo.webp', alt: 'Ultimate super realistic office simulator party game' })), el('div', { className: 'bas' }, dit, scan, encore, seul));
const secours = el('button', { type: 'button', id: 'changer', hidden: true }, 'Changer de partie'); const vieille = el('button', { type: 'button', id: 'vieille', hidden: true, onclick: () => { vieille.hidden = true; } }, "L'app et le jeu n'ont pas la même version. Si ça bloque, mets l'app à jour."); const panne = el('section', { id: 'panne', hidden: true }), panneDit = el('p'), panneDetail = el('small'); panne.append(panneDit, panneDetail); document.body.append(accueil, secours, vieille, panne);
/** Le PC ne repond pas : dire quoi verifier, et la raison exacte en petit (a lire au developpeur) */
function expliquer() {
  if (!depuis || Date.now() - depuis < 6000 || demo || !accueil.hidden) { panne.hidden = true; return; }
  panneDit.textContent = /empreinte|PC du QR|CertificateException|certificat/i.test(echec) ? "Ce QR code n'est plus le bon. Appuie sur « Changer de partie » et scanne celui affiché en ce moment sur la télé." : "Le PC ne répond pas. Mets le téléphone sur le même Wi-Fi que le PC (pas un Wi-Fi invité), coupe le VPN s'il y en a un, et garde le jeu ouvert.";
  panneDetail.textContent = `${pc ? pc.hote : ''} ${echec || 'aucune réponse'}`.trim(); panne.hidden = false;
}
function montrer(texte = '', erreur = false) { panne.hidden = true; accueil.hidden = false; secours.hidden = true; encore.hidden = !pc; dit.textContent = texte || 'Lance le jeu sur le PC, puis scanne le code affiché sur la télé.'; dit.classList.toggle('erreur', erreur); }
/** L'adresse vient d'un QR code ou d'un lien : elle est controlee avant de servir */
function choisir(texte) {
  const a = lireAdresse(texte); if (!a) return montrer("Ce n'est pas le QR code du jeu. Scanne celui affiché sur la télé.", true);
  const change = !pc || pc.hote !== a.hote || pc.empreinte !== a.empreinte; pc = a; localStorage.setItem('upg_pc', texte); jouer(change);
}
async function jouer(change) {
  accueil.hidden = true; depuis = Date.now(); echec = ''; Pont.eveiller({ oui: true });
  if (lancee) { if (change || demo || (!prises.size && Date.now() - lanceeA > 4000)) location.reload(); return; }      // la page repart de zero sur le nouveau PC
  lancee = true; lanceeA = Date.now(); await import('/app.js');
}
scan.onclick = async () => {
  scan.disabled = true;
  try { const r = await CapacitorBarcodeScanner.scanBarcode({ hint: CapacitorBarcodeScannerTypeHint.QR_CODE, scanInstructions: 'Vise le QR code de la télé', scanButton: false }); if (r.ScanResult) choisir(r.ScanResult); }
  catch (e) { if (!/cancel|annul/i.test(String(e && e.message))) montrer("La caméra n'a pas pu s'ouvrir. Autorise-la dans les réglages du téléphone.", true); }
  scan.disabled = false;
};
seul.onclick = () => { demo = true; document.body.append(el('button', { type: 'button', id: 'quitter', onclick: () => secours.onclick() }, 'Quitter')); jouer(false); };
encore.onclick = () => jouer(false);
secours.onclick = () => { sessionStorage.setItem('upg_accueil', '1'); location.reload(); };
setInterval(() => { secours.hidden = !(!demo && lancee && accueil.hidden && depuis && Date.now() - depuis > 6000); expliquer(); }, 500);      // PC introuvable : on peut revenir a l'accueil
App.addListener('appUrlOpen', ({ url }) => choisir(url)); App.addListener('backButton', () => App.minimizeApp());

const lien = premier && !sessionStorage.getItem('upg_lien') ? await App.getLaunchUrl().catch(() => null) : null; premier = false;
if (lien && lien.url) { sessionStorage.setItem('upg_lien', '1'); choisir(lien.url); }
else if (pc && !sessionStorage.getItem('upg_accueil') && sessionStorage.getItem('upg_direct')) jouer(false);
else { sessionStorage.removeItem('upg_accueil'); montrer(); }
sessionStorage.setItem('upg_direct', '1');
