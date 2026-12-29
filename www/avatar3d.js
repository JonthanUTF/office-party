// Apercu 3D du personnage. Memes algorithmes que le PC : palette (palette.gd) et visage par os (face_rig.gd). Contrat : docs/AVATAR.md
import * as THREE from '/lib/three.module.js';
import { GLTFLoader } from '/lib/addons/loaders/GLTFLoader.js';
import { clone } from '/lib/addons/utils/SkeletonUtils.js';

const NOMS = ['skin', 'hair', 'eye', 'mouth_in', 'tongue', 'teeth', 'blush', 'top', 'top_dk', 'collar', 'jacket', 'jacket_dk', 'tie', 'pants', 'shoe', 'sole', 'lanyard', 'badge', 'glasses', 'button', 'skirt', 'belt', 'hair_dk', 'skin_dk'];
const FORCE = { eye: .6, mouth_in: .8, teeth: .5, badge: .5, collar: .8 };
const BASE = { skin: '#f7c8a8', hair: '#704832', top: '#fafaf7', jacket: '#465492', tie: '#e23a4a', pants: '#34407a', skirt: '#3e4884', shoe: '#362e46', glasses: '#2c2c3c', eye: '#1c1824', mouth_in: '#962448', tongue: '#ee607a', teeth: '#fcf8ee', collar: '#fafaf6', sole: '#e8e4d8', lanyard: '#f6c448', badge: '#fcfcfa', button: '#f6c448', belt: '#704836' };
// cheveux : degrade plus fort et traits de meches, meme table que palette.gd
const TRAITS = [0, -.04, -.15, -.05, .05, .07, .02, -.06, -.19, -.08, .03, .07, .09, .04, -.03, -.12, -.21, -.09, .02, .06, .03, -.05, -.16, -.06, 0, 0, 0, 0, 0, 0, 0, 0];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const css = c => `rgb(${c.map(Math.round)})`;

function peindre(g, T, couleurs) {
  const c = {}; for (const k in BASE) c[k] = rgb(couleurs[k] || BASE[k]);
  const mul = (a, x, y = x, z = x) => [a[0] * x, a[1] * y, a[2] * z];
  c.skin_dk = mul(c.skin, .95, .86, .84); c.blush = c.skin.map((v, i) => v + ([244, 104, 130][i] - v) * .55);
  c.top_dk = mul(c.top, .8); c.jacket_dk = mul(c.jacket, .68); c.hair_dk = mul(c.hair, .68);
  const cw = T / 8, ch = T / 4, degrade = (x, y, w, arrets) => { const d = g.createLinearGradient(0, y, 0, y + ch); arrets.forEach(([p, v]) => d.addColorStop(p, v)); g.fillStyle = d; g.fillRect(x, y, w, ch); };
  NOMS.forEach((n, i) => {
    const f = FORCE[n] || 1, b = c[n], x0 = i % 8 * cw, y0 = (i >> 3) * ch;
    if (n === 'hair' || n === 'hair_dk') {
      degrade(x0, y0, cw, [[0, css(b.map(v => v + (255 - v) * .34))], [.42, css(b)], [1, css(b.map((v, k) => v * .42 + [60, 36, 96][k] * .16))]]);
      for (let x = 0; x < cw; x++) { const p = Math.min(31, Math.max(0, (x + .5) / cw * 32 - .5)), q = Math.floor(p), a = TRAITS[q] + (TRAITS[Math.min(31, q + 1)] - TRAITS[q]) * (p - q); g.fillStyle = a < 0 ? `rgba(24,10,44,${-a})` : `rgba(255,255,255,${a})`; g.fillRect(x0 + x, y0, 1, ch); }
      return;
    }
    degrade(i % 8 * cw, (i >> 3) * ch, cw, [[0, css(b.map(v => v + (255 - v) * .2 * f))], [.5, css(b)], [1, css(b.map((v, k) => v * (1 - .36 * f) + [60, 36, 96][k] * .1 * f))]]);
  });
  degrade(0, 3 * ch, T, [[0, '#fff'], [1, css([30.6, 30.6, 30.6])]]);
}

let jambes = {};                                          // tenue -> sorte de jambes, d'apres le catalogue du PC
const visibles = cfg => {
  const o = cfg.outfit, j = jambes[o] || 'pants', v = new Set(['Head', 'Top_' + o, 'ArmL_' + o, 'ArmR_' + o, 'LegL_' + j, 'LegR_' + j]);
  if (cfg.hair !== 'none') v.add('Hair_' + cfg.hair); if (cfg.glasses !== 'none') v.add('Acc_glasses_' + cfg.glasses); /* pas de badge ici : il se gagne a la reception */ return v;
};

