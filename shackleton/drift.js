/* Vijftien maanden drijven. Vaste punten: 19 jan, 22 feb, 4 jul, 27 okt en 21 nov 1915 en 9 apr 1916 (Wikipedia en Bergman en Stuart); ertussen een rechte lijn. */
(function () {
  'use strict';
  const { ORANJE, HOUT, INKT, IJS, ROOD, WIT, pool, kust, route, naam, bol, mijl, raam, lijn, zet, schuif, $, nl } = T;
  const dag = (j, m, d) => Math.round(Date.UTC(j, m - 1, d) / 864e5), D0 = dag(1915, 1, 19);
  const P = [[dag(1915, 1, 19), -31.5, -76.57], [dag(1915, 2, 22), -33.5, -76.97], [dag(1915, 7, 4), -48.95, -74.15], [dag(1915, 10, 27), -51.53, -69.08], [dag(1915, 11, 21), -52.44, -68.66], [dag(1916, 4, 9), -53.93, -61.93], [dag(1916, 4, 15), -54.8, -61.1]].map(p => [p[0] - D0, p[1], p[2]]);
  const plek = t => { let i = 0; while (i < P.length - 2 && P[i + 1][0] <= t) i++; const [a, b] = [P[i], P[i + 1]], f = (t - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; };
  const M = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const datum = t => { const d = new Date((t + D0) * 864e5); return `${d.getUTCDate()} ${M[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
  const V = [[0, 'Het ijs sluit zich. Land is nog geen dag varen weg.'], [36, 'Shackleton geeft de hoop op om deze zomer nog los te komen. Het schip wordt een winterverblijf.'], [102, 'De zon komt niet meer op. Ze houden hondenraces in het maanlicht en spelen toneel.'], [195, 'Het ijs drukt steeds harder tegen het schip. Balken buigen door.'], [281, 'Iedereen moet van boord. Ze staan met 28 man, 49 honden en drie sloepen op het ijs.'], [306, 'Het wrak zinkt. Vanaf nu is er alleen nog de schots.'], [340, 'Ze proberen voor de tweede keer te lopen. Na een week zijn ze 12 kilometer verder. Ze geven het op en slaan Patience Camp op, het kamp van het geduld.'], [430, 'Land komt in zicht en is onbereikbaar. Het ijs schuift erlangs. De schots wordt kleiner.'], [446, 'De schots breekt. Ze springen in de sloepen.'], [452, 'Na zes dagen en nachten in open boten staan ze op Elephant Island.']];
  let teken = () => {}; const t = schuif('drift', v => datum(v), () => bij());
  teken = zet('driftplaat', b => {
    const h = Math.min(430, Math.max(330, b * 0.62)), p0 = pool(0, 0, h * 5.1, -48), c = p0(-46, -69.3), p = (l, q) => { const z = p0(l, q); return [z[0] - c[0] + b * 0.5, z[1] - c[1] + h * 0.5]; };
    let s = kust(GEO.plaat, p, '#dcebee', '#9dbcc2', 1) + kust(GEO.ant, p, IJS, '#7ea3a8', 1.4);
    const v = t.v, nu = plek(v), r = P.filter(q => q[0] < v).map(q => [q[1], q[2]]);
    s += route(P.map(q => [q[1], q[2]]), p, '#fff', 3, '1 8') + route([...r, nu, nu], p, ORANJE, 5) + bol(...p(-31.5, -76.57), INKT, 6);
    if (v >= 281) s += bol(...p(-51.53, -69.08), ROOD, 7) + naam(p(-51.53, -69.08)[0] + 13, p(-51.53, -69.08)[1] + 18, 'schip verlaten');
    s += naam(p(-29.5, -76.3)[0], p(-29.5, -76.3)[1] - 14, 'vast') + naam(p(-54.8, -61.1)[0] + 14, p(-54.8, -61.1)[1] - 6, 'Elephant Island') + naam(p(-66, -70)[0], p(-66, -70)[1], 'schiereiland', { anker: 'middle', vet: 0 }) + bol(...p(...nu), ORANJE, 11);
    // schaal: Nederland van noord naar zuid is ongeveer 300 km
    const k = Math.hypot(p(-40, -70)[0] - p(-40, -72.7)[0], p(-40, -70)[1] - p(-40, -72.7)[1]); s += lijn(14, h - 16, 14 + k, h - 16, INKT, 4) + naam(14, h - 25, '300 km, Nederland van noord naar zuid', { maat: 14 });
    return { h, s: raam(b, h, s) };
  });
  function bij() { teken(); const e = $('drift-tekst'); if (e) { const v = V.filter(q => q[0] <= t.v).pop(); e.innerHTML = `<b>${v[0] === t.v ? 'Op' : 'Sinds'} ${datum(v[0])}.</b> ${v[1]}`; } }
  bij();
})();
