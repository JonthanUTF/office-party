#!/bin/bash
# Lance dans l'Android simule. 10.0.2.2 = la machine qui heberge le simulateur (une adresse locale, acceptee par l'app).
A=party.superrealisticoffice.telephone; D=sortie/essai; mkdir -p $D; KO=0
v() { if [ "$2" = 0 ]; then echo "ok    $1"; else echo "ECHEC $1"; KO=1; fi; }
E=$(openssl x509 -in /tmp/pc/cert.pem -outform DER | openssl dgst -sha256 -binary | base64 | tr '+/' '-_' | tr -d '=')
node test/faux-pc.cjs /tmp/pc 8443 $D/pc.log & PC=$!
lien() { adb shell am start -W -a android.intent.action.VIEW -d "'officeparty://j?a=10.0.2.2:8443&e=$1'" $A >/dev/null; }
adb install -r sortie/OfficeParty.apk; v "installation" $?
adb logcat -c
adb shell am start -W -n $A/.MainActivity; sleep 12; adb exec-out screencap -p > $D/1_accueil.png
adb shell pidof $A >/dev/null; v "l'app s'ouvre et reste ouverte" $?
FAUX=$(printf 'x%.0s' $(seq 43)); lien $FAUX; sleep 9; adb exec-out screencap -p > $D/2_mauvais_pc.png
! grep -q RECU $D/pc.log; v "mauvaise empreinte : rien n'est envoye" $?
lien $E; sleep 10; adb exec-out screencap -p > $D/3_bon_pc.png
grep -q 'OUVERT /ws?app=' $D/pc.log; v "bonne empreinte : connexion" $?
grep -q '"t":"bonjour"' $D/pc.log; v "l'app dit bonjour" $?
adb logcat -d > $D/logcat.txt; ! grep -q 'FATAL EXCEPTION' $D/logcat.txt; v "aucun plantage" $?
grep -E 'Capacitor/Console.*(E |Error)|FATAL' -A3 $D/logcat.txt | head -30
cat $D/pc.log | cut -c1-200; adb shell input keyevent KEYCODE_HOME; adb shell am force-stop $A; adb shell am start -W -n $A/.MainActivity >/dev/null; sleep 6; adb exec-out screencap -p > $D/4_retour.png
kill $PC; exit $KO
