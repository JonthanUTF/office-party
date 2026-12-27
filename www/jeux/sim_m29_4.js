// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m29_4.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const NIV = [[[[2, 2, 3, 1], [2, 1, 0, 2], [0, 1, 4, 0], [4, 1, 0, 4]], [[0, 2, 4, 2], [4, 3, 2, 4], [1, 4, 3, 2], [3, 1, 2, 2]], [[3, 3, 2, 1], [2, 2, 0, 0], [0, 1, 2, 4], [3, 4, 2, 0]], [[0, 4, 1, 0], [2, 0, 3, 2], [4, 2, 2, 1], [1, 1, 4, 4]], [[1, 3, 3, 2], [2, 2, 2, 4], [1, 4, 0, 3], [0, 2, 4, 2]]], [[[0, 3, 3, 2], [3, 3, 0, 2], [0, 1, 4, 0], [5, 0, 0, 4], [0, 5, 5, 5]], [[1, 1, 3, 5], [3, 4, 3, 1], [4, 1, 3, 3], [4, 3, 4, 5], [5, 5, 0, 1]], [[0, 5, 4, 3], [3, 3, 1, 4], [0, 4, 1, 2], [1, 1, 4, 0], [4, 1, 0, 2]], [[2, 1, 1, 5], [1, 4, 5, 5], [5, 4, 4, 3], [4, 4, 4, 0], [4, 1, 0, 2]], [[3, 1, 0, 4], [0, 5, 4, 1], [4, 0, 5, 1], [5, 2, 2, 4], [2, 5, 3, 4]]], [[[2, 2, 2, 5], [2, 4, 3, 1], [4, 1, 0, 1], [0, 2, 4, 3], [4, 2, 4, 5], [5, 5, 5, 3]], [[3, 1, 0, 0], [1, 0, 0, 6], [1, 6, 6, 5], [6, 4, 5, 2], [5, 3, 2, 3], [3, 3, 2, 4]], [[1, 1, 5, 3], [6, 3, 5, 1], [4, 1, 1, 4], [1, 3, 0, 6], [0, 5, 2, 5], [2, 4, 5, 5]], [[4, 4, 2, 4], [1, 4, 1, 0], [0, 0, 1, 1], [2, 1, 4, 3], [3, 3, 6, 5], [6, 4, 4, 0]], [[0, 2, 6, 4], [6, 5, 2, 5], [3, 5, 4, 4], [3, 4, 0, 6], [0, 5, 4, 2], [5, 2, 2, 2]]]];
const TEINTES = ["#e23a4a", "#2c86d8", "#f6c448", "#3fbf6a", "#b06ae8", "#ff8c2e"];
export default class extends Sim {
	constructor() {
		super();
		this.choix = [];
		this.niv = 0;
		this.n = 5;
		this.pr = [];
		this.cab = [];
		this.cur = - 1;
		this.attente = 0;
		this.relies = 0;
		this.pose = 0;
	}
	debut() { this.choix = [this.hasard(5), this.hasard(5), this.hasard(5)]; this.ouvrir(); }
	ouvrir() {
		this.n = 5 + this.niv; this.pr = []; this.cab = []; this.cur = - 1; this.relies = 0;
		for (const q of iter(NIV[this.niv][this.choix[this.niv]])) { this.pr.push([q[0] + q[1] * this.n, q[2] + q[3] * this.n]); this.cab.push([]); }
	}
	taille() { return 900.0 / float(this.n); }
	case_(u, v) { return clampi(floori((u - 50.0) / float(this.taille())), 0, this.n - 1) + clampi(floori((v - 270.0) / float(this.taille())), 0, this.n - 1) * this.n; }
	relie(i) { let c = this.cab[i]; return (c.length > 1 && ((c[c.length - 1] === this.pr[i][0] || c[c.length - 1] === this.pr[i][1]))); }
	coupe(i, l) {
		while (this.cab[i].length > l) { this.cab[i].pop(); }
	}
	compter() {
		let m = 0; for (const i of iter(this.cab.length)) { if (this.relie(i)) { m += 1; } }
		if (m > this.relies) { this.dit(2); }
		this.relies = m; if ((m === this.cab.length && this.attente === 0)) { this.attente = 1; this.cur = - 1; this.score += 1; this.exploit += 1; this.dit(3); this.dit(12); }
	}
	avance(c) {
		let l = this.cab[this.cur]; if (l.includes(c)) { this.coupe(this.cur, l.indexOf(c) + 1); return true; }
		if (this.relie(this.cur)) { return false; }
		for (const i of iter(this.pr.length)) { if ((i !== this.cur && this.pr[i].includes(c))) { return false; } }
		for (const i of iter(this.cab.length)) { if ((i !== this.cur && this.cab[i].includes(c))) { this.coupe(i, this.cab[i].indexOf(c)); if (this.cab[i].length < 2) { this.cab[i] = []; } } }
		l.push(c); this.dit(1); return true;
	}
	agir(a, u, v) {
		if (this.attente > 0) { return; }
		let c = this.case_(u, v);
		if (a === 1) {
			this.cur = - 1; if ((v < 220 || v > 1220)) { return; }
			for (const i of iter(this.pr.length)) { if (this.pr[i].includes(c)) { this.cab[i] = [c]; this.cur = i; } }
			for (const i of iter(this.cab.length)) { if ((this.cur < 0 && this.cab[i].includes(c))) { this.coupe(i, this.cab[i].indexOf(c) + 1); this.cur = i; } }
			if (this.cur >= 0) { this.pose += 1; this.dit(1); this.compter(); }
			return;
		}
		if (this.cur < 0) { return; }
		for (let z = 0; z < 14; z++) {
			let l = this.cab[this.cur]; let b = l[l.length - 1]; if (b === c) { break; }
			let dx = c % this.n - b % this.n; let dy = floori(c / float(this.n)) - floori(b / float(this.n)); let sx = signi(dx); let sy = signi(dy) * this.n;
			let p1 = (absi(dx) >= absi(dy) ? sx : sy); let p2 = (absi(dx) >= absi(dy) ? sy : sx);
			if (!(this.avance(b + p1))) {
				if ((p2 === 0 || !(this.avance(b + p2)))) { break; }
			}
		}
		this.compter(); if (a === 3) { this.cur = - 1; }
	}
	pas() {
		if (this.attente === 0) { return; }
		this.attente += 1;
		if (this.attente > 46) {
			this.attente = 0; this.niv += 1;
			if (this.niv >= 3) { this.niv = 2; this.dit(5); this.finir(true); }
			else { this.ouvrir(); this.dit(11); }
		}
	}
	texte() { return str(this.score) + " / 3"; }
	dessiner(d) {
		d.fond("#232a4a", "#161a33"); d.texte("ARMOIRE " + str(this.niv + 1) + " / 3", 500.0, 90.0, 84.0, "#ffffff", "#2b2140"); d.texte("Relie les prises de même couleur", 500.0, 180.0, 50.0, "#ffe15a", "#2b2140"); let t = this.taille();
		d.rect(34.0, 254.0, 932.0, 932.0, "#0f1226", 30.0, "#5a669c", 10.0); for (const i of iter(this.n * this.n)) { d.rect(50.0 + i % this.n * t + 5.0, 270.0 + floorf(i / float(this.n)) * t + 5.0, t - 10.0, t - 10.0, (this.attente === 0 ? "#2b3358" : "#3f5a4a"), 14.0); }
		for (const i of iter(this.cab.length)) {
			let l = []; for (const c of iter(this.cab[i])) { l.push(50.0 + (c % this.n + 0.5) * t); l.push(270.0 + (floorf(c / float(this.n)) + 0.5) * t); }
			if (this.cab[i].length > 1) { d.trait_(l, TEINTES[i], t * 0.36); d.trait_(l, "#ffffff44", t * 0.08); }
			else if (this.cab[i].length === 1) { d.rond(l[0], l[1], t * 0.46, "#ffffff44"); }
		}
		for (const i of iter(this.pr.length)) { for (const c of iter(this.pr[i])) { let x = 50.0 + (c % this.n + 0.5) * t; let y = 270.0 + (floorf(c / float(this.n)) + 0.5) * t; d.rond(x, y, t * 0.36, TEINTES[i], (this.relie(i) ? "#ffffff" : "#0f1226"), 7.0); d.signe(i, x, y, t * 0.17, "#ffffff"); } }
		if (this.attente > 0) { d.texte("LUMIÈRE !", 500.0, 720.0, 150.0, "#ffe15a", "#2b2140"); }
		else if (this.pose === 0) { d.texte("Trace du doigt, sans croiser", 500.0, 1290.0, 58.0, "#ffffff", "#2b2140"); }
		else { d.texte(str(this.relies) + " / " + str(this.pr.length) + " câbles", 500.0, 1290.0, 58.0, "#ffffff", "#2b2140"); }
	}
}