// Un exemplaire du personnage : ses pieces, ses os, son visage (memes regles que face_rig.gd)
function monter(racine, mat, exp, anims) {
  const pieces = {}, os = {}, repos = {}, formes = {}, neutre = new THREE.Quaternion(), q = new THREE.Quaternion();
  racine.traverse(o => { if (o.isBone) os[o.name] = o; if (o.isMesh) { o.material = mat; o.frustumCulled = false; pieces[o.name] = o; } });
  for (const nom of exp.shapes) {
    const a = anims.find(x => x.name === 'FX_' + nom), d = {}; if (!a) continue;
    for (const p of a.tracks) {
      const [b, quoi] = p.name.split('.'), o = os[b]; if (!o) continue;
      const r = repos[b] ||= { p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() }, v = p.values;     // on ne garde que ce qui differe du repos
      if (quoi === 'position') { const x = new THREE.Vector3(v[0], v[1], v[2]); if (x.distanceTo(r.p) > 5e-4) (d[b] ||= {}).p = x.sub(r.p); }
      else if (quoi === 'quaternion') { const y = r.q.clone().invert().multiply(new THREE.Quaternion(v[0], v[1], v[2], v[3])); if (2 * Math.acos(Math.min(1, Math.abs(y.w))) > .002) (d[b] ||= {}).q = y; }
      else if (quoi === 'scale') { const x = new THREE.Vector3(v[0], v[1], v[2]); if (x.distanceTo(r.s) > .002) (d[b] ||= {}).s = x.divide(r.s); }
    }
    formes[nom] = d;
  }
  const utiles = [...new Set(Object.values(formes).flatMap(Object.keys))];
  return {
    pieces, montrer(v) { for (const n in pieces) pieces[n].visible = v.has(n); },
    visage(w) {
      for (const b of utiles) {
        const o = os[b], r = repos[b]; o.position.copy(r.p); o.quaternion.copy(r.q); o.scale.copy(r.s);
        for (const f in w) {
          const x = w[f], e = Math.abs(x) > .002 && formes[f] && formes[f][b]; if (!e) continue;
          if (e.p) o.position.addScaledVector(e.p, x);
          if (e.q) o.quaternion.multiply(q.slerpQuaternions(neutre, e.q, Math.min(1, Math.max(0, x))));
          if (e.s) { o.scale.x *= Math.max(e.s.x, .001) ** x; o.scale.y *= Math.max(e.s.y, .001) ** x; o.scale.z *= Math.max(e.s.z, .001) ** x; }
        }
      }
    }
  };
}
const CADRES = { tete: { y: 1.84, h: 1.86, ry: -.38 }, visage: { y: 1.67, h: .86, ry: 0 }, corps: { y: .62, h: 1.5, ry: -.3 } };

/** Le modele, charge une seule fois ; `vierge` n'a jamais bouge : les autres exemplaires en partent */
let lu = null; const lire = () => lu ||= Promise.all([new GLTFLoader().loadAsync('/modele/player.glb'), fetch('/modele/expressions.json').then(r => r.json())]).then(([gltf, exp]) => ({ gltf, exp, vierge: clone(gltf.scene) })).catch(e => { lu = null; throw e; });
const savoirTenues = tenues => { jambes = Object.fromEntries(tenues.map(t => [t.id, t.jambes || 'pants'])); };

/** Un personnage pour la carte (carte.js) : { objet, avancer(dt), jeter() } */
export async function figurine(cfg, peau, tenues) {
  savoirTenues(tenues); const { gltf, exp, vierge } = await lire(), corps = clone(vierge), T = 256, toile = document.createElement('canvas'); toile.width = toile.height = T; peindre(toile.getContext('2d'), T, { ...cfg.colors, skin: peau });
  const tex = new THREE.CanvasTexture(toile); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; const mat = new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }), p = monter(corps, mat, exp, gltf.animations);
  p.montrer(visibles(cfg)); p.visage(exp.expressions[cfg.expression] || {}); const mix = new THREE.AnimationMixer(corps), a = mix.clipAction(gltf.animations.find(x => x.name === 'Idle_A')); a.play(); mix.update(Math.random() * 2);
  return { objet: corps, avancer(dt) { mix.update(dt); }, jeter() { mix.stopAllAction(); tex.dispose(); mat.dispose(); } };
}

