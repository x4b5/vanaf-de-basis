/* Waarheen? Drie bestemmingen vanaf Elephant Island, met de westenwind. */
(function () {
  'use strict';
  const { ORANJE, PAARS, DIEP, INKT, IJS, WIT, pool, kust, route, naam, bol, raam, pad, lijn, zet, rij, $ } = T;
  const E = [-54.8, -61.1], D = { hoorn: [[-67.3, -56], 'Kaap Hoorn', 'Het dichtstbij van de drie, maar recht tegen de wind in. Een kleine zeilboot kan daar niet tegenop kruisen. Valt af.'],
    falkland: [[-58, -51.7], 'Falklandeilanden', '540 zeemijl, ongeveer 1.000 kilometer. Er is een haven met een telegraaf. Maar de wind komt er meestal uit het noordwesten, precies van die kant, en met deze lekke, zware boot kom je daar niet tegenin.'],
    georgie: [[-37.3, -54.2], 'Zuid-Georgië', 'Ruim 800 zeemijl, bijna 1.500 kilometer, over de ruigste zee ter wereld. De wind staat wel mee, en er wonen walvisvaarders. Shackleton kiest het verste doel.'],
    wachten: [E, 'Elephant Island', 'Niemand weet dat jullie hier zijn, en er komt nooit een schip langs. Het pakijs sluit het eiland straks in voor de winter. Wachten zonder dat iemand hulp haalt, is wachten op niets.'] };
  let k = '';
  const teken = zet('doelplaat', b => {
    const h = Math.min(400, Math.max(290, b * 0.55)), p0 = pool(0, 0, h * 3.9, -52), c = p0(-51.5, -57.2), p = (l, q) => { const z = p0(l, q); return [z[0] - c[0] + b * 0.5, z[1] - c[1] + h * 0.5]; };
    let s = '';
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { if (!j && i > 1) continue; const x = b * (i + 0.2) / 5, y = h * (j + 0.35) / 5; s += `<path d="M${x} ${y - 1}Q${x + 20} ${y - 3} ${x + 36} ${y}l-3 -8 20 12 -22 8 5 -7Q${x + 18} ${y + 3} ${x} ${y - 1}Z" fill="#fff" stroke="${INKT}" stroke-width="1.3" stroke-linejoin="round"/>`; }
    s += kust(GEO.ant, p, IJS, '#7ea3a8') + kust(GEO.zuid, p) + kust(GEO.sg, p) + naam(Math.max(8, p(-70.5, -49)[0] - 44), p(-70.5, -49)[1], 'Zuid-Amerika', { vet: 0 });
    Object.keys(D).forEach(i => { if (i === 'wachten') return; const q = D[i][0], a = p(...q); s += route([E, q], p, i === k ? ORANJE : INKT, i === k ? 6 : 2.5, i === k ? '' : '2 8') + bol(...a, i === k ? ORANJE : INKT, i === k ? 10 : 7) + naam(a[0] + (i === 'georgie' ? -4 : 12), a[1] - 14, D[i][1], { anker: i === 'georgie' ? 'end' : 'start' }); });
    const e = p(...E); s += bol(...e, ORANJE, 10) + naam(e[0] + 14, e[1] + 22, 'Elephant Island') + naam(b - 12, 24, 'witte pijlen: de wind', { anker: 'end', vet: 0 });
    return { h, s: raam(b, h, s, '#7fbad0') };
  });
  rij('doel-kies', [['hoorn', 'Kaap Hoorn'], ['falkland', 'Falklandeilanden'], ['georgie', 'Zuid-Georgië'], ['wachten', 'Blijven']], n => { k = n; teken(); $('doel-tekst').textContent = D[n][2]; window.Logboek?.zet('doel', n === 'wachten' ? 'Je bleef op het eiland wachten.' : `Je koos ${D[n][1]}.`, n === 'georgie'); }, '');
})();
