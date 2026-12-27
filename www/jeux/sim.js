// Base des jeux tactiles (M26 a M31) : le jumeau de godot/minijeux/socle/sim.gd et crayon.gd. Les jeux eux-memes (sim_mXX_n.js) sont generes par outils/sims.py.
export const L = 1000, H = 1400, PI = Math.PI, TAU = Math.PI * 2, absi = Math.abs, absf = Math.abs, mini = Math.min, maxi = Math.max, minf = Math.min, maxf = Math.max, floorf = Math.floor, floori = Math.floor, ceili = Math.ceil, sqrt = Math.sqrt, sin = Math.sin, cos = Math.cos, int = Math.trunc, float = x => +x, str = x => String(x);
export const clampi = (v, a, b) => v < a ? a : v > b ? b : v, clampf = clampi, signf = x => x > 0 ? 1 : x < 0 ? -1 : 0, signi = signf, roundi = x => x < 0 ? -Math.floor(.5 - x) : Math.floor(x + .5), lerpf = (a, b, t) => a + (b - a) * t, ote = (l, i) => { l.splice(i, 1); }, iter = x => typeof x === 'number' ? Array.from({ length: Math.max(0, Math.trunc(x)) }, (_, i) => i) : x;
export class Sim {
  constructor() { this.k = 0; this.fini = false; this.gagne = false; this.score = 0; this.exploit = 0; this.ev = []; this.graine = 1; this.manche = 0; this._g = 1; this.don = []; }
  debut() { } agir() { } pas() { } dessiner() { } texte() { return String(this.score); }
  lancer(graine, manche, don = []) { this.don = don; this.graine = graine; this.manche = manche; this._g = graine % 2147483646 + 1; for (let i = 0; i < 6; i++) this.hasard(9); this.debut(); }
  geste(a, u, v) { if (!this.fini) this.agir(a, u, v); }
  avancer() { if (this.fini) return; this.k++; this.pas(); }
  hasard(n) { this._g = (this._g * 48271) % 2147483647; return this._g % n; }
  dit(e) { this.ev.push(e); }
  finir(ok) { this.fini = true; this.gagne = ok; }
  sinus(deg) { let x = deg - 360 * Math.floor(deg / 360), s = 1; if (x > 180) { x -= 180; s = -1; } if (x > 90) x = 180 - x; x *= 0.017453292519943295; const q = x * x; return s * x * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110))))); }
  cosinus(deg) { return this.sinus(deg + 90); }
}
const images = new Map();
export class Dessin {
  constructor(g) { this.g = g; this.t = 0; this.autres = []; this.taille = { x: L, y: H }; }
  /** l, h : pixels de la zone ; dpr : finesse */
  ouvrir(l, h, dpr) { const e = Math.min(l / L, h / H); this.e = e; this.ox = (l - L * e) / 2; this.oy = (h - H * e) / 2; this.taille = { x: l / e, y: h / e }; this.g.setTransform(dpr * e, 0, 0, dpr * e, dpr * this.ox, dpr * this.oy); this.g.lineJoin = 'round'; }
  fond(a, b) { const g = this.g, m = (this.taille.x - L) / 2, n = (this.taille.y - H) / 2, d = g.createLinearGradient(0, -n, 0, H + n); d.addColorStop(0, a); d.addColorStop(1, b); g.fillStyle = d; g.fillRect(-m - 2, -n - 2, L + 2 * m + 4, H + 2 * n + 4); }
  _b(bord, e) { if (bord) { this.g.strokeStyle = bord; this.g.lineWidth = e; this.g.stroke(); } }
  rect(x, y, w, h, c, r = 0, bord = '', e = 0) { const g = this.g; if (w <= 0 || h <= 0) return; g.fillStyle = c; g.beginPath(); if (r) g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); else g.rect(x, y, w, h); g.fill(); this._b(bord, e); }
  rond(x, y, r, c, bord = '', e = 0) { const g = this.g; g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(r, .1), 0, TAU); g.fill(); this._b(bord, e); }
  ovale(x, y, rx, ry, c) { const g = this.g; g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU); g.fill(); }
  ligne(x, y, x2, y2, c, e) { this.trait_([x, y, x2, y2], c, e); }
  pointille(x, y, x2, y2, c, e) { this.g.setLineDash([24, 24]); this.g.lineCap = 'butt'; this.g.strokeStyle = c; this.g.lineWidth = e; this.g.beginPath(); this.g.moveTo(x, y); this.g.lineTo(x2, y2); this.g.stroke(); this.g.setLineDash([]); }
  trait_(l, c, e) { if (l.length < 4) return; const g = this.g; g.strokeStyle = c; g.lineWidth = e; g.lineCap = 'round'; g.beginPath(); g.moveTo(l[0], l[1]); for (let i = 2; i + 1 < l.length; i += 2) g.lineTo(l[i], l[i + 1]); g.stroke(); }
  poly(l, c, bord = '', e = 0) { if (l.length < 6) return; const g = this.g; g.fillStyle = c; g.beginPath(); g.moveTo(l[0], l[1]); for (let i = 2; i + 1 < l.length; i += 2) g.lineTo(l[i], l[i + 1]); g.closePath(); g.fill(); this._b(bord, e); }
  texte(s, x, y, q, c, bord = '') { const g = this.g; g.font = `${q}px Lilita, Nunito, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; if (bord) { g.strokeStyle = bord; g.lineWidth = q * .26; g.strokeText(s, x, y + q * .35); } g.fillStyle = c; g.fillText(s, x, y + q * .35); }
  /** repere d'une couleur (daltoniens) : rond, carre, triangle, etoile, croix, losange */
  signe(i, x, y, r, c) {
    if (i === 0) return this.rond(x, y, r, c); if (i === 1) return this.rect(x - r * .85, y - r * .85, r * 1.7, r * 1.7, c, r * .2);
    const F = { 2: [0, -1.1, 1.1, .85, -1.1, .85], 3: [0, -1.2, .33, -.4, 1.15, -.37, .5, .16, .7, 1, 0, .5, -.7, 1, -.5, .16, -1.15, -.37, -.33, -.4], 4: [-.36, -1, .36, -1, .36, -.36, 1, -.36, 1, .36, .36, .36, .36, 1, -.36, 1, -.36, .36, -1, .36, -1, -.36, -.36, -.36], 5: [0, -1.25, 1, 0, 0, 1.25, -1, 0] }[i % 6]; this.poly(F.map((q, k) => k % 2 ? y + q * r : x + q * r), c);
  }
  image(nom, x, y, w, h) { let i = images.get(nom); if (!i) { i = new Image(); i.src = `/jeux/ui/${nom}.webp`; images.set(nom, i); } if (i.complete && i.naturalWidth) this.g.drawImage(i, x - w / 2, y - h / 2, w, h); }
  tourner(x, y, a, ex = 1, ey = 1) { this.g.save(); this.g.translate(x, y); this.g.rotate(a * PI / 180); this.g.scale(ex, ey); }
  fin() { this.g.restore(); }
}
