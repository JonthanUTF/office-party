// Capteurs du telephone : inclinaison, secousses, pointeur, camera, micro. N'envoie rien : les manettes lisent ces valeurs (docs/minijeux/SOCLE.md)
const rad = Math.PI / 180, borne = (v, a = -1, b = 1) => Math.max(a, Math.min(b, v));
/** vu : un capteur repond ; tactile : aucun capteur, on joue au doigt ; up : le haut du monde vu du telephone (x droite, y bord haut, z vers soi) ; mat : telephone -> monde ; rot : vitesse (degres/s) autour de x, y, z ; lacet, roulis : tours cumules (degres), positifs a droite */
export const mouvement = { vu: false, tactile: false, up: [0, 0, 1], avant: [0, 1, 0], mat: null, energie: 0, pic: 0, rot: [0, 0, 0], acc: [0, 0, 0], lacet: 0, roulis: 0 };
let ouvert = false, zero = [0, 0], grav = null, oriente = 0, avantT = 0, decale = 0, reprise = null, cote = 1;
const dir = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Angle de l'ecran : 90 = haut du telephone a gauche, 270 = a droite (0 : debout) */
const ecran = () => (((screen.orientation ? screen.orientation.angle : window.orientation) || 0) + 360) % 360;
function orienter(o) {
  if (o.beta === null || o.beta === undefined || o.gamma === null) return; const m = mouvement, t = performance.now(), avantM = m.mat, [b, g] = [o.beta, o.gamma].map(v => v * rad), [cb, sb, cg, sg] = [Math.cos(b), Math.sin(b), Math.cos(g), Math.sin(g)]; let a = (o.alpha || 0) * rad + decale;
  const poser = () => { const ca = Math.cos(a), sa = Math.sin(a); m.mat = [[ca * cg - sa * sb * sg, -sa * cb, ca * sg + sa * sb * cg], [sa * cg + ca * sb * sg, ca * cb, sa * sg - ca * sb * cg], [-cb * sg, sb, cb * cg]]; m.up = m.mat[2]; m.avant = [m.mat[0][1], m.mat[1][1], m.mat[2][1]]; };
  poser(); if (reprise !== null && !document.hidden) { const d = dir(azimut() - reprise); decale += d; a += d; reprise = null; poser(); }      // au retour d'une mise en veille, l'iPhone repart d'un zero quelconque : on garde la direction d'avant
  if (oriente && avantM) {
    // de combien le telephone a tourne depuis la derniere mesure (les navigateurs ne nomment pas les axes de rotationRate pareil : on ne s'en sert pas pour les directions)
    const e = (i, j) => avantM[0][i] * m.mat[0][j] + avantM[1][i] * m.mat[1][j] + avantM[2][i] * m.mat[2][j], w = [(e(2, 1) - e(1, 2)) / 2, (e(0, 2) - e(2, 0)) / 2, (e(1, 0) - e(0, 1)) / 2].map(v => v / rad), dt = Math.max(.004, Math.min(.1, (t - avantT) / 1000));
    m.rot = w.map(v => v / dt); m.lacet -= w[0] * m.up[0] + w[1] * m.up[1] + w[2] * m.up[2]; m.roulis += w[1];
  }
  oriente = avantT = t; m.vu = true; m.tactile = false;
}
function bouger(e) {
  const m = mouvement, q = e.accelerationIncludingGravity; let a = e.acceleration; if (q && q.x !== null) grav = grav ? grav.map((v, i) => v * .9 + [q.x, q.y, q.z][i] * .1) : [q.x, q.y, q.z];
  if (!a || a.x === null || a.x === undefined) { if (!q || q.x === null) return; a = { x: q.x - grav[0], y: q.y - grav[1], z: q.z - grav[2] }; }
  m.vu = true; if (!oriente && grav && Math.hypot(...grav) > 5) { const n = Math.hypot(...grav); m.up = grav.map(v => v / n); m.tactile = false; }      // vieux telephone sans gyroscope : la pesanteur suffit pour pencher
  m.acc = [a.x || 0, a.y || 0, a.z || 0]; const n = Math.hypot(...m.acc); m.pic = Math.max(m.pic, n); m.energie += (borne(n / 22, 0, 1) - m.energie) * .18;      // plafonne : secouer plus fort que 2 g ne sert a rien (securite)
}
/** Demande les capteurs de mouvement ; a appeler dans un appui (iPhone). Rend vrai si on peut jouer. */
export async function ouvrirMouvement() {
  if (ouvert) return true;
  for (const E of [window.DeviceOrientationEvent, window.DeviceMotionEvent]) if (E && E.requestPermission) { try { if (await E.requestPermission() !== 'granted') return false; } catch { return false; } }
  addEventListener('deviceorientation', orienter); addEventListener('devicemotion', bouger);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mouvement.mat && reprise === null) reprise = azimut(); } });
  ouvert = true; await new Promise(r => setTimeout(r, 900)); if (!mouvement.vu) mouvement.tactile = true;                       // pas de capteur : on joue au doigt
  return true;
}
/** Vrai : pas de gyroscope, ce telephone ne sait pas ou il vise ; on vise au doigt */
export const sansVisee = () => mouvement.tactile || !mouvement.mat;
/** Volant, telephone couche : -1 a 1, plein a 40 degres, positif quand on tourne a droite. La pesanteur dit de quel cote est le haut du telephone : le sens est bon dans les deux tenues, page tournee ou non. A plat, on se fie a l'ecran */
export const volant = tourne => {
  const u = mouvement.up; if (Math.abs(u[0]) > .35 && Math.abs(u[1]) < .6) cote = u[0] > 0 ? 1 : -1; else if (Math.abs(u[0]) < .2 && Math.abs(u[1]) < .6) cote = !tourne && ecran() === 270 ? -1 : 1;
  return Math.hypot(u[0], u[1]) > .75 && u[0] * cote < 0 ? Math.sign(u[1] * cote) || 0 : borne(u[1] * cote / Math.sin(40 * rad));      // au-dela d'un quart de tour, on reste a fond
};
/** Plateau, telephone a plat : [droite, vers soi], plein a 28 degres, par rapport au zero. Le cote qui descend est celui ou ca roule : le haut du telephone baisse vers la tele, ca part vers le fond */
const pencher = () => { const u = mouvement.up, e = ecran(), [x, y] = e === 90 ? [u[1], u[0]] : e === 270 ? [-u[1], -u[0]] : e === 180 ? [u[0], -u[1]] : [-u[0], u[1]]; return [Math.atan2(x, Math.hypot(y, u[2])), Math.atan2(y, Math.max(.05, u[2]))]; };
export const plateau = () => pencher().map((v, i) => borne((v - zero[i]) / (28 * rad)));
export const zeroPlateau = () => { zero = pencher().map(v => borne(v, -1, 1)); };
/** Azimut vise : celui de la camera arriere si le telephone est tenu debout, sinon celui de son bord haut (tenu a plat) */
export const azimut = () => { const m = mouvement.mat, a = mouvement.avant; return m && Math.hypot(m[0][2], m[1][2]) > .5 && m[2][2] > -.8 ? Math.atan2(-m[0][2], -m[1][2]) : Math.atan2(a[0], a[1]); };
let tele = null, fleche = null; export const cap0 = () => tele;                                       // azimut de la tele, apres centrer()
/** Pointeur : [x, y] sur la tele, -1 a 1 ; le centre est la ou l'on vise a l'appel de centrer(), quelle que soit la tenue : a plat comme une telecommande, a moitie leve ou debout comme pour une photo */
export const centrer = () => {
  const m = mouvement.mat; if (!m) return; tele = azimut(); const e = ecran(), k = e === 90 ? [0, -1] : e === 270 ? [0, 1] : [1, 0], d = m.map(l => l[0] * k[0] + l[1] * k[1]), n = Math.hypot(d[0], d[1]), f = n > .3 ? [-d[1] / n, d[0] / n] : [Math.sin(tele), Math.cos(tele)];      // droit devant, a l'horizontale : perpendiculaire au cote droit de l'ecran
  fleche = [0, 1, 2].map(i => m[0][i] * f[0] + m[1][i] * f[1]); cadre = Math.atan2(f[0], f[1]);      // la meme direction, vue du telephone : elle le suivra dans tous ses mouvements
};
let cadre = 0;
export function pointeur() {
  const m = mouvement.mat; if (!m) return [0, 0]; if (!fleche) centrer(); const v = m.map(l => l[0] * fleche[0] + l[1] * fleche[1] + l[2] * fleche[2]), h = Math.asin(borne(v[2])); let d = dir(Math.atan2(v[0], v[1]) - cadre); if (Math.abs(h) > 1.2) d = 0;
  return [borne(Math.tan(borne(d, -1.2, 1.2)) / Math.tan(24 * rad), -1.15, 1.15), borne(-Math.tan(borne(h, -1.2, 1.2)) / Math.tan(14.5 * rad), -1.15, 1.15)];
}

