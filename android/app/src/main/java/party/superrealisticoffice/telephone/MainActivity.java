package party.superrealisticoffice.telephone;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        getWindow().getDecorView().setBackgroundColor(0xFF5D202C);      // plein ecran : autour de l'encoche, la couleur du jeu
    }
}
