// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m29_2.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const NIV = [[[[0, 2, 1, 3], [3, 1, 3, 1], [0, 2, 1, 0], [0, 2, 2, 3], [], []], [[3, 1, 1, 3], [3, 2, 3, 1], [0, 0, 1, 2], [2, 0, 2, 0], [], []], [[2, 3, 1, 2], [2, 1, 0, 1], [0, 0, 3, 2], [1, 0, 3, 3], [], []], [[2, 1, 3, 2], [1, 3, 3, 0], [0, 2, 0, 0], [2, 3, 1, 1], [], []], [[0, 0, 0, 3], [2, 2, 1, 1], [2, 1, 2, 3], [0, 3, 3, 1], [], []]], [[[5, 5, 5, 3], [5, 2, 0, 0], [2, 4, 2, 4], [2, 1, 4, 0], [1, 3, 0, 3], [1, 3, 4, 1], [], []], [[4, 0, 2, 3], [2, 4, 0, 0], [2, 3, 1, 4], [3, 2, 3, 1], [5, 4, 5, 5], [5, 0, 1, 1], [], []], [[3, 0, 0, 5], [5, 1, 1, 4], [1, 4, 1, 3], [5, 4, 2, 0], [4, 2, 3, 3], [2, 5, 0, 2], [], []], [[1, 3, 5, 5], [4, 1, 1, 2], [3, 2, 0, 4], [3, 3, 1, 0], [4, 5, 0, 2], [2, 5, 0, 4], [], []], [[5, 2, 4, 5], [4, 2, 0, 1], [2, 4, 3, 1], [3, 4, 3, 1], [0, 5, 0, 2], [1, 5, 0, 3], [], []]]];
const TEINTES = ["#e23a4a", "#2c86d8", "#f6c448", "#2f9e5b", "#9a5fd0", "#ff8c2e"];
export default class extends Sim {
	constructor() {
		super();
		this.choix = [];
		this.niv = 0;
		this.e = [];
		this.avant = [];
		this.sel = - 1;
		this.base = 0;
		this.fait = 0;
		this.an = 99;
		this.der = [];
		this.taps = 0;
	}
	debut() { this.choix = [this.hasard(5), this.hasard(5)]; this.servir(); }
	servir() {
		this.e = []; for (const x of iter(NIV[this.niv][this.choix[this.niv]])) { this.e.push(this.copie(x)); }
		this.avant = []; this.sel = - 1; this.fait = 0;
	}
	copie(l) {
		let r = []; for (const x of iter(l)) { r.push(x); }
		return r;
	}
	complet(x) { return (x.length === 4 && x[0] === x[1] && x[1] === x[2] && x[2] === x[3]); }
	colonnes() { return (this.niv === 0 ? 3 : 4); }
	gx(i) { return 500.0 + (i % this.colonnes() - (this.colonnes() - 1) / 2.0) * ((this.niv === 0 ? 270.0 : 225.0)); }
	gy(i) { return 690.0 + floorf(i / float(this.colonnes())) * 490.0; }
	verse(a, b) {
		if ((this.e[a].length === 0 || this.e[b].length > 3)) { return false; }
		let c = this.e[a][this.e[a].length - 1]; if ((this.e[b].length > 0 && this.e[b][this.e[b].length - 1] !== c)) { return false; }
		let q = []; for (const x of iter(this.e)) { q.push(this.copie(x)); }
		this.avant.push(q); if (this.avant.length > 60) { ote(this.avant, 0); }
		let n = 0;
		while ((this.e[a].length > 0 && this.e[b].length < 4 && this.e[a][this.e[a].length - 1] === c)) { this.e[a].pop(); this.e[b].push(c); n += 1; }
		this.der = [a, b, c, n]; this.an = 0; this.dit(10); return true;
	}
	compter() {
		let n = 0; for (const x of iter(this.e)) { if (this.complet(x)) { n += 1; } }
		if (n > this.fait) { this.dit(2); this.dit(12); if (n % 2 === 0) { this.exploit += 1; } }
		this.fait = n; this.score = maxi(this.score, this.base + n);
	}
	agir(a, u, v) {
		if ((a !== 1 || this.fait >= ((this.niv === 0 ? 4 : 6)))) { return; }
		this.taps += 1;
		if ((v > 1250 && u > 300 && u < 700 && this.avant.length > 0)) { this.e = this.avant.pop(); this.sel = - 1; this.an = 99; this.dit(11); this.compter(); }
		if (v > 1250) { return; }
		for (const i of iter(this.e.length)) {
			if ((absf(u - this.gx(i)) > ((this.niv === 0 ? 130.0 : 110.0)) || v > this.gy(i) + 40.0 || v < this.gy(i) - 440.0)) { continue; }
			if (this.sel === i) { this.sel = - 1; this.dit(1); }
			else if (this.sel < 0) {
				if ((this.e[i].length > 0 && !(this.complet(this.e[i])))) { this.sel = i; this.dit(1); }
			}
			else if (this.verse(this.sel, i)) { this.sel = - 1; this.compter(); }
			else { this.sel = ((this.e[i].length > 0 && !(this.complet(this.e[i]))) ? i : - 1); this.dit(4); }
			return;
		}
	}
	pas() {
		this.an += 1;
		if ((this.an > 40 && this.fait >= ((this.niv === 0 ? 4 : 6)))) {
			this.base += this.fait; this.niv += 1;
			if (this.niv >= 2) { this.niv = 1; this.dit(5); this.finir(true); }
			else { this.servir(); this.an = 99; this.dit(13); }
		}
	}
	texte() { return str(this.score) + " / 10"; }
	dessin_verre(d, i, x, y, a, moins, plus) {
		let l = 74.0; d.tourner(x, y, a); d.rect(- l - 6.0, - 374.0, l * 2.0 + 12.0, 384.0, "#ffffff2a", 34.0); let n = this.e[i].length - moins;
		for (const q of iter(n + ((plus > 0.0 ? 1 : 0)))) {
			let h = 84.0; let c = (q < n ? this.e[i][q] : this.der[2]); if (q >= n) { h = 84.0 * plus; }
			d.rect(- l, - 84.0 * q - h, l * 2.0, h + ((q > 0 ? 2.0 : 0.0)), TEINTES[c], (q === 0 ? 26.0 : 0.0)); if (h > 60.0) { d.signe(c, 0.0, - 84.0 * q - 42.0, 20.0, "#ffffffcc"); }
		}
		d.rect(- l - 6.0, - 374.0, l * 2.0 + 12.0, 384.0, "#ffffff00", 34.0, "#ffffff", 10.0); d.rect(- l - 16.0, - 386.0, l * 2.0 + 32.0, 24.0, "#ffffff", 12.0, "#2b2140", 6.0); d.rect(- l + 12.0, - 330.0, 14.0, 250.0, "#ffffff66", 7.0);
		if ((this.complet(this.e[i]) && moins === 0)) { d.rond(0.0, - 420.0, 34.0, "#3fbf6a", "#2b2140", 7.0); d.trait_([- 15.0, - 420.0, - 4.0, - 408.0, 17.0, - 434.0], "#ffffff", 9.0); }
		d.fin();
	}
	dessiner(d) {
		d.fond("#2a6f86", "#1c4a68"); d.texte("PLATEAU " + str(this.niv + 1) + " / 2", 500.0, 70.0, 78.0, "#ffffff", "#2b2140"); d.texte("Une seule couleur par verre", 500.0, 150.0, 48.0, "#ffe15a", "#2b2140");
		for (let r = 0; r < 2; r++) { d.rect(30.0, 702.0 + r * 490.0, 940.0, 26.0, "#c98d55", 13.0, "#2b2140", 7.0); }
		let ve = this.an < 22;
		for (const i of iter(this.e.length)) { if (!(((ve && i === this.der[0])))) { this.dessin_verre(d, i, this.gx(i), this.gy(i) - ((i === this.sel ? 46.0 : 0.0)), 0.0, ((ve && i === this.der[1]) ? this.der[3] : 0), 0.0); } }
		if (ve) {
			let s = (this.gx(this.der[1]) < 500.0 ? 1.0 : - 1.0); let x = this.gx(this.der[1]) + s * 250.0; let y = this.gy(this.der[1]) - 330.0; d.rect(this.gx(this.der[1]) - 9.0, y - 40.0, 18.0, 370.0 - 84.0 * (this.e[this.der[1]].length - this.der[3]), TEINTES[this.der[2]], 9.0); this.dessin_verre(d, this.der[0], x, y, - s * 62.0, 0, minf(1.0, this.der[3] * (1.0 - this.an / 22.0)));
		}
		if (this.avant.length > 0) { d.rect(310.0, 1262.0, 380.0, 104.0, "#fffaf0", 40.0, "#2b2140", 8.0); d.texte("Annuler", 500.0, 1314.0, 56.0, "#2b2140"); }
		else if (this.taps === 0) { d.texte("Touche un verre, puis un autre", 500.0, 1314.0, 58.0, "#ffffff", "#2b2140"); }
	}
}
