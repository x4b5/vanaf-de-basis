/* Tekengereedschap voor deze map: een landschap. Zachte kleurverlopen in de lucht, silhouetten zonder omtrek en een grote zon. */
(function () {
  'use strict';
  const { reeks, f1 } = window.Helder;
  const pad = (d, vul = 'none', dik = 0, lijn = 'none', extra = '') => `<path d="${d}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const rond = (x, y, r, vul, dik = 0, lijn = 'none') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}"/>`;
  /* Vast toeval: elke keer dezelfde sterren. */
  const dobbel = zaad => () => (zaad = (zaad * 16807) % 2147483647) / 2147483647;
  const ster = (x, y, g = 1) => pad(`M${f1(x)} ${f1(y - 6 * g)}q${1.2 * g} ${4.8 * g} ${6 * g} ${6 * g}q${-4.8 * g} ${1.2 * g} ${-6 * g} ${6 * g}q${-1.2 * g} ${-4.8 * g} ${-6 * g} ${-6 * g}q${4.8 * g} ${-1.2 * g} ${6 * g} ${-6 * g}Z`, '#ffffff');
  const zon = (x, y, r, stralen = 12) => rond(x, y, r * 1.75, 'rgb(255 210 63 / .35)') + pad(reeks(stralen, i => { const h = i / stralen * 6.2832; return `M${f1(x + Math.cos(h) * r * 1.3)} ${f1(y + Math.sin(h) * r * 1.3)}L${f1(x + Math.cos(h) * r * 1.6)} ${f1(y + Math.sin(h) * r * 1.6)}`; }), 'none', Math.max(2, r * .16), '#ff8a3c') + rond(x, y, r, '#ffc72e', Math.max(2, r * .1), '#ff8a3c');
  const verloop = (id, kleuren, schuin = false) => `<linearGradient id="${id}" x1="0" y1="0" x2="${schuin ? 1 : 0}" y2="${schuin ? 0 : 1}">${kleuren.map(([k, o]) => `<stop offset="${o}" stop-color="${k}"/>`).join('')}</linearGradient>`;
  window.Teken = { pad, rond, dobbel, ster, zon, verloop };
})();
