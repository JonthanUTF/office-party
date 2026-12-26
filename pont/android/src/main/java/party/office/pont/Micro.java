package party.office.pont;

import android.annotation.SuppressLint;
import android.content.Context;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import android.util.Base64;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;

/** Son brut du micro (sans reduction de bruit : elle efface les souffles), en 16 kHz mono 16 bits. Rien n'est enregistre ni envoye au PC : la page n'en tire qu'un niveau. */
final class Micro {

    interface Dire {
        void dire(String d, int hz);
    }

    private static final int HZ = 16000;
    private static final int BLOC = 640; // 40 ms
    private volatile Thread fil;

    @SuppressLint("MissingPermission")
    synchronized boolean ouvrir(Context c, Dire dire) {
        fermer();
        AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        boolean brut = am != null && "true".equals(am.getProperty(AudioManager.PROPERTY_SUPPORT_AUDIO_SOURCE_UNPROCESSED));
        int source = brut ? MediaRecorder.AudioSource.UNPROCESSED : MediaRecorder.AudioSource.VOICE_RECOGNITION;
        int min = AudioRecord.getMinBufferSize(HZ, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
        AudioRecord r;
        try {
            r = new AudioRecord(source, HZ, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, Math.max(min, BLOC * 4));
            if (r.getState() != AudioRecord.STATE_INITIALIZED) {
                r.release();
                return false;
            }
            r.startRecording();
        } catch (IllegalArgumentException | IllegalStateException | SecurityException e) {
            return false;
        }
        Thread t = new Thread(() -> {
            short[] b = new short[BLOC];
            while (fil == Thread.currentThread()) {
                int n = r.read(b, 0, BLOC);
                if (n <= 0) break;
                ByteBuffer o = ByteBuffer.allocate(n * 2).order(ByteOrder.LITTLE_ENDIAN);
                o.asShortBuffer().put(b, 0, n);
                dire.dire(Base64.encodeToString(o.array(), Base64.NO_WRAP), HZ);
            }
            try {
                r.stop();
            } catch (IllegalStateException ignore) {}
            r.release();
        }, "micro");
        fil = t;
        t.start();
        return true;
    }

    synchronized void fermer() {
        Thread t = fil;
        fil = null;
        if (t != null) try {
            t.join(300);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
