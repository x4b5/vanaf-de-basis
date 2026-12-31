/* Proeven over kosten: boren naar warmte, de prijs per kilowatt en het zoeken naar CO₂ in de lucht. */
(function () {
  'use strict';
  const { K, $, f1, klem, nl, tekst, lijn, pad, rond, vak, zet, schuif, rij, zeg } = Teken;
  // rechte lijn vanaf 10,1 graden: Nederland 31,3 graden per km (gemeten), Utah omgerekend uit 204 graden op 2,74 km
  const PLEK = { nl: 31.3, utah: 70.8 }; let plek = 'nl';
  const T = (d, p = plek) => 10.1 + PLEK[p] * d, km = schuif('aarde-km', x => nl(x, 1) + ' km', () => { aarde(); aardeTekst(); });
  const meng = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const warm = t => { const u = klem((t - 10) / 300, 0, 1); return u < .5 ? meng('#efe3cf', '#ffb070', u * 2) : meng('#ffb070', '#e2482f', (u - .5) * 2); };
  const aarde = zet('p-aarde', b => {
    const g = 62, per = 62, h = g + 6 * per + 14, d = km.v, x = b * .46, y = g + d * per; let s = vak(0, 0, b, g, '#d9f1fb');
    for (let i = 0; i < 60; i++) s += vak(0, g + i * per / 10, b, per / 10 + 1, warm(T(i / 10)));
    s += vak(0, h - 14, b, 14, warm(T(6))) + lijn(0, g, b, g, '#5f9a3c', 6);
    for (let i = 1; i <= 6; i++) s += lijn(0, g + i * per, 12, g + i * per, K.inkt, 2) + tekst(17, g + i * per + 5, `${i} km`, { maat: 14.5, rand: 1 });
    const dom = per * .112; s += pad(`M${f1(b * .1)} ${g - 2}v${f1(-dom * .7)}l2 ${f1(-dom * .3)}l2 ${f1(dom * .3)}v${f1(dom * .7)}Z`, K.inkt, K.inkt, 1) + tekst(b * .1 + 12, g - 12, 'Domtoren', { maat: 14 });
    s += vak(x - 13, g - 34, 26, 32, K.oranje, 2, K.inkt, 2) + lijn(x, g - 52, x, g - 34, K.inkt, 3) + lijn(x, g, x, y, K.inkt, 6) + lijn(x, g, x, y, K.geel, 2.4) + rond(x, y, 7, K.geel, K.inkt, 2.5);
    if (plek === 'utah' && d >= 2.5 && d <= 3) { const w = Math.min(1.52 * per, b - x - 12); s += lijn(x, y, x + w, y, K.inkt, 6) + lijn(x, y, x + w, y, K.geel, 2.4); }
    // het bordje staat naast de punt, en erboven als de put opzij gaat
    const lx = klem(x + 16, 0, b - 92), ly = d < .4 ? y + 8 : plek === 'utah' && d >= 2.5 && d <= 3 ? y - 44 : y - 15;
    s += vak(lx, ly, 82, 30, '#fff', 8, K.inkt, 2) + tekst(lx + 41, ly + 21, nl(T(d)) + ' °C', { anker: 'middle', vet: 1, maat: 16 });
    return { h, s };
  });
  function aardeTekst() {
    const d = km.v, t = T(d), nodig = (150 - 10.1) / PLEK[plek];
    zeg('aarde-tekst', (t < 45 ? '<b>Het is op deze diepte hoogstens lauw.</b> Een huis verwarmen lukt alleen met een warmtepomp erbij, die de warmte naar een hogere temperatuur brengt.' : t < 100 ? '<b>Heet genoeg voor kassen en huizen.</b> ' + (plek === 'nl' ? 'Hier zitten de meeste Nederlandse aardwarmteputten. ' : '') + 'Stroom maken heeft weinig zin: daarvoor is het verschil met buiten te klein.' : t < 150 ? '<b>Stroom maken kan, maar levert weinig op.</b> Van de warmte wordt maar een klein deel stroom.' : '<b>Heet genoeg voor een elektriciteitscentrale.</b>') + (t >= 150 && plek === 'nl' ? ` In Nederland moet je daarvoor gemiddeld ${nl(nodig, 1)} kilometer diep, ruim twee keer zo diep als in Utah.` : t >= 150 ? ` In Utah bereik je dat al rond ${nl(nodig, 1)} kilometer. Dieper is het nog heter, en dan levert een put meer stroom.${d >= 2.5 && d <= 3 ? ' Op ongeveer deze diepte gaat de put van Fervo anderhalve kilometer opzij, zoals in de tekening. De tweede put, waardoor het hete water omhoogkomt, is niet getekend.' : ''}` : ''));
  }
  rij('aarde-plek', [['nl', 'Nederland'], ['utah', 'Utah, bij Cape Station']], plek, k => { plek = k; aarde(); aardeTekst(); }); aardeTekst();

  Teken.balken('p-prijs', [['Cape Station, eerste deel, 2026', 7000, '$ 7.000', K.groen], ['Cape Station, volgende deel, 2028', 5500, '$ 5.500', K.oranje, 1], ['Doel van het bedrijf, zonder jaartal', 3000, '$ 3.000', K.oranje, 1], ['Gascentrale, gemiddeld in 2025', 2157, '$ 2.157', K.blauw]], 7000, 74);

  /* ---------- zoek de CO₂ ---------- */
  const N = 2400; let waar = 'lucht', plekken = new Set(), gevonden = false, klikken = 0, t0 = 0, raster = null, laat = false;
  const hussel = () => { const n = waar === 'lucht' ? 1 : N / 10, z = new Set(); while (z.size < n) z.add(Math.floor(Math.random() * N)); plekken = z; gevonden = laat = false; klikken = 0; t0 = 0; };
  hussel();
  const co2 = zet('p-co2', b => {
    const kol = b < 480 ? 48 : 80, w = (b - 12) / kol, r = Math.ceil(N / kol); raster = { kol, w }; let g = '', o = '';
    for (let i = 0; i < N; i++) { const x = 6 + (i % kol + .5) * w, y = 6 + (Math.floor(i / kol) + .5) * w; if (plekken.has(i)) { const m = Math.max(4.6, w * .62); o += vak(x - m / 2, y - m / 2, m, m, '#f07a1c', .5); if (waar === 'lucht' && (gevonden || laat)) o += rond(x, y, 17, 'none', K.rood, 4); } else g += `M${f1(x - w * .27)} ${f1(y)}a${f1(w * .27)} ${f1(w * .27)} 0 1 0 ${f1(w * .54)} 0a${f1(w * .27)} ${f1(w * .27)} 0 1 0 ${f1(-w * .54)} 0`; }
    return { h: r * w + 12, s: vak(0, 0, b, r * w + 12, '#fff') + `<path d="${g}" fill="#a9b3c6"/>` + o };
  });
  const co2Tekst = t => zeg('co2-tekst', t);
  const beginTekst = () => co2Tekst(waar === 'lucht' ? 'Zoek het oranje vierkantje en klik erop.' : '<b>In een schoorsteen hoef je niet te zoeken.</b> In rookgas is 3 tot 20 procent CO₂. Hier zie je 10 procent: 240 van de 2.400 deeltjes. Daar afvangen kost daarom veel minder moeite dan uit gewone lucht.');
  $('p-co2').addEventListener('click', e => {
    if (waar !== 'lucht' || gevonden || laat) return; if (!t0) t0 = performance.now(); klikken++;
    const q = $('p-co2').getBoundingClientRect(), i = [...plekken][0], x = 6 + (i % raster.kol + .5) * raster.w, y = 6 + (Math.floor(i / raster.kol) + .5) * raster.w;
    if (Math.hypot(e.clientX - q.left - x, e.clientY - q.top - y) < 15) { gevonden = true; co2(); co2Tekst(`<b>Gevonden${klikken > 1 ? `, bij klik ${klikken}` : ''}.</b> Een machine moet dit deeltje eruit vissen en de andere 2.399 met rust laten. Voor één ton CO₂ moet er 1,8 miljoen kubieke meter lucht doorheen.`); } else co2Tekst('Daar zit het niet. Zoek verder, of druk op ‘Laat het zien’.');
  });
  $('co2-toon').addEventListener('click', () => { laat = true; co2(); co2Tekst('<b>Daar zit het, in de rode cirkel.</b> Eén op de 2.400. Een machine moet dit deeltje eruit vissen en de rest met rust laten.'); });
  const knoppen = () => { $('co2-toon').hidden = waar !== 'lucht'; };
  $('co2-weer').addEventListener('click', () => { hussel(); co2(); beginTekst(); });
  rij('co2-waar', [['lucht', 'Gewone buitenlucht'], ['pijp', 'Rook uit een schoorsteen']], waar, k => { waar = k; hussel(); knoppen(); co2(); beginTekst(); });
  beginTekst();
})();
