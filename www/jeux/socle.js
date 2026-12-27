// Ecran de mini-jeu du telephone : presentation et entrainement, etapes (autorisations, calibration), pret, jeu, resultat. Choisit la manette demandee par le PC.
import { MODELES, el, boutons, regulier, cap } from './manettes.js';
const F = document.createElement('link'); F.rel = 'stylesheet'; F.href = '/jeux/jeux.css'; document.head.append(F);
let S = null, dire = null, J = null, manette = null, cle = '', ecartH = 0, rtt = 1e9, etapes = [], faites = new Set(), sans = {}, veille = 0, dernier = {};
export const heure = () => performance.now() + ecartH;
export function horloge(m) { const t = performance.now(), r = t - m.a; if (r < rtt * 1.15 || r < 12) { rtt = Math.min(rtt, r); ecartH = m.b - (m.a + t) / 2; } }
const caler = () => { for (let i = 0; i < 6; i++) setTimeout(() => dire({ t: 'h', a: performance.now() }), 120 * i); };

// ---------------------------------------------------------------- ecran couche : si le telephone bloque la rotation, c'est la page qui tourne
const tourne = () => J && paysage() && innerHeight > innerWidth, paysage = () => (J.manette || {}).orientation === 'paysage';
function local(e, z) { const r = z.getBoundingClientRect(); return tourne() ? { x: e.clientY - r.top, y: r.right - e.clientX } : { x: e.clientX - r.left, y: e.clientY - r.top }; }
const sens = () => { if (tourne()) return -1; const a = screen.orientation ? screen.orientation.angle : (window.orientation || 0) + 360; return a % 360 === 270 ? 1 : -1; };      // haut de l'ecran a gauche ou a droite du telephone
addEventListener('resize', () => { if (S) S.classList.toggle('tourne', !!tourne()); });

