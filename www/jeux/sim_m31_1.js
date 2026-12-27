// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m31_1.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';

export default class extends Sim {
	constructor() {
		super();
		this.ob = [];
		this.bouts = [];
		this.tient = false;
		this.ux = 0;
		this.uy = 0;
		this.lame = [];
		this.suite = 0;
		this.bonus = 0;
		this.bonus_k = - 99;
		this.bloque = 0;
		this.erreurs = 0;
		this.der = 0;
	}
	vague() {
		let n = 1 + this.hasard(2) + int(this.k / 900.0); if (this.hasard(4) === 0) { n += 2; }
		for (const i of iter(n)) {
			let g = this.hasard(10); g = (g < 5 ? 0 : (g < 8 ? 1 : 2)); if ((this.k > 240 && this.hasard(6) === 0)) { g = 9; }
			let x = 140.0 + this.hasard(720); let v = 35.0 + this.hasard(9); this.ob.push([g, x, 1480.0 + this.hasard(160), (500.0 - x) * 0.011 + (this.hasard(60) - 30) * 0.08, - v * ((g === 2 ? 1.12 : 1.0)), float(this.hasard(60) - 30), (this.hasard(40) - 20) * 0.16, (g === 0 ? 84.0 : (g === 1 ? 92.0 : (g === 2 ? 66.0 : 98.0)))]);
		}
	}
	agir(a, u, v) {
		if (this.bloque > 0) { this.tient = false; this.lame.length = 0; return; }
		if (a === 1) { this.tient = true; this.ux = u; this.uy = v; this.suite = 0; this.lame = [[u, v, this.k]]; return; }
		if (!(this.tient)) { return; }
		this.lame.push([u, v, this.k]); if (this.lame.length > 9) { this.lame.shift(); }
		this.trancher(float(this.ux), float(this.uy), float(u), float(v)); this.ux = u; this.uy = v; if (a === 3) { this.tient = false; this.compter(); }
	}
	compter() {
		if (this.suite >= 3) { this.bonus = this.suite; this.bonus_k = this.k; this.score += this.suite; this.exploit += 1; this.dit(3); this.dit(13); }
		this.suite = 0;
	}
	trancher(x, y, x2, y2) {
		let dx = x2 - x; let dy = y2 - y; let q = dx * dx + dy * dy; if (q < 60.0) { return; }
		let i = 0;
		while (i < this.ob.length) {
			let o = this.ob[i]; let t = clampf(((o[1] - x) * dx + (o[2] - y) * dy) / float(q), 0.0, 1.0); let ex = o[1] - x - dx * t; let ey = o[2] - y - dy * t; let r = o[7];
			if (ex * ex + ey * ey > r * r) { i += 1; continue; }
			ote(this.ob, i); this.der = o[0]; if (o[0] === 9) { this.bloque = 120; this.erreurs += 1; this.suite = 0; this.tient = false; this.score = maxi(0, this.score - 3); this.dit(4); this.dit(12); this.lame.length = 0; return; }
			this.suite += 1; this.score += (o[0] === 0 ? 1 : (o[0] === 1 ? 2 : 3)); this.dit(1); this.dit(10);
			for (const c of iter([- 1, 1])) { this.bouts.push([o[0], o[1], o[2], o[3] + c * 5.0, o[4] * 0.3 - 6.0, o[5], c * 5.0, c, this.k]); }
			while (this.bouts.length > 16) { this.bouts.shift(); }
		}
	}
	pas() {
		if (this.bloque > 0) { this.bloque -= 1; }
		if (this.k % maxi(48, 92 - int(this.k / 60.0)) === 20) { this.vague(); }
		let i = 0;
		while (i < this.ob.length) {
			let o = this.ob[i]; o[1] += o[3]; o[2] += o[4]; o[4] += 0.62; o[5] += o[6];
			if ((o[2] > 1700.0 && o[4] > 0.0)) { ote(this.ob, i); }
			else { i += 1; }
		}
		for (const o of iter(this.bouts)) { o[1] += o[3]; o[2] += o[4]; o[4] += 0.8; o[5] += o[6]; }
		while ((this.lame.length > 0 && this.k - this.lame[0][2] > 9)) { this.lame.shift(); }
	}
	texte() { return str(this.score); }
	dessin_objet(d, g) {
		if (g === 0) { d.rect(- 92.0, - 62.0, 184.0, 124.0, "#fffaf0", 10.0, "#2b2140", 8.0); d.trait_([- 88.0, - 56.0, 0.0, 14.0, 88.0, - 56.0], "#2b2140", 7.0); d.rond(0.0, 16.0, 17.0, "#e23a4a", "#2b2140", 5.0); }
		else if (g === 1) { d.rect(- 88.0, - 78.0, 176.0, 156.0, "#d9a15f", 10.0, "#2b2140", 8.0); d.rect(- 20.0, - 74.0, 40.0, 148.0, "#f0cf9a"); d.rect(34.0, 22.0, 42.0, 34.0, "#fffaf0", 4.0, "#2b2140", 4.0); }
		else if (g === 2) { d.poly([- 84.0, 34.0, 92.0, - 14.0, - 72.0, - 56.0, - 44.0, - 8.0], "#bfe6fb", "#2b2140", 8.0); d.poly([- 44.0, - 8.0, 92.0, - 14.0, - 40.0, 58.0], "#7cc3f0", "#2b2140", 7.0); }
		else { d.rect(- 70.0, - 100.0, 84.0, 40.0, "#c22a3c", 12.0, "#2b2140", 8.0); d.rect(- 92.0, - 80.0, 184.0, 166.0, "#e23a4a", 14.0, "#2b2140", 9.0); d.image("obj_boss", 0.0, 2.0, 128.0, 128.0); }
	}
	dessiner(d) {
		d.fond("#c98d55", "#a4683f"); for (let i = 0; i < 8; i++) { d.rect(- 400.0, i * 190.0 - 40.0, 1800.0, 8.0, "#00000018"); }
		for (const o of iter(this.bouts)) { let e = maxf(0.0, 1.0 - (this.k - o[8]) / 60.0); d.tourner(o[1], o[2], o[5], 0.55 * (0.5 + e * 0.5), 1.0 * (0.5 + e * 0.5)); this.dessin_objet(d, o[0]); d.fin(); }
		for (const o of iter(this.ob)) { d.tourner(o[1], o[2], o[5]); this.dessin_objet(d, o[0]); d.fin(); }
		if (this.lame.length > 1) {
			let l = []; for (const q of iter(this.lame)) { l.push(q[0]); l.push(q[1]); }
			d.trait_(l, "#ffffff", 26.0); d.trait_(l, "#8fe3ff", 11.0);
		}
		if (this.k - this.bonus_k < 50) { d.texte(str(this.bonus) + " D'UN COUP !", 500.0, 420.0 - (this.k - this.bonus_k), 120.0, "#ffe15a", "#2b2140"); }
		if (this.bloque > 0) { d.fond("#e23a4aaa", "#8a1424cc"); d.image("obj_boss_crie", 500.0, 640.0, 560.0, 560.0); d.texte("MON DOSSIER !", 500.0, 1010.0, 130.0, "#ffffff", "#2b2140"); d.texte("- 3", 500.0, 1140.0, 110.0, "#ffe15a", "#2b2140"); }
		d.texte(str(this.score), 500.0, 110.0, 150.0, "#ffffff", "#2b2140"); if ((this.k < 200 && this.bloque === 0)) { d.texte("Tranche, mais pas les dossiers rouges !", 500.0, 640.0, 50.0, "#ffffff", "#2b2140"); }
	}
}
