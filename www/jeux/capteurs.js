// Capteurs du telephone : inclinaison, secousses, pointeur, camera, micro. N'envoie rien : les manettes lisent ces valeurs (docs/minijeux/SOCLE.md)
const rad = Math.PI / 180, borne = (v, a = -1, b = 1) => Math.max(a, Math.min(b, v));
export const mouvement = { vu: false, tactile: false, up: [0, 0, 1], avant: [0, 1, 0], energie: 0, pic: 0, rot: [0, 0, 0], acc: [0, 0, 0] };
let ouvert = false, base = null, zero = [0, 0], grav = null;
/** Demande les capteurs de mouvement ; a appeler dans un appui (iPhone). Rend vrai si on peut jouer. */
export async function ouvrirMouvement() {
  if (ouvert) return true;
  for (const E of [window.DeviceOrientationEvent, window.DeviceMotionEvent]) if (E && E.requestPermission) { try { if (await E.requestPermission() !== 'granted') return false; } catch { return false; } }
  addEventListener('deviceorientation', o => {
    if (o.beta === null) return; const m = mouvement; m.vu = true; m.tactile = false; const [a, b, g] = [o.alpha || 0, o.beta, o.gamma].map(v => v * rad), [ca, sa, cb, sb, cg, sg] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(g), Math.sin(g)];
    m.up = [-cb * sg, sb, cb * cg]; m.avant = [-sa * cb, ca * cb, sb]; m.mat = [[ca * cg - sa * sb * sg, -sa * cb, ca * sg + sa * sb * cg], [sa * cg + ca * sb * sg, ca * cb, sa * sg - ca * sb * cg], [-cb * sg, sb, cb * cg]];      // telephone -> monde
  });
  addEventListener('devicemotion', e => {
    const m = mouvement, r = e.rotationRate || {}; let a = e.acceleration; if (!a || a.x === null) { const q = e.accelerationIncludingGravity; if (!q || q.x === null) return; grav = grav ? grav.map((v, i) => v * .9 + [q.x, q.y, q.z][i] * .1) : [q.x, q.y, q.z]; a = { x: q.x - grav[0], y: q.y - grav[1], z: q.z - grav[2] }; }
    m.vu = true; m.acc = [a.x || 0, a.y || 0, a.z || 0]; m.rot = [r.beta || 0, r.gamma || 0, r.alpha || 0]; const n = Math.hypot(...m.acc); m.pic = Math.max(m.pic, n); m.energie += (borne(n / 22, 0, 1) - m.energie) * .18;      // plafonne : secouer plus fort que 2 g ne sert a rien (securite)
  });
  ouvert = true; await new Promise(r => setTimeout(r, 900)); if (!mouvement.vu) mouvement.tactile = true;                       // pas de capteur : on joue au doigt
  return true;
}
/** Volant, telephone couche : -1 a 1, plein a 40 degres. sens = 1 ou -1 selon le cote ou se trouve le haut de l'ecran */
export const volant = sens => borne(mouvement.up[1] * sens / Math.sin(40 * rad));
/** Plateau, telephone a plat : [droite, vers soi], plein a 28 degres, par rapport au zero */
export const plateau = () => { const u = mouvement.up, k = Math.sin(28 * rad); return [borne((-u[0] - zero[0]) / k), borne((-u[1] - zero[1]) / k)]; };
export const zeroPlateau = () => { zero = [-mouvement.up[0], -mouvement.up[1]]; };
/** Pointeur : [x, y] sur la tele, -1 a 1 ; le centre est la direction visee a l'appel de centrer() */
export const centrer = () => { tele = azimut(); const a = mouvement.avant; base = [Math.atan2(a[0], a[1]), Math.asin(borne(a[2]))]; };
/** Azimut vise : celui de la camera arriere si le telephone est tenu debout, sinon celui de son bord haut (tenu a plat) */
export const azimut = () => { const m = mouvement.mat, a = mouvement.avant; return m && Math.hypot(m[0][2], m[1][2]) > .5 ? Math.atan2(-m[0][2], -m[1][2]) : Math.atan2(a[0], a[1]); };
let tele = null; export const cap0 = () => tele;                                       // azimut de la tele, apres centrer()
export function pointeur() { if (!base) return [0, 0]; const a = mouvement.avant; let d = Math.atan2(a[0], a[1]) - base[0]; d = Math.atan2(Math.sin(d), Math.cos(d)); return [borne(Math.tan(borne(d, -1.2, 1.2)) / Math.tan(24 * rad), -1.15, 1.15), borne(-Math.tan(Math.asin(borne(a[2])) - base[1]) / Math.tan(14.5 * rad), -1.15, 1.15)]; }

// ---------------------------------------------------------------- camera
let flux = null, video = null;
export async function ouvrirCamera() {
  if (flux && flux.active) return true;
  try { flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false }); } catch { return false; }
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
export function fermerCamera() { if (flux) flux.getTracks().forEach(t => t.stop()); flux = video = null; }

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
