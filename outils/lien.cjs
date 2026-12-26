// Cree (une fois) le groupe public « Amis », son lien et le texte de presentation dans TestFlight. N'envoie rien en verification. node outils/lien.cjs <dossier des cles>
const fs = require('fs'), path = require('path'), crypto = require('crypto'), dossier = process.argv[2], APP = 'party.superrealisticoffice.telephone';
const f = fs.readdirSync(dossier).find(f => /^AuthKey_[A-Z0-9]+\.p8$/.test(f)), emetteur = /^EMETTEUR\s*=\s*(\S+)/m.exec(fs.readFileSync(path.join(dossier, 'apple.txt'), 'utf8'))[1], b = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const jeton = () => { const s = Math.floor(Date.now() / 1000), c = b({ alg: 'ES256', kid: f.slice(8, -3), typ: 'JWT' }) + '.' + b({ iss: emetteur, iat: s, exp: s + 600, aud: 'appstoreconnect-v1' }); return c + '.' + crypto.sign('sha256', Buffer.from(c), { key: fs.readFileSync(path.join(dossier, f)), dsaEncoding: 'ieee-p1363' }).toString('base64url'); };
const lire = async u => { const r = await fetch('https://api.appstoreconnect.apple.com/v1/' + u, { headers: { authorization: 'Bearer ' + jeton() } }), j = await r.json(); if (!r.ok) throw new Error(r.status + ' ' + (j.errors || []).map(e => e.detail).join(' ; ')); return j; };
const ecrire = async (u, data) => { const r = await fetch('https://api.appstoreconnect.apple.com/v1/' + u, { method: 'POST', headers: { authorization: 'Bearer ' + jeton(), 'content-type': 'application/json' }, body: JSON.stringify({ data }) }), j = await r.json(); if (!r.ok) throw new Error(r.status + ' ' + (j.errors || []).map(e => e.detail).join(' ; ')); return j.data; };
const TEXTE = "Super Realistic Office Party est la manette d'un jeu de société sur PC, de 2 à 8 joueurs. Le jeu tourne sur l'ordinateur, chaque téléphone sert de manette sur le même Wi-Fi : on scanne le QR code affiché à l'écran et on rejoint la partie.\n\nSans PC, le bouton « Essayer sans PC » de l'accueil permet de découvrir les manettes et quelques mini-jeux.";
(async () => {
  const app = (await lire('apps?filter[bundleId]=' + APP)).data[0].id, lien = { app: { data: { type: 'apps', id: app } } };
  let g = (await lire(`apps/${app}/betaGroups`)).data.find(x => !x.attributes.isInternalGroup);
  if (!g) g = await ecrire('betaGroups', { type: 'betaGroups', attributes: { name: 'Amis', publicLinkEnabled: true, publicLinkLimitEnabled: true, publicLinkLimit: 100, feedbackEnabled: true }, relationships: lien });
  console.log('groupe', g.attributes.name, '| lien', g.attributes.publicLink, '| actif', g.attributes.publicLinkEnabled);
  if (!(await lire(`apps/${app}/betaAppLocalizations`)).data.length) await ecrire('betaAppLocalizations', { type: 'betaAppLocalizations', attributes: { locale: 'fr-FR', description: TEXTE }, relationships: lien });
  console.log('presentation', (await lire(`apps/${app}/betaAppLocalizations`)).data.map(x => x.attributes.locale).join(','));
})().catch(e => { console.log('ECHEC', e.message); process.exit(1); });
