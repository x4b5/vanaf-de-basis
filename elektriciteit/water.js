/* Water naast stroom. Links een pomp met buizen, rechts een batterij met draden. De knoppen laten zien waar de vergelijking breekt. */
(function () {
  'use strict';
  const { K, nl, doek, schrijf, bol, bolmin, schuif, rij, zeg, stil } = Teken;
  let geval = 'gewoon', fase = 0, druppels = [];
  const u = schuif('water-u', v => nl(v) + ' V', () => { ga(); toon(); }), r = schuif('water-r', v => nl(v) + ' Ω', () => { ga(); toon(); });
  const I = () => u.v / r.v, dik = () => geval === 'dik' ? 1 : 0, knip = () => geval === 'knip';
  const ga = doek('p-water', b => b < 560 ? 560 : 300, (c, b, h, dt) => {
    const smal = b < 560, W = smal ? b : b / 2, H = smal ? h / 2 : h; if (!stil.matches || dt === 0) fase += dt;
    kring(c, 0, 0, W, H, true, dt); kring(c, smal ? 0 : W, smal ? H : 0, W, H, false, dt);
    c.strokeStyle = K.licht; c.lineWidth = 2; c.beginPath(); if (smal) { c.moveTo(0, H); c.lineTo(b, H); } else { c.moveTo(W, 14); c.lineTo(W, h - 14); } c.stroke();
    return !stil.matches;
  });
  function kring(c, x0, y0, W, H, water, dt) {
    const L = x0 + 58, R = x0 + W - 46, T = y0 + 62, O = y0 + H - 40, w = dik() ? 26 : 17, i = I(), stroom = knip() ? 0 : i, v = 26 * stroom / .9;
    const pad = () => { c.beginPath(); c.moveTo(L, T); c.lineTo(R, T); c.lineTo(R, O); c.lineTo(L, O); c.closePath(); };
    c.lineJoin = 'round'; pad(); c.strokeStyle = K.inkt; c.lineWidth = w + 5; c.stroke(); pad(); c.strokeStyle = water ? '#a9d8f0' : '#e2a67c'; c.lineWidth = w; c.stroke();
    // vernauwing of weerstand rechts, zo smal als de weerstand groot is
    const my = (T + O) / 2, hoog = 56, eng = water ? Math.max(4, w * (1 - (r.v - 5) / 45 * .72)) : 0;
    if (water) { c.fillStyle = K.inkt; c.fillRect(R - w / 2 - 2.5, my - hoog / 2, w + 5, hoog); c.fillStyle = '#a9d8f0'; c.fillRect(R - eng / 2, my - hoog / 2 - 1, eng, hoog + 2); }
    else { c.fillStyle = '#fff'; c.fillRect(R - w / 2 - 4, my - hoog / 2, w + 8, hoog); c.strokeStyle = K.inkt; c.lineWidth = 2.5; c.strokeRect(R - w / 2 - 4, my - hoog / 2, w + 8, hoog); const warm = Math.min(1, i * i * r.v / 12); c.fillStyle = K.oranje; c.globalAlpha = knip() ? 0 : warm; c.fillRect(R - w / 2 - 3, my - hoog / 2 + 1, w + 6, hoog - 2); c.globalAlpha = 1; }
    // deeltjes langs de kring; elektronen lopen van min naar plus, dus andersom dan het water
    const om = 2 * (R - L) + 2 * (O - T), n = Math.round(om / 26), plek = s => { s = ((s % om) + om) % om; if (s < R - L) return [L + s, T]; s -= R - L; if (s < O - T) return [R, T + s]; s -= O - T; if (s < R - L) return [R - s, O]; return [L, O - (s - (R - L))]; };
    const knipS = (R - L) * .5, off = fase * v * (water ? 1 : -1);
    for (let k = 0; k < n; k++) { const s = (((k * 26 + off) % om) + om) % om; if (knip() && Math.abs(s - knipS) < 24) continue; if (knip() && water && s > knipS && s < (R - L)) continue; const [x, y] = plek(s); if (water) { bol(c, x, y, 4.5, '#2f8fc4', K.inkt, 0); } else bolmin(c, x, y, 6); }
    // knip
    if (knip()) { const kx = L + knipS; c.fillStyle = '#fff'; c.fillRect(kx - 15, T - w / 2 - 4, 30, w + 8);
      if (water) { if (dt && !stil.matches) { for (let k = 0; k < 3; k++) druppels.push([kx - 16, T + (Math.random() - .5) * w * .7, 40 + Math.random() * 40 * u.v / 9, -10]); druppels = druppels.filter(d => { d[3] += 260 * dt; d[0] += d[2] * dt; d[1] += d[3] * dt; return d[1] < O - w / 2 - 3; }); } druppels.forEach(d => bol(c, d[0], d[1], 3.6, '#2f8fc4', K.inkt, 0)); c.fillStyle = '#a9d8f0'; c.beginPath(); c.ellipse(kx + 26, O - w / 2 - 6, 52, 7, 0, 0, 7); c.fill(); }
    }
    // pomp of batterij links
    if (water) { bol(c, L, my, 27, '#fff', K.inkt, 3); c.save(); c.translate(L, my); c.rotate(fase * (knip() ? 1.2 : 1) * u.v * .35); c.strokeStyle = '#2f8fc4'; c.lineWidth = 6; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { c.rotate(Math.PI * 2 / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(17, 0); c.stroke(); } c.restore(); }
    else { c.fillStyle = K.koper; c.fillRect(L - 20, my - 34, 40, 16); c.fillStyle = '#2b3654'; c.fillRect(L - 20, my - 18, 40, 52); c.strokeStyle = K.inkt; c.lineWidth = 2.5; c.strokeRect(L - 20, my - 34, 40, 68); c.fillStyle = K.grijs; c.fillRect(L - 9, my - 41, 18, 7); schrijf(c, L, my - 20, '+', { maat: 18, vet: 1, anker: 'center', kleur: '#fff' }); schrijf(c, L, my + 26, '−', { maat: 20, vet: 1, anker: 'center', kleur: '#fff' }); }
    schrijf(c, x0 + 12, y0 + 26, water ? 'Water' : 'Stroom', { maat: 17, vet: 1 });
    const m = L + 40; if (!knip() || !water) schrijf(c, m, my - 6, water ? 'de pomp maakt druk' : 'de batterij maakt spanning', { maat: 14 });
    if (!knip() || !water) schrijf(c, m, my + 16, water ? `doorstroming: ${water && dik() ? 'zestien keer zoveel' : knip() ? '0' : nl(i / .9 * 100) + ' %'}` : `stroom: ${knip() ? '0 A' : dik() ? 'vier keer zoveel' : nl(i, 2) + ' A'}`, { maat: 14, vet: 1 });
    schrijf(c, R - w / 2 - 14, O - w / 2 - 14, water ? 'nauwe buis' : 'weerstand', { maat: 14, anker: 'right' });
  }
  function toon() {
    zeg('water-tekst', geval === 'knip' ? '<b>Hier breekt de vergelijking.</b> Een doorgeknipte buis loopt leeg, een doorgeknipte draad niet. Lucht laat elektronen niet door, dus de hele kring staat stil. Daarom lekt er geen stroom uit een leeg stopcontact.'
      : geval === 'dik' ? '<b>Hier breekt de vergelijking.</b> Een buis die twee keer zo dik is, laat zestien keer zoveel water door, want water plakt aan de wand. Een draad die twee keer zo dik is, laat vier keer zoveel stroom door: elektronen gebruiken de hele doorsnede.'
      : `<b>Hier klopt de vergelijking.</b> Meer druk geeft meer stroom, een nauwere doorgang geeft minder. ${nl(u.v)} volt over ${nl(r.v)} ohm is ${nl(I(), 2)} ampère. Verdubbel de spanning en de stroom verdubbelt mee.`);
  }
  rij('water-geval', [['gewoon', 'Dichte kring'], ['knip', 'Doorknippen'], ['dik', 'Twee keer zo dik']], geval, v => { geval = v; druppels = []; ga(); toon(); });
  toon();
})();
