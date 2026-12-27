// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m31_3.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const N = 80;
const HR = 270.0;
export default class extends Sim {
	constructor() {
		super();
		this.col = [];
		this.cur = 0;
		this.chute = 0;
		this.faux = - 1;
		this.glisse = 0.0;
		this.taps = 0;
		this.suite = 0;
	}
	debut() {
		let a = - 1; let b = - 1;
		for (let i = 0; i < N; i++) {
			let c = this.hasard(4); if ((c === a && c === b)) { c = (c + 1 + this.hasard(3)) % 4; }
			this.col.push(c); b = a; a = c;
		}
	}
	agir(a, u, v) {
		if ((a !== 1 || this.chute > 0)) { return; }
		this.taps += 1; let r = floori((1330.0 - v - this.glisse) / float(HR)); if (r > 0) { return; }
		let c = clampi(int(u / 250.0), 0, 3);
		if (c === this.col[this.cur]) {
			this.cur += 1; this.glisse -= HR; this.score = maxi(this.score, this.cur); this.suite += 1; this.dit(1); this.dit(10); if (this.suite % 20 === 0) { this.exploit += 1; }
			if (this.cur >= N) { this.dit(5); this.finir(true); }
		}
		else { this.chute = 48; this.faux = c; this.suite = 0; this.dit(4); this.dit(11); }
	}
	pas() {
		this.glisse *= 0.66; if (absf(this.glisse) < 1.0) { this.glisse = 0.0; }
		if (this.chute > 0) {
			this.chute -= 1; if (this.chute === 24) { let q = mini(5, this.cur); this.cur -= q; this.glisse = HR * q; }
			if (this.chute === 0) { this.faux = - 1; }
		}
	}
	texte() { return str(this.score) + " / 80"; }
	dessiner(d) {
		d.fond("#fffaf0", "#efe6d6");
		for (let r = - 1, _fr = 11; r < _fr; r += 1) {
			let i = this.cur + r; let y = 1330.0 - (r + 1) * HR - this.glisse; if ((y > 1700.0 || y < - 700.0)) { continue; }
			if (i < 0) { d.rect(0.0, y, 1000.0, HR, "#8a80a8"); continue; }
			if (i >= N) {
				d.rect(0.0, y, 1000.0, HR, ((i - N) % 2 === 0 ? "#7be08f" : "#5fcf78")); if (i === N) { d.texte("ARRIVÉE", 500.0, y + HR / 2.0, 130.0, "#ffffff", "#2b2140"); }
				continue;
			}
			d.rect(0.0, y, 1000.0, 5.0, "#d6cbb8"); d.rect(this.col[i] * 250.0 + 6.0, y + 8.0, 238.0, HR - 12.0, "#2b2140", 22.0); d.rect(this.col[i] * 250.0 + 24.0, y + 26.0, 202.0, 34.0, "#4a3a68", 16.0); if ((r === 0 && this.taps < 3)) { d.texte("ICI", this.col[i] * 250.0 + 125.0, y + 150.0, 90.0, "#ffe15a"); }
		}
		for (let i = 0; i < 3; i++) { d.rect(248.0 + i * 250.0, - 400.0, 5.0, 2300.0, "#d6cbb8"); }
		if (this.faux >= 0) {
			let y = 1330.0 - HR; if (this.chute > 24) { d.rect(this.faux * 250.0, y, 250.0, HR, "#e23a4a", 20.0); d.rect(this.faux * 250.0 + 30.0, y + 30.0, 190.0, HR - 60.0, "#1a1428", 20.0); }
			d.texte("TRAPPE ! - 5", 500.0, 620.0, 130.0, "#e23a4a", "#ffffff");
		}
		d.rect(300.0, 20.0, 400.0, 130.0, "#2b2140", 50.0); d.texte(str(this.cur) + " / 80", 500.0, 84.0, 90.0, "#ffffff"); d.rect(- 400.0, 1330.0, 1800.0, 500.0, "#2b214033");
	}
}
