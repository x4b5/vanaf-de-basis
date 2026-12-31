/* Wachten op Elephant Island: elke stip is een dag, van 15 april tot en met 30 augustus 1916. Afstanden uit South, hoofdstuk 11. */
(function () {
  'use strict';
  const { ORANJE, PAARS, ROOD, GEEL, INKT, IJS, ZEE, WIT, GRIJS, BLEEK, tekst, naam, lijn, pad, rond, vak, bol, zet, rij, $ } = T;
  const P = [['sky', 'Southern Sky', 38, 47, 60, 'Eind mei. Drie dagen na de tocht over de bergen vaart Shackleton alweer uit, met een geleende walvisvaarder. Zo’n 110 kilometer voor het eiland ligt het pakijs. Het stalen schip kan er niet doorheen, en de kolen raken op.'],
    ['pesca', 'Instituto de Pesca', 56, 66, 20, 'Juni. Uruguay leent een vissersschip. Ze komen tot op ongeveer 37 kilometer. Dan houdt een muur van ijs hen tegen. Op het strand weet niemand het.'],
    ['emma', 'Emma', 88, 110, 100, 'Juli. Een oude zeilschoener, betaald door mensen in Punta Arenas. Storm en ijs houden haar op 185 kilometer tegen.'],
    ['yelcho', 'Yelcho', 132, 137, 0, 'Eind augustus. Een kleine sleepboot van de Chileense marine onder kapitein Luis Pardo, zonder radio en zonder extra versterking tegen het ijs. Loopt ze vast, dan kan niemand hen vinden. Het ijs is net opengegaan. Op 30 augustus trekt de mist op.']];
  let k = 'sky';
  const teken = zet('wachtplaat', b => {
    const r = P.find(q => q[0] === k), per = b < 520 ? 23 : 35, c = (b - 28) / per, rijen = Math.ceil(138 / per), y0 = 132, h = y0 + rijen * c + 14; let s = vak(0, 0, b, 96, ZEE, 14) + vak(0, 60, b, 36, ZEE);
    const ex = b - 46, x = m => ex - 22 - m / 110 * (b - 120), xs = x(r[4]);
    if (r[4]) { for (let i = 0; i < 26; i++) { const q = xs + 30 + ((i * 61) % 97) / 97 * Math.max(10, ex - 54 - xs), w = 12 + i % 4 * 5; if (q + w < ex - 16) s += pad(`M${q} ${30 + i % 5 * 12}l${w} -4l5 8l${-w} 5z`, IJS, '#8fb4bd', 1); } }
    s += pad(`M${ex - 26} 78L${ex - 8} 34L${ex + 6} 50L${ex + 18} 28L${ex + 40} 78Z`, '#8f9aa0', INKT, 2) + pad(`M${ex - 14} 48L${ex - 8} 34L${ex - 1} 42L${ex - 5} 50L${ex - 9} 45ZM${ex + 11} 40L${ex + 18} 28L${ex + 26} 46L${ex + 20} 42L${ex + 16} 49Z`, '#fff', INKT, 1.2) + naam(b - 10, 92, 'Elephant Island', { anker: 'end', maat: 14 });
    s += pad(`M${xs - 24} 58h48l-8 14h-32z`, ORANJE, INKT, 2) + vak(xs - 10, 44, 16, 14, WIT, 0, INKT, 2) + lijn(xs + 12, 58, xs + 12, 36, INKT, 2) + naam(Math.max(10, xs - 26), 26, r[4] ? `nog ${T.nl(Math.round(r[4] * 1.852))} km` : 'gered', { maat: 16 });
    s += tekst(14, 120, 'Elke stip is een dag op het eiland', { vet: 1 });
    for (let d = 0; d < 138; d++) { const X = 14 + c * (d % per + .5), Y = y0 + c * (Math.floor(d / per) + .5), nu = d >= r[2] && d <= r[3]; s += rond(X, Y, c * (nu ? .42 : .3), nu ? ORANJE : d < r[2] ? GRIJS : '#fff', INKT, nu ? 1.5 : .8); }
    return { h, s };
  });
  const toon = n => { k = n; teken(); $('wacht-tekst').textContent = P.find(q => q[0] === n)[5]; };
  rij('wacht-kies', P.map((q, i) => [q[0], `${i + 1}. ${q[1]}`]), toon, 'sky'); toon('sky');
})();