export async function creerApercu(canvas, tenues = []) {
  savoirTenues(tenues);
  const rendu = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  rendu.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const { gltf, exp } = await lire();
  const T = 512, toile = document.createElement('canvas'); toile.width = toile.height = T; const g = toile.getContext('2d');
  const tex = new THREE.CanvasTexture(toile); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: .5, metalness: 0, side: THREE.DoubleSide });
  const plateau = () => { const s = new THREE.Scene(), p = new THREE.Group(), l = new THREE.DirectionalLight('#fff1dc', 2.3); l.position.set(2.5, 4, 4); s.add(new THREE.HemisphereLight('#e9ecff', '#8d6a78', 2.1), l, p); return [s, p]; };
  const [scene, pivot] = plateau(), [studio, socle] = plateau(), copie = clone(gltf.scene);
  const perso = monter(gltf.scene, mat, exp, gltf.animations), modele = monter(copie, mat, exp, gltf.animations); pivot.add(gltf.scene); socle.add(copie);
  const cam = new THREE.PerspectiveCamera(26, 1, .1, 50), camV = new THREE.PerspectiveCamera(26, 1, .1, 50), clip = n => gltf.animations.find(a => a.name === n);
  const pose = new THREE.AnimationMixer(copie); pose.clipAction(clip('Idle_A')).play(); pose.update(0);

  const mix = new THREE.AnimationMixer(gltf.scene), poids = Object.fromEntries(exp.shapes.map(n => [n, 0])); let action = null, cible = {}, cligne = 0, prochain = 1.5;
  const jouer = (nom, boucle = true) => { const c = clip(nom); if (!c) return; const a = mix.clipAction(c); a.reset().setLoop(boucle ? THREE.LoopRepeat : THREE.LoopOnce, boucle ? Infinity : 1); a.clampWhenFinished = true; if (action && action !== a) a.crossFadeFrom(action, .25); a.play(); action = a; };
  mix.addEventListener('finished', () => jouer('Idle_A')); jouer('Idle_A');

  let moi = null, gros = 0, vise = 0, angle = 0, elan = 0, doigt = null, visible = true, avant = 0, file = [];
  canvas.addEventListener('pointerdown', e => { doigt = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (doigt === null) return; elan = (e.clientX - doigt) * .012; angle += elan; doigt = e.clientX; });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { doigt = null; });

  function vignette({ c, cfg, cadre, peau }) {                 // dessinee dans un coin de l'image, copiee, puis recouverte par la vraie image
    const r = c.getBoundingClientRect(), pr = rendu.getPixelRatio(); if (!r.width || !c.isConnected) return;
    if (peau) { peindre(g, T, { ...cfg.colors, skin: peau }); tex.needsUpdate = true; }      // un autre joueur : ses couleurs, le temps de sa photo
    const l = Math.min(r.width, canvas.clientWidth), h = Math.min(r.height, canvas.clientHeight), k = CADRES[cadre], v = visibles(cfg);
    if (cadre === 'corps') { v.delete('Head'); v.delete('Hair_' + cfg.hair); v.delete('Acc_glasses_' + cfg.glasses); }
    modele.montrer(v); modele.visage(exp.expressions[cfg.expression] || {}); socle.rotation.y = k.ry;
    camV.aspect = l / h; camV.position.set(0, k.y, k.h / 2 / Math.tan(13 * Math.PI / 180) * Math.max(1, .92 * h / l) + .5); camV.lookAt(0, k.y, 0); camV.updateProjectionMatrix();
    rendu.setViewport(0, 0, l, h); rendu.setScissor(0, 0, l, h); rendu.setScissorTest(true); rendu.clear(); rendu.render(studio, camV); rendu.setScissorTest(false);
    const L = Math.floor(l * pr), H = Math.floor(h * pr); c.width = L; c.height = H; c.getContext('2d').drawImage(canvas, 0, canvas.height - H, L, H, 0, 0, L, H);
    if (peau && moi) { peindre(g, T, moi); tex.needsUpdate = true; }
  }
  function image(t) {
    requestAnimationFrame(image); if (!visible || document.hidden) { avant = t; return; }
    const dt = Math.min(.05, (t - avant) / 1000); avant = t;
    const l = canvas.clientWidth, h = canvas.clientHeight; if (!l || !h) return;
    const pr = rendu.getPixelRatio(); if (canvas.width !== Math.floor(l * pr) || canvas.height !== Math.floor(h * pr)) rendu.setSize(l, h, false);
    for (const f of file.splice(0, 3)) vignette(f);
    if (doigt === null) { elan *= Math.exp(-5 * dt); angle += elan; angle -= Math.sin(angle) * dt * 1.2 * (Math.abs(elan) < .004 ? 1 : 0); }
    pivot.rotation.y = angle; gros += (vise - gros) * (1 - Math.exp(-7 * dt));
    cam.aspect = l / h; const etroit = Math.max(1, .8 / cam.aspect); cam.updateProjectionMatrix();
    cam.position.set(0, 1.3 + gros * .42, (5.9 - gros * 1.45) * etroit); cam.lookAt(0, 1.17 + gros * .50, 0);
    mix.update(dt); prochain -= dt; if (prochain < 0) { cligne = 1; prochain = 2 + Math.random() * 3; } cligne = Math.max(0, cligne - dt / .14);
    const k = 1 - Math.exp(-14 * dt); for (const f in poids) poids[f] += ((cible[f] || 0) - poids[f]) * k;
    perso.visage({ ...poids, blink: Math.max(poids.blink || 0, Math.sin(cligne * Math.PI)) });
    rendu.setViewport(0, 0, l, h); rendu.render(scene, cam);
  }
  requestAnimationFrame(image);
  return {
    appliquer(cfg, peau) { perso.montrer(visibles(cfg)); moi = { ...cfg.colors, skin: peau }; peindre(g, T, moi); tex.needsUpdate = true; cible = exp.expressions[cfg.expression] || {}; },
    vignettes(liste) { file = liste; }, zoom(v) { vise = v ? 1 : 0; }, jouer, montrer(v) { visible = v; }
  };
}
