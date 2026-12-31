/* Pers een voorwerp samen en zie de ruimte eromheen krommen. De vorm is de echte: buiten de paraboloïde van Flamm,
   binnen de oplossing van Schwarzschild voor een bol met overal dezelfde dichtheid. Op schaal, in elke richting gelijk. */
(function () {
  'use strict';
  const { $, C, straal, INKT, BLAUW, RASTER, LICHT, veel, getal, rondaf, lengte, canvas, keuze, opnieuw, PAPIER, stipDoek, korrelDoek } = window.Gat, el = $('p-pers');
  const DING = { aarde: { naam: 'De aarde', zonnen: 3.0035e-6, R: 6.371e6, kleur: '#4fc3a1', schaduw: BLAUW }, zon: { naam: 'De zon', zonnen: 1, R: 6.957e8, kleur: '#ffb01f', schaduw: '#e5432a' }, mens: { naam: 'Een mens van 75 kilo', zonnen: 75 / 1.98847e30, R: 0.26, kleur: '#ff6fb0', schaduw: '#e5127d' } };
  let d = DING.zon;
  const z = (r, R) => r >= R ? 2 * Math.sqrt(Math.max(0, r - 1)) : 2 * Math.sqrt(R - 1) - (Math.sqrt(R ** 3) * (Math.sqrt(1 - r * r / R ** 3) - Math.sqrt(1 - 1 / R)));
  function toon() {
    const rs = straal(d.zonnen), f = +$('pers').value / 1000; let R = (d.R / rs) ** (1 - f); const in_ = R < 1.125; if (in_) R = 1;
    const { c, b, h } = canvas(el), W = 4 * R + (in_ ? 1.5 : 0), s = b * (b < 520 ? 0.47 : 0.44) / W, plat = 0.36, rand = z(W, R), my = h * (0.2) + 6, P = (r, a) => [b / 2 + r * Math.cos(a) * s, my + W * s * plat * 0.55 + r * Math.sin(a) * s * plat + (rand - z(r, R)) * s * 0.93];
    c.fillStyle = PAPIER; c.fillRect(0, 0, b, h);
    const start = in_ ? 1 : 0, ringen = 16, lijn = (p, k, w) => { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
    for (let j = 0; j < 36; j++) { const a = j / 36 * 2 * Math.PI, p = []; for (let i = 0; i <= 40; i++) p.push(P(start + (W - start) * (i / 40) ** 1.6, a)); lijn(p, Math.sin(a) < 0 ? '#c3cfff' : '#7e95f5', 1.5); }
    for (let i = 0; i <= ringen; i++) { const r = start + (W - start) * i / ringen, p = []; for (let k = 0; k <= 72; k++) p.push(P(r, k / 72 * 2 * Math.PI)); lijn(p, i === ringen ? BLAUW : '#93a7f8', i === ringen ? 3 : 1.5); }
    if (in_) { const p = []; for (let k = 0; k <= 72; k++) p.push(P(1, k / 72 * 2 * Math.PI)); c.fillStyle = INKT; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill(); }
    else { const [x, y] = P(0, 0), q = R * s; const my2 = y - q * 0.5; c.save(); c.fillStyle = d.kleur; c.beginPath(); c.arc(x - 3, my2 + 2, q, 0, 7); c.fill(); c.beginPath(); c.arc(x, my2, q, 0, 7); c.clip(); if (q > 9) { stipDoek(c, x + q * 0.75, my2 + q * 0.75, q * 0.3, q * 1.5, d.schaduw, 6); stipDoek(c, x - q * 0.5, my2 - q * 0.55, 0, q * 0.62, PAPIER, 6); } c.restore(); c.strokeStyle = INKT; c.lineWidth = 2.5; c.beginPath(); c.arc(x, my2, q, 0, 7); c.stroke(); }
    korrelDoek(c, b, h);
    // maatlat
    const m = 10 ** Math.floor(Math.log10(W * rs * 0.7)), L = m / rs * s; if (L > 20) { c.strokeStyle = INKT; c.lineWidth = 3; c.beginPath(); c.moveTo(18, h - 18); c.lineTo(18 + L, h - 18); c.stroke(); c.fillStyle = INKT; c.font = '15px Inter, sans-serif'; c.fillText(lengte(m), 18, h - 28); }
    const v = Math.sqrt(1 / R), dichtheid = d.zonnen * 1.98847e30 / (4 / 3 * Math.PI * (R * rs) ** 3);
    $('o-pers').textContent = in_ ? 'ingestort' : lengte(R * rs); $('pers-v').textContent = in_ ? 'lichtsnelheid' : v * C >= 1000 ? `${veel(v * C / 1000)} km/s` : `${veel(v * C)} m/s`; $('pers-t').textContent = in_ ? 'staat stil' : 1 - Math.sqrt(1 - 1 / R) < 1e-4 ? `${veel((1 - Math.sqrt(1 - 1 / R)) * 31557600, 2)} s per jaar` : `${rondaf((1 - Math.sqrt(1 - 1 / R)) * 100, 2)} procent`;
    $('pers-tekst').textContent = in_ ? `Vanaf hier is geen enkel materiaal sterk genoeg om de zwaartekracht nog tegen te houden. Alles stort in tot een zwart gat met een horizon van ${lengte(rs)}. Verderop is er niets veranderd: de massa is dezelfde.` : f < 0.02 ? `${d.naam} op ware grootte. De ruimte eromheen is bijna vlak.` : R > 1000 ? 'De put wordt dieper, maar op deze schaal zie je er nog niets van.' : R > 6 ? `Nu begint de kromming zichtbaar te worden. Eén kubieke centimeter weegt ${veel(dichtheid / 1e9)} ton.` : 'Bijna. De put wordt steil en ontsnappen kost een groot deel van de lichtsnelheid.';
  }
  const k = keuze($('pers-ding'), Object.fromEntries(Object.entries(DING).map(([a, g]) => [a, g.naam])), a => { d = DING[a]; $('pers').value = 0; toon(); }, 'zon');
  $('pers').addEventListener('input', toon); toon(); opnieuw(toon);
})();
