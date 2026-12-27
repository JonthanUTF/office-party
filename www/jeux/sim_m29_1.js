// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m29_1.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const NIV = [[[[1, 2, 2, 1], [2, 5, 2, 1], [0, 1, 3, 0], [3, 0, 3, 1], [4, 5, 2, 1], [1, 4, 3, 1], [3, 1, 2, 0], [4, 4, 2, 1], [2, 3, 2, 1], [0, 5, 2, 1], [4, 2, 2, 0]], [[0, 2, 2, 1], [4, 1, 3, 0], [5, 1, 2, 0], [0, 3, 2, 0], [1, 0, 2, 0], [3, 0, 2, 0], [1, 3, 3, 0], [4, 4, 2, 1]], [[1, 2, 2, 1], [3, 0, 2, 1], [0, 3, 2, 1], [3, 4, 2, 0], [2, 0, 2, 0], [5, 1, 3, 0], [3, 3, 2, 1], [0, 5, 2, 1], [4, 1, 2, 0]], [[0, 2, 2, 1], [1, 5, 2, 1], [2, 1, 2, 0], [3, 3, 2, 1], [0, 3, 3, 0], [1, 3, 2, 0], [4, 1, 2, 0], [3, 0, 2, 1], [2, 3, 2, 0], [3, 4, 3, 1]]], [[[0, 2, 2, 1], [3, 3, 3, 0], [4, 2, 2, 0], [1, 0, 2, 1], [4, 4, 2, 0], [2, 3, 2, 0], [4, 1, 2, 1], [2, 1, 2, 0]], [[1, 2, 2, 1], [5, 3, 2, 0], [2, 3, 2, 0], [5, 1, 2, 0], [4, 0, 2, 0], [3, 1, 2, 0], [1, 0, 2, 0], [0, 4, 2, 1], [4, 2, 2, 0], [3, 5, 2, 1], [3, 4, 2, 1]], [[1, 2, 2, 1], [3, 5, 2, 1], [0, 1, 2, 1], [3, 1, 2, 0], [2, 0, 2, 1], [0, 4, 2, 0], [1, 3, 2, 0], [5, 1, 3, 0], [2, 4, 2, 1], [2, 3, 2, 1], [4, 4, 2, 1], [4, 0, 2, 0]], [[1, 2, 2, 1], [0, 1, 2, 0], [3, 4, 2, 0], [0, 3, 3, 0], [4, 2, 2, 0], [1, 1, 2, 1], [4, 1, 2, 1], [3, 2, 2, 0], [5, 2, 3, 0], [4, 5, 2, 1], [2, 0, 2, 1], [1, 3, 2, 1]]], [[[0, 2, 2, 1], [3, 3, 2, 0], [2, 0, 2, 1], [5, 3, 2, 0], [2, 1, 3, 0], [5, 0, 2, 0], [1, 0, 2, 0], [1, 5, 2, 1], [0, 3, 3, 0], [4, 2, 2, 0], [0, 0, 2, 0], [1, 4, 2, 1]], [[0, 2, 2, 1], [4, 2, 3, 0], [3, 4, 2, 0], [5, 1, 2, 0], [2, 1, 3, 0], [0, 4, 2, 0], [1, 0, 2, 1], [1, 4, 2, 1]], [[1, 2, 2, 1], [0, 2, 2, 0], [0, 5, 2, 1], [2, 4, 2, 0], [5, 0, 2, 0], [2, 0, 2, 0], [0, 1, 2, 1], [3, 1, 2, 1], [3, 2, 2, 0], [5, 2, 2, 0], [3, 4, 2, 1]], [[0, 2, 2, 1], [4, 2, 2, 0], [3, 1, 3, 0], [0, 4, 2, 0], [2, 4, 2, 1], [0, 0, 2, 0], [4, 0, 2, 1], [2, 0, 2, 1], [2, 5, 3, 1], [5, 2, 2, 0], [2, 1, 2, 0]]]];
const C = 140.0;
const X0 = 60.0;
const Y0 = 300.0;
const TEINTES = ["#2b2140", "#e23a4a", "#2c86d8", "#2f9e5b", "#ff8c2e", "#9a5fd0", "#19a7a0", "#f6c448", "#e0609a", "#8a5a3c", "#5bbf3a", "#6f86d8"];
export default class extends Sim {
	constructor() {
		super();
		this.choix = [];
		this.niv = 0;
		this.v = [];
		this.po = [];
		this.sel = - 1;
		this.prise = 0.0;
		this.lo = 0.0;
		this.hi = 0.0;
		this.sortie = 0;
		this.coups = 0;
		this.gestes_ = 0;
	}
	debut() { this.choix = [this.hasard(4), this.hasard(4), this.hasard(4)]; this.garer(); }
	garer() {
		this.v = NIV[this.niv][this.choix[this.niv]]; this.po = []; this.sel = - 1; this.sortie = 0; this.coups = 0;
		for (const c of iter(this.v)) { this.po.push(float((c[3] === 1 ? c[0] : c[1]))); }
	}
	occupe(x, y, sauf) {
		for (const i of iter(this.v.length)) {
			if (i === sauf) { continue; }
			let c = this.v[i]; let p = roundi(this.po[i]);
			if (c[3] === 1) {
				if ((y === c[1] && x >= p && x < p + c[2])) { return true; }
			}
			else if ((x === c[0] && y >= p && y < p + c[2])) { return true; }
		}
		return false;
	}
	agir(a, u, w) {
		if (this.sortie > 0) { return; }
		if (a === 1) {
			this.gestes_ += 1; if ((w > 1210 && u > 290 && u < 710 && this.coups > 0)) { this.garer(); this.dit(4); return; }
			let cx = floori((u - X0) / float(C)); let cy = floori((w - Y0) / float(C));
			for (const i of iter(this.v.length)) {
				let c = this.v[i]; let p = roundi(this.po[i]);
				if ((c[3] === 1 ? ((cy === c[1] && cx >= p && cx < p + c[2])) : ((cx === c[0] && cy >= p && cy < p + c[2])))) {
					this.sel = i; this.prise = ((c[3] === 1 ? u - X0 : w - Y0)) / float(C) - this.po[i]; let q = p; while ((q > 0 && !(((c[3] === 1 ? this.occupe(q - 1, c[1], i) : this.occupe(c[0], q - 1, i)))))) { q -= 1; }
					this.lo = float(q); q = p; while ((q + c[2] < 6 && !(((c[3] === 1 ? this.occupe(q + c[2], c[1], i) : this.occupe(c[0], q + c[2], i)))))) { q += 1; }
					this.hi = float(q); if ((i === 0 && q === 4)) { this.hi = 6.5; }
					this.dit(1); return;
				}
			}
			return;
		}
		if (this.sel < 0) { return; }
		let c = this.v[this.sel]; this.po[this.sel] = clampf(((c[3] === 1 ? u - X0 : w - Y0)) / float(C) - this.prise, this.lo, this.hi);
		if ((this.sel === 0 && this.po[0] > 4.5)) { this.partir(); return; }
		if (a === 3) { this.po[this.sel] = float(roundi(this.po[this.sel])); this.sel = - 1; this.coups += 1; this.dit(10); if (roundi(this.po[0]) >= 4) { this.partir(); } }
	}
	partir() { this.sortie = 1; this.sel = - 1; this.score += 1; this.exploit += 1; this.dit(2); this.dit(12); }
	pas() {
		if (this.sortie === 0) { return; }
		this.sortie += 1; this.po[0] += 0.05 + this.sortie * 0.012;
		if (this.sortie > 44) {
			this.niv += 1;
			if (this.niv >= 3) { this.niv = 2; this.dit(5); this.finir(true); }
			else { this.garer(); this.dit(11); }
		}
	}
	texte() { return str(this.score) + " / 3"; }
	dessin_auto(d, i) {
		let c = this.v[i]; let l = c[2] * C; let x = X0 + ((c[3] === 1 ? this.po[i] : float(c[0]))) * C; let y = Y0 + ((c[3] === 1 ? float(c[1]) : this.po[i])) * C; let mx = x + ((c[3] === 1 ? l / 2.0 : C / 2.0)); let my = y + ((c[3] === 1 ? C / 2.0 : l / 2.0));
		d.tourner(mx, my, (c[3] === 1 ? 0.0 : 90.0)); let t = TEINTES[i % 12]; let w = l - 18.0; if (i === this.sel) { d.rect(- w / 2.0 - 7.0, - C / 2.0 + 5.0, w + 14.0, C - 10.0, "#ffffff", 40.0); }
		d.rect(- w / 2.0 + 4.0, - C / 2.0 + 22.0, w, C - 32.0, "#2b214055", 32.0);
		for (const q of iter([- 1, 1])) { for (const s of iter([- 1, 1])) { d.rect(q * w * 0.30 - 22.0, s * (C / 2.0 - 16.0) - 9.0, 44.0, 18.0, "#1a1428", 6.0); } }
		d.rect(- w / 2.0, - C / 2.0 + 14.0, w, C - 28.0, t, 32.0, "#1a1428", 8.0); d.rect(- w * 0.30, - C / 2.0 + 28.0, w * 0.62, C - 56.0, "#bfe6fb", 18.0, "#1a1428", 6.0); d.rect(- w * 0.17, - C / 2.0 + 26.0, w * 0.32, C - 52.0, (i > 0 ? t : "#4a3a68"), 10.0);
		for (const s of iter([- 1, 1])) { d.rect(w / 2.0 - 15.0, s * 32.0 - 9.0, 11.0, 18.0, "#ffe98a", 4.0); d.rect(- w / 2.0 + 4.0, s * 32.0 - 9.0, 9.0, 18.0, "#ff5a5a", 4.0); }
		if (i === 0) { d.image("obj_boss", - 6.0, 0.0, 82.0, 82.0); }
		d.fin();
	}
	dessiner(d) {
		d.fond("#4a5170", "#343a56"); d.texte("PARKING " + str(mini(this.niv + 1, 3)) + " / 3", 500.0, 110.0, 92.0, "#ffffff", "#2b2140"); d.texte("Fais sortir le Boss à droite", 500.0, 205.0, 50.0, "#ffe15a", "#2b2140");
		d.rect(X0 - 22.0, Y0 - 22.0, C * 6.0 + 44.0, C * 6.0 + 44.0, "#ffd24a", 26.0, "#2b2140", 10.0); d.rect(X0, Y0, C * 6.0, C * 6.0, "#6a728f", 8.0); d.rect(X0 + C * 6.0 - 4.0, Y0 + C * 2.0 + 4.0, 200.0, C - 8.0, "#6a728f");
		for (let i = 0; i < 7; i++) { for (let j = 0; j < 7; j++) { d.rond(X0 + i * C, Y0 + j * C, 7.0, "#8b93b0"); } }
		for (let i = 0; i < 3; i++) { d.poly([X0 + C * 6.0 - 40.0 + i * 34.0, Y0 + C * 2.0 + 44.0, X0 + C * 6.0 - 16.0 + i * 34.0, Y0 + C * 2.5, X0 + C * 6.0 - 40.0 + i * 34.0, Y0 + C * 3.0 - 44.0], (int(d.t * 5.0) % 3 === i ? "#ffffff" : "#ffffff66")); }
		for (const i of iter(this.v.length)) { this.dessin_auto(d, i); }
		if (this.sortie > 0) { d.texte("TUT TUT !", 500.0, 720.0, 150.0, "#ffe15a", "#2b2140"); }
		else if (this.coups > 0) { d.rect(290.0, 1225.0, 420.0, 100.0, "#fffaf0", 40.0, "#2b2140", 8.0); d.texte("Recommencer", 500.0, 1275.0, 54.0, "#2b2140"); }
		else if (this.gestes_ === 0) { d.texte("Glisse les voitures", 500.0, 1275.0, 60.0, "#ffffff", "#2b2140"); }
	}
}
