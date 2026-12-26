// Copie les ecrans de la manette (ceux du jeu PC) dans www/, et assemble la partie application. A relancer quand node/public change, avant d'envoyer sur GitHub.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import { build } from 'esbuild';
const ici = path.dirname(path.dirname(fileURLToPath(import.meta.url))), www = path.join(ici, 'www'), jeu = path.join(ici, '../node/fichiers.js');
let marque = ''; if (fs.existsSync(jeu)) {
  const { chemin, contenu, toutes, version } = createRequire(import.meta.url)(jeu); fs.rmSync(www, { recursive: true, force: true }); let n = 0; marque = version();
  for (const u of toutes()) {
    let c = contenu(chemin(u)); const f = path.join(www, u === '/' ? 'index.html' : u);
    if (u === '/') { const h = c.toString('utf8'), a = '<script type="module" src="/app.js"></script>'; if (!h.includes(a)) throw new Error('index.html a change'); c = h.replace(a, '<script type="module" src="/natif.js"></script>').replace('</head>', '<link rel="stylesheet" href="/accueil.css">\n</head>').replace(/<title>.*?<\/title>/, '<title>Office Party</title>'); }
    fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, c); n++;
  }
  const fd = path.join(ici, 'src/demo.json'), d = JSON.parse(fs.readFileSync(fd, 'utf8')); d.salut.catalogue = JSON.parse(fs.readFileSync(path.join(ici, '../godot/data/avatar.json'), 'utf8')); fs.writeFileSync(fd, JSON.stringify(d));      // « Essayer sans PC » : toujours les coupes et tenues du jeu
  console.log(n, 'ecrans copies');
} else console.log('jeu PC absent : on garde les ecrans deja copies');
fs.copyFileSync(path.join(ici, 'src/accueil.css'), path.join(www, 'accueil.css'));
await build({ entryPoints: [path.join(ici, 'src/natif.js')], bundle: true, format: 'esm', target: 'safari16', outfile: path.join(www, 'natif.js'), external: ['/app.js'], define: { MARQUE: JSON.stringify(marque) }, minify: false, legalComments: 'none' });
