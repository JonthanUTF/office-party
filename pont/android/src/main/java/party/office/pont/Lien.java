package party.office.pont;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.LinkProperties;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.RouteInfo;
import android.util.Base64;
import java.net.InetAddress;
import java.net.Proxy;
import java.net.URI;
import java.security.MessageDigest;
import java.security.cert.CertificateException;
import java.security.cert.X509Certificate;
import java.util.concurrent.TimeUnit;
import javax.net.ssl.SSLContext;
import javax.net.ssl.TrustManager;
import javax.net.ssl.X509TrustManager;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import okhttp3.WebSocket;
import okhttp3.WebSocketListener;

/** Une connexion wss. Le certificat du PC est fait maison : on n'accepte que celui dont l'empreinte etait dans le QR code. */
final class Lien extends WebSocketListener {

    interface Dire {
        void dire(String nom, String cle, String valeur);
    }

    private final Dire dire;
    private OkHttpClient client;
    private WebSocket ws;
    private boolean fini = false;

    /** Le reseau (Wi-Fi ou cable) qui mene au PC. Sans ca, un telephone avec un VPN, ou qui prefere la 4G, cherche le PC sur Internet et attend sans fin. */
    static Network reseau(Context c, String hote) {
        try {
            ConnectivityManager m = (ConnectivityManager) c.getSystemService(Context.CONNECTIVITY_SERVICE);
            InetAddress a = InetAddress.getByName(hote); // deja une adresse en chiffres : aucune recherche de nom
            for (Network n : m.getAllNetworks()) {
                NetworkCapabilities q = m.getNetworkCapabilities(n);
                LinkProperties l = m.getLinkProperties(n);
                if (q == null || l == null || q.hasTransport(NetworkCapabilities.TRANSPORT_VPN)) continue;
                if (!q.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) && !q.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET)) continue;
                for (RouteInfo r : l.getRoutes()) if (!r.isDefaultRoute() && r.matches(a)) return n;
            }
        } catch (Exception ignore) {}
        return null;
    }

    Lien(URI u, String empreinte, Network reseau, Dire dire) {
        this.dire = dire;
        try {
            X509TrustManager m = new X509TrustManager() {
                @Override
                public void checkClientTrusted(X509Certificate[] c, String t) throws CertificateException {
                    throw new CertificateException("refuse");
                }

                @Override
                public void checkServerTrusted(X509Certificate[] c, String t) throws CertificateException {
                    try {
                        byte[] h = MessageDigest.getInstance("SHA-256").digest(c[0].getEncoded());
                        String e = Base64.encodeToString(h, Base64.URL_SAFE | Base64.NO_PADDING | Base64.NO_WRAP);
                        if (!e.equals(empreinte)) throw new CertificateException("ce n'est pas le PC du QR code");
                    } catch (java.security.NoSuchAlgorithmException e) {
                        throw new CertificateException(e);
                    }
                }

                @Override
                public X509Certificate[] getAcceptedIssuers() {
                    return new X509Certificate[0];
                }
            };
            SSLContext s = SSLContext.getInstance("TLS");
            s.init(null, new TrustManager[] { m }, null);
            OkHttpClient.Builder k = new OkHttpClient.Builder()
                .sslSocketFactory(s.getSocketFactory(), m)
                .hostnameVerifier((hote, session) -> hote.equals(u.getHost())) // l'identite est deja prouvee par l'empreinte
                .proxy(Proxy.NO_PROXY)
                .connectTimeout(6, TimeUnit.SECONDS);
            if (reseau != null) k.socketFactory(reseau.getSocketFactory());
            client = k.build();
            Request q = new Request.Builder().url(u.toString()).header("Origin", "https://" + u.getHost() + ":" + u.getPort()).build();
            ws = client.newWebSocket(q, this);
        } catch (Exception e) {
            finir(String.valueOf(e.getMessage()));
        }
    }

    /** Seulement un PC du meme reseau */
    static boolean local(String h) {
        if (h == null) return false;
        String[] s = h.split("\\.", -1);
        if (s.length != 4) return false;
        int[] p = new int[4];
        try {
            for (int i = 0; i < 4; i++) {
                p[i] = Integer.parseInt(s[i]);
                if (p[i] < 0 || p[i] > 255) return false;
            }
        } catch (NumberFormatException e) {
            return false;
        }
        return (
            p[0] == 10 ||
            p[0] == 127 ||
            (p[0] == 172 && p[1] >= 16 && p[1] <= 31) ||
            (p[0] == 192 && p[1] == 168) ||
            (p[0] == 169 && p[1] == 254) ||
            (p[0] == 100 && p[1] >= 64 && p[1] <= 127)
        );
    }

    void envoyer(String d) {
        if (ws != null) ws.send(d);
    }

    synchronized void fermer() {
        if (fini) return;
        fini = true;
        if (ws != null && !ws.close(1000, null)) ws.cancel();
        if (client != null) client.dispatcher().executorService().shutdown();
    }

    private synchronized void finir(String raison) {
        if (fini) return;
        fini = true;
        if (client != null) client.dispatcher().executorService().shutdown();
        dire.dire("ferme", "raison", raison);
    }

    @Override
    public synchronized void onOpen(WebSocket w, Response r) {
        if (!fini) dire.dire("ouvert", null, null);
    }

    @Override
    public synchronized void onMessage(WebSocket w, String d) {
        if (!fini) dire.dire("message", "d", d);
    }

    @Override
    public void onClosing(WebSocket w, int code, String raison) {
        w.close(1000, null);
        finir("ferme " + code);
    }

    @Override
    public void onFailure(WebSocket w, Throwable e, Response r) {
        Throwable c = e;
        while (c.getCause() != null && c.getCause() != c) c = c.getCause();
        finir((r != null ? "HTTP " + r.code() + " " : "") + c.getClass().getSimpleName() + " " + c.getMessage());
    }
}
