package party.superrealisticoffice.telephone;

import android.os.Bundle;
import android.view.View;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // plein ecran : autour de l'encoche, la couleur de la table (les vieux moteurs web laissent une bande, blanche sinon)
        getWindow().getDecorView().setBackgroundColor(0xFFCF8848);
        ((View) getBridge().getWebView().getParent()).setBackgroundColor(0xFFCF8848);
    }
}
