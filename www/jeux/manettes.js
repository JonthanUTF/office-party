// Les modeles de manette. Chacun : creer(ctx) -> { vue(v), etape(e), fermer() }. ctx : voir socle.js. Le telephone envoie des entrees, jamais un resultat.
import * as cap from './capteurs.js';
export function el(tag, attrs = {}, ...enfants) { const e = Object.assign(document.createElement(tag), attrs); e.append(...enfants.filter(x => x !== null && x !== undefined)); return e; }
const COULEURS = ['#ef3e4e', '#2f8df0', '#38b45f', '#ffb01f'];
// l'objet pose sur le bouton, d'apres l'action (images : godot/tests/objets_tel.gd)
const OBJETS = { foncer: 'eclair', pousser: 'gant', bousculer: 'gant', plaquer: 'gant', sauter: 'ressort', plonger: 'bouee', entarter: 'tarte', 'splash !': 'seau', 'souffle !': 'ballon', 'gros jet': 'robinet', 'café !': 'tasse', 'saluer le boss': 'boss_rit', 'passe !': 'patate', tambour: 'tambour', tirer: 'pistolet', flash: 'lampe' }, EMOJIS = { '🚪': 'obj_porte.webp', '💰': 'obj_sac.webp', '☕': 'obj_tasse.webp', '🌵': 'obj_cactus.webp', '🍩': 'm11_donut.png' };
/** Boutons comme ceux d'un ascenseur : ronds, grands, sentis des l'appui (pas au relachement) */
function boutons(ctx, noms, classe = '', images = ctx.options.images || []) {
  const g = el('div', { className: 'boutons n' + noms.length + ' ' + classe }), doigts = new Map();
  noms.forEach((n, i) => {
    const o = !images[i] && !(ctx.jeu && ctx.jeu.code === 'M14-2') && OBJETS[String(n).toLowerCase()];
    const b = el('button', { type: 'button', className: images[i] ? 'image' : o ? 'objet' : '' }, images[i] || o ? el('img', { src: o ? `/jeux/ui/obj_${o}.webp` : `/jeux/ui/${images[i]}.png`, alt: '', draggable: false }) : null, el('span', {}, n)); b.style.setProperty('--c', (ctx.options.couleurs || COULEURS)[i % 4]); b.dataset.i = i;
    b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { } doigts.set(e.pointerId, i); b.classList.add('on'); ctx.envoyer({ b: i, v: 1, h: ctx.heure() }); ctx.toc(); };
    b.onpointerup = b.onpointercancel = e => { if (!doigts.delete(e.pointerId)) return; b.classList.remove('on'); ctx.envoyer({ b: i, v: 0, h: ctx.heure() }); }; b.oncontextmenu = e => e.preventDefault(); g.append(b);
  }); g.actif = v => { for (const b of g.children) b.disabled = !v; }; return g;
}
/** Envoie au plus toutes les ms, et toujours la derniere valeur */
function regulier(ctx, lire, ms = 33) { let avant = ''; const f = () => { const v = lire(); if (!v) return; const s = JSON.stringify(v); if (s === avant) return; avant = s; ctx.envoyer(v); }; const t = setInterval(f, ms); return () => clearInterval(t); }
const r3 = v => Math.round(v * 1000) / 1000;

