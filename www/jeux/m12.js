// M12 Geste precis : l'ecran est une feuille carree de 0 a 1, la meme sur tous les telephones. options.mode : coupe (suivre un pointille), tri (balayer des lettres), opere (couloir qui tremble), chatouille (frotter le pied de l'ours).
// Le telephone n'envoie que ou passe le doigt ; ce qu'il dessine en rouge ou en vert n'est qu'une aide, c'est le PC qui note.
const E = '#2b2140', P = '#fffaf0', ROUGE = '#d5303f', VERT = '#2f9e5b', JAUNE = '#ffd84a', PI2 = Math.PI * 2;
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), r3 = v => Math.round(v * 1000) / 1000, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const paires = l => { const o = []; for (let i = 0; i + 1 < (l || []).length; i += 2) o.push([l[i] / 1000, l[i + 1] / 1000]); return o; };
// memes silhouettes que les timbres de la tele (y vers le haut, 0 a 1)
const EMB = [
  { c: '#35a35a', p: [[-.09, 0], [-.09, .13], [-.40, .13], [-.20, .40], [-.31, .40], [-.13, .64], [-.21, .64], [0, .94], [.21, .64], [.13, .64], [.31, .40], [.20, .40], [.40, .13], [.09, .13], [.09, 0]], r: [[-.12, .28, .05, JAUNE], [.14, .34, .05, JAUNE], [0, .55, .05, JAUNE]] },
  { c: '#2f8fe0', p: Array.from({ length: 23 }, (_, k) => { const a = .62 + (PI2 - 1.24) * k / 22; return [-.08 + .37 * Math.cos(a), .47 + .27 * Math.sin(a)]; }).concat([[.44, .24], [.38, .47], [.44, .70]]), r: [[-.27, .54, .06, '#fff'], [-.28, .54, .03, E]] },
  { c: '#e8453c', p: [[-.13, .10], [-.36, .02], [-.33, .28], [-.19, .44], [-.19, .62], [-.11, .82], [0, .96], [.11, .82], [.19, .62], [.19, .44], [.33, .28], [.36, .02], [.13, .10]], r: [[0, .60, .10, '#fff'], [0, .60, .06, '#2f8fe0']] }];
