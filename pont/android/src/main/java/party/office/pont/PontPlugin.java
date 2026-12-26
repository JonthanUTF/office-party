package party.office.pont;

import android.Manifest;
import android.content.Context;
import android.net.Network;
import android.os.Handler;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.WindowManager;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.net.URI;

/** Partie native de la manette. Evenements : ouvert {id}, message {id, d}, ferme {id, raison}, son {d, hz}. */
@CapacitorPlugin(name = "Pont", permissions = @Permission(alias = "micro", strings = { Manifest.permission.RECORD_AUDIO }))
public class PontPlugin extends Plugin {

    private final Handler fil = new Handler(Looper.getMainLooper());
    private final Micro micro = new Micro();
    private Lien lien;
    private boolean parLeWifi = true; // un essai sur deux sans forcer le reseau, au cas ou

    @PluginMethod
    public void connecter(PluginCall call) {
        String url = call.getString("url", ""), empreinte = call.getString("empreinte", "");
        int id = call.getInt("id", 0);
        URI u;
        try {
            u = new URI(url);
        } catch (Exception e) {
            call.reject("adresse refusee");
            return;
        }
        if (!"wss".equals(u.getScheme()) || !Lien.local(u.getHost()) || empreinte.length() != 43) {
            call.reject("adresse refusee");
            return;
        }
        fil.post(() -> {
            if (lien != null) lien.fermer();
            Network reseau = parLeWifi ? Lien.reseau(getContext(), u.getHost()) : null;
            parLeWifi = !parLeWifi;
            lien = new Lien(u, empreinte, reseau, (nom, cle, valeur) ->
                fil.post(() -> {
                    if ("ouvert".equals(nom)) parLeWifi = reseau != null; // ce chemin marche : on le garde
                    JSObject o = new JSObject();
                    o.put("id", id);
                    if (cle != null) o.put(cle, valeur);
                    notifyListeners(nom, o);
                })
            );
            call.resolve();
        });
    }

    @PluginMethod(returnType = PluginMethod.RETURN_NONE)
    public void envoyer(PluginCall call) {
        String d = call.getString("d");
        fil.post(() -> {
            if (lien != null && d != null) lien.envoyer(d);
        });
    }

    @PluginMethod
    public void fermer(PluginCall call) {
        fil.post(() -> {
            if (lien != null) lien.fermer();
            lien = null;
            call.resolve();
        });
    }

    @PluginMethod
    public void ouvrirMicro(PluginCall call) {
        if (getPermissionState("micro") != PermissionState.GRANTED) requestPermissionForAlias("micro", call, "microDemande");
        else demarrerMicro(call);
    }

    @PermissionCallback
    private void microDemande(PluginCall call) {
        if (getPermissionState("micro") == PermissionState.GRANTED) demarrerMicro(call);
        else call.resolve(new JSObject().put("ok", false));
    }

    private void demarrerMicro(PluginCall call) {
        boolean ok = micro.ouvrir(getContext(), (d, hz) -> {
            JSObject o = new JSObject();
            o.put("d", d);
            o.put("hz", hz);
            notifyListeners("son", o);
        });
        call.resolve(new JSObject().put("ok", ok));
    }

    @PluginMethod
    public void fermerMicro(PluginCall call) {
        micro.fermer();
        call.resolve();
    }

    /** motif : durees en ms, une vibration puis une pause, comme navigator.vibrate */
    @PluginMethod(returnType = PluginMethod.RETURN_NONE)
    public void vibrer(PluginCall call) {
        JSArray a = call.getArray("motif");
        Vibrator v = (Vibrator) getContext().getSystemService(Context.VIBRATOR_SERVICE);
        if (a == null || a.length() == 0 || v == null || !v.hasVibrator()) return;
        int n = Math.min(a.length(), 20);
        long total = 0;
        long[] t = new long[n + 1];
        for (int i = 0; i < n; i++) {
            t[i + 1] = Math.max(0, Math.min(1200, a.optLong(i, 0)));
            total += t[i + 1];
        }
        if (total == 0) v.cancel();
        else v.vibrate(VibrationEffect.createWaveform(t, -1));
    }

    @PluginMethod
    public void eveiller(PluginCall call) {
        boolean oui = Boolean.TRUE.equals(call.getBoolean("oui", true));
        getActivity().runOnUiThread(() -> {
            if (oui) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            call.resolve();
        });
    }

    @Override
    protected void handleOnDestroy() {
        micro.fermer();
        if (lien != null) lien.fermer();
    }
}
