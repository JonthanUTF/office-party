// Envoie la derniere version prete a la verification d'Apple pour le groupe public « Amis ». Contact lu dans contact.txt, jamais affiche. node outils/verifier.cjs <dossier des cles> <numero de version>
const fs = require('fs'), path = require('path'), crypto = require('crypto'), dossier = process.argv[2], APP = 'party.superrealisticoffice.telephone';
const f = fs.readdirSync(dossier).find(f => /^AuthKey_[A-Z0-9]+\.p8$/.test(f)), emetteur = /^EMETTEUR\s*=\s*(\S+)/m.exec(fs.readFileSync(path.join(dossier, 'apple.txt'), 'utf8'))[1], b = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const jeton = () => { const s = Math.floor(Date.now() / 1000), c = b({ alg: 'ES256', kid: f.slice(8, -3), typ: 'JWT' }) + '.' + b({ iss: emetteur, iat: s, exp: s + 600, aud: 'appstoreconnect-v1' }); return c + '.' + crypto.sign('sha256', Buffer.from(c), { key: fs.readFileSync(path.join(dossier, f)), dsaEncoding: 'ieee-p1363' }).toString('base64url'); };
const lire = async u => { const r = await fetch('https://api.appstoreconnect.apple.com/v1/' + u, { headers: { authorization: 'Bearer ' + jeton() } }), j = await r.json(); if (!r.ok) throw new Error(r.status + ' ' + (j.errors || []).map(e => e.detail).join(' ; ')); return j; };
const ecrire = async (u, data, methode = 'POST') => { const r = await fetch('https://api.appstoreconnect.apple.com/v1/' + u, { method: methode, headers: { authorization: 'Bearer ' + jeton(), 'content-type': 'application/json' }, body: JSON.stringify({ data }) }), j = r.status === 204 ? {} : await r.json(); if (!r.ok) throw new Error(r.status + ' ' + (j.errors || []).map(e => e.detail).join(' ; ')); return j.data; };
const NUMERO = process.argv[3], NOTES = `This app is the phone controller for a local multiplayer party game that runs on a PC on the same Wi-Fi network. No account is needed.

You can test it without the PC: on the first screen, tap "Essayer sans PC" (Try without a PC). You can create a character, roll the dice and play sample mini-games.

With the PC game, the player scans the QR code shown on the computer screen. Camera: QR code only. Microphone: blowing or shouting mini-games, only the volume is used. Motion: tilting mini-games. Local network: connection to the PC.`;
const lu = Object.fromEntries(fs.readFileSync(path.join(dossier, 'contact.txt'), 'utf8').split(/\r?\n/).map(l => /^(\w+)=(.*)$/.exec(l.trim())).filter(Boolean).map(m => [m[1], m[2].trim()]));
let tel = (lu.TELEPHONE || '').replace(/[\s.()-]/g, ''); if (/^0[1-9]\d{8}$/.test(tel)) tel = '+33' + tel.slice(1); else if (/^00\d+$/.test(tel)) tel = '+' + tel.slice(2); else if (/^33\d{9}$/.test(tel)) tel = '+' + tel; tel = tel.replace(/^\+330/, '+33');
(async () => {
  if (!lu.PRENOM || !lu.NOM || !/^\S+@\S+\.\S+$/.test(lu.EMAIL || '') || !/^\+\d{8,15}$/.test(tel)) throw new Error('contact.txt incomplet ou numero illisible');
  const app = (await lire('apps?filter[bundleId]=' + APP)).data[0].id, v = (await lire(`builds?filter[app]=${app}&filter[version]=${NUMERO}`)).data[0], g = (await lire(`apps/${app}/betaGroups`)).data.find(x => x.attributes.name === 'Amis');
  if (!v || v.attributes.processingState !== 'VALID') throw new Error('version ' + NUMERO + ' pas encore prete');
  const d = (await lire(`apps/${app}/betaAppReviewDetail`)).data; await ecrire('betaAppReviewDetails/' + d.id, { type: 'betaAppReviewDetails', id: d.id, attributes: { contactFirstName: lu.PRENOM, contactLastName: lu.NOM, contactPhone: tel, contactEmail: lu.EMAIL, demoAccountRequired: false, notes: NOTES } }, 'PATCH'); console.log('ok    contact et notes transmis a Apple');
  await ecrire(`betaGroups/${g.id}/relationships/builds`, [{ type: 'builds', id: v.id }]); console.log('ok    version', NUMERO, 'dans le groupe Amis');
  const e = await ecrire('betaAppReviewSubmissions', { type: 'betaAppReviewSubmissions', relationships: { build: { data: { type: 'builds', id: v.id } } } }); console.log('ok    envoyee en verification :', e.attributes.betaReviewState);
})().catch(e => { console.log('ECHEC', e.message.replace(/\S+@\S+/g, '(adresse)')); process.exit(1); });