const STYLE = '.m12{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}.m12 canvas{display:block;touch-action:none;flex:none}.m12 .temps{width:100%;max-width:520px;height:24px;border:4px solid #2b1426;border-radius:13px;background:#fff8e6;overflow:hidden;flex:none}.m12 .temps i{display:block;height:100%;background:#ffd23e;transform-origin:0 0}.m12 .temps i.vite{background:#ef3e4e}.m12 .mot{min-height:27px;color:#fff;text-shadow:var(--trait2);font:400 21px/1.2 Lilita,Nunito,sans-serif;text-align:center;flex:none}';
if (!document.getElementById('m12-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'm12-css', textContent: STYLE }));

export function creer(ctx) {
  const mode = ctx.options.mode || 'coupe', libre = mode === 'tri', c = ctx.el('canvas', { className: libre ? '' : 'papier' }), barre = ctx.el('i'), temps = ctx.el('div', { className: 'temps', hidden: mode !== 'coupe' }, barre), mot = ctx.el('p', { className: 'mot' }), z = ctx.el('div', { className: 'manette m12 ' + mode }, temps, c, mot); ctx.zone.append(z);
  const couleur = getComputedStyle(document.documentElement).getPropertyValue('--place').trim() || ROUGE; let V = {}, L = 0, H = 0, dpr = 1, mort = false, secousse = 0, eclair = 0, sale = true; const g = c.getContext('2d'), doux = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const taille = () => { const w = z.clientWidth, h = z.clientHeight; if (w < 20 || h < 60) return; const autre = (temps.hidden ? 0 : 28) + 39; L = libre ? w : Math.floor(Math.min(w, h - autre)); H = libre ? h - 39 : L; dpr = Math.min(2, devicePixelRatio || 1); c.width = Math.round(L * dpr); c.height = Math.round(H * dpr); c.style.width = L + 'px'; c.style.height = H + 'px'; sale = true; };
  const ro = new ResizeObserver(taille); ro.observe(z); const ou = e => { const p = ctx.local(e, c); return libre ? [p.x, p.y] : [lim(p.x / L), lim(p.y / L)]; };
  const dire = s => { if (mot.textContent !== s) mot.textContent = s; };
  // ------------------------------------------------ petits dessins
  const ligne = (l, coul, ep, tirets) => { if (!l.length) return; g.strokeStyle = coul; g.lineWidth = ep; g.lineCap = tirets ? 'butt' : 'round'; g.lineJoin = 'round'; g.setLineDash(tirets || []); g.beginPath(); l.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (l.length === 1) g.lineTo(l[0][0] + .001, l[0][1]); g.stroke(); g.setLineDash([]); };
  const rond = (x, y, r, f, ry = r) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, PI2); g.fill(); };
  const boite = (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const embleme = (k, x, y, t) => { const e = EMB[k]; g.save(); g.translate(x, y + t * .48); g.scale(t, -t); g.fillStyle = e.c; g.strokeStyle = e.c; g.lineJoin = 'round'; g.lineWidth = .05; g.beginPath(); e.p.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); g.stroke(); for (const r of e.r) rond(r[0], r[1], r[2], r[3]); g.restore(); };
  const ciseaux = (x, y, a, ouvre) => { g.save(); g.translate(x, y); g.rotate(a); for (const s of [1, -1]) { g.save(); g.translate(-.13, 0); g.rotate(s * ouvre); g.translate(.13, 0); g.fillStyle = '#dfe5f0'; g.strokeStyle = E; g.lineWidth = .008; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-.13, s * .022); g.lineTo(-.15, -s * .012); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#e23a4a'; g.lineWidth = .02; g.beginPath(); g.moveTo(-.14, 0); g.lineTo(-.19, -s * .028); g.stroke(); g.beginPath(); g.ellipse(-.225, -s * .045, .034, .026, 0, 0, PI2); g.stroke(); g.restore(); } g.restore(); };
  const aiguille = (x, y) => { g.save(); g.translate(x, y); g.rotate(.62); g.fillStyle = '#dfe5f0'; g.strokeStyle = E; g.lineWidth = .009; g.beginPath(); g.moveTo(0, 0); g.lineTo(.018, -.16); g.lineTo(.014, -.27); g.lineTo(-.014, -.27); g.lineTo(-.018, -.16); g.closePath(); g.stroke(); g.fill(); boite(-.005, -.25, .010, .055, .005, E); g.restore(); };

  // ------------------------------------------------ M coupe : une seule ligne, qu'on peut reprendre la ou on s'est arrete
  const coupe = () => {
    let T = [], id = null, but = [], neuf = false, clac = 0, faux = 0, dedans = [];
    const loin = p => { let m = 9; for (let i = 0; i < but.length; i++) m = Math.min(m, dist(p, but[i])); return m; }, envoyer = () => ctx.envoyer({ x: { n: V.n, d: [T.flatMap(p => [Math.round(p[0] * 1000), Math.round(p[1] * 1000)])] }, h: ctx.heure() });
    const essai = () => { const l = []; for (let k = 0; k <= 60; k++) { const a = k / 60 * PI2 - Math.PI / 2; l.push(500 + 330 * Math.cos(a), 500 + 330 * Math.sin(a)); } return { ph: 'coupe', n: -1, m: l }; };
    const pousse = p => { const d = T.at(-1); if (d && dist(d, p) < .008) return; T.push(p); const l = loin(p); dedans.push(l < .045); if (l > .06 && ctx.heure() - faux > 260) { faux = ctx.heure(); ctx.toc(); } clac += d ? dist(d, p) * 9 : 0; neuf = true; };
    const timer = setInterval(() => { if (neuf && id !== null) { neuf = false; envoyer(); } }, 70);
    return {
      essai, bas(e, p) { if (V.fait || id !== null) return; if (T.length && dist(T.at(-1), p) > .17) { dire('Reprends là où sont les ciseaux'); secousse = 1; return; } id = e.pointerId; dire(''); pousse(p); }, bouge(e, p) { if (e.pointerId === id && !V.fait) pousse(p); },
      haut(e) { if (e.pointerId !== id) return; id = null; envoyer(); if (ctx.entrainement && T.length > 25 && dist(T[0], T.at(-1)) < .1) { dire('Bien ! Au vrai jeu, la forme change'); setTimeout(() => { if (ctx.entrainement) { T = []; dedans = []; sale = true; } }, 900); } },
      vue(v) { if (v.m) { but = paires(v.m); } if ('n' in v && v.n !== this.n) { this.n = v.n; T = []; dedans = []; id = null; dire(v.n >= 0 ? 'Pose le doigt sur le pointillé' : 'Suis le pointillé'); } if (v.fait) id = null; },
      dessine() {
        g.fillStyle = P; g.fillRect(0, 0, 1, 1); if (!but.length) return; g.save(); g.globalAlpha = .34; g.fillStyle = couleur; g.beginPath(); but.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.fill(); g.restore(); ligne(but, E, .009, [.03, .02]);
        let a = 0; for (let k = 1; k <= T.length; k++) if (k === T.length || dedans[k] !== dedans[a]) { ligne(T.slice(Math.max(0, a - 1), k), dedans[a] ? E : ROUGE, .015); a = k; }
        const d = T.at(-1) || but[0], q = T.length > 5 ? T.at(-5) : null, i = but.length > 3 ? but[3] : [1, 0], an = q && dist(d, q) > .004 ? Math.atan2(d[1] - q[1], d[0] - q[0]) : T.length ? this.an || 0 : Math.atan2(i[1] - d[1], i[0] - d[0]); this.an = an;
        if (!T.length) { const k = .5 + .5 * Math.sin(performance.now() / 230); g.strokeStyle = ROUGE; g.lineWidth = .012; g.beginPath(); g.arc(d[0], d[1], .045 + .025 * k, 0, PI2); g.stroke(); sale = true; } if (!V.fait) ciseaux(d[0], d[1], an, .12 + .32 * Math.abs(Math.sin(clac * Math.PI)));
        if (V.fin) { const k = lim((V.fin - ctx.heure()) / 1000 / (V.duree || 15)); barre.style.transform = `scaleX(${k})`; barre.className = k < .25 ? 'vite' : ''; sale = sale || !V.fait; }
        if (V.nt !== null && V.nt !== undefined) { g.fillStyle = '#fffaf0d8'; g.fillRect(0, 0, 1, 1); g.fillStyle = V.nt >= 70 ? VERT : V.nt >= 45 ? '#c98a00' : ROUGE; g.font = '.26px Lilita,Nunito,sans-serif'; g.textAlign = 'center'; g.fillText(Math.round(V.nt) + ' %', .5, .59); dire('Regarde ton costume à la télé'); }
      }, fermer() { clearInterval(timer); }
    };
  };

  // ------------------------------------------------ M tri : une carte, trois coins. Le geste compte en vraie longueur de doigt, pas en part d'ecran
  const tri = () => {
    let id = null, de = null, pas = [0, 0], vol = null, attente = 0, bascule = 0, noms = ['gauche', 'haut', 'droite'];
    const places = () => { const t = Math.min(L * .30, H * .24); return { t, l: [[t * .56, H * .40], [L / 2, t * .56], [L - t * .56, H * .40]], c: [L / 2, H * .69] }; };
    const coince = () => V.co && ctx.heure() < V.co, gel = () => V.gl && ctx.heure() < V.gl;
    const lancer = (sens, h) => {
      if (coince() || gel() || attente > performance.now() || !V.l || !V.l.length) return; ctx.toc();
      if (ctx.entrainement) { ctx.envoyer({ x: { s: sens, i: -1 }, h }); const bon = V.r[sens] === V.l[0]; if (bon) { vol = { s: sens, t: performance.now(), k: V.l[0] }; V = { ...V, i: V.i + 1, l: [...V.l.slice(1), Math.floor(Math.random() * 3)] }; dire('Oui ! Encore'); } else { V.co = ctx.heure() + 1000; V.ds = 1; secousse = 1; dire('Regarde bien le timbre'); } return; }
      attente = performance.now() + 450; vol = { s: sens, t: performance.now(), k: V.l[0], i: V.i }; ctx.envoyer({ x: { s: sens, i: V.i }, h });
    };
    return {
      essai: () => ({ ph: 'tri', r: [0, 1, 2], l: [2, 0, 1, 2], i: 0 }), bas(e, p) { if (id !== null) return; id = e.pointerId; de = p; pas = [0, 0]; }, bouge(e, p) { if (e.pointerId !== id || !de) return; const x = p[0] - de[0], y = p[1] - de[1]; pas = [x, Math.min(y, 14)]; sale = true; if (Math.max(Math.abs(x), -y) < 34) return; const s = -y > Math.abs(x) ? 1 : x < 0 ? 0 : 2; de = null; pas = [0, 0]; lancer(s, ctx.heure()); }, haut(e) { if (e.pointerId === id) { id = null; de = null; pas = [0, 0]; } },
      vue(v) { if ('i' in v && v.i !== this.i) { this.i = v.i; attente = 0; } if ('co' in v && v.co) { attente = 0; vol = null; secousse = 1; if (navigator.vibrate) navigator.vibrate([70, 40, 70]); } if (v.r && this.r && String(v.r) !== String(this.r)) { bascule = performance.now(); if (navigator.vibrate) navigator.vibrate([40, 30, 40]); } if (v.r) this.r = v.r; },
      dessine() {
        const { t, l, c: m } = places(), n = performance.now(); if (!V.r) return; const tourne = lim((n - bascule) / 500), sx = tourne < 1 ? Math.abs(Math.cos(tourne * Math.PI * 3)) : 1; if (tourne < 1) sale = true;
        l.forEach((p, k) => { g.save(); g.translate(p[0], p[1]); g.scale(Math.max(.05, sx), 1); boite(-t / 2, -t / 2 + 5, t, t, 18, '#2b214055'); boite(-t / 2, -t / 2, t, t, 18, '#3b4060'); boite(-t * .42, -t * .42, t * .84, t * .84, 12, '#fffdf6'); embleme(V.r[k], 0, 0, t * .68); g.restore(); });
        const f = Math.min(L * .46, H * .30), carte = (x, y, a, e, k, bouche) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(e, e); const w = f * 1.16, h = f * .92; boite(-w / 2, -h / 2 + 7, w, h, 14, '#2b214050'); boite(-w / 2, -h / 2, w, h, 14, '#fff6e0'); if (bouche) { boite(-w * .42, -h * .10, w * .84, h * .42, 12, '#c02a45'); g.fillStyle = '#fff'; for (let q = 0; q < 7; q++) for (const s of [0, 1]) { const x0 = -w * .40 + w * .80 * q / 7, y0 = s ? h * .32 : -h * .10; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + w * .114, y0); g.lineTo(x0 + w * .057, y0 + (s ? -h * .17 : h * .17)); g.fill(); } for (const s of [-1, 1]) { rond(s * w * .2, -h * .27, h * .12, '#fff'); rond(s * w * .18, -h * .25, h * .055, E); ligne([[s * w * .07, -h * .33], [s * w * .33, -h * .45]], E, 6); } } else { g.strokeStyle = '#d9c59b'; g.lineWidth = 3; g.strokeRect(-w * .36, -h * .43, w * .72, h * .86); embleme(k, 0, 0, h * .80); } g.restore(); };
        if (!V.l) return; const pris = attente > n && vol && vol.i === V.i, file = pris ? V.l.slice(1) : V.l; if (file[1] !== undefined) carte(m[0] + 8, m[1] + f * .16, .05, .90, file[1]);
        if (coince()) { carte(m[0], m[1], Math.sin(n / 38) * .07, 1.06, V.l[0], true); const k = lim((V.co - ctx.heure()) / 1000 / (V.ds || 1)); boite(m[0] - f * .5, m[1] + f * .62, f, 14, 7, '#4a1823'); boite(m[0] - f * .5, m[1] + f * .62, f * (1 - k), 14, 7, JAUNE); dire('Aïe, elle mord ! Tapis coincé'); sale = true; }
        else { if (gel()) { dire('Tout change ! Regarde les timbres'); sale = true; } else if (!ctx.entrainement) dire('Balaie la lettre vers son timbre'); const fa = !pris && V.fa ? lim((V.fa - ctx.heure()) / 1000 / (V.df || 1)) : 1, reste = V.fa ? (V.fa - ctx.heure()) / 1000 : 9, peur = pris ? 0 : lim(1 - reste / 1.1), tr = doux ? 0 : Math.sin(n / 14) * .06 * peur;
          if (file[0] !== undefined) carte(m[0] + pas[0] * 1.1, m[1] + pas[1] * 1.1, pas[0] * .004 + tr, 1 + .05 * peur, file[0]);
          if (V.fa && !ctx.entrainement) { boite(m[0] - f * .5, m[1] + f * .62, f, 14, 7, '#4a1823'); if (fa > .03) boite(m[0] - f * .5, m[1] + f * .62, f * fa, 14, 7, reste < 1.1 ? ROUGE : JAUNE); sale = true; } }
        if (vol) { const k = (n - vol.t) / 170; if (k < 1) { const p = l[vol.s]; carte(m[0] + (p[0] - m[0]) * k, m[1] + (p[1] - m[1]) * k, k * (vol.s - 1) * .7, 1 - .55 * k, vol.k); sale = true; } else if (attente < n) vol = null; else sale = true; }
      }
    };
  };

  // ------------------------------------------------ M opere : garder l'aiguille dans le couloir. Le couloir tremble avec la meme formule que sur le PC
  const decal = h => { const t = V.tr; if (!t) return [0, 0]; const x = (h - t.h) / 1000; if (x <= 0 || x >= t.d) return [0, 0]; const e = Math.sin(Math.PI * x / t.d) * t.a; return [Math.sin(PI2 * t.f * x + t.g) * e, Math.cos(PI2 * t.f * .8 * x + t.g) * e]; };
  const opere = () => {
    let id = null, q = null, C = [], s = 0, tient = false, W = .08; const fin = ctx.regulier(ctx, () => { if (id === null || !q) return null; return { x: { q: [r3(q[0]), r3(q[1])], a: 1 }, h: Math.round(ctx.heure()) }; }, 33), lever = () => { if (id !== null) ctx.envoyer({ x: { q: [0, 0], a: 0 }, h: ctx.heure() }); id = null; tient = false; q = null; };
    const suivre = () => { if (!q || !C.length || V.fini || V.bl && ctx.heure() < V.bl) return; const o = decal(ctx.heure()), v = [q[0] - o[0], q[1] - o[1]]; let m = 9, k0 = s; for (let k = Math.max(0, s - 7); k < Math.min(C.length, s + 9); k++) { const e = dist(C[k], v); if (e < m) { m = e; k0 = k; } } if (!tient) { if (dist(v, C[s]) > .14) { dire('Pose le doigt sur l\'aiguille'); return; } tient = true; dire(''); } else if (ctx.entrainement && m > W + .012) { rate(); return; } if (tient) s = Math.max(s, k0); if (ctx.entrainement && s >= C.length - 3) { dire('Cousu ! Au vrai jeu, l\'ours gigote'); s = 0; lever(); } };
    const rate = () => { eclair = 1; secousse = 1; if (navigator.vibrate) navigator.vibrate([110]); tient = false; if (ctx.entrainement) { s = Math.max(0, s - 5); id = null; q = null; dire('Touché ! Relève le doigt et reprends'); } };
    return {
      essai: () => ({ ph: 'opere', n: -1, w: .09, s: 0, m: Array.from({ length: 41 }, (_, k) => [100 + 20 * k, 500 + 250 * Math.sin(k / 40 * PI2)]).flat() }), bas(e, p) { if (id !== null) return; id = e.pointerId; q = p; suivre(); }, bouge(e, p) { if (e.pointerId === id) { q = p; suivre(); } }, haut(e) { if (e.pointerId === id) lever(); },
      vue(v) { if (v.m) C = paires(v.m); if ('w' in v) W = v.w; if ('n' in v) { s = 0; lever(); V.fini = false; dire('Pose le doigt sur l\'aiguille'); } if ('tc' in v && v.tc !== this.tc) { this.tc = v.tc; s = Math.round((v.s || 0) * (C.length - 1)); lever(); rate(); dire('Touché ! Reprends à l\'aiguille'); } if ('rs' in v && v.rs !== this.rs) { this.rs = v.rs; s = Math.round((v.s || 0) * (C.length - 1)); lever(); dire('Pose le doigt sur l\'aiguille'); } if (v.fini) { lever(); dire('Cousu !'); if (navigator.vibrate) navigator.vibrate([30, 40, 90]); } },
      dessine() {
        g.fillStyle = '#f3cf98'; g.fillRect(0, 0, 1, 1); if (!C.length) return; const h = ctx.heure(), o = decal(h), tr = V.tr && h < V.tr.h + V.tr.d * 1000 ? V.tr : null, avant = tr && h < tr.h; if (tr) sale = true;
        g.save(); g.translate(o[0], o[1]); g.fillStyle = '#e3b878'; for (let k = 0; k < 40; k++) rond((k * .618) % 1.2 - .1, (k * .377) % 1.2 - .1, .012, '#e8c085', .006); ligne(C, '#9c3348', 2 * W + .03); ligne(C, '#ffb3b0', 2 * W); ligne(C, '#fff3ee', .012, [.03, .03]); ligne(C.slice(0, s + 1), couleur, .024, [.035, .02]); const f = C.at(-1); rond(f[0], f[1], .055, '#c99a1d'); rond(f[0], f[1] - .008, .055, '#f6c448'); for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) rond(f[0] + x * .016, f[1] - .008 + y * .016, .008, '#9a7210');
        if (id !== null && !tient) suivre(); const p = tient && q ? [q[0] - o[0], q[1] - o[1]] : C[s]; if (!tient && !V.fini) { const k = .5 + .5 * Math.sin(performance.now() / 200); g.strokeStyle = VERT; g.lineWidth = .014; g.beginPath(); g.arc(p[0], p[1], .06 + .025 * k, 0, PI2); g.stroke(); sale = true; } aiguille(p[0], p[1]); g.restore();
        if (tr) { g.strokeStyle = avant && Math.floor(h / 120) % 2 ? JAUNE : ROUGE; g.lineWidth = .05; g.strokeRect(.025, .025, .95, .95); dire(avant ? 'Lève le doigt !' : 'HI HI HI !'); } else if (this.riait) dire('Pose le doigt sur l\'aiguille'); this.riait = !!tr; if (tient) sale = true;
      }, fermer() { fin(); }
    };
  };

  // ------------------------------------------------ M chatouille : frotter la plante du pied
  const chatouille = () => {
    let id = null, q = null, j = 0, vu = 0, bouge = 0, avant = null; const fin = ctx.regulier(ctx, () => { if (id === null || !q) return null; return { x: { q: [r3(q[0]), r3(q[1])], a: 1 }, h: Math.round(ctx.heure()) }; }, 33);
    return {
      essai: () => ({ ph: 'chatouille', j: 0 }), bas(e, p) { if (id !== null) return; id = e.pointerId; q = avant = p; }, bouge(e, p) { if (e.pointerId !== id) return; const d = dist(p, avant); bouge = 1; if (ctx.entrainement) { j = lim(j + d / 4); if (j >= 1) { j = 0; V.tr = { h: ctx.heure() + 300, d: 1.2, a: .06, f: 2, g: 0 }; } } q = avant = p; }, haut(e) { if (e.pointerId !== id) return; id = null; q = null; ctx.envoyer({ x: { q: [0, 0], a: 0 }, h: ctx.heure() }); },
      vue(v) { if ('j' in v) j = v.j; },
      dessine() {
        const h = ctx.heure(), o = decal(h), tr = V.tr && h < V.tr.h + V.tr.d * 1000, repos = !tr && V.pr && h < V.pr, t = performance.now() / 1000; vu += (j - vu) * .2; bouge *= .9; sale = true; g.fillStyle = '#8fd0d8'; g.fillRect(0, 0, 1, 1); g.save(); g.translate(.5 + o[0] * 1.5, .455 + o[1]); g.rotate(o[0] * 1.6 + Math.sin(t * 28) * .03 * bouge); rond(0, .025, .37, '#b97a38', .41); rond(0, 0, .37, '#e2a65e', .41); rond(0, .01, .325, '#eab673', .36); rond(0, .12, .23, '#e07f93', .195); rond(0, .112, .23, '#f7a8b6', .19); for (const [x, y] of [[-.225, -.15], [-.083, -.265], [.083, -.265], [.225, -.15]]) rond(x + Math.sin(t * 24 + x * 30) * .012 * (bouge + (tr ? 1 : 0)), y, .074, '#f7a8b6', .085); g.restore();
        boite(.05, .905, .9, .062, .031, '#4a1823'); if (vu > .02) boite(.05, .905, .9 * Math.max(.07, vu), .062, .031, vu > .75 ? ROUGE : JAUNE); if (q) { g.save(); g.translate(q[0], q[1]); g.rotate(-.7 + Math.sin(t * 20) * .16 * bouge); g.fillStyle = JAUNE; g.strokeStyle = '#d98b1a'; g.lineWidth = .010; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-.10, -.08, -.10, -.26, .02, -.36); g.bezierCurveTo(.12, -.24, .10, -.08, 0, 0); g.fill(); g.stroke(); ligne([[0, .10], [.01, -.26]], '#fff', .012); g.restore(); }
        dire(tr ? 'HI HI HI ! Il gigote !' : repos ? 'Il reprend son souffle...' : vu > .75 ? 'Encore un peu...' : 'Frotte la plante du pied, vite !');
      }, fermer() { fin(); }
    };
  };

  const M = { coupe, tri, opere, chatouille }[mode]();
  c.onpointerdown = e => { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch { } M.bas(e, ou(e)); sale = true; }; c.onpointermove = e => { const l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const x of l.length ? l : [e]) M.bouge(e, ou(x)); sale = true; }; c.onpointerup = c.onpointercancel = e => { M.haut(e); sale = true; }; c.oncontextmenu = e => e.preventDefault();
  const image = () => { if (mort) return; requestAnimationFrame(image); if (!L || (!sale && secousse < .02 && eclair < .02 && !V.fin)) return; sale = false; const s = dpr * (libre ? 1 : L); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); const u = doux ? 0 : Math.sin(performance.now() / 22) * secousse * (libre ? 9 : .02); secousse *= .9; g.setTransform(s, 0, 0, s, u * s, 0); M.dessine(); if (eclair > .02) { g.globalAlpha = eclair * .6; g.fillStyle = ROUGE; g.fillRect(0, 0, libre ? L : 1, libre ? H : 1); g.globalAlpha = 1; eclair *= .86; sale = true; } };
  const vue = v => { V = { ...V, ...v }; M.vue(v); sale = true; }; if (ctx.entrainement) vue(M.essai()); requestAnimationFrame(image); if (document.fonts) document.fonts.load('20px Lilita').then(() => { sale = true; }).catch(() => { });
  return { vue(v) { if (v && v.ph === mode || V.ph) vue(v || {}); }, etape(e) { if (e === 'compte') { V = {}; if (mode === 'coupe') M.vue({ m: [], n: -2 }); else if (mode === 'opere') M.vue({ m: [], n: -2 }); dire('Prépare ton doigt'); sale = true; } }, fermer() { mort = true; ro.disconnect(); if (M.fermer) M.fermer(); } };
}
