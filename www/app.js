// Telephone : envoie des entrees, affiche ce que dit le PC. Ne decide de rien (docs/PROTOCOLE.md).
let moi = -1;      // ma place
const $ = id => document.getElementById(id), T = (await fetch('/textes.json').then(r => r.json())).telephone;
const lire = k => { try { return JSON.parse(localStorage.getItem('upg_' + k)); } catch { return null; } }, garder = (k, v) => { try { localStorage.setItem('upg_' + k, JSON.stringify(v)); } catch { } };
let ws = null, cat = null, cfg = null, etat = null, onglet = 'profil', apercu = null, vu = 0, essai = 0, stop = false, attenteEnvoi = 0, minuterie = 0, sonde = 0;

$('vue_ko').textContent = T.modele_ko; $('niv_lbl').textContent = T.difficulte; $('cv_titre').textContent = T.cv_titre; $('rubriques').prepend(...T.cv.map(([a, b]) => { const p = document.createElement('p'), s = document.createElement('span'), g = document.createElement('strong'); s.textContent = a; g.textContent = b; p.append(s, g); return p; })); $('modifier').textContent = T.modifier; $('coucou').textContent = T.coucou; $('nom').placeholder = T.nom_aide; $('nom').setAttribute('aria-label', T.nom);
function ecran(nom) { for (const n of ['message', 'dossier']) $(n).hidden = n !== nom; if (apercu) apercu.montrer(nom === 'dossier' && $('carte').hidden); }
function message(titre, texte, bouton, action) { $('msg').textContent = titre; $('msg_txt').textContent = texte || ''; $('msg_btn').hidden = !bouton; $('msg_btn').textContent = bouton || ''; $('msg_btn').onclick = action || null; ecran('message'); }
const envoyer = m => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); };

// ---------------------------------------------------------------- connexion
function connecter() {
  clearTimeout(minuterie); stop = false; if (ws) { ws.onclose = ws.onmessage = null; ws.close(); }
  const s = ws = window.NATIF ? window.NATIF.prise() : new WebSocket(`wss://${location.host}/ws`); vu = Date.now();
  s.onopen = () => { essai = 0; envoyer({ t: 'bonjour', v: 1, jeton: lire('jeton') || '', config: cfg || lire('config') }); };
  s.onmessage = e => { vu = Date.now(); recevoir(JSON.parse(e.data)); };
  s.onclose = () => { if (stop || s !== ws) return; ws = null; if (!etat || essai > 0) message(etat ? T.perdu : T.connexion); essai++; minuterie = setTimeout(connecter, Math.min(3000, 300 * essai)); };
}
setInterval(() => { if (!ws || ws.readyState !== 1) return; if (Date.now() - vu > 7000) { const s = ws; ws = null; s.onclose = s.onmessage = null; s.close(); message(T.perdu); return connecter(); } envoyer({ t: 'ping' }); }, 2500);
document.addEventListener('visibilitychange', () => { if (document.hidden || stop) return; eveil(); if (!ws || ws.readyState > 1) return connecter(); const t = Date.now(); envoyer({ t: 'ping' }); clearTimeout(sonde); sonde = setTimeout(() => { if (vu < t && !stop) connecter(); }, 1500); });
let verrou = null; async function eveil() { try { if (navigator.wakeLock && !document.hidden && (!verrou || verrou.released)) verrou = await navigator.wakeLock.request('screen'); } catch { } }
document.addEventListener('pointerdown', eveil, { once: true });

// ---------------------------------------------------------------- jamais de zoom (iPhone : un double appui agrandissait la page, sans retour possible)
const bloquer = e => { if (e.cancelable) e.preventDefault(); }; for (const g of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(g, bloquer, { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || (e.scale && e.scale !== 1)) bloquer(e); }, { passive: false });
let toucheA = 0, toucheX = 0, toucheY = 0; document.addEventListener('touchend', e => { const t = e.changedTouches[0], d = e.timeStamp - toucheA, pres = Math.hypot(t.clientX - toucheX, t.clientY - toucheY) < 60; toucheA = e.timeStamp; toucheX = t.clientX; toucheY = t.clientY; if (d < 400 && pres && !(e.target.closest && e.target.closest('button,input,a'))) bloquer(e); }, { passive: false });
/** Agrandie malgre tout (reglage du telephone) : on remet la page a sa taille */
let remise = 0; if (window.visualViewport) visualViewport.addEventListener('resize', () => { clearTimeout(remise); if (visualViewport.scale > 1.02) remise = setTimeout(() => { const v = document.querySelector('meta[name=viewport]'), c = v.content; v.content = 'width=device-width,initial-scale=1,maximum-scale=1.0001'; requestAnimationFrame(() => { v.content = c; scrollTo(0, 0); }); }, 120); });
// ---------------------------------------------------------------- valider : un petit son et une vibration, seulement sur les boutons qui valident. Aucun son pendant un mini-jeu (que des vibrations)
let son = null; function valider() {
  if (navigator.vibrate) navigator.vibrate(18);
  try { son = son || new (window.AudioContext || window.webkitAudioContext)(); if (son.state === 'suspended') son.resume(); const t = son.currentTime; for (const [d, f] of [[0, 660], [.07, 990]]) { const o = son.createOscillator(), g = son.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + d); g.gain.exponentialRampToValueAtTime(.16, t + d + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d + .16); o.connect(g).connect(son.destination); o.start(t + d); o.stop(t + d + .18); } } catch { }
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b && (b.matches('.valide, #passer') || (b.matches('.gros') && !b.closest('.mj-zone')))) valider(); }, true);

