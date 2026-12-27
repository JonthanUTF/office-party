// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m27_3.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const DL = 90.0;
export default class extends Sim {
	constructor() {
		super();
		this.x = 500.0;
		this.h = 30.0;
		this.vh = 0.0;
		this.vise = 500.0;
		this.plats = [];
		this.cam = 0.0;
		this.prochain = 0.0;
		this.cap = 1;
		this.rebond = 0;
		this.perdu = 0;
		this.niveau = 0;
	}
	debut() {
		this.plats.push([500.0, 0.0, 0, 0]); while (this.prochain < 1800.0) { this.plat(); }
	}
	plat() {
		let d = minf(1.0, this.prochain / 14000.0); this.prochain += 120.0 + this.hasard(60) + d * (90.0 + this.hasard(60)); let g = 0; let t = this.hasard(100);
		if (this.prochain > 700.0) { g = (t < 9 ? 2 : (t < 20 + d * 22.0 ? 1 : (t < 34 + d * 48.0 ? 3 : 0))); }
		let px = 110.0 + this.hasard(781); this.plats.push([px, this.prochain, g, (this.hasard(2) === 0 ? 1 : - 1)]);
		if (g === 1) { this.plats.push([(px > 500.0 ? px - 330.0 : px + 330.0), this.prochain + 30.0, 0, 0]); }
	}
	agir(a, u, v) { if (a !== 3) { this.vise = float(u); } }
	pas() {
		if (this.perdu > 0) {
			this.perdu += 1; this.vh -= 1.0; this.h += this.vh; if (this.perdu > 44) { this.finir(false); }
			return;
		}
		if (this.rebond > 0) { this.rebond -= 1; }
		let dx = clampf((this.vise - this.x) * 0.22, - 27.0, 27.0); this.x += dx; if (absf(dx) > 1.5) { this.cap = (dx > 0.0 ? 1 : - 1); }
		for (const p of iter(this.plats)) { if (p[2] === 3) { p[0] += p[3] * 3.4; if ((p[0] < 100.0 || p[0] > 900.0)) { p[3] = - p[3]; } } }
		let av = this.h; this.vh -= 0.98; this.h += this.vh;
		if (this.vh < 0.0) {
			for (const i of iter(this.plats.length)) {
				let p = this.plats[i];
				if ((av >= p[1] && this.h <= p[1] && absf(this.x - p[0]) < DL + 34.0)) {
					this.h = p[1]; this.rebond = 10; if (p[2] === 2) { this.vh = 41.0; this.dit(3); this.dit(12); }
					else { this.vh = 26.5; this.dit(1); }
					if (p[2] === 1) { ote(this.plats, i); this.dit(13); }
					break;
				}
			}
		}
		this.cam = maxf(this.cam, this.h - 620.0); let m = int(maxf(0.0, this.cam) / 100.0); if (m > this.score) { this.score = m; }
		let n = int(this.score / 40.0); if (n > this.niveau) { this.niveau = n; this.exploit += 1; this.dit(2); }
		while (this.prochain < this.cam + 1900.0) { this.plat(); }
		while ((this.plats.length > 0 && this.plats[0][1] < this.cam - 420.0)) { ote(this.plats, 0); }
		if (this.h < this.cam - 420.0) { this.perdu = 1; this.dit(4); }
	}
	texte() { return str(this.score) + " m"; }
	dessiner(d) {
		let c = [["#f7d9a8", "#e8b878"], ["#a8dcf0", "#7bbfe0"], ["#c8e8b0", "#94cc7c"], ["#e4c4f4", "#bd90dc"], ["#ffe9a0", "#f0b323"]][mini(this.niveau, 4)]; d.fond(c[0], c[1]); let b = 1100.0 + this.cam;
		for (let i = 0; i < 5; i++) { let y = i * 420.0 + (this.cam * 0.5 - floorf(this.cam * 0.5 / 420.0) * 420.0) - 420.0; d.rect(110.0, y, 240.0, 210.0, "#ffffff55", 18.0); d.rect(650.0, y, 240.0, 210.0, "#ffffff55", 18.0); }
		for (let i = 0; i < 6; i++) { let y = b - i * 4000.0 - 620.0; if ((y > - 300.0 && y < 1700.0 && i > 0)) { d.rect(- 300.0, y - 34.0, 1600.0, 68.0, "#2b2140"); d.texte(["", "EMPLOYÉ", "CHEF", "DIRECTION", "ACTIONNAIRE", "BOSS"][i], 500.0, y, 54.0, "#ffe15a"); } }
		for (const q of iter(d.autres)) { let y = b - q[0] * 100.0 - 620.0; if (q[0] > 0) { d.pointille(- 300.0, y, 1300.0, y, q[1], 9.0); d.rond(950.0, y, 24.0, q[1], "#2b2140", 6.0); } }
		for (const p of iter(this.plats)) {
			let y = b - p[1]; if ((y < - 120.0 || y > 1700.0)) { continue; }
			if (p[2] === 1) { d.rect(p[0] - DL, y, DL * 2.0, 60.0, "#d9a066", 4.0, "#2b2140", 7.0); d.rect(p[0] - 18.0, y, 36.0, 60.0, "#f0d9a4"); d.trait_([p[0] - 70.0, y + 8.0, p[0] - 48.0, y + 30.0, p[0] - 62.0, y + 52.0], "#2b2140", 5.0); }
			else if (p[2] === 2) { d.trait_([p[0] - 26.0, y + 70.0, p[0] + 26.0, y + 56.0, p[0] - 26.0, y + 42.0, p[0] + 26.0, y + 28.0], "#2b2140", 10.0); d.rect(p[0] - 74.0, y, 148.0, 30.0, "#e23a4a", 14.0, "#2b2140", 7.0); d.rect(p[0] - 50.0, y + 68.0, 100.0, 16.0, "#8d8798", 8.0, "#2b2140", 6.0); }
			else {
				let q = (p[2] === 3 ? "#4a7bd0" : "#a4683f"); d.rect(p[0] - DL + 10.0, y + 20.0, 18.0, 56.0, "#7d4a2c", 3.0, "#2b2140", 5.0); d.rect(p[0] + DL - 28.0, y + 20.0, 18.0, 56.0, "#7d4a2c", 3.0, "#2b2140", 5.0); d.rect(p[0] - DL - 8.0, y, DL * 2.0 + 16.0, 28.0, q, 9.0, "#2b2140", 7.0);
				if (p[2] === 3) { d.poly([p[0] + p[3] * 34.0, y + 14.0, p[0] - p[3] * 6.0, y + 2.0, p[0] - p[3] * 6.0, y + 26.0], "#ffffff"); }
			}
		}
		let y = b - this.h; d.tourner(this.x, y, this.perdu * 9.0, this.cap * ((this.rebond > 5 ? 1.12 : 1.0)), (this.rebond > 5 ? 0.86 : 1.0)); let j = (this.vh > 0.0 ? 0.0 : 8.0);
		d.rect(- 26.0, - 34.0 + j, 20.0, 34.0, "#2b2140", 6.0); d.rect(6.0, - 34.0, 20.0, 34.0, "#2b2140", 6.0); d.rect(- 36.0, - 92.0, 72.0, 62.0, "#3a7bd5", 18.0, "#2b2140", 7.0); d.poly([4.0, - 90.0, 18.0, - 90.0, 16.0, - 54.0, 11.0, - 44.0, 6.0, - 54.0], "#e23a4a"); d.rond(0.0, - 132.0, 48.0, "#ffd2a8", "#2b2140", 7.0); d.rond(14.0, - 132.0, 7.0, "#2b2140"); d.rond(36.0, - 132.0, 7.0, "#2b2140"); d.rect(- 46.0, - 184.0, 90.0, 34.0, "#7a4a2b", 15.0, "#2b2140", 6.0); d.fin();
		d.texte(this.texte(), 500.0, 150.0, 140.0, "#ffffff", "#2b2140"); if (this.k < 130) { d.texte("Glisse pour le déplacer", 500.0, 1290.0, 64.0, "#ffffff", "#2b2140"); }
	}
}
