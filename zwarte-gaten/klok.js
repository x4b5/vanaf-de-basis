/* Twee klokken: een bij het gat, een ver weg. Verhouding √(1 - rs/r) voor wie stil hangt. En in de verdieping dezelfde formule voor gps. */
(function () {
  'use strict';
  const { $, nu, bij, C, JAAR, INKT, ROZE, BLAUW, RASTER, rondaf, veel, getal, lengte, duur, doek, pad, rond, tekst, loop, rustig, PAPIER, stippen, druk } = window.Gat;
  let t1 = 0, t2 = 0, f = 1;
  const wijzer = (x, y, l, a, d, k) => pad(`M${x} ${y}L${(x + Math.sin(a) * l).toFixed(1)} ${(y - Math.cos(a) * l).toFixed(1)}`, 'none', d, k);
  const plaat = (x, y, R, k, t, naam) => rond(x - 5, y + 5, R + 3, k === ROZE ? '#ffc53d' : '#a9bcff') + rond(x, y, R, PAPIER) + `<g clip-path="url(#klok-${naam.slice(0, 1)})"><clipPath id="klok-${naam.slice(0, 1)}">${rond(x, y, R, '#000')}</clipPath>${stippen(x + R * 0.8, y + R * 0.8, R * 0.2, R * 1.25, k === ROZE ? '#ff9ccb' : '#a9bcff', 6)}</g>` + rond(x, y, R, 'none', 7, k) + Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return pad(`M${x + Math.sin(a) * R * 0.8} ${y - Math.cos(a) * R * 0.8}L${x + Math.sin(a) * R * 0.88} ${y - Math.cos(a) * R * 0.88}`, 'none', 3); }).join('') + wijzer(x, y, R * 0.45, t / 12, 7, INKT) + wijzer(x, y, R * 0.7, t, 5, k) + rond(x, y, 6, INKT) + tekst(x, y + R + 32, naam, { vet: 600 });
  const h = () => +$('klok-r').value; const boven = () => 10 ** (1 - h() / 1000 * 11); // r - 1, van 10 tot 10⁻¹⁰
  function teken() { const el = $('p-klok'), b = doek(el, 250), R = Math.min(88, b / 4 - 18), x1 = b < 520 ? b / 4 : b / 2 - 150, x2 = b - x1; el.innerHTML = druk(plaat(x1, 104, R, ROZE, t1, 'bij het gat') + plaat(x2, 104, R, BLAUW, t2, 'ver weg'), b, 250); }
  function zet() {
    const d = boven(), g = nu(); f = Math.sqrt(d / (1 + d)); if (rustig) { t2 = 2.6; t1 = 2.6 * f; } $('o-klok-r').textContent = lengte(d * g.rs);
    const j = 1 / f; $('klok-tekst').textContent = `Hang je hier een uur stil boven de horizon van ${g.naam}, dan gaat er ver weg ${duur(3600 / f, 3)} voorbij. ${j < 1.2 ? 'Het verschil is er, maar je merkt het nauwelijks.' : j < 5 ? 'Je merkt aan je eigen klok niets bijzonders. Pas bij thuiskomst zie je het verschil.' : j < 440000 ? 'Wie van ver naar je kijkt, ziet je zoveel keer trager bewegen.' : 'Iedereen die je thuis kende, wordt oud terwijl jij een uur wacht.'}`; teken();
  }
  $('klok-r').addEventListener('input', zet); bij(zet); window.Gat.opnieuw(teken);
  if (!rustig) loop($('p-klok'), dt => { t1 += dt * f * 1.6; t2 += dt * 1.6; teken(); });

  /* gps: zwaartekracht maakt de satellietklok sneller, snelheid maakt hem trager */
  function gps() {
    const H = +$('gps').value * 1000, GM = 3.986e14, R = 6.371e6, r = R + H, a = GM / C ** 2 * (1 / R - 1 / r) * 86400e6, v = GM / r / 2 / C ** 2 * 86400e6; $('o-gps').textContent = `${getal(H / 1000)} km`;
    $('gps-tekst').textContent = `Door de hoogte loopt de klok ${rondaf(a, 3)} microseconde per dag voor, door de snelheid ${rondaf(v, 3)} achter. Samen: ${rondaf(Math.abs(a - v), 3)} microseconde ${a > v ? 'voor' : 'achter'}. Licht legt in die tijd ${lengte(Math.abs(a - v) * 1e-6 * C)} af.`;
  }
  $('gps').addEventListener('input', gps); gps();
})();