const M = {};
/** Joystick flottant : il nait sous le pouce, n'importe ou dans la moitie gauche. options.boutons : 0 a 2 noms */
M.JOYSTICK = ctx => {
  const noms = ctx.options.boutons || [], pad = el('div', { className: 'pad' }, el('div', { className: 'base', innerHTML: '<i></i>' })), base = pad.firstChild, stick = base.firstChild; let id = null, o = null, v = [0, 0];
  const poser = (x, y) => { base.style.left = x + 'px'; base.style.top = y + 'px'; }, repos = () => { base.style.left = base.style.top = ''; base.classList.remove('on'); stick.style.transform = ''; };
  pad.onpointerdown = e => { if (id !== null) return; e.preventDefault(); id = e.pointerId; try { pad.setPointerCapture(id); } catch { } const p = ctx.local(e, pad); o = [p.x, p.y]; poser(p.x, p.y); base.classList.add('on'); };
  pad.onpointermove = e => { if (e.pointerId !== id) return; const p = ctx.local(e, pad), R = 58; let x = p.x - o[0], y = p.y - o[1]; const l = Math.hypot(x, y); if (l > R * 1.6) { o = [p.x - x / l * R * 1.6, p.y - y / l * R * 1.6]; poser(...o); } const k = l > R ? R / l : 1; x *= k; y *= k; stick.style.transform = `translate(${x}px,${y}px)`; v = l < 7 ? [0, 0] : [r3(x / R), r3(y / R)]; };
  pad.onpointerup = pad.onpointercancel = e => { if (e.pointerId !== id) return; id = null; v = [0, 0]; repos(); ctx.envoyer({ j: v }); };
  ctx.zone.append(el('div', { className: 'manette joystick' }, pad, noms.length ? boutons(ctx, noms, 'ronds') : null)); const fin = regulier(ctx, () => ({ j: v })); return { fermer: fin };
};
/** 1 a 4 gros boutons. vue.boutons : change les noms ; vue.verrou : bloque */
M.BOUTONS = ctx => { let g = boutons(ctx, ctx.options.boutons || ['OK']); const z = el('div', { className: 'manette' }, g); ctx.zone.append(z); return { vue(v) { if (v.boutons) { const n = boutons(ctx, v.boutons, '', v.images); g.replaceWith(n); g = n; } if ('verrou' in v) g.actif(!v.verrou); } }; };
/** Liste de reponses. vue.choix : [{ t: texte, i: image (pion_rond...), e: emoji, c: couleur }] ; vue.choisi : numero ou null ; vue.verrou ; vue.secret : texte a maintenir pour voir ; vue.question */
M.CHOIX = ctx => {
  const q = el('p', { className: 'question' }), s = el('button', { type: 'button', className: 'secret', hidden: true }), l = el('div', { className: 'liste' }), z = el('div', { className: 'manette choix' }, q, s, l); ctx.zone.append(z); let secret = '', noms = [], votes = null, elue = -1;
  // jeux ou l'on decide ensemble : qui propose quoi, en direct, et ce qui l'emporte pour l'instant
  const marquer = () => [...l.children].forEach((b, k) => { const v = (votes || [])[k] || []; let q = b.querySelector('.votes'); if (!q) { if (!v.length) return b.classList.remove('elue'); q = el('div', { className: 'votes' }); b.append(q); } q.replaceChildren(...v.map(x => { const i = el('em', {}, x.n); i.style.setProperty('--qui', x.c); return i; })); b.classList.toggle('elue', k === elue && v.length > 0); });
  const cacher = () => { s.classList.remove('vu'); s.textContent = 'Maintiens pour voir ton secret'; }; s.onpointerdown = e => { e.preventDefault(); try { s.setPointerCapture(e.pointerId); } catch { } s.classList.add('vu'); s.textContent = secret; }; s.onpointerup = s.onpointercancel = cacher;
  const dessiner = () => l.replaceChildren(...noms.map((x, i) => { const b = el('button', { type: 'button', className: x.e || x.i ? 'image' : '' }, x.e ? EMOJIS[x.e] ? el('img', { className: 'obj', src: '/jeux/ui/' + EMOJIS[x.e], alt: '' }) : el('i', {}, x.e) : null, x.i ? el('img', { src: `/jeux/ui/${x.i}.svg`, alt: '' }) : null, x.t ? el('span', {}, x.t) : null); if (x.c) { b.style.setProperty('--c', x.c); b.classList.add('teinte'); } b.onclick = () => { ctx.toc(); choisir(i); ctx.envoyer({ c: i, h: ctx.heure() }); }; return b; }));
  const choisir = i => [...l.children].forEach((b, k) => b.classList.toggle('pris', k === i)); const vue = v => { if ('question' in v) q.textContent = v.question || ''; if ('secret' in v) { secret = v.secret || ''; s.hidden = !secret; cacher(); } if (v.choix) { noms = v.choix; l.className = 'liste c' + (ctx.options.colonnes || (noms.length > 6 ? 3 : noms.length > 4 || noms.every(x => x.e || x.i) ? 2 : 1)); dessiner(); } if ('votes' in v) votes = v.votes; if ('elue' in v) elue = v.elue; if (v.choix || 'votes' in v || 'elue' in v) marquer(); if ('choisi' in v) choisir(v.choisi); if ('verrou' in v) z.classList.toggle('verrou', !!v.verrou); };
  // la reponse part des que le doigt se pose : avec un simple clic, un pouce qui glisse un peu ne comptait pas ; le clic qui suit est ignore (celui du clavier compte)
  l.style.touchAction = 'none'; l.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b && e.isPrimary) b.click(); }); l.addEventListener('click', e => { if (e.isTrusted && e.detail > 0) e.stopPropagation(); }, true);
  vue({ choix: ctx.options.choix || [] }); return { vue };
};
/** Zone de dessin carree. options.continu : envoie pendant le trace. vue.modele : traits a montrer dessous ; vue.effacer ; vue.verrou ; vue.encre : couleur ; options.un_trait */
M.DESSIN = ctx => {
  const c = el('canvas', { className: 'papier' }), z = el('div', { className: 'manette dessin' }, c); ctx.zone.append(z); let T = [], cours = null, modele = null, encre = ctx.options.encre || '#2b2140', bloque = false, sale = false;
  const annuler = el('button', { type: 'button', className: 'petit' }, 'Annuler le trait'), fini = el('button', { type: 'button', className: 'petit fort' }, 'Terminé'); if (!ctx.options.sans_outils) z.append(el('div', { className: 'outils' }, ctx.options.un_trait ? null : annuler, ctx.options.sans_fin ? null : fini));
  const paquet = f => ({ d: T.map(t => t.flatMap(p => p.map(v => Math.round(v * 1000)))), fini: f, h: ctx.heure() }), tracer = () => {
    const n = Math.min(z.clientWidth, z.clientHeight - (ctx.options.sans_outils ? 0 : 62)); if (n < 20) return; const dpr = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(n * dpr)) { c.width = c.height = Math.round(n * dpr); c.style.width = c.style.height = n + 'px'; }
    const x = c.getContext('2d'), N = c.width; x.clearRect(0, 0, N, N); x.lineCap = x.lineJoin = 'round'; const ligne = (t, e, l) => { x.strokeStyle = e; x.lineWidth = l * N; x.beginPath(); t.forEach((p, i) => i ? x.lineTo(p[0] * N, p[1] * N) : x.moveTo(p[0] * N, p[1] * N)); if (t.length === 1) x.lineTo(t[0][0] * N + .1, t[0][1] * N); x.stroke(); };
    (modele || []).forEach(t => ligne(t, '#c9b99a', .03)); T.forEach(t => ligne(t, encre, .022));
  };
  c.onpointerdown = e => { if (bloque || cours || (ctx.options.un_trait && T.length)) return; e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch { } const p = ctx.local(e, c), n = c.clientWidth; cours = { id: e.pointerId, t: [[p.x / n, p.y / n]] }; T.push(cours.t); tracer(); };
  c.onpointermove = e => { if (!cours || e.pointerId !== cours.id) return; const p = ctx.local(e, c), n = c.clientWidth, q = [Math.max(0, Math.min(1, p.x / n)), Math.max(0, Math.min(1, p.y / n))], d = cours.t.at(-1); if (Math.hypot(q[0] - d[0], q[1] - d[1]) < .006) return; cours.t.push(q); sale = true; tracer(); };
  c.onpointerup = c.onpointercancel = e => { if (!cours || e.pointerId !== cours.id) return; cours = null; ctx.envoyer(paquet(!!ctx.options.un_trait)); }; annuler.onclick = () => { if (bloque) return; T.pop(); tracer(); ctx.envoyer(paquet(false)); }; fini.onclick = () => { if (!bloque && T.length) { ctx.toc(); ctx.envoyer(paquet(true)); } };
  const t = setInterval(() => { if (ctx.options.continu && sale && cours) { sale = false; ctx.envoyer(paquet(false)); } }, 70), ro = new ResizeObserver(tracer); ro.observe(z);
  return { vue(v) { if ('modele' in v) modele = v.modele && v.modele.map(t => { const o = []; for (let i = 0; i + 1 < t.length; i += 2) o.push([t[i] / 1000, t[i + 1] / 1000]); return o; }); if (v.effacer) { T = []; cours = null; } if ('encre' in v) encre = v.encre; if ('verrou' in v) { bloque = !!v.verrou; z.classList.toggle('verrou', bloque); } tracer(); }, fermer() { clearInterval(t); ro.disconnect(); } };
};
/** Doigt qui remplace un capteur absent (ordinateur, vieux telephone) */
function auDoigt(ctx, zone, sans = () => cap.mouvement.tactile) { const v = [0, 0]; const p = e => { if (!sans() || !e.buttons && e.type === 'pointermove') return; const q = ctx.local(e, zone); v[0] = Math.max(-1, Math.min(1, (q.x / zone.clientWidth - .5) * 2.4)); v[1] = Math.max(-1, Math.min(1, (q.y / zone.clientHeight - .5) * 2.4)); }; zone.addEventListener('pointerdown', p); zone.addEventListener('pointermove', p); return v; }
/** Volant : incline comme un volant. options.boutons : pedales (droite d'abord) */
M.VOLANT = ctx => {
  const roue = el('div', { className: 'roue', innerHTML: '<svg viewBox="-60 -60 120 120"><circle r="48" fill="none" stroke="#2b1426" stroke-width="15"/><path d="M-44 0H44M0 0V44" stroke="#2b2140" stroke-width="13"/><circle r="15" fill="#d5303f"/></svg>' }), z = el('div', { className: 'manette volant' }, roue), n = ctx.options.boutons || []; if (n.length) z.append(boutons(ctx, n, 'pedales')); ctx.zone.append(z); const d = auDoigt(ctx, roue);
  const fin = regulier(ctx, () => { const v = cap.mouvement.tactile ? d[0] : cap.volant(ctx.tourne()); roue.firstChild.style.transform = `rotate(${v * 75}deg)`; return { i: [r3(v), 0] }; }); return { fermer: fin };
};
/** Pointeur facon Wiimote. options.boutons : [action] (defaut Tirer) ; options.maintien : le bouton se garde appuye */
M.POINTEUR = ctx => {
  const z = el('div', { className: 'manette pointeur' }, boutons(ctx, ctx.options.boutons || ['TIRER'], 'gachette')), r = el('button', { type: 'button', className: 'petit' }, 'Recentrer : vise le milieu de la télé'); r.onclick = () => { cap.centrer(); ctx.toc(); }; z.append(r); ctx.zone.append(z); const d = auDoigt(ctx, z.firstChild, cap.sansVisee);
  const fin = regulier(ctx, () => ({ p: (cap.sansVisee() ? d : cap.pointeur()).map(r3) }), 28); return { fermer: fin };
};
/** options.mode : plateau (a plat, incliner), secouer, lancer (tenir le bouton, geste du poignet, relacher) */
M.MOUVEMENT = ctx => {
  const mode = ctx.options.mode || 'plateau', n = ctx.options.boutons || [], z = el('div', { className: 'manette mouvement ' + mode }); ctx.zone.append(z);
  if (mode === 'plateau') { const b = el('i'), p = el('div', { className: 'niveau' }, b); z.append(p); if (n.length) z.append(boutons(ctx, n)); const r = el('button', { type: 'button', className: 'petit' }, 'Remettre à plat'); r.onclick = () => { cap.zeroPlateau(); ctx.toc(); }; z.append(r); const d = auDoigt(ctx, p), fin = regulier(ctx, () => { const v = cap.mouvement.tactile ? d : cap.plateau(); b.style.transform = `translate(${v[0] * 90}%,${v[1] * 90}%)`; return { i: v.map(r3) }; }); return { fermer: fin }; }
  if (mode === 'secouer') { const j = el('i'), g = el('div', { className: 'jauge' }, j), t = el('button', { type: 'button', className: 'taper' }, 'Pas de capteur : tape ici'); let k = 0; t.hidden = !cap.mouvement.tactile; t.onpointerdown = () => { k = Math.min(1, k + .22); }; z.append(g, t); if (n.length) z.append(boutons(ctx, n)); const fin = regulier(ctx, () => { k *= .94; const v = cap.mouvement.tactile ? k : cap.mouvement.energie; if (!cap.mouvement.tactile) cap.mouvement.energie *= .97; j.style.height = v * 100 + '%'; return { s: r3(v) }; }, 40); return { fermer: fin }; }
  let suivi = null; const b = el('button', { type: 'button', className: 'tenir' }, el('span', {}, ctx.options.texte || 'Tiens appuyé, fais le geste, lâche')); z.append(b);
  b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { } b.classList.add('on'); cap.mouvement.pic = 0; const p = ctx.local(e, z); suivi = { v: 0, l: [], y: p.y, x: p.x, t: performance.now(), h: setInterval(() => { const m = cap.mouvement; suivi.v = Math.max(suivi.v * .97, m.mat ? Math.hypot(...m.rot) : m.pic * 22); suivi.l.push([m.lacet, m.roulis]); if (suivi.l.length > 26) suivi.l.shift(); }, 16) }; ctx.envoyer({ b: 0, v: 1, h: ctx.heure() }); };
  b.onpointerup = b.onpointercancel = e => { if (!suivi) return; const s = suivi; suivi = null; clearInterval(s.h); b.classList.remove('on'); ctx.toc(); const p = ctx.local(e, z), dt = Math.max(40, performance.now() - s.t), doigt = cap.mouvement.tactile, f = doigt ? Math.max(0, (s.y - p.y) / dt / 1.6) : (s.v - 60) / 480, lim = v => Math.max(-1, Math.min(1, v)), m = cap.mouvement, a = s.l[0] || [m.lacet, m.roulis], tour = (v, mort, plein) => lim(Math.sign(v) * Math.max(0, Math.abs(v) - mort) / plein);      // de combien le bras (ou le poignet) a tourne pendant le geste : c'est la direction
    ctx.envoyer({ b: 0, v: 0, h: ctx.heure() }); ctx.envoyer({ g: { force: r3(Math.max(0, Math.min(1, f))), angle: r3(doigt ? lim((p.x - s.x) / 120) : tour(m.lacet - a[0], 4, 42)), effet: r3(doigt ? 0 : tour(m.roulis - a[1], 12, 70)) }, h: ctx.heure() }); };
  return { vue(v) { if ('verrou' in v) b.disabled = !!v.verrou; }, fermer() { if (suivi) clearInterval(suivi.h); } };
};
/** Camera arriere et declencheur. options.photo : envoie aussi un JPEG pour la tele ; options.viseur : part du carre analysee (0,1 a 1) ; vue.verrou ; vue.cible : couleur demandee ; vue.reprendre : efface la photo gelee */
M.CAMERA = ctx => {
  const cadre = el('div', { className: 'objectif' }), v = cap.ecranCamera(), gel = el('canvas', { hidden: true, width: 320, height: 320 }), mire = el('div', { className: 'mire' }), b = el('button', { type: 'button', className: 'declencheur' }), z = el('div', { className: 'manette camera' }, cadre, b), k = ctx.options.viseur || 1; if (v) cadre.append(v); else cadre.append(el('p', { className: 'sans' }, 'Caméra indisponible')); mire.style.width = mire.style.height = k * 100 + '%'; b.setAttribute('aria-label', 'Prendre la photo'); cadre.append(gel, mire); ctx.zone.append(z);
  const attend = el('p', { className: 'sans', hidden: true }, 'La caméra démarre...'); cadre.append(attend); const prete = () => !v || cap.cameraPrete(), oeil = setInterval(() => { attend.hidden = prete(); }, 250); if (v) v.play().catch(() => { });
  b.onclick = () => { if (!prete()) return; ctx.toc(); const mini = cap.image(64, k), o = { im: cap.pixels(mini), h: ctx.heure() }; const g = cap.image(320, ctx.options.gros ? k : 1); gel.getContext('2d').drawImage(g, 0, 0); if (ctx.options.photo) o.jpg = cap.jpeg(g); ctx.envoyer(o); cadre.classList.remove('flash'); void cadre.offsetWidth; cadre.classList.add('flash'); if (ctx.options.geler) gel.hidden = false; };
  return { vue(x) { if ('verrou' in x) b.disabled = !!x.verrou; if ('cible' in x) { cadre.style.setProperty('--cible', x.cible || 'transparent'); cadre.classList.toggle('cible', !!x.cible); } if (x.reprendre) gel.hidden = true; if (v && v.paused) v.play().catch(() => { }); }, fermer() { clearInterval(oeil); } };
};
/** Jauge de son. options.mode : cri, souffle, chant */
M.MICRO = ctx => { const j = el('i'), g = el('div', { className: 'jauge' }, j), m = cap.micro, mode = ctx.options.mode || 'cri'; const t = el('button', { type: 'button', className: 'taper' }, 'Pas de micro : appuie ici'); let k = 0, on = false; t.hidden = !ctx.sans.micro; t.onpointerdown = () => { on = true; }; t.onpointerup = t.onpointercancel = () => { on = false; }; ctx.zone.append(el('div', { className: 'manette micro ' + mode }, g, t)); const fin = regulier(ctx, () => { if (ctx.sans.micro) { k += ((on ? .9 : 0) - k) * .25; m.niveau = m.souffle = k; } const v = mode === 'souffle' ? m.souffle : m.niveau; j.style.height = v * 100 + '%'; return { n: r3(m.niveau), f: r3(m.souffle), q: Math.round(m.note) }; }, 45); return { fermer: fin }; };
export { M as MODELES, boutons, regulier, cap };
