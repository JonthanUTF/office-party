# Office Party : la manette

Application iPhone et Android de **Ultimate Super Realistic Office Simulator Party Game**. Le jeu tourne sur un PC ; le téléphone sert de manette, sur le même Wi-Fi.

- `www/` : les écrans, copiés depuis le jeu par `npm run ecrans` (ne pas modifier ici).
- `src/` : l'accueil et le scan du QR code. `pont/` : la partie native (connexion, micro, vibrations).
- Chaque envoi sur `main` fabrique l'APK Android (onglet Releases) et l'app iPhone (TestFlight).
- Aucune donnée personnelle n'est collectée. Le micro et la caméra ne servent que pendant les mini-jeux qui les demandent.
