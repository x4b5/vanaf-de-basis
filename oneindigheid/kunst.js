/* De tekeningen als papierknipsel: vellen gekleurd papier op elkaar, met een schaduwrand van elk vel op het vel eronder.
   Het licht valt van linksboven. De kleuren betekenen hetzelfde als in teken.js.
   Bewust zonder SVG-filters: Safari op een telefoon tekent die traag en onscherp. De schaduw is hetzelfde knipsel, iets verschoven. */
(function () {
  'use strict';
  const { K, f1, pad, rond, vak, tekst, streep, boog } = T, S = 'rgb(59 13 36 / ';
  const cijfers = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const toon = (h, t) => { const naar = t > 0 ? [255, 255, 255] : [59, 13, 36], q = Math.abs(t); return '#' + cijfers(h).map((v, i) => Math.round(v + (naar[i] - v) * q).toString(16).padStart(2, '0')).join(''); };

  /* de korrel van het papier: een keer gemaakt, daarna een patroon over elke tekening */
  const c = document.createElement('canvas'); c.width = c.height = 160; const x2 = c.getContext('2d'), beeld = x2.createImageData(160, 160); let z = 7; const kans = () => (z = z * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < beeld.data.length; i += 4) { const v = kans(), l = v > 0.5 ? 255 : 60; beeld.data[i] = l; beeld.data[i + 1] = beeld.data[i + 2] = l === 255 ? 255 : 30; beeld.data[i + 3] = Math.abs(v - 0.5) * 24; } x2.putImageData(beeld, 0, 0);
  for (let i = 0; i < 46; i++) { const a = kans() * 160, b = kans() * 160, h = kans() * 6.3; x2.strokeStyle = i % 2 ? 'rgb(255 255 255 / .22)' : S + '.07)'; x2.lineWidth = 0.7; x2.beginPath(); x2.moveTo(a, b); x2.quadraticCurveTo(a + 5 * Math.cos(h), b + 5 * Math.sin(h), a + 11 * Math.cos(h + 0.6), b + 11 * Math.sin(h + 0.6)); x2.stroke(); }
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="papier" width="160" height="160" patternUnits="userSpaceOnUse"><image href="${c.toDataURL()}" width="160" height="160"/></pattern></defs></svg>`);
  const korrel = (b, h) => `<rect width="${b}" height="${h}" fill="url(#papier)" pointer-events="none"/>`;

  const schuin = (d, x, y, k) => `<path d="${d}" transform="translate(${f1(x)} ${f1(y)})" fill="${S}${k})" pointer-events="none"/>`;
  /* een uitgeknipte vorm; hoog = hoeveel het vel loskomt */
  const knip = (d, kleur, hoog = 1) => schuin(d, 1.6 * hoog, 4.6 * hoog, 0.1) + schuin(d, 0.8 * hoog, 2 * hoog, 0.2) + pad(d, kleur);
  const cirkel = (x, y, r) => `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 1 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 1 ${f1(-2 * r)} 0Z`;
  const blok = (x, y, b, h) => `M${f1(x)} ${f1(y)}h${f1(b)}v${f1(h)}h${f1(-b)}Z`;
  const schijf = (x, y, r, kleur, hoog = 1) => knip(cirkel(x, y, r), kleur, hoog);
  const vel = (x, y, b, h, kleur, hoog = 1) => knip(blok(x, y, b, h), kleur, hoog);
  /* een strook papier van punt naar punt */
  const strook = (x1, y1, x2, y2, dik, kleur, hoog = 1) => { const l = Math.hypot(x2 - x1, y2 - y1) || 1, a = -(y2 - y1) / l * dik / 2, b = (x2 - x1) / l * dik / 2; return knip(`M${f1(x1 + a)} ${f1(y1 + b)}L${f1(x2 + a)} ${f1(y2 + b)}L${f1(x2 - a)} ${f1(y2 - b)}L${f1(x1 - a)} ${f1(y1 - b)}Z`, kleur, hoog); };

  /* een kamer: vier bogen achter elkaar, van de gang naar het lamplicht. Leeg: het licht is uit en de rand gestippeld */
  const kamer = (x, y, b, h, leeg) => {
    const u = b * 0.075, L = leeg ? ['#cfc4c9', '#e4dce0', '#f3eef0', '#ffffff'] : [K.deur, '#5fbab4', '#a5ddd7', '#fff0c2']; let s = '';
    L.forEach((k, i) => { const n = i * u, d = boog(x + n, y, b - 2 * n, h - n); if (!i) s += b > 14 ? knip(d, k, Math.min(1, b / 60)) : pad(d, k); else if (b > 14 || i === 3) s += pad(d, S + '.26)') + pad(boog(x + n + u * 0.24, y, b - 2 * n - u * 0.24, h - n - u * 0.42), k); });
    return s + (leeg ? pad(boog(x, y, b, h), 'none', 1.8, K.grijs, 'stroke-dasharray="4 5"') : '');
  };
  /* een gast van papier: jas, kraag, hoofd en hoed; wie erbij komt draagt een koffer */
  const gast = (x, y, s, kleur, naam = '') => {
    const nieuw = kleur === K.goud, fijn = s > 26, h = Math.min(0.9, s / 80), r = s * 0.155, ky = y - s * 0.79;
    let u = knip(`M${f1(x - s * 0.28)} ${f1(y)}V${f1(y - s * 0.36)}Q${f1(x - s * 0.28)} ${f1(y - s * 0.62)} ${f1(x)} ${f1(y - s * 0.65)}Q${f1(x + s * 0.28)} ${f1(y - s * 0.62)} ${f1(x + s * 0.28)} ${f1(y - s * 0.36)}V${f1(y)}Z`, kleur, h);
    if (fijn) u += pad(`M${f1(x - s * 0.12)} ${f1(y - s * 0.635)}L${f1(x)} ${f1(y - s * 0.46)}L${f1(x + s * 0.12)} ${f1(y - s * 0.635)}Q${f1(x)} ${f1(y - s * 0.68)} ${f1(x - s * 0.12)} ${f1(y - s * 0.635)}Z`, nieuw ? '#fff3d6' : '#ffd9de');
    u += fijn ? knip(cirkel(x, ky, r), toon(kleur, nieuw ? 0.42 : 0.36), h * 0.7) : rond(x, ky, r, toon(kleur, 0.2));
    if (fijn) u += knip(`M${f1(x - r * 1.45)} ${f1(ky - r * 0.32)}Q${f1(x)} ${f1(ky - r * 0.72)} ${f1(x + r * 1.45)} ${f1(ky - r * 0.32)}L${f1(x + r * 0.92)} ${f1(ky - r * 0.52)}L${f1(x + r * 0.78)} ${f1(ky - r * 1.42)}Q${f1(x)} ${f1(ky - r * 1.66)} ${f1(x - r * 0.78)} ${f1(ky - r * 1.42)}L${f1(x - r * 0.92)} ${f1(ky - r * 0.52)}Z`, nieuw ? '#c98308' : '#8e1436', h * 0.6);
    if (nieuw && s > 70) u += knip(blok(x + s * 0.29, y - s * 0.2, s * 0.26, s * 0.2), '#a3622a', h) + pad(`M${f1(x + s * 0.37)} ${f1(y - s * 0.2)}v${f1(-s * 0.05)}h${f1(s * 0.1)}v${f1(s * 0.05)}`, 'none', 2.5, '#6e3d14');
    if (naam !== '' && s > 30) u += tekst(x, y - s * 0.14, naam, { maat: Math.min(17, s * (String(naam).length > 4 ? 0.17 : String(naam).length > 2 ? 0.21 : 0.29)), vet: 600, kleur: nieuw ? K.inkt : '#fff' });
    return `<g>${u}</g>`;
  };
  /* een waaier van gevouwen papier: om en om een lichte en een donkere vouw */
  const waaier = (x, y, r, van, tot, n, licht, donker) => Array.from({ length: n }, (_, i) => { const a = van + (tot - van) * i / n, b = van + (tot - van) * (i + 1) / n; return pad(`M${f1(x)} ${f1(y)}L${f1(x + r * Math.cos(a))} ${f1(y + r * Math.sin(a))}L${f1(x + r * Math.cos(b))} ${f1(y + r * Math.sin(b))}Z`, i % 2 ? donker : licht); }).join('');
  Object.assign(T, { toon, korrel, knip, cirkel, blok, schijf, vel, strook, kamer, gast, waaier });
})();
