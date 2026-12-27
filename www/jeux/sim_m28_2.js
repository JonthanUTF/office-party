// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m28_2.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const RG = 60.0;
export default class extends Sim {
	constructor() {
		super();
		this.gob = [];
		this.trace_ = [];
		this.vol = - 1;
		this.cx = 0.0;
		this.cd = 0.0;
		this.touche = - 1;
		this.attente = 0;
		this.lances = 0;
		this.dx0 = 500.0;
		this.plouf = 0;
	}
	debut() { for (let r = 0; r < 3; r++) { for (const i of iter(r + 1)) { this.gob.push([500.0 + (i - r / 2.0) * 128.0, 720.0 + r * 118.0, 0]); } } }
	agir(a, u, v) {
		if ((this.vol >= 0 || this.attente > 0)) { return; }
		if (a === 1) { this.trace_ = [[u, v, this.k]]; return; }
		if (this.trace_.length === 0) { return; }
		this.trace_.push([u, v, this.k]); if (this.trace_.length > 14) { this.trace_.shift(); }
		if (a !== 3) { return; }
		let d = this.trace_[this.trace_.length - 1]; let o = this.trace_[0]; for (const q of iter(this.trace_)) {
			if (this.k - q[2] <= 8) { o = q; break; }
		}
		this.trace_.length = 0; let n = maxi(1, d[2] - o[2]); let py = float(o[1] - d[1]); if (py < 60.0) { return; }
		let vit = minf(py / float(n), 130.0); this.cd = clampf(330.0 + vit * 11.0, 420.0, 1180.0); this.cx = 500.0 + (d[0] - o[0]) * this.cd / float(py); this.vol = 0; this.lances += 1; this.dit(1); this.dit(10); this.touche = - 1; this.dx0 = 500.0;
		let mieux = 999.0;
		for (const i of iter(this.gob.length)) { let g = this.gob[i]; if ((g[2] === 0 && absf(g[0] - this.cx) < RG + 14.0 && absf(g[1] - this.cd) < 115.0 && absf(g[1] - this.cd) + absf(g[0] - this.cx) < mieux)) { mieux = absf(g[1] - this.cd) + absf(g[0] - this.cx); this.touche = i; } }
		if (this.touche >= 0) {
			this.cd = this.gob[this.touche][1];
			if (absf(this.gob[this.touche][0] - this.cx) > RG - 12.0) { this.touche = - 2 - this.touche; }
			else { this.cx = this.gob[this.touche][0] * 0.7 + this.cx * 0.3; }
		}
	}
	pas() {
		if (this.plouf > 0) { this.plouf -= 1; }
		if (this.attente > 0) { this.attente -= 1; return; }
		if (this.vol < 0) { return; }
		this.vol += 1;
		if (this.vol === 38) {
			if (this.touche >= 0) {
				this.gob[this.touche][2] = 1; this.score += 1; this.plouf = 24; if (this.score % 2 === 0) { this.exploit += 1; }
				this.dit(2); this.dit(12); this.vol = - 1; this.attente = 16; if (this.score >= 6) { this.dit(5); this.finir(true); }
			}
			else if (this.touche < - 1) { this.dit(11); }
		}
		if ((this.vol === 38 && this.touche === - 1)) { this.dit(13); }
		if (this.vol > 56) { this.vol = - 1; this.attente = 2; }
	}
	texte() { return str(this.score) + " / 6"; }
	ey(dist) { return 1290.0 - dist * 1.02 + dist * dist * 0.00018; }
	ee(dist) { return 1.0 - dist * 0.00042; }
	ex(x, dist) { return 500.0 + (x - 500.0) * this.ee(dist) * 1.25; }
	dessin_balle(d, x, y, r) { d.rond(x, y, r, "#ff9f2e", "#2b2140", 7.0); d.ovale(x - r * 0.3, y - r * 0.35, r * 0.3, r * 0.2, "#ffffffbb"); }
	dessiner(d) {
		d.fond("#36508c", "#6f94d6"); for (let i = 0; i < 10; i++) { d.rond((i * 311 + 90) % 1000, (i * 137) % 330, 6.0, "#ffffff55"); }
		d.poly([this.ex(120.0, 0.0) - 60.0, 1330.0, this.ex(880.0, 0.0) + 60.0, 1330.0, this.ex(880.0, 1160.0), this.ey(1160.0), this.ex(120.0, 1160.0), this.ey(1160.0)], "#c98d55", "#2b2140", 12.0); d.poly([500.0 - 8.0, 1330.0, 508.0, 1330.0, 504.0, this.ey(1160.0), 496.0, this.ey(1160.0)], "#fff1dc");
		d.rect(this.ex(120.0, 0.0) - 60.0, 1326.0, 1100.0, 60.0, "#a4683f", 0.0, "#2b2140", 10.0);
		for (const r of iter([2, 1, 0])) { for (const i of iter(this.gob.length)) {
			let g = this.gob[i]; if ((g[2] === 1 || g[1] !== 720.0 + r * 118.0)) { continue; }
			let x = this.ex(g[0], g[1]); let y = this.ey(g[1]); let e = this.ee(g[1]) * 1.25; d.ovale(x + 8.0, y + 6.0, 56.0 * e, 18.0 * e, "#2b214044"); d.poly([x - 66.0 * e, y - 132.0 * e, x + 66.0 * e, y - 132.0 * e, x + 48.0 * e, y, x - 48.0 * e, y], "#e23a4a", "#2b2140", 8.0); d.rect(x - 58.0 * e, y - 92.0 * e, 116.0 * e, 12.0 * e, "#ffffffcc"); d.ovale(x, y - 132.0 * e, 71.0 * e, 23.0 * e, "#2b2140"); d.ovale(x, y - 132.0 * e, 63.0 * e, 17.0 * e, "#ffffff"); d.ovale(x, y - 128.0 * e, 54.0 * e, 12.0 * e, "#f2c14e");
		}}
		if (this.vol >= 0) {
			let u = minf(1.0, this.vol / 38.0); let di = this.cd * u; let x = this.ex(500.0 + (this.cx - 500.0) * u, di); let y = this.ey(di) - 560.0 * u * (1.0 - u) * 1.6 - 60.0 * u; if (this.vol > 38) { let w = (this.vol - 38) / 18.0; x += (this.cx - 500.0) * 0.5 * w + 60.0 * w; y += 260.0 * w * w - 120.0 * w; }
			this.dessin_balle(d, x, y, 40.0 * this.ee(di) + 10.0 * (1.0 - u));
		}
		else if (this.attente < 12) {
			let x = 500.0; let y = 1240.0; if (this.trace_.length > 0) { x = float(this.trace_[this.trace_.length - 1][0]); y = float(this.trace_[this.trace_.length - 1][1]); }
			this.dessin_balle(d, x, y, 50.0);
		}
		if (this.plouf > 0) { d.texte("GLOU !", this.cx, this.ey(this.cd) - 210.0 - (24 - this.plouf) * 3.0, 100.0, "#ffe15a", "#2b2140"); }
		if (this.lances === 0) { d.texte("Une pichenette vers le haut", 500.0, 1080.0, 62.0, "#ffffff", "#2b2140"); }
		d.texte(this.texte(), 500.0, 110.0, 130.0, "#ffffff", "#2b2140");
	}
}
