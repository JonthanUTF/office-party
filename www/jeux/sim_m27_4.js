// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m27_4.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const LA = [150.0, 62.0, 56.0, 58.0, 90.0];
const PY = 1080.0;
export default class extends Sim {
	constructor() {
		super();
		this.x = 500.0;
		this.vx = 0.0;
		this.dist = 0.0;
		this.vise = 500.0;
		this.obst = [];
		this.nd = 1300.0;
		this.mort = 0;
		this.bonus = 0;
		this.froles = 0;
		this.flash = 0;
		this.patine = 0;
	}
	debut() { while (this.nd < 2600.0) { this.rang(); } }
	rang() {
		let n = this.hasard(100); let d = minf(1.0, this.nd / 34000.0); let a = 140.0 + this.hasard(721); let g = (n < 30 ? 0 : (n < 52 ? 1 : (n < 70 ? 2 : (n < 86 ? 3 : 4))));
		this.obst.push([a, this.nd, g, 0, (this.hasard(2) === 0 ? 1 : - 1)]); if ((g !== 0 && this.hasard(100) < 45 + d * 45)) { let b = a + 330.0 + this.hasard(200); this.obst.push([(b < 900.0 ? b : b - 760.0), this.nd + this.hasard(90), 1 + this.hasard(2), 0, 1]); }
		this.nd += 420.0 - d * 70.0 + this.hasard(120);
	}
	agir(a, u, v) { if (a !== 3) { this.vise = float(u); } }
	vitesse() { return minf(10.0 + this.dist / 2600.0, 23.0); }
	pas() {
		if (this.flash > 0) { this.flash -= 1; }
		if (this.mort > 0) {
			this.mort += 1; if (this.mort > 56) { this.finir(false); }
			return;
		}
		if (this.patine > 0) { this.patine -= 1; }
		let v = this.vitesse(); this.dist += v; this.vx += clampf((this.vise - this.x) * ((this.patine === 0 ? 0.0125 : 0.002)), - 2.6, 2.6); this.vx *= (this.patine === 0 ? 0.925 : 0.985); this.x += this.vx;
		if (this.x < 90.0) { this.x = 90.0; this.vx = absf(this.vx) * 0.5; }
		if (this.x > 910.0) { this.x = 910.0; this.vx = - absf(this.vx) * 0.5; }
		this.score = int(this.dist / 100.0) + this.bonus;
		while (this.nd < this.dist + 2600.0) { this.rang(); }
		for (let i = this.obst.length - 1, _fi = - 1; i > _fi; i += - 1) {
			let o = this.obst[i]; let e = o[1] - this.dist; if ((o[2] === 3 && e < 1100.0)) { o[0] += o[4] * 3.2; if ((o[0] < 120.0 || o[0] > 880.0)) { o[4] = - o[4]; } }
			if (e < - 420.0) { ote(this.obst, i); continue; }
			let g = o[2]; let dx = absf(this.x - o[0]); let pl = LA[g] + 44.0; let pr = (g === 0 ? 78.0 : 74.0);
			if (absf(e) < pr) {
				if (dx < pl) {
					if (g === 4) {
						if (this.patine === 0) { this.patine = 34; this.dit(10); }
					}
					else { this.mort = 1; this.dit(4); return; }
				}
				else if ((dx < pl + 46.0 && o[3] === 0 && g !== 4)) { o[3] = 1; this.bonus += 3; this.froles += 1; this.flash = 22; this.dit(2); if (this.froles % 4 === 0) { this.exploit += 1; } }
			}
		}
	}
	texte() { return str(this.score) + " m"; }
	dessin_chaise(d, a, c) {
		d.tourner(this.x, PY, a); for (let i = 0; i < 5; i++) { d.tourner(0.0, 0.0, i * 72.0 + this.dist * 0.3); d.rect(- 7.0, 0.0, 14.0, 62.0, "#5a5470", 6.0, "#2b2140", 5.0); d.rond(0.0, 62.0, 13.0, "#2b2140"); d.fin(); }
		d.rect(- 50.0, - 44.0, 100.0, 92.0, c, 26.0, "#2b2140", 8.0); d.rect(- 54.0, 34.0, 108.0, 30.0, c, 14.0, "#2b2140", 8.0); d.rect(- 58.0, - 26.0, 18.0, 56.0, "#ffd2a8", 9.0, "#2b2140", 6.0); d.rect(40.0, - 26.0, 18.0, 56.0, "#ffd2a8", 9.0, "#2b2140", 6.0); d.rond(0.0, - 4.0, 40.0, "#7a4a2b", "#2b2140", 7.0); d.ovale(0.0, - 24.0, 26.0, 16.0, "#ffd2a8"); d.fin();
	}
	dessiner(d) {
		d.fond("#cfe6f2", "#a8cfe4"); let m = this.dist - floorf(this.dist / 240.0) * 240.0;
		for (let i = 0; i < 9; i++) { for (let j = 0; j < 5; j++) { if ((i + j + int(this.dist / 240.0) * 1) % 2 === 0) { d.rect(j * 200.0, i * 240.0 + m - 420.0, 200.0, 240.0, "#dff0f8"); } } }
		for (let i = 0; i < 5; i++) { d.poly([120.0 + i * 190.0, i * 330.0 + m * 1.0 - 300.0, 160.0 + i * 190.0, i * 330.0 + m - 300.0, 100.0 + i * 190.0, i * 330.0 + m - 160.0, 60.0 + i * 190.0, i * 330.0 + m - 160.0], "#ffffff88"); }
		d.rect(- 500.0, - 400.0, 535.0, 2300.0, "#f0c98a"); d.rect(965.0, - 400.0, 535.0, 2300.0, "#f0c98a"); d.rect(26.0, - 400.0, 12.0, 2300.0, "#2b2140"); d.rect(962.0, - 400.0, 12.0, 2300.0, "#2b2140");
		for (const q of iter(d.autres)) { let y = PY - ((q[0] - this.bonus) * 100.0 - this.dist); if ((q[0] > 0 && y > - 200.0 && y < 1600.0)) { d.pointille(40.0, y, 960.0, y, q[1], 9.0); d.rond(80.0, y, 24.0, q[1], "#2b2140", 6.0); } }
		for (const o of iter(this.obst)) {
			let y = PY - (o[1] - this.dist); if (y < - 240.0) { continue; }
			if (o[2] === 4) { d.ovale(o[0], y, 96.0, 56.0, "#7fc4ea"); d.ovale(o[0] - 20.0, y - 14.0, 40.0, 16.0, "#ffffffaa"); }
			else if (o[2] === 0) { d.rect(o[0] - 150.0, y - 62.0, 300.0, 132.0, "#2b214033", 14.0); d.rect(o[0] - 150.0, y - 70.0, 300.0, 126.0, "#a4683f", 14.0, "#2b2140", 9.0); d.rect(o[0] - 60.0, y - 58.0, 120.0, 46.0, "#5a5470", 8.0, "#2b2140", 6.0); d.rect(o[0] - 56.0, y, 112.0, 30.0, "#eef0f6", 6.0, "#2b2140", 5.0); d.rect(o[0] + 84.0, y - 30.0, 46.0, 60.0, "#ffffff", 3.0, "#2b2140", 4.0); }
			else if (o[2] === 1) { for (let i = 0; i < 6; i++) { d.tourner(o[0], y, i * 60.0 + 15.0); d.ovale(0.0, - 42.0, 20.0, 40.0, "#2b2140"); d.ovale(0.0, - 42.0, 14.0, 34.0, (i % 2 === 0 ? "#4fae63" : "#2f8a4a")); d.fin(); } }
			else if (o[2] === 2) { d.poly([o[0] - 56.0, y + 50.0, o[0], y - 66.0, o[0] + 56.0, y + 50.0], "#ffd24a", "#2b2140", 9.0); d.texte("!", o[0], y + 14.0, 78.0, "#2b2140"); }
			else { d.rect(o[0] - 54.0, y - 26.0, 108.0, 56.0, "#7850aa", 24.0, "#2b2140", 8.0); d.rond(o[0], y, 36.0, "#c98d55", "#2b2140", 7.0); d.poly([o[0] - 30.0, y - 24.0, o[0] - 44.0, y - 60.0, o[0] - 8.0, y - 34.0], "#c98d55", "#2b2140", 6.0); d.poly([o[0] + 30.0, y - 24.0, o[0] + 44.0, y - 60.0, o[0] + 8.0, y - 34.0], "#c98d55", "#2b2140", 6.0); }
		}
		this.dessin_chaise(d, (this.mort === 0 ? this.vx * 2.2 : this.mort * 23.0), "#e23a4a"); if ((this.mort > 0 && this.mort < 40)) { d.texte("BOUM !", 500.0, 760.0, 150.0, "#ff6b6b", "#2b2140"); }
		if (this.flash > 0) { d.texte("FRÔLÉ ! +3", 500.0, 420.0 + this.flash * 2.0, 92.0, "#ffe15a", "#2b2140"); }
		if (this.patine > 0) { d.texte("ÇA GLISSE !", 500.0, 900.0, 80.0, "#ffffff", "#2b2140"); }
		d.texte(this.texte(), 500.0, 170.0, 140.0, "#ffffff", "#2b2140"); if (this.k < 120) { d.texte("Glisse pour diriger", 500.0, 1300.0, 70.0, "#ffffff", "#2b2140"); }
	}
}
