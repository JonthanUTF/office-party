// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m26_1.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const DEBUT = 460.0;
const EP = 84;
export default class extends Sim {
	constructor() {
		super();
		this.pile = [];
		this.x = 0.0;
		this.sens = 1.0;
		this.vit = 8.0;
		this.larg = 460.0;
		this.suite = 0;
		this.chute = 0;
		this.morceaux = [];
		this.montee = 0.0;
		this.flash = 0;
	}
	debut() { this.pile.push([500.0, DEBUT, 0]); this.poser(); }
	poser() {
		this.sens = (this.hasard(2) === 0 ? 1.0 : - 1.0); this.x = 500.0 - this.sens * 560.0; this.vit = minf(8.5 + this.score * 0.27, 19.0) + this.hasard(3) * 0.5;
	}
	agir(a, u, v) {
		if ((a !== 1 || this.chute > 0)) { return; }
		let d = this.pile[this.pile.length - 1]; let e = this.x - d[0]; let c = this.pile.length % 6;
		if (absf(e) <= 13.0) {
			this.suite += 1; if ((this.suite >= 3 && this.larg < DEBUT)) { this.larg = minf(this.larg + 44.0, DEBUT); }
			this.pile.push([d[0], this.larg, c]); this.score += 1; this.flash = 16; this.dit(3);
			if (this.suite % 3 === 0) { this.exploit += 1; }
			this.poser(); return;
		}
		this.suite = 0; let reste = this.larg - absf(e);
		if (reste <= 6.0) { this.morceaux.push([this.x, this.larg, c, 0.0, 0.0, signf(e)]); this.chute = 1; this.dit(4); return; }
		let m = this.x - e / 2.0; this.morceaux.push([this.x + signf(e) * reste / 2.0, absf(e), c, 0.0, 0.0, signf(e)]); this.larg = reste; this.pile.push([m, reste, c]); this.score += 1; this.dit(1); this.poser();
	}
	pas() {
		this.montee += (this.score * EP - this.montee) * 0.12; if (this.flash > 0) { this.flash -= 1; }
		for (let i = this.morceaux.length - 1, _fi = - 1; i > _fi; i += - 1) {
			let m = this.morceaux[i]; m[4] += 1.1; m[3] += m[4]; m[0] += m[5] * 2.5; if (m[3] > 1500.0) { ote(this.morceaux, i); }
		}
		if (this.chute > 0) {
			this.chute += 1; if (this.chute > 42) { this.finir(false); }
			return;
		}
		this.x += this.sens * this.vit; if (this.x > 1060.0) { this.x = 1060.0; this.sens = - 1.0; }
		if (this.x < - 60.0) { this.x = - 60.0; this.sens = 1.0; }
	}
	dessin_dossier(d, cx, y, w, c) {
		let t = ["#e9b44c", "#e76f51", "#2a9d8f", "#4a7bd0", "#9b5de5", "#e05a8f"][c]; let f = ["#c98f2b", "#b94f35", "#1d7a6f", "#345ca3", "#7340b4", "#b53d6c"][c];
		if (w > 90.0) { d.rect(cx - w / 2.0 + 16.0, y - 16.0, minf(120.0, w * 0.4), 40.0, t, 12.0, "#2b2140", 7.0); }
		d.rect(cx - w / 2.0, y, w, EP - 4.0, t, 12.0, "#2b2140", 7.0); d.rect(cx - w / 2.0 + 6.0, y + EP - 26.0, w - 12.0, 18.0, f, 6.0);
		if (w > 170.0) { d.rect(cx - 60.0, y + 18.0, 120.0, 30.0, "#fffaf0", 6.0); }
	}
	dessiner(d) {
		d.fond("#7cc7ee", "#ffe9c7"); let b = 1080.0 + this.montee;
		for (let i = 0; i < 9; i++) { let h = i * 5 + int(this.montee / 420.0) * 5; let y = b - h * EP; d.rect(- 400.0, y - 3.0, 1800.0, 6.0, "#ffffff66"); if (h > 0) { d.texte(str(h), 60.0, y - 34.0, 46.0, "#ffffff", "#2b214088"); } }
		d.rect(- 600.0, b + EP, 2200.0, 900.0, "#a9713f"); d.rect(- 600.0, b + EP, 2200.0, 26.0, "#d9a066"); d.rect(- 600.0, b + EP - 4.0, 2200.0, 8.0, "#2b2140");
		for (const q of iter(d.autres)) { if (q[0] > 0) { let y = b - q[0] * EP; d.pointille(- 300.0, y, 1300.0, y, q[1], 9.0); d.rond(960.0, y, 24.0, q[1], "#2b2140", 6.0); } }
		for (const i of iter(this.pile.length)) { let p = this.pile[i]; let y = b - i * EP; if (y < 1700.0) { this.dessin_dossier(d, p[0], y, p[1], p[2]); } }
		for (const m of iter(this.morceaux)) { this.dessin_dossier(d, m[0], b - this.pile.length * EP + m[3], m[1], m[2]); }
		if (this.chute === 0) { this.dessin_dossier(d, this.x, b - this.pile.length * EP, this.larg, this.pile.length % 6); }
		if (this.flash > 0) { let p = this.pile[this.pile.length - 1]; let w = p[1] + (16 - this.flash) * 14.0; d.rect(p[0] - w / 2.0, b - (this.pile.length - 1) * EP - 8.0, w, EP + 12.0, "#ffffff00", 14.0, "#ffffff", 10.0); d.texte((this.suite < 3 ? "PARFAIT !" : "PARFAIT x" + str(this.suite)), 500.0, 420.0, 96.0, "#ffe15a", "#2b2140"); }
		d.texte(this.texte(), 500.0, 190.0, 190.0, "#ffffff", "#2b2140");
	}
}
