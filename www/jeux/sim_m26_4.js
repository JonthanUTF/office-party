// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m26_4.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const BORD = 300.0;
const SOL = 900.0;
export default class extends Sim {
	constructor() {
		super();
		this.etat = 0;
		this.te = 0;
		this.larg0 = 200.0;
		this.trou = 200.0;
		this.larg = 150.0;
		this.lon = 0.0;
		this.perso = 0.0;
		this.yp = 0.0;
		this.glisse = 0.0;
		this.bon = false;
		this.centre = false;
		this.teinte = 0;
		this.suite = 0;
	}
	debut() { this.tirer(); }
	tirer() {
		let d = mini(this.score, 24); this.trou = 90.0 + this.hasard(330); this.larg = maxf(54.0, 190.0 - d * 5.5) - this.hasard(20); if (this.trou + this.larg > 640.0) { this.trou = 640.0 - this.larg; }
		this.lon = 0.0; this.perso = 0.0; this.etat = 0; this.te = 0;
	}
	agir(a, u, v) {
		if ((a === 1 && this.etat === 0)) { this.etat = 1; this.te = 0; }
		else if ((a === 3 && this.etat === 1)) { this.etat = 2; this.te = 0; this.dit(1); }
	}
	pas() {
		this.te += 1;
		if (this.etat === 1) {
			this.lon += 10.0; if (this.lon > 760.0) { this.etat = 2; this.te = 0; }
		}
		else if ((this.etat === 2 && this.te >= 16)) {
			this.bon = (this.lon >= this.trou && this.lon <= this.trou + this.larg); this.centre = absf(this.lon - this.trou - this.larg / 2.0) <= 14.0; this.etat = 3; this.te = 0; this.dit(10);
			if (this.centre) { this.score += 1; this.suite += 1; this.dit(3); if (this.suite % 2 === 0) { this.exploit += 1; } }
			if ((this.bon && !(this.centre))) { this.suite = 0; }
		}
		else if (this.etat === 3) {
			let but = (this.bon ? this.trou + this.larg - 40.0 : this.lon + 10.0); this.perso = minf(this.perso + 17.0, but);
			if (this.perso >= but) {
				this.te = 0; if (this.bon) { this.score += 1; this.etat = 4; this.dit(1); }
				else { this.etat = 5; }
			}
		}
		else if (this.etat === 4) {
			this.glisse = minf(1.0, this.te / 16.0); if (this.te >= 16) { this.glisse = 0.0; this.larg0 = this.larg; this.teinte += 1; this.tirer(); }
		}
		else if (this.etat === 5) {
			if (this.te === 26) { this.dit(4); }
			if (this.te > 26) { this.yp += 6.0 + (this.te - 26) * 2.2; }
			if (this.te > 62) { this.finir(false); }
		}
	}
	dessin_tour(d, x, w, c) {
		let t = ["#ff9f6b", "#6fb7e8", "#f2c14e", "#9bd17d", "#d88ce0"][c % 5]; d.rect(x, SOL, w, 900.0, t, 0.0, "#2b2140", 9.0); d.rect(x - 8.0, SOL - 6.0, w + 16.0, 26.0, "#fffaf0", 6.0, "#2b2140", 8.0);
		for (let j = 0; j < 6; j++) { for (const i of iter(maxi(1, int(w / 70.0)))) { d.rect(x + (i + 0.5) * w / float(maxi(1, int(w / 70.0))) - 16.0, SOL + 60.0 + j * 90.0, 32.0, 46.0, ((i + j + c) % 3 > 0 ? "#ffffffaa" : "#ffe15a"), 5.0, "#2b214066", 5.0); } }
	}
	dessiner(d) {
		d.fond("#8fd4f2", "#fff0cf"); for (let i = 0; i < 7; i++) { d.rect(i * 190.0 - 170.0 - this.glisse * 20.0, 720.0 + (i * 137) % 150, 150.0, 900.0, "#b9dcee"); }
		for (let i = 0; i < 3; i++) { d.ovale(180.0 + i * 330.0, 260.0 + (i % 2) * 90.0, 100.0, 34.0, "#ffffffcc"); }
		let g = this.glisse * (this.trou + this.larg); d.tourner(- g, 0.0, 0.0); this.dessin_tour(d, BORD - this.larg0, this.larg0, this.teinte); this.dessin_tour(d, BORD + this.trou, this.larg, this.teinte + 1); d.rect(BORD + this.trou + this.larg / 2.0 - 14.0, SOL - 8.0, 28.0, 14.0, "#e23a4a", 4.0);
		let an = (this.etat <= 1 ? 0.0 : (this.etat === 2 ? minf(1.0, this.te / 16.0) * 90.0 : 90.0));
		if ((this.etat === 5 && this.te > 26 && !(this.bon))) { an = 90.0 + minf(90.0, (this.te - 26) * 8.0); }
		if (this.lon > 0.0) {
			d.tourner(BORD - 6.0, SOL - 6.0, an); d.rect(- 11.0, - this.lon, 22.0, this.lon, "#ffd24a", 3.0, "#2b2140", 6.0); for (const i of iter(int(this.lon / 26.0))) { d.rect(- 11.0, - this.lon + i * 26.0 + 12.0, (i % 2 === 0 ? 11.0 : 16.0), 4.0, "#2b2140"); }
			d.fin();
		}
		let px = BORD - 52.0 + this.perso; let saut = (this.etat === 3 ? absf(sin(this.perso * 0.05)) * 12.0 : 0.0); let py = SOL - 10.0 - saut + this.yp;
		if ((this.etat === 5 && this.te > 26)) { d.tourner(px, py - 50.0, (this.te - 26) * 9.0); }
		else { d.tourner(px, py - 50.0, 0.0); }
		d.rect(- 24.0, 14.0, 18.0, 36.0, "#2b2140", 6.0); d.rect(6.0, 14.0, 18.0, 36.0, "#2b2140", 6.0); d.rect(- 32.0, - 28.0, 64.0, 56.0, "#3a7bd5", 16.0, "#2b2140", 7.0); d.poly([- 8.0, - 26.0, 8.0, - 26.0, 5.0, 10.0, 0.0, 18.0, - 5.0, 10.0], "#e23a4a"); d.rond(0.0, - 62.0, 42.0, "#ffd2a8", "#2b2140", 7.0); d.rond(8.0, - 64.0, 6.0, "#2b2140"); d.rond(28.0, - 64.0, 6.0, "#2b2140"); d.rect(- 40.0, - 108.0, 78.0, 30.0, "#7a4a2b", 14.0, "#2b2140", 6.0);
		if ((this.etat === 5 && this.te <= 26)) { d.ovale(18.0, - 44.0, 8.0, 10.0, "#2b2140"); }
		d.fin(); d.fin();
		if ((this.centre && ((this.etat === 3 || this.etat === 4)))) { d.texte("PILE AU CENTRE !", 500.0, 470.0, 84.0, "#ffe15a", "#2b2140"); }
		if ((this.score === 0 && this.etat === 0)) { d.texte("Garde ton doigt appuyé", 500.0, 470.0, 62.0, "#ffffff", "#2b2140"); }
		d.texte(this.texte(), 500.0, 190.0, 190.0, "#ffffff", "#2b2140");
	}
}
