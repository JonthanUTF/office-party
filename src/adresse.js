// Le QR code de la tele : https://192.168.1.20:8443/#e=<empreinte du certificat du PC>. Le lien d'ouverture : officeparty://j?a=192.168.1.20:8443&e=<empreinte>
const LOCAL = /^(192\.168|169\.254|172\.(1[6-9]|2\d|3[01])|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7]))\./;
/** Rend {hote, empreinte}, ou null si ce n'est pas un PC du meme reseau */
export function lireAdresse(texte) {
  const m = /^https?:\/\/([\d.]{7,15}):(\d{2,5})\/#e=([\w-]{43})$/.exec(texte.trim()) || /^officeparty:\/\/j\/?\?a=([\d.]{7,15}):(\d{2,5})&e=([\w-]{43})$/.exec(texte.trim());
  if (!m) return null; const ip = m[1], port = +m[2];
  const p = ip.split('.'); if (p.length !== 4 || p.some(x => x === '' || +x > 255)) return null;
  const prive = p[0] === '10' || p[0] === '127' || LOCAL.test(ip); return prive && port > 0 && port < 65536 ? { hote: `${ip}:${port}`, empreinte: m[3] } : null;
}
