// « Essayer sans PC » : un faux PC dans le telephone. Il rejoue ce que le vrai jeu envoie (demo.json, enregistre par outils/demo.cjs), sans reseau et sans regle : juste de quoi essayer les manettes.
import D from './demo.json';
const copie = o => JSON.parse(JSON.stringify(o)), ATTENTE = { compte: 3200, jeu: 16000, podium: 6000 };
export class Demo {
  constructor() { this.readyState = 0; this.config = null; this.pret = false; this.jeu = null; this.tour = null; this.n = 0; this.minuteries = new Set(); this.garde = localStorage.getItem('upg_jeton'); this.apres(60, () => { this.readyState = 1; if (this.onopen) this.onopen({}); }); }
  apres(ms, f) { const m = setTimeout(() => { this.minuteries.delete(m); f(); }, ms); this.minuteries.add(m); }
  dire(m) { if (this.readyState === 1 && this.onmessage) this.onmessage({ data: JSON.stringify(m) }); }
  close() { this.readyState = 3; for (const m of this.minuteries) clearTimeout(m); if (this.garde !== null) localStorage.setItem('upg_jeton', this.garde); }
  etat() { const c = this.config; this.dire({ ...copie(D.etat), phase: this.tour || this.jeu ? 'partie' : 'salon', pret: this.pret, nom: c.nom, teinte: c.teinte, prises: [], prets: this.pret ? 1 : 0, total: 1, attend: [], candidats: this.tour || this.jeu ? null : [{ place: 0, nom: c.nom || 'Toi', couleur: (D.salut.catalogue.teintes[c.teinte] || {}).hex || D.salut.couleur, pret: this.pret, cfg: c }], tour: this.tour, jeu: this.jeu }); }
  send(texte) {
    const m = JSON.parse(texte), nom = () => this.config.nom || 'Toi';
    if (m.t === 'ping') return this.dire({ t: 'pong' });
    if (m.t === 'h') return this.dire({ t: 'h', a: m.a, b: m.a });
    if (m.t === 'bonjour') { this.config = { ...copie(D.salut.config), ...(m.config || {}) }; this.dire({ ...copie(D.salut), jeton: '', config: this.config }); if (this.garde !== null) localStorage.setItem('upg_jeton', this.garde); return this.etat(); }
    if (m.t === 'profil' && !this.pret) { this.config = { ...this.config, ...m.config }; return this.etat(); }
    if (m.t === 'pret') { if (this.tour || this.jeu) return; this.pret = !!m.v; this.etat(); if (this.pret) this.apres(1800, () => { if (this.pret) { this.tour = { moi: true, nom: nom(), quoi: 'lancer', des: ['normal'] }; this.etat(); } }); return; }
    if (m.t === 'lancer' && this.tour && this.tour.quoi === 'lancer') {
      const v = 1 + Math.floor(Math.random() * 6); this.tour = { ...this.tour, quoi: 'roule' }; this.etat();
      this.apres(1300, () => { this.tour = { ...this.tour, quoi: 'resultat', valeurs: [v], total: v }; this.etat(); }); return this.apres(3600, () => { this.tour = null; this.etape('essai'); });
    }
    if (m.t === 'pret_jeu' && m.v && this.jeu && this.jeu.etape === 'presentation' && !this.jeu.pret) { this.jeu = { ...this.jeu, pret: true, attend: [] }; this.etat(); this.apres(700, () => this.etape('compte')); }
  }
  /** essai libre, compte a rebours, jeu, resultat, puis le mini-jeu suivant */
  etape(e) {
    const j = copie(D.jeux[this.n % D.jeux.length][e]), v = j.vue || {}; if (v.fin) v.fin = performance.now() + (e === 'essai' ? 600 : v.duree || 15) * 1000; j.attend = []; this.jeu = j; this.etat();
    const suite = { compte: 'jeu', jeu: 'podium' }[e]; if (suite) this.apres(ATTENTE[e], () => this.etape(suite)); if (e === 'podium') this.apres(ATTENTE.podium, () => { this.n++; this.jeu = null; this.etape('essai'); });
  }
}
