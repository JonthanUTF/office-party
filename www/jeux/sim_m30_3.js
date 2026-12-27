// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m30_3.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const VUE = 180;
const HX = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "a", "b", "c", "d", "e", "f"];
export default class extends Sim {
	constructor() {
		super();
		this.vt = 0;
		this.vc = 0;
		this.te = 0;
		this.cl = 50;
		this.tient = 0;
		this.touche = 0;
	}
	debut() { this.vt = this.hasard(360); this.vc = 30 + this.hasard(46); this.te = (this.vt + 90 + this.hasard(180)) % 360; this.cl = 25 + this.hasard(50); }
	canal(t, d) { let x = t + d; x -= 360.0 * floorf(x / 360.0); return clampf(absf(x - 180.0) / 60.0 - 1.0, 0.0, 1.0); }
	hexa(t, c) {
		let s = "#"; let q = c / 100.0;
		for (let i = 0; i < 3; i++) {
			let x = this.canal(float(t), [0.0, 240.0, 120.0][i]); x = 0.12 + x * 0.80;
			if (q < 0.5) { x = x * (0.16 + q * 1.68); }
			else { x = x + (1.0 - x) * (q - 0.5) * 1.75; }
			let n = clampi(roundi(x * 255.0), 0, 255); s += HX[int(n / 16.0)] + HX[n % 16];
		}
		return s;
	}
	agir(a, u, v) {
		if (this.k < VUE) { return; }
		if (a === 1) {
			this.tient = ((v > 800 && v < 960) ? 1 : ((v > 980 && v < 1140) ? 2 : 0)); if ((v >= 1180 && u > 250 && u < 750 && this.touche > 0)) { this.valider(); return; }
		}
		if (this.tient === 0) { return; }
		this.touche = 1; let q = clampf((u - 80) / 840.0, 0.0, 1.0);
		if (this.tient === 1) { this.te = mini(359, roundi(q * 359.0)); }
		else { this.cl = roundi(q * 100.0); }
		if (a === 3) { this.tient = 0; this.dit(1); }
	}
	valider() {
		let d = absi(this.te - this.vt); d = mini(d, 360 - d); this.score = clampi(roundi(100.0 - d * 0.75 - absi(this.cl - this.vc) * 1.0), 0, 100); if (this.touche === 0) { this.score = 0; }
		this.dit((this.score >= 92 ? 3 : (this.score >= 65 ? 2 : 4))); this.finir(true);
	}
	pas() {
		if (this.k === VUE) { this.dit(1); this.dit(10); }
		if (this.k >= VUE + 60 * 13) { this.valider(); }
	}
	texte() { return str(this.score) + " %"; }
	dessiner(d) {
		d.fond("#f6efe2", "#e6d9c2");
		if (this.k < VUE) {
			d.texte("RETIENS CETTE COULEUR", 500.0, 130.0, 80.0, "#ffffff", "#2b2140"); d.rect(110.0, 240.0, 780.0, 860.0, this.hexa(this.vt, this.vc), 60.0, "#2b2140", 14.0); d.texte(str(3 - int(this.k / 60.0)), 500.0, 1240.0, 170.0, "#e23a4a", "#ffffff"); return;
		}
		d.texte((!(this.fini) ? "REFAIS-LA DE MÉMOIRE" : "RÉSULTAT"), 500.0, 110.0, 80.0, "#ffffff", "#2b2140");
		if (this.fini) { d.rect(110.0, 200.0, 390.0, 520.0, this.hexa(this.vt, this.vc), 0.0, "#2b2140", 14.0); d.rect(500.0, 200.0, 390.0, 520.0, this.hexa(this.te, this.cl), 0.0, "#2b2140", 14.0); d.texte("La vraie", 305.0, 660.0, 54.0, "#ffffff", "#2b2140"); d.texte("La tienne", 695.0, 660.0, 54.0, "#ffffff", "#2b2140"); }
		else { d.rect(110.0, 200.0, 780.0, 520.0, this.hexa(this.te, this.cl), 60.0, "#2b2140", 14.0); }
		d.rect(66.0, 816.0, 868.0, 128.0, "#2b2140", 40.0); d.rect(66.0, 996.0, 868.0, 128.0, "#2b2140", 40.0);
		for (let i = 0; i < 42; i++) { d.rect(80.0 + i * 20.0, 830.0, 21.0, 100.0, this.hexa(roundi(i * 359.0 / 41.0), 50)); d.rect(80.0 + i * 20.0, 1010.0, 21.0, 100.0, this.hexa(this.te, roundi(i * 100.0 / 41.0))); }
		d.rect(80.0 + this.te * 840.0 / 359.0 - 22.0, 800.0, 44.0, 160.0, "#ffffff", 18.0, "#2b2140", 9.0); d.rect(80.0 + this.cl * 8.4 - 22.0, 980.0, 44.0, 160.0, "#ffffff", 18.0, "#2b2140", 9.0);
		if (this.fini) { d.texte(str(this.score) + " %", 500.0, 1270.0, 150.0, "#ffe15a", "#2b2140"); }
		else if (this.touche === 0) { d.texte("Glisse les deux réglettes", 500.0, 1260.0, 64.0, "#2b2140"); }
		else { d.rect(250.0, 1190.0, 500.0, 140.0, "#3fbf6a", 50.0, "#2b2140", 11.0); d.texte("C'est ça !", 500.0, 1260.0, 80.0, "#ffffff", "#2b2140"); }
		if (!(this.fini)) { let r = maxi(0, 13 - int((this.k - VUE) / 60.0)); if (r < 6) { d.texte(str(r), 820.0, 640.0, 110.0, "#ffffff", "#2b2140"); } }
	}
}
