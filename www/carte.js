/* La carte : le vrai etage du jeu, en 3D, allege par tools/carte3d (docs/PROTOCOLE.md, « La carte »). Toujours couchee : si le telephone est debout, c'est la page qui tourne.
   Un doigt : tourner. Deux doigts : zoomer, deplacer, pivoter. Sert aussi a choisir quelqu'un ou une case. Rien n'est decide ici. */
import * as THREE from '/lib/three.module.js';
import { figurine } from '/avatar3d.js';

const V = THREE.Vector3, RAYON = 1.5, DESSUS = .17, ENCRE = '#2b1426', borne = (v, a, b) => Math.max(a, Math.min(b, v)), HUIT = 15;
const HAUT = 2.35;                    // au-dessus de la tete d'un joueur
const el = (t, a = {}, ...e) => { const x = Object.assign(document.createElement(t), a); x.append(...e); return x; };

// ---------------------------------------------------------------- les fichiers : etageN.bin et solN.webp
const lus = new Map();
function lireEtage(no) {
  if (!lus.has(no)) lus.set(no, fetch(`/carte/etage${no}.bin`).then(r => { if (!r.ok) throw new Error('carte ' + r.status); return r.arrayBuffer(); }).then(b => {
    const n = new DataView(b).getUint32(0, true), d = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let q = 4 + n;
    const g = new THREE.BufferGeometry(), p = new Int16Array(b, q, d.n * 3); q += Math.ceil(d.n * 6 / 4) * 4; const c = new Uint8Array(b, q, d.n * 3); q += Math.ceil(d.n * 3 / 4) * 4; const i = new (d.court ? Uint16Array : Uint32Array)(b, q, d.t);
    const pos = new Float32Array(d.n * 3); for (let k = 0; k < pos.length; k++) pos[k] = p[k] / 200; const lin = Float32Array.from({ length: 256 }, (_, k) => new THREE.Color().setRGB(k / 255, 0, 0, THREE.SRGBColorSpace).r), col = new Float32Array(c.length); for (let k = 0; k < c.length; k++) col[k] = lin[c[k]];
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(i, 1)); return { ...d, g };
  }).catch(e => { lus.delete(no); throw e; })); return lus.get(no);
}
/** Les dix chiffres et la banane : un rang tous les 10 m dans « etage 7 » */
let objets = null; const lireObjets = () => objets ||= lireEtage(7).then(({ g }) => {
  const p = g.attributes.position, ix = g.index.array, l = Array.from({ length: 11 }, () => []); for (let i = 0; i < ix.length; i += 3) { const k = Math.round(p.getX(ix[i]) / 10); l[k].push(ix[i], ix[i + 1], ix[i + 2]); }
  return l.map((t, k) => { const h = new THREE.BufferGeometry(); h.setAttribute('position', p.clone().applyMatrix4(new THREE.Matrix4().makeTranslation(-10 * k, 0, 0))); h.setAttribute('color', g.attributes.color); h.setIndex(t); return h; });
}).catch(e => { objets = null; throw e; });
const image = u => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = u; });

