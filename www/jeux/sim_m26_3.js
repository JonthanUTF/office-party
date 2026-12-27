// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m26_3.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const CIBLES = [5, 8, 12];
export default class extends Sim {
	constructor() {
		super();
		this.stop = - 1;
		this.ecart = 0;
	}
	cible() { return CIBLES[this.manche % 3] * 60; }
	agir(a, u, v) {
		if ((a !== 1 || this.stop >= 0 || this.k < 60)) { return; }
		this.stop = this.k; this.dit(1);
	}
	pas() {
		if ((this.stop < 0 && this.k >= this.cible() + 240)) { this.stop = this.k; }
		if ((this.stop >= 0 && this.k >= this.stop + 24)) {
			this.ecart = roundi((this.stop - this.cible()) * 100 / 60.0); this.score = maxi(0, 1000 - roundi(absi(this.stop - this.cible()) * 5.0)); this.dit((absi(this.ecart) < 12 ? 3 : (absi(this.ecart) < 60 ? 2 : 4))); this.finir(true);
		}
	}
	texte() { return ((this.ecart > 0 ? "+" : "")) + str(this.ecart / 100.0) + " s"; }
	dessiner(d) {
		d.fond("#24365e", "#5f8fd0"); let cache = (this.k > 120 && !(this.fini));
		d.texte("ARRÊTE-LE À", 500.0, 110.0, 74.0, "#ffffff", "#2b2140"); d.texte(str(CIBLES[this.manche % 3]) + " s", 500.0, 235.0, 150.0, "#ffe15a", "#2b2140");
		d.rect(440.0, 330.0, 120.0, 90.0, "#c9d3ea", 20.0, "#2b2140", 10.0); d.rond(500.0, 700.0, 300.0, "#f0b323", "#2b2140", 14.0); d.rond(500.0, 700.0, 250.0, "#fffaf0", "#2b2140", 8.0);
		for (let i = 0; i < 12; i++) { d.tourner(500.0, 700.0, i * 30.0); d.rect(- 6.0, - 236.0, 12.0, 34.0, "#2b2140", 4.0); d.fin(); }
		if (cache) {
			let o = sin(d.t * 2.4) * 10.0; d.poly([190.0, 420.0, 350.0, 380.0 + o, 500.0, 396.0, 660.0, 378.0 - o, 812.0, 424.0, 850.0, 900.0, 818.0, 1010.0 + o, 720.0, 960.0, 610.0, 1030.0 - o, 500.0, 972.0, 390.0, 1026.0 + o, 280.0, 962.0, 176.0, 1012.0 - o, 150.0, 890.0], "#ff7d6b", "#2b2140", 12.0);
			d.texte("CHUT...", 500.0, 640.0, 130.0, "#ffffff", "#2b2140"); d.texte("compte dans ta tête", 500.0, 760.0, 54.0, "#ffffff", "#2b2140");
		}
		else {
			let q = (this.stop >= 0 ? this.stop : this.k); d.tourner(500.0, 700.0, q * 6.0 / 1.0 / 12.0); d.rect(- 9.0, - 210.0, 18.0, 240.0, "#e23a4a", 9.0, "#2b2140", 6.0); d.fin(); d.rond(500.0, 700.0, 24.0, "#2b2140"); let s = floori(q / 6.0); d.texte(str(floori(s / 10.0)) + "," + str(s % 10), 500.0, 850.0, 100.0, "#2b2140");
		}
		let app = this.stop >= 0; d.rond(500.0, 1212.0 + ((app ? 12.0 : 0.0)), 150.0, "#2b2140"); d.rond(500.0, 1196.0 + ((app ? 18.0 : 0.0)), 140.0, (app ? "#b3121f" : "#e23a4a"), "#2b2140", 12.0); d.texte("STOP", 500.0, 1196.0 + ((app ? 18.0 : 0.0)), 100.0, "#ffffff", "#2b2140");
	}
}
