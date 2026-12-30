/* Het plan: heel Antarctica van boven, met de twee schepen en de oversteek die er nooit kwam. */
(function () {
  'use strict';
  const { ORANJE, PAARS, INKT, LAND, IJS, ROOD, pool, kust, route, naam, bol, raam, rond, zet, rij } = T;
  const TXT = {
    plan: 'Shackleton landt bij de Weddellzee en loopt met vijf man en honden dwars over de Zuidpool. Dat is ongeveer 2.900 kilometer. Voor zo’n afstand kan niemand genoeg eten meetrekken. Een tweede ploeg vaart daarom naar de andere kant en legt voedsel klaar voor het laatste stuk.',
    echt: 'Het oranje schip bereikte de kust nooit. De paarse ploeg wist dat niet, want er was geen verbinding. Zij legden al het voedsel neer, voor iemand die niet kwam.'
  };
  let k = 'plan';
  const teken = zet('planplaat', b => {
    const h = Math.min(b * 0.86, 560), p = pool(b * 0.5, h * 0.52, h * 1.62, 0), vahsel = [-35, -77.9], hope = [171.5, -83.5], evans = [166.4, -77.6];
    let s = kust(GEO.plaat, p, '#dcebee', '#9dbcc2', 1) + kust(GEO.ant, p, IJS, '#7ea3a8', 1.4) + kust(GEO.zuid, p);
    const zg = [-36.6, -54.3], heen = [zg, [-24, -57], [-19, -62], [-18, -68], [-24, -73], [-31, -76]];
    s += route(heen, p, ORANJE, 4) + route([[172, -58], [172, -65], [175, -72], evans], p, PAARS, 4);
    if (k === 'plan') s += route([[-31, -76], vahsel], p, ORANJE, 4, '3 9') + route([vahsel, [-30, -84], [-20, -89.6]], p, ORANJE, 5, '3 9') + route([[165, -89.6], [169, -86.5], hope], p, ORANJE, 5, '3 9') + route([hope, [171, -80], evans], p, PAARS, 5, '3 9');
    else s += route([[-31, -76.5], [-36, -76.6], [-49, -74], [-51.5, -69], [-54, -62]], p, ORANJE, 5, '3 9') + route([hope, [171, -80], evans], p, PAARS, 5) + bol(...p(-51.5, -69), ROOD, 9);
    const [px, py] = p(0, -90); s += rond(px, py, 5, INKT, '#fff', 2) + naam(px + 10, py + 5, 'Zuidpool');
    const a = p(...vahsel), c = p(...evans), d = p(...hope); s += bol(...c, PAARS) + bol(...d, PAARS, 6) + (k === 'plan' ? bol(...a) : '');
    s += (k === 'plan' ? naam(a[0] - 12, a[1] - 26, 'Weddellzee', { anker: 'end' }) : '') + naam(c[0] + 14, c[1] + 26, 'Rosszee') + (b < 520 ? naam(p(...zg)[0] - 30, p(...zg)[1] + 28, 'Zuid-Georgië') : naam(p(...zg)[0] - 14, p(...zg)[1] + 6, 'Zuid-Georgië', { anker: 'end' }));
    if (k === 'echt') s += b < 520 ? naam(p(-51.5, -69)[0] - 100, p(-51.5, -69)[1] - 18, 'schip verloren') : naam(p(-51.5, -69)[0] - 14, p(-51.5, -69)[1] + 22, 'schip verloren', { anker: 'end' });
    return { h, s: raam(b, h, s) };
  });
  rij('plan-kies', [['plan', 'Het plan'], ['echt', 'Wat er gebeurde']], n => { k = n; teken(); T.$('plan-tekst').textContent = TXT[n]; }, 'plan'); T.$('plan-tekst').textContent = TXT.plan;
})();
