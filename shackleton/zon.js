/* De zon meten op 29 april 1916. Worsley las 16 graden 43 minuten af en kwam uit op 58 graden 38 minuten zuid (Bergman e.a., 2018).
   Zit de zon een boogminuut te hoog of te laag op het moment dat je drukt, dan zit je een zeemijl verkeerd. */
(function () {
  'use strict';
  const { GEEL, DIEP, INKT, ROOD, WIT, naam, lijn, pad, rond, vak, zet, rij, $, nl } = T;
  const JUIST = 58 + 38 / 60; let zee = 'kalm', t = 0, loopt = false, vorig = 0, stil = null, schoten = [];
  const off = u => zee === 'kalm' ? 14 * Math.sin(u * 1.1) : 40 * Math.sin(u * 1.9) + 26 * Math.sin(u * 3.1 + 1) + 12 * Math.sin(u * 5.3);
  const kantel = u => zee === 'kalm' ? 1.5 * Math.sin(u * 0.8) : 9 * Math.sin(u * 1.4) + 5 * Math.sin(u * 2.7);
  // uitgestoken stralen om de zon; de onderste blijven weg, want daar meet je
  const stralen = (x, y, r) => { let d = ''; for (let i = 0; i < 13; i++) { const a = Math.PI * (1.04 - i / 12 * 1.08) , u = r + 7, v = r + (i % 2 ? 15 : 24), w = 0.06, p = (q, s) => `${T.f1(x + q * Math.cos(s))} ${T.f1(y - q * Math.sin(s))}`; d += `M${p(u, a - w)}L${p(v, a)}L${p(u, a + w)}Z`; } return `<path d="${d}" fill="#f0a51d"/>`; };
  const teken = zet('zonplaat', b => {
    const h = 250, m = b / 2, R = 104, o = stil === null ? off(t) : stil, r = 26, y = h / 2 + 26, px = 1.05; // 1 boogminuut is ongeveer 1 pixel
    let g = vak(m - 200, y, 400, 220, DIEP) + lijn(m - 200, y, m + 200, y, INKT, 2.5) + stralen(m, y - r - o * px, r) + rond(m, y - r - o * px, r, GEEL, INKT, 2.5);
    const s = `<clipPath id="kijker"><circle cx="${m}" cy="${h / 2}" r="${R}"/></clipPath>${vak(0, 0, b, h, '#26333c')}<g clip-path="url(#kijker)">${vak(m - R, 0, R * 2, h, '#cfe6ee')}<g transform="rotate(${kantel(t).toFixed(2)} ${m} ${y})">${g}</g></g>` + rond(m, h / 2, R, 'none', '#0c1418', 8) + rond(m, h / 2, R + 9, 'none', '#d9a441', 6) + rond(m, h / 2, R + 13, 'none', '#0c1418', 2);
    return { h, s };
  });
  const lus = nu => { if (!loopt) return; t += Math.min(.05, (nu - vorig) / 1000); vorig = nu; teken(); requestAnimationFrame(lus); };
  function start() { stil = null; if (!loopt) { loopt = true; vorig = performance.now(); requestAnimationFrame(lus); } $('zon-knop').textContent = 'Nu! De zon raakt de horizon'; }
  $('zon-knop').addEventListener('click', () => {
    if (!loopt) { start(); $('zon-tekst').textContent = 'Druk op het moment dat de onderkant van de zon precies op de horizon staat.'; return; }
    const o = off(t); loopt = false; stil = o; teken(); schoten.push(o); $('zon-knop').textContent = 'Nog een meting';
    const gem = schoten.reduce((a, c) => a + c, 0) / schoten.length, gr = v => { const a = JUIST + v / 60, d = Math.floor(a + 1e-9), mi = Math.round((a - d) * 60); return mi === 60 ? `${d + 1}° 0′` : `${d}° ${mi}′`; }, fout = v => `${nl(Math.abs(v))} zeemijl, ${nl(Math.abs(v) * 1.852)} kilometer`;
    $('zon-tekst').innerHTML = `Jouw breedte: <b>${gr(o)} zuid</b>. Worsley vond 58° 38′ zuid. Je zit er ${fout(o)} naast.` + (schoten.length > 1 ? ` Het gemiddelde van ${schoten.length} metingen zit er ${fout(gem)} naast.` : zee === 'boot' ? ' Meet nog een paar keer, dan zie je wat middelen doet.' : '');
  });
  rij('zon-kies', [['kalm', 'Op het dek van een schip'], ['boot', 'In de open boot']], n => { zee = n; schoten = []; $('zon-tekst').textContent = n === 'boot' ? 'Worsley klemt zich met één arm aan de mast. Anderen houden hem vast. Druk op de knop als de zon de horizon raakt.' : 'Een groot schip ligt rustig. Druk op de knop als de zon de horizon raakt.'; start(); }, 'kalm');
})();
