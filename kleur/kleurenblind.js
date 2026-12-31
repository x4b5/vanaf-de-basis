/* Eén kraampje door andere ogen (matrices van Machado e.a. 2009), en hoe het pigment op het X-chromosoom wordt doorgegeven. */
(function () {
  'use strict';
  const { vak, pad, rond, tekst, lijn, zet, schuif, keuze, $, reeks, INKT, WIT } = T;
  const SOORT = {
    gewoon: ['', 'Drie soorten kegels, elk met een eigen pigment.'],
    deutan: ['deutan', 'De middellange kegels ontbreken of lijken op de lange. Dit is de meest voorkomende vorm: ongeveer 6 van de 100 mannen, meestal in de milde variant.'],
    protan: ['protan', 'De lange kegels ontbreken of lijken op de middellange. Rood wordt ook veel donkerder. Ongeveer 2 van de 100 mannen.'],
    tritan: ['tritan', 'De korte kegels ontbreken. Zeldzaam, en even vaak bij vrouwen als bij mannen, omdat dit gen niet op het X-chromosoom ligt.']
  };
  // proefplaat: stippen met een cijfer 5 erin. Helderheid wisselt willekeurig, zodat alleen de tint het cijfer verraadt.
  let z = 11; const lot = () => (z = (z * 16807) % 2147483647) / 2147483647, stip = [];
  const LIJN = [[62, 27, 38, 27], [38, 27, 37, 48], [37, 48, 50, 44], [50, 44, 62, 52], [62, 52, 62, 66], [62, 66, 50, 75], [50, 75, 36, 70]];
  const afstand = (x, y) => Math.min(...LIJN.map(([a, b, c, d]) => { const t = Reken.klem(((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)); return Math.hypot(x - a - t * (c - a), y - b - t * (d - b)); }));
  for (let i = 0; i < 9000 && stip.length < 620; i++) { const r = 1.1 + lot() * 1.9, x = 3 + lot() * 94, y = 3 + lot() * 94; if (Math.hypot(x - 50, y - 50) + r > 48 || stip.some(s => Math.hypot(s[0] - x, s[1] - y) < s[2] + r + 0.25)) continue; const l = Math.floor(lot() * 3); stip.push([x, y, r, afstand(x, y) < 6.4 ? ['#d9824f', '#c96f43', '#e59a68'][l] : ['#a2a53c', '#8b9035', '#b6b85a'][l]]); }

  let soort, mate, plaat;
  plaat = zet('blindplaat', b => {
    const k = h => Reken.blind(h, SOORT[soort ? soort.v : 'gewoon'][0], mate ? mate.v / 100 : 1), smal = b < 760, kol = smal ? 2 : 4, vb = (b - 16 - kol * 12) / kol, vh = vb * 1.12, plek = i => [14 + (i % kol) * (vb + 12), 14 + Math.floor(i / kol) * (vh + 46)]; let s = '';
    const beeld = (i, naam, in_) => { const [x, y] = plek(i); s += vak(x, y, vb, vh, WIT, 10) + T.groep(x, y, vb / 100, in_) + tekst(x + vb / 2, y + vh + 24, naam, { anker: 'middle', vet: 1, maat: smal ? 14.5 : 15 }); };
    const tomaat = (x, y, r, h) => rond(x, y, r, k(h)) + pad(`M${x - r * 0.6} ${y - r * 0.8}L${x} ${y - r * 0.5}L${x + r * 0.6} ${y - r * 0.8}L${x} ${y - r * 1.15}Z`, k('#2f6b2a'));
    beeld(0, 'Welke is rijp?', pad('M50 108C48 70 52 40 50 8M50 34L20 24M50 52L82 38M50 72L18 66M50 84L82 80', 'none', `stroke="${k('#4a7f35')}" stroke-width="3.5"`) + [[26, 14], [72, 22], [88, 60], [12, 50], [36, 92]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="7" fill="${k('#5d9440')}"/>`).join('') + tomaat(24, 36, 12, '#7f9a36') + tomaat(76, 48, 13, '#c8372d') + tomaat(20, 78, 13, '#c8372d') + tomaat(80, 91, 12, '#7f9a36') + tomaat(52, 62, 11, '#d07a2c'));
    beeld(1, 'Welk cijfer?', stip.map(([x, y, r, h]) => rond(x, y + 6, r, k(h))).join(''));
    beeld(2, 'Welke lijn is rood?', [['M10 20H48L70 42V98', '#c8372d'], ['M10 56H34L58 80H92', '#6b8e23'], ['M24 10V38L62 76V104', '#b5651d'], ['M90 12V50L44 96H10', '#2a62c9']].map(([d, h]) => pad(d, 'none', `stroke="${k(h)}" stroke-width="7" stroke-linejoin="round"`)).join('') + [[10, 20], [70, 60], [10, 56], [92, 80], [24, 24], [90, 28], [10, 96]].map(([x, y]) => rond(x, y, 4, WIT, `stroke="${INKT}" stroke-width="2"`)).join(''));
    beeld(3, 'Welke is groen?', vak(16, 20, 68, 74, '#d5d5da', 10) + vak(24, 28, 52, 38, '#3a3a44', 4) + rond(37, 80, 6, k('#d6342c')) + rond(63, 80, 6, k('#5fae2e')) + pad('M44 34L36 48H46L42 62L58 44H48L54 34Z', '#ffffff'));
    const [, y] = plek(3); return { h: y + vh + 40, s };
  });
  const zeg = () => { plaat(); const s = soort.v; $('blind-tekst').textContent = SOORT[s][1] + (s === 'gewoon' ? ' Kies hierboven andere ogen.' : mate.v < 100 ? ' Bij ' + mate.v + '% uitval doen deze kegels hun werk nog voor een deel. Hoe lager het percentage, hoe meer kleurverschillen er overblijven.' : ''); $('mate').disabled = s === 'gewoon'; };
  mate = schuif('mate', v => v < 100 ? v + '%' : 'volledig', zeg); soort = keuze('ogen', 'gewoon', zeg); zeg();

  // erfelijkheid
  let moe, va; const erf = zet('erfplaat', b => {
    const mv = moe ? moe.v : 'drager', vv = va ? va.v : 'gewoon', mx = { gewoon: [0, 0], drager: [1, 0], blind: [1, 1] }[mv], vx = vv === 'blind' ? 1 : 0, smal = b < 620, kol = smal ? 2 : 4, vb = (b - 20 - kol * 12) / kol;
    const X = (x, y, fout) => pad(`M${x - 9} ${y - 17}L${x + 9} ${y + 17}M${x + 9} ${y - 17}L${x - 9} ${y + 17}`, 'none', `stroke="${fout ? '#b0107f' : '#168a4a'}" stroke-width="9" stroke-linecap="round"`) + (fout ? lijn(x - 13, y, x + 13, y, WIT, 3) : ''), Y = (x, y) => pad(`M${x - 8} ${y - 12}L${x} ${y}L${x + 8} ${y - 12}M${x} ${y}V${y + 14}`, 'none', 'stroke="#8a8a92" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"');
    let s = ''; const kaart = (x, y, br, naam, links, rechts, uit) => { s += vak(x, y, br, 116, WIT, 10) + tekst(x + br / 2, y + 24, naam, { anker: 'middle', vet: 1 }) + links(x + br / 2 - 20, y + 60) + rechts(x + br / 2 + 20, y + 60) + tekst(x + br / 2, y + 104, uit, { anker: 'middle', maat: 14.5 }); };
    const pb = Math.min(210, (b - 60) / 2), mxp = b / 2 - pb - 10, vxp = b / 2 + 10; kaart(mxp, 14, pb, 'moeder', (x, y) => X(x, y, mx[0]), (x, y) => X(x, y, mx[1]), ['ziet alle kleuren', 'draagster', 'kleurenblind'][mx[0] + mx[1]]); kaart(vxp, 14, pb, 'vader', (x, y) => X(x, y, vx), Y, vx ? 'kleurenblind' : 'ziet alle kleuren');
    const uit = [[0, 'dochter'], [1, 'dochter'], [0, 'zoon'], [1, 'zoon']]; uit.forEach(([m, wie], i) => { const x = 16 + (i % kol) * (vb + 12), y = 172 + Math.floor(i / kol) * 130, f = mx[m], tel = f + (wie === 'dochter' ? vx : 0); kaart(x, y, vb, wie, (a, c) => X(a, c, f), (a, c) => wie === 'dochter' ? X(a, c, vx) : Y(a, c), wie === 'zoon' ? (f ? 'kleurenblind' : 'ziet alles') : ['ziet alles', 'draagster', 'kleurenblind'][tel]); });
    s += tekst(b / 2, 158, 'vier even waarschijnlijke kinderen', { anker: 'middle' }); return { h: smal ? 432 : 304, s };
  });
  const ezeg = () => { erf(); const m = { gewoon: 0, drager: 1, blind: 2 }[moe.v], v = va.v === 'blind'; $('erf-tekst').textContent = ['Alle zonen zien rood en groen gewoon.', 'Elke zoon heeft een kans van één op twee om kleurenblind te zijn.', 'Alle zonen worden kleurenblind.'][m] + ' ' + (v ? (m === 0 ? 'Alle dochters worden draagster, en zo slaat de eigenschap een generatie over.' : m === 1 ? 'Een dochter heeft een kans van één op twee om zelf kleurenblind te zijn.' : 'Alle dochters ook.') : m === 0 ? 'De dochters ook.' : m === 1 ? 'De helft van de dochters is draagster.' : 'Alle dochters worden draagster.'); };
  moe = keuze('moeder', 'drager', ezeg); va = keuze('vader', 'gewoon', ezeg); ezeg();
})();