// ---------------------------------------------------------------- camera
let flux = null, video = null, garde = 0, voulue = false, enRoute = false, muette = 0;
/** Vrai : la camera est ouverte et donne vraiment des images */
export const cameraPrete = () => !!video && video.videoWidth > 0 && !!flux && flux.getVideoTracks().some(t => t.readyState === 'live' && !t.muted);
/** Une camera se fige souvent : l'image a change de place dans la page, un appel, une mise en veille, une autre application. On la relance sans rien demander */
async function veiller() {
  if (!voulue || !video || document.hidden || enRoute) return; const t = flux && flux.getVideoTracks()[0];
  muette = t && t.muted ? muette + 1 : 0;
  if (!t || t.readyState !== 'live' || muette > 4) { enRoute = true; muette = 0; try { const f = await prendre(); if (!voulue || !video) f.getTracks().forEach(x => x.stop()); else { if (flux) flux.getTracks().forEach(x => x.stop()); flux = f; video.srcObject = f; } } catch { } enRoute = false; }
  if (video && video.isConnected && video.paused) video.play().catch(() => { });
}
const prendre = () => navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
export async function ouvrirCamera() {
  if (video && flux && flux.getVideoTracks().some(t => t.readyState === 'live')) return true;
  try { flux = await prendre(); } catch { return false; }
  voulue = true; clearInterval(garde); garde = setInterval(veiller, 700);
  video = document.createElement('video'); Object.assign(video, { playsInline: true, muted: true, autoplay: true, srcObject: flux }); video.setAttribute('playsinline', ''); try { await video.play(); } catch { } return true;
}
export const ecranCamera = () => video;
/** Carre central (part = 1) ou plus petit, en n x n pixels */
export function image(n, part = 1) {
  const c = document.createElement('canvas'); c.width = c.height = n; const w = video ? video.videoWidth : 0, h = video ? video.videoHeight : 0, k = Math.min(w, h) * part, x = c.getContext('2d', { willReadFrequently: true });
  if (k) x.drawImage(video, (w - k) / 2, (h - k) / 2, k, k, 0, 0, n, n); return c;
}
export function pixels(c) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, o = new Uint8Array(c.width * c.height * 3); for (let i = 0, j = 0; i < d.length; i += 4) { o[j++] = d[i]; o[j++] = d[i + 1]; o[j++] = d[i + 2]; } let s = ''; for (let i = 0; i < o.length; i += 4096) s += String.fromCharCode(...o.subarray(i, i + 4096)); return btoa(s); }
/** Photo pour la tele : JPEG de cote n, toujours sous 45 000 caracteres */
export function jpeg(c) { for (const q of [.7, .55, .4, .25]) { const s = c.toDataURL('image/jpeg', q).split(',')[1]; if (s.length < 45000) return s; } return ''; }
export function fermerCamera() { voulue = false; clearInterval(garde); if (flux) flux.getTracks().forEach(t => t.stop()); flux = video = null; }

