// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m30_4.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const VUE = 210;
export default class extends Sim {
	constructor() {
		super();
		this.val = 30.0;
		this.prise = 0.0;
		this.y0 = 0;
		this.tient = false;
		this.touche = 0;
		this.valide = false;
		this.essai = 0;
	}
	debut() { this.val = [20.0, 40.0, 80.0][this.manche % 3]; if (this.don.length === 0) { this.essai = 8 + this.hasard(30); } }
	agir(a, u, v) {
		if (this.k < VUE) { return; }
		if (a === 1) {
			if ((v > 1180 && u > 250 && u < 750 && this.touche > 0)) { this.valide = true; this.dit(2); this.score = this.nombre(); this.finir(true); }
			if (v > 1180) { return; }
			if (u > 760) { this.val = minf(199.0, this.val + 1.0); this.touche = 1; this.dit(1); return; }
			if (u < 240) { this.val = maxf(1.0, this.val - 1.0); this.touche = 1; this.dit(1); return; }
			this.tient = true; this.y0 = v; this.prise = this.val; return;
		}
		if (!(this.tient)) { return; }
		let av = this.nombre(); this.val = clampf(this.prise + (this.y0 - v) / 11.0, 1.0, 199.0); this.touche = 1; if (this.nombre() !== av) { this.dit(1); }
		if (a === 3) { this.tient = false; this.val = float(this.nombre()); }
	}
	nombre() { return roundi(this.val); }
	pas() {
		if (this.k === VUE) { this.dit(10); }
		if (this.k >= VUE + 600) { this.score = this.nombre(); this.finir(true); }
	}
	texte() { return (this.don.length > 0 ? str(this.nombre()) : str(this.nombre()) + " (il y en avait " + str(this.essai) + ")"); }
	dessiner(d) {
		d.fond("#7a5fd0", "#4a3690");
		if (this.k < VUE) {
			if (this.don.length > 0) { d.texte("LÈVE LA TÊTE !", 500.0, 420.0, 120.0, "#ffe15a", "#2b2140"); d.texte("Regarde la télé", 500.0, 560.0, 74.0, "#ffffff", "#2b2140"); d.rond(360.0, 840.0, 110.0, "#ffffff", "#2b2140", 14.0); d.rond(640.0, 840.0, 110.0, "#ffffff", "#2b2140", 14.0); d.rond(360.0, 790.0, 48.0, "#2b2140"); d.rond(640.0, 790.0, 48.0, "#2b2140"); }
			else {
				d.texte("COMBIEN SONT-ILS ?", 500.0, 130.0, 90.0, "#ffe15a", "#2b2140"); for (const i of iter(this.essai)) { d.image("fus_3", - 900.0 + this.k * 11.0 + (i * 173) % 900, 330.0 + (i * 89) % 800 + absf(sin(d.t * 14.0 + i)) * - 26.0, 110.0, 110.0); }
			}
			return;
		}
		d.texte("TON NOMBRE", 500.0, 130.0, 92.0, "#ffffff", "#2b2140"); d.rect(240.0, 260.0, 520.0, 800.0, "#fffaf0", 60.0, "#2b2140", 14.0);
		for (let i = - 3, _fi = 4; i < _fi; i += 1) {
			let n = floori(this.val) + i; let y = 660.0 - (n - this.val) * 165.0; if ((n < 1 || n > 199 || y < 320.0 || y > 1000.0)) { continue; }
			let e = 1.0 - absf(y - 660.0) / 520.0; d.texte(str(n), 500.0, y, 60.0 + 130.0 * e * e, (absf(y - 660.0) < 83.0 ? "#2b2140" : "#2b214077"));
		}
		d.rect(262.0, 570.0, 476.0, 180.0, "#ffe15a33", 30.0, "#e23a4a", 10.0);
		d.rond(120.0, 660.0, 88.0, "#ffffff", "#2b2140", 12.0); d.texte("-", 120.0, 650.0, 150.0, "#2b2140"); d.rond(880.0, 660.0, 88.0, "#ffffff", "#2b2140", 12.0); d.texte("+", 880.0, 655.0, 130.0, "#2b2140");
		if (this.fini) { d.texte("C'est noté !", 500.0, 1260.0, 90.0, "#ffe15a", "#2b2140"); }
		else if (this.touche === 0) { d.texte("Fais tourner la molette", 500.0, 1260.0, 64.0, "#ffffff", "#2b2140"); }
		else { d.rect(250.0, 1190.0, 500.0, 140.0, "#3fbf6a", 50.0, "#2b2140", 11.0); d.texte("Je valide", 500.0, 1260.0, 80.0, "#ffffff", "#2b2140"); }
		if (!(this.fini)) { let r = maxi(0, 10 - int((this.k - VUE) / 60.0)); if (r < 6) { d.texte(str(r), 880.0, 330.0, 110.0, "#ff8f8f", "#2b2140"); } }
	}
}
