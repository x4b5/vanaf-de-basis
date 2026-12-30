/* Aandeel van de volwassen zwarte ("nonwhite") bevolking dat als kiezer stond ingeschreven, voor de wet en in 1967.
   Bron: U.S. Commission on Civil Rights, Political Participation, 1968. Wit in Texas is in de scan niet leesbaar. */
(function () {
  'use strict';
  const { GEEL, INKT, BLEEK, WIT, tekst, lijn, vak, zet, nl, $ } = T;
  const S = [['Mississippi', 6.7, 59.8, 69.9, 91.5], ['Alabama', 19.3, 51.6, 69.2, 89.6], ['Georgia', 27.4, 52.6, 62.6, 80.3], ['Louisiana', 31.6, 58.9, 80.5, 93.1], ['South Carolina', 37.3, 51.2, 75.7, 81.7], ['Virginia', 38.3, 55.6, 61.1, 63.4], ['Arkansas', 40.4, 62.8, 65.5, 72.4], ['North Carolina', 46.8, 51.3, 96.8, 83], ['Florida', 51.2, 63.6, 74.8, 81.4], ['Texas', 53.1, 61.6], ['Tennessee', 69.5, 71.7, 72.9, 80.6]];
  let na = 0;
  const teken = zet('kiezersplaat', b => {
    const smal = b < 560, l = smal ? 116 : 150, r = 20, rh = smal ? 31 : 34, w = b - l - r - 34, x = v => l + v / 100 * w, top = 40; let u = '';
    [0, 50, 100].forEach(v => { u += lijn(x(v), top - 8, x(v), top + S.length * rh, BLEEK, 1.5) + tekst(x(v), 22, v + '%', { anker: v ? 'middle' : 'start', maat: 14.5 }); });
    S.forEach((s, i) => { const y = top + i * rh, v = s[1 + na], wit = s[3 + na]; u += tekst(l - 10, y + rh / 2 + 4, s[0], { anker: 'end', maat: smal ? 14.5 : 16 }) + vak(l, y + 5, x(v) - l, rh - 10, GEEL, 0, INKT, 1.8); if (na) u += lijn(x(s[1]), y + 5, x(s[1]), y + rh - 5, INKT, 1.8, '3 3'); if (wit) u += vak(x(wit) - 2.5, y + 2, 5, rh - 4, INKT); u += tekst(x(v) + (wit && Math.abs(x(wit) - x(v) - 22) < 24 ? -8 : 8), y + rh / 2 + 5, nl(v, 0), { vet: 1, maat: 15, anker: wit && Math.abs(x(wit) - x(v) - 22) < 24 ? 'end' : 'start' }); });
    return { h: top + S.length * rh + 12, s: u };
  });
  T.rij('kiezers-kies', [['0', 'Vóór de wet'], ['1', 'In 1967']], k => { na = +k; teken(); $('kiezers-tekst').textContent = na ? 'In twee jaar tijd gaat Mississippi van 7 naar 60 op de 100. Waar plaatselijke ambtenaren zwarte mensen bleven weigeren, stuurde de landelijke regering eigen ambtenaren om hen in te schrijven. De stippellijn laat zien hoe lang de balk vóór de wet was.' : 'In Mississippi staan 7 van elke 100 zwarte volwassenen ingeschreven. Probeer daarna 1967.'; }, '0');
})();
