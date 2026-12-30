/* Het opengewerkte huis op de voorpagina. Nieuw onderwerp erbij? Zet een regel in PLEKKEN, in dezelfde volgorde als de deuren
   in index.html; groep staat bij het eerste onderwerp van elke groep. Muziek staat in de kelder. Over het cijfer: het cijfer is de plaats in de rij. id is de naam van het thema in stijl/helder.css, kort de naam in de tekening, bij is de plek van het
   cijfer en naar het onderdeel, in punten van de tekening vanaf de linkerkant van huis, schuur of mast (aan). Zit een
   onderwerp op twee plekken, dan staat de tweede in ook en krijgt die hetzelfde cijfer. klein is de plek op een telefoon of tablet, waar alleen cijfers staan, links zet de naam links van het cijfer. */
(function () {
  'use strict';
  const PLEKKEN = [
    { groep: 'AI', id: 'ai', aan: 'huis', bij: [180, 342], naar: [142, 300], kort: 'AI', naam: 'De computer', vraag: 'Wat doe je als je de regels niet kunt opschrijven?', onderwerp: 'AI', url: 'https://x4b5.github.io/ai-vanaf-de-basis/' },
    { id: 'hoe-ai-leert', aan: 'huis', bij: [-34, 196], klein: [6, 150], naar: [118, 196], links: true, kort: 'Hoe AI leert', naam: 'Het schoolbord op zolder', vraag: 'Waarom leest AI jouw 1 als een 9?', onderwerp: 'hoe AI leert', url: 'hoe-ai-leert/' },
    { id: 'ai-toepassen', aan: 'huis', bij: [196, 548], naar: [218, 456], kort: 'Claude', naam: 'Het briefje op de koelkast', vraag: 'Hoe zorg je dat het werk van Claude klopt?', onderwerp: 'werken met Claude', url: 'ai-toepassen/' },
    { id: 'mcp', aan: 'huis', bij: [408, 548], klein: [402, 548], naar: [432, 440], kort: 'MCP', naam: 'De telefoon aan de lader', vraag: 'Hoe komt AI met één stekker bij al je apps?', onderwerp: 'MCP', url: 'mcp/' },
    { id: 'ai-en-werk', aan: 'huis', bij: [426, 203], naar: [390, 270], kort: 'AI en werk', naam: 'De werktas aan de haak', vraag: 'Welke taken neemt AI over uit jouw werkweek?', onderwerp: 'AI en werk', url: 'ai-en-werk/' },
    { id: 'ai-en-milieu', aan: 'huis', bij: [-34, 452], klein: [4, 480], naar: [80, 481], links: true, kort: 'Milieu', naam: 'De weegschaal onder de keukentafel', vraag: 'Weegt een vraag aan AI meer of minder dan je denkt?', onderwerp: 'AI en het milieu', url: 'ai-en-milieu/' },
    { id: 'filosofie', aan: 'huis', bij: [290, 578], klein: [296, 548], naar: [312, 414], kort: 'Filosofie', naam: 'De spiegel boven de bank', vraag: 'Is daar iemand?', onderwerp: 'AI en filosofie', url: 'filosofie/' },
    { groep: 'Computers en techniek', id: 'computerscience', aan: 'huis', bij: [340, 20], naar: [332, 258], klein: [350, 34], kort: 'Computer science', naam: 'De lamp', vraag: 'Hoe kan een schakelaar optellen?', onderwerp: 'computer science', url: 'computerscience/' },
    { id: 'software-engineering', aan: 'schuur', bij: [66, 548], naar: [104, 474], kort: 'Software', naam: 'Het veiligheidshesje in de schuur', vraag: 'Hoe weet je dat code klopt, wie haar ook schreef?', onderwerp: 'software engineering', url: 'software-engineering/' },
    { id: 'git', aan: 'huis', bij: [176, 20], naar: [252, 150], klein: [190, 34], kort: 'Git', naam: 'De dozen op zolder', vraag: 'Hoe haal je een oude versie terug?', onderwerp: 'Git en GitHub', url: 'git/' },
    { id: 'digitale-veiligheid', aan: 'huis', bij: [514, 548], naar: [522, 440], kort: 'Veiligheid', naam: 'Het slot op de voordeur', vraag: 'Elk account is een deur. Welke staan er bij jou open?', onderwerp: 'digitale veiligheid', url: 'digitale-veiligheid/' },
    { id: 'quantumcomputer', aan: 'schuur', bij: [150, 312], klein: [112, 316], naar: [106, 392], kort: 'Quantum', naam: 'Het sleutelkastje in de schuur', vraag: 'Hoe vind je een sleutel zonder alles te proberen?', onderwerp: 'de quantumcomputer', url: 'quantumcomputer/' },
    { id: 'ontwikkelingen', aan: 'mast', bij: [-84, 72], naar: [0, 130], klein: [-4, 72], kort: 'Wat komt eraan?', naam: 'De hoogspanningsmast', vraag: 'Waarom sta je in de rij voor stroom?', onderwerp: 'wat eraan komt', url: 'ontwikkelingen/' },
    { groep: 'Energie, aarde en heelal', id: 'energie', aan: 'huis', bij: [96, 68], klein: [84, 76], naar: [136, 118], links: true, ook: { aan: 'schuur', bij: [48, 262], naar: [45, 392], links: true }, kort: 'Energie', naam: 'De zonnepanelen en de batterij', vraag: 'Wat is je zonnestroom ’s avonds nog waard?', onderwerp: 'energie', url: 'energie/' },
    { id: 'kernfusie', aan: 'schuur', bij: [118, 200], naar: [118, 262], kort: 'Kernfusie', naam: 'De ster op de schuur', vraag: 'Hoe houd je iets vast van 150 miljoen graden?', onderwerp: 'kernfusie', url: 'kernfusie/' },
    { id: 'klimaat', aan: 'huis', bij: [-44, 352], klein: [-10, 374], links: true, naar: [-17, 318], kort: 'Klimaat', naam: 'De thermometer aan de muur', vraag: 'Wat houdt de aarde warm?', onderwerp: 'het klimaat', url: 'klimaat/' },
    { id: 'kortste-dag', aan: 'huis', bij: [566, 200], naar: [456, 262], kort: 'Kortste dag', naam: 'Het slaapkamerraam', vraag: 'Waarom blijft het na de kortste dag ’s ochtends nog donker?', onderwerp: 'de kortste dag', url: 'kortste-dag/' },
    { id: 'zwarte-gaten', aan: 'huis', bij: [506, 60], klein: [500, 60], naar: [440, 124], kort: 'Zwarte gaten', naam: 'De telescoop op zolder', vraag: 'Wat gebeurt er als je in een zwart gat valt?', onderwerp: 'zwarte gaten', url: 'zwarte-gaten/' },
    { groep: 'Je lichaam', id: 'vaccins', aan: 'huis', bij: [348, 366], naar: [376, 400], kort: 'Vaccins', naam: 'De verbanddoos', vraag: 'Hoe leert je lichaam een virus kennen zonder ziek te worden?', onderwerp: 'vaccins en mRNA', url: 'vaccins/' },
    { id: 'dna', aan: 'huis', bij: [100, 548], naar: [152, 446], kort: 'DNA', naam: 'De tomatenplant', vraag: 'Wat als er in je DNA één letter verkeerd staat?', onderwerp: 'DNA aanpassen', url: 'dna/' },
    { id: 'multiple-sclerose', aan: 'huis', bij: [222, 380], naar: [218, 307], klein: [230, 388], kort: 'MS', naam: 'Het snoer met de kale plek', vraag: 'Wat merk je als de isolatie van een zenuw stukgaat?', onderwerp: 'multiple sclerose', url: 'multiple-sclerose/' },
    { id: 'slaap', aan: 'huis', bij: [424, 334], naar: [384, 332], kort: 'Slaap', naam: 'Het bed in de slaapkamer', vraag: 'Waarom kun je niet besluiten om te slapen?', onderwerp: 'slaap', url: 'slaap/' },
    { groep: 'Geld en kansen', id: 'economie', aan: 'huis', bij: [-34, 400], klein: [4, 426], naar: [72, 432], links: true, kort: 'Economie', naam: 'De spaarpot', vraag: 'Waar komt nieuw geld vandaan?', onderwerp: 'economie', url: 'https://x4b5.github.io/economie-vanaf-de-basis/' },
    { id: 'kansen', aan: 'huis', bij: [312, 548], klein: [350, 548], naar: [353, 458], kort: 'Kansen', naam: 'De dobbelstenen op het tafeltje', vraag: 'Hoe goed is je gevoel voor toeval?', onderwerp: 'kansen en statistiek', url: 'kansen/' },
    { groep: 'Muziek', id: 'muziek-in-je-brein', aan: 'huis', bij: [-11, 758], klein: [9, 762], naar: [9, 660], kort: 'In je brein', naam: 'De koptelefoon in de oefenkelder', vraag: 'Waarom klinkt een akkoord droevig?', onderwerp: 'muziek in je brein', url: 'muziek-in-je-brein/' },
    { id: 'notenleer', aan: 'huis', bij: [59, 787], klein: [79, 780], naar: [79, 680], kort: 'Notenleer', naam: 'De muziekstandaard in de oefenkelder', vraag: 'Hoe zet je een liedje dat je al kent op papier?', onderwerp: 'notenleer', url: 'notenleer/' },
    { id: 'muziekproductie', aan: 'huis', bij: [129, 758], klein: [149, 762], naar: [149, 668], kort: 'Productie', naam: 'De luidspreker in de oefenkelder', vraag: 'Wat gebeurt er tussen de opname en het nummer dat je hoort?', onderwerp: 'muziekproductie', url: 'muziekproductie/' },
    { id: 'synthesizers', aan: 'huis', bij: [199, 787], klein: [219, 780], naar: [219, 694], kort: 'Synths', naam: 'Het klavier in de oefenkelder', vraag: 'Hoe wordt een kale elektrische golf een klank?', onderwerp: 'synthesizers', url: 'synthesizers/' },
    { id: 'jazz', aan: 'huis', bij: [269, 758], klein: [289, 762], naar: [289, 672], kort: 'Jazz', naam: 'De trompet op de kruk', vraag: 'Hoe speel je iets dat nog niet bestaat?', onderwerp: 'jazz', url: 'jazz/' },
    { id: 'hiphop', aan: 'huis', bij: [339, 787], klein: [359, 780], naar: [359, 680], kort: 'Hiphop', naam: 'De draaitafel op de platenbak', vraag: 'Wat doe je met het beste stukje van een plaat?', onderwerp: 'hiphop', url: 'hiphop/' },
    { id: 'elektronische-muziek', aan: 'huis', bij: [409, 758], klein: [429, 762], naar: [429, 662], kort: 'Dance', naam: 'De plaat aan de keldermuur', vraag: 'Waar komt een beat vandaan?', onderwerp: 'de geschiedenis van elektronische muziek', url: 'elektronische-muziek/' },
    { id: 'metal', aan: 'huis', bij: [479, 787], klein: [499, 780], naar: [499, 668], kort: 'Metal', naam: 'Het spijkerjack aan de haak', vraag: 'Hoe werd een kapotte versterker een heel genre?', onderwerp: 'hardrock en metal', url: 'metal/' },
    { id: 'radiohead', aan: 'huis', bij: [549, 758], klein: [569, 762], naar: [569, 680], kort: 'Radiohead', naam: 'De bandrecorder', vraag: 'Wat blijft er over van een band die alles steeds omgooit?', onderwerp: 'Radiohead en The Smile', url: 'radiohead/' },
    { id: 'morphine', aan: 'huis', bij: [619, 787], klein: [639, 780], naar: [639, 690], kort: 'Morphine', naam: 'De bas aan de keldermuur', vraag: 'Hoe klinkt een rockband zonder gitaar?', onderwerp: 'de band Morphine', url: 'morphine/' },
  ];

  const { bordje, reeks, f1 } = window.Helder;
  const $ = id => document.getElementById(id), GROND = 500, H = 812;
  /* Een poppenhuis: het huis en de meubels zijn bleek, en alleen het ding dat bij een onderwerp hoort heeft de volle kleur van dat
     onderwerp. K, T en A zijn de kleur, de inkt en de tweede tint van het onderwerp waar het ding bij hoort. */
  const K = 'var(--kleur)', T = 'var(--ti)', A = 'var(--al)', WIT = '#ffffff', LIJN = '#5f7486', STIL = '#a9b9c5', HOUT = '#ecc79a', MUUR = '#f3b79c';
  const pad = (d, vul = 'none', dik = 2, lijn = LIJN) => `<path d="${d}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const vlek = (d, vul) => `<path d="${d}" fill="${vul}"/>`;
  const vak = (x, y, b, h, vul, dik = 2, r = 0, lijn = LIJN) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(b)}" height="${f1(h)}" rx="${r}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}"/>`;
  const rond = (x, y, r, vul, dik = 2, lijn = LIJN) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}"/>`;
  // Op een telefoon staan mast, huis en schuur dichter bij elkaar.
  const RUIM = { b: 1180, mast: 124, huis: 286, schuur: 884, boom: 1108 }, SMAL = { b: 800, mast: 44, huis: 100, schuur: 652, boom: 0 };
  const svg = $('huis');
  let gekozen = PLEKKEN.findIndex(p => p.id === 'energie') + 1, vast = '';

  // Een ding dat bij een onderwerp hoort: het licht op als je het kiest en je kunt erop klikken.
  const ding = (id, tekening) => `<g class="ding" data-n="${PLEKKEN.findIndex(p => p.id === id) + 1}" data-onderwerp="${id}">${tekening}</g>`;
  const kamer = (x, y, b, h, wand, zij) => vlek(`M${x} ${y}H${x + b}V${y + h}H${x}Z`, zij) + vlek(`M${x + 16} ${y}H${x + b - 16}V${y + h - 16}H${x + 16}Z`, wand) + vlek(`M${x} ${y + h}l16 -16H${x + b - 16}l16 16Z`, '#f3dcbd');
  const poten = (...p) => pad(p.map(([x, y, h]) => `M${x} ${y}v${h}`).join(''), 'none', 5, '#cfa878');
  const LAMPEN = [[52, 230], [330, 230], [52, 368], [350, 368]];

  function woning(x) {
    let s = `<g transform="translate(${x})">` + pad('M260 62L520 226H0Z', '#fff3d9', 0);
    s += kamer(14, 230, 242, 126, '#e6f0fa', '#d3e3f3') + kamer(264, 230, 242, 126, '#f1eafb', '#e2d7f3') + kamer(14, 368, 242, 126, '#e7f6ee', '#d2ebdd') + kamer(264, 368, 242, 126, '#fdeee6', '#f8dccf');
    s += '<g id="h-licht"></g>';
    // de hanglampen, op de slaapkamer na: die lamp is van computer science
    s += LAMPEN.map(([a, y], i) => i === 1 ? '' : pad(`M${a} ${y}v12M${a - 13} ${y + 24}q2 -12 13 -12t13 12Z`, WIT, 1.6, STIL)).join('');

    // zolder: een schoolbord, en mappen en dozen met oude versies
    s += ding('hoe-ai-leert', pad('M112 208l-7 13M160 208l7 13', 'none', 4, T) + vak(106, 170, 60, 42, K, 3, 3, T) + pad('M127 188L138 178V204', 'none', 4.5, A));
    s += ding('git', vak(196, 172, 52, 46, K, 3, 5, T) + pad('M196 188h52', 'none', 3, T) + vak(210, 194, 24, 12, WIT, 2, 2, T) + vak(256, 172, 52, 46, K, 3, 5, T) + pad('M256 188h52', 'none', 3, T) + vak(270, 194, 24, 12, WIT, 2, 2, T) + pad('M222 136h20l6 7h34v28h-60Z', '#ffd23f', 3, T) + vak(316, 184, 40, 34, K, 3, 5, T) + pad('M316 197h40', 'none', 3, T));

    // werkkamer: de computer
    s += vak(196, 256, 48, 5, HOUT, 1.6, 0, STIL) + [[200, 24, '#bcd3ea'], [209, 28, '#f3cdb9'], [219, 21, '#c9e4cf'], [229, 26, '#dccdf0']].map(([a, h, k]) => vak(a, 256 - h, 9, h, k, 1.4, 1, STIL)).join('');
    s += ding('ai', vak(98, 256, 88, 60, K, 3, 6, T) + vak(106, 264, 72, 44, WIT, 2.4, 3, T) + pad('M120 296L142 274L164 296M120 276L142 298L164 276M120 276V296M164 276V296', 'none', 2, A) + [[120, 276], [120, 296], [142, 274], [142, 298], [164, 276], [164, 296]].map(([a, b], i) => rond(a, b, 5, i % 2 ? '#ffd84a' : K, 2, T)).join('') + pad('M134 316h16l4 10h-24Z', K, 3, T));
    s += poten([72, 330, 20], [212, 330, 20]) + vak(60, 325, 166, 8, HOUT, 1.6, 2, STIL);
    s += pad('M34 292q0 -6 6 -6t6 6v28h24q5 0 5 5t-5 5H40q-6 0 -6 -6Z', '#c5d8ea', 1.6, STIL) + pad('M54 331v14M42 351l12 -6l12 6', 'none', 3, STIL);

    // aan de wand: een verlengsnoer met een plek waar de isolatie weg is
    s += ding('multiple-sclerose', pad('M218 264v8', 'none', 4, T) + rond(218, 290, 17, 'none', 11, T) + rond(218, 290, 17, 'none', 6, K) + pad('M207 303A17 17 0 0 0 229 303', 'none', 11, T) + pad('M208 303.6A17 17 0 0 0 228 303.6', 'none', 5, '#cfe6ff') + rond(218, 307, 4.5, '#e3264a', 2, T) + pad('M235 292q8 8 6 18', 'none', 8, T) + pad('M235 292q8 8 6 18', 'none', 4, K) + vak(234, 308, 14, 10, K, 2.4, 3, T) + pad('M238 318v5M244 318v5', 'none', 3, T));
    // slaapkamer: het bed, de lamp en het raam
    s += ding('slaap', pad('M282 344v6M408 344v6', 'none', 5, T) + vak(278, 294, 9, 52, A, 3, 3, T) + vak(284, 326, 128, 18, WIT, 3, 4, T) + vak(292, 311, 34, 16, WIT, 3, 7, T) + pad('M322 344V324q0 -9 9 -9h70q11 0 11 11v18Z', K, 3, T) + pad('M324 326h86', 'none', 2.4, T));
    s += ding('computerscience', pad('M330 230v16', 'none', 3, T) + pad('M306 272q3 -27 24 -27t24 27Z', K, 3, T) + rond(330, 278, 9, '#ffe27a', 3, T));
    s += ding('kortste-dag', vak(418, 250, 68, 60, K, 3, 3, T) + '<clipPath id="h-ruit"><rect x="420" y="252" width="64" height="56"/></clipPath><g clip-path="url(#h-ruit)"><circle cx="452" cy="296" r="17" fill="#ff9d42"/><path d="M418 296q18 -12 36 -3t34 -4v24h-70Z" fill="var(--al)"/></g>' + pad('M452 250v60M418 280h68', 'none', 3, T) + pad('M412 311h80', 'none', 5, T));
    s += ding('ai-en-werk', rond(388, 254, 3.5, T, 0) + pad('M376 276q0 -20 12 -20t12 20', 'none', 3, T) + vak(364, 274, 48, 34, K, 3, 6, T) + pad('M364 288h48', 'none', 2.6, T) + vak(383, 283, 10, 10, '#ffe14d', 2.4, 2, T));

    // keuken: de spaarpot en het briefje op de koelkast
    s += poten([56, 462, 28], [152, 462, 28]) + vak(40, 456, 130, 8, HOUT, 1.6, 2, STIL);
    s += ding('economie', pad('M78 446v9h13v-7h22v7h13v-10q7 -4 9 -10h8v-14h-7q-3 -8 -9 -12l1 -11l-13 6q-8 -3 -17 -3q-27 0 -29 24q0 14 9 21Z', K, 3, T) + pad('M69 428q-9 0 -8 -8', 'none', 3, T) + rond(124, 420, 2.4, T, 0) + pad('M90 409q8 -3 17 -1', 'none', 3.5, T) + rond(99, 392, 11, '#ffb938', 3, T) + pad('M99 387v10', 'none', 2.4, T));
    // op tafel: een tomatenplant in een pot
    s += ding('dna', pad('M154 436V388M154 420q-14 -2 -16 -14q14 0 16 14M154 408q14 -2 15 -14q-14 0 -15 14M154 390q-10 -2 -11 -11q11 0 11 11', '#7ed08f', 2.6, T) + rond(145, 427, 6.5, '#f0483e', 2.4, T) + rond(163, 420, 6.5, '#f0483e', 2.4, T) + pad('M141 435h26l-4 21h-18Z', K, 3, T));
    // onder de tafel: een weegschaal
    s += ding('ai-en-milieu', vak(76, 474, 58, 14, K, 3, 4, T) + pad('M92 474a13 13 0 0 1 26 0Z', WIT, 2.6, T) + pad('M105 473l6 -8', 'none', 2.6, '#3a4cff'));
    s += vak(186, 396, 54, 92, WIT, 1.8, 5) + pad('M186 430h54M194 408v13M194 440v18', 'none', 2.4);
    s += ding('ai-toepassen', `<g transform="rotate(-5 218 452)">${vak(203, 436, 31, 34, K, 2.6, 1, T)}${pad('M209 447h19M209 454h19M209 461h11', 'none', 2.4, T)}</g>` + rond(218, 437, 4, '#ff6b5c', 2, T));

    // woonkamer: de telefoon aan de lader en de spiegel
    s += pad('M288 454q0 -16 14 -16h64q14 0 14 16v26h-92Z', '#f9c9b3', 1.6, STIL) + pad('M278 462q0 -8 8 -8t8 8v8h80v-8q0 -8 8 -8t8 8v24H278Z', '#fcdccd', 1.6, STIL);
    s += ding('vaccins', pad('M376 396v-6q0 -4 4 -4h12q4 0 4 4v6', 'none', 3, T) + vak(362, 396, 46, 34, K, 3, 5, T) + rond(385, 413, 11, WIT, 2, T) + pad('M385 407v12M379 413h12', 'none', 4.5, A));
    s += ding('filosofie', `<ellipse cx="312" cy="404" rx="21" ry="27" fill="${K}" stroke="${T}" stroke-width="3"/><ellipse cx="312" cy="404" rx="14" ry="20" fill="#fff3c4" stroke="${T}" stroke-width="2"/>` + pad('M302 418q0 -9 10 -9t10 9q-10 8 -20 0Z', A, 0) + rond(312, 401, 6, A, 0));
    // op een laag tafeltje voor de bank: twee dobbelstenen
    s += poten([342, 476, 16], [396, 476, 16]) + vak(332, 470, 74, 7, HOUT, 1.6, 2, STIL) + ding('kansen', `<g transform="rotate(-9 354 459)">${vak(343, 448, 21, 21, '#d3222a', 2.6, 4, T)}${[[348.5, 453.5], [358.5, 453.5], [353.5, 458.5], [348.5, 463.5], [358.5, 463.5]].map(([a, b]) => rond(a, b, 1.9, WIT, 0)).join('')}</g>` + vak(371, 448, 21, 21, K, 2.6, 4, T) + [[376.5, 453.5], [381.5, 458.5], [386.5, 463.5]].map(([a, b]) => rond(a, b, 1.9, T, 0)).join(''));
    s += poten([420, 468, 24], [474, 468, 24]) + vak(408, 462, 78, 8, HOUT, 1.6, 2, STIL);
    s += ding('mcp', pad('M432 459v5q0 20 18 20h14q14 0 14 -14v-32', 'none', 4, A) + vak(416, 402, 32, 58, K, 3, 6, T) + vak(421, 409, 22, 40, WIT, 2, 2, T) + pad('M434 414l-8 15h7l-3 14l9 -17h-7Z', '#ffd84a', 2, T) + vak(468, 418, 20, 22, K, 3, 4, T) + pad('M473 418v-8M483 418v-8', 'none', 4, T));

    // muren, vloeren en fundering in doorsnede
    s += vak(0, 226, 14, 280, MUUR, 2) + vak(506, 226, 14, 158, MUUR, 2) + vak(256, 230, 8, 264, '#f9d5c3', 1.6);
    s += vak(0, 220, 520, 11, '#fbe0b8', 2) + vak(0, 356, 520, 12, '#fbe0b8', 2) + vak(-10, 494, 540, 14, '#d5dde2', 2);
    // de voordeur met een groot slot
    s += pad('M520 380h30l5 8h-37Z', '#f08a74', 2) + vak(520, 494, 36, 14, '#d5dde2', 2) + ding('digitale-veiligheid', vak(505, 384, 16, 110, K, 3, 2, T) + pad('M504 432v-10q0 -13 13 -13t13 13v10', 'none', 5, T) + vak(497, 430, 40, 34, '#ffc23d', 3, 5, T) + rond(517, 444, 4.5, T, 0) + pad('M517 446v9', 'none', 4, T));

    // dak in doorsnede, met de panelen erop
    s += vak(384, 62, 36, 74, MUUR, 2) + vak(379, 53, 46, 11, WIT, 2) + pad('M-30 234L260 46L550 234L539 246L260 66L-19 246Z', '#f08a74', 2.2);
    s += ding('energie', '<g transform="translate(6 192) rotate(-32.95)">' + reeks(4, i => pad(`M${10 + i * 66} 0v12M${50 + i * 66} 0v12`, 'none', 3, T) + vak(i * 66, -17, 61, 18, K, 3, 2, T) + pad(`M${i * 66 + 16} -15v14M${i * 66 + 31} -15v14M${i * 66 + 46} -15v14`, 'none', 2, T)) + '</g>');
    // op zolder: een telescoop die door een luik in het dak steekt
    s += ding('zwarte-gaten', pad('M404 178L386 218M404 178L424 218M404 178V218', 'none', 4, T) + `<g transform="rotate(-50 404 172)">${vak(362, 164, 18, 14, A, 3, 2, T)}${vak(378, 159, 56, 24, K, 3, 3, T)}${vak(432, 154, 44, 34, K, 3, 3, T)}${vak(470, 151, 9, 40, '#ffc53d', 3, 2, T)}</g>` + rond(404, 178, 5, '#ffc53d', 2.6, T));
    // buiten aan de muur: een thermometer
    s += ding('klimaat', vak(-25, 262, 16, 66, WIT, 3, 8, T) + rond(-17, 330, 12, '#e23b2e', 3, T) + pad('M-17 326V288', 'none', 6, '#e23b2e') + pad('M-8 274h6M-8 286h6M-8 298h6M-8 310h6', 'none', 2.4, T));
    return s + '</g>';
  }

  // De oefenkelder onder huis en schuur: alles over muziek, van links naar rechts in de volgorde van de deuren.
  function kelder(x) {
    const zet = (nx, ny, x, y, maat, tekening) => `<g transform="translate(${nx} ${ny}) scale(${maat}) translate(${-x} ${-y})">${tekening}</g>`;
    const krat = (x, b, h) => vak(x - b / 2, 722 - h, b, h, HOUT, 1.6, 2, STIL) + pad(`M${x - b / 2} ${722 - h / 2}h${b}`, 'none', 1.6, STIL);
    let s = `<g transform="translate(${x})">` + kamer(-26, 612, 702, 112, '#efe9fb', '#ddd3f2');
    // de trap naar beneden
    s += vlek('M18 494H70V620H18Z', '#efe9fb') + pad('M18 508V604M70 508V604', 'none', 3, STIL) + pad('M30 496V722M58 496V722', 'none', 3, '#cfa878') + pad(reeks(13, i => `M30 ${508 + i * 17}h28`), 'none', 3, '#cfa878');
    // muziek in je brein: een koptelefoon aan een haak
    s += ding('muziek-in-je-brein', pad('M9 630v8', 'none', 4, T) + pad('M-10 668V660a19 19 0 0 1 38 0V668', 'none', 8, T) + pad('M-10 668V660a19 19 0 0 1 38 0V668', 'none', 3, K) + vak(-19, 660, 15, 27, K, 3, 6, T) + vak(22, 660, 15, 27, K, 3, 6, T) + vak(-6, 664, 5, 19, A, 0, 2) + vak(19, 664, 5, 19, A, 0, 2));
    s += zet(79, 722, 381, 493, 1.1, ding('notenleer', pad('M381 462v18M381 478l-13 14M381 478l13 14', 'none', 3.5, T) + pad('M359 434l22 4l22 -4v30l-22 4l-22 -4Z', WIT, 3, T) + pad('M381 438v30', 'none', 2.4, T) + pad('M364 442l12 2M364 455l12 2M386 444l12 -2M386 457l12 -2', 'none', 2, K) + pad('M371 455v-10M394 454v-10', 'none', 2.4, T) + rond(368.5, 455, 3, A, 1.4, T) + rond(391.5, 454, 3, A, 1.4, T) + pad('M357 466l24 5l24 -5', 'none', 4.5, K) + pad('M356 469l25 5l25 -5', 'none', 2, T)));
    s += krat(149, 50, 26);
    s += zet(149, 695, 78, 325, 1.15, ding('muziekproductie', vak(62, 278, 32, 47, K, 3, 4, T) + rond(78, 290, 5, '#ffcf33', 2.4, T) + rond(78, 309, 10, WIT, 3, T) + rond(78, 309, 4, A, 0)));
    s += zet(219, 722, 460, 353, 0.88, ding('synthesizers', pad('M436 334L484 352M484 334L436 352', 'none', 3.5, T) + vak(420, 319, 80, 18, K, 3, 3, T) + vak(425, 328, 70, 8, WIT, 2, 1, T) + pad('M435 328v8M445 328v8M455 328v8M465 328v8M475 328v8M485 328v8', 'none', 1.8, T) + rond(430, 323.5, 1.9, A, 0) + rond(438, 323.5, 1.9, A, 0) + rond(446, 323.5, 1.9, A, 0) + vak(478, 321.5, 15, 4, '#ffe100', 0, 0)));
    s += pad('M279 696l-6 26M299 696l6 26', 'none', 4, '#cfa878') + vak(268, 690, 42, 7, HOUT, 1.6, 3, STIL);
    s += zet(289, 676, 322, 454, 0.98, ding('jazz', `<g transform="rotate(-12 322 452)" stroke-linejoin="round">${pad('M294 452h30q12 -1 18 -9v18q-6 -8 -18 -9', K, 2.6, T)}${pad('M294 452h34M304 452q-7 0 -7 6t7 6h16q7 0 7 -6t-7 -6', 'none', 2.8, T)}${pad('M307 443v16M313 443v16M319 443v16', 'none', 3.6, A)}${pad('M294 448v8', 'none', 4, T)}</g>`));
    s += krat(359, 54, 30);
    s += zet(359, 691, 342, 218, 1.05, ding('hiphop', vak(318, 200, 48, 18, K, 3, 3, T) + '<ellipse cx="338" cy="199" rx="17" ry="5" fill="#14143c"/><ellipse cx="338" cy="198.5" rx="5" ry="1.8" fill="#ffe23d"/>' + pad('M360 192v8M360 192L349 198', 'none', 2.6, T)));
    s += zet(429, 662, 287, 268, 1.4, ding('elektronische-muziek', rond(287, 268, 18, '#15122b', 2.6, T) + `<circle cx="287" cy="268" r="13" fill="none" stroke="${K}" stroke-width="4.4" stroke-dasharray="14 6.42"/><circle cx="287" cy="268" r="7" fill="none" stroke="#4df0ff" stroke-width="3.4" stroke-dasharray="6 5"/>` + rond(287, 268, 2.4, WIT, 0)));
    s += zet(499, 668, 192, 147, 1.35, ding('metal', pad('M192 128q0 -5 -4 -5M174 137L192 128L210 137', 'none', 2.6, T) + pad('M182 132l10 3l10 -3l9 5q-4 8 0 13v18h-38v-18q4 -5 0 -13Z', K, 2.6, T) + rond(184, 145, 4, A, 0) + pad('M196 141h9l-4.5 8Z', '#ffc93c', 0) + vak(179, 154, 9, 8, '#6b36c9', 0, 1) + pad('M200 152l5 5l-5 5l-5 -5Z', WIT, 0) + pad('M174 165h36', 'none', 1.2, '#ffc93c')));
    // radiohead: een bandrecorder met twee spoelen
    s += krat(569, 54, 20) + ding('radiohead', vak(543, 650, 52, 50, K, 3, 5, T) + [557, 581].map(a => rond(a, 666, 10, WIT, 2.6, T) + rond(a, 666, 3, A, 0)).join('') + pad('M549 675L562 684H576L589 675', 'none', 2.2, A) + vak(563, 681, 12, 7, T, 0, 1) + pad('M551 693h22', 'none', 3, T) + rond(583, 693, 2.6, '#ff9a68', 1.4, T));
    s += zet(639, 670, 346, 420, 1.45, ding('morphine', vak(343, 398, 6, 28, T, 0) + vak(341, 388, 10, 11, K, 2.4, 2, T) + pad('M337 424q-2 -6 3 -5q6 4 12 0q5 -1 3 5q-3 6 1 11q3 11 -10 11t-10 -11q4 -5 1 -11Z', K, 2.4, T) + pad('M344.6 392v48M347.6 392v48', 'none', 1, WIT) + vak(340, 408, 12, 5, WIT, 1.8, 2, T)));
    // plafond, muren en vloer in doorsnede
    s += vak(-40, 602, 58, 12, '#d5dde2', 2) + vak(70, 602, 620, 12, '#d5dde2', 2) + vak(-40, 614, 14, 110, MUUR, 2) + vak(676, 614, 14, 110, MUUR, 2) + vak(-40, 722, 730, 13, '#d5dde2', 2);
    return s + '</g>';
  }

  function schuur(x) {
    // de ster op het dak
    let s = `<g transform="translate(${x})">` + ding('kernfusie', pad('M118 340V284', 'none', 6, T) + pad(reeks(10, i => { const h = i * 0.6283 - 1.5708, r = i % 2 ? 12 : 27; return (i ? 'L' : 'M') + f1(118 + Math.cos(h) * r) + ' ' + f1(262 + Math.sin(h) * r); }) + 'Z', '#ff4fc8', 3, T) + rond(118, 262, 6, WIT, 0)) + pad('M6 352L70 312L134 352V494H6Z', '#fff3d9', 0) + vlek('M6 494l16 -16H118l16 16Z', '#f3dcbd');
    s += ding('energie', pad('M20 372l9 -7h50v106l-9 7Z', A, 3, T) + vak(20, 372, 50, 106, WIT, 3, 4, T) + vak(27, 380, 36, 90, '#e8f3ec', 2, 2, T) + vak(27, 412, 36, 58, K, 2, 2, T) + pad('M48 392l-13 26h9l-4 20l15 -27h-9l5 -19Z', '#ff9a5c', 2.4, T));
    s += ding('quantumcomputer', vak(82, 384, 46, 44, K, 3, 4, T) + reeks(8, i => vak(86 + (i % 4) * 10, 389 + Math.floor(i / 4) * 18, 8, 15, i === 5 ? '#ffe14d' : A, 1.4, 1.5, T)));
    s += ding('software-engineering', pad('M105 432v6', 'none', 4, T) + pad('M92 438l8 12h10l8 -12l10 5v41H82V443Z', K, 3, T) + pad('M105 450v34', 'none', 2.4, T) + pad('M83 463H127M83 474H127', 'none', 4, '#ff9a4d'));
    s += vak(0, 350, 10, 146, MUUR, 2) + vak(130, 350, 10, 146, MUUR, 2) + vak(-8, 494, 156, 14, '#d5dde2', 2) + pad('M-22 360L70 300L162 360L154 371L70 317L-14 371Z', '#f08a74', 2.2);
    return s + '</g>';
  }

  function mast(x) {
    const breed = y => 7 + (y - 150) / 350 * 30, stap = [150, 200, 256, 322, 402, 500], M = '#5b6f92';
    let d = `M${x - 7} 150L${x - 37} 500M${x + 7} 150L${x + 37} 500M${x - 7} 150L${x} 112L${x + 7} 150`;
    for (let i = 0; i < 5; i++) { const p = breed(stap[i]), q = breed(stap[i + 1]); d += `M${f1(x - p)} ${stap[i]}L${f1(x + q)} ${stap[i + 1]}M${f1(x + p)} ${stap[i]}L${f1(x - q)} ${stap[i + 1]}`; }
    return ding('ontwikkelingen', `<rect x="${x - 42}" y="110" width="84" height="390" fill="transparent"/>` + pad(d, 'none', 4, T) + pad(`M${x - 42} 168H${x + 42}L${x} 148ZM${x - 42} 222H${x + 42}L${x} 202Z`, K, 3.5, T) + [[-40, 168], [40, 168], [-40, 222], [40, 222]].map(([a, y]) => vak(x + a - 4, y, 8, 13, WIT, 2.4, 2, T)).join(''));
  }

  const meng = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ') + ')';
  const DAG = [[158, 219, 245], [229, 246, 251]], AVOND = [[160, 170, 232], [255, 208, 164]], NACHT = [[66, 90, 162], [134, 158, 216]];
  function lucht(b, u) {
    const d = Math.min(u - OP, ONDER - u), [boven, laag] = [0, 1].map(i => d <= 0 ? meng(AVOND[i], NACHT[i], Math.min(1, -d / 1.5)) : meng(AVOND[i], DAG[i], Math.min(1, d / 1.5)));
    let s = `<linearGradient id="h-verloop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${boven}"/><stop offset="1" stop-color="${laag}"/></linearGradient><rect width="${b}" height="${GROND}" fill="url(#h-verloop)"/>`;
    if (d > -0.4) { const f = (u - OP) / (ONDER - OP), x = f1(70 + f * (b - 140)), y = f1(430 - Math.sin(Math.PI * Math.min(1, Math.max(0, f))) * 185); s += `<circle cx="${x}" cy="${y}" r="58" fill="#ffe27a" opacity=".5"/><circle cx="${x}" cy="${y}" r="34" fill="#ffce2e"/>`; }
    else s += [[0.05, 60], [0.16, 30], [0.22, 104], [0.62, 36], [0.7, 88], [0.9, 170], [0.98, 60]].map(([a, y], i) => `<circle cx="${f1(a * b)}" cy="${y}" r="${i % 2 ? 3 : 4}" fill="#fff"/>`).join('') + `<path d="M${f1(b * 0.82)} 60a32 32 0 1 0 28 47a27 27 0 1 1 -28 -47Z" fill="#fff3bf"/>`;
    return s + vlek(`M0 ${GROND}V452Q${b * 0.2} 416 ${b * 0.42} 448T${b * 0.8} 438T${b} 446V${GROND}Z`, d > -0.4 ? '#c5e6b4' : '#86b9a6');
  }
  const boom = x => pad(`M${x} ${GROND}V340M${x} 420L${x - 40} 356M${x} 392L${x + 42} 330M${x} 340L${x - 14} 286M${x} 350L${x + 18} 292M${x - 40} 356L${x - 58} 316M${x - 40} 356L${x - 26} 312M${x + 42} 330L${x + 36} 288M${x + 42} 330L${x + 62} 298`, 'none', 7, '#b08a6a');

  /* zonsopkomst en zonsondergang in Utrecht op 21 december, in uren */
  const OP = 8.77, ONDER = 16.5;
  const tijd = u => String(Math.floor(u)).padStart(2, '0') + ':' + String(Math.round((u % 1) * 60)).padStart(2, '0');

  function teken() {
    const breed = svg.clientWidth, klein = breed <= 960, S = klein ? SMAL : RUIM, schaal = breed / S.b, maat = Math.max(15.5, 14.5 / schaal), u = Number($('uur').value);
    svg.setAttribute('viewBox', `0 0 ${S.b} ${H}`);
    if (vast !== S.b) {
      vast = S.b;
      svg.innerHTML = '<g id="h-lucht"></g>' + (S.boom ? boom(S.boom) : '') +
        `<path d="M-5 ${GROND}H${S.b + 5}V${H + 5}H-5Z" fill="#ecd0a8"/><path d="M-5 ${GROND + 66}Q${S.b * 0.3} ${GROND + 50} ${S.b * 0.6} ${GROND + 68}T${S.b + 5} ${GROND + 60}V${H + 5}H-5Z" fill="#dfbd90"/><path d="M-5 ${GROND - 3}H${S.b + 5}V${GROND + 11}H-5Z" fill="#8fd08a"/>` +
        mast(S.mast) + woning(S.huis) + schuur(S.schuur) + kelder(S.huis) + '<g id="h-nu"></g><g id="h-labels"></g>';
    }
    svg.querySelector('#h-lucht').innerHTML = lucht(S.b, u);
    const over = Math.min(u - OP, ONDER - u), levert = over > 1.2, x = S.huis;
    svg.querySelector('#h-licht').innerHTML = over < 1.2 ? LAMPEN.map(([a, y]) => vlek(`M${a - 12} ${y + 24}L${a - 38} ${y + 110}H${a + 60}L${a + 12} ${y + 24}Z`, '#ffe48a')).join('') : '';
    // van het dak door de muur en de grond naar de mast, of andersom
    const weg = levert ? `M${x + 44} 190L${x + 7} 214V542H${S.mast}V300` : `M${S.mast} 300V542H${x + 7}V240`;
    svg.querySelector('#h-nu').innerHTML = `<path class="baan" d="${weg}"/><path class="stroom ${levert ? 'zon' : 'net'}" d="${weg}"/>`;
    const lijnen = [], labels = PLEKKEN.flatMap((p, i) => [p, p.ook].filter(Boolean).map((plek, k) => {
      const x0 = S[plek.aan], [bx, by] = klein && plek.klein || plek.bij;
      return `<g class="plek" ${k ? '' : `role="button" tabindex="0" aria-label="${i + 1}. ${p.naam}: ${p.onderwerp}" aria-pressed="${i + 1 === gekozen}"`} data-n="${i + 1}" data-onderwerp="${p.id}">` +
        bordje({ x: x0 + bx, y: by, n: i + 1, naam: klein ? '' : p.kort, naar: [x0 + plek.naar[0], plek.naar[1]], maat, aan: i + 1 === gekozen, links: plek.links }) + '</g>';
    }));
    // eerst alle lijntjes, dan alle labels: zo loopt er nooit een lijn over een naam
    const los = labels.map(l => l.replace(/<path class="lijntje".*?<circle class="stip".*?\/>/, m => { lijnen.push(`<g class="plek" ${/data-n="\d+" data-onderwerp="[^"]+"/.exec(l)[0]}><g class="bordje">${m}</g></g>`); return ''; }));
    svg.querySelector('#h-labels').innerHTML = lijnen.join('') + los.join('');
    $('o-uur').textContent = tijd(u);
    $('huis-tekst').textContent = levert ? 'De panelen leveren. Wat je over hebt, stroomt naar buiten.'
      : u < OP ? 'De zon is nog niet op. Alle stroom komt van het net.'
        : u > ONDER ? 'De zon is onder, om half vijf al. Alle stroom komt weer van het net.'
          : 'De zon staat laag. De panelen doen nog bijna niets.';
  }

  function kleur() {
    svg.querySelectorAll('.ding').forEach(g => g.classList.toggle('aan', Number(g.dataset.n) === gekozen));
    svg.querySelectorAll('.plek').forEach(g => { const aan = Number(g.dataset.n) === gekozen; if (g.hasAttribute('role')) g.setAttribute('aria-pressed', aan); g.firstChild.classList.toggle('aan', aan); });
    knoppen.forEach((k, i) => k.setAttribute('aria-pressed', i + 1 === gekozen));
  }
  function kies(n) {
    gekozen = n;
    const p = PLEKKEN[n - 1], kaart = $('huis-kaart');
    kaart.dataset.onderwerp = p.id;
    kaart.innerHTML = '<p class="hk-naam"></p><p class="hk-vraag"></p><a class="knop"></a>';
    kaart.querySelector('.hk-naam').textContent = p.naam;
    kaart.querySelector('.hk-vraag').textContent = p.vraag;
    const a = kaart.querySelector('a');
    a.href = p.url;
    a.textContent = 'Naar ' + p.onderwerp;
    kleur();
  }

  $('huis-lijst').innerHTML = PLEKKEN.map((p, i) => (p.groep ? `${i ? '</div>' : ''}<div class="rij"><p>${p.groep}</p>` : '') + `<button type="button" aria-pressed="false" data-onderwerp="${p.id}"><b>${i + 1}</b>${p.onderwerp[0].toUpperCase() + p.onderwerp.slice(1)}</button>`).join('') + '</div>';
  const knoppen = [...$('huis-lijst').querySelectorAll('button')];
  knoppen.forEach((k, i) => k.addEventListener('click', () => kies(i + 1)));
  svg.addEventListener('click', e => { const g = e.target.closest('[data-n]'); if (g) kies(Number(g.dataset.n)); });
  svg.addEventListener('keydown', e => { const g = e.target.closest('.plek'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); kies(Number(g.dataset.n)); } });
  $('uur').addEventListener('input', teken);
  window.addEventListener('resize', teken);
  teken();
  kies(gekozen);
})();
