// Un faux PC pour l'essai Android : wss avec certificat maison, note ce que l'app envoie. node faux-pc.cjs <dossier cle+cert+node_modules> <port> <journal>
const fs = require('fs'), https = require('https'), path = require('path'), [, , d, port, journal] = process.argv, { WebSocketServer } = require(path.join(d, 'node_modules/ws'));
const note = (...a) => fs.appendFileSync(journal, a.join(' ') + '\n'), s = https.createServer({ key: fs.readFileSync(d + '/cle.pem'), cert: fs.readFileSync(d + '/cert.pem') });
new WebSocketServer({ server: s }).on('connection', (w, q) => { note('OUVERT', q.url, q.headers.origin); w.on('message', m => { m = String(m); note('RECU', m.slice(0, 300)); if (m === '{"t":"ping"}') w.send('{"t":"pong"}'); }); w.on('close', () => note('FERME')); setTimeout(() => w.send('{"t":"version"}'), 500); });
s.listen(+port, '0.0.0.0', () => note('PRET'));
