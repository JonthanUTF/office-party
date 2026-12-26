// La page d'installation du PC, vue par un Android, un iPhone et un ordinateur, et l'avertissement de version. node test/installer.cjs <dossier> [port]
const path = require('path'), M = path.join(__dirname, '../../node/node_modules/'), { lancerJeu, dors } = require('../../node/test/outils'), puppeteer = require(M + 'puppeteer-core'), WebSocket = require(M + 'ws');
const out = process.argv[2] || '.', port = +(process.argv[3] || 9821); require('fs').mkdirSync(out, { recursive: true }); let ko = 0; const v = (n, ok, x = '') => { if (!ok) ko++; console.log(ok ? 'ok   ' : 'ECHEC', n, ok ? '' : x); };
const UA = { android: 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36', iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1', pc: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0' };
(async () => {
  const jeu = await lancerJeu({ port }); let b = null;
  try {
    const e = await jeu.jusqua(x => x.url, 25000), u = e.url.replace('https', 'http'), marque = require('../../node/fichiers').version();
    b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
    const vue = async (nom, ua, fin) => { const c = await b.createBrowserContext(), p = await c.newPage(), err = []; p.on('pageerror', x => err.push(x.message)); await p.setUserAgent(ua); await p.setViewport({ width: 390, height: 780, deviceScaleFactor: 1 }); await p.goto(u + fin); await dors(400); const r = await p.evaluate(() => Object.fromEntries(['installer', 'ouvrir', 'web'].map(i => [i, document.getElementById(i).hidden ? '' : document.getElementById(i).href]))); await p.screenshot({ path: `${out}/installer_${nom}.png` }); v(nom + ' : aucune erreur', !err.length, err.join()); return { ...r, p }; };
    const code = '#e=' + 'x'.repeat(43), [a, i, o, s] = await Promise.all([vue('android', UA.android, code), vue('iphone', UA.iphone, code), vue('pc', UA.pc, code), vue('sans_code', UA.android, '')]), hote = new URL(e.url).host;
    v('Android : installer, ouvrir, navigateur', /releases\/latest\/download\/OfficeParty\.apk$/.test(a.installer) && a.ouvrir === `officeparty://j?a=${hote}&e=${'x'.repeat(43)}` && a.web === e.url, JSON.stringify([a.installer, a.ouvrir, a.web]));
    const { lireAdresse } = await import('../src/adresse.js'); v("l'app comprend le lien et le QR", lireAdresse(a.ouvrir)?.hote === hote && lireAdresse(u + code)?.hote === hote);
    const lien = require('../../node/liens.json').iphone; v('iPhone : TestFlight si le lien existe', i.installer === lien && !!i.ouvrir, JSON.stringify(i.installer)); v('ordinateur : pas de bouton app', !o.installer && !o.ouvrir && !!o.web); v('adresse tapee a la main : pas de lien sans empreinte', !s.ouvrir && !!s.installer);
    await a.p.evaluate(() => { const x = document.getElementById('installer'); x.removeAttribute('href'); x.click(); }); await dors(200); await a.p.screenshot({ path: `${out}/installer_android_2.png` });
    const prem = q => new Promise(ok => { const w = new WebSocket(e.url.replace('https', 'wss') + 'ws' + q, { rejectUnauthorized: false, origin: e.url.slice(0, -1) }); let r = 'rien'; w.on('message', d => { if (String(d) === '{"t":"version"}') r = 'version'; }); w.on('error', () => { r = 'refus'; ok(r); }); setTimeout(() => { w.terminate(); ok(r); }, 1200); });
    const r = await Promise.all([prem(''), prem('?app=' + marque), prem('?app=000000000000'), prem('?app=../x')]); v('version : seule une autre app est prevenue', r.join() === 'rien,rien,version,refus', r.join());
  } catch (x) { ko++; console.log('ECHEC', x.stack); }
  if (b) await b.close(); await jeu.fermer(); console.log('RESULTAT :', ko ? ko + ' echec(s)' : 'tout est ok'); process.exit(ko ? 1 : 0);
})();
