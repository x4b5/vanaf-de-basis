/* Van gladde soep naar kosmisch web. Benadering van Zeldovitsj: elke korrel beweegt recht vooruit, en de afstand groeit mee met de groeifactor uit heelal.js.
   Zonder donkere materie zijn de klonten nu 10,6 keer zo zwak (berekend met CAMB, sigma-8: 0,077 tegen 0,822). */
(function () {
  'use strict';
  const K = window.Korrel, H = window.Heelal, { $ } = K, r = K.dobbel(2027), J = H.JAAR, BREED = 200, HOOG = 100, NX = 150, NY = 75; // miljoen parsec
  const gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
  /* golven die in de doos passen, met verplaatsingen die bij lange golven het grootst zijn */
  const G = []; for (let i = 0; i <= 15; i++) for (let j = -7; j <= 7; j++) { if (!i && j <= 0) continue; const kx = 2 * Math.PI * i / BREED, ky = 2 * Math.PI * j / HOOG, k = Math.hypot(kx, ky); if (k > 0.5) continue; const P = Math.pow(k, 0.96) / (1 + (k / 0.055) ** 2.5); G.push([kx, ky, gauss() * Math.sqrt(P) / k / k, gauss() * Math.sqrt(P) / k / k]); }
  const Q = []; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = (i + 0.5 + (r() - 0.5) * 0.9) / NX * BREED, y = (j + 0.5 + (r() - 0.5) * 0.9) / NY * HOOG; let dx = 0, dy = 0; for (const [kx, ky, a, b] of G) { const f = kx * x + ky * y, s = a * Math.sin(f) + b * Math.cos(f); dx += kx * s; dy += ky * s; } Q.push([x, y, dx, dy]); }
  const rms = Math.sqrt(Q.reduce((s, q) => s + q[2] ** 2 + q[3] ** 2, 0) / Q.length); Q.forEach(q => { q[2] *= 9 / rms; q[3] *= 9 / rms; });
  let donker = true; const T0 = Math.log10(372000 * J), T1 = Math.log10(13.787e9 * J);
  function teken() {
    const t = 10 ** (T0 + (+$('web').value) / 1000 * (T1 - T0)), s = H.bijTijd(t), D = H.groei(Math.min(1, s.a)) * (donker ? 1 : 0.094), { c, b, h } = K.canvas($('p-web')), m = b / BREED; c.fillStyle = K.achtergrond(s.T); c.fillRect(0, 0, b, h); c.fillStyle = donker ? K.DONKER : K.PROTON; const R = Math.max(0.8, b / 760), hoog = h / HOOG;
    for (const [x, y, dx, dy] of Q) { const px = (x + dx * D + BREED) % BREED * m, py = (y + dy * D + HOOG) % HOOG * hoog; c.globalAlpha = 0.72; c.fillRect(px - R, py - R, 2 * R, 2 * R); } c.globalAlpha = 1;
    $('o-web').textContent = t / J > 13.7e9 ? 'nu' : K.duur(t); $('web-tekst').textContent = donker ? (D < 0.03 ? 'Bijna glad. De verschillen zijn er al, maar te klein om te zien.' : D < 0.3 ? 'De dichtste plekken trekken hun omgeving leeg. Na ruwweg honderd tot tweehonderd miljoen jaar gaan in de dichtste knopen de eerste sterren branden.' : 'Draden, knopen en leegtes: het kosmische web. Sterrenstelsels zitten op de draden, de grootste groepen in de knopen.') : (D > 0.05 ? 'Er is nauwelijks iets samengeklonterd, en ook na 13,8 miljard jaar blijft dat zo. In dit heelal zouden er geen sterrenstelsels zijn, en wij dus ook niet.' : 'Gewone stof werd de eerste 372.000 jaar door het licht uit elkaar geduwd. Daardoor begint ze met een grote achterstand aan het samenklonteren.');
  }
  K.schuif('web', teken); $('web-donker').addEventListener('click', () => { donker = !donker; $('web-donker').setAttribute('aria-pressed', donker); teken(); });
})();
