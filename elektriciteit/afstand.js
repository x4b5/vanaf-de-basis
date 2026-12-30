/* Hoeveel koper kost het om 100 kilowatt te vervoeren met hooguit 10 procent verlies? Doorsnede A = 2 rho L P / (0,1 U²). */
(function () {
  'use strict';
  const { K, nl, rond2, maat, tekst, lijn, vak, rond, pijl, zet, schuif, zeg, rij } = Teken;
  const P = 1e5, RHO = 1.72e-8, DICHT = 8960, SP = [[110, 'Edison, 110 V'], [2000, 'straatnet, 2000 V'], [15000, 'Frankfurt, 15 kV'], [380000, 'nu, 380 kV']];
  let U = 110; const s = schuif('ver-l', v => maat(L(v) * 1000, [[1000, 'km'], [1, 'm']]), () => { teken(); toon(); });
  function L(v) { return Math.round(Math.pow(10, v / 100 * 2.602 - .301) * 10) / 10; } // 0,5 tot 200 km
  const som = () => { const l = L(s.v) * 1000, I = P / U, A = 2 * RHO * l * P / (.1 * U * U), d = Math.sqrt(4 * A / Math.PI), m = DICHT * 2 * l * A; return { l, I, A, d, m }; };
  const DING = [[.02325, 'munt van 1 euro'], [.22, 'voetbal'], [2.0, 'deur van 2 meter']];
  const teken = zet('p-ver', b => {
    const h = 280, r = som(), kies = DING.find(g => g[0] >= r.d * .55) || DING[2], [g, naam] = kies, S = 176 / Math.max(g, r.d), x1 = b * .27, x2 = b * .72, y = 118; let t = vak(0, 0, b, h, '#fff');
    if (g === 2) t += vak(x1 - .42 * S, y - 88, .85 * S, 2 * S, '#e8d3bd', 3, K.bruin, 2.5) + rond(x1 + .28 * S, y - 88 + S, 4, K.grijs); else if (g === .22) { const R = g / 2 * S; t += rond(x1, y, R, '#fff', K.inkt, 2.5) + `<path d="M${x1} ${y - R * .36}l${R * .34} ${R * .25}l${-R * .13} ${R * .4}h${-R * .42}l${-R * .13} ${-R * .4}Z" fill="${K.inkt}"/>`; } else t += rond(x1, y, g / 2 * S, '#e8c55a', K.inkt, 2.5) + rond(x1, y, g / 2 * S * .72, '#d5dbe4', K.inkt, 1.5) + tekst(x1, y + 15, '1', { maat: 44, vet: 1, anker: 'middle' });
    t += rond(x2, y, Math.max(1, r.d / 2 * S), K.koper, '#7c3f1a', 2.5);
    if (r.d / 2 * S < 8) t += rond(x2, y, 24, 'none', K.grijs, 1.5, 'stroke-dasharray="3 5"');
    t += tekst(x1, h - 48, naam, { anker: 'middle' }) + tekst(x2, h - 48, b < 460 ? 'de koperdraad' : 'de koperdraad, doorgesneden', { anker: 'middle', maat: b < 460 ? 13.5 : 15 }) + tekst(x2, h - 24, maat(r.d * 1000, [[1000, 'meter'], [1, 'mm']]) + ' dik', { anker: 'middle', vet: 1, maat: 17 });
    return { h, s: t };
  });
  function toon() { const r = som(), m = maat(r.m, [[1e6, 'miljoen kilo'], [1, 'kilo'], [.001, 'gram']]); zeg('ver-koper', m); zeg('ver-stroom', maat(r.I, [[1, 'A'], [.001, 'mA']])); zeg('ver-tekst', U === 110 ? (L(s.v) < 1 ? 'Dit kan nog net, met staven koper onder de straat. Zo deed Edison het.' : 'Dit is geen draad meer. Bij 110 volt moet de centrale om de hoek staan, en in elke wijk een nieuwe.') : r.d < .001 ? 'Rekenkundig is dit genoeg koper. In het echt wordt een lijn dikker gemaakt, anders breekt hij onder zijn eigen gewicht.' : 'Dezelfde energie, met veel minder stroom. Tien keer zoveel spanning scheelt honderd keer zoveel koper.'); }
  rij('ver-u', SP.map(([v, n]) => [String(v), n]), '110', v => { U = +v; teken(); toon(); });
  toon();
})();
