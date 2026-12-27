// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m27_1.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const PX = 300.0;
const LM = 150.0;
export default class extends Sim {
	constructor() {
		super();
		this.y = 620.0;
		this.vy = 0.0;
		this.dist = 0.0;
		this.murs = [];
		this.parti = false;
		this.mort = 0;
		this.aile = 0;
		this.passes = 0;
		this.nx = 1050.0;
	}
	debut() { for (let i = 0; i < 4; i++) { this.mur(); } }
	mur() {
		let n = this.murs.length + this.passes; let d = maxf(148.0, 215.0 - n * 3.2); this.murs.push([this.nx, 330.0 + this.hasard(640), d, this.hasard(5)]); this.nx += 500.0 - minf(80.0, n * 3.0);
	}
	agir(a, u, v) {
		if ((a !== 1 || this.mort > 0)) { return; }
		this.parti = true; this.vy = - 14.6; this.aile = 14; this.dit(1);
	}
	pas() {
		if (this.aile > 0) { this.aile -= 1; }
		if (this.mort > 0) {
			this.mort += 1; this.vy += 0.9; if (this.mort > 12) { this.y = minf(this.y + this.vy, 1330.0); }
			if (this.mort > 52) { this.finir(false); }
			return;
		}
		if (!(this.parti)) {
			if (this.k > 80) { this.parti = true; }
			return;
		}
		this.vy = minf(this.vy + 0.82, 21.0); this.y += this.vy; let vit = minf(6.4 + this.passes * 0.07, 9.0); this.dist += vit; this.score = int(this.dist / 100.0);
		for (const m of iter(this.murs)) { m[0] -= vit; }
		this.nx -= vit;
		if (this.murs[0][0] < - LM - 200.0) { ote(this.murs, 0); this.passes += 1; this.mur(); if (this.passes % 6 === 0) { this.exploit += 1; this.dit(2); } }
		let touche = this.y > 1290.0; if (this.y < 30.0) { this.y = 30.0; this.vy = 0.0; }
		for (const m of iter(this.murs)) { if ((m[0] < PX + 44.0 && m[0] + LM > PX - 44.0 && ((this.y - 34.0 < m[1] - m[2] || this.y + 34.0 > m[1] + m[2])))) { touche = true; } }
		if (touche) { this.mort = 1; this.vy = - 3.0; this.dit(4); }
	}
	texte() { return str(this.score) + " m"; }
	dessin_pigeon(d, x, yy, a, c) {
		d.tourner(x, yy, a); d.poly([- 40.0, 6.0, - 92.0, - 14.0, - 88.0, 18.0], "#8d9cc4", "#2b2140", 7.0); d.ovale(0.0, 4.0, 59.0, 45.0, "#2b2140"); d.ovale(0.0, 4.0, 52.0, 38.0, "#c9d3ea"); d.rond(42.0, - 26.0, 34.0, "#c9d3ea", "#2b2140", 7.0); d.poly([70.0, - 30.0, 100.0, - 18.0, 70.0, - 10.0], "#f0823a", "#2b2140", 6.0); d.rond(50.0, - 32.0, 13.0, "#ffffff", "#2b2140", 5.0); d.rond(54.0, - 31.0, 6.0, "#2b2140");
		d.rect(16.0, - 4.0, 40.0, 18.0, c, 8.0, "#2b2140", 5.0); d.poly([36.0, 12.0, 46.0, 40.0, 34.0, 52.0, 24.0, 40.0], c, "#2b2140", 5.0);
		let h = (this.aile > 7 ? - 44.0 : (this.aile > 0 ? 30.0 : 10.0)); d.poly([- 30.0, 0.0, 22.0, 0.0, - 10.0, h, - 46.0, h * 0.8], "#93a4cc", "#2b2140", 7.0); d.fin();
	}
	dessiner(d) {
		d.fond("#74c6f0", "#ffe8c4"); for (let i = 0; i < 9; i++) { let x = (i * 210.0 - this.dist * 0.25) - floorf((i * 210.0 - this.dist * 0.25) / 1890.0) * 1890.0 - 300.0; d.rect(x, 700.0 + (i * 173) % 260, 170.0, 900.0, "#a9d6ea"); }
		for (const m of iter(this.murs)) {
			let c = ["#ff9f6b", "#6fb7e8", "#f2c14e", "#9bd17d", "#d88ce0"][m[3]]; let h1 = m[1] - m[2]; let h2 = m[1] + m[2];
			d.rect(m[0], - 300.0, LM, h1 + 300.0, c, 0.0, "#2b2140", 9.0); d.rect(m[0] - 14.0, h1 - 44.0, LM + 28.0, 44.0, "#fffaf0", 6.0, "#2b2140", 8.0); d.rect(m[0], h2, LM, 1800.0 - h2, c, 0.0, "#2b2140", 9.0); d.rect(m[0] - 14.0, h2, LM + 28.0, 44.0, "#fffaf0", 6.0, "#2b2140", 8.0);
			for (let i = 0; i < 12; i++) {
				let w = h2 + 74.0 + i * 92.0; if (w < 1300.0) { d.rect(m[0] + 24.0, w, 38.0, 50.0, "#ffffffbb", 5.0); d.rect(m[0] + 88.0, w, 38.0, 50.0, (i % 3 === 0 ? "#ffe15a" : "#ffffffbb"), 5.0); }
				w = h1 - 126.0 - i * 92.0; if (w > - 60.0) { d.rect(m[0] + 24.0, w, 38.0, 50.0, "#ffffffbb", 5.0); d.rect(m[0] + 88.0, w, 38.0, 50.0, (i % 3 === 0 ? "#ffffffbb" : "#ffe15a"), 5.0); }
			}
		}
		d.rect(- 600.0, 1326.0, 2200.0, 700.0, "#7a8196"); d.rect(- 600.0, 1322.0, 2200.0, 10.0, "#2b2140"); for (let i = 0; i < 12; i++) { let x = i * 160.0 - (this.dist - floorf(this.dist / 160.0) * 160.0) - 200.0; d.rect(x, 1364.0, 80.0, 12.0, "#ffffff"); }
		for (const q of iter(d.autres)) { let x = PX + q[0] * 100.0 - this.dist; if ((q[0] > 0 && x > - 200.0 && x < 1300.0)) { d.pointille(x, - 200.0, x, 1320.0, q[1], 9.0); d.rond(x, 90.0, 26.0, q[1], "#2b2140", 6.0); } }
		let a = (this.mort === 0 ? clampf(this.vy * 3.0, - 28.0, 60.0) : 90.0); if (!(this.parti)) { a = 0.0; }
		this.dessin_pigeon(d, PX, this.y + ((!(this.parti) ? sin(d.t * 6.0) * 12.0 : 0.0)), a, "#e23a4a"); if ((this.mort > 0 && this.mort < 16)) { d.texte("BONG !", PX + 60.0, this.y - 130.0, 100.0, "#ffe15a", "#2b2140"); }
		if (!(this.parti)) { d.texte("Tape pour voler", 500.0, 860.0, 76.0, "#ffffff", "#2b2140"); }
		d.texte(this.texte(), 500.0, 190.0, 140.0, "#ffffff", "#2b2140");
	}
}
