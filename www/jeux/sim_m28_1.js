// Fichier genere par outils/sims.py a partir de godot/minijeux/sims/m28_1.gd : ne pas modifier
import { Sim, absi, absf, mini, maxi, minf, maxf, clampi, clampf, floorf, floori, ceili, roundi, signf, signi, lerpf, sqrt, sin, cos, int, float, str, PI, TAU, ote, iter, L, H } from './sim.js';
const TROUS = [[500, 1210, 500, 290, [[330, 700, 340, 46]], [], [], []], [240, 1210, 760, 290, [[60, 760, 430, 46]], [[720, 980, 62]], [], []], [760, 1210, 240, 290, [[510, 760, 430, 46]], [[280, 980, 62]], [], []], [190, 1210, 810, 270, [[60, 910, 610, 46], [330, 560, 610, 46]], [], [], []], [500, 1220, 500, 280, [[400, 470, 200, 46]], [[250, 820, 70], [750, 820, 70], [500, 660, 62]], [[60, 420, 250, 200], [690, 420, 250, 200]], []], [180, 1200, 820, 1150, [[477, 640, 46, 700]], [[500, 300, 56]], [[60, 420, 260, 190]], []], [500, 1230, 500, 270, [[60, 620, 320, 46], [620, 620, 320, 46]], [], [], [170, 710, 900, 120, 56]], [190, 1220, 500, 280, [[330, 420, 46, 300], [624, 420, 46, 300], [330, 1010, 610, 46]], [], [[720, 420, 220, 300]], [60, 560, 830, 120, 56]], [810, 1220, 200, 280, [[60, 960, 560, 46], [380, 640, 560, 46], [380, 330, 46, 190]], [[680, 420, 60]], [], []]];
const RB = 27.0;
export default class extends Sim {
	constructor() {
		super();
		this.bx = 0.0;
		this.by = 0.0;
		this.vx = 0.0;
		this.vy = 0.0;
		this.coups = 0;
		this.tire = 0;
		this.tx0 = 0;
		this.ty0 = 0;
		this.tx1 = 0;
		this.ty1 = 0;
		this.ag = 0.0;
		this.entre = 0;
		this.tn = 0;
	}
	trou() { return TROUS[this.tn]; }
	debut() { this.tn = (this.manche % 3) * 3 + this.hasard(3); let t = this.trou(); this.bx = float(t[0]); this.by = float(t[1]); this.agrafe(); }
	agrafe() {
		let a = this.trou()[7]; if (a.length > 0) { let l = a[1] - a[0]; let p = (this.k * 4 + this.graine) % (l * 2); this.ag = float(a[0] + ((p < l ? p : l * 2 - p))); }
	}
	bouge() { return absf(this.vx) + absf(this.vy) > 0.0; }
	agir(a, u, v) {
		if (this.entre > 0) { return; }
		if ((a === 1 && !(this.bouge()))) { this.tire = 1; this.tx0 = u; this.ty0 = v; this.tx1 = u; this.ty1 = v; }
		else if ((this.tire === 1 && a === 2)) { this.tx1 = u; this.ty1 = v; }
		else if ((this.tire === 1 && a === 3)) {
			this.tire = 0;
			let dx = float(this.tx0 - this.tx1); let dy = float(this.ty0 - this.ty1); let l = sqrt(dx * dx + dy * dy); if (l < 34.0) { return; }
			let f = minf(l, 480.0) * 0.082 / float(l); this.vx = dx * f; this.vy = dy * f; this.coups += 1; this.dit(1); this.dit(10);
		}
	}
	boite(x, y, l, h) {
		let px = clampf(this.bx, x, x + l); let py = clampf(this.by, y, y + h); let dx = this.bx - px; let dy = this.by - py; let d2 = dx * dx + dy * dy;
		if (d2 >= RB * RB) { return; }
		if (d2 < 0.0001) {
			if (this.by < y + h / 2.0) { this.by = y - RB; this.vy = - absf(this.vy); }
			else { this.by = y + h + RB; this.vy = absf(this.vy); }
			return;
		}
		let d = sqrt(d2); let nx = dx / float(d); let ny = dy / float(d); this.bx = px + nx * RB; this.by = py + ny * RB; let n = this.vx * nx + this.vy * ny;
		if (n < 0.0) { this.vx -= 1.82 * n * nx; this.vy -= 1.82 * n * ny; if (n < - 2.0) { this.dit(11); } }
	}
	pas() {
		this.agrafe(); if ((this.k >= 1500 && this.entre === 0)) { this.finir(false); return; }
		let t = this.trou();
		if (this.entre > 0) {
			this.entre += 1; this.bx += (t[2] - this.bx) * 0.3; this.by += (t[3] - this.by) * 0.3;
			if (this.entre > 26) { this.score = maxi(12, 100 - 12 * (this.coups - 1) - int(this.k / 200.0)); if (this.coups === 1) { this.exploit += 1; } }
			if (this.entre > 26) { this.finir(true); }
			return;
		}
		if (!(this.bouge())) {
			if (t[7].length > 0) { this.boite(this.ag, float(t[7][2]), float(t[7][3]), float(t[7][4])); }
			return;
		}
		for (let i = 0; i < 4; i++) {
			this.bx += this.vx / 4.0; this.by += this.vy / 4.0;
			if (this.bx < 60.0 + RB) { this.bx = 60.0 + RB; this.vx = absf(this.vx) * 0.82; this.dit(11); }
			if (this.bx > 940.0 - RB) { this.bx = 940.0 - RB; this.vx = - absf(this.vx) * 0.82; this.dit(11); }
			if (this.by < 120.0 + RB) { this.by = 120.0 + RB; this.vy = absf(this.vy) * 0.82; this.dit(11); }
			if (this.by > 1340.0 - RB) { this.by = 1340.0 - RB; this.vy = - absf(this.vy) * 0.82; this.dit(11); }
			for (const m of iter(t[4])) { this.boite(float(m[0]), float(m[1]), float(m[2]), float(m[3])); }
			if (t[7].length > 0) { this.boite(this.ag, float(t[7][2]), float(t[7][3]), float(t[7][4])); }
			for (const r of iter(t[5])) {
				let dx = this.bx - r[0]; let dy = this.by - r[1]; let d = sqrt(dx * dx + dy * dy); let q = r[2] + RB;
				if ((d < q && d > 0.01)) { let nx = dx / float(d); let ny = dy / float(d); this.bx = r[0] + nx * q; this.by = r[1] + ny * q; let n = this.vx * nx + this.vy * ny; if (n < 0.0) { this.vx -= 1.95 * n * nx; this.vy -= 1.95 * n * ny; this.dit(11); } }
			}
			let ex = t[2] - this.bx; let ey = t[3] - this.by; let e2 = ex * ex + ey * ey; let v2 = this.vx * this.vx + this.vy * this.vy;
			if (e2 < 46.0 * 46.0) {
				if ((e2 < 30.0 * 30.0 && v2 < 330.0)) { this.entre = 1; this.vx = 0.0; this.vy = 0.0; this.dit(2); this.dit(12); return; }
				this.vx += ex * 0.018; this.vy += ey * 0.018;
			}
		}
		let fr = 0.979; for (const s of iter(t[6])) { if ((this.bx > s[0] && this.bx < s[0] + s[2] && this.by > s[1] && this.by < s[1] + s[3])) { fr = 0.915; } }
		this.vx *= fr; this.vy *= fr; if (this.vx * this.vx + this.vy * this.vy < 0.12) { this.vx = 0.0; this.vy = 0.0; }
	}
	texte() { return str(this.coups) + ((this.coups > 1 ? " coups" : " coup")); }
	dessiner(d) {
		d.fond("#a9713f", "#8a5a30"); for (let i = 0; i < 9; i++) { d.rect(- 400.0, i * 180.0 - 60.0, 1800.0, 6.0, "#00000014"); }
		let t = this.trou(); d.rect(44.0, 118.0, 912.0, 1252.0, "#2b214055", 40.0); d.rect(44.0, 104.0, 912.0, 1252.0, "#3f9e6a", 40.0, "#2b2140", 14.0); for (let i = 0; i < 6; i++) { d.rect(62.0, 122.0 + i * 204.0, 876.0, 102.0, "#ffffff12"); }
		for (const s of iter(t[6])) {
			d.rect(float(s[0]), float(s[1]), float(s[2]), float(s[3]), "#bfe3f2", 20.0, "#7fb4cf", 7.0);
			for (const i of iter(int(s[2] / 50.0))) { for (const j of iter(int(s[3] / 50.0))) { d.rond(s[0] + 28.0 + i * 50.0, s[1] + 28.0 + j * 50.0, 17.0, "#e9f7fd"); } }
		}
		d.rond(float(t[2]), float(t[3]), 42.0, "#1f1630", "#ffffff", 7.0); d.rect(t[2] - 5.0, t[3] - 150.0, 10.0, 150.0, "#fffaf0", 4.0, "#2b2140", 5.0); d.poly([t[2] + 4.0, t[3] - 150.0, t[2] + 86.0, t[3] - 120.0, t[2] + 4.0, t[3] - 90.0], "#e23a4a", "#2b2140", 6.0);
		for (const m of iter(t[4])) {
			let h = m[2] > m[3]; d.rect(m[0] + 4.0, m[1] + 10.0, float(m[2]), float(m[3]), "#2b214044", 8.0); d.rect(float(m[0]), float(m[1]), float(m[2]), float(m[3]), "#ffd24a", 8.0, "#2b2140", 8.0);
			for (const i of iter(int(maxi(m[2], m[3]) / 24.0))) {
				if (h) { d.rect(m[0] + 14.0 + i * 24.0, m[1] + 4.0, 5.0, (i % 5 === 0 ? 20.0 : 12.0), "#2b2140"); }
				else { d.rect(m[0] + 4.0, m[1] + 14.0 + i * 24.0, (i % 5 === 0 ? 20.0 : 12.0), 5.0, "#2b2140"); }
			}
		}
		for (const r of iter(t[5])) { d.rond(r[0] + 4.0, r[1] + 10.0, float(r[2]), "#2b214044"); d.rond(float(r[0]), float(r[1]), float(r[2]), "#ffffff", "#2b2140", 8.0); d.rond(float(r[0]), float(r[1]), r[2] - 16.0, "#6b3f22"); d.ovale(r[0] - 12.0, r[1] - 14.0, 16.0, 9.0, "#a4683f"); }
		if (t[7].length > 0) { let a = t[7]; d.rect(this.ag, a[2] + 8.0, float(a[3]), float(a[4]), "#2b214044", 14.0); d.rect(this.ag, float(a[2]), float(a[3]), float(a[4]), "#e23a4a", 16.0, "#2b2140", 8.0); d.rect(this.ag + 14.0, a[2] + 10.0, a[3] - 28.0, 12.0, "#ffffff88", 6.0); }
		if (this.tire === 1) {
			let dx = float(this.tx0 - this.tx1); let dy = float(this.ty0 - this.ty1); let l = sqrt(dx * dx + dy * dy);
			if (l > 34.0) {
				let f = minf(l, 480.0) / 480.0; let ux = dx / float(l); let uy = dy / float(l); for (let i = 0; i < 9; i++) { if (i < 2 + f * 8.0) { d.rond(this.bx + ux * (54.0 + i * 38.0), this.by + uy * (54.0 + i * 38.0), 13.0 - i * 0.8, (f < 0.6 ? "#ffffff" : (f < 0.88 ? "#ffe15a" : "#ff6b6b")), "#2b2140", 4.0); } }
			}
		}
		let e = 1.0 - minf(1.0, this.entre / 14.0) * 0.6; d.ovale(this.bx + 4.0, this.by + 10.0, RB * e, RB * 0.8 * e, "#2b214055"); d.rond(this.bx, this.by, RB * e, "#ffffff", "#2b2140", 6.0);
		if (this.entre > 0) { d.texte((this.coups === 1 ? "EN UN COUP !" : "DEDANS !"), 500.0, 720.0, 130.0, "#ffe15a", "#2b2140"); }
		else if ((this.coups === 0 && this.tire === 0)) { d.texte("Tire en arrière, puis lâche", 500.0, 1050.0, 62.0, "#ffffff", "#2b2140"); }
		d.texte("TROU " + str(this.manche % 3 + 1), 200.0, 52.0, 60.0, "#ffffff", "#2b2140"); d.texte(this.texte(), 520.0, 52.0, 60.0, "#ffe15a", "#2b2140"); let r = maxi(0, 25 - int(this.k / 60.0)); d.texte(str(r) + " s", 850.0, 52.0, 60.0, (r > 5 ? "#ffffff" : "#ff6b6b"), "#2b2140");
	}
}
