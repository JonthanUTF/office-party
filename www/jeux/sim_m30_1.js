// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m30_1.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const NOMS = ["UN ROND", "UN CARRÉ", "UNE ÉTOILE"];
export default class extends Sim {
	constructor() {
		super();
		this.pts = [];
		this.cx = 500.0;
		this.cy = 720.0;
		this.ra = 300.0;
		this.ideal = [];
		this.tient = false;
		this.petit = 0;
		this.forme = 0;
	}
	debut() { this.forme = this.manche % 3; }
	agir(a, u, v) {
		if (a === 1) { this.pts = [u, v]; this.tient = true; this.petit = 0; return; }
		if (!(this.tient)) { return; }
		let n = this.pts.length; let dx = u - this.pts[n - 2]; let dy = v - this.pts[n - 1]; if ((dx * dx + dy * dy >= 36 && n < 1600)) { this.pts.push(u); this.pts.push(v); }
		if (a === 3) { this.tient = false; this.juger(); }
	}
	modele() {
		let l = [];
		if (this.forme === 0) { for (let i = 0; i < 49; i++) { l.push(this.sinus(i * 7.5)); l.push(- this.cosinus(i * 7.5)); } }
		else if (this.forme === 1) { l = [- 1.0, - 1.0, 1.0, - 1.0, 1.0, 1.0, - 1.0, 1.0, - 1.0, - 1.0]; }
		else { for (let i = 0; i < 6; i++) { l.push(this.sinus(i * 144.0)); l.push(- this.cosinus(i * 144.0)); } }
		return l;
	}
	ecart(x, y, l) {
		let m = 1000000.0;
		for (let i = 0, _fi = l.length - 3; i < _fi; i += 2) {
			let ax = l[i]; let ay = l[i + 1]; let bx = l[i + 2] - ax; let by = l[i + 3] - ay; let q = bx * bx + by * by; let t = 0.0; if (q > 0.0) { t = clampf(((x - ax) * bx + (y - ay) * by) / float(q), 0.0, 1.0); }
			let ex = x - ax - bx * t; let ey = y - ay - by * t; m = minf(m, ex * ex + ey * ey);
		}
		return sqrt(m);
	}
	juger() {
		let x0 = 9999; let x1 = - 9999; let y0 = 9999; let y1 = - 9999;
		for (let i = 0, _fi = this.pts.length; i < _fi; i += 2) { x0 = mini(x0, this.pts[i]); x1 = maxi(x1, this.pts[i]); y0 = mini(y0, this.pts[i + 1]); y1 = maxi(y1, this.pts[i + 1]); }
		let w = float(x1 - x0); let h = float(y1 - y0); if ((w < 240.0 || h < 240.0)) { this.petit = 70; this.pts = []; this.dit(4); return; }
		this.cx = (x0 + x1) / 2.0; this.cy = (y0 + y1) / 2.0; this.ra = (w + h) / 4.0;
		if (this.forme === 2) { this.ra = (w / 1.902 + h / 1.809) / 2.0; this.cy = y0 + h / 1.809; }
		this.ideal = []; let mo = this.modele(); for (let i = 0, _fi = mo.length; i < _fi; i += 2) { this.ideal.push(this.cx + mo[i] * this.ra); this.ideal.push(this.cy + mo[i + 1] * this.ra); }
		let s1 = 0.0; let n1 = 0;
		for (let i = 0, _fi = this.pts.length; i < _fi; i += 2) { s1 += this.ecart(float(this.pts[i]), float(this.pts[i + 1]), this.ideal); n1 += 1; }
		let s2 = 0.0; let n2 = 0; let pas_ = (this.pts.length > 700 ? 3 : 1); let tr = [];
		for (let i = 0, _fi = this.pts.length; i < _fi; i += 2 * pas_) { tr.push(this.pts[i]); tr.push(this.pts[i + 1]); }
		for (let i = 0, _fi = this.ideal.length - 3; i < _fi; i += 2) { let m = (this.forme === 0 ? 1 : 12); for (const z of iter(m)) { let t = z / float(m); s2 += this.ecart(this.ideal[i] + (this.ideal[i + 2] - this.ideal[i]) * t, this.ideal[i + 1] + (this.ideal[i + 3] - this.ideal[i + 1]) * t, tr); n2 += 1; } }
		let e = (s1 / float(maxi(1, n1)) + s2 / float(maxi(1, n2))) / float(this.ra); this.score = clampi(roundi(100.0 - e * ((this.forme === 0 ? 230.0 : (this.forme === 1 ? 190.0 : 210.0)))), 0, 100); this.dit((this.score >= 90 ? 3 : (this.score >= 60 ? 2 : 4))); this.finir(true);
	}
	pas() {
		if (this.petit > 0) { this.petit -= 1; }
		if (this.k >= 60 * 14) { if (this.pts.length > 40) { this.tient = false; this.juger(); } }
		if ((this.k >= 60 * 14 && !(this.fini))) { this.score = 0; this.finir(false); }
	}
	texte() { return str(this.score) + " %"; }
	dessiner(d) {
		d.fond("#2f6f5a", "#1f4d40"); d.rect(24.0, 24.0, 952.0, 1352.0, "#2b7a62", 30.0, "#c98d55", 22.0); for (let i = 0; i < 7; i++) { d.rond((i * 397 + 130) % 940 + 30.0, (i * 211 + 300) % 1200 + 90.0, 60.0 + i * 8.0, "#ffffff08"); }
		d.texte("TRACE " + NOMS[this.forme], 500.0, 130.0, 92.0, "#ffffff"); d.texte("d'un seul trait", 500.0, 220.0, 56.0, "#ffe15a");
		if ((this.fini || this.pts.length < 4)) {
			let mo = this.modele(); let l = []; for (let i = 0, _fi = mo.length; i < _fi; i += 2) { l.push(120.0 + mo[i] * 52.0); l.push(330.0 + mo[i + 1] * 52.0); }
			d.trait_(l, "#ffffff88", 7.0);
		}
		if (this.pts.length >= 4) { d.trait_(this.pts, "#ffffff", 20.0); }
		if ((this.fini && this.ideal.length > 0)) { d.trait_(this.ideal, "#ffe15a", 8.0); d.texte(str(this.score) + " %", 500.0, 1270.0, 150.0, "#ffe15a", "#2b2140"); }
		else if (this.petit > 0) { d.texte("Plus grand !", 500.0, 720.0, 110.0, "#ff8f8f", "#2b2140"); }
		else if (!(this.tient)) { d.texte("Pose le doigt et trace", 500.0, 1240.0, 60.0, "#ffffff"); }
		if (!(this.fini)) { let r = maxi(0, 14 - int(this.k / 60.0)); if (r < 6) { d.texte(str(r), 880.0, 330.0, 100.0, "#ff8f8f", "#2b2140"); } }
	}
}