// ---------------------------------------------------------------- sa couleur : cheveux, tenue, telephone. Unique : le PC tranche si deux joueurs veulent la meme
const peindrePage = hex => { const st = document.documentElement.style, [r, v, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); st.setProperty('--place', hex); st.setProperty('--sur', r * .3 + v * .59 + b * .11 > 160 ? '#2b2140' : '#fff'); };
const estVeste = t => !!cat.outfit.find(o => o.id === t)?.veste, couleursDe = (q, t) => ({ hair: q.cheveux, top: estVeste(t) ? '#fafaf7' : q.hex, jacket: q.hex, tie: estVeste(t) ? q.hex : '#fafaf7', pants: '#2f3550', skirt: q.fonce });
function habiller() { const q = cat.teintes[cfg.teinte]; if (!q) return; cfg.colors = couleursDe(q, cfg.outfit); peindrePage(q.hex); }
let choisiA = 0; function couleurDuPC(avant) {
  if (etat.teinte !== undefined && etat.teinte !== cfg.teinte && Date.now() - choisiA > 900) { cfg.teinte = etat.teinte; habiller(); garder('config', cfg); panneau(); }
  else if (avant && JSON.stringify(avant.prises) !== JSON.stringify(etat.prises) && !etat.pret && $('couleurs')) griser();
}
const griser = () => [...$('couleurs').children].forEach((b, i) => { b.disabled = (etat && etat.prises || []).includes(i); });
function recevoir(m) {
  if (m.t === 'attente') return message(T.pc_absent);
  if (m.t === 'refus') {
    stop = true; if (m.raison === 'exclu') garder('jeton', '');
    return message(T.refus[m.raison] || m.raison, T[m.raison], m.raison === 'ailleurs' ? T.reprendre_ici : T.reessayer, () => { message(T.connexion); connecter(); });
  }
  if (m.t === 'salut') { moi = m.place;
    cat = m.catalogue; const meme = cfg && etat; cfg = m.config; garder('jeton', m.jeton); garder('config', cfg);
    peindrePage(m.couleur);
    $('numero').textContent = `${T.candidat} ${m.place + 1}`; $('nom').maxLength = cat.nom_max; $('nom').value = cfg.nom;
    if (!meme) { onglets(); chargerApercu(); } panneau(); montrer();
  }
  if (m.t === 'etat') { const avant = etat; etat = m; if (cat) couleurDuPC(avant); if (cat && cfg && (avant && avant.mode) !== m.mode) montrer(); if (cat) { etape(avant); minijeu(m); passer(m); legende(m); carte(m); } }
  if (m.t === 'equipe') { gens = m.l; if (c3) c3.equipe(gens, moi); }
  if (m.t === 'carte') { plans = m; if (c3) c3.maj(m); else prevoirCarte(); if (etat && cat) carte(etat); }
  if (m.t === 'vue' && mj) mj.vue(m.v);
  if (m.t === 'h' && mj) mj.horloge(m);
}
// ---------------------------------------------------------------- legende des cases, a tout moment du plateau (couleurs et dessins : case_plateau.gd)
const CASES = {'promotion': ['#2f9e5b', '+%d'], 'retrogradation': ['#e23a4a', '-%d'], 'raccourci': ['#2c86d8', 'raccourci'], 'denonciation': ['#d8362f', 'denonciation'], 'convocation': ['#4257c9', 'convocation'], 'banane': ['#d99a12', 'banane'], 'vote': ['#2b2440', 'vote'], 'duel': ['#e0559a', 'duel'], 'mutation': ['#7d52c4', 'mutation'], 'foule': ['#f0823a', 'foule'], 'chien': ['#b9792a', 'chien'], 'restructuration': ['#26a3a0', 'restructuration'], 'plan_social': ['#3b3550', 'plan_social'], 'porte': ['#8c1f38', 'porte'], 'epreuve': ['#b3121f', 'epreuve'], 'sortie': ['#f6c448', 'sortie'], 'pousse': ['#e8792e', '+%d'], 'saisie': ['#f0823a', 'saisie'], 'colonnes': ['#7d52c4', 'mutation'], 'sens': ['#26a3a0', 'sens'], 'reunion': ['#2c86d8', 'reunion'], 'zero': ['#3b3550', 'zero'], 'fisc': ['#8c1f38', 'fisc']};
let legendeDe = '';
function legende(m) { if (legendeDe !== m.mode) { legendeDe = m.mode; listerCases(m.mode === 'chiffres' ? T.cases_chiffres : T.cases); } $('cases_btn').hidden = !(m.phase === 'partie' && m.mode !== 'travail' && !m.pause && !m.jeu && !(m.tour && m.tour.quoi === 'fin') && !(m.tour && m.tour.moi && m.tour.quoi !== 'evenement') && !(m.tour && m.tour.quoi === 'vote')); if ($('cases_btn').hidden) $('cases').hidden = true; mesChiffres(m); }
/** « La course aux chiffres » : l'onglet « Mes chiffres » ; les dix chiffres, a qui ils sont, et qui mene */
let dernierReleve = '';
function mesChiffres(m) {
  const r = m.releve, B = $('chiffres_btn'); B.hidden = !r || $('cases_btn').hidden; if (B.hidden) $('chiffres').hidden = true; if (!r) return;
  const cle = JSON.stringify([r, moi]); if (cle === dernierReleve) return; dernierReleve = cle; const C = T.mes_chiffres, combien = {}; for (const p of r.a) if (p >= 0) combien[p] = (combien[p] || 0) + 1;
  const n = combien[moi] || 0, max = Math.max(0, ...Object.values(combien)), tete = Object.keys(combien).filter(p => combien[p] === max && +p !== moi), nom = p => r.noms[p][0];
  const suite = !max ? C.aucun : n === max ? (!tete.length ? C.seul : tete.length === 1 ? C.egal.replace('%s', nom(tete[0])).replace('%d', max) : C.egaux.replace('%d', tete.length + 1)) : tete.length === 1 ? C.mene.replace('%s', nom(tete[0])).replace('%d', max) : C.menent.replace('%s', tete.length === 2 ? tete.map(nom).join(C.et) : C.joueurs.replace('%d', tete.length)).replace('%d', max);
  $('chiffres').querySelector('h1').textContent = C.titre; $('chiffres').querySelector('p').textContent = max ? (n ? C.tu.replace('%d', n) : C.zero) + ' ' + suite : suite;
  $('grille').replaceChildren(...r.a.map((p, k) => { const d = el('div', { className: p === moi ? 'moi' : p >= 0 ? 'eux' : r.jeu.includes(k) ? 'ici' : 'vide' }, el('img', { src: `/jeux/ui/${p === moi && k === r.h ? 'horreur' : 'chiffre'}_${k}.webp`, alt: String(k) }), el('b', {}, p === moi ? C.toi : p >= 0 ? nom(p) : r.jeu.includes(k) ? C.jeu : C.personne)); if (p >= 0 && p !== moi) d.style.setProperty('--j', r.noms[p][1]); return d; }));
}
$('chiffres_btn').textContent = T.mes_chiffres.titre; $('chiffres_btn').onclick = () => { $('chiffres').hidden = false; }; $('chiffres_ko').textContent = T.fermer; $('chiffres_ko').onclick = () => { $('chiffres').hidden = true; };
$('cases_btn').textContent = T.legende; $('cases_btn').onclick = () => { $('cases').hidden = false; }; $('cases_ko').textContent = T.fermer; $('cases_ko').onclick = () => { $('cases').hidden = true; };
function listerCases(l) { $('cases_liste').replaceChildren(...Object.entries(l).map(([k, [a, b]]) => { const [c, p] = CASES[k], r = el('span', { className: 'rond' }, p.includes('%d') ? p.replace('%d', k === 'pousse' ? 4 : 3) : el('img', { src: `/jeux/ui/case_${p}.png`, alt: '' })); r.style.background = c; return el('li', {}, r, el('div', {}, el('b', {}, a), el('p', {}, b))); })); }
// ---------------------------------------------------------------- la carte 3D de l'etage (carte.js) ; elle sert aussi a choisir quelqu'un ou une case. Si la 3D manque, les listes restent
let plans = null, gens = null, c3 = null, chargeC3 = null, aChoisir = null, carteVue = false, monTour = false;
const prevoirCarte = () => chargeC3 = chargeC3 || import('/carte.js').then(x => x.creerCarte($('carte'), { textes: T.carte, cases: CASES, tenues: cat.outfit, peaux: cat.peaux, fermer: () => montrerCarte(false), choisir: q => { const b = aChoisir && aChoisir.boutons.get(q); montrerCarte(false); if (b) b.click(); } })).then(x => { c3 = x; if (gens) c3.equipe(gens, moi); c3.choix(aChoisir); if (plans) c3.maj(plans); c3.ouvrir(carteVue); }).catch(e => { console.warn('carte 3D', e); chargeC3 = { catch() { } }; montrerCarte(false); if (etat) carte(etat); });
function montrerCarte(v) { if (v && !chargeC3) prevoirCarte(); carteVue = v; $('carte').hidden = !v; if (c3) c3.ouvrir(v); if (apercu) apercu.montrer(!v && !$('dossier').hidden && !voulu); }
const carteMorte = () => chargeC3 && !chargeC3.then;
function carte(m) {
  const t = m.tour, mien = !!(t && t.moi && ['lancer', 'action'].includes(t.quoi)), choix = !!aChoisir, ok = !!plans && !carteMorte() && m.phase === 'partie' && m.mode !== 'travail' && !m.pause && !m.jeu && !(t && t.quoi === 'fin');
  if (m.phase !== 'partie') plans = gens = null; $('carte_btn').hidden = !(ok && (choix || !$('cases_btn').hidden || (t && t.moi && t.quoi === 'lancer'))); if (carteVue && (!ok || (mien && !monTour) || (t && t.quoi === 'action' && t.moi))) montrerCarte(false); monTour = mien; $('carte_btn').classList.toggle('bas', choix); $('carte_btn').textContent = choix ? T.carte.sur_carte : T.carte.bouton;
}
/** Il doit choisir : la carte s'ouvre sur ceux (ou les cases) qu'il peut prendre. Sous elle, la liste habituelle : c'est son bouton qui est presse */
function choisirSurCarte(t, boutons) { aChoisir = boutons && plans ? { titre: $('des_txt').textContent || $('des_titre').textContent, l: t.parmi.map(x => ({ ...x, detail: x.detail || '' })), parCase: ['banane', 'boucle'].includes(t.genre), boutons } : null; if (c3) c3.choix(aChoisir); if (aChoisir) { if (c3) c3.maj(plans); if (!carteMorte()) montrerCarte(true); } if (etat) carte(etat); }
$('carte_btn').textContent = T.carte.bouton; $('carte_btn').onclick = () => montrerCarte(true);
// ---------------------------------------------------------------- vote pour passer une scene (a la majorite)
function passer(m) { const b = $('passer'), v = m.phase === 'partie' && !m.pause ? m.passer : null; b.hidden = !v; if (!v) return; b.disabled = v.moi; b.textContent = `${v.moi ? T.passe : T.passer}  ${v.v} / ${v.sur}`; }
$('passer').onclick = () => { $('passer').disabled = true; envoyer({ t: 'passer' }); };
// ---------------------------------------------------------------- mini-jeu : /jeux/socle.js prend tout l'ecran
let mj = null, chargeMj = null, voulu = null;
function minijeu(m) {
  voulu = m.jeu && !m.pause ? m.jeu : null; $('jeu').hidden = !voulu; if (apercu) apercu.montrer(!voulu && !$('dossier').hidden && $('carte').hidden);
  if (!m.jeu) { if (mj) mj.fermer(); return; }
  if (mj) { if (voulu) mj.maj(voulu, $('jeu'), envoyer); return; }
  chargeMj = chargeMj || import('/jeux/socle.js').then(x => { mj = x; if (voulu) mj.maj(voulu, $('jeu'), envoyer); }).catch(e => { console.error(e); chargeMj = null; });
}
// ---------------------------------------------------------------- lancer de des : le telephone envoie un geste (ecart, force), jamais un chiffre
const MAXI = { piece: 1, normal: 6, or: 6, argent: 4, bronze: 2 };
function de(type, n, teinte) { const a = type === 'normal' && teinte >= 0 ? `t${teinte}_${n}` : type === 'vide' && teinte >= 0 ? `vide_t${teinte}` : ''; if (type === 'piece') return el('div', { className: 'de piece' }, el('img', { src: `/jeux/ui/obj_piece_${n ? 'pile' : 'face'}.webp`, alt: n ? T.des.pile : T.des.face })); if (type === 'vide' || type === 'recul') return el('div', { className: 'de ' + type }, el('img', { src: `/jeux/ui/obj_de_${a || type}.webp`, alt: '' }), el('b', {}, type === 'vide' ? '?' : '-?')); const d = el('div', { className: 'de ' + type }, el('img', { src: `/jeux/ui/obj_de_${a || type + '_' + n}.webp`, alt: String(n) })); d.dataset.n = n; return d; }
let geste = null, dernierTour = '';
/** Fin de partie : le contrat pour l'embauche ; pour les autres, d'abord la nouvelle, puis le mail de refus. Reste affiche jusqu'au retour en salle d'attente */
let derniereFin = '';
function finPartie(t) {
  const S = $('fin'), F = T.fin, refus = t && !t.moi && t.etape > 1; S.hidden = !(t && (t.moi || refus)); if (S.hidden) { derniereFin = ''; return; }
  const cle = (t.moi ? 'contrat' : 'mail') + t.embauche; if (cle === derniereFin) return; derniereFin = cle; const c = t.contrat, p = (cl, x) => el('p', { className: cl }, x); S.className = t.moi ? 'contrat' : 'mail'; S.scrollTop = 0;
  if (t.moi) S.replaceChildren(el('article', {}, el('h1', {}, F.titre), p('entre', F.entre), el('h2', {}, t.embauche), el('dl', {}, ...Object.entries(F.lignes).map(([k, n]) => el('div', { className: k }, el('dt', {}, n), el('dd', {}, String(c[k]))))), ...(c.femme ? [p('femme', F.femme)] : []), el('div', { className: 'signe' }, el('span', {}, F.signe), el('i', {}, t.embauche)), el('strong', {}, c.femme ? F.tampon_femme : F.tampon)));
  else { const [a, ...l] = F.mail, moi = etat.nom || ''; S.replaceChildren(el('article', {}, el('h1', {}, F.objet), el('header', {}, el('b', {}, 'RH'), el('div', {}, el('strong', {}, F.de), el('span', {}, F.adresse)), el('time', {}, F.maintenant)), p('', a.replace('%s', moi)), ...l.map(x => p('', x.replace('%g', t.embauche))), p('', F.cordialement), p('signature', F.signature), p('bas', F.bas))); }
  if (navigator.vibrate) navigator.vibrate(t.moi ? [90, 60, 90, 60, 320] : [120, 90, 120]);
}
function lancerDes(t) {
  finPartie(t && t.quoi === 'fin' ? t : null); if (t && t.quoi === 'fin') t = { quoi: 'evenement', genre: 'fin', moi: t.moi, nom: t.nom, titre: T.fin.embauche.replace('%s', t.embauche), texte: t.moi ? '' : T.fin.attends };
  const S = $('des'); S.hidden = !t; if (t && t.quoi === 'pause_cafe') return pauseCafe(t); if (!t) { dernierTour = ''; if (aChoisir) { choisirSurCarte(); montrerCarte(false); } return; }
  if (t.rappel && t.moi && navigator.vibrate) navigator.vibrate([200, 80, 200, 80, 200]);
  const cle = JSON.stringify({ ...t, rappel: 0 }); if (cle === dernierTour) return; dernierTour = cle; geste = null; if (aChoisir) { choisirSurCarte(); montrerCarte(false); }
  S.className = ''; $('pile').onclick = null; if (['evenement', 'choix', 'vote', 'action'].includes(t.quoi)) return evenement(t);
  const D = T.des, a = t.moi && t.quoi === 'lancer', r = t.quoi === 'resultat', bonus = (t.des || [])[1];
  S.className = t.quoi + (t.moi ? ' moi' : ''); $('des_titre').textContent = r ? (t.double ? D.double : t.refus ? D.refus : t.moi ? t.nom : D.autre.replace('%s', t.nom)) : !t.moi ? D.autre.replace('%s', t.nom) : a ? D.moi : D.roule;
  $('des_txt').textContent = r ? (!t.moi ? '' : t.double ? D.encore : t.refus ? D.refus_txt : t.perdu ? D.plafond : '') : a ? D[bonus === 'recul' ? 'recul' : t.des[0] === 'vide' ? (D['vide_' + t.genre] ? 'vide_' + t.genre : 'vide') : t.genre === 'ordre' ? 'ordre' : t.des[0] === 'piece' ? 'piece' : bonus || 'normal'] : D.regarde; $('des_aide').textContent = a ? D.aide : r && t.des[0] === 'piece' ? (t.total ? D.pile : D.face) : r ? (t.valeurs.length > 1 || t.perdu ? t.valeurs.join(' + ') + (t.perdu ? ' - ' + t.perdu : '') + ' = ' : '') + t.total : ''; $('fleches').hidden = !a;
  const P = $('pile'); P.style.cssText = ''; P.className = ''; P.replaceChildren(...(t.moi || r ? t.des || [] : []).map((x, i) => de(x, r ? t.valeurs[i] : 1 + Math.floor(Math.random() * MAXI[x]), t.teinte)).reverse());
  if (a) { P.className = 'arrive'; if (navigator.vibrate) navigator.vibrate([60, 60, 60]); } else if (t.moi && t.quoi === 'roule') P.className = 'parti';
}
/** « J'adore travailler » : entre deux mini-jeux, chacun dit quand il est pret ; il peut changer d'avis. Le bouton reste le meme : un appui n'est jamais perdu quand les chiffres changent */
function pauseCafe(t) {
  const cle = JSON.stringify(t); if (cle === dernierTour) return; const nouveau = !dernierTour.includes('"pause_cafe"'); dernierTour = cle; geste = null; const C = T.pause_cafe, P = $('pile');
  $('des').className = 'action moi pause_cafe' + (t.ok ? ' pret' : ''); $('fleches').hidden = true; P.onclick = null; $('des_titre').textContent = C.titre; $('des_txt').textContent = C.numero.replace('%a', t.numero).replace('%b', t.sur); $('des_aide').textContent = t.ok ? C.ok : '';
  if (P.className !== 'cafe') { P.style.cssText = ''; P.className = 'cafe'; P.replaceChildren(el('p', { className: 'note' }, el('b'), el('span')), el('div', { className: 'demande' }, el('button', { type: 'button', className: 'valide' }))); }
  const b = P.querySelector('button'); P.querySelector('.note b').textContent = t.points; P.querySelector('.note span').textContent = C[t.points > 1 ? 'points' : 'point'] + (t.numero > 1 ? C.place.replace('%r', t.rang === 1 ? '1re' : t.rang + 'e') : '');
  b.textContent = t.ok ? C.annuler : C.bouton; b.style.setProperty('--c', t.ok ? '#6f6485' : '#2f9e5b'); b.disabled = false; b.onclick = () => { b.disabled = true; setTimeout(() => { b.disabled = false; }, 1500); envoyer({ t: 'pret_jeu', v: !t.ok }); };
  if (nouveau && navigator.vibrate) navigator.vibrate([60, 60, 60]);
}
/** Rien ne bouge a la tele tant qu'il n'a pas appuye (« Me confesser ») : il voit ce qui lui arrive et c'est lui qui le declenche */
function demande(t) {
  const P = $('pile'), D = T.des, c = CASES[t.genre] || ['#2f9e5b']; $('des').className = 'action' + (t.moi ? ' moi' : ''); $('fleches').hidden = true; $('des_aide').textContent = ''; $('des_titre').textContent = t.titre; $('des_txt').textContent = t.moi ? t.texte : D.action_autre.replace('%s', t.nom); P.style.cssText = ''; P.className = 'demande';
  const b = el('button', { type: 'button', className: 'valide' }, t.bouton); b.style.setProperty('--c', c[0]); b.onclick = () => { b.disabled = true; envoyer({ t: 'agir' }); }; P.replaceChildren(...(t.moi ? [b] : [])); if (t.moi && navigator.vibrate) navigator.vibrate([60, 60, 60]);
}
/** Case speciale : ce qui arrive a CE joueur ; ou, a lui seul, la liste des joueurs avec qui echanger */
function evenement(t) {
  if (t.quoi === 'action') return demande(t); const vote = t.quoi === 'vote' && !!t.parmi.length; if (vote) t = { ...t, moi: true }; const c = t.quoi === 'choix' || vote, D = T.des, P = $('pile'); $('des').className = t.quoi + ' ' + (t.genre || 'mutation') + (t.moi ? ' moi' : ''); $('fleches').hidden = true; $('des_aide').textContent = '';
  $('des_titre').textContent = c ? (t.moi ? (vote ? D.vote : D.choisis) : D.choisit.replace('%s', t.nom)) : t.titre; $('des_txt').textContent = c ? (t.moi ? D[{ restructuration: 'choisis_recul', duel: 'choisis_duel', convocation: 'choisis_convocation', banane: 'choisis_banane', boucle: 'choisis_boucle', fisc: 'choisis_fisc', vote: 'choisis_vote', denonciation: 'choisis_denonciation', vote_egal: 'choisis_vote_egal' }[t.genre] || 'choisis_txt'] : D.regarde) : t.texte || D.regarde; P.style.cssText = ''; P.className = 'parmi' + (c && t.parmi.length > 5 ? ' serre' : '');
  P.replaceChildren(...(c && t.moi ? t.parmi : []).map(x => { const b = el('button', { type: 'button', className: 'valide' }, el('i'), el('b', {}, x.nom), el('span', {}, x.detail || (t.parmi.some(y => y.etage !== x.etage) ? D.etage.replace('%s', x.etage) + ', ' + D.case.toLowerCase() : D.case).replace('%s', x.case))); b.style.setProperty('--qui', x.couleur); b.onclick = () => { for (const y of P.children) y.disabled = true; b.className = 'pris'; choisirSurCarte(); envoyer({ t: 'choisir', place: x.place }); }; return b; }));
  if (c && t.moi) choisirSurCarte(t, new Map(t.parmi.map((x, i) => [x.place, P.children[i]])));
  if (t.chiffre >= 0) { $('des').classList.add('arrive'); P.className = 'attrape' + (t.moi || t.genre === 'fisc' ? '' : ' autre') + (t.perdu ? ' perdu' : ''); P.replaceChildren(el('img', { src: `/jeux/ui/chiffre_${t.chiffre}.webp`, alt: String(t.chiffre) })); }
  if ((t.texte || (c && t.moi)) && navigator.vibrate) navigator.vibrate([80, 60, 80]);
}
$('des').onpointerdown = e => { if (!$('des').matches('.lancer.moi') || geste) return; e.preventDefault(); $('des').setPointerCapture(e.pointerId); $('pile').className = 'tenu'; geste = { id: e.pointerId, x: e.clientX, y: e.clientY, pts: [[e.timeStamp, e.clientX, e.clientY]] }; };
$('des').onpointermove = e => {
  if (!geste || geste.fini || e.pointerId !== geste.id) return; const dx = e.clientX - geste.x, dy = e.clientY - geste.y; geste.pts.push([e.timeStamp, e.clientX, e.clientY]); if (geste.pts.length > 40) geste.pts.shift();
  $('pile').style.transform = `translate(${dx}px,${dy > 0 ? dy * .4 : dy}px) rotate(${Math.max(-14, Math.min(14, dx / 9))}deg)`;
};
$('des').onpointerup = $('des').onpointercancel = e => {
  if (!geste || geste.fini || e.pointerId !== geste.id) return; const f = geste.pts, z = [e.timeStamp, e.clientX, e.clientY], a = f.find(p => z[0] - p[0] < 110) || f[f.length - 1], dt = Math.max(12, z[0] - a[0]);
  const vx = (z[1] - a[1]) / dt, vy = (a[2] - z[2]) / dt, H = innerHeight / 760;                                    // pixels par ms, ramenes a une hauteur d'ecran commune
  if (e.type === 'pointercancel' || geste.y - z[2] < 40 || vy < .35 * H) { geste = null; $('pile').className = 'revient'; $('pile').style.transform = ''; if (e.type !== 'pointercancel') $('des_aide').textContent = T.des.plus_fort; return; }
  geste.fini = true; $('pile').className = 'parti'; $('pile').style.transform = ''; $('pile').style.setProperty('--dx', Math.max(-60, Math.min(60, vx / vy * 60)) + 'vw'); $('fleches').hidden = true; $('des_aide').textContent = ''; if (navigator.vibrate) navigator.vibrate(35);
  envoyer({ t: 'lancer', x: Math.max(-1, Math.min(1, Math.atan2(vx, vy) / 1.05)), y: Math.max(0, Math.min(1, (vy / H - .35) / 2.65)) });
};