// ---------------------------------------------------------------- etapes avant « Pret »
const ETAPES = {
  gyroscope: { titre: 'Autorise les mouvements', bouton: 'Autoriser', faire: async () => cap.ouvrirMouvement(), rate: 'Refusé. Dans les réglages du navigateur, autorise « Mouvement et orientation », puis recharge la page.' },
  viser: { titre: 'Vise le milieu de la télé, puis appuie', bouton: 'Je vise le milieu', faire: async () => { cap.centrer(); return true; } },
  plat: { titre: 'Tiens ton téléphone à plat, puis appuie', bouton: 'Il est à plat', faire: async () => { cap.zeroPlateau(); return true; } },
  camera: { titre: 'Autorise la caméra', bouton: 'Autoriser', faire: async () => cap.ouvrirCamera(), rate: 'Caméra refusée. Autorise-la dans les réglages du navigateur, puis recharge la page.', passer: true },
  micro: { titre: 'Autorise le micro. Seul le volume est envoyé, jamais ta voix.', bouton: 'Autoriser', faire: async () => cap.ouvrirMicro(), rate: 'Micro refusé.', passer: true },
  silence: { titre: 'Chut ! On écoute la pièce deux secondes', bouton: 'Silence, on écoute', faire: async () => { if (!sans.micro) await cap.ecouterPiece(2000); return true; } },
  souffler: { titre: 'Souffle le plus fort possible sur le bas du téléphone', bouton: 'Je souffle !', pendant: 'Souffle, souffle, souffle !', faire: async () => sans.micro || cap.mesurerFort(), rate: 'On n\'a presque rien entendu. Approche le bas du téléphone de ta bouche et recommence.', passer: 'micro' },
  crier: { titre: 'Crie le plus fort possible', bouton: 'Je crie !', pendant: 'Crie, crie, crie !', faire: async () => sans.micro || cap.mesurerFort(), rate: 'On n\'a presque rien entendu. Approche le téléphone et recommence.', passer: 'micro' }
};
function lister() { const m = J.manette || {}, b = J.besoins || [], l = []; const g = b.includes('gyroscope') || ['VOLANT', 'POINTEUR', 'MOUVEMENT'].includes(m.type); if (g) l.push('gyroscope'); if (b.includes('camera') || m.type === 'CAMERA') l.push('camera'); if (b.includes('micro') || m.type === 'MICRO') l.push('micro', 'silence', m.mode === 'souffle' ? 'souffler' : 'crier'); if (m.type === 'POINTEUR') l.push('viser'); if (m.type === 'MOUVEMENT' && (m.mode || 'plateau') === 'plateau') l.push('plat'); if (m.etapes) l.push(...m.etapes); return l; }
let voix = null; const reveil = () => { try { voix = voix || new (window.AudioContext || window.webkitAudioContext)(); if (voix.state === 'suspended') voix.resume(); } catch { } }; addEventListener('pointerdown', reveil, { passive: true });
/** Petit bip du telephone (l'iPhone exige un premier appui) */
const jouer = (hz, ms = 60) => { if (!voix || voix.state !== 'running') return; const t = voix.currentTime, o = voix.createOscillator(), g = voix.createGain(); o.frequency.value = hz; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + ms / 1000); o.connect(g).connect(voix.destination); o.start(t); o.stop(t + ms / 1000); };
let enCours = '', rate = '';                                                // gardes hors de l'affichage : le PC peut le refaire a tout moment
const reste = () => etapes.filter(e => !faites.has(e) && !(sans.micro && ['silence', 'souffler', 'crier'].includes(e)));
function pied() {
  const P = S.querySelector('.mj-pied'), r = reste(); if (J.etape !== 'presentation' || J.spectateur) { P.replaceChildren(); return; }
  if (r.length) {
    const nom = r[0], e = ETAPES[nom], fait = enCours === nom, b = el('button', { type: 'button', className: 'gros', disabled: fait }, fait && e.pendant || e.bouton), t = el('p', { className: 'etape' }, el('b', {}, `${etapes.length - r.length + 1} / ${etapes.length}`), ' ' + (rate === nom && !fait && e.rate || e.titre));
    b.onclick = async () => { enCours = nom; rate = ''; pied(); const ok = await e.faire(); enCours = ''; if (ok) { const n = reste().length; faites.add(nom); if (reste().length < n) monter(true); } else rate = nom; pied(); };
    if (rate === nom && !fait && e.passer) { const p = el('button', { type: 'button', className: 'gros second' }, 'Jouer sans'); p.onclick = () => { sans[e.passer === true ? nom : e.passer] = true; faites.add(nom); monter(true); pied(); }; P.replaceChildren(t, b, p); return; }
    P.replaceChildren(t, b); return;
  }
  const G = J.guide;
  if (G) {                                                             // la demo : elle se fige, on lit, et tout le monde valide
    const lu = G.i >= 0, s = el('button', { type: 'button', className: 'gros', disabled: G.vu || !lu }, G.vu ? `On attend les autres (${G.vus}/${G.sur})` : lu ? 'Compris !' : 'Regarde la démo'), p = el('button', { type: 'button', className: 'saute', disabled: G.saute }, G.saute ? `Passer : ${G.sautes}/${G.sur}, il faut tout le monde` : 'Passer la démo' + (G.sautes ? ` (${G.sautes}/${G.sur})` : ''));
    s.onclick = () => dire({ t: 'guide', q: 'suite' }); p.onclick = () => dire({ t: 'guide', q: 'passer' }); P.replaceChildren(el('p', { className: 'etape guide' }, lu ? el('b', {}, `${G.i + 1} / ${G.n}`) : null, lu ? ' ' + G.texte : 'La démo est sur la télé'), s, p); return;
  }
  const b = el('button', { type: 'button', className: 'gros' + (J.pret ? ' second' : '') }, J.pret ? 'Attendez !' : 'Prêt'); b.onclick = () => dire({ t: 'pret_jeu', v: !J.pret }); const a = J.attend || []; P.replaceChildren(el('p', { className: 'etape' }, J.pret ? (a.length ? 'On attend ' + a.slice(0, 3).join(', ') + (a.length > 3 ? '...' : '') : 'C\'est parti !') : J.essai ? 'Essaie sur la télé, puis appuie sur Prêt' : 'Entraîne-toi, puis appuie sur Prêt'), b);
}

