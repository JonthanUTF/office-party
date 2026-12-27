// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m27_2.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const N = 32;
const EC = 250.0;
export default class extends Sim {
	constructor() {
		super();
		this.etages = [];
		this.casse = [];
		this.ang = 0.0;
		this.et = 0;
		this.haut = 170.0;
		this.vy = 0.0;
		this.suite = 0;
		this.vue = 0.0;
		this.doigt = - 1;
		this.eclat = 0;
		this.aie = 0;
	}
	debut() {
		for (let e = 0; e < N; e++) {
			let l = []; for (let i = 0; i < 24; i++) { l.push(0); }
			let o = this.hasard(24); let larg = (e < 8 ? 6 : (e < 19 ? 5 : 4)); if (e === 0) { o = 14; }
			for (const i of iter(larg)) { l[(o + i) % 24] = 1; }
			let r = (e < 2 ? 0 : mini(8, 2 + int(e / 5.0))); let p = (o + larg + 1 + this.hasard(5)) % 24;
			for (const i of iter(r)) {
				let q = (p + i + ((i >= 4 ? 6 : 0))) % 24; if ((l[q] === 0 && ((e === 0 || this.etages[e - 1][q] !== 1)))) { l[q] = 2; }
			}
			if (e === 0) { for (let i = 0; i < 24; i++) { if (l[i] === 2) { l[i] = 0; } } }
			this.etages.push(l); this.casse.push(0);
		}
	}
	agir(a, u, v) {
		if (a === 1) { this.doigt = u; }
		else if ((a === 2 && this.doigt >= 0)) { this.ang += (this.doigt - u) * 0.34; this.doigt = u; }
		else if (a === 3) { this.doigt = - 1; }
	}
	case() {
		let a = 90.0 + this.ang; a -= 360.0 * floorf(a / 360.0); return int(a / 15.0) % 24;
	}
	pas() {
		this.vue += (this.et - this.vue) * 0.16; if (this.eclat > 0) { this.eclat -= 1; }
		if (this.aie > 0) { this.aie -= 1; }
		this.vy = minf(this.vy + 0.82, 26.0); this.haut -= this.vy; if (this.haut > 0.0) { return; }
		let c = this.etages[this.et][this.case()];
		if (this.casse[this.et] > 0) { c = 1; }
		if ((c === 2 && this.aie > 0)) { c = 0; }
		if ((c === 2 && this.suite < 3)) {
			this.dit(4); this.dit(11); this.aie = 60; this.et = maxi(0, this.et - 3); this.haut = 200.0; this.vy = - 4.0; this.suite = 0; this.score = this.et; return;
		}
		if ((c !== 1 && this.suite < 3)) { this.haut = 0.0; this.vy = - 15.4; this.suite = 0; this.dit(1); return; }
		if (c !== 1) { this.casse[this.et] = 1; this.suite = 0; this.exploit += 1; this.eclat = 22; this.vy = 6.0; this.dit(3); this.dit(12); }
		else { this.suite += 1; if (this.suite === 3) { this.dit(2); } }
		this.et += 1; this.score = this.et; this.haut += EC;
		if (this.et >= N) { this.et = N - 1; this.haut = 0.0; this.score = N; this.dit(5); this.finir(true); }
	}
	texte() { return str(N - this.score) + " étages"; }
	dessin_part(d, y, i, c, bord) {
		let a = (i * 15.0 - this.ang) * 0.0174532925; let b = a + 0.2617993878; let m = (a + b) / 2.0; let r = 370.0; let q = 118.0; let l = [500.0 + cos(a) * 130.0, y + sin(a) * 42.0, 500.0 + cos(a) * r, y + sin(a) * q, 500.0 + cos(m) * r, y + sin(m) * q, 500.0 + cos(b) * r, y + sin(b) * q, 500.0 + cos(b) * 130.0, y + sin(b) * 42.0];
		if (sin(m) > - 0.2) { d.poly([l[2], l[3], l[4], l[5], l[6], l[7], l[6], l[7] + 40.0, l[4], l[5] + 40.0, l[2], l[3] + 40.0], bord); }
		d.poly(l, c);
	}
	dessin_etage(d, e, y, devant) {
		for (let n = 0; n < 24; n++) {
			let i = n; let m = (i * 15.0 + 7.5 - this.ang) * 0.0174532925; if ((sin(m) > 0.0) !== devant) { continue; }
			let c = this.etages[e][i]; if ((c === 1 || this.casse[e] > 0)) { continue; }
			this.dessin_part(d, y, i, (c === 2 ? "#e5383b" : (e % 2 === 0 ? ["#ffd9a0", "#ffc97e"][i % 2] : ["#b8e0d2", "#9ad0be"][i % 2])), (c === 2 ? "#9d1c25" : (e % 2 === 0 ? "#c98d55" : "#5fa38e")));
		}
	}
	dessiner(d) {
		d.fond("#4c3a86", "#f2a7c3"); let b = 700.0; let v0 = maxi(0, int(this.vue) - 3);
		for (let e = mini(N - 1, int(this.vue) + 5), _fe = v0 - 1; e > _fe; e += - 1) {
			let y = b + (e - this.vue) * EC; this.dessin_etage(d, e, y, false); d.rect(500.0 - 128.0, y - EC, 256.0, EC, (e % 2 === 0 ? "#fff1dc" : "#ffe3c0")); d.rect(500.0 - 128.0, y - EC, 34.0, EC, "#00000018"); d.rect(500.0 + 80.0, y - EC, 48.0, EC, "#00000022"); this.dessin_etage(d, e, y, true);
			if (e === N - 1) { d.texte("ARRIVÉE", 500.0, y + 210.0, 90.0, "#ffe15a", "#2b2140"); }
		}
		let yd = b + (this.et - this.vue) * EC + 84.0 - this.haut; let ec = (this.haut > 6.0 ? 1.0 + clampf(this.vy * 0.012, - 0.1, 0.25) : 0.8);
		if (this.suite >= 3) { d.rond(500.0, yd - 46.0, 92.0, "#ff8c2e88"); d.rond(500.0, yd - 90.0, 60.0, "#ffd24a88"); }
		d.ovale(500.0, b + (this.et - this.vue) * EC + 90.0, 60.0 - minf(30.0, this.haut * 0.1), 16.0, "#2b214044"); d.tourner(500.0, yd - 46.0, 0.0, 2.0 - ec, ec); d.rond(0.0, 0.0, 64.0, "#d98f4a", "#2b2140", 9.0); d.rond(0.0, - 5.0, 52.0, "#ff7da8"); d.rond(0.0, 0.0, 19.0, "#5f3a63", "#2b2140", 7.0); for (let i = 0; i < 7; i++) { d.tourner(0.0, - 3.0, i * 51.0 + 12.0); d.rect(- 4.0, - 46.0, 8.0, 17.0, ["#ffffff", "#ffe15a", "#7be0d0"][i % 3], 4.0); d.fin(); }
		d.fin(); if (this.eclat > 0) { d.texte("CRAC !", 500.0, 430.0, 130.0, "#ffe15a", "#2b2140"); }
		else if (this.aie > 24) { d.texte("AÏE ! -3", 500.0, 430.0, 120.0, "#ff6b6b", "#2b2140"); }
		else if (this.suite >= 3) { d.texte("EN FEU !", 500.0, 430.0, 110.0, "#ff8c2e", "#2b2140"); }
		d.rect(60.0, 60.0, 880.0, 44.0, "#2b2140", 22.0); d.rect(68.0, 68.0, maxf(28.0, 864.0 * this.score / float(N)), 28.0, "#ffe15a", 14.0); for (const q of iter(d.autres)) { d.rond(82.0 + 836.0 * q[0] / float(N), 82.0, 20.0, q[1], "#ffffff", 6.0); }
		d.texte(this.texte(), 500.0, 190.0, 100.0, "#ffffff", "#2b2140"); if (this.k < 150) { d.texte("Glisse pour tourner", 500.0, 1290.0, 70.0, "#ffffff", "#2b2140"); }
	}
}
