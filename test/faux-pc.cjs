// Un faux PC pour l'essai Android : le meme certificat que le vrai jeu et de vrais messages (src/demo.json). Note ce que l'app envoie. node faux-pc.cjs <dossier avec node_modules et ou ecrire l'empreinte> <port> <journal>
const fs = require('fs'), https = require('https'), path = require('path'), crypto = require('crypto'), [, , d, port, journal] = process.argv, M = path.resolve(d, 'node_modules') + '/', { WebSocketServer } = require(M + 'ws'), selfsigned = require(M + 'selfsigned');
const note = (...a) => fs.appendFileSync(journal, a.join(' ') + '\n'), D = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/demo.json'), 'utf8')), jour = 864e5;
(async () => {
  const c = await selfsigned.generate([{ name: 'commonName', value: 'Ultimate Super Realistic Office Simulator Party Game' }], { keySize: 2048, algorithm: 'sha256', notBeforeDate: new Date(Date.now() - jour), notAfterDate: new Date(Date.now() + 390 * jour),
    extensions: [{ name: 'basicConstraints', cA: false }, { name: 'keyUsage', digitalSignature: true, keyEncipherment: true }, { name: 'extKeyUsage', serverAuth: true }, { name: 'subjectAltName', altNames: [{ type: 2, value: 'localhost' }, { type: 7, ip: '10.0.2.2' }, { type: 7, ip: '127.0.0.1' }] }] });
  fs.writeFileSync(path.join(d, 'empreinte'), crypto.createHash('sha256').update(new crypto.X509Certificate(c.cert).raw).digest('base64url'));
  const s = https.createServer({ key: c.private, cert: c.cert }); s.on('tlsClientError', e => note('TLS', e.code));
  new WebSocketServer({ server: s }).on('connection', (w, q) => {
    note('OUVERT', q.url, q.headers.origin, q.headers.host); const env = o => w.send(JSON.stringify(o)); w.on('close', () => note('FERME'));
    w.on('message', m => { m = JSON.parse(String(m)); note('RECU', JSON.stringify(m).slice(0, 200)); if (m.t === 'ping') env({ t: 'pong' }); if (m.t === 'bonjour') { env({ ...D.salut, jeton: 'essai' }); env({ ...D.etat, phase: 'salon', tour: null }); } });
  });
  s.listen(+port, '0.0.0.0', () => note('PRET'));
})();
