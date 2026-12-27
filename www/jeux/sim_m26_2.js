// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m26_2.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const CY = 520.0;
const RG = 235.0;
const NB = [5, 6, 6, 7, 8];
const DEJA = [0, 2, 3, 3, 4];
export default class extends Sim {
	constructor() {
		super();
		this.niv = 0;
		this.ang = 0.0;
		this.vit = 2.0;
		this.bougies = [];
		this.pose = 0;
		this.vol = - 1.0;
		this.fait = 0;
		this.attente = 0;
		this.tour = 0;
		this.sens = 1.0;
	}
	debut() { this.gateau(); }
	gateau() {
		this.bougies.length = 0; this.pose = 0; this.vol = - 1.0; this.tour = 0; this.sens = ((this.graine + this.niv) % 2 === 0 ? 1.0 : - 1.0);
		let a0 = (this.graine * 7 + this.niv * 131) % 360; for (const i of iter(DEJA[this.niv])) { this.bougies.push([(a0 + i * 360 / float(DEJA[this.niv])), 1]); }
		this.score = this.fait;
	}
	agir(a, u, v) { if ((a === 1 && this.vol < 0.0 && this.attente === 0)) { this.vol = 1180.0; this.dit(1); } }
	pas() {
		this.tour += 1;
		let s = 1.7 + this.niv * 0.22;
		if (this.niv === 1) { s = 1.0 + 1.5 * (1.0 + this.sinus(this.tour * 1.6)); }
		else if (this.niv === 2) { s = (this.tour % 300 < 190 ? 2.4 : - 2.0); }
		else if (this.niv === 3) { s = 3.4 * this.sinus(this.tour * 1.1) + 1.2; }
		else if (this.niv === 4) { s = (this.tour % 260 < 150 ? 3.1 : (this.tour % 260 < 190 ? 0.5 : - 3.3)); }
		if (this.attente >= 0) { this.ang += s * this.sens; }
		if (this.attente > 0) {
			this.attente -= 1; if (this.attente === 0) { this.niv += 1; this.gateau(); }
			return;
		}
		if (this.attente < 0) {
			this.attente += 1; if (this.attente === 0) { this.gateau(); }
			return;
		}
		if (this.vol >= 0.0) {
			this.vol -= 62.0;
			if (this.vol <= CY + RG + 40.0) {
				let b = 90.0 - this.ang; this.vol = - 1.0;
				for (const q of iter(this.bougies)) {
					let e = b - q[0]; e -= 360.0 * floorf(e / 360.0 + 0.5); if (absf(e) < 11.0) { this.attente = - 44; this.dit(4); this.dit(11); return; }
				}
				this.bougies.push([b, 0]); this.pose += 1; this.score = this.fait + this.pose; this.dit(10);
				if (this.pose >= NB[this.niv]) {
					this.fait += this.pose; this.exploit += 1; this.score = this.fait; if (this.niv === 4) { this.dit(5); this.finir(true); }
					else { this.attente = 40; this.dit(2); }
				}
			}
		}
	}
	texte() { return str(this.niv + 1) + " / 5"; }
	dessin_bougie(d, y, c) { d.rect(- 15.0, y, 30.0, 118.0, c, 10.0, "#2b2140", 7.0); d.rect(- 15.0, y + 34.0, 30.0, 14.0, "#ffffffaa"); d.rect(- 15.0, y + 70.0, 30.0, 14.0, "#ffffffaa"); d.ovale(0.0, y + 146.0, 17.0, 27.0, "#ff8c2e"); d.ovale(0.0, y + 140.0, 9.0, 16.0, "#ffe15a"); }
	dessiner(d) {
		d.fond("#5b3f8c", "#ff9ec4"); for (let i = 0; i < 14; i++) { d.rond((i * 271) % 1000, (i * 397 + 60) % 1400, 9.0 + i % 3 * 6.0, "#ffffff33"); }
		let sec = (this.attente < 0 ? sin(d.t * 60.0) * 14.0 : 0.0);
		d.tourner(500.0 + sec, CY, this.ang);
		for (const q of iter(this.bougies)) { d.tourner(0.0, 0.0, q[0] - 90.0); this.dessin_bougie(d, RG - 34.0, (q[1] === 1 ? "#7be0d0" : "#ffd24a")); d.fin(); }
		d.rond(0.0, 0.0, RG, "#fff1dc", "#2b2140", 10.0);
		for (let i = 0; i < 14; i++) { d.tourner(0.0, 0.0, i * 360 / 14.0); d.rond(0.0, RG - 26.0, 25.0, (i % 2 === 0 ? "#ff7da8" : "#ffffff")); d.fin(); }
		let t = ["#ffc0d4", "#c9a2f2", "#9fdcc8", "#ffcf87", "#e57373"][this.niv]; d.rond(0.0, 0.0, RG - 62.0, t, "#2b214055", 6.0); d.rond(- 52.0, - 34.0, 18.0, "#2b2140"); d.rond(52.0, - 34.0, 18.0, "#2b2140"); d.rond(- 46.0, - 40.0, 6.0, "#ffffff"); d.rond(58.0, - 40.0, 6.0, "#ffffff");
		if (this.attente < 0) { d.ovale(0.0, 46.0, 30.0, 40.0, "#2b2140"); }
		else { d.trait_([- 44.0, 22.0, - 24.0, 48.0, 0.0, 56.0, 24.0, 48.0, 44.0, 22.0], "#2b2140", 11.0); }
		d.fin();
		let r = NB[this.niv] - this.pose;
		if (this.attente === 0) {
			if (this.vol >= 0.0) { d.tourner(500.0, this.vol, 180.0); this.dessin_bougie(d, - 60.0, "#ffd24a"); d.fin(); r -= 1; }
			if (r > 0) { d.tourner(500.0, 1120.0, 180.0); this.dessin_bougie(d, - 60.0, "#ffd24a"); d.fin(); }
		}
		for (const i of iter(r)) { d.rect(60.0 + i * 46.0, 1300.0, 26.0, 62.0, "#ffd24a", 8.0, "#2b2140", 6.0); }
		for (let i = 0; i < 5; i++) { d.rond(740.0 + i * 50.0, 1332.0, 18.0, ((i < this.niv || this.fini) ? "#8ee07a" : (i === this.niv ? "#ffffff" : "#ffffff55")), "#2b2140", 6.0); }
		if (this.attente > 0) { d.texte("SUIVANT !", 500.0, 960.0, 110.0, "#ffe15a", "#2b2140"); }
		if (this.attente < 0) { d.texte("RATÉ !", 500.0, 960.0, 120.0, "#ff6b6b", "#2b2140"); }
	}
}
