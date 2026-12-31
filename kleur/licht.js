/* Lamp keer ding is licht naar je oog. Alle kleuren zijn uitgerekend uit gemeten spectra (gegevens.js). */
(function () {
  'use strict';
  const { vak, pad, rond, tekst, lijn, zet, keuze, $, reeks, spectrum, kurve, INKT, WIT } = T, G = Gegevens;
  const LAMP = { dag: 'daglicht', gloei: 'een gloeilamp', led: 'een witte led', natrium: 'een natriumlamp' };
  const NAAM = { tomaat: 'tomaat', sinaasappel: 'sinaasappel', citroen: 'citroen', blad: 'blad', korenbloem: 'korenbloem', aubergine: 'aubergine' };
  const steel = '#4d7a35';
  const VORM = { // elk in een vak van 100 bij 100, k is de kleur, g de kleur van groen onder deze lamp
    tomaat: (k, g) => pad('M50 22C78 12 96 32 94 56C92 80 74 92 50 92S8 80 6 56C4 32 22 12 50 22Z', k) + pad('M50 24L30 14L42 28L26 34L46 34L50 46L54 34L74 34L58 28L70 14Z', g),
    sinaasappel: (k, g) => rond(50, 54, 40, k) + pad('M50 16C58 2 76 4 80 10C72 20 60 20 50 16Z', g),
    citroen: (k) => pad('M4 56C10 50 12 46 18 38C34 16 66 16 82 38C88 46 90 50 96 56C90 62 88 66 82 72C66 92 34 92 18 72C12 66 10 62 4 56Z', k),
    blad: (k) => pad('M10 88C2 40 36 8 92 8C94 62 62 96 10 88Z', k) + pad('M10 88C34 62 56 40 82 18M34 66L36 42M48 52L72 54', 'none', 'stroke="#ffffff66" stroke-width="3"'),
    korenbloem: (k, g) => pad('M50 56V100', 'none', `stroke="${g}" stroke-width="6"`) + reeks(8, i => `<path d="M50 42L38 12L46 16L50 4L54 16L62 12Z" fill="${k}" transform="rotate(${i * 45} 50 42)"/>`).join(''),
    aubergine: (k, g) => pad('M66 22C92 34 96 66 74 86C54 102 18 98 10 76C4 58 22 52 38 44C50 38 52 20 66 22Z', k) + pad('M58 26C62 14 70 10 82 4L88 10C82 18 82 24 80 34C72 28 66 28 58 26Z', g)
  };
  const SOK = 'M30 6H66V50C66 58 88 66 92 78C95 90 84 96 70 94C52 92 30 80 30 62Z';
  let ding = 'tomaat', plaat, grafiek;
  const bij = () => { plaat(); grafiek(); zeg(); };
  const lamp = keuze('lamp', 'dag', () => bij());
  const brein = $('wegreken');
  brein.addEventListener('change', () => bij());
  const deel = () => brein.checked && lamp.v !== 'natrium' ? 1 : 0;
  // zonder wegrekenen wat donkerder belicht, anders loopt het rood buiten het scherm
  const sterkte = () => deel() || lamp.v === 'dag' ? 0.9 : lamp.v === 'natrium' ? 0.36 : 0.6;
  const kleur = d => Reken.onder(G.dingen[d].map(x => x * sterkte()), lamp.v, deel());

  plaat = zet('kraam', b => {
    const n = Object.keys(NAAM), kol = b < 620 ? 3 : 6, vb = (b - 24) / kol, m = Math.min(vb - 22, 128), rh = m + 50, rij = n.length / kol;
    const h = rij * rh + 34; let s = vak(0, 0, b, h, kleur('papier'), 14);
    n.forEach((d, i) => { const x = 12 + (i % kol) * vb + (vb - m) / 2, y = 18 + Math.floor(i / kol) * rh; s += `<g data-ding="${d}" style="cursor:pointer"><rect x="${x - 8}" y="${y - 8}" width="${m + 16}" height="${m + 44}" rx="10" fill="${d === ding ? '#ffffff55' : 'transparent'}" stroke="${d === ding ? INKT : 'none'}" stroke-width="2.5"/>${T.groep(x, y, m / 100, VORM[d](kleur(d), kleur('blad')))}${tekst(x + m / 2, y + m + 26, NAAM[d], { anker: 'middle', vet: d === ding })}</g>`; });
    return { h, s };
  });
  $('kraam').addEventListener('click', e => { const g = e.target.closest('[data-ding]'); if (g) { ding = g.dataset.ding; $('ding').value = ding; bij(); } });
  $('ding').addEventListener('change', e => { ding = e.target.value; bij(); });

  grafiek = zet('maalplaat', b => {
    const smal = b < 700, L = G.lampen[lamp.v], R = G.dingen[ding], P = L.map((x, i) => x * R[i]), pb = smal ? b - 32 : (b - 140) / 3, ph = smal ? 92 : 150; let s = '';
    const nm = LAMP[lamp.v].replace(/^een /, '');
    [[L, 'Licht van de lamp: ' + nm, ''], [R, 'Wat de ' + NAAM[ding] + ' terugkaatst', '×'], [P, 'Wat je oog bereikt', '=']].forEach(([v, naam, teken], i) => {
      const x = smal ? 16 : 20 + i * (pb + 50), y0 = smal ? 34 + i * (ph + 54) : 40, id = 'mk' + i, px = j => x + pb * j / 60, py = a => y0 + ph - ph * a;
      const d = kurve(v.map((a, j) => [px(j), py(a)])) + `L${px(60)} ${y0 + ph}L${x} ${y0 + ph}Z`;
      s += tekst(x + (smal && teken ? 22 : 0), y0 - 12, naam, { vet: 1, maat: 14.5 }) + vak(x, y0, pb, ph, WIT, 4) + `<clipPath id="${id}"><path d="${lamp.v === 'natrium' && i !== 1 ? `M${px(37)} ${y0 + ph}V${py(v[38])}H${px(39)}V${y0 + ph}Z` : d}"/></clipPath><g clip-path="url(#${id})">${spectrum(x, y0, pb, ph)}</g>`;
      if (teken) s += tekst(smal ? x : x - 25, smal ? y0 - 10 : y0 + ph / 2 + 12, teken, { anker: smal ? 'start' : 'middle', maat: smal ? 24 : 36, vet: 1 });
      if (!smal || i === 2) s += tekst(x, y0 + ph + 20, '400 nm', { maat: 14.5 }) + tekst(x + pb, y0 + ph + 20, '700 nm', { anker: 'end', maat: 14.5 });
    });
    return { h: smal ? 34 + 3 * (ph + 54) - 22 : 40 + ph + 34, s };
  });
  function zeg() {
    const l = lamp.v; $('kraam-tekst').textContent = l === 'natrium' ? 'Een natriumlamp geeft maar één golflengte, 589 nanometer. Er valt niets te kiezen: elk ding kan alleen meer of minder van dat ene oranjegeel terugkaatsen. Kleur bestaat hier niet meer, alleen licht en donker.'
      : l === 'dag' ? `Daglicht bevat alle golflengtes. De ${NAAM[ding]} houdt een deel vast en kaatst de rest terug.`
      : brein.checked ? 'Bijna elk ding lijkt weer op zichzelf. Dat doet je brein de hele dag, zonder dat je het merkt. Het lukt niet helemaal: vergelijk de sinaasappel met die in daglicht.'
      : l === 'gloei' ? 'Een gloeilamp geeft veel rood en weinig blauw. Zo ziet een camera zonder correctie de kraam. Zet het vinkje bij ‘Reken het lamplicht weg’ om te zien wat je brein ermee doet.' : 'Een witte led is een blauwe lamp met een gele fosforlaag. Tussen het blauw en het geel zit een dal, en in het dieprood houdt hij vroeg op.';
  }
  zeg();
  zet('sokken', b => {
    const vb = b / 3, m = Math.min(vb * 0.5, 130); let s = '';
    [['dag', 'Daglicht'], ['gloei', 'Gloeilamp'], ['led', 'Witte led']].forEach(([l, naam], i) => {
      const x = i * vb, f = d => Reken.onder(G.dingen[d].map(q => q * 0.9), l, 0.75);
      s += (i ? lijn(x, 14, x, m + 44, '#bdbdbd') : '') + T.groep(x + vb / 2 - m * 0.9, 16, m / 100, pad(SOK, f('sokA'))) + T.groep(x + vb / 2 - m * 0.1, 16, m / 100, pad(SOK, f('sokB'))) + tekst(x + vb / 2, m + 42, naam, { anker: 'middle', vet: 1 });
    });
    return { h: m + 60, s };
  });
  zet('sokkengrafiek', b => {
    const h = 190, x0 = 46, br = b - 66, x = i => x0 + br * i / 60, y = v => 18 + h - h * v / 0.5; let s = vak(x0, 18, br, h, WIT, 4);
    [0, 0.25, 0.5].forEach(v => { s += lijn(x0, y(v), x0 + br, y(v), '#ddd', 1) + tekst(x0 - 8, y(v) + 5, Math.round(v * 100) + '%', { anker: 'end', maat: 14.5 }); });
    s += pad(kurve(G.dingen.sokA.map((v, i) => [x(i), y(v)])), 'none', `stroke="${INKT}" stroke-width="3"`) + pad(kurve(G.dingen.sokB.map((v, i) => [x(i), y(v)])), 'none', `stroke="#b0107f" stroke-width="3" stroke-dasharray="7 5"`);
    s += spectrum(x0, 18 + h + 6, br, 10) + tekst(x0, h + 54, '400 nm') + tekst(x0 + br, h + 54, '700 nm', { anker: 'end' }) + tekst(x0 + br / 2, h + 54, b < 480 ? 'dicht: links' : 'dicht: linkersok, gestreept: rechtersok', { anker: 'middle' });
    return { h: h + 68, s };
  });
})();