/** Dossier depose : les photos d'identite de tous les candidats, en gris tant qu'ils ne sont pas prets. Le CV reste la, invisible : c'est lui qui dessine les photos */
let fiches = '', rangement = 0; function classeur(oui, avant) {
  const D = $('dossier'); clearTimeout(rangement); if (!oui) { D.classList.remove('attente'); fiches = ''; return; }
  if (avant && !avant.pret && avant.phase !== 'partie' && !D.classList.contains('attente')) rangement = setTimeout(() => D.classList.add('attente'), 900); else D.classList.add('attente');      // le tampon frappe le CV, puis il file dans la chemise
  const l = etat.candidats || [], n = `${etat.prets} / ${etat.total}`; if ($('compte').textContent !== n) { $('compte').textContent = n; $('compte').className = ''; void $('compte').offsetWidth; $('compte').className = 'frappe'; } $('compte').setAttribute('aria-label', n);
  $('feuille').className = l.length < 5 ? 'peu' : ''; const cle = JSON.stringify(l); if (cle !== fiches) {
    const vus = new Map([...$('feuille').querySelectorAll('.identite')].map(x => [x.dataset.cle, x])); fiches = cle;
    $('feuille').replaceChildren($('suite_titre'), ...l.map(c => { const k = JSON.stringify([c.place, c.nom, c.cfg]); let x = vus.get(k); if (!x) { x = el('div', { className: 'identite neuf' }, el('canvas'), el('b', {}, c.nom)); x.dataset.cle = k; x.style.setProperty('--qui', c.couleur); x.cfg = c.cfg; } x.classList.toggle('ok', c.pret); return x; }));
  }
  photos();
}
const photos = () => { if (!apercu || !fiches) return; const l = [...$('feuille').querySelectorAll('.identite')].filter(x => !x.fait); if (l.length) setTimeout(() => apercu.vignettes(l.filter(x => x.isConnected).map(x => { x.fait = true; return { c: x.firstChild, cfg: x.cfg, cadre: 'tete', peau: (cat.peaux.find(p => p.id === x.cfg.peau) || cat.peaux[0]).hex }; })), 60); };

