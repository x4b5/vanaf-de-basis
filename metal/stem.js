/* Lager stemmen: de spanning op de dikste snaar volgens T = μ(2Lf)², met een echte snaar als ijkpunt (.046 inch, 6,825 gram per meter, mensuur 25,5 inch). */
(function () {
  'use strict';
  const { KL, $, getal, tekst, doek, lijn, keuze, teken, schuif, stil } = window.Ger, Sp = window.Speler, M = window.Motor;
  const L = 0.6477, SPAN = (f, d) => 0.006825 * (d / 46) ** 2 * (2 * L * f) ** 2;
  const STEM = [[40, 'E', 'de gewone stemming', 'Zo stemde bijna iedereen vóór 1971.'], [39, 'Es', 'Jimi Hendrix, Van Halen, Slayer', 'Een halve toon lager. De zanger hoeft minder hoog, en je duwt de snaren makkelijker opzij om een toon te laten oplopen.'], [38, 'D', 'groove, veel deathmetal', 'Met alleen de dikste snaar lager speel je een powerchord met één vinger.'], [37, 'Cis', 'Tony Iommi op Master of Reality', 'Drie halve tonen. Zijn vingers deden minder pijn en het klonk zwaarder.'], [35, 'B', 'doom, deathmetal, zeven snaren', 'De bas en de gitaar beginnen in elkaars gebied te komen.'], [33, 'A', 'Korn, en veel metalcore', 'Een gewone snaar hangt er nu bij. Daarom zijn de snaren dikker en is er een zevende bij gekomen.'], [30, 'Fis', 'Meshuggah en djent', 'De achtste snaar. De grondtoon is 46 hertz. Je hoort vooral de boventonen, je oor verzint de grondtoon erbij.']];
  let k = 0, t0 = 0;
  const dik = schuif('dikte', v => getal(v / 1000 * 25.4, 2) + ' mm', () => beeld());
  function beeld(nu = 0) {
    const [m, naam, , ] = STEM[k], f = M.hz(m), T = SPAN(f, dik.v), { c, b, h } = doek($('p-stem')), y = h * 0.46, x0 = 46, x1 = b - 24, slap = Math.min(1.6, (77.8 / T) ** 0.8), amp = h * 0.13 * slap * (t0 && nu ? Math.exp(-(nu - t0) / 1400) : stil ? 0.6 : 0.35), fase = stil ? 1 : Math.sin(nu / 26 * Math.sqrt(T / 78));
    c.fillStyle = '#d9a566'; c.fillRect(0, y - h * 0.24, b, h * 0.48); c.fillStyle = '#fff6e0'; c.fillRect(x0 - 10, y - h * 0.24, 9, h * 0.48); for (let i = 1; i < 13; i++) { const x = x0 + (x1 - x0) * 1.15 * (1 - 2 ** (-i / 12)) * 1.6; if (x > x1) break; c.fillStyle = '#b9c2d0'; c.fillRect(x, y - h * 0.24, 4, h * 0.48); } c.fillStyle = KL.inkt; c.fillRect(0, y - h * 0.24, 22, h * 0.48);
    const p = s => Array.from({ length: 81 }, (_, i) => [x0 - 6 + (x1 - x0) * i / 80, y + s * amp * Math.sin(Math.PI * i / 80)]);
    c.globalAlpha = 0.35; lijn(c, p(1), KL.blauw, 2 + dik.v / 14); lijn(c, p(-1), KL.blauw, 2 + dik.v / 14); c.globalAlpha = 1; lijn(c, p(fase), KL.inkt, 2 + dik.v / 12);
    const y1 = h - 22, w = b - 2 * 12, X = v => 12 + Math.min(1, v / 130) * w; c.fillStyle = '#fff'; c.fillRect(12, y1 - 12, w, 18); c.fillStyle = '#bfe3c8'; c.fillRect(X(65), y1 - 12, X(100) - X(65), 18); c.fillStyle = T < 50 ? KL.rood : T > 115 ? KL.paars : KL.groen; c.fillRect(12, y1 - 7, X(T) - 12, 8); tekst(c, 'spanning op de snaar', 12, y1 - 20, { maat: 14 }); tekst(c, `${getal(T / 9.81, 1)} kilo`, b - 12, y1 - 20, { kant: 'right', vet: 600 }); tekst(c, 'speelt prettig', (X(65) + X(100)) / 2, y1 + 20, { kant: 'center', maat: 13 });
    const [, , wie, uitleg] = STEM[k]; $('stem-tekst').innerHTML = `<b>${naam}, ${getal(f)} trillingen per seconde</b> (${wie}). ${uitleg} ${T < 50 ? 'De snaar is nu zo slap dat hij tegen de hals ratelt. Neem een dikkere.' : T > 115 ? 'De snaar staat zo strak dat je hem amper indrukt.' : ''}`;
  }
  keuze($('stem-keuze'), STEM.map(([, n], i) => [i, n]), i => { k = +i; beeld(); hoor(); }, 0);
  function hoor() { const x = new Float32Array(44100 * 2.6), r = M.rng(9); [0, 7, 12].forEach((q, i) => M.snaar(x, i * 260, x.length - 800, M.hz(STEM[k][0] + q), i ? 0.8 : 1, 0, r)); M.versterker(x, { gain: 9, hoog: 4200, strak: 55, mid: 3, midf: 450 }); M.niveau(x, 0.17); Sp.los(x, 'stem', 'Eén powerchord'); if (!stil) { t0 = performance.now(); const f = n => { if (!Sp.nu || Sp.nu.sleutel !== 'stem') { t0 = 0; beeld(); return; } beeld(n); requestAnimationFrame(f); }; requestAnimationFrame(f); } }
  Sp.knop($('stem-hoor'), () => 'stem', hoor); teken(() => beeld());
})();
