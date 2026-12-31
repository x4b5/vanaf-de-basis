/* Hoeveel mensen heb je nodig om iets te blijven kunnen? Het model van Joseph Henrich (2004).
   Elke leerling probeert de beste van de vorige generatie na te doen. De uitkomst is een trekking uit een Gumbelverdeling:
   meestal wat slechter (hoe moeilijker, hoe slechter), heel soms beter. Kritieke groep: N* = e^(c - 0,577). */
(function () {
  'use strict';
  const { INKT, $, tekst, vak, stip, lijn, doek, rond, nl, schuif, keuze, dobbel, klem } = window.Boor;
  const KUNST = { knoop: [3, 'een knoop'], net: [5, 'een visnet'], boot: [7, 'een zeewaardige boot'] }; let wat = 'net';
  const kritiek = c => Math.exp(c - .5772);
  function reeks(N, c) { const d = dobbel(Math.round(N) * 7 + c * 1000), uit = [100]; for (let g = 0; g < 100; g++) { const best = uit[g]; uit.push(best <= 0 ? 0 : Math.max(0, best - c + Math.log(N) - Math.log(-Math.log(Math.max(1e-9, d()))))); } return uit; }
  function teken() {
    const N = Math.round(10 ** (Math.log10(5) + $('groep').value / 1000 * (Math.log10(5000) - Math.log10(5)))), c = KUNST[wat][0] - ($('schrift').checked ? 2 : 0), r = reeks(N, c), svg = $('p-leren'), h = 330, b = doek(svg, h), L = 14, R = b - 14, t = 92, o = h - 34, Y = v => o - klem(v / top) * (o - t), X = g => L + g / 100 * (R - L), krit = kritiek(c), eind = r[100], top = Math.max(250, Math.max(...r) * 1.05); let s = '';
    const pop = Math.min(N, Math.floor((b - 28) / 13) * 4), rij = Math.ceil(pop / 4); for (let i = 0; i < pop; i++) s += stip(L + 6 + Math.floor(i / 4) * 13, 14 + i % 4 * 13, 4.6, '#2f6fd0'); if (N > pop) s += tekst(R, 78, `en nog ${nl(N - pop)}`, { aan: 'end', maat: 15 });
    s += vak(L, t, R - L, o - t, '#fff') + lijn([[L, Y(100)], [R, Y(100)]], '#b9aab4', 2, 'stroke-dasharray="6 6"') + tekst(R - 6, Y(100) - 8, 'wat ze in het begin konden', { aan: 'end', maat: 15 });
    const kl = eind > 100 ? '#2f6fd0' : '#d8334a'; s += lijn(r.map((v, g) => [X(g), Y(v)]), kl, 4) + tekst(L, o + 22, 'nu', { maat: 15 }) + tekst(R, o + 22, '100 generaties later', { aan: 'end', maat: 15 }); svg.innerHTML = s;
    $('o-groep').textContent = `${nl(N)} mensen`; const nul = r.findIndex(v => v <= 0);
    $('leren-tekst').textContent = (nul > 0 ? `Na ${nul} generaties kan niemand meer ${KUNST[wat][1]} maken. ` : eind > 130 ? 'De groep wordt er steeds beter in. ' : eind < 70 ? 'De kunst gaat langzaam achteruit. ' : 'Het blijft ongeveer gelijk. ') + `In dit model ligt de grens bij ${krit < 20 ? Math.round(krit) : rond(krit)} mensen die van elkaar leren.`;
  }
  keuze('kunst', [['knoop', 'Een knoop'], ['net', 'Een visnet'], ['boot', 'Een zeewaardige boot']], wat, k => { wat = k; teken(); }); $('schrift').addEventListener('change', teken); schuif('groep', teken);
})();