/** Le dessus d'une case, comme dans le jeu (case_plateau.gd) */
const dessus = new Map(); async function dessusDe(type, n, C) {
  const cle = type + n; if (dessus.has(cle)) return dessus.get(cle); const [c, p] = C[type] || ['#f4f1ea', ''], T = 256, t = el('canvas', { width: T, height: T }), g = t.getContext('2d'), M = T / 2;
  g.fillStyle = c; g.fillRect(0, 0, T, T); const d = g.createRadialGradient(M, M, M * .55, M, M, M); d.addColorStop(0, '#0000'); d.addColorStop(1, '#0003'); g.fillStyle = d; g.fillRect(0, 0, T, T);
  if (p.includes('%d')) { g.fillStyle = '#fff'; g.font = '150px Lilita,Nunito,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.replace('%d', n || 3), M, M + 8); }
  else if (p) try { const im = await image(`/jeux/ui/case_${p}.png`), k = T * .64; if (['neutre', 'depart', 'arrivee'].includes(type)) g.filter = 'brightness(.35)'; g.drawImage(im, M - k / 2, M - k / 2, k, k); } catch { }
  const x = new THREE.CanvasTexture(t); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; dessus.set(cle, x); return x;
}

/** hote : l'element plein ecran. o : { textes, cases (type -> [couleur, dessin]), tenues, peaux, fermer(), choisir(place) } */
export async function creerCarte(hote, o) {
  const T = o.textes, cadre = el('div', { className: 'c3-cadre' }), toile = el('canvas'), noms = el('div', { className: 'c3-noms' }), titre = el('h1'), aide = el('p', { className: 'c3-aide' }), onglets = el('nav'), attente = el('p', { className: 'c3-attente' }, T.charge);
  const bouton = (cl, x, f) => { const b = el('button', { type: 'button', className: cl }, x); b.onclick = f; return b; };
  const outils = el('div', { className: 'c3-outils' }, bouton('', T.moi, () => { suivreMoi(); }), bouton('', T.tout, () => { vueLarge(true); }), bouton('', T.dessus, () => { viser({ pente: 1.5 }); })), ferme = bouton('c3-ferme', T.fermer, () => o.fermer()), valide = bouton('gros valide c3-valide', '', () => { if (choisi === null) return; const q = choisi; valide.disabled = true; o.choisir(q); });
  cadre.append(toile, noms, el('header', {}, titre, onglets), outils, aide, valide, ferme, attente); hote.replaceChildren(cadre);
  const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance' }); rendu.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 2, .5, 260), decor = new THREE.Group(), cases = new THREE.Group(), choses = new THREE.Group(), gens = new THREE.Group(); scene.add(decor, cases, choses, gens, new THREE.HemisphereLight('#ffffff', '#a08a96', 2.5)); const soleil = new THREE.DirectionalLight('#fff3e0', 1.7); soleil.position.set(9, 20, 12); scene.add(soleil);
  const matDecor = new THREE.MeshBasicMaterial({ vertexColors: true }), matObjets = new THREE.MeshBasicMaterial({ vertexColors: true }), matMurs = new THREE.MeshBasicMaterial({ vertexColors: true }), rayonX = { masque: { value: null }, zone: { value: new THREE.Vector4() }, oeil: { value: new V() }, fane: { value: 0 } }, matBague = new THREE.MeshLambertMaterial({ color: '#aeb4c4' }), geoBague = new THREE.CylinderGeometry(RAYON, RAYON, .12, 40), geoDessus = new THREE.CylinderGeometry(RAYON - .3, RAYON - .25, .13, 40), geoPicto = new THREE.CircleGeometry(RAYON - .3, 40).rotateX(-Math.PI / 2), geoHalo = new THREE.RingGeometry(RAYON + .06, RAYON + .42, 48).rotateX(-Math.PI / 2), geoRond = new THREE.RingGeometry(.52, .76, 40).rotateX(-Math.PI / 2), geoOmbre = new THREE.CircleGeometry(.72, 24).rotateX(-Math.PI / 2), matOmbre = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .28, depthWrite: false });

  // La fete se fane : le decor (pas les joueurs ni les chiffres) perd ses couleurs, comme a la tele
  const faner = s => { s.uniforms.fane = rayonX.fane; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float fane;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, dot(diffuseColor.rgb, vec3(.3, .59, .11)) * vec3(.52, .56, .46), fane);'); }; matDecor.onBeforeCompile = faner;
  // Rayons X : un mur ou une colonne qui passerait devant le chemin (ou devant un joueur, 1,5 m plus haut) disparait a cet endroit. Le masque est le dessin du chemin vu de dessus
  matMurs.onBeforeCompile = s => {
    Object.assign(s.uniforms, rayonX); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 ici;').replace('#include <begin_vertex>', '#include <begin_vertex>\nici = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 ici; uniform sampler2D masque; uniform vec4 zone; uniform vec3 oeil;
float chemin(float h) { if (ici.y < h + .25 || oeil.y < ici.y + .05) return 0.; vec2 q = oeil.xz + (ici.xz - oeil.xz) * (oeil.y - h) / (oeil.y - ici.y); q = (q - zone.xy) / zone.zw; return q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1. ? 0. : texture2D(masque, vec2(q.x, 1. - q.y)).r; }`)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (max(chemin(0.), chemin(1.5)) > .25 + .5 * fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5)) discard;');
  };
  const LARGE = { 3: 2.2, 5: 2.9 };     // demi-largeur degagee ; ailleurs, rien ne cache vraiment le chemin
  function masquer(d) { const [x, z, l, h] = d.zone, k = 6, t = el('canvas', { width: Math.round(l * k), height: Math.round(h * k) }), g = t.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, t.width, t.height); g.filter = 'blur(2px)'; g.strokeStyle = '#fff'; g.lineWidth = LARGE[d.no] * 2 * k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); let avantP = null; for (const p of d.points) { const a = avantP; avantP = p; g[a && Math.hypot(a[0] - p[0], a[2] - p[2]) < 7 ? 'lineTo' : 'moveTo']((p[0] - x) * k, (p[2] - z) * k); if (!a || Math.hypot(a[0] - p[0], a[2] - p[2]) >= 7) g.lineTo((p[0] - x) * k + .1, (p[2] - z) * k); } g.stroke(); if (rayonX.masque.value) rayonX.masque.value.dispose(); rayonX.masque.value = new THREE.CanvasTexture(t); rayonX.zone.value.set(x, z, l, h); }

  let etage = null, info = null, voulu = null, vus = [], choisi = null, choix = null, ouvert = false, etats = {}, equipe = [], moi = -1, jeton = 0, avant = 0, sale = true, tournee = false;
  const persos = new Map();             // place -> { fig, boite, nom, halo, x, z, cap, case }
  const c = { tour: .3, pente: .85, loin: 60, x: 0, z: 0 }, b = { ...c }; let large = c.loin;      // ou est la camera, ou elle va
  const viser = v => { Object.assign(b, v); sale = true; };

  // ---------------------------------------------------------------- camera
  const taille = () => [cadre.clientWidth || 2, cadre.clientHeight || 1];
  function placer(q) { const p = q.pente, r = Math.cos(p) * q.loin; cam.position.set(q.x + Math.sin(q.tour) * r, .8 + Math.sin(p) * q.loin, q.z + Math.cos(q.tour) * r); cam.lookAt(q.x, .8, q.z); cam.updateMatrixWorld(); rayonX.oeil.value.copy(cam.position); }
  const cadrer = () => { const [W, H] = taille(); cam.aspect = W / H; cam.setViewOffset(W, H, W * .055, 0, W, H); };      // un peu a gauche : les boutons sont a droite
  /** Tout le parcours a l'ecran, le long cote de l'etage dans la largeur du telephone */
  function vueLarge(garder) {
    if (!info) return; const P = info.points, xs = P.map(p => p[0]), zs = P.map(p => p[2]), x0 = Math.min(...xs) - 2, x1 = Math.max(...xs) + 2, z0 = Math.min(...zs) - 2, z1 = Math.max(...zs) + 2, long = z1 - z0 > (x1 - x0) * 1.35, v = { tour: long ? Math.PI / 2 : .22, pente: long ? .72 : .88, x: (x0 + x1) / 2, z: (z0 + z1) / 2, loin: 10 }, w = new V(); cadrer();
    for (; v.loin < 150; v.loin += 1.5) { placer(v); if ([[x0, z0], [x1, z0], [x0, z1], [x1, z1]].every(([x, z]) => [0, 2.4].every(y => { w.set(x, y, z).project(cam); return w.x > -.95 && w.x < .80 && w.y < .80 && w.y > -.90; }))) break; }
    large = v.loin; Object.assign(b, v); if (!garder) Object.assign(c, v); placer(c); sale = true;
  }
  function suivreMoi() { const e = Object.keys(etats).find(k => (etats[k].j || []).some(([p]) => p === moi)); if (e && +e !== etage) aller(+e); const q = persos.get(moi); if (q) viser({ x: q.x, z: q.z, loin: 15, pente: .62 }); }

  // ---------------------------------------------------------------- doigts : positions dans le repere de la carte (la page peut etre tournee)
  const doigts = new Map(), local = e => { const r = cadre.getBoundingClientRect(); return tournee ? { x: e.clientY - r.top, y: r.right - e.clientX } : { x: e.clientX - r.left, y: e.clientY - r.top }; }; let geste = null, elan = 0;
  const glisser = (dx, dy) => { const k = 2 * Math.tan(cam.fov * Math.PI / 360) * c.loin / taille()[1], s = Math.sin(b.tour), q = Math.cos(b.tour), y = dy * k / Math.max(.45, Math.sin(b.pente)), z = info ? info.zone : [-30, -30, 60, 60]; viser({ x: borne(b.x - dx * k * q - y * s, z[0], z[0] + z[2]), z: borne(b.z + dx * k * s - y * q, z[1], z[1] + z[3]) }); };
  const zoomer = f => viser({ loin: borne(b.loin * f, 6, Math.max(40, large * 1.35)) });
  const paire = () => { const [p, q] = [...doigts.values()]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, d: Math.max(20, Math.hypot(p.x - q.x, p.y - q.y)), a: Math.atan2(q.y - p.y, q.x - p.x) }; };
  toile.addEventListener('pointerdown', e => { toile.setPointerCapture(e.pointerId); doigts.set(e.pointerId, local(e)); elan = 0; geste = doigts.size === 1 ? { ...local(e), t: e.timeStamp, bouge: 0, seul: true, droit: e.button === 2 } : { ...(geste || {}), seul: false }; if (doigts.size === 2) geste.p = paire(); });
  toile.addEventListener('pointermove', e => {
    const p = doigts.get(e.pointerId); if (!p) return; const n = local(e), dx = n.x - p.x, dy = n.y - p.y; doigts.set(e.pointerId, n);
    if (doigts.size === 1) { geste.bouge += Math.hypot(dx, dy); if (geste.bouge < 7) return; if (geste.droit) return glisser(dx, dy); elan = -dx * .0075; viser({ tour: b.tour + elan, pente: borne(b.pente + dy * .006, .16, 1.54) }); }
    else if (doigts.size === 2 && geste.p) { const q = paire(), o = geste.p; let a = q.a - o.a; if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; zoomer(o.d / q.d); glisser(q.x - o.x, q.y - o.y); viser({ tour: b.tour + a }); geste.p = q; }
  });
  const lever = e => { if (!doigts.delete(e.pointerId)) return; if (e.type === 'pointerup' && geste && geste.seul && geste.bouge < 9 && e.timeStamp - geste.t < 500) toucher(local(e)); if (!geste || !geste.seul) elan = 0; if (doigts.size === 1) geste.p = null; };
  for (const n of ['pointerup', 'pointercancel']) toile.addEventListener(n, lever); toile.addEventListener('wheel', e => { e.preventDefault(); zoomer(Math.exp(e.deltaY * .0012)); }, { passive: false }); toile.addEventListener('contextmenu', e => e.preventDefault());
  const ecran = (x, y, z) => { const [W, H] = taille(), v = new V(x, y, z).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, vu: v.z < 1 }; };
  /** On vise large : le joueur (ou la case) permis le plus proche du doigt */
  function toucher(p) {
    let m = 56, q = null; const voir = (id, x, y, z) => { const s = ecran(x, y, z), d = Math.hypot(s.x - p.x, s.y - p.y); if (s.vu && d < m) { m = d; q = id; } };
    if (choix && choix.cases) { for (const [id, k] of choix.cases) voir(id, info.points[k][0], .2, info.points[k][2]); } else for (const [id, g] of persos) if (g.boite.visible && (!choix || choix.gens.has(id))) for (const y of [.5, 1.3, 2.1, 2.7]) voir(id, g.x, y, g.z);
    if (q === null) return; if (choix) return prendre(q); const g = persos.get(q); if (g) viser({ x: g.x, z: g.z, loin: Math.min(b.loin, 15) });
  }
  function prendre(q) { choisi = q; if (navigator.vibrate) navigator.vibrate(12); const k = choix.cases && choix.cases.get(q), g = persos.get(q); if (choix.cases) viser({ x: info.points[k][0], z: info.points[k][2], loin: Math.min(b.loin, 26) }); else if (g) viser({ x: g.x, z: g.z, loin: Math.min(b.loin, 22) }); habiller(); }

  // ---------------------------------------------------------------- l'etage
  const vider = g => { for (const x of [...g.children]) g.remove(x); };
  async function aller(no) {
    if (no === voulu) return; voulu = no; const j = ++jeton; attente.hidden = false; attente.textContent = T.charge;
    try {
      const [d, sol] = await Promise.all([lireEtage(no), new THREE.TextureLoader().loadAsync(`/carte/sol${no}.webp`)]); if (j !== jeton) return; sol.colorSpace = THREE.SRGBColorSpace; sol.anisotropy = 8;
      const pieces = await Promise.all(d.points.map((_, k) => dessusDe(d.types[k], d.nb && d.nb[k], o.cases))); if (j !== jeton) return; etage = no; info = d; vider(decor); vider(cases); const [x, z, l, h] = d.zone, f = new THREE.Color('#' + d.fond); scene.background = f.clone().lerp(new THREE.Color('#1b1026'), .55);
      const plan = new THREE.Mesh(new THREE.PlaneGeometry(l, h).rotateX(-Math.PI / 2), Object.assign(new THREE.MeshBasicMaterial({ map: sol }), { onBeforeCompile: faner })); plan.position.set(x + l / 2, 0, z + h / 2); const socle = new THREE.Mesh(new THREE.BoxGeometry(l, .9, h), new THREE.MeshBasicMaterial({ color: f.clone().lerp(new THREE.Color('#1b1026'), .8) })); socle.position.set(x + l / 2, -.47, z + h / 2); decor.add(plan, socle, new THREE.Mesh(d.g, LARGE[no] ? (masquer(d), matMurs) : matDecor));
      d.points.forEach((p, k) => { const g = new THREE.Group(), a = new THREE.Mesh(geoBague, matBague), m = new THREE.Mesh(geoDessus, new THREE.MeshLambertMaterial({ color: (o.cases[d.types[k]] || ['#f4f1ea'])[0] })), t = new THREE.Mesh(geoPicto, new THREE.MeshBasicMaterial({ map: pieces[k] })), r = new THREE.Mesh(geoHalo, new THREE.MeshBasicMaterial({ color: '#ffe15a', side: THREE.DoubleSide })); a.position.y = .06; m.position.y = .1; t.position.y = DESSUS; r.position.y = .16; r.visible = false; g.add(a, m, t, r); g.position.set(p[0], .01, p[2]); if (no === 6 && k === 0) g.scale.set(1.95, 1, 1.95); g.userData = { t, r, m, type: d.types[k] }; cases.add(g); });
      attente.hidden = true; peupler(true); vueLarge(); titres(); habiller();
    } catch (e) { console.warn('carte 3D', e); if (j === jeton) { voulu = null; attente.hidden = false; attente.textContent = T.rate; } }
  }
  const versSuite = k => { const P = info.points, r = (etats[6] || {}).s || 1, s = etage === 6 ? (k === 0 ? 1 : r < 0 ? ((k - 1) % HUIT ? k - 1 : 0) : k % HUIT ? k + 1 : 0) : Math.min(k + 1, P.length - 1), a = P[k], d = P[s === k ? k - 1 : s], v = Math.atan2(d[0] - a[0], d[2] - a[2]); return s === k ? v + Math.PI : v; };
  /** Les joueurs, les bananes, les chiffres et les portes, la ou le PC dit qu'ils sont */
  function peupler(net) {
    const e = etats[etage] || {}, ici = new Set(), par = {}; if (!info) return; for (const [p, k] of e.j || []) (par[k] ||= []).push(p);
    for (const k in par) { const l = par[k].sort((x, y) => x - y), P = info.points[k], cap = versSuite(+k); if (!P) continue; const r = l.length < 2 ? 0 : .82 / Math.sin(Math.PI / l.length); l.forEach((p, i) => { ici.add(p); const a = cap + 2 * Math.PI * i / l.length + (l.length === 2 ? Math.PI / 2 : 0), q = persos.get(p); if (!q) return; Object.assign(q, { vx: P[0] + Math.sin(a) * r, vz: P[2] + Math.cos(a) * r, y: r < RAYON ? DESSUS : .02, cap, case: +k }); if (net || !q.boite.visible) { q.x = q.vx; q.z = q.vz; } }); }
    for (const [p, q] of persos) { q.boite.visible = ici.has(p); q.nom.hidden = !ici.has(p); }
    for (const g of cases.children) { const k = cases.children.indexOf(g), t = (e.t || {})[k] || info.types[k]; if (g.userData.type !== t) { g.userData.type = t; g.userData.m.material.color.set((o.cases[t] || ['#f4f1ea'])[0]); dessusDe(t, 3, o.cases).then(x => { if (g.userData.type === t) { g.userData.t.material.map = x; sale = true; } }); } }
    rayonX.fane.value = (e.f || 0) / 10 * .85; const cle = JSON.stringify([etage, e.b, e.c, e.p, e.s]); if (cle !== choses.cle) { choses.cle = cle; vider(choses); poserChoses(e, cle); } sale = true;
  }
  const formeFleche = (() => { const s = new THREE.Shape([[-.16, -.52], [.1, -.52], [.42, 0], [.1, .52], [-.16, .52], [.16, 0]].map(p => new THREE.Vector2(...p))); return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2); })(), matsFleche = ['#c2541c', '#1b6d96'].map(color => new THREE.MeshBasicMaterial({ color }));
  async function poserChoses(e, cle) {
    if (e.s) for (let k = 1; k < 2 * HUIT; k++) { if (k === HUIT) continue; const a = info.points[k], d = info.points[k + 1], m = new THREE.Mesh(formeFleche, matsFleche[k > HUIT ? 1 : 0]); m.position.set((a[0] + d[0]) / 2, .04, (a[2] + d[2]) / 2); m.rotation.y = Math.atan2(-(d[2] - a[2]), d[0] - a[0]) + (e.s < 0 ? Math.PI : 0); choses.add(m); }
    for (const [k, z] of (e.p || [])) { const h = 4.4, g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(6.2, h, .35), new THREE.MeshLambertMaterial({ color: '#8c1f38', transparent: true, opacity: .82 })), t = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: await dessusDe('porte', 0, o.cases), side: THREE.DoubleSide })); t.position.z = .2; const u = t.clone(); u.position.z = -.2; u.rotation.y = Math.PI; g.add(m, t, u); g.position.set(info.points[k][0], h / 2, z); if (choses.cle === cle) choses.add(g); }
    if (!(e.b || []).length && !(e.c || []).length) { sale = true; return; } const G = await lireObjets().catch(() => null); if (!G || choses.cle !== cle) return;
    for (const k of e.b || []) { const m = new THREE.Mesh(G[10], matObjets), p = info.points[k]; m.scale.setScalar(1.15); m.position.set(p[0], DESSUS, p[2]); choses.add(m); }
    for (const [n, k] of e.c || []) { const m = new THREE.Mesh(G[n], matObjets), p = info.points[k]; m.position.set(p[0], DESSUS, p[2]); m.userData.saute = true; m.userData.face = true; choses.add(m); } sale = true;
  }
  /** Fabrique (ou refait) les personnages quand l'equipe change */
  async function recruter(l) {
    equipe = l; for (const [p, q] of persos) if (!l.some(x => x.place === p && JSON.stringify(x.cfg) === q.cle)) { q.fig && q.fig.jeter(); gens.remove(q.boite); q.nom.remove(); persos.delete(p); }
    for (const j of l) if (!persos.has(j.place)) {
      const q = { boite: new THREE.Group(), nom: el('b', {}, j.place === moi ? T.toi : j.nom), cle: JSON.stringify(j.cfg), x: 0, z: 0, vx: 0, vz: 0, y: 0, cap: 0, couleur: j.couleur }; persos.set(j.place, q); q.nom.className = j.place === moi ? 'moi' : ''; q.nom.style.setProperty('--j', j.couleur); noms.append(q.nom);
      const om = new THREE.Mesh(geoOmbre, matOmbre); om.position.y = .02; q.rond = new THREE.Mesh(geoRond, new THREE.MeshBasicMaterial({ color: j.couleur })); q.rond.position.y = .03; q.boite.add(om, q.rond); q.boite.visible = false; gens.add(q.boite);
      figurine(j.cfg, (o.peaux.find(p => p.id === j.cfg.peau) || o.peaux[0]).hex, o.tenues).then(f => { if (persos.get(j.place) !== q) return f.jeter(); q.fig = f; q.boite.add(f.objet); sale = true; }).catch(e => console.warn('figurine', e));
    }
    if (info) peupler(true);
  }

  // ---------------------------------------------------------------- textes, onglets, choix
  function titres() { titre.textContent = choix ? choix.titre : T.etages[etage] || ''; onglets.hidden = vus.length < 2; onglets.replaceChildren(...(vus.length < 2 ? [] : vus.map(n => { const x = bouton('', T.etages[n], () => { choisi = null; aller(n); }); x.setAttribute('aria-pressed', n === etage); return x; }))); }
  function habiller() {
    for (const [p, q] of persos) { const ok = !choix || (choix.gens && choix.gens.has(p)); q.nom.classList.toggle('loin', !!choix && !ok); q.nom.classList.toggle('cible', !!choix && !!ok); q.nom.classList.toggle('pris', choisi === p && !!choix && !choix.cases); q.rond.scale.setScalar(choix && ok ? 1.5 : 1); }
    cases.children.forEach((g, k) => { const id = choix && choix.cases ? [...choix.cases].find(([, x]) => x === k) : null; g.userData.r.visible = !!id; g.userData.r.material.color.set(id && choisi === id[0] ? '#ffffff' : '#ffe15a'); });
    cadre.classList.toggle('choix', !!choix); valide.hidden = !choix || choisi === null; ferme.textContent = choix ? T.liste : T.fermer; if (choix && choisi !== null) { const l = choix.l.find(x => x.place === choisi); valide.disabled = false; valide.textContent = T.valider.replace('%s', l ? l.nom.replace(/^Case (?=\d)/, T.la_case + ' ') : ''); }
    aide.textContent = choix ? (choisi === null ? (choix.cases ? T.touche_case : T.touche_joueur) : (choix.l.find(x => x.place === choisi) || {}).detail || '') : T.aide; aide.hidden = !aide.textContent; sale = true;
  }

  // ---------------------------------------------------------------- image : 30 par seconde au plus, rien du tout quand la carte est fermee
  const w = new V(); let suite = 0; function dessiner(t) {
    cancelAnimationFrame(suite); if (!ouvert) return; suite = requestAnimationFrame(dessiner); if (document.hidden || t - avant < 30) return; const dt = Math.min(.08, (t - avant) / 1000); avant = t; const [W, H] = taille(); if (W < 10 || H < 10) return; const pr = rendu.getPixelRatio();
    if (toile.width !== Math.floor(W * pr) || toile.height !== Math.floor(H * pr)) { rendu.setSize(W, H, false); cadrer(); }
    if (!doigts.size && Math.abs(elan) > .0005) { elan *= Math.exp(-4 * dt); b.tour += elan; } const k = 1 - Math.exp(-(doigts.size ? 26 : 9) * dt); for (const n in c) c[n] += (b[n] - c[n]) * k; placer(c);
    for (const q of persos.values()) { if (!q.boite.visible) continue; const d = Math.hypot(q.vx - q.x, q.vz - q.z), pas = Math.min(1, 7 * dt); q.x += (q.vx - q.x) * pas; q.z += (q.vz - q.z) * pas; q.boite.position.set(q.x, q.y + Math.min(1, d * .5) * Math.abs(Math.sin(t / 130)), q.z); q.boite.rotation.y = q.cap; if (q.fig) q.fig.avancer(dt); }
    for (const m of choses.children) if (m.userData.saute) { m.position.y = DESSUS + Math.abs(Math.sin(t / 420)) * .35; m.rotation.y = c.tour; }
    if (choix && choix.cases) cases.children.forEach(g => { if (g.userData.r.visible) g.userData.r.scale.setScalar(1 + .06 * Math.sin(t / 180)); });
    rendu.render(scene, cam);
    // les noms : au-dessus des tetes ; ceux qui se chevauchent s'empilent, le plus proche devant
    const l = []; for (const [p, q] of persos) if (q.boite.visible) { const s = ecran(q.x, q.boite.position.y + HAUT, q.z); s.q = q; s.p = p; w.set(q.x, 1, q.z); s.d = w.distanceTo(cam.position); q.l ||= q.nom.offsetWidth; l.push(s); }
    l.sort((x, y) => y.y - x.y); const mis = []; for (const s of l) { let y = s.y - 6; for (let i = 0; i < 9 && mis.some(m => Math.abs(m.x - s.x) < (m.l + s.q.l) / 2 + 2 && Math.abs(m.y - y) < 23); i++) y -= 8; mis.push({ x: s.x, y, l: s.q.l }); s.q.nom.style.transform = `translate(${s.x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; s.q.nom.style.zIndex = Math.round(500 - s.d); s.q.nom.style.visibility = s.vu ? '' : 'hidden'; }
  }
  const poser = () => { tournee = innerHeight > innerWidth; hote.classList.toggle('tourne', tournee); }; poser(); const reposer = () => { poser(); if (!ouvert) return; requestAnimationFrame(() => vueLarge(true)); }; addEventListener('resize', reposer);
  return {
    /** m : {e: mon etage, l: {etage: {j: [[place, case]], b: [cases], c: [[chiffre, case]], p: [[case, z]] portes fermees, t: {case: type}}}} */
    maj(m) { etats = m.l; const n = Object.keys(m.l).map(Number); vus = choix && !choix.cases ? n.filter(x => (m.l[x].j || []).some(([p]) => choix.gens.has(p))) : [m.e]; if (!vus.length) vus = [m.e]; if (!vus.includes(voulu)) { choisi = null; aller(vus[0]); } else { peupler(false); titres(); } },
    equipe(l, place) { moi = place; recruter(l); },
    /** x : null, ou { titre, l: [{place, nom, detail, case}], parCase } */
    choix(x) { choisi = null; choix = x && { ...x, gens: new Set(x.parCase ? [] : x.l.map(y => y.place)), cases: x.parCase ? new Map(x.l.map(y => [y.place, y.case])) : null }; if (info) { titres(); habiller(); } },
    ouvrir(v) { if (v === ouvert) return; ouvert = v; if (v) { avant = 0; poser(); requestAnimationFrame(() => { vueLarge(); suite = requestAnimationFrame(dessiner); }); } },
    /** essais : camera et etat */ essai: { viser(v) { Object.assign(b, v); Object.assign(c, v); }, b, prendre, lire: () => ({ etage, choisi, tris: rendu.info.render.triangles, appels: rendu.info.render.calls, large }) }
  };
}
