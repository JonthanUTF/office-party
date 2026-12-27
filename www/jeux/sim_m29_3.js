// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m29_3.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const RAYONS = [42.0, 53.0, 67.0, 82.0, 100.0, 119.0, 140.0, 162.0, 188.0, 218.0];
const XG = 60.0;
const XD = 940.0;
const YB = 1330.0;
const YH = 330.0;
export default class extends Sim {
	constructor() {
		super();
		this.px = [];
		this.py = [];
		this.ox = [];
		this.oy = [];
		this.nv = [];
		this.age = [];
		this.an = [];
		this.paires = [];
		this.main_ = 0;
		this.suivant = 0;
		this.mx = 500.0;
		this.repos = 0;
		this.trop = 0;
		this.plus_gros = 0;
		this.laches = 0;
		this.pop = [];
	}
	debut() { this.main_ = this.hasard(4); this.suivant = this.hasard(5); }
	agir(a, u, _v) {
		this.mx = clampf(float(u), XG + RAYONS[this.main_], XD - RAYONS[this.main_]);
		if ((a === 3 && this.repos === 0)) { this.ajoute(this.mx, 190.0, this.main_, 5.0); this.laches += 1; this.main_ = this.suivant; this.suivant = this.hasard(5); this.repos = 26; this.dit(1); this.dit(10); }
	}
	ajoute(x, y, n, vy) { this.px.push(x); this.py.push(y); this.ox.push(x); this.oy.push(y - vy); this.nv.push(n); this.age.push(0); this.an.push((this.laches * 47) % 40 - 20.0); }
	enleve(i) { ote(this.px, i); ote(this.py, i); ote(this.ox, i); ote(this.oy, i); ote(this.nv, i); ote(this.age, i); ote(this.an, i); }
	voisins() {
		this.paires = []; let n = this.px.length;
		for (const i of iter(n)) {
			let x = this.px[i]; let y = this.py[i]; let r = RAYONS[this.nv[i]] + 26.0;
			for (let j = i + 1, _fj = n; j < _fj; j += 1) {
				let q = r + RAYONS[this.nv[j]]; let dx = this.px[j] - x; if ((dx > q || dx < - q)) { continue; }
				let dy = this.py[j] - y; if ((dy > q || dy < - q)) { continue; }
				this.paires.push([i, j]);
			}
		}
	}
	fusionne(i, j) {
		let x = (this.px[i] + this.px[j]) / 2.0; let y = (this.py[i] + this.py[j]) / 2.0; let n = this.nv[i] + 1; this.enleve(j); this.enleve(i); this.pop.push([x, y, RAYONS[mini(n, 9)], this.k]); if (this.pop.length > 6) { ote(this.pop, 0); }
		if (n > 9) { this.score += 100; this.exploit += 1; this.dit(3); this.dit(30); return; }
		this.score += int((n + 1) * (n + 2) / 2.0); this.ajoute(clampf(x, XG + RAYONS[n], XD - RAYONS[n]), minf(y, YB - RAYONS[n]), n, 0.0); this.plus_gros = maxi(this.plus_gros, n); if (n >= 6) { this.exploit += 1; }
		this.dit((n < 7 ? 2 : 3)); this.dit(20 + n);
	}
	pas() {
		if (this.repos > 0) { this.repos -= 1; }
		if ((this.k % 2 === 1 || this.px.length === 0)) { return; }
		let n = this.px.length;
		for (const i of iter(n)) {
			let x = this.px[i]; let y = this.py[i]; let vx = clampf((x - this.ox[i]) * 0.95, - 34.0, 34.0); let vy = clampf((y - this.oy[i]) * 0.97, - 34.0, 34.0); this.ox[i] = x; this.oy[i] = y; this.px[i] = x + vx; this.py[i] = y + vy + 1.9; this.age[i] += 1;
		}
		if ((this.k % 4 === 0 || this.paires.length === 0)) { this.voisins(); }
		for (let z = 0; z < 4; z++) {
			for (const q of iter(this.paires)) {
				let i = q[0]; let j = q[1]; let dx = this.px[j] - this.px[i]; let dy = this.py[j] - this.py[i]; let r = RAYONS[this.nv[i]] + RAYONS[this.nv[j]]; let d2 = dx * dx + dy * dy;
				if (d2 >= r * r) { continue; }
				if (this.nv[i] === this.nv[j]) { this.fusionne(i, j); this.voisins(); return; }
				let d = sqrt(d2); if (d < 0.5) { d = 0.5; dx = 0.5; }
				let mi = r - d; let a = RAYONS[this.nv[j]] / float(r); let ux = dx / float(d) * mi * 0.9; let uy = dy / float(d) * mi * 0.9; this.px[i] -= ux * a; this.py[i] -= uy * a; this.px[j] += ux * (1.0 - a); this.py[j] += uy * (1.0 - a);
			}
			for (const i of iter(n)) {
				let r = RAYONS[this.nv[i]]; if (this.px[i] < XG + r) { this.px[i] = XG + r; }
				if (this.px[i] > XD - r) { this.px[i] = XD - r; }
				if (this.py[i] > YB - r) { this.py[i] = YB - r; this.ox[i] += (this.px[i] - this.ox[i]) * 0.08; }
			}
		}
		let haut = false;
		for (const i of iter(n)) { this.an[i] += (this.px[i] - this.ox[i]) / float(RAYONS[this.nv[i]]) * 57.3; if ((this.age[i] > 40 && this.py[i] - RAYONS[this.nv[i]] < YH)) { haut = true; } }
		this.trop = (haut ? this.trop + 1 : 0); if (this.trop > 45) { this.dit(4); this.dit(11); this.finir(false); }
	}
	texte() { return str(this.score); }
	dessiner(d) {
		d.fond("#f2a7c3", "#c96f9a"); d.rect(XG - 34.0, 250.0, XD - XG + 68.0, YB - 216.0, "#fff6e4", 44.0, "#2b2140", 14.0); d.rect(XG - 34.0, 236.0, XD - XG + 68.0, 40.0, "#f2a7c3"); d.pointille(XG, YH, XD, YH, ((this.trop > 0 && int(d.t * 8.0) % 2 === 0) ? "#e23a4a" : "#e23a4a66"), 8.0);
		d.pointille(this.mx, 260.0, this.mx, YB - 10.0, "#2b214022", 6.0);
		for (const i of iter(this.px.length)) { let r = RAYONS[this.nv[i]]; let b = (this.k % 2 === 0 ? 0.5 : 1.0); d.tourner(this.ox[i] + (this.px[i] - this.ox[i]) * b, this.oy[i] + (this.py[i] - this.oy[i]) * b, this.an[i]); d.image("fus_" + str(this.nv[i]), 0.0, 0.0, r * 2.0, r * 2.0); d.fin(); }
		for (const q of iter(this.pop)) { let u = (this.k - q[3]) / 16.0; if (u < 1.0) { d.rond(q[0], q[1], q[2] * (1.0 + u * 0.5), "#ffffff00", "#ffffff", 16.0 * (1.0 - u) + 1.0); } }
		let e = 1.0 - minf(1.0, this.repos / 26.0) * 0.5; d.image("fus_" + str(this.main_), this.mx, 190.0, RAYONS[this.main_] * 2.0 * e, RAYONS[this.main_] * 2.0 * e);
		d.texte(str(this.score), 500.0, 66.0, 100.0, "#ffffff", "#2b2140"); d.texte("Après", 850.0, 34.0, 38.0, "#ffffff", "#2b2140"); d.image("fus_" + str(this.suivant), 850.0, 104.0, 92.0, 92.0);
		if (this.laches === 0) { d.texte("Glisse, puis lâche", 500.0, 760.0, 70.0, "#ffffff", "#2b2140"); d.texte("Deux têtes pareilles fusionnent", 500.0, 850.0, 50.0, "#ffffff", "#2b2140"); }
		if (this.trop > 0) { d.texte("ÇA DÉBORDE !", 500.0, 420.0, 90.0, "#e23a4a", "#ffffff"); }
	}
}
