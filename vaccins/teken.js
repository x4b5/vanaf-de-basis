/* Tekengereedschap voor de vaccins: alles is opgebouwd uit bobbels en kralen, zoals moleculen er ongeveer uitzien.
   Vaste kleuren: paars is altijd het recept (mRNA), rood de stekel, geel vet, groenblauw een antistof, blauw de celkern. */
(function () {
  'use strict';
  const { f1, reeks } = window.Helder, G = window.Glas; // de glans komt uit kunst.js
  const C = { inkt: '#3d1230', recept: '#7a4fe0', receptD: '#43238f', stekel: '#ee3f55', stekelD: '#8f1129', vet: '#ffc93c', vetD: '#a86f00', anti: '#12b3a0', antiD: '#075a51', kern: '#7d9cf0', kernD: '#2f468f',
    huid: '#ffd6b8', huidD: '#c98a66', cel: '#ffe9dc', virus: '#8fa3b8', virusD: '#42556b', licht: '#fff6ef', wit: '#ffffff', eiwit: '#f59bb8', groen: '#8fd06a', groenD: '#3c7420' };
  // toeval dat elke keer hetzelfde uitvalt, zodat een tekening niet verspringt
  const toeval = zaad => () => { zaad = (zaad * 16807) % 2147483647; return (zaad - 1) / 2147483646; };
  const g = (inhoud, x = 0, y = 0, s = 1, draai = 0, meer = '') => `<g transform="translate(${f1(x)} ${f1(y)})${draai ? ` rotate(${f1(draai)})` : ''}${s !== 1 ? ` scale(${Number(s.toFixed(3))})` : ''}" ${meer}>${inhoud}</g>`;
  const pad = (d, vul = 'none', lijn = C.inkt, dik = 5) => { const rand = v => `<path d="${d}" fill="${v}" stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round"/>`; return vul === 'none' ? rand(vul) + G.staaf(d, lijn, dik) : dik ? `<path d="${d}" fill="${vul}"/>` + G.vlak(d, dik) + rand('none') : rand(vul); };
  const rond = (x, y, r, vul, lijn = 'none', dik = 4) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}"${lijn === 'none' ? '' : ` stroke="${lijn}" stroke-width="${dik}"`}/>` + G.bol(x, y, r, 1);
  /* een bobbel: een rondje met n bulten */
  function bobbel(x, y, r, n, vul, lijn = C.inkt, dik = 4, plat = 1) {
    const p = i => [x + Math.cos(i / n * 2 * Math.PI) * r, y + Math.sin(i / n * 2 * Math.PI) * r * plat].map(f1).join(' '), b = f1(r * Math.sin(Math.PI / n) * 1.12);
    return `<path d="M${p(0)}${reeks(n, i => `A${b} ${b} 0 0 1 ${p(i + 1)}`)}Z" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round"/>` + G.bol(x, y, r, plat, dik > 3);
  }
  /* een snoer kralen langs een lijn: ronde streepjes met lengte nul */
  const kralen = (d, vul, lijn, maat, stap = maat * 0.86, rand = maat * 0.36) => [[lijn, maat + rand], [vul, maat]].map(([k, w]) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${f1(w)}" stroke-dasharray="0 ${f1(stap)}" stroke-linecap="round"/>`).join('') + G.snoer(d, maat, stap);
  const cirkel = (x, y, r) => `M${f1(x - r)} ${f1(y)}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0`;
  /* een celwand: twee rijen kralen met staartjes ertussen */
  const wand = (x, y, r, maat, vul, lijn) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${lijn}" stroke-opacity=".35" stroke-width="${f1(maat * 1.7)}" stroke-dasharray="3 ${f1(maat * 0.55)}"/>` + kralen(cirkel(x, y, r + maat * 0.85), vul, lijn, maat) + kralen(cirkel(x, y, r - maat * 0.85), vul, lijn, maat);

  /* de spelers; elk staat met zijn voet of midden op (0, 0) */
  const streng = (s = 1, deel = 1, k = C.recept, d = C.receptD) => { const lang = 'M-62 8C-40 -34 -22 -30 -8 4S26 40 40 4S62 -22 70 -6'; return `<g transform="scale(${s})">` + (deel === 1 ? kralen(lang, k, d, 15, 13, 6) : [['M-62 8C-52 -12 -44 -22 -36 -22', -14, -8], ['M-20 -18Q-10 -4 -4 12', 0, 14], ['M8 24Q24 34 36 10', 6, 4], ['M46 -6Q58 -18 70 -6', 18, -14]].map(([p, x, y]) => g(kralen(p, k, d, 15, 13, 6), x * deel, y * deel)).join('')) + '</g>'; };
  const stekel = (s = 1) => `<g transform="scale(${s})">${pad('M0 2V-26', 'none', C.stekelD, 13)}${pad('M0 0V-26', 'none', C.stekel, 6)}${bobbel(0, -44, 20, 7, C.stekel, C.stekelD, 4)}${rond(-6, -50, 5, '#ffb3bd')}</g>`;
  const antistof = (s = 1) => `<g transform="scale(${s})">${[[C.antiD, 17], [C.anti, 9]].map(([k, w]) => pad('M0 30V0L-22 -24M0 0L22 -24', 'none', k, w)).join('')}</g>`;
  const virus = (s = 1, n = 9) => `<g transform="scale(${s})">${reeks(n, i => `<g transform="rotate(${f1(i * 360 / n)}) translate(0 -38)">${stekel(0.62)}</g>`)}${bobbel(0, 0, 40, 12, C.virus, C.virusD, 5)}${rond(-12, -14, 8, '#c3d0dd')}</g>`;
  const vetbol = (s = 1, k = C.recept, d = C.receptD) => `<g transform="scale(${s})">${rond(0, 0, 50, '#fff3cc')}${g(streng(0.52, 1, k, d), 0, -8)}${g(streng(0.42, 1, k, d), 2, 18, 1, 160)}${kralen(cirkel(0, 0, 50), C.vet, C.vetD, 17, 15.7, 6)}</g>`;
  // een RNase: een eiwit met een groef waar de RNA-streng in valt
  const rnase = (s = 1) => `<g transform="scale(${s})">${bobbel(-4, 16, 27, 8, C.groen, C.groenD, 5, 0.8)}${bobbel(-4, -18, 25, 8, C.groen, C.groenD, 5, 0.8)}${pad('M-6 -1H26', 'none', C.groenD, 10)}</g>`;
  const ribosoom = (s = 1) => `<g transform="scale(${s})">${bobbel(0, -16, 26, 8, '#b8c4e8', '#5b6aa3', 4, 0.85)}${bobbel(0, 16, 20, 7, '#d6ddf4', '#5b6aa3', 4, 0.6)}</g>`;

  window.Teken = { C, toeval, g, pad, rond, bobbel, kralen, cirkel, wand, streng, stekel, antistof, virus, vetbol, rnase, ribosoom, f1, reeks };
})();
