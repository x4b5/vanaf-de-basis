/* Een telefoon, opengewerkt. Zeven onderdelen, elk met de regel uit de kwantummechanica waarop het werkt. */
(function () {
  'use strict';
  const { $, K, vak, tekst, streep, pad, rond, golfje, doek, bijMaat, f1 } = window.Kw;
  const D = [
    ['Scherm', 'Elk beeldpunt bestaat uit lichtgevende stofjes. Daarin valt een elektron een trede omlaag, net als in de waterstoflamp, en er komt één pakketje licht uit. De hoogte van de trede bepaalt de kleur: rood, groen of blauw.', 'lijnen'],
    ['Rekenchip', 'In silicium mogen elektronen sommige energieën niet hebben. Door dat verboden gebied kun je de stroom aan- en uitzetten: dat is een transistor. De laagjes zijn zo dun geworden dat elektronen er soms doorheen tunnelen. Ontwerpers moeten daar rekening mee houden.', 'lijnen'],
    ['Opslag', 'Je foto’s bestaan uit elektronen op een eilandje, omringd door een laagje dat geen stroom doorlaat. Met een flinke spanning tunnelen ze erdoorheen, naar binnen of naar buiten. Zonder spanning blijven ze jaren zitten.', 'tunnel'],
    ['Camera', 'Een pakketje licht maakt in het silicium een elektron los. Het toestel telt per beeldpunt hoeveel het er zijn. Dit is het effect waar Einstein in 1905 over schreef.', 'licht'],
    ['Navigatie', 'De chip luistert naar satellieten met een atoomklok. Die telt de trilling van het licht dat bij één sprong in een atoom hoort. Bij cesium zijn dat er 9.192.631.770, en dat is per afspraak één seconde.', 'lijnen'],
    ['Luidspreker', 'Achter het luidsprekertje zit een magneet. Die trekt doordat een heleboel elektronen hun spin dezelfde kant op houden. Dat ze dat doen, is alleen met kwantummechanica te verklaren.', 'spin'],
    ['Behuizing', 'Glas en metaal zijn stevig, terwijl atomen vooral uit een ijle wolk bestaan. Elektronen mogen niet met z’n tweeën in precies dezelfde toestand zitten. Duw je twee atomen in elkaar, dan kost dat zoveel energie dat je duim blijft steken.', 'wolk']];
  let kies = 0;
  const pixels = (b, h) => { let t = ''; for (let i = 0; i * 17 <= b - 31; i++) for (let j = 0; j * 17 <= h - 31; j++) t += vak(9 + i * 17, 9 + j * 17, 13, 13, ['#ff4a5f', '#28c76f', '#3a78ff'][(i + 2 * j) % 3], 4); return t; };
  const DEEL = {
    scherm: (b, h) => vak(0, 0, b, h, '#2a2250', 12) + pixels(b, h),
    chip: () => vak(-52, -52, 104, 104, K.golf, 8) + vak(-34, -34, 68, 68, K.golfBleek, 4) + Array.from({ length: 4 }, (_, i) => vak(-28 + i * 15, -28, 9, 56, K.golf, 1)).join('') + Array.from({ length: 6 }, (_, i) => vak(-42 + i * 15, -60, 7, 9, '#8d93b5') + vak(-42 + i * 15, 51, 7, 9, '#8d93b5')).join(''),
    opslag: () => vak(-58, -38, 116, 76, '#7a3ff2', 8) + Array.from({ length: 12 }, (_, i) => vak(-48 + (i % 4) * 25, -28 + (i / 4 | 0) * 20, 20, 15, '#e3d6ff', 3) + ([0, 2, 3, 5, 8, 11].includes(i) ? rond(-38 + (i % 4) * 25, -20.5 + (i / 4 | 0) * 20, 4.5, K.stip) : '')).join(''),
    camera: () => vak(-50, -50, 100, 100, K.inkt, 16) + rond(0, 0, 39, '#8d93b5') + rond(0, 0, 31, '#0f6f8a') + rond(0, 0, 19, '#7fe0f0') + rond(-7, -8, 6, '#fff'),
    gps: () => vak(-34, -26, 68, 52, K.groen, 6) + pad('M-12 10A17 17 0 0 1 12 10M-20 0A29 29 0 0 1 20 0', 'none', 5, '#d3ffe8') + rond(0, 17, 4.5, '#d3ffe8'),
    luid: () => rond(0, 0, 44, '#8d93b5') + rond(0, 0, 34, '#fff') + pad('M-20 18V-6A20 20 0 0 1 20 -6V18H8V-6A8 8 0 0 0 -8 -6V18Z', '#e2342f') + vak(-20, 11, 12, 9, '#c9ccdd') + vak(8, 11, 12, 9, '#c9ccdd'),
    accu: (b, h) => vak(0, 0, b, h, '#dfe3ef', 10) + tekst(b / 2, h / 2 + 5, 'accu', 15) };
  function teken() {
    const svg = $('p-toestel'), smal = (svg.clientWidth || 800) < 700, [B, H] = doek(svg, smal ? 640 : 440), s = smal ? Math.min(1, B / 380) : Math.min(1, B / 1000), g = (t, x, y) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})">${t}</g>`, Hb = window.Helder.bordje;
    const P = smal ? { kast: [40, 14, 300, 604], scherm: [54, 30, 272, 190], chip: [122, 310], opslag: [246, 292], camera: [262, 396], gps: [104, 412], accu: [58, 460, 164, 134], luid: [276, 520] } : { kast: [60, 50, 880, 330], scherm: [78, 68, 306, 294], chip: [476, 150], opslag: [628, 134], camera: [838, 142], gps: [480, 290], accu: [548, 206, 210, 150], luid: [848, 292] };
    const x0 = (B - (smal ? 380 : 1000) * s) / 2, x = v => x0 + v * s, y = v => v * s, k = P.kast; let t = g(vak(0, 0, k[2], k[3], K.inkt, 46) + vak(9, 9, k[2] - 18, k[3] - 18, '#eef2ff', 38), x(k[0]), y(k[1]));
    t += g(DEEL.accu(P.accu[2], P.accu[3]), x(P.accu[0]), y(P.accu[1])) + g(DEEL.scherm(P.scherm[2], P.scherm[3]), x(P.scherm[0]), y(P.scherm[1])) + ['chip', 'opslag', 'camera', 'gps', 'luid'].map(n => g(DEEL[n](), x(P[n][0]), y(P[n][1]))).join('');
    const L = smal ? [[190, 125], [122, 238], [246, 238], [336, 396], [52, 412], [336, 520], [190, 616]] : [[230, 24], [476, 24], [628, 24], [838, 24], [440, 412], [800, 412], [200, 412]], N = smal ? [null, [122, 262], [246, 262], [306, 396], [76, 412], [314, 520], null] : [[230, 76], [476, 100], [628, 100], [838, 96], [480, 312], [842, 330], [200, 376]];
    t += D.map((d, i) => Hb({ x: x(L[i][0]) - (smal ? 0 : 46 * s), y: y(L[i][1]), n: i + 1, naam: smal ? '' : d[0], naar: N[i] ? [x(N[i][0]), y(N[i][1])] : undefined, maat: 16, aan: i === kies })).join(''); svg.innerHTML = t; svg.style.height = f1(H * s + 6) + 'px'; svg.setAttribute('viewBox', `0 0 ${B} ${f1(H * s + 6)}`);
    $('toestel-tekst').innerHTML = `${D[kies][1]} <a href="#${D[kies][2]}">Lees het terug</a>.`; $('toestel-lijst').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === kies));
  }
  $('toestel-lijst').innerHTML = D.map((d, i) => `<button type="button" data-n="${i}"><b>${i + 1}</b>${d[0]}</button>`).join('');
  $('toestel-lijst').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) { kies = +b.dataset.n; teken(); } }); $('p-toestel').addEventListener('click', e => { const b = e.target.closest('[data-cijfer]'); if (b) { kies = b.dataset.cijfer - 1; teken(); } }); bijMaat(teken);
})();
