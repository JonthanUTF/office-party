// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m31_2.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const MOTS = ["ESSUIE !", "COUPE LE FIL ROUGE !", "DÉBOUCHE !", "CHATOUILLE !", "SIGNE !", "NE TOUCHE À RIEN !", "TAPE SUR LE BOUTON !", "ATTRAPE LA MOUCHE !", "NE LÂCHE PAS !", "RANGE LE DOSSIER !", "ALLUME !", "ÉPLUCHE !", "TROUVE LE BOSS !", "LE PLUS GROS !", "DÉCROCHE !"];
const FILS = ["#e23a4a", "#2c86d8", "#f6c448", "#3fbf6a"];
export default class extends Sim {
	constructor() {
		super();
		this.ordre = [];
		this.num = 0;
		this.ty = 0;
		this.tm = 0;
		this.dur = 240;
		this.etat = 0;
		this.te = 0;
		this.vies = 3;
		this.v = [];
		this.c1 = 0;
		this.c2 = 0;
		this.ax = 0;
		this.ay = 0;
		this.ux = 0;
		this.uy = 0;
		this.tient = false;
	}
	debut() { this.melanger(); this.mission(); }
	melanger() {
		let l = []; for (let i = 0; i < 15; i++) { l.push(i); }
		while (l.length > 0) { let i = this.hasard(l.length); this.ordre.push(l[i]); ote(l, i); }
	}
	mission() {
		if (this.num >= this.ordre.length) { this.melanger(); }
		this.ty = this.ordre[this.num]; this.tm = 0; this.etat = 0; this.te = 0; this.tient = false; this.v = []; this.c1 = 0; this.c2 = 0; this.dur = maxi(125, 240 - this.num * 6);
		if (this.ty === 0) { for (let i = 0; i < 30; i++) { this.v.push(1); } }
		else if (this.ty === 1) { this.c1 = this.hasard(4); }
		else if (this.ty === 5) { this.dur = 130; }
		else if (this.ty === 7) { this.c1 = this.hasard(360); this.c2 = 5 + this.hasard(4); }
		else if (this.ty === 8) { this.c1 = 250 + this.hasard(500); this.c2 = 500 + this.hasard(500); }
		else if (this.ty === 9) { this.c1 = this.hasard(2); }
		else if (this.ty === 12) { this.c1 = this.hasard(12); for (let i = 0; i < 12; i++) { this.v.push(this.hasard(9)); } }
		else if (this.ty === 13) { this.c1 = this.hasard(3); for (let i = 0; i < 3; i++) { this.v.push(135 + ((i === this.c1 ? 45 : this.hasard(16)))); } }
	}
	gagne_() {
		if (this.etat === 0) { this.etat = 1; this.te = 0; this.score += 1; this.dit(2); this.dit(10); if (this.score % 5 === 0) { this.exploit += 1; } }
	}
	rate_() { if (this.etat === 0) { this.etat = 2; this.te = 0; this.vies -= 1; this.dit(4); this.dit(11); } }
	pres(u, w, x, y, r) { let dx = u - x; let dy = w - y; return dx * dx + dy * dy < r * r; }
	mx() { return 500.0 + 330.0 * this.sinus(this.c1 + this.tm * this.c2 * 0.42); }
	my() { return 760.0 + 300.0 * this.sinus(this.c1 * 2.0 + this.tm * this.c2 * 0.61); }
	agir(a, u, w) {
		if ((this.etat !== 0 || this.tm < 4)) { return; }
		let av = this.tient; let px = this.ux; let py = this.uy; this.ux = u; this.uy = w;
		if (a === 1) { this.tient = true; this.ax = u; this.ay = w; }
		else if (!(av)) { return; }
		if (a === 3) { this.tient = false; }
		let dx = u - px; let dy = w - py; let glisse = a > 1;
		if (this.ty === 0) {
			for (let i = 0; i < 30; i++) { if ((this.v[i] === 1 && this.pres(u, w, 180.0 + i % 5 * 160.0, 420.0 + floorf(i / 5.0) * 150.0, 135.0))) { this.v[i] = 0; this.c1 += 1; this.dit(1); } }
			if (this.c1 >= 27) { this.gagne_(); }
		}
		else if (this.ty === 1) {
			if ((glisse && w > 380 && w < 1160)) {
				for (let i = 0; i < 4; i++) {
					let x = 200 + i * 200; if (((px < x) === (u < x) || this.etat !== 0)) { continue; }
					this.c2 = i + 1;
					if (i === this.c1) { this.gagne_(); }
					else { this.rate_(); }
				}
			}
		}
		else if (this.ty === 2) {
			if (a === 1) { this.c1 = (this.pres(u, w, 500.0, 560.0, 190.0) ? 1 : 0); }
			else if (this.c1 === 1) { this.c2 = clampi(this.ay - w, 0, 420); if (this.c2 > 300) { this.gagne_(); } }
		}
		else if (this.ty === 3) {
			if ((glisse && w > 380 && w < 1200)) { this.c1 += absi(dx) + absi(dy); if (this.c1 > 3400) { this.gagne_(); } }
		}
		else if (this.ty === 4) {
			if ((this.v.length < 300 && w > 560 && w < 1160)) { this.v.push(u); this.v.push(w); if (glisse) { this.c1 += absi(dx) + absi(dy); } }
			if ((a === 3 && this.c1 > 800)) { this.gagne_(); }
		}
		else if (this.ty === 5) { this.rate_(); }
		else if (this.ty === 6) {
			if ((a === 1 && this.pres(u, w, 500.0, 780.0, 300.0))) { this.c1 += 1; this.dit(1); if (this.c1 >= 7) { this.gagne_(); } }
		}
		else if (this.ty === 7) {
			if ((a === 1 && this.pres(u, w, this.mx(), this.my(), 175.0))) { this.gagne_(); }
		}
		else if (this.ty === 8) {
			if (a === 3) { this.v = []; }
		}
		else if (this.ty === 9) {
			if (a === 1) { this.v = (this.pres(u, w, 500.0, 480.0, 210.0) ? [1] : []); }
			else if ((a === 3 && this.v.length > 0)) {
				if (this.pres(u, w, (this.c1 === 0 ? 260.0 : 740.0), 1040.0, 240.0)) { this.gagne_(); }
				else { this.v = []; }
			}
		}
		else if (this.ty === 10) {
			if (a === 1) { this.c1 = (this.pres(u, w, 500.0, 900.0, 300.0) ? 1 : 0); }
			else if ((this.c1 === 1 && this.ay - w > 240)) { this.gagne_(); }
		}
		else if (this.ty === 11) {
			if (a === 1) { this.c1 = (w < 760 ? 1 + clampi(int((u - 260) / 160.0), 0, 2) : 0); }
			else if ((this.c1 > 0 && w - this.ay > 260)) { if (!(this.v.includes(this.c1))) { this.v.push(this.c1); this.dit(1); this.c1 = 0; if (this.v.length >= 3) { this.gagne_(); } } }
		}
		else if (this.ty === 12) {
			for (let i = 0; i < 12; i++) {
				if ((a !== 1 || !(this.pres(u, w, 200.0 + i % 3 * 300.0, 430.0 + floorf(i / 3.0) * 225.0, 112.0)))) { continue; }
				if (i === this.c1) { this.gagne_(); }
				else { this.rate_(); }
			}
		}
		else if (this.ty === 13) {
			for (let i = 0; i < 3; i++) {
				if ((a !== 1 || !(this.pres(u, w, 200.0 + i * 300.0, 760.0, 150.0)))) { continue; }
				if (i === this.c1) { this.gagne_(); }
				else { this.rate_(); }
			}
		}
		else if (this.ty === 14) {
			if (a === 1) { this.c1 = (this.pres(u, w, 210.0, 960.0, 170.0) ? 1 : 0); }
			else if (this.c1 === 1) { this.c2 = clampi(u - this.ax, 0, 580); if (this.c2 > 460) { this.gagne_(); } }
		}
		if ((a === 3 && ((this.ty === 2 || this.ty === 14)) && this.etat === 0)) { this.c2 = 0; }
	}
	pas() {
		if (this.etat === 0) {
			this.tm += 1;
			if ((this.ty === 8 && this.tient && this.pres(this.ux, this.uy, float(this.c1), float(this.c2), 190.0))) { this.v.push(1); if (this.v.length >= 84) { this.gagne_(); } }
			if (this.tm >= this.dur) {
				if (this.ty === 5) { this.gagne_(); }
				else { this.rate_(); }
			}
			return;
		}
		this.te += 1; if (this.te < ((this.etat === 1 ? 20 : 46))) { return; }
		if (this.vies <= 0) { this.finir(false); }
		else { this.num += 1; this.mission(); this.dit(12); }
	}
	texte() { return str(this.score) + ((this.score > 1 ? " missions" : " mission")); }
	dessiner(d) {
		let f = [["#ff9f6b", "#ff7f7f"], ["#5fc4b8", "#3d98a8"], ["#8f7fe8", "#6a56c8"], ["#ffcf5a", "#f2a23c"], ["#6fb7f0", "#4a86d0"]][this.num % 5]; d.fond(f[0], f[1]); let u = this.ux; let w = this.uy;
		if (this.ty === 0) {
			d.rect(100.0, 330.0, 800.0, 930.0, "#d6f1fb", 30.0, "#2b2140", 14.0); d.trait_([200.0, 700.0, 420.0, 420.0], "#ffffff", 26.0); for (let i = 0; i < 30; i++) { if (this.v[i] === 1) { d.rond(180.0 + i % 5 * 160.0, 420.0 + floorf(i / 5.0) * 150.0, 98.0, "#8a6a4acc"); } }
			if (this.tient) { d.rect(u - 110.0, w - 70.0, 220.0, 140.0, "#ffe15a", 30.0, "#2b2140", 10.0); }
		}
		else if (this.ty === 1) {
			d.rect(90.0, 330.0, 820.0, 880.0, "#4a5170", 40.0, "#2b2140", 14.0);
			for (let i = 0; i < 4; i++) {
				let x = 200.0 + i * 200.0;
				if (this.c2 === i + 1) { d.ligne(x, 350.0, x - 30.0, 690.0, FILS[(i - this.c1 + 4) % 4], 34.0); d.ligne(x, 1190.0, x + 30.0, 850.0, FILS[(i - this.c1 + 4) % 4], 34.0); }
				else { d.ligne(x, 350.0, x, 1190.0, FILS[(i - this.c1 + 4) % 4], 34.0); }
			}
		}
		else if (this.ty === 2) {
			let h = (this.etat === 1 ? 420 : this.c2); d.rect(330.0, 780.0, 340.0, 560.0, "#3f9e6a", 80.0, "#2b2140", 14.0); d.rect(425.0, 610.0, 150.0, 240.0, "#3f9e6a", 20.0, "#2b2140", 14.0); d.rect(345.0, 920.0, 310.0, 220.0, "#fffaf0", 10.0, "#2b2140", 8.0); d.rect(430.0, 500.0 - h, 140.0, 150.0, "#d9a15f", 24.0, "#2b2140", 12.0); if (this.etat === 1) { for (let i = 0; i < 9; i++) { d.rond(500.0 + (i - 4) * 60.0, 480.0 - absf(i - 4.0) * - 30.0 - this.te * 9.0, 26.0, "#ffffff"); } }
			if (h === 0) { d.poly([500.0, 300.0, 570.0, 390.0, 430.0, 390.0], "#ffffff", "#2b2140", 8.0); }
		}
		else if (this.ty === 3) {
			let s = sin(d.t * 40.0) * ((this.tient ? 14.0 : 0.0)); d.rond(500.0 + s, 900.0, 270.0, "#ffd0b0", "#2b2140", 14.0); d.rect(300.0 + s, 860.0, 400.0, 420.0, "#ffd0b0"); d.ligne(293.0 + s, 1280.0, 268.0 + s, 1000.0, "#2b2140", 14.0); d.ligne(707.0 + s, 1280.0, 732.0 + s, 1000.0, "#2b2140", 14.0); for (let i = 0; i < 5; i++) { d.rond(280.0 + i * 112.0 + s, 640.0 - absf(i - 1.4) * - 22.0, 78.0 - i * 7.0, "#ffd0b0", "#2b2140", 13.0); }
			d.rect(200.0, 1310.0, 600.0 * minf(1.0, this.c1 / 3400.0), 40.0, "#ffe15a", 20.0); if (this.tient) { d.ligne(u - 80.0, w + 90.0, u, w, "#ffffff", 34.0); d.ligne(u, w, u + 60.0, w + 130.0, "#e0609a", 16.0); }
		}
		else if (this.ty === 4) {
			d.rect(110.0, 330.0, 780.0, 880.0, "#fffaf0", 16.0, "#2b2140", 13.0); for (let i = 0; i < 4; i++) { d.rect(180.0, 400.0 + i * 48.0, 640.0 - i % 2 * 160.0, 16.0, "#c9c2d8", 8.0); }
			d.pointille(190.0, 1010.0, 810.0, 1010.0, "#2b2140", 8.0); d.texte("X", 230.0, 960.0, 80.0, "#e23a4a"); for (let i = 2, _fi = this.v.length - 1; i < _fi; i += 2) { if (absf(this.v[i] - this.v[i - 2]) + absf(this.v[i + 1] - this.v[i - 1]) < 420.0) { d.ligne(this.v[i - 2], this.v[i - 1], this.v[i], this.v[i + 1], "#2c4fb8", 15.0); } }
		}
		else if (this.ty === 5) { d.rond(500.0, 800.0, 270.0, "#a82a38"); d.rond(500.0, 770.0, 260.0, "#e23a4a", "#2b2140", 14.0); d.texte("APPUIE", 500.0, 760.0, 110.0, "#ffffff", "#2b2140"); }
		else if (this.ty === 6) { let e = (this.tient ? 30.0 : 0.0); d.rect(170.0, 800.0, 660.0, 300.0, "#5a4a80", 60.0, "#2b2140", 14.0); d.ovale(500.0, 830.0, 264.0, 170.0, "#a82a38"); d.ovale(500.0, 740.0 + e, 262.0, 168.0, "#2b2140"); d.ovale(500.0, 740.0 + e, 250.0, 156.0, "#e23a4a"); d.texte(str(maxi(0, 7 - this.c1)), 500.0, 740.0 + e, 170.0, "#ffffff", "#2b2140"); }
		else if (this.ty === 7) {
			if (this.etat !== 1) { let b = sin(d.t * 60.0) * 20.0; d.ovale(this.mx() - 46.0, this.my() - 50.0, 58.0, 30.0 + b, "#ffffffbb"); d.ovale(this.mx() + 46.0, this.my() - 50.0, 58.0, 30.0 + b, "#ffffffbb"); d.ovale(this.mx(), this.my(), 74.0, 56.0, "#2b2140"); d.rond(this.mx() - 34.0, this.my() - 20.0, 24.0, "#e23a4a"); d.rond(this.mx() + 34.0, this.my() - 20.0, 24.0, "#e23a4a"); }
			else { d.texte("SPLATCH", this.mx(), this.my(), 130.0, "#7bc043", "#2b2140"); }
		}
		else if (this.ty === 8) { let p = minf(1.0, this.v.length / 84.0); d.rond(float(this.c1), float(this.c2), 190.0, "#ffffff55", "#2b2140", 12.0); d.rond(float(this.c1), float(this.c2), 30.0 + 150.0 * p, "#ffe15a"); d.texte("ICI", float(this.c1), float(this.c2), 90.0, "#ffffff", "#2b2140"); }
		else if (this.ty === 9) {
			for (let i = 0; i < 2; i++) { let x = 260.0 + i * 480.0; d.rect(x - 200.0, 880.0, 400.0, 330.0, (i === this.c1 ? "#8a93b8" : "#5a6288"), 24.0, "#2b2140", 13.0); d.rect(x - 60.0, 1000.0, 120.0, 40.0, "#2b2140", 20.0); if (i === this.c1) { d.rect(x - 150.0, 850.0, 300.0, 70.0, "#2b2140", 20.0); d.poly([x, 830.0, x - 60.0, 750.0, x + 60.0, 750.0], "#ffe15a", "#2b2140", 9.0); } }
			if (this.etat !== 1) { let x = ((this.tient && this.v.length > 0) ? float(u) : 500.0); let y = ((this.tient && this.v.length > 0) ? float(w) : 480.0); d.rect(x - 140.0, y - 140.0, 130.0, 60.0, "#e0a526", 14.0, "#2b2140", 11.0); d.rect(x - 150.0, y - 105.0, 300.0, 220.0, "#ffd24a", 18.0, "#2b2140", 13.0); }
		}
		else if (this.ty === 10) {
			if (this.etat !== 1) { d.fond("#1a1633ee", "#0c0a1cee"); }
			d.rect(330.0, 480.0, 340.0, 620.0, "#fffaf0", 50.0, "#2b2140", 14.0); d.rect(400.0, 560.0, 200.0, 460.0, "#c9c2d8", 40.0); d.rect(390.0, (this.etat === 1 ? 560.0 : 800.0), 220.0, 220.0, (this.etat === 1 ? "#ffe15a" : "#8a80a8"), 40.0, "#2b2140", 12.0); if (this.etat !== 1) { d.poly([500.0, 320.0, 570.0, 420.0, 430.0, 420.0], "#ffffff", "#2b2140", 8.0); }
		}
		else if (this.ty === 11) {
			d.poly([380.0, 1290.0, 620.0, 1290.0, 700.0, 800.0, 640.0, 440.0, 500.0, 360.0, 360.0, 440.0, 300.0, 800.0], "#fff3c4", "#2b2140", 12.0);
			for (let i = 0; i < 3; i++) {
				let x = 340.0 + i * 160.0;
				if (this.v.includes(i + 1)) { d.poly([x - 70.0, 1090.0, x + 70.0, 1090.0, x + (i - 1) * 150.0 + 30.0, 1330.0, x + (i - 1) * 150.0 - 30.0, 1330.0], "#f6c448", "#2b2140", 10.0); }
				else { d.poly([x - 72.0, 460.0 + absi(i - 1) * 60.0, x + 72.0, 460.0 + absi(i - 1) * 60.0, x + 78.0, 1100.0, x - 78.0, 1100.0], "#ffd93a", "#2b2140", 11.0); d.poly([x - 34.0, 700.0, x + 34.0, 700.0, x, 760.0], "#ffffff", "#2b2140", 6.0); }
			}
		}
		else if (this.ty === 12) { for (let i = 0; i < 12; i++) { d.image((i === this.c1 ? "fus_9" : "fus_" + str(this.v[i])), 200.0 + i % 3 * 300.0, 430.0 + floorf(i / 3.0) * 225.0, 200.0, 200.0); } }
		else if (this.ty === 13) { for (let i = 0; i < 3; i++) { d.image("fus_" + str([8, 5, 3][(i + this.c1) % 3]), 200.0 + i * 300.0, 760.0, this.v[i] * 1.72, this.v[i] * 1.72); } }
		else {
			d.rect(210.0, 320.0, 580.0, 440.0, "#2b2140", 60.0); d.image("obj_boss_crie", 500.0, 530.0, 380.0, 380.0); d.rect(80.0, 850.0, 840.0, 220.0, "#fffaf0", 110.0, "#2b2140", 14.0); d.texte("glisse", 580.0, 962.0, 76.0, "#b8b0cc"); d.rond(200.0 + ((this.etat === 1 ? 580 : this.c2)), 960.0, 98.0, "#3fbf6a", "#2b2140", 11.0); d.trait_([160.0 + ((this.etat === 1 ? 580 : this.c2)), 930.0, 200.0 + ((this.etat === 1 ? 580 : this.c2)), 990.0, 246.0 + ((this.etat === 1 ? 580 : this.c2)), 940.0], "#ffffff", 24.0);
		}
		d.rect(- 400.0, - 400.0, 1800.0, 640.0, "#2b2140"); d.texte(MOTS[this.ty], 500.0, 135.0, (((this.ty !== 1 && this.ty !== 5 && this.ty < 6) || this.ty === 8 || this.ty === 10 || this.ty === 11 || this.ty === 13 || this.ty === 14) ? 96.0 : 74.0), "#ffe15a"); d.rect(0.0, 226.0, 1000.0 * maxf(0.0, 1.0 - this.tm / float(this.dur)), 26.0, (this.tm > this.dur * 0.65 ? "#ff6b6b" : "#7be08f"));
		for (let i = 0; i < 3; i++) { d.rond(70.0 + i * 62.0, 46.0, 22.0, (i < this.vies ? "#ff5a6e" : "#5a4a80")); d.texte(str(this.score), 920.0, 48.0, 70.0, "#ffffff"); }
		if (this.etat === 1) { d.texte("BIEN !", 500.0, 780.0, 210.0 + this.te * 3.0, "#7be08f", "#2b2140"); }
		else if (this.etat === 2) { d.fond("#e23a4a77", "#e23a4a77"); d.texte("RATÉ !", 500.0, 780.0, 210.0, "#ffffff", "#2b2140"); }
	}
}
