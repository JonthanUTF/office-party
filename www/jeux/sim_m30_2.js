// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m30_2.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const NOMS = ["LA PIZZA", "LE DONUT", "LE NUAGE"];
const COUL = ["#ffb52e", "#f08ab4", "#ffffff"];
export default class extends Sim {
	constructor() {
		super();
		this.forme = 0;
		this.bord = [];
		this.trou = [];
		this.ax = 0.0;
		this.ay = 0.0;
		this.bx = 0.0;
		this.by = 0.0;
		this.tient = false;
		this.gauche = 0.0;
		this.rate = 0;
		this.grain = [];
	}
	debut() {
		this.forme = this.manche % 3; let r0 = this.hasard(360); let a1 = this.hasard(360); let a2 = a1 + 80 + this.hasard(90); let q = 2 + this.hasard(2);
		for (let i = 0; i < 72; i++) {
			let a = i * 5.0; let r = 340.0;
			if (this.forme === 0) { let e = (i * 5 - r0 + 720) % 360; r = (e > 62 ? 340.0 : 8.0); }
			else if (this.forme === 1) { r = 335.0 - this.croque(a, float(a1), 150.0) - this.croque(a, float(a2), 110.0); }
			else { r = 215.0 + 55.0 * absf(this.sinus(a * 2.5 + r0)) + 70.0 * this.sinus(a + a1) + 45.0 * this.sinus(a * q + a2); }
			this.bord.push(500.0 + r * this.cosinus(a)); this.bord.push(690.0 + r * this.sinus(a) * ((this.forme < 2 ? 1.0 : 0.86)));
		}
		if (this.forme === 1) { let dx = this.hasard(120) - 60.0; let dy = this.hasard(120) - 60.0; for (let i = 0; i < 36; i++) { this.trou.push(500.0 + dx + 105.0 * this.cosinus(i * 10.0)); this.trou.push(690.0 + dy + 105.0 * this.sinus(i * 10.0)); } }
		for (let i = 0; i < 12; i++) { this.grain.push([this.hasard(420) - 210.0, this.hasard(420) - 210.0]); }
	}
	croque(a, b, f) { let c = this.cosinus(a - b); return (c > 0.9 ? f * maxf(0.0, 1.0 - (1.0 - c) / 0.10) * 1.0 : 0.0); }
	agir(a, u, v) {
		if (a === 1) { this.ax = float(u); this.ay = float(v); this.bx = this.ax; this.by = this.ay; this.tient = true; this.rate = 0; return; }
		if (!(this.tient)) { return; }
		this.bx = float(u); this.by = float(v); if (a === 3) { this.tient = false; this.couper(); }
	}
	aire(l) {
		let nx = - (this.by - this.ay); let ny = this.bx - this.ax; let s = 0.0; let o = []; let n = l.length;
		for (let i = 0, _fi = n; i < _fi; i += 2) {
			let x = l[i]; let y = l[i + 1]; let x2 = l[(i + 2) % n]; let y2 = l[(i + 3) % n]; let d1 = (x - this.ax) * nx + (y - this.ay) * ny; let d2 = (x2 - this.ax) * nx + (y2 - this.ay) * ny;
			if (d1 >= 0.0) { o.push(x); o.push(y); }
			if ((d1 >= 0.0) !== (d2 >= 0.0)) { let t = d1 / float(d1 - d2); o.push(x + (x2 - x) * t); o.push(y + (y2 - y) * t); }
		}
		let m = o.length; for (let i = 0, _fi = m; i < _fi; i += 2) { s += o[i] * o[(i + 3) % m] - o[(i + 2) % m] * o[i + 1]; }
		return absf(s) / 2.0;
	}
	totale(l) {
		let s = 0.0; let m = l.length; for (let i = 0, _fi = m; i < _fi; i += 2) { s += l[i] * l[(i + 3) % m] - l[(i + 2) % m] * l[i + 1]; }
		return absf(s) / 2.0;
	}
	couper() {
		let dx = this.bx - this.ax; let dy = this.by - this.ay; if (dx * dx + dy * dy < 150.0 * 150.0) { this.rate = 60; this.dit(4); return; }
		let t = this.totale(this.bord); let g = this.aire(this.bord); if (this.trou.length > 0) { t -= this.totale(this.trou); g -= this.aire(this.trou); }
		this.gauche = g * 100.0 / float(t); if ((this.gauche < 4.0 || this.gauche > 96.0)) { this.rate = 60; this.dit(4); return; }
		this.score = clampi(roundi(100.0 - absf(this.gauche - 50.0) * 5.0), 0, 100); this.dit((this.score >= 95 ? 3 : (this.score >= 70 ? 2 : 4))); this.finir(true);
	}
	pas() {
		if (this.rate > 0) { this.rate -= 1; }
		if (this.k >= 60 * 14) { this.score = 0; this.finir(false); }
	}
	parts() { let g = roundi(this.gauche); return str(g) + " / " + str(100 - g); }
	texte() { return (this.gauche > 0.0 ? this.parts() : "0 %"); }
	dessiner(d) {
		d.fond("#ffcf8a", "#f2a25c"); d.texte("COUPE " + NOMS[this.forme], 500.0, 130.0, 92.0, "#ffffff", "#2b2140"); d.texte("en deux parts égales, d'un seul trait", 500.0, 222.0, 50.0, "#ffffff", "#2b2140");
		d.rond(500.0, 700.0, 440.0, "#fffaf0", "#2b2140", 10.0); d.rond(500.0, 700.0, 395.0, "#efe4d2"); d.poly(this.bord, COUL[this.forme], "#2b2140", 12.0);
		if (this.forme === 0) { for (let i = 0, _fi = 144; i < _fi; i += 2) { if ((absf(this.bord[i] - 500.0) + absf(this.bord[i + 1] - 690.0) > 60.0 && absf(this.bord[(i + 2) % 144] - 500.0) + absf(this.bord[(i + 3) % 144] - 690.0) > 60.0)) { d.ligne(this.bord[i], this.bord[i + 1], this.bord[(i + 2) % 144], this.bord[(i + 3) % 144], "#c98138", 26.0); } } }
		if (this.trou.length > 0) { d.poly(this.trou, "#efe4d2", "#2b2140", 12.0); }
		for (const q of iter(this.grain)) {
			if ((this.forme === 0 && q[0] * q[0] + q[1] * q[1] > 8000.0 && this.dedans(500.0 + q[0], 690.0 + q[1]))) { d.rond(500.0 + q[0], 690.0 + q[1], 30.0, "#e2503c", "#a82a1c", 6.0); }
			else if ((this.forme === 1 && this.dedans(500.0 + q[0], 690.0 + q[1]))) { d.rond(500.0 + q[0], 690.0 + q[1], 11.0, "#ffe15a"); }
		}
		if ((this.tient || this.fini)) {
			let dx = this.bx - this.ax; let dy = this.by - this.ay; let l = sqrt(dx * dx + dy * dy);
			if (l > 20.0) {
				let e = 1200.0 / float(l);
				if (this.tient) { d.pointille(this.ax - dx * e, this.ay - dy * e, this.ax + dx * e, this.ay + dy * e, "#2b214066", 7.0); d.ligne(this.ax, this.ay, this.bx, this.by, "#e23a4a", 14.0); }
				else { d.ligne(this.ax - dx * e, this.ay - dy * e, this.ax + dx * e, this.ay + dy * e, "#2b2140", 14.0); }
			}
		}
		if ((this.fini && this.gauche > 0.0)) { d.texte(this.parts(), 500.0, 1270.0, 170.0, (this.score >= 90 ? "#ffe15a" : "#ffffff"), "#2b2140"); }
		else if (this.rate > 0) { d.texte("Traverse la forme !", 500.0, 1240.0, 80.0, "#e23a4a", "#ffffff"); }
		else if (!(this.tient)) { d.texte("Tire un trait à travers", 500.0, 1240.0, 64.0, "#ffffff", "#2b2140"); }
		if (!(this.fini)) { let r = maxi(0, 14 - int(this.k / 60.0)); if (r < 6) { d.texte(str(r), 900.0, 330.0, 100.0, "#e23a4a", "#ffffff"); } }
	}
	dedans(x, y) {
		let c = false; for (let i = 0, _fi = 144; i < _fi; i += 2) { let x1 = this.bord[i]; let y1 = this.bord[i + 1]; let x2 = this.bord[(i + 2) % 144]; let y2 = this.bord[(i + 3) % 144]; if (((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / float(y2 - y1) + x1)) { c = !(c); } }
		if ((c && this.trou.length > 0)) { let dx = x - (this.trou[0] - 105.0); let dy = y - this.trou[1]; if (dx * dx + dy * dy < 14000.0) { c = false; } }
		return c;
	}
}