// ---------------------------------------------------------------- micro : seulement un niveau, un souffle, une hauteur. La voix ne quitte pas le telephone.
export const micro = { niveau: 0, souffle: 0, note: 0, fond: -55, fort: null };
let ana = null, audio = null, fluxM = null, boucle = 0, natif = null;
/** Le son (2048 points) et son niveau (dB) -> niveau, souffle, note */
function juger(t, db, hz) {
  micro.db = db; if (db < micro.fond) micro.fond += Math.max(-.4, (db - micro.fond) * .03);      // piece mesuree trop fort (quelqu'un parlait) : on redescend tout seul
  const large = Math.max(9, ((micro.fort ?? micro.fond + 24) - micro.fond) * .8), seuil = Math.max(4, large * .18), n = borne((db - micro.fond - seuil) / (large - seuil), 0, 1); micro.niveau += (n - micro.niveau) * (n > micro.niveau ? .6 : .25);
  const h = n > .05 ? hauteur(t, hz) : 0, voix = h > 75 && h < 650, y = n * (voix ? .2 : 1);      // un souffle est un bruit sans note, grave ou non (beaucoup de micros coupent le grave) ; une voix a une note
  micro.souffle += (y - micro.souffle) * (y > micro.souffle ? .5 : .3); micro.note = n > .15 && voix ? h : 0;
}
let memoire = new Float32Array(2048);
/** Un morceau de son de l'application (Int16) */
function entendre(p, hz) {
  let s = 0; for (const q of p) s += (q / 32768) ** 2;
  const l = Math.min(2048, p.length), m = new Float32Array(2048); m.set(memoire.subarray(l)); for (let i = 0; i < l; i++) m[2048 - l + i] = p[p.length - l + i] / 32768; memoire = m;
  juger(m, 10 * Math.log10(s / p.length + 1e-9), hz);
}
export async function ouvrirMicro() {
  if (window.NATIF && window.NATIF.micro) { if (natif) return true; natif = await window.NATIF.micro(entendre); if (natif) return true; }      // application : son brut, sans les filtres du navigateur
  if (ana) { if (audio.state === 'suspended') await audio.resume(); return true; }
  try { fluxM = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch { return false; }
  audio = new (window.AudioContext || window.webkitAudioContext)(); await audio.resume(); ana = audio.createAnalyser(); ana.fftSize = 2048; audio.createMediaStreamSource(fluxM).connect(ana);
  const t = new Float32Array(2048);
  const lire = () => {
    ana.getFloatTimeDomainData(t); let s = 0; for (const v of t) s += v * v; juger(t, 10 * Math.log10(s / 2048 + 1e-9), audio.sampleRate);
  }; boucle = setInterval(lire, 40); return true;
}
function hauteur(t, sr) { let mieux = 0, r0 = 0, l = 0; for (let i = 0; i < 1024; i++) r0 += t[i] * t[i]; for (let d = Math.floor(sr / 900); d < Math.min(1023, sr / 80); d++) { let r = 0; for (let i = 0; i < 1024; i += 2) r += t[i] * t[i + d]; r *= 2 / r0; if (r > mieux + .02) { mieux = r; l = d; } } return mieux > .6 ? sr / l : 0; }
/** Mesure le bruit de la piece pendant ms */
export async function ecouterPiece(ms = 2000) { const v = []; for (let i = 0; i < ms / 50; i++) { await new Promise(r => setTimeout(r, 50)); v.push(micro.db || -60); } v.sort((a, b) => a - b); micro.fond = Math.max(-75, Math.min(-22, v[Math.floor(v.length * .25)])); }
/** Reglage par joueur : il souffle (ou crie) fort pendant ms, et c'est SON maximum. Rend faux si on n'a presque rien entendu */
export async function mesurerFort(ms = 1800) { const v = []; for (let i = 0; i < ms / 40; i++) { await new Promise(r => setTimeout(r, 40)); v.push(micro.db ?? -90); } v.sort((a, b) => a - b); const f = v[Math.floor(v.length * .7)]; if (f - micro.fond < 7) return false; micro.fort = f; return true; }
export function fermerMicro() { if (natif) { natif(); natif = null; } clearInterval(boucle); if (fluxM) fluxM.getTracks().forEach(t => t.stop()); if (audio) audio.close(); ana = audio = fluxM = null; micro.niveau = micro.souffle = micro.note = 0; }
