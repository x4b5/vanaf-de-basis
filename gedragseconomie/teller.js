/* Twee grafieken met kilometertellers: een lijkt op echte auto's, een is verzonnen zoals in het ingetrokken artikel. De lezer wijst aan welke. */
(function () {
  'use strict';
  const { $, INK, JIJ, REKEN, ANDER, BLEEK, GRIJS, WIT, svg, zeg, lijn, balk, opnieuw, getal } = window.Teken;
  const N = 4000, BR = 2500, vals = Math.random() < .5 ? 0 : 1; let kies = null;
  const reeks = [0, 1].map(i => M.tellers(N, i !== vals, 11 + i)), bak = reeks.map(a => M.bakjes(a, BR, 26));
  const teken = opnieuw(() => {
    [0, 1].forEach(i => { const el = $('p-teller-' + i), b = svg(el, 190), top = 700, x = v => 6 + (b - 12) * v / 65000, w = (b - 12) / 26, open = kies !== null;
      el.innerHTML = bak[i].map((n, j) => balk(6 + j * w + .5, 146 - 128 * n / top, w - 1, 128 * n / top, open ? i === vals ? '#d8432f' : REKEN : '#6f8a93')).join('') + lijn(`M6 147H${b - 6}`) + [0, 25000, 50000].map(v => zeg(getal(v), x(v), 168, { anker: v ? 'middle' : 'start', maat: 14 })).join('') + zeg('mijl gereden', b - 6, 187, { anker: 'end', maat: 14 }); });
  });
  [0, 1].forEach(i => $('teller-' + i).addEventListener('click', () => { kies = i; [0, 1].forEach(j => $('teller-' + j).setAttribute('aria-pressed', j === i)); teken();
    const rond = a => Math.round(100 * a.filter(v => v % 1000 === 0).length / N);
    $('teller-tekst').textContent = (i === vals ? 'Goed gezien. ' : 'Nee, het is de andere. ') + `De rode grafiek is verzonnen. Er rijden evenveel mensen 500 mijl als 49.500, en boven de 50.000 is er opeens niemand. Echte mensen ronden ook af: in de blauwe reeks eindigt ${rond(reeks[1 - vals])}% op drie nullen, in de rode ${rond(reeks[vals]) || 'bijna 0'}%.`;
    window.Bewaar.zet('teller', i === vals); }));
})();
