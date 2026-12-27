// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m28_4.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const YP = 520.0;
const RA = 92.0;
const RB = 50.0;
export default class extends Sim {
	constructor() {
		super();
		this.bx = 500.0;
		this.by = 1180.0;
		this.vx = 0.0;
		this.vy = 0.0;
		this.vol = 0;
		this.px = 500.0;
		this.ang = 0.0;
		this.trace_ = [];
		this.suite = 0;
		this.meilleure = 0;
		this.bon = 0;
		this.tirs = 0;
		this.filet = 0;
		this.dernier = 0;
	}
	agir(a, u, v) {
		if (this.vol > 0) { return; }
		if (a === 1) { this.trace_ = [[u, v, this.k]]; return; }
		if (this.trace_.length === 0) { return; }
		this.trace_.push([u, v, this.k]); if (this.trace_.length > 14) { this.trace_.shift(); }
		if (a !== 3) { return; }
		let d = this.trace_[this.trace_.length - 1]; let o = this.trace_[0]; for (const q of iter(this.trace_)) {
			if (this.k - q[2] <= 8) { o = q; break; }
		}
		this.trace_.length = 0; let n = maxi(1, d[2] - o[2]); let py = float(o[1] - d[1]); if (py < 60.0) { return; }
		let vit = minf(py / float(n), 130.0); this.vy = - clampf(41.0 + (vit - 40.0) * 0.07, 38.5, 45.0); this.vx = clampf((d[0] - o[0]) / float(py), - 1.0, 1.0) * absf(this.vy) * 0.62; this.vol = 1; this.tirs += 1; this.bon = 0; this.dit(1); this.dit(10);
	}
	bord(x) {
		let dx = this.bx - x; let dy = this.by - YP; let d = sqrt(dx * dx + dy * dy); if ((d >= RB || d < 0.01)) { return; }
		let nx = dx / float(d); let ny = dy / float(d); this.bx = x + nx * RB; this.by = YP + ny * RB; let n = this.vx * nx + this.vy * ny; if (n < 0.0) { this.vx -= 1.62 * n * nx; this.vy -= 1.62 * n * ny; this.dit(11); }
	}
	pas() {
		if (this.filet > 0) { this.filet -= 1; }
		this.ang += minf(0.75 + this.score * 0.035, 2.4); this.px = 500.0 + minf(maxf(0.0, (this.score - 2) * 26.0), 300.0) * this.sinus(this.ang);
		if (this.vol === 0) { return; }
		this.vol += 1;
		for (let i = 0; i < 2; i++) {
			let av = this.by; this.vy += 0.5; this.bx += this.vx / 2.0; this.by += this.vy / 2.0;
			if (this.vy > 0.0) {
				this.bord(this.px - RA); this.bord(this.px + RA);
				if ((this.bon === 0 && av <= YP && this.by > YP && absf(this.bx - this.px) < RA)) {
					this.bon = 1; this.filet = 22; this.suite += 1; this.meilleure = maxi(this.meilleure, this.suite); this.dernier = (this.suite > 3 ? 2 : 1); this.score += this.dernier; this.vx *= 0.25; this.dit(2); this.dit(12); if (this.suite % 3 === 0) { this.exploit += 1; this.dit(13); }
				}
			}
			if ((this.bon === 1 && this.by < YP + 190.0)) { this.bx = clampf(this.bx, this.px - 46.0, this.px + 46.0); }
		}
		if ((this.by > 1500.0 || this.bx < - 200.0 || this.bx > 1200.0)) {
			if (this.bon === 0) { this.suite = 0; }
			this.vol = 0; this.bx = 500.0; this.by = 1180.0; this.vx = 0.0; this.vy = 0.0;
		}
	}
	dessin_ballon(d, x, y, r, feu) {
		if (feu) { for (let i = 0; i < 5; i++) { d.rond(x + sin(d.t * 20.0 + i * 2.0) * 16.0, y + 20.0 + i * 16.0, r * (1.05 - i * 0.14), ["#ff5a2e", "#ff8c2e", "#ffb52e", "#ffd24a", "#fff1a0"][i]); } }
		d.rond(x, y, r, "#f0823a", "#2b2140", 8.0); d.trait_([x - r, y, x + r, y], "#2b2140", 5.0); d.trait_([x, y - r, x, y + r], "#2b2140", 5.0); d.trait_([x - r * 0.72, y - r * 0.7, x - r * 0.35, y, x - r * 0.72, y + r * 0.7], "#2b2140", 5.0); d.trait_([x + r * 0.72, y - r * 0.7, x + r * 0.35, y, x + r * 0.72, y + r * 0.7], "#2b2140", 5.0);
	}
	texte() { return str(this.score); }
	dessiner(d) {
		d.fond("#f4c98a", "#e2a55c"); for (let i = 0; i < 8; i++) { d.rect(- 400.0, 880.0 + i * 90.0, 1800.0, 5.0, "#00000018"); }
		d.rect(- 400.0, 868.0, 1800.0, 12.0, "#2b2140"); d.rect(- 400.0, - 400.0, 1800.0, 1268.0, "#8fcdea"); for (let i = 0; i < 6; i++) { d.rect(i * 220.0 - 160.0, - 300.0, 110.0, 1168.0, "#a4d9f0"); }
		d.rect(this.px - 190.0, 230.0, 380.0, 270.0, "#ffffff", 18.0, "#2b2140", 11.0); d.rect(this.px - 78.0, 350.0, 156.0, 110.0, "#ffffff", 6.0, "#e23a4a", 11.0); let feu = this.suite >= 3;
		let derriere = (this.vol > 0 && this.vy > 0.0); let r = RB + maxf(0.0, (this.by - 520.0) * 0.045);
		d.ligne(this.px - RA, YP - 12.0, this.px + RA, YP - 12.0, "#a82a1c", 12.0); if (derriere) { this.dessin_ballon(d, this.bx, this.by, r, feu); }
		let h = 130.0 + ((this.filet > 10 ? 30.0 : 0.0)); for (let i = 0; i < 6; i++) { let a = this.px - RA + i * RA * 0.4; let q = this.px - RA * 0.6 + i * RA * 0.24; d.ligne(a, YP, q, YP + h, "#ffffff", 7.0); }
		for (let i = 0; i < 3; i++) { let w = RA - (i + 1) * 11.0; d.ligne(this.px - w, YP + 34.0 + i * 34.0, this.px + w, YP + 34.0 + i * 34.0, "#ffffff", 6.0); }
		d.ligne(this.px - RA, YP, this.px + RA, YP, "#2b2140", 26.0); d.ligne(this.px - RA, YP, this.px + RA, YP, "#ff5a3c", 14.0);
		if (!(derriere)) {
			let x = this.bx; let y = this.by; if ((this.vol === 0 && this.trace_.length > 0)) { x = float(this.trace_[this.trace_.length - 1][0]); y = float(this.trace_[this.trace_.length - 1][1]); }
			if (this.vol === 0) { d.ovale(500.0, 1290.0, 80.0, 18.0, "#2b214044"); }
			this.dessin_ballon(d, x, y, r, feu);
		}
		if (this.filet > 0) { d.texte("+" + str(this.dernier), this.px, 640.0 + this.filet * 2.0, 110.0, "#ffe15a", "#2b2140"); }
		if (feu) { d.texte("EN FEU ! x2", 500.0, 960.0, 90.0, "#ff5a2e", "#ffffff"); }
		if (this.tirs === 0) { d.texte("Une pichenette vers le haut", 500.0, 1000.0, 62.0, "#ffffff", "#2b2140"); }
		d.texte(this.texte(), 500.0, 110.0, 150.0, "#ffffff", "#2b2140");
	}
}
