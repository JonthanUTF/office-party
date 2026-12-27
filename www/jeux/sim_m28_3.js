// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m28_3.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';

export default class extends Sim {
	constructor() {
		super();
		this.ax = 0.0;
		this.ay = 0.0;
		this.tire = 0;
		this.x0 = 0;
		this.y0 = 0;
		this.fait = 0;
	}
	agir(a, u, v) {
		if (a === 1) { this.tire = 1; this.x0 = u; this.y0 = v; }
		else if ((a === 2 && this.tire === 1)) { this.viser(u, v); }
		else if ((a === 3 && this.tire === 1)) { this.viser(u, v); this.tire = 0; this.dit(1); this.fait += 1; }
	}
	viser(u, v) {
		let dx = float(this.x0 - u); let dy = float(this.y0 - v); let l = sqrt(dx * dx + dy * dy); if (l < 30.0) { this.ax = 0.0; this.ay = 0.0; return; }
		let f = minf(l, 420.0) * 620.0 / 420.0 / float(l); this.ax = dx * f; this.ay = dy * f;
	}
	duree() { return ((this.don.length > 1 ? this.don[1] : 8)) * 60; }
	pas() { if (this.k >= this.duree()) { this.dit(10); this.finir(true); } }
	texte() { return str(maxi(0, ceili((this.duree() - this.k) / 60.0))); }
	dessiner(d) {
		d.fond("#2f8fdc", "#1f6fb8"); for (let i = 0; i < 12; i++) { let y = i * 130.0 + 20.0; d.trait_([(i * 370) % 900, y, (i * 370) % 900 + 40.0, y - 14.0, (i * 370) % 900 + 80.0, y], "#ffffff44", 8.0); }
		let l = (this.don.length > 3 ? this.don : [520, 8, 0, [0, 220, "#e23a4a"], [- 250, - 80, "#3a7bd5"], [240, - 120, "#f0b323"]]);
		let e = (l[0] > 330 ? 440.0 / float(l[0]) : 1.3); let cy = 640.0; d.rond(500.0, cy + 26.0, l[0] * e, "#8fc6e6"); d.rond(500.0, cy, l[0] * e, "#f2fbff", "#a9d8f0", 16.0); d.trait_([360.0, cy - 160.0, 430.0, cy - 110.0, 400.0, cy - 40.0], "#d5ecf7", 9.0); d.trait_([600.0, cy + 90.0, 660.0, cy + 160.0, 640.0, cy + 220.0], "#d5ecf7", 9.0);
		for (let i = 3, _fi = l.length; i < _fi; i += 1) {
			let p = l[i]; let x = 500.0 + p[0] * e; let y = cy + p[1] * e; let r = 72.0 * e; d.rond(x, y + 8.0, r, "#2b214033"); d.rond(x, y, r, p[2], "#2b2140", (i - 3 !== l[2] ? 8.0 : 12.0)); d.rond(x, y, r * 0.55, (i - 3 === l[2] ? "#fffaf0" : "#ffffff55"));
			if (i - 3 === l[2]) {
				d.texte("TOI", x, y, r * 0.62, "#2b2140"); let v = sqrt(this.ax * this.ax + this.ay * this.ay);
				if (v > 1.0) { let ux = this.ax / float(v); let uy = this.ay / float(v); let lo = r + 40.0 + v * 0.52; let c = "#e23a4a"; d.ligne(x + ux * r, y + uy * r, x + ux * lo, y + uy * lo, "#2b2140", 40.0); d.ligne(x + ux * r, y + uy * r, x + ux * lo, y + uy * lo, c, 24.0); d.poly([x + ux * (lo + 62.0), y + uy * (lo + 62.0), x + ux * lo - uy * 44.0, y + uy * lo + ux * 44.0, x + ux * lo + uy * 44.0, y + uy * lo - ux * 44.0], c, "#2b2140", 9.0); }
			}
		}
		d.texte(this.texte(), 500.0, 90.0, 120.0, (this.duree() - this.k > 180 ? "#ffffff" : "#ff6b6b"), "#2b2140"); d.texte((this.fait === 0 ? "Tire en arrière pour viser" : "Visé ! Tu peux encore changer"), 500.0, 1210.0, 58.0, "#ffffff", "#2b2140"); d.texte("Personne ne voit ta flèche", 500.0, 1300.0, 46.0, "#cfeaff");
	}
}
