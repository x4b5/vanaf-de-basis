/* Verdieping bij "Een dag": nawarmte volgens Way en Wigner, en xenon-135 na een noodstop. Het vermogen is dat van Borssele. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), { grafiek, stip, volg, getal } = window.Grafiek, VOL = 1366;

  const DRAAI = 3 * 3.156e7, deel = t => 0.066 * (t ** -0.2 - (t + DRAAI) ** -0.2);
  const tijd = s => s < 90 ? getal(s) + (s < 1.5 ? ' seconde' : ' seconden') : s < 5400 ? getal(s / 60) + ' minuten' : s < 129600 ? getal(s / 3600, s < 36000 ? 1 : 0) + ' uur' : getal(s / 86400, 1) + ' dagen';
  function nawarmte() {
    const u = Number($('nat').value), t = 10 ** u, d = deel(t), mw = VOL * d, kuub = mw * 1e6 / 2.257e6 * 3600 / 1000;
    $('o-nat').textContent = tijd(t);
    grafiek($('nawarmte'), { x: [0, 6, [[0, '1 s'], [1.778, '1 min'], [3.556, '1 uur'], [4.937, '1 dag'], ...($('nawarmte').clientWidth > 480 ? [[5.782, '1 week']] : [])]], y: [-3, -1, [[-3, '0,1%'], [-2, '1%'], [-1, '10%']]],
      lijnen: [[Array.from({ length: 121 }, (_, i) => [i / 20, Math.log10(deel(10 ** (i / 20)))]), '#e2570a']], extra: (X, Y) => stip(X(u), Y(Math.log10(d))) });
    $('nat-tekst').textContent = `${getal(d * 100, d < 0.01 ? 2 : 1)}% van het volle vermogen, ${getal(mw, mw < 10 ? 1 : 0)} megawatt. Dat verdampt ${getal(kuub)} kubieke meter water per uur.`;
  }
  volg($('nawarmte'), ['nat'], nawarmte);

  /* Alles in eenheden van het splijtingstempo op vol vermogen. */
  const LI = Math.LN2 / 6.58, LX = Math.LN2 / 9.14, SF = 2.65e-18 * 3e13 * 3600, GI = 0.06, GX = 0.006;
  const evenwicht = p => ({ I: GI * p / LI, X: (GI + GX) * p / (LX + SF * p) });
  function xenon() {
    const p = Number($('xe').value) / 100, { I, X } = evenwicht(p), vol = evenwicht(1).X, punten = [[-6, X / vol], [0, X / vol]]; let top = [0, 0], terug = 0;
    for (let i = 0; i <= 720; i++) { const t = i / 10, x = (X * Math.exp(-LX * t) + I * LI / (LX - LI) * (Math.exp(-LI * t) - Math.exp(-LX * t))) / vol; punten.push([t, x]); if (x > top[1]) top = [t, x]; if (!terug && t > 1 && x < X / vol) terug = t; }
    $('o-xe').textContent = getal(p * 100) + '%';
    grafiek($('xenon'), { x: [-6, 72, [[0, 'stop'], [24, '24 uur'], [48, '48 uur'], [72, '72 uur']]], y: [0, 3, [[0, '0'], [1, '1×'], [2, '2×'], [3, '3×']]], lijnen: [[[[0, 0], [0, 3]], '#c92a1b', 2, '5 5'], [punten, '#8a4fe0']], extra: (Xs, Y) => stip(Xs(top[0]), Y(top[1]), '#d9c6fa') });
    $('xe-tekst').textContent = top[1] < 1.05 * X / vol ? 'Bij dit vermogen is er nauwelijks een piek: er is te weinig jodium.' : `De piek komt na ${getal(top[0], 1)} uur, met ${getal(top[1] / (X / vol), 1)} keer zoveel xenon als vlak voor de stop. Pas na ${getal(terug)} uur is het terug op het oude niveau.`;
  }
  volg($('xenon'), ['xe'], xenon);
})();
