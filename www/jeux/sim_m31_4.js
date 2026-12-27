// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m31_4.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const T = 176.0;
export default class extends Sim {
	constructor() {
		super();
		this.cases = [];
		this.cur = 1;
		this.bloque = 0;
		this.faux = - 1;
		this.der = - 1;
		this.kd = - 99;
	}
	debut() {
		let l = []; for (let i = 0; i < 25; i++) { l.push(i + 1); }
		while (l.length > 0) { let i = this.hasard(l.length); this.cases.push(l[i]); ote(l, i); }
	}
	agir(a, u, v) {
		if ((a !== 1 || this.bloque > 0)) { return; }
		let x = floori((u - 60.0) / float(T)); let y = floori((v - 330.0) / float(T)); if ((x < 0 || x > 4 || y < 0 || y > 4)) { return; }
		let i = x + y * 5; if (this.cases[i] < this.cur) { return; }
		if (this.cases[i] === this.cur) {
			this.cur += 1; this.score = this.cur - 1; this.der = i; this.kd = this.k; this.dit(1); this.dit(10); if (this.score % 5 === 0) { this.exploit += 1; this.dit(2); this.dit(12); }
			if (this.cur > 25) { this.dit(5); this.finir(true); }
		}
		else { this.bloque = 60; this.faux = i; this.dit(4); this.dit(11); }
	}
	pas() {
		if (this.bloque > 0) { this.bloque -= 1; if (this.bloque === 0) { this.faux = - 1; } }
	}
	texte() { return str(this.score) + " / 25"; }
	dessiner(d) {
		d.fond("#5a6288", "#3c4266"); d.rect(24.0, 24.0, 952.0, 1240.0, "#c9d0de", 60.0, "#2b2140", 14.0); d.rect(90.0, 80.0, 820.0, 190.0, (this.bloque === 0 ? "#1f3a2e" : "#4a1420"), 30.0, "#2b2140", 12.0);
		d.texte((this.bloque === 0 ? "CHERCHE LE " + str(mini(this.cur, 25)) : "ERREUR !"), 500.0, 175.0, 110.0, (this.bloque === 0 ? "#7bff9a" : "#ff6b6b"));
		for (let i = 0; i < 25; i++) {
			let x = 60.0 + i % 5 * T; let y = 330.0 + floorf(i / 5.0) * T; let fait = this.cases[i] < this.cur; let e = ((fait || i === this.faux) ? 10.0 : 0.0);
			d.rect(x + 8.0, y + 16.0, T - 16.0, T - 18.0, "#2b2140", 30.0); d.rect(x + 8.0, y + 4.0 + e, T - 16.0, T - 26.0, (fait ? "#8fd8a0" : (i === this.faux ? "#ff6b6b" : "#fffaf0")), 30.0, "#2b2140", 7.0); d.texte(str(this.cases[i]), x + T / 2.0, y + T / 2.0 - 8.0 + e, 84.0, (fait ? "#ffffff" : "#2b2140"));
		}
		for (let i = 0; i < 5; i++) { d.rond(260.0 + i * 120.0, 1330.0, 40.0, (this.score >= (i + 1) * 5 ? "#7bff9a" : "#2b2140"), "#2b2140", 9.0); }
		if ((this.k - this.kd < 14 && this.der >= 0)) { d.rond(60.0 + this.der % 5 * T + T / 2.0, 330.0 + floorf(this.der / 5.0) * T + T / 2.0, 70.0 + (this.k - this.kd) * 6.0, "#ffffff00", "#7bff9a", 10.0); }
	}
}
