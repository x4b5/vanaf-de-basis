/* Vermogen per kilo. Elk getal is hier uitgerekend uit vermogen en massa, zodat je het kunt narekenen. */
(function () {
  'use strict';
  const { INKT, $, tekst, vak, stip, lijn, doek, rond, schuif, klem } = window.Boor;
  // naam, watt, kilo, kleur. Mensheid: 600 EJ per jaar en 8,2 miljard mensen van gemiddeld 50 kilo
  const W = [['De zon', 3.83e26, 1.99e30, '#ff8a2b'], ['Een mens in rust', 80, 70, '#3f9d4f'], ['Een brein', 20, 1.35, '#2f6fd0'], ['De mensheid met al haar machines', 600e18 / (365.25 * 86400), 8.2e9 * 50, '#7d3cc4'], ['Een ledlamp', 8, .05, '#8d7a86']];
  let open = false;
  const zeg = v => v < .01 ? `${rond(v * 1000)} duizendste watt` : `${rond(v)} watt`;
  function teken() {
    const svg = $('p-watt'), n = open ? W.length : 1, h = 62, t = 34, b = doek(svg, t + W.length * h + 34), L = 12, R = b - 12, X = v => L + klem((Math.log10(v) + 4) / 7) * (R - L), gok = 10 ** (-4 + $('gok').value / 1000 * 7), o = t + W.length * h; let s = '';
    [[1e-4, b < 480 ? '0,0001' : '0,0001 watt', 'start'], [1e-2, '0,01', 'middle'], [1, '1', 'middle'], [100, b < 480 ? '100 watt' : '100', 'middle']].forEach(([v, q, a]) => { s += lijn([[X(v), t - 6], [X(v), o]], '#d9cdd6', 1.5) + tekst(X(v), o + 20, q, { aan: a, maat: 15 }); });
    W.forEach(([naam, w, kg, kl], i) => { const y = t + i * h, v = w / kg, zie = open || i === 1; s += tekst(L, y + 16, naam + (zie ? `: ${zeg(v)}` : ''), { vet: 600 }) + (zie ? vak(L, y + 24, Math.max(4, X(v) - L), 20, kl, 'rx="5"') : vak(L, y + 24, R - L, 20, 'none', 'rx="5" stroke="#b9aab4" stroke-width="2" stroke-dasharray="6 6"')); });
    s += lijn([[X(gok), 18], [X(gok), t + 48]], INKT, 3) + stip(X(gok), 14, 8, '#ffd23f', `stroke="${INKT}" stroke-width="2.5"`) + tekst(X(gok) + (X(gok) > b / 2 ? -14 : 14), 19, 'jouw gok', { aan: X(gok) > b / 2 ? 'end' : 'start', maat: 15 });
    svg.innerHTML = s; $('o-gok').textContent = `${zeg(gok)} per kilo`;
    const zon = W[0][1] / W[0][2], f = gok / zon; $('watt-tekst').textContent = !open ? 'Een mens in rust geeft ruim 1 watt per kilo af. Dat staat er als houvast. Zet je gok voor de zon en kijk dan.' : (f < 3 && f > 1 / 3 ? 'Goed gegokt. ' : f > 1 ? `Je gok was ongeveer ${rond(f, 1)} keer te hoog. ` : `Je gok was ongeveer ${rond(1 / f, 1)} keer te laag. `) + `Per kilo ben jij bijna ${rond(80 / 70 / zon, 1)} keer zo fel als de zon. De zon is alleen zo heet omdat hij zo ontzettend groot is: al die kleine beetjes warmte kunnen nauwelijks weg.`;
  }
  $('watt-kijk').addEventListener('click', () => { open = !open; $('watt-kijk').textContent = open ? 'Verberg de antwoorden' : 'Laat de antwoorden zien'; teken(); });
  schuif('gok', teken);
})();
