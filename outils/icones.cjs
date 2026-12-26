'use strict';
// L'icone (le groin du Boss, docs/style/icone/c.png) a toutes les tailles iPhone et Android, l'ecran de lancement et l'image de la page d'installation. Depuis telephone/ : node outils/icones.cjs
const fs = require('fs'), path = require('path'), ici = path.join(__dirname, '..'), P = path.join(ici, '..'), pp = require(P + '/node/node_modules/puppeteer-core');
const b64 = f => fs.readFileSync(path.join(P, f)).toString('base64'), tete = 'data:image/png;base64,' + b64('docs/style/icone/c.png'), bois = 'data:image/svg+xml;base64,' + b64('godot/minijeux/ui/bois.svg'), ROSE = '#ff8fa6', JAUNE = '#ffd84a';
// decoupe carree de l'image (1200 px) : x, y, cote
const tranche = ([x, y, c], t) => `<img src="${tete}" style="position:absolute;width:${1200 / c * t}px;left:${-x / c * t}px;top:${-y / c * t}px">`, GROS = [372, 306, 456], ROND = [290, 195, 620], LARGE = [135, 40, 930];
const icone = (t, zone, rayon, coins) => `<div style="position:relative;width:${t}px;height:${t}px;overflow:hidden;border-radius:${coins ? 0 : rayon * t}px;background:${coins ? JAUNE : ROSE}"><div style="position:absolute;inset:${coins ? t * .026 : 0}px;overflow:hidden;border-radius:${(rayon - .026) * t}px;background:${ROSE}"><div style="position:absolute;left:${coins ? -t * .026 : 0}px;top:${coins ? -t * .026 : 0}px;width:${t}px;height:${t}px">${tranche(zone, t)}</div></div>${coins ? '' : `<div style="position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 ${Math.max(1.5, t * .026)}px ${JAUNE}"></div>`}</div>`;
(async () => {
  const n = await pp.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true }), p = await n.newPage();
  const faire = async (html, l, h, f, clair = true) => { await p.setViewport({ width: l, height: h }); await p.setContent(`<body style="margin:0;overflow:hidden">${html}`); await p.waitForFunction(() => [...document.images].every(i => i.complete)); await p.screenshot({ path: f, omitBackground: clair }); console.log(l, h, path.relative(P, f)); };
  const ios = ici + '/ios/App/App/Assets.xcassets/', res = ici + '/android/app/src/main/res/';
  await faire(icone(1024, GROS, .2237, true), 1024, 1024, ios + 'AppIcon.appiconset/AppIcon-512@2x.png', false); await faire(icone(512, GROS, .23, true), 512, 512, P + '/node/installer.png', false);
  for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) { const m = `${res}mipmap-${d}/ic_launcher`; await faire(icone(48 * k, GROS, .22, false), 48 * k, 48 * k, m + '.png'); await faire(icone(48 * k, ROND, .5, false), 48 * k, 48 * k, m + '_round.png'); await faire(tranche(LARGE, 108 * k), 108 * k, 108 * k, m + '_foreground.png'); }
  const ouverture = (l, h) => { const t = Math.round(Math.min(l, h) * (l === h ? .16 : .42)); return `<div style="width:${l}px;height:${h}px;display:grid;place-items:center;background:#cf8848 url(${bois}) 50% 0/${Math.round(Math.max(l, h) * .49)}px ${Math.max(l, h)}px">${icone(t, GROS, .22, false)}</div>`; };
  for (const d of fs.readdirSync(res).filter(d => fs.existsSync(`${res + d}/splash.png`))) { const b = fs.readFileSync(`${res + d}/splash.png`), l = b.readUInt32BE(16), h = b.readUInt32BE(20); await faire(ouverture(l, h), l, h, `${res + d}/splash.png`, false); }
  const s = ios + 'Splash.imageset/splash-2732x2732'; await faire(ouverture(2732, 2732), 2732, 2732, s + '.png', false); for (const x of ['-1', '-2']) fs.copyFileSync(s + '.png', s + x + '.png');
  await n.close();
})();
