/* Tekengereedschap van deze map: lantaarns. Effen vlakken zonder omtrek, en in iedereen zit een rond raampje.
   Geel raampje: er brandt licht, daar maakt iemand iets mee. Donker raampje: niemand thuis. Oranje rond is een cel, turkoois vierkant een chip. */
(function () {
  'use strict';
  const INKT = '#341346', LICHT = '#ffe45c', UIT = '#5b3a70', CEL = '#ff8f3a', CHIP = '#19b8a6', PAARS = '#8d5bb0', HUID = '#f2b48c', WIT = '#ffffff', BLEEK = '#f7e6d2';
  const vlek = (d, vul) => `<path d="${d}" fill="${vul}"/>`;
  const streep = (d, lijn = INKT, dik = 3) => `<path d="${d}" fill="none" stroke="${lijn}" stroke-width="${dik}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const vak = (x, y, b, h, vul, r = 0) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}" fill="${vul}"/>`;
  const rond = (x, y, r, vul) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${vul}"/>`;
  const tekst = (x, y, t, maat = 16, extra = '') => `<text x="${x}" y="${y}" style="font-size:${maat}px" ${extra}>${t}</text>`;

  // Raampje met een poppetje erin; de klasse aan op de knop eromheen zet het licht aan (zie filosofie.css).
  const raam = (x, y, r) => `<g class="raam">${rond(x, y, r + 14, LICHT).replace('<circle', '<circle class="gloed"')}${rond(x, y, r + 3.5, INKT)}<circle class="glas" cx="${x}" cy="${y}" r="${r}"/>` +
    `<path class="pop" d="M${x - r * .5} ${y + r * .8}q0 ${-r * .8} ${r * .5} ${-r * .8}t${r * .5} ${r * .8}Z M${x - r * .3} ${y - r * .3}a${r * .3} ${r * .3} 0 1 0 ${r * .6} 0a${r * .3} ${r * .3} 0 1 0 ${-r * .6} 0Z"/></g>`;

  /* Iedereen staat op y = 160 in een vak van 130 bij 170. */
  const WEZENS = [
    { id: 'steen', naam: 'Een steen', hij: 'de steen', svg: vlek('M10 160L18 112L48 82L92 88L122 124L124 160Z', '#8b93a7') + vlek('M18 112L48 82L92 88L70 116Z', '#aab2c4') + raam(70, 134, 15) },
    { id: 'thermostaat', naam: 'Een thermostaat', hij: 'de thermostaat', svg: vak(14, 48, 102, 102, WIT, 22) + vak(14, 48, 102, 14, '#ffe3c7', 7) + tekst(65, 88, '20°', 26, 'text-anchor="middle" font-weight="600"') + raam(65, 118, 15) },
    { id: 'boom', naam: 'Een boom', hij: 'de boom', svg: vak(54, 88, 22, 72, '#9a5a33', 4) + rond(65, 48, 42, '#3f9b57') + rond(32, 72, 28, '#3f9b57') + rond(98, 72, 28, '#3f9b57') + rond(54, 36, 18, '#62bb72') + raam(65, 68, 15) },
    { id: 'hommel', naam: 'Een hommel', hij: 'de hommel', svg: `<ellipse cx="52" cy="66" rx="20" ry="32" fill="#e6f6ff" transform="rotate(-24 52 66)"/><ellipse cx="82" cy="66" rx="18" ry="30" fill="#cdeafc" transform="rotate(22 82 66)"/>` + vlek('M10 112q0 -32 46 -32t54 32t-54 32t-46 -32Z', '#2e2230') + vlek('M30 85q-14 26 0 54l14 4q-14 -30 0 -62Z', '#ffc21a') + vlek('M12 100q-6 12 1 24l10 9q-8 -20 1 -43Z', WIT) + rond(108, 108, 16, '#2e2230') + rond(114, 104, 4, WIT) + streep('M114 93q4 -12 12 -12M50 143l-6 14M66 144l0 14M82 141l6 14', '#2e2230', 4) + raam(72, 112, 15) },
    { id: 'hond', naam: 'Een hond', hij: 'de hond', svg: vlek('M28 160V96q0 -14 16 -14h32L84 48q4 -16 22 -14l20 14q4 14 -12 16l-6 2l-6 34V160H86V126H44V160Z', '#b8672f') + vlek('M84 46q-16 2 -14 30q10 4 16 -8Z', '#7d3f17') + streep('M30 94Q8 84 12 60', '#b8672f', 9) + rond(103, 46, 3.4, INKT) + rond(124, 50, 4.6, INKT) + raam(60, 105, 15) },
    { id: 'baby', naam: 'Een baby', hij: 'de baby', svg: vlek('M22 160q0 -52 43 -52t43 52Z', '#6fc7e8') + rond(65, 72, 38, HUID) + streep('M65 34q-2 -12 10 -10', '#9a5a33', 4) + rond(51, 70, 4, INKT) + rond(79, 70, 4, INKT) + streep('M56 86q9 7 18 0', INKT, 3) + raam(65, 134, 15) },
    { id: 'buur', naam: 'Je buurvrouw', hij: 'je buurvrouw', svg: vlek('M16 160V122q0 -26 28 -26h42q28 0 28 26v38Z', '#e2467c') + vlek('M34 86V44q0 -32 31 -32t31 32v42Z', '#5a2d18') + vlek('M44 44q8 -10 21 -10t21 10v18q0 26 -21 26t-21 -26Z', '#c98458') + rond(56, 56, 3.4, INKT) + rond(74, 56, 3.4, INKT) + streep('M57 70q8 6 16 0', INKT, 3) + raam(65, 126, 15) },
    { id: 'chatbot', naam: 'Een chatbot', hij: 'de chatbot', svg: vlek('M12 54q0 -22 22 -22h62q22 0 22 22v54q0 22 -22 22H62L34 156V130q-22 0 -22 -22Z', CHIP) + streep('M34 54h62M34 68h44', WIT, 7) + raam(65, 99, 15) },
    { id: 'jij', naam: 'Jij', hij: 'jij', vast: true, svg: vlek('M16 160V124q0 -26 28 -26h42q28 0 28 26v36Z', '#f05a28') + rond(65, 54, 34, HUID) + vlek('M31 52q0 -38 34 -38t34 38q-16 -14 -34 -14t-34 14Z', INKT) + rond(54, 58, 3.4, INKT) + rond(76, 58, 3.4, INKT) + streep('M56 72q9 6 18 0', INKT, 3) + raam(65, 128, 15) }
  ];

  // Hoofd van opzij, naar rechts kijkend, in een vak van 520 bij 430; schaalbaar via een groep.
  const HOOFD = 'M150 430V340Q70 300 66 200Q66 30 236 26Q400 28 404 170L404 190L436 246Q440 258 424 262L406 266L408 292L398 302L402 316Q396 356 352 354L306 350V430Z';
  // de honderd cellen, in rijen binnen de schedel
  const CELLEN = [];
  [[70, 180, 300, 9], [98, 146, 336, 13], [126, 122, 362, 16], [154, 106, 372, 18], [182, 98, 378, 18], [210, 104, 370, 15], [238, 124, 326, 11]].forEach(([y, a, b, n], r) => { for (let i = 0; i < n; i++) CELLEN.push([a + (b - a) * i / (n - 1) + (r % 2 ? 4 : -4), y + (i % 3 - 1) * 6]); });

  window.Teken = { INKT, LICHT, UIT, CEL, CHIP, PAARS, HUID, WIT, BLEEK, vlek, streep, vak, rond, tekst, raam, WEZENS, HOOFD, CELLEN };
})();
