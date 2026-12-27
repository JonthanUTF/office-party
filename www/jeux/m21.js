// M21 Imitation : la camera commune, avec le modele a refaire pose en transparence sur l'image. vue.motif : liste de n x n couleurs ('' = peu importe) ou null.
export function creer(ctx) {
  const cam = ctx.modeles.CAMERA(ctx), cadre = ctx.zone.querySelector('.objectif'), g = ctx.el('canvas', { width: 300, height: 300 }), petit = ctx.el('canvas', { width: 300, height: 300, hidden: true });
  g.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:.38;pointer-events:none'; petit.style.cssText = 'position:absolute;right:3%;top:3%;width:29%;height:29%;border:4px solid #2b1426;border-radius:10px;pointer-events:none';
  if (cadre) { cadre.style.position = cadre.style.position || 'relative'; const mire = cadre.querySelector('.mire'); cadre.insertBefore(g, mire); cadre.append(petit); }
  const peindre = l => {
    for (const c of [g, petit]) { const x = c.getContext('2d'); x.clearRect(0, 0, 300, 300); if (!l) continue; const n = Math.round(Math.sqrt(l.length)), t = 300 / n; l.forEach((q, k) => { const a = (k % n) * t, b = Math.floor(k / n) * t; if (q) { x.fillStyle = q; x.fillRect(a, b, t + 1, t + 1); } else if (c === petit) { x.fillStyle = '#b9b4c4'; x.fillRect(a, b, t + 1, t + 1); } }); }
    petit.hidden = !l;
  }; peindre(null);
  return { vue(v) { if ('motif' in v) peindre(v.motif); if (cam.vue) cam.vue(v); }, fermer() { if (cam.fermer) cam.fermer(); } };
}
