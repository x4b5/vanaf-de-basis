/* Tekengereedschap voor de pagina over DNA. DNA is een snoer kralen, cellen zijn zachte vormen zonder omtrek.
   De vier kralen hebben vaste kleuren (A groen, T rood, C blauw, G geel) en dragen altijd hun letter, zodat kleur nooit het enige verschil is. */
(function () {
  'use strict';
  const { f1 } = window.Helder;
  const KRAAL = { A: '#7ed08f', T: '#ff8f84', C: '#8cc4f7', G: '#ffd84f' };
  const INKT = 'var(--ti)', ROOD = '#ec5f5f', DIEP = '#c73d47', PAARS = '#a94b9b';
  const pad = (d, vul = 'none', dik = 0, lijn = INKT) => `<path d="${d}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round"` : ''}/>`;
  const vak = (x, y, b, h, vul, r = 0, dik = 0, lijn = INKT) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(b)}" height="${f1(h)}" rx="${r}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}"` : ''}/>`;
  const rond = (x, y, r, vul, dik = 0, lijn = INKT) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}"` : ''}/>`;

  // een rode bloedcel: rond met een deuk, of krom als een sikkel
  const bloedcel = (x, y, r, krom, draai = 0, bleek) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(draai)}) scale(${f1(r / 10 * 100) / 100})">` + (krom
    ? pad('M-13 3Q-9 -9 1 -9.5Q10 -9 14 4Q7 -2.5 0 -2.5Q-7 -2.5 -13 3Z', PAARS) + pad('M-7 -3.6Q0 -8 7 -3.6', 'none', 1.4, '#d58fca')
    : rond(0, 0, 10, bleek ? '#f7b9b4' : ROOD) + rond(0, 0, 5, bleek ? '#fbd8d5' : DIEP)) + '</g>';

  /* De genetische code: drie letters zijn één bouwsteen. De volgorde van de letters in de tabel is TCAG. */
  const TABEL = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  const NAAM = { F: 'fenylalanine', L: 'leucine', S: 'serine', Y: 'tyrosine', '*': 'stop', C: 'cysteïne', W: 'tryptofaan', P: 'proline', H: 'histidine', Q: 'glutamine', R: 'arginine', I: 'isoleucine', M: 'methionine', T: 'threonine', N: 'asparagine', K: 'lysine', V: 'valine', A: 'alanine', D: 'asparaginezuur', E: 'glutaminezuur', G: 'glycine' };
  const steen = drie => TABEL[[...drie].reduce((s, l) => s * 4 + 'TCAG'.indexOf(l), 0)];

  // vaste toevalsgetallen, zodat een tekening bij elke stand op dezelfde plek blijft staan
  const toeval = zaad => () => { zaad = (zaad * 1664525 + 1013904223) % 4294967296; return zaad / 4294967296; };

  window.Dna = { KRAAL, INKT, ROOD, DIEP, PAARS, pad, vak, rond, bloedcel, steen, NAAM, toeval, $: id => document.getElementById(id) };
})();