// ---------------------------------------------------------------- construction
const pion = q => el('span', { className: 'pion' }, el('img', { src: `/jeux/ui/pion_${q.symbole}.svg`, alt: '' }), q.nom ? el('b', {}, q.nom) : null);
function monter(force) {
  const c = J.code + '|' + JSON.stringify(J.manette) + '|' + J.camp; if (c === cle && !force) return; cle = c; if (manette && manette.fermer) manette.fermer(); manette = null; const Z = S.querySelector('.mj-zone'); Z.replaceChildren(); if (J.spectateur) return parier(Z);
  const m = J.manette || {}, ctx = { zone: Z, options: m, jeu: J, envoyer: o => { if (!(dernier.arret && ('c' in o || 'g' in o || 'd' in o || o.v === 1))) dire({ t: 'e', ...o }); }, heure, local, sens, sans, el, boutons, regulier, cap, modeles: MODELES, jouer, toc: () => { if (navigator.vibrate && !dernier.arret) navigator.vibrate(12); }, get etape() { return J.essai ? 'jeu' : J.etape; }, get entrainement() { return J.etape === 'presentation' && !J.essai; } };
  const pret = x => { if (cle !== c) return x.fermer && x.fermer(); manette = x; if (x.vue) x.vue(dernier); };
  if (m.ecran) import(`/jeux/${m.ecran}.js`).then(x => { if (cle === c) pret(x.creer(ctx)); }).catch(e => { console.error('ecran', m.ecran, e); }); else pret((MODELES[m.type] || MODELES.BOUTONS)(ctx));
}
function parier(Z) { Z.append(el('div', { className: 'manette choix' }, el('p', { className: 'question' }, 'Qui va gagner ? Bon pari : +1 à ton prochain dé'), el('div', { className: 'liste c1' }, ...J.duellistes.map(q => { const b = el('button', { type: 'button', className: 'valide teinte' + (J.pari === q.place ? ' pris' : '') }, el('span', {}, q.nom)); b.style.setProperty('--c', q.couleur); b.onclick = () => dire({ t: 'e', pari: q.place }); return b; })))); }
function entete() {
  const H = S.querySelector('.mj-tete'), p = J.etape === 'presentation' || J.etape === 'compte', role = J.seul ? 'Toi, seul contre tous' : J.format === 'F3' && J.adversaires[0] ? 'Tous contre ' + J.adversaires[0].nom : J.format === 'F2' ? (J.camp ? 'Équipe noire' : 'Équipe blanche') + (J.allies.length ? ', avec ' + J.allies.map(a => a.nom).join(', ') : '') : J.format === 'F4' ? 'Tous ensemble' : '';
  H.replaceChildren(el('img', { src: `/jeux/ui/pion_${J.symbole || 'rond'}.svg`, alt: 'Ton symbole', className: 'moi', hidden: !!J.spectateur }), el('div', {}, p ? el('h1', {}, J.nom) : null, p ? el('p', { className: 'regle' }, J.regle) : null, role && !J.spectateur ? el('p', { className: 'role camp' + (J.format === 'F2' ? J.camp : '') }, role) : null, el('p', { className: 'consigne' }, p || role ? '' : J.nom)), el('strong', { className: 'score' }));
}
function resultat() {
  const b = J.bilan, D = { or: 'Dé d\'or', argent: 'Dé d\'argent', bronze: 'Dé de bronze' }, coop = J.format === 'F4', eq = ['F2', 'F3'].includes(J.format); S.querySelector('.mj-fin').replaceChildren(el('div', { className: 'bulletin' }, el('small', {}, J.code === 'FIN' ? 'Bulletin final' : 'Bulletin de notes'), el('h1', {}, coop ? (J.reussite ? 'Réussi !' : 'Raté...') : b.nul && !J.reussite ? 'Personne ne gagne' : b.nul && !eq ? 'Aucun point' : eq ? (b.points === 5 ? 'Égalité' : b.points ? 'Gagné !' : 'Perdu...') : b.rang === 1 ? '1er' : b.rang + 'e'), el('p', {}, J.nom), el('ul', {}, el('li', {}, el('span', {}, J.code === 'FIN' ? 'Points au total' : 'Points'), el('b', {}, (J.code === 'FIN' ? '' : '+') + b.points)), J.code === 'FIN' ? null : el('li', {}, el('span', {}, 'Prochain tour'), el('b', { className: b.de || 'rien' }, D[b.de] || 'Pas de dé en plus'))), D[b.de] && J.code !== 'FIN' ? el('img', { className: 'prix', alt: '', src: `/jeux/ui/obj_de_${b.de}_1.webp` }) : null));
}
export function maj(j, section, envoyer) {
  const neuf = !J || J.code !== j.code || (J.etape === 'podium' && j.etape !== 'podium'), av = J; S = section; dire = envoyer; J = j;
  if (neuf) { S.innerHTML = '<div class="mj-cadre"><header class="mj-tete"></header><div class="mj-zone"></div><div class="mj-arret" hidden></div><div class="mj-fin" hidden></div><footer class="mj-pied"></footer></div>'; faites = new Set([...faites].filter(e => ['gyroscope', 'camera', 'micro', 'souffler', 'crier'].includes(e))); if (cap.mouvement.vu || cap.mouvement.tactile) faites.add('gyroscope'); etapes = lister(); cle = ''; dernier = {}; rtt = 1e9; caler(); clearInterval(veille); veille = setInterval(() => dire({ t: 'h', a: performance.now() }), 5000); }
  S.className = `mj ${paysage() ? 'paysage' : 'portrait'} e-${j.etape}${j.ia ? ' ia' : ''}`; S.classList.toggle('tourne', !!tourne()); if (!neuf) couleurs(); const jeuVu = ['presentation', 'compte', 'jeu'].includes(j.etape);
  S.querySelector('.mj-zone').hidden = !jeuVu || (j.ia && j.etape !== 'presentation'); if (neuf || !av || av.etape !== j.etape || JSON.stringify(av.allies) !== JSON.stringify(j.allies)) entete(); const rejoue = !neuf && av && (av.essai || 0) !== (j.essai || 0) && !j.spectateur; if (rejoue) { dernier = {}; couleurs(); arreter(null); entete(); } if (jeuVu) monter(j.spectateur || rejoue); const f = S.querySelector('.mj-fin'); f.hidden = jeuVu && !(j.ia && j.etape !== 'presentation');
  if (j.etape === 'podium' && j.spectateur) { const q = j.duellistes.find(d => d.place === j.gagnant), ok = q && j.pari === j.gagnant; f.replaceChildren(el('div', { className: 'bulletin' }, el('small', {}, 'Duel'), el('h1', {}, ok ? 'Bon pari !' : q ? 'Perdu...' : 'Égalité'), el('p', {}, ok ? '+1 à ton prochain dé' : q ? q.nom + ' gagne le duel' : 'Personne ne gagne'))); }
  else if (j.etape === 'podium' && j.bilan) resultat(); else if (!f.hidden) f.replaceChildren(el('div', { className: 'bulletin' }, el('h1', {}, j.ia ? 'Un robot finit pour toi' : 'Terminé !'), el('p', {}, j.ia ? 'Tu reprends la main au prochain mini-jeu.' : 'Regarde la télé')));
  if (av && av.etape !== j.etape && j.etape === 'compte') { dernier = {}; couleurs(); arreter(null); if (navigator.vibrate) navigator.vibrate([50, 80, 50]); } if (manette && manette.etape) manette.etape(j.essai ? 'jeu' : j.etape); pied(); if (j.vue && Object.keys(j.vue).length && (neuf || !av || av.etape !== j.etape || rejoue)) vue(j.vue);
}
/** Attrape, assomme, elimine, arrive : la manette est recouverte, on dit pourquoi et pour combien de temps. Le PC ignore de toute facon les appuis */
function arreter(a) {
  const A = S.querySelector('.mj-arret'), jeu = J.etape === 'jeu' || J.essai; if (!A) return; A.hidden = !a || !jeu; if (A.hidden) return A.replaceChildren();
  const b = a.s > 0 ? el('i') : null; if (b) b.style.animationDuration = a.s + 's'; A.replaceChildren(el('div', { className: 'avis' }, el('img', { className: b ? '' : 'calme', src: `/jeux/ui/obj_${b ? 'boss_crie' : 'horloge'}.webp`, alt: '' }), el('b', {}, a.texte || dernier.consigne || 'Stop !'), el('span', {}, a.s > 0 ? 'Tu ne peux pas jouer' : 'Regarde la télé'), b ? el('div', {}, b) : null));
}
function couleurs() { S.classList.toggle('alerte', !!dernier.alerte); S.classList.toggle('bravo', !!dernier.bravo); S.classList.toggle('sorti', !!dernier.sorti); }      // chaque message d'etat refait la page : on garde ce que le jeu a dit
export function vue(v) {
  if (!S || !J) return; dernier = { ...dernier, ...v }; delete dernier.effacer; delete dernier.reprendre; if ('score' in v) S.querySelector('.score').textContent = v.texte_score || Math.round(v.score); if ('grand' in v) S.querySelector('.score').textContent = v.grand; if ('consigne' in v) S.querySelector('.consigne').textContent = v.consigne || ''; couleurs(); if ('arret' in v) { arreter(v.arret); if (v.arret && navigator.vibrate) navigator.vibrate(v.arret.s > 0 ? [120, 60, 120] : 60); }
  if (v.sorti) { S.querySelector('.consigne').textContent = v.consigne || 'Éliminé ! Regarde la fin.'; } if (manette && manette.vue) manette.vue(v);
}
export function fermer() { if (!J) return; if (manette && manette.fermer) manette.fermer(); manette = null; J = null; cle = ''; clearInterval(veille); cap.fermerCamera(); cap.fermerMicro(); faites.delete('camera'); faites.delete('micro'); faites.delete('silence'); if (S) S.replaceChildren(); }
/** Petit son du telephone (jeux ou l'ecran est le terrain) */
