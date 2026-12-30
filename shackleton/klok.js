/* Een klok die achterloopt. 4 seconden is 1 boogminuut lengte; op 54,3 graden zuid is dat 0,58 zeemijl.
   Getoetst: 135 seconden geeft 19,7 zeemijl. Worsley schatte zijn fout op ongeveer 20 zeemijl (Bergman e.a., 2018). */
(function () {
  'use strict';
  const { ORANJE, INKT, ROOD, WIT, plat, kust, route, naam, bol, rond, raam, zet, schuif, $, nl } = T;
  let teken = () => {}; const mijl = s => s / 4 * Math.cos(54.3 * Math.PI / 180), k = schuif('klok', v => `${nl(v)} seconden fout`, () => bij());
  teken = zet('klokplaat', b => {
    const h = Math.min(330, Math.max(230, b * 0.45)), sch = b / 2.25, p = plat(-39.1, -54.3 + h / 2 / sch, sch, -54.3), waar = [-38.6 , -54.3], reken = [-38.6 + k.v / 240, -54.3];
    const z = p(...waar), q = p(...reken);
    return { h, s: raam(b, h, kust(GEO.sg, p) + naam(...p(-36.95, -54.42), 'Zuid-Georgië', { anker: 'middle' }) + (k.v ? route([waar, reken], p, ROOD, 3, '4 6') : '') + rond(q[0], q[1], 9, WIT, INKT, 2.5) + bol(...z, ORANJE, 10) + naam(Math.max(8, z[0] - 30), z[1] + 32, 'de boot') + naam(Math.max(8, q[0] - 76), q[1] - 18, 'waar je denkt te zijn')) };
  });
  function bij() { teken(); const e = $('klok-tekst'), m = mijl(k.v); if (e) e.textContent = k.v === 0 ? 'De klok klopt. Berekening en werkelijkheid vallen samen.' : `${nl(k.v)} seconden fout is op deze breedte ${nl(m, 0)} zeemijl, ${nl(m * 1.852, 0)} kilometer. ${Math.abs(k.v - 135) <= 6 ? 'Dit was ongeveer de fout van Worsleys klok bij aankomst: ruim twee minuten, na twee weken in een natte, ijskoude boot.' : ''}`; }
  bij();
})();
