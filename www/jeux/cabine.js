// Ecran commun des jeux tactiles (M26 a M31) : le jeu tourne ici, a 60 pas par seconde, et n'envoie que les gestes (avec le numero du pas). Le PC rejoue la meme partie et decide du resultat.
// options.mode : score (on recommence jusqu'a la fin du temps), essais (une manche a la fois, le PC donne le depart), course (une seule partie).  vue.go = { n: essai, g: graine, m: manche }
import { Dessin } from './sim.js';
const PAS = 1000 / 60, SONS = { 1: [520, 30], 2: [760, 60], 3: [1180, 110], 4: [170, 160], 5: [1400, 260] };
let garde = null;                                                         // partie en cours, gardee si l'ecran est refait (pause de l'hote, rotation)
const STYLE = `.cabine canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;border-radius:20px}.cabine{border:5px solid var(--encre);border-radius:26px;overflow:hidden;box-shadow:0 8px 0 var(--ombre);background:#2b2140}
.cabine .rival{position:absolute;left:10px;top:9px;max-width:62%;font:400 17px/1.05 Lilita,Nunito,sans-serif;color:var(--encre);background:#fffaf0e8;border:3px solid var(--encre);border-left:13px solid var(--qui);border-radius:10px;padding:4px 10px 5px 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}
.cabine .bilan{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:4px;pointer-events:none;text-align:center;color:#fff;font:400 26px/1.1 Lilita,Nunito,sans-serif;text-shadow:var(--trait2);background:#2b214066;animation:cab_va .18s both}.cabine .bilan b{font-size:78px;font-weight:400;text-shadow:var(--trait);color:var(--choisi)}@keyframes cab_va{0%{opacity:0;transform:scale(1.15)}}
.cabine .postit{position:absolute;left:11%;top:24%;width:78%;aspect-ratio:1;background:linear-gradient(#e8c93a 0 13%,#ffe15a 13%);border:4px solid var(--encre);border-radius:4px 4px 34px 4px;box-shadow:0 12px 0 #2b214055;display:grid;place-content:center;justify-items:center;gap:14px;padding:22px;text-align:center;font:400 34px/1.1 Lilita,Nunito,sans-serif;color:var(--encre);touch-action:none;text-wrap:balance;animation:cab_colle .22s cubic-bezier(.3,1.8,.5,1) both;rotate:-4deg}
.cabine .postit small{font:800 17px/1.2 Nunito,sans-serif}.cabine .postit i{font:400 19px/1 Lilita;background:var(--encre);color:#fff;border-radius:9px;padding:7px 12px}@keyframes cab_colle{0%{transform:scale(1.7);opacity:0}}.cabine .postit.parti{transition:transform .3s ease-in,opacity .3s;opacity:0;pointer-events:none}`;
if (!document.getElementById('cabine-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'cabine-css', textContent: STYLE }));

export function creer(ctx) {
  const o = ctx.options, code = ctx.jeu.code, mode = o.mode || 'score', c = ctx.el('canvas'), rival = ctx.el('div', { className: 'rival', hidden: true }), M = ctx.el('div', { className: 'manette cabine' }, c, rival); ctx.zone.append(M);
  const g = c.getContext('2d'), d = new Dessin(g); let Jeu = null, P = null, go = null, l = 0, h = 0, dpr = 1, vivant = true, marche = !ctx.entrainement ? ctx.etape === 'jeu' : true, bouge = null, doigt = null, bilan = null, postit = null, vuPostit = -1, boucle = 0, autres = '';
  // --------------------------------------------------- une partie
  const lancer = (n, graine, m, don) => { const s = new Jeu(); s.lancer(graine, m, don); P = { code, n, g: graine, m, s, t0: performance.now(), a: [], env: 0, envK: -1, fin: 0, best: P && P.code === code && P.g === graine ? P.best : 0 }; montrer(null); garde = P; doigt = null; bouge = null; };
  const essai = () => lancer(-1, 1 + Math.floor(Math.random() * 1e6), Math.floor(Math.random() * 3), o.don);
  const suivre = () => {                                                  // le PC a donne un depart
    if (!Jeu || ctx.entrainement || !go) return; if (P && P.n >= go.n && P.g === go.g && P.code === code) return;
    if (garde && garde.code === code && garde.g === go.g && garde.n >= go.n) { P = garde; P.t0 = performance.now() - P.s.k * PAS; return; }
    lancer(go.n, go.g, go.m || 0, go.d);
  };
  const envoyer = force => { if (!P || P.n < 0) return; const t = performance.now(); if (!force && t - P.env < 90) return; if (!P.a.length && P.envK === P.s.k) return; P.env = t; P.envK = P.s.k; ctx.envoyer({ x: { n: P.n, k: P.s.k, a: P.a.splice(0, 600) } }); };
  const geste = (a, u, v) => { if (!P || P.s.fini || !marche) return; if (P.n >= 0) P.a.push(P.s.k, a, u, v); P.s.geste(a, u, v); };
  const montrer = x => { if (bilan) bilan.remove(); bilan = null; if (x) { bilan = ctx.el('div', { className: 'bilan' }, ctx.el('b', {}, x[0]), ctx.el('span', {}, x[1])); M.append(bilan); } };
  const finie = () => {
    P.fin = performance.now(); envoyer(true); const s = P.s, neuf = s.score > P.best; P.best = Math.max(P.best, s.score);
    if (P.n < 0) montrer([s.texte(), 'Encore un essai !']); else if (mode === 'score') montrer([s.texte(), neuf ? 'Ton record !' : 'Record : ' + P.best]); else montrer([s.texte(), mode === 'course' && s.gagne ? 'Fini ! Regarde la télé' : 'Regarde la télé']);
  };
  const relancer = () => { if (P.n < 0) essai(); else if (mode === 'score') lancer(P.n + 1, P.g, P.m, P.s.don); };
  // --------------------------------------------------- image par image
  const taille = () => { const r = M.clientWidth, q = M.clientHeight; if (r < 20 || q < 20) return; l = r; h = q; dpr = Math.min(2, devicePixelRatio || 1); c.width = Math.round(l * dpr); c.height = Math.round(h * dpr); };
  const ro = new ResizeObserver(taille); ro.observe(M);
  const image = t => {
    if (!vivant) return; boucle = requestAnimationFrame(image); if (!Jeu || !l) return; if (!P) { if (ctx.entrainement) essai(); else return; }
    const s = P.s;
    if (marche && !s.fini) {
      if (bouge) { geste(2, bouge[0], bouge[1]); bouge = null; }
      let du = Math.floor((t - P.t0) / PAS) - s.k; if (du > 120) { P.t0 = t - (s.k + 1) * PAS; du = 1; }      // page endormie : on reprend ou on en etait
      while (du-- > 0 && !s.fini) { s.avancer(); for (const e of s.ev) if (SONS[e]) { ctx.jouer(...SONS[e]); if (e === 4 || e === 3) ctx.toc(); } s.ev.length = 0; }
      if (s.fini) finie(); else envoyer(false);
    } else if (!marche) P.t0 = t - s.k * PAS; else if (P.fin && t - P.fin > 1150) relancer();
    d.t = t / 1000; d.ouvrir(l, h, dpr); P.s.dessiner(d);
  };
  // --------------------------------------------------- le doigt (un seul compte)
  const ou = e => { const p = ctx.local(e, c); return [Math.round(Math.max(0, Math.min(1000, (p.x - d.ox) / d.e))), Math.round(Math.max(0, Math.min(1400, (p.y - d.oy) / d.e)))]; };
  c.addEventListener('pointerdown', e => { e.preventDefault(); if (!P) return; if (P.s.fini) { if (P.fin && performance.now() - P.fin > 380 && marche) relancer(); return; } if (doigt !== null) return; doigt = e.pointerId; try { c.setPointerCapture(e.pointerId); } catch { } geste(1, ...ou(e)); });
  c.addEventListener('pointermove', e => { if (e.pointerId === doigt) bouge = ou(e); });
  const lever = e => { if (e.pointerId !== doigt) return; doigt = null; if (bouge) { geste(2, bouge[0], bouge[1]); bouge = null; } geste(3, ...ou(e)); }; c.addEventListener('pointerup', lever); c.addEventListener('pointercancel', lever);
  // --------------------------------------------------- coup bas : un post-it a arracher du doigt
  const coller = p => {
    if (postit) postit.remove(); const e = ctx.el('div', { className: 'postit' }, ctx.el('span', {}, p.m), ctx.el('small', {}, 'De la part de ' + p.n), ctx.el('i', {}, 'Arrache-le !')); postit = e; M.append(e); ctx.toc(); ctx.jouer(240, 180); let a = null; const partir = (x, y) => { if (postit !== e) return; postit = null; e.style.transform = `translate(${x * 5}px,${y * 5}px) rotate(${x > 0 ? 50 : -50}deg)`; e.classList.add('parti'); setTimeout(() => e.remove(), 320); };
    e.addEventListener('pointerdown', q => { q.preventDefault(); a = [q.clientX, q.clientY]; try { e.setPointerCapture(q.pointerId); } catch { } }); e.addEventListener('pointermove', q => { if (!a) return; const x = q.clientX - a[0], y = q.clientY - a[1]; if (Math.hypot(x, y) > 64) { a = null; partir(x, y); } else e.style.transform = `translate(${x}px,${y}px)`; }); e.addEventListener('pointerup', () => { if (a) { a = null; e.style.transform = ''; } }); setTimeout(() => partir(20, 90), 4500);
  };
  import(`/jeux/sim_${code.toLowerCase().replace('-', '_')}.js`).then(x => { if (!vivant) return; Jeu = x.default; if (ctx.entrainement) essai(); else suivre(); }).catch(e => console.error('jeu tactile', code, e));
  boucle = requestAnimationFrame(image);
  return {
    vue(v) { if (v.go) { go = v.go; suivre(); } if ('rival' in v) { rival.hidden = !v.rival; if (v.rival) { rival.textContent = v.rival.t; rival.style.setProperty('--qui', v.rival.c); } } if (v.postit && v.postit.i !== vuPostit) { if (vuPostit !== -1 || performance.now() - (P ? P.t0 : 0) > 1500) coller(v.postit); vuPostit = v.postit.i; } if (v.autres && (autres = v.autres)) d.autres = autres; },
    etape(e) { const av = marche; marche = ctx.entrainement || e === 'jeu'; if (!marche && av) { envoyer(true); if (postit) postit.remove(); postit = null; } if (!ctx.entrainement && P && P.n < 0) { P = null; montrer(null); g.clearRect(0, 0, c.width, c.height); suivre(); } },
    fermer() { vivant = false; cancelAnimationFrame(boucle); ro.disconnect(); if (P && P.n >= 0) garde = P; }
  };
}
