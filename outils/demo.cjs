// Enregistre, depuis le VRAI jeu, ce que recoit un telephone sur quelques mini-jeux : sert au mode « Essayer sans PC » (src/demo.js). node outils/demo.cjs [port]
const path = require('path'), fs = require('fs'), M = path.join(__dirname, '../../node/node_modules/'), WebSocket = require(M + 'ws'), { lancerJeu, dors } = require('../../node/test/outils'), port = +(process.argv[2] || 9871);
const CODES = (process.argv[3] || 'M09-1,M01-1,M03-4,M12-1,M14-1').split(',');
async function un(code, port) {
  const jeu = await lancerJeu({ port, options: ['--essai-jeux', '--jeu=' + code, '--seul'] }), vu = {}; let salut = null, ws = [];
  try {
    const url = (await jeu.jusqua(x => x.url, 25000)).url; ws = ['Lou', 'Sam'].map((nom, i) => { const w = new WebSocket(url.replace('https', 'wss') + 'ws', { rejectUnauthorized: false, origin: url.slice(0, -1) }), dit = o => w.send(JSON.stringify(o)); let saute = false, pret = false;
      w.on('open', () => { dit({ t: 'bonjour', jeton: '', config: { nom } }); setTimeout(() => dit({ t: 'pret', v: true }), 300); });
      w.on('message', d => { const m = JSON.parse(d); if (m.t === 'salut' && !i) salut = m; const j = m.t === 'etat' && m.jeu; if (!j) return; if (j.guide && !saute) { saute = true; dit({ t: 'guide', q: 'passer' }); } if (j.essai && !pret) { pret = true; setTimeout(() => dit({ t: 'pret_jeu', v: true }), 700); } if (i) return; const e = j.essai ? 'essai' : j.etape; if (!vu[e] && !(e === 'presentation')) vu[e] = { ...m, jeu: j }; }); return w; });
    await jeu.jusqua(x => x.peut_lancer && x.joueurs.length === 2, 15000); await jeu.cmd('lancer');
    for (let k = 0; k < 400 && !vu.jeu; k++) await dors(100); await dors(1500); await jeu.cmd('mj finir'); for (let k = 0; k < 200 && !vu.podium; k++) await dors(100);
  } catch (e) { console.log('ECHEC', code, e.message.slice(0, 200)); }
  ws.forEach(w => w.close()); await jeu.fermer(); console.log(code, Object.keys(vu).join(' ')); return { code, vu, salut };
}
(async () => {
  const r = []; for (let i = 0; i < CODES.length; i += 3) r.push(...await Promise.all(CODES.slice(i, i + 3).map((c, k) => un(c, port + (i + k) * 3))));
  const s = r.find(x => x.salut).salut; delete s.jeton; s.config.nom = ''; const etat = r[0].vu.essai; const base = { ...etat }; delete base.jeu;
  fs.writeFileSync(path.join(__dirname, '../src/demo.json'), JSON.stringify({ salut: s, etat: base, jeux: r.map(x => Object.fromEntries(['essai', 'compte', 'jeu', 'podium'].map(k => [k, x.vu[k] && x.vu[k].jeu]))) }, null, 1)); console.log('ecrit'); process.exit(0);
})();
