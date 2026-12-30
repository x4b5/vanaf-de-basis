/* Zelf navigeren. Vertrekpunt, dagen en afstanden per stuk komen uit het logboek (Bergman e.a., 2018).
   Hoe ver stroming en stuurfouten je wegzetten is per keer geloot, zo groot als de afwijkingen in dat logboek: 25 tot 45 zeemijl tussen twee metingen. */
(function () {
  'use strict';
  const { ORANJE, INKT, ROOD, GEEL, WIT, IJS, plat, kust, route, naam, bol, rond, lijn, raam, mijl, zet, rij, schuif, $, nl } = T;
  const START = [-54.83, -61.07], BEEN = [['24 tot 26 april', 144, 34], ['26 tot 29 april', 72, 26], ['29 april tot 3 mei', 203, 42], ['3 tot 7 mei', 227, 36], ['vanaf 7 mei', 190, 14]], g = Math.PI / 180;
  const stap = (a, koers, m) => { const b = a[1] + m * Math.cos(koers * g) / 60; return [a[0] + m * Math.sin(koers * g) / 60 / Math.cos((a[1] + b) / 2 * g), b]; };
  const eil = GEO.sg.reduce((a, p) => p.length > a.length ? p : a), binnen = q => { let r = false; eil.forEach((a, i) => { const c = eil[(i + 1) % eil.length]; if ((a[1] > q[1]) !== (c[1] > q[1]) && q[0] < (c[0] - a[0]) * (q[1] - a[1]) / (c[1] - a[1]) + a[0]) r = !r; }); return r; };
  const inZicht = q => binnen(q) || eil.some(e => mijl(q, e) < 8);
  let zon = true, n, waar, gis, spoor, gisSpoor, vlek, klaar, land, teken = () => {};
  const koers = schuif('koers', v => `${v}° (${v < 23 ? 'noord' : v < 68 ? 'noordoost' : 'oost'})`, () => teken());
  function nieuw() { n = 0; waar = gis = START; spoor = [START]; gisSpoor = [START]; vlek = 4; klaar = false; land = null; $('koers-knop').textContent = 'Vaar'; $('koers-knop').disabled = false; $('koers').disabled = false; $('koers-tekst').textContent = `${BEEN[0][0]}. Kies je koers en vaar.`; teken(); }
  teken = zet('koersplaat', b => {
    if (!spoor) return { h: 300, s: '' };
    const l0 = -59, l1 = -31, sch = b / ((l1 - l0) * Math.cos(57.3 * g)), h = Math.max(230, 10.4 * sch), top = -51.9, p = plat(l0, top, h / 10.4 < sch ? sch : sch, -57.3), px = sch / 60;
    let s = kust(GEO.ant, p, IJS, '#7ea3a8') + kust(GEO.sg, p, '#cfd8bd', INKT, 1.5);
    if (!klaar) { const v = stap(gis, koers.v, BEEN[n][1]); s += route([gis, v], p, INKT, 2.5, '2 7'); }
    s += route(gisSpoor.length > 1 ? gisSpoor : [START, START], p, INKT, 2);
    if (!klaar || !land) { const q = p(...gis); s += `<circle cx="${T.f1(q[0])}" cy="${T.f1(q[1])}" r="${T.f1(Math.max(9, vlek * px))}" fill="${zon || klaar ? '#ffc933' : '#16242e'}" fill-opacity=".3" stroke="${INKT}" stroke-width="1.5" stroke-dasharray="4 4"/>` + rond(q[0], q[1], 4, INKT, WIT, 1.5); }
    if (zon || klaar) s += route(spoor.length > 1 ? spoor : [START, START], p, ORANJE, 4) + bol(...p(...waar), klaar && !land ? ROOD : ORANJE, 9);
    const e = p(...START), z = p(-36.6, -54.95); s += bol(...e, INKT, 6) + naam(e[0] + 12, e[1] + 22, 'Elephant Island') + naam(z[0], z[1] + 20, 'Zuid-Georgië', { anker: 'middle' });
    return { h, s: raam(b, h, s) };
  });
  $('koers-knop').addEventListener('click', () => {
    if (klaar) return nieuw();
    const [dagen, m, zet_] = BEEN[n], hoek = Math.random() * 2 * Math.PI, echt = stap(waar, koers.v, m), af = stap(echt, hoek / g, zet_ * (0.75 + Math.random() * 0.4)), begin = waar;
    gis = stap(gis, koers.v, m); let eind = af;
    for (let i = 1; i <= 60; i++) { const q = [begin[0] + (af[0] - begin[0]) * i / 60, begin[1] + (af[1] - begin[1]) * i / 60]; if (inZicht(q)) { eind = q; land = q; break; } }
    waar = eind; spoor.push(waar); gisSpoor.push(gis); vlek = Math.hypot(vlek, zet_ * 1.1); n++;
    if (land || n === BEEN.length) {
      klaar = true; $('koers').disabled = true; $('koers-knop').textContent = 'Opnieuw vertrekken';
      const f = nl(mijl(waar, gis) * 1.852, 0);
      $('koers-tekst').innerHTML = land ? `<b>Land in zicht.</b> ${zon ? 'Je hebt een eiland van 170 kilometer geraakt, na twee weken op zee.' : `Zonder zon is dat geluk. Je dacht ${f} kilometer verderop te zijn.`}` : `<b>Gemist.</b> Er is geen land te zien. ${zon ? '' : `Je zit ${f} kilometer naast de plek waar je dacht te zijn. `}${waar[1] > -54.6 ? 'De westenwind duwt je verder de lege oceaan op. Terug kan niet.' : 'Je zit te ver naar het zuiden of nog te ver naar het westen, en het water is bijna op.'}`;
    } else if (zon) {
      const fout = mijl(waar, gis); gis = waar; vlek = 10; $('koers-tekst').innerHTML = `<b>De zon breekt door.</b> Je zat ${nl(fout * 1.852, 0)} kilometer naast je schatting. ${BEEN[n][0]}: stel je koers bij.`; gisSpoor = [gis];
    } else $('koers-tekst').innerHTML = `Dichte wolken. Je weet alleen wat je dacht te varen, en de cirkel wordt groter. ${BEEN[n][0]}: kies je koers.`;
    teken();
  });
  rij('koers-kies', [['zon', 'Met af en toe zon'], ['wolk', 'Zonder zon']], k => { zon = k === 'zon'; nieuw(); }, 'zon'); nieuw();
})();
