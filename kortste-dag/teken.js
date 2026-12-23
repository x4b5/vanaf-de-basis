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
  /* Een dorp in silhouet, met hier en daar licht achter de ramen. */
  function dorp(x0, x1, y) {
    const rnd = dobbel(23), D = '#26326f', L = '#3a4a96';
    let ver = `M${x0} ${y}`, s = '', x = x0 + 14, k = 0;
    for (let a = x0; a <= x1; a += 20) ver += `L${a} ${f1(y - 13 - 7 * Math.sin(a / 70) - 4 * Math.sin(a / 23))}`;
    s += pad(ver + `L${x1} ${y}Z`, L);
    while (x < x1 - 60) {
      const soort = k++ % 7;
      if (soort === 3) { // kerk
        s += pad(`M${x} ${y}v-20l8 -7h26v27ZM${x + 26} ${y}v-34l7 -13l7 13v34Z`, D) + pad(`M${x + 31} ${y - 24}h4v7h-4Z`, '#ffd23f'); x += 56;
      } else if (soort === 5) { // molen
        s += pad(`M${x + 12} ${y}l4 -28h12l4 28Z`, D) + pad(`M${x + 22} ${y - 28}l15 -13M${x + 22} ${y - 28}l-15 13M${x + 22} ${y - 28}l13 15M${x + 22} ${y - 28}l-13 -15`, 'none', 3, D); x += 52;
      } else if (soort === 1 || soort === 6) { // bomen
        s += rond(x + 9, y - 14, 10, D) + rond(x + 25, y - 10, 8, D) + pad(`M${x + 9} ${y}v-8M${x + 25} ${y}v-6`, 'none', 3, D); x += 44;
      } else { // huis
        const b = 24 + rnd() * 14, h = 13 + rnd() * 5;
        s += pad(`M${f1(x)} ${y}v${f1(-h)}l${f1(b / 2)} -11l${f1(b / 2)} 11v${f1(h)}Z`, D) + pad(`M${f1(x + 5)} ${f1(y - h + 2)}h6v6h-6Z`, '#ffd23f') + (rnd() > .4 ? pad(`M${f1(x + b - 11)} ${f1(y - h + 2)}h6v6h-6Z`, '#ffd23f') : ''); x += b + 10 + rnd() * 26;
      }
    }
    return s;
  }
  window.Teken = { pad, rond, dobbel, ster, zon, verloop, dorp };
})();
