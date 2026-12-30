/* Bak het heelal na: kies hoeveel gewone stof en donkere materie erin gaat en vergelijk het vlekkenspectrum met de veertien toppen en dalen van Planck (2018, deel I, tabel 5). */
(function () {
  'use strict';
  const K = window.Korrel, { $, tekst, stip, lijn } = K, RUW = Uint8Array.from(atob(window.Vlekken), c => c.charCodeAt(0)), L = [2, 12].concat(Array.from({ length: 91 }, (_, i) => 25 * (i + 1))), M = L.length;
  const TOPPEN = [[220.6, 5733, 39], [416.3, 1713, 20], [538.1, 2586, 23], [675.5, 1799, 14], [809.8, 2518, 17], [1001.1, 1049, 9], [1147.8, 1227, 9], [1290, 747, 5], [1446.8, 799, 5], [1623.8, 399, 3], [1779, 378, 3], [1919, 249, 3], [2075, 227, 6], [2241, 120, 6]];
  const reeks = (b, c) => { const i = ((b - 1) * 26 + c / 2) * M * 2; return L.map((_, j) => (RUW[i + 2 * j] + 256 * RUW[i + 2 * j + 1]) / 2); };
  const op = (y, l) => { let i = L.findIndex(x => x > l) - 1; i = Math.max(1, Math.min(M - 3, i)); const f = (l - L[i]) / (L[i + 1] - L[i]), [a, b, c, d] = [y[i - 1], y[i], y[i + 1], y[i + 2]]; return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); };
  /* afwijking in procenten, over alle toppen en dalen */
  const mis = y => 100 * Math.sqrt(TOPPEN.reduce((s, [l, d]) => s + (Math.log(Math.max(1, op(y, l)) / d)) ** 2, 0) / TOPPEN.length);
  function teken() {
    const b = +$('rec-b').value, c = +$('rec-c').value, y = reeks(b, c), svg = $('p-rec'), w = K.doek(svg, 360), smal = w < 560, X = l => 12 + l / 2300 * (w - 24), Y = v => 304 - Math.sqrt(v) / Math.sqrt(9000) * 270, p = []; for (let l = 12; l <= 2275; l += 8) p.push([X(l), Y(Math.max(0, op(y, l)))]);
    svg.innerHTML = lijn([[12, 304], [w - 12, 304]], K.INKT, 2) + lijn(p, K.DONKER, 5) + TOPPEN.map(([l, d]) => stip(X(l), Y(d), smal ? 6 : 7.5, K.INKT, 'stroke="#fff" stroke-width="2"')).join('') + tekst(12, 332, 'grote vlekken', { aan: 'start', maat: 15 }) + tekst(w - 12, 332, 'kleine vlekken', { aan: 'end', maat: 15 }) + tekst(w - 12, 24, 'sterkte van de vlekken', { aan: 'end', maat: 15 });
    const f = mis(y), rest = 100 - b - c; $('o-rec-b').textContent = `${b} procent`; $('o-rec-c').textContent = `${c} procent`; $('rec-rest').textContent = `${rest} procent`; $('rec-mis').textContent = `${K.rondaf(f, f < 10 ? 2 : 3)} procent`;
    $('rec-mix').innerHTML = [[b, K.PROTON], [c, K.DONKER], [rest, '#cfc6dd']].map(([d, k]) => `<i style="flex:${d};background:${k}"></i>`).join('');
    $('rec-tekst').textContent = f < 3 ? 'Dit is het. Vijf procent gewone stof, een kwart donkere materie, en de rest is donkere energie.' : c === 0 ? 'Dit klopt niet. Schuif met de gewone stof: zonder donkere materie lukt het bij geen enkele stand.' : f < 14 ? 'Je bent er bijna. Kijk naar de hoogte van de tweede en derde top.' : 'De lijn mist de punten. Verander één ding tegelijk en kijk welke toppen meebewegen.';
  }
  ['rec-b', 'rec-c'].forEach(i => $(i).addEventListener('input', teken)); addEventListener('resize', teken); teken();
  if (typeof window !== 'undefined') window.Recept = { reeks, op, mis };
})();