function etape(avant) {
  const p = etat.phase === 'partie', envoye = p || etat.pret, cle = p ? (etat.pause ? 'pause' : 'partie') : 'attente'; ecran('dossier'); lancerDes(p && !etat.pause ? etat.tour : null);
  classeur(envoye && !p, avant); $('chemise').hidden = envoye; $('suite').hidden = !envoye; $('nom').readOnly = envoye;
  if (!envoye) { $('tampon').hidden = true; if (avant && (avant.pret || avant.phase === 'partie')) { zoom(); panneau(); } return; }
  $('suite_titre').textContent = T[cle + '_titre']; $('suite_txt').textContent = T[cle]; $('modifier').hidden = $('coucou').hidden = p;
  if ($('tampon').textContent !== T.tampons[cle] || $('tampon').hidden) { $('tampon').hidden = true; $('tampon').textContent = T.tampons[cle]; void $('tampon').offsetWidth; $('tampon').hidden = false; $('nom').blur(); if (apercu) { apercu.zoom(false); apercu.jouer('Chr_Cheer', false); } }
}

// ---------------------------------------------------------------- createur
async function chargerApercu() {
  if (apercu) return;
  try { const { creerApercu } = await import('/avatar3d.js'); apercu = await creerApercu($('vue'), cat.outfit); montrer(); zoom(); photos(); apercu.montrer(!$('dossier').hidden); apercu.jouer('Chr_Wave', false); }
  catch (e) { console.warn('apercu 3D', e); $('vue_ko').hidden = false; }
}
const zoom = () => { if (apercu) apercu.zoom(['cheveux', 'visage'].includes(onglet)); }, peau = () => cat.peaux.find(p => p.id === cfg.peau), niveau = (g, p) => cat.difficultes[g + (p.blanche ? '_blanche' : '_autre')];
let images = [];                                          // vignettes de l'onglet ouvert : [canvas, variante, cadre]
function montrer() {
  const d = niveau(cfg.genre, peau()), n = ['Facile', 'Difficile', 'Très difficile'].indexOf(d.titre);                       // affichage immediat ; le PC recalcule de son cote
  $('niv_titre').textContent = d.titre; [...$('niv_points').children].forEach((p, i) => p.classList.toggle('on', i <= n));
  if ($('effets')) { $('effets').textContent = (etat && etat.mode === 'travail' && d.effets_travail || d.effets).join(' · '); [$('bouts').children[0].textContent, $('bouts').children[1].textContent] = [cat.peaux[0], cat.peaux.at(-1)].map(p => niveau(cfg.genre, p).titre); }
  const nom = cfg.nom.trim(); $('pret').textContent = nom ? T.pret : T.nom_manque; $('pret').classList.toggle('vide', !nom);
  if (apercu) { apercu.appliquer(cfg, peau().hex); apercu.vignettes(images.map(([c, v, cadre]) => { const q = cat.teintes[cfg.teinte], autre = q && v.outfit && estVeste(v.outfit) !== estVeste(cfg.outfit); return { c, cfg: { ...cfg, ...v, ...(autre ? { colors: couleursDe(q, v.outfit) } : {}) }, cadre, peau: autre ? peau().hex : undefined }; })); }
}
function changer(cle, v) {
  cfg[cle] = v; if (cle === 'teinte') choisiA = Date.now(); habiller();
  montrer(); garder('config', cfg); clearTimeout(attenteEnvoi); attenteEnvoi = setTimeout(() => envoyer({ t: 'profil', config: cfg }), 120);
}
function el(tag, attrs = {}, ...enfants) { const e = Object.assign(document.createElement(tag), attrs); e.append(...enfants); return e; }
/** Groupe de boutons a choix unique. habiller(bouton, x) dessine le contenu. */
function choix(titre, classe, liste, actuel, faire, habiller, id) {
  const g = el('div', { className: classe }); if (id) g.id = id; g.setAttribute('role', 'group'); g.setAttribute('aria-label', titre);
  g.append(...liste.map((x, i) => { const b = el('button', { type: 'button' }); b.setAttribute('aria-label', x.nom || `${titre} ${i + 1}`); b.setAttribute('aria-pressed', x.id === actuel); habiller(b, x); b.onclick = () => { for (const y of g.children) if (y.hasAttribute('aria-pressed')) y.setAttribute('aria-pressed', y === b); faire(x.id); }; return b; }));
  return g;
}
const texte = (b, x) => { b.textContent = x.nom; }, fond = (b, x) => { b.style.backgroundColor = x.hex; };
const photo = (cle, cadre, fixe = {}) => (b, x) => { const c = el('canvas'); b.append(c); images.push([c, { ...fixe, [cle]: x.id }, cadre]); };
const teintes = () => choix(T.couleur_joueur, 'teintes', cat.teintes.map((t, i) => ({ ...t, id: i })), cfg.teinte, v => { changer('teinte', v); }, fond, 'couleurs');
const ICONES = { profil: '<path d="M4 3h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm4.500 4a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5ZM4.500 17h8c0-2.600-1.600-4-4-4s-4 1.400-4 4ZM15 8v2h5V8Zm0 4v2h5v-2Z" fill-rule="evenodd"/>', cheveux: '<path d="M2 5h20v5H2Zm0 5h2.500v9H2Zm4.400 0h2.300v9H6.400Zm4.400 0h2.400v9h-2.400Zm4.500 0h2.300v9h-2.300Zm4.200 0H22v9h-2.500Z"/>', tenue: '<path d="M8 2 1.500 6l2.300 5L6 10v12h12V10l2.200 1 2.300-5L16 2l-4 4Zm3 6h2l1 7-2 3-2-3Z" fill-rule="evenodd"/>', visage: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM8.500 7.500a1.700 1.700 0 1 1 0 3.400 1.700 1.700 0 0 1 0-3.400Zm7 0a1.700 1.700 0 1 1 0 3.400 1.700 1.700 0 0 1 0-3.400ZM6.500 13.500h11a5.500 5.500 0 0 1-11 0Z" fill-rule="evenodd"/>' };
function onglets() {
  $('onglets').replaceChildren(...Object.entries(T.onglets).map(([id, nom]) => { const b = el('button', { type: 'button' }); b.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONES[id]}</svg>`; b.append(nom); b.setAttribute('aria-label', nom); b.setAttribute('role', 'tab'); b.dataset.id = id; b.onclick = () => { onglet = id; panneau(); zoom(); }; return b; }));
}
function panneau() {
  for (const b of $('onglets').children) b.setAttribute('aria-selected', b.dataset.id === onglet);
  const P = $('panneau'), c = []; images = [];
  if (onglet === 'profil') c.push(el('p', { className: 'legende' }, T.couleur_joueur), teintes(),
    choix(T.je_suis, 'deux', cat.genres, cfg.genre, v => { changer('genre', v); $('bouts').className = ''; void $('bouts').offsetWidth; $('bouts').className = 'saute'; }, texte),
    el('div', { id: 'bouts' }, el('span'), el('span')), choix(T.peau, '', cat.peaux, cfg.peau, v => changer('peau', v), fond, 'peaux'), el('p', { id: 'effets' }));
  else if (onglet === 'cheveux') c.push(choix(T.coiffure, 'vignettes cheveux', cat.hair, cfg.hair, v => changer('hair', v), photo('hair', 'tete', { expression: 'neutral' })));
  else if (onglet === 'tenue') {
    c.push(choix(T.tenue, 'vignettes cinq tenues', cat.outfit, cfg.outfit, v => changer('outfit', v), photo('outfit', 'corps')));
  } else {
    const l = choix(T.lunettes, 'vignettes cinq', cat.glasses, cfg.glasses, v => changer('glasses', v), photo('glasses', 'visage', { expression: 'neutral' }));
    c.push(choix(T.expression, 'vignettes cinq', cat.expression, cfg.expression, v => changer('expression', v), photo('expression', 'visage', { glasses: 'none' })), l);
  }
  P.replaceChildren(...c); P.scrollTop = 0; if ($('couleurs')) griser(); montrer();
}
$('nom').oninput = () => changer('nom', $('nom').value); $('nom').onkeydown = e => { if (e.key === 'Enter') $('nom').blur(); };
$('pret').onclick = () => {
  if (!cfg.nom.trim()) { const n = $('nom'); n.classList.remove('oubli'); void n.offsetWidth; n.classList.add('oubli'); return n.focus(); }
  clearTimeout(attenteEnvoi); envoyer({ t: 'profil', config: cfg }); envoyer({ t: 'pret', v: true });
};
$('coucou').onclick = () => { envoyer({ t: 'coucou' }); const b = $('coucou'); b.classList.remove('sonne'); void b.offsetWidth; b.classList.add('sonne'); if (apercu) apercu.jouer('Chr_Wave', false); };
$('modifier').onclick = () => envoyer({ t: 'pret', v: false });
message(T.connexion); connecter();
