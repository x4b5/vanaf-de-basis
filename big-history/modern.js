/* Mensen × energie per mens = alles samen. Het oppervlak van de rechthoek is het verbruik van de wereld. */
(function () {
  'use strict';
  const { INKT, $, tekst, vak, doek, nl, rond, keuze } = window.Boor;
  // jaar: miljard mensen (HYDE, VN), exajoule per jaar (1800-2000: Mtoe × 0,041868; 2025: Energy Institute), deel hout en ander plantaardig
  const D = { 1800: [.989, 305 * .041868, 98], 1900: [1.654, 1092 * .041868, 53], 1950: [2.5, 2158 * .041868, 25], 2000: [6.15, 9242 * .041868, 12], 2025: [8.2, 600, 0] }; let j = '1800';
  function teken() {
    const svg = $('p-modern'), H = 330, b = doek(svg, H), L = 12, o = H - 44, [p, e, hout] = D[j], w = e * 1e18 / (365.25 * 86400) / (p * 1e9), X = v => v / 9 * (b - 24), Y = v => v / 2600 * (o - 40); let s = '';
    const [p0, e0] = D[1800], w0 = e0 * 1e18 / (365.25 * 86400) / (p0 * 1e9), br = X(p), ho = Y(w);
    s += vak(L, o - ho, br, ho, '#7d3cc4') + (j !== '1800' ? vak(L, o - Y(w0), X(p0), Y(w0), '#ffd23f', `stroke="${INKT}" stroke-width="2"`) : '') + vak(0, o, b, 3, INKT);
    s += tekst(L, o - ho - 12, `${nl(Number(w.toPrecision(2)))} watt per mens`, { vet: 600 }) + tekst(L, o + 24, `${nl(p, 1)} miljard mensen`, { vet: 600 });
    if (j !== '1800') s += tekst(b - 12, o + 24, 'geel: 1800', { aan: 'end', maat: 15 }); svg.innerHTML = s;
    $('modern-tekst').textContent = j === '1800' ? 'Bijna alle energie komt van hout, mest en ander plantaardig materiaal. Wat een dorp kan, hangt af van het bos en de akkers eromheen.' : `Er zijn ${rond(p / p0)} keer zo veel mensen als in 1800, en elk gebruikt gemiddeld ${rond(w / w0)} keer zo veel. Samen is dat ${rond(e / e0)} keer zo veel energie.` + (hout > 20 ? ` Nog ${hout} procent komt van hout en andere planten.` : j === '2025' ? ' 86 procent komt uit kolen, olie en gas.' : '') + ' Achter dat gemiddelde zit een groot verschil tussen arme en rijke landen.';
  }
  keuze('modern-jaar', Object.keys(D).map(k => [k, k]), j, k => { j = k; teken(); }); teken(); addEventListener('resize', teken);
})();
