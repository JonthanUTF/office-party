// Etat des versions dans TestFlight, lecture seule. N'affiche ni cle ni adresse. node outils/testflight.cjs <dossier des cles> [minutes a attendre]
const fs = require('fs'), path = require('path'), crypto = require('crypto'), dossier = process.argv[2], fin = Date.now() + (+process.argv[3] || 0) * 60000, APP = 'party.superrealisticoffice.telephone';
const f = fs.readdirSync(dossier).find(f => /^AuthKey_[A-Z0-9]+\.p8$/.test(f)), emetteur = /^EMETTEUR\s*=\s*(\S+)/m.exec(fs.readFileSync(path.join(dossier, 'apple.txt'), 'utf8'))[1], b = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const jeton = () => { const s = Math.floor(Date.now() / 1000), c = b({ alg: 'ES256', kid: f.slice(8, -3), typ: 'JWT' }) + '.' + b({ iss: emetteur, iat: s, exp: s + 600, aud: 'appstoreconnect-v1' }); return c + '.' + crypto.sign('sha256', Buffer.from(c), { key: fs.readFileSync(path.join(dossier, f)), dsaEncoding: 'ieee-p1363' }).toString('base64url'); };
const lire = async u => { const r = await fetch('https://api.appstoreconnect.apple.com/v1/' + u, { headers: { authorization: 'Bearer ' + jeton() } }), j = await r.json(); if (!r.ok) throw new Error(r.status + ' ' + (j.errors || []).map(e => e.detail).join(' ; ')); return j; };
(async () => {
  const app = (await lire('apps?filter[bundleId]=' + APP)).data[0].id;
  for (;;) {
    const d = await lire(`builds?filter[app]=${app}&sort=-uploadedDate&limit=3&include=buildBetaDetail`), v = d.data[0], fini = v && v.attributes.processingState !== 'PROCESSING';
    if (fini || Date.now() > fin) {
      if (!v) console.log('aucune version visible pour le moment');
      for (const x of d.data) { const e = (d.included || []).find(i => i.id === x.relationships.buildBetaDetail?.data?.id)?.attributes || {}; console.log('version', x.attributes.version, x.attributes.processingState, '| interne', e.internalBuildState, '| externe', e.externalBuildState, '| expire', (x.attributes.expirationDate || '').slice(0, 10)); }
      for (const g of (await lire(`apps/${app}/betaGroups`)).data) { const t = (await lire(`betaGroups/${g.id}/betaTesters`)).data, n = (await lire(`betaGroups/${g.id}/builds`)).data; console.log('groupe', g.attributes.name, g.attributes.isInternalGroup ? 'interne' : 'externe', g.attributes.publicLink || '', '| versions', n.map(x => x.attributes.version).join(',') || (g.attributes.hasAccessToAllBuilds ? 'toutes' : 'aucune'), '| testeurs', t.map(x => x.attributes.state || x.attributes.inviteType).join(',') || 'aucun'); }
      return;
    }
    await new Promise(r => setTimeout(r, 30000));
  }
})().catch(e => { console.log('ECHEC', e.message); process.exit(1); });
