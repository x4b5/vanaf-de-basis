/* De rekenmodellen in de verdieping. Dag 0 is 1 december 2026, net als in jaar.js. Dezelfde zon als in zon.js. */
(function () {
  'use strict';
  const { model, grafiek, komma, zet } = window.Diep, { nacht, datum, duur, klok } = window.Jaar, { stand, dag } = window.zon;
  const RAD = Math.PI / 180, reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i)), ORANJE = '#ff8a3c', BLAUW = '#5a6cc4', GEEL = '#ffc72e';
  const MAANDEN = [[31, 'jan'], [121, 'apr'], [212, 'jul'], [304, 'okt']], kort = i => datum(i, { day: 'numeric', month: 'short' });
  const licht = (i, breedte) => { const l = dag(nacht(i), { breedte, lengte: 5 }).licht; return l < 1 ? 0 : l > 1439 ? 1440 : l; };

  /* vroegste avond en laatste ochtend per breedtegraad, eenmalig uitgerekend bij het eerste openen */
  let randen = null;
  const rand = b => { let v = [1e9, 0], o = [-1e9, 0]; for (let i = -32; i < 80; i++) { const d = dag(nacht(i), { breedte: b, lengte: 5 }); if (d.onder < v[0]) v = [d.onder, i]; if (d.op > o[0]) o = [d.op, i]; } return [v[1], o[1]]; };
  model('g-breedte', ['breedte'], ({ breedte: b }, svg) => {
    randen = randen || reeks(19, k => [10 + k * 3, ...rand(10 + k * 3)]);
    const [v, o] = rand(b);
    grafiek(svg, { h: 280, x: [10, 65], y: [-20, 64], links: 58, xas: [[10, '10°'], [30, '30°'], [52, '52°'], [65, '65°']], yas: [[-15, '16 nov'], [0, '1 dec'], [20, '21 dec'], [31, '1 jan'], [48, '18 jan'], [62, '1 feb']],
      lijnen: [{ p: [[10, 20.5], [65, 20.5]], kleur: '#1a1d52', dik: 2, streep: true }, { p: randen.map(q => [q[0], q[1]]), kleur: ORANJE }, { p: randen.map(q => [q[0], q[2]]), kleur: BLAUW }],
      punten: [{ x: b, y: v, kleur: ORANJE }, { x: b, y: o, kleur: BLAUW }] });
    zet('o-breedte', b + '° noord'); zet('t-breedte', `Vroegste avond rond ${datum(v)} (oranje), laatste ochtend rond ${datum(o)} (blauw). Daar zitten ${o - v} dagen tussen.`);
  });

  const verschil = i => (stand(nacht(i) + 432e5).vereffening - stand(nacht(i + 1) + 432e5).vereffening) * 60;
  model('g-zonnedag', ['zonnedag'], ({ zonnedag: i }, svg) => {
    const v = verschil(i);
    grafiek(svg, { x: [0, 365], y: [-30, 36], titel: 'seconden meer of minder dan 24 uur', xas: [[0, 'dec'], ...MAANDEN.slice(1), [365, 'dec']], yas: [[-20, '−20'], [0, '0'], [20, '+20']], lijnen: [{ p: reeks(74, k => [k * 5, verschil(k * 5)]), kleur: ORANJE }], punten: [{ x: i, y: v, kleur: GEEL }] });
    zet('o-zonnedag', datum(i)); zet('t-zonnedag', `Deze zonnedag duurt ${komma(Math.abs(v), 0)} seconden ${v < 0 ? 'korter' : 'langer'} dan 24 uur.`);
  });

  const afstand = (i, e) => { const M = (i - 33) / 365.26 * 2 * Math.PI; let E = M; for (let k = 0; k < 20; k++) E = M + e * Math.sin(E); return 1 - e * Math.cos(E); };
  model('g-ovaal', ['ovaal'], ({ ovaal: e }, svg) => {
    const p = reeks(74, k => [31 + k * 5, 1361 / afstand(31 + k * 5, e) ** 2]), snel = r => 29.78 * Math.sqrt(2 / r - 1);
    grafiek(svg, { x: [31, 396], y: [1180, 1560], titel: 'watt per vierkante meter', xas: [...MAANDEN, [396, 'jan']], yas: [[1200, '1200'], [1361, '1361'], [1500, '1500']], lijnen: [{ p, kleur: GEEL, vlak: true }, { p, kleur: ORANJE }] });
    zet('o-ovaal', komma(e, 4)); zet('t-ovaal', `Dichtstbij is er ${komma((((1 + e) / (1 - e)) ** 2 - 1) * 100, 1)}% meer zonlicht dan op het verste punt. De snelheid wisselt tussen ${komma(snel(1 + e))} en ${komma(snel(1 - e))} km/s.`);
  });

  model('g-acht', ['acht-e', 'acht-s'], (v, svg) => {
    const anders = { baan: v['acht-e'], scheef: v['acht-s'] }, p = reeks(123, k => { const s = stand(nacht(31 + k * 3) + 432e5, anders); return [s.vereffening, s.decl]; }), E = p.map(q => q[0]), nu = [31, 121, 212, 304].map(i => { const s = stand(nacht(i) + 432e5, anders); return { x: s.vereffening, y: s.decl, kleur: GEEL, r: 5, tekst: datum(i, { month: 'short' }), dx: s.vereffening < 0 ? -12 : 12, dy: 5, anker: s.vereffening < 0 ? 'end' : 'start' }; });
    grafiek(svg, { h: 380, x: [-45, 45], y: [-42, 42], links: 42, titel: 'graden boven de evenaar', xas: [[-40, '40 min achter'], [0, 'gelijk'], [40, '40 voor']], yas: [[-23.4, '−23,4'], [0, '0'], [23.4, '23,4']], lijnen: [{ p: [[0, -42], [0, 42]], kleur: '#d5d7e2', dik: 1.5 }, { p, kleur: ORANJE, dik: 5 }], punten: nu });
    zet('o-acht-e', komma(v['acht-e'], 3)); zet('o-acht-s', komma(v['acht-s']) + '°');
    const a = Math.min(...E), b = Math.max(...E);
    zet('t-acht', b - a < 1 ? 'De zon loopt het hele jaar gelijk met de klok.' : `De zon loopt hoogstens ${komma(-a)} minuten achter en ${komma(b)} minuten voor.` + (Math.abs(v['acht-e'] - .0167) < .001 && Math.abs(v['acht-s'] - 23.4) < .2 ? ' Dit is de aarde van nu: het verschil is dan ruim 14 minuten achter in februari en ruim 16 voor in november.' : ''));
  });

  model('g-daglengte', ['daglengte'], ({ daglengte: b }, svg) => {
    const p = reeks(74, k => [31 + k * 5, licht(31 + k * 5, b) / 60]), n = reeks(365, i => licht(31 + i, b)), pool = n.filter(m => m >= 1440).length;
    grafiek(svg, { x: [31, 396], y: [0, 24], titel: 'uren daglicht', xas: [...MAANDEN, [396, 'jan']], yas: [[0, '0'], [6, '6'], [12, '12'], [18, '18'], [24, '24']], lijnen: [{ p, kleur: GEEL, vlak: true }, { p, kleur: ORANJE }] });
    zet('o-daglengte', b + '°'); zet('t-daglengte', `Kortste dag ${Math.min(...n) ? duur(Math.min(...n)).trim() : 'zonder zon'}, langste dag ${pool ? '24 uur' : duur(Math.max(...n)).trim()}.` + (pool ? ` De zon gaat ${pool} dagen achter elkaar niet onder.` : ''));
  });

  const straal = (breedte, d, r) => { const b = Math.max(-89.99, Math.min(89.99, breedte)) * RAD, c = -Math.tan(b) * Math.tan(d * RAD), H = c <= -1 ? Math.PI : c >= 1 ? 0 : Math.acos(c); return 1361 / Math.PI / r / r * (H * Math.sin(b) * Math.sin(d * RAD) + Math.cos(b) * Math.cos(d * RAD) * Math.sin(H)); };
  model('g-stralen', ['straal-dag', 'straal-hoek'], (v, svg) => {
    const i = v['straal-dag'], d = stand(nacht(i) + 432e5, { scheef: v['straal-hoek'] }).decl, r = afstand(i, .0167), Q = b => straal(b, d, r), p = reeks(91, k => [-90 + k * 2, Q(-90 + k * 2)]);
    grafiek(svg, { h: 280, x: [-90, 90], y: [0, 600], titel: 'W/m², gemiddeld over 24 uur', xas: [[-90, 'zuidpool'], [0, 'evenaar'], [52, '52°'], [90, 'pool']], yas: [[0, '0'], [200, '200'], [400, '400'], [600, '600']], lijnen: [{ p, kleur: GEEL, vlak: true }, { p, kleur: ORANJE }], punten: [{ x: 65, y: Q(65), kleur: BLAUW, tekst: '65°' }] });
    zet('o-straal-dag', datum(i)); zet('o-straal-hoek', komma(v['straal-hoek']) + '°');
    zet('t-stralen', `Noordpool ${komma(Q(90), 0)}, 65° noord ${komma(Q(65), 0)}, Utrecht ${komma(Q(52.09), 0)}, evenaar ${komma(Q(0), 0)} W/m².`);
  });

  model('g-tangens', ['tangens'], ({ tangens: b }, svg) => {
    const f = q => 8 * .396 * Math.tan(q * RAD);
    grafiek(svg, { x: [0, 75], y: [0, 12.5], titel: 'minuten per dag', xas: [[0, 'evenaar'], [40, 'Madrid'], [52, 'Utrecht'], [71, 'Noordkaap']], yas: [[0, '0'], [4, '4'], [8, '8'], [12, '12']], lijnen: [{ p: reeks(76, q => [q, f(q)]), kleur: ORANJE }], punten: [{ x: b, y: f(b), kleur: GEEL }] });
    zet('o-tangens', b + '°'); zet('t-tangens', `De formule geeft ${komma(f(b))} minuten per dag. De volledige berekening van deze pagina geeft ${komma(Math.abs(licht(296, b) - licht(297, b)))}.`);
  });

  model('g-zone', ['zone', 'zone-zomer'], (v, svg) => {
    const z = v['zone-zomer'] ? 60 : 0, f = l => 780 - 4 * l + z, l = v.zone;
    grafiek(svg, { x: [-9, 24], y: [670, 890], links: 52, xas: [[-9, 'Vigo'], [5, 'Utrecht'], [15, '15°'], [24, 'Oost-Polen']], yas: [[720, '12:00'], [780, '13:00'], [840, '14:00']], lijnen: [{ p: [[-9, f(-9)], [24, f(24)]], kleur: ORANJE }], punten: [{ x: l, y: f(l), kleur: GEEL }] });
    zet('o-zone', komma(Math.abs(l), l % 1 ? 1 : 0) + '° ' + (l < 0 ? 'west' : 'oost')); const m = f(l) - 720;
    zet('t-zone', `Gemiddeld staat de zon hier om ${klok(f(l))} uur op zijn hoogste punt. ${m ? `De klok loopt ${Math.abs(m)} minuten ${m > 0 ? 'voor' : 'achter'} op de zon.` : 'Klok en zon lopen gelijk.'}`);
  });

  /* zonnewende van 2026: 21 december 20:50 uur UTC */
  const dagenTot = (j, juliaans) => { let n = 0; const s = q => q % 4 === 0 && (juliaans || q % 100 !== 0 || q % 400 === 0); if (j > 2026) for (let q = 2027; q <= j; q++) n += s(q) ? 366 : 365; else for (let q = 2026; q > j; q--) n -= s(q) ? 366 : 365; return n; };
  const wende = (j, jul) => 21 + (20 * 60 + 50) / 1440 + (j - 2026) * 365.2427 - dagenTot(j, jul);
  model('g-kalender', ['kalender', 'juliaans'], ({ kalender: j, juliaans }, svg) => {
    const p = reeks(251, k => [1900 + k, wende(1900 + k, juliaans)]), w = wende(j, juliaans), uur = Math.floor(w % 1 * 24);
    grafiek(svg, { x: [1900, 2150], y: [19.8, 24], links: 58, xas: [[1900, '1900'], [2000, '2000'], [2100, '2100'], [2150, '2150']], yas: [[20, '20 dec'], [21, '21 dec'], [22, '22 dec'], [23, '23 dec'], [24, '24 dec']], lijnen: [{ p, kleur: BLAUW, dik: 2 }], punten: [{ x: j, y: w, kleur: GEEL }] });
    zet('o-kalender', j); zet('t-kalender', `In ${j} valt de winterzonnewende op ${Math.floor(w)} december, rond ${uur} uur wereldtijd.`);
  });
})();
