/* Verdieping bij "Zestig jaar": de kans op een kernsmelting, en waarom een klein extra kankerrisico niet te tellen is. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), { getal } = window.Grafiek;
  const rond = x => { const m = 10 ** Math.max(0, Math.floor(Math.log10(x || 1)) - 1); return getal(Math.round(x / m) * m, x < 10 ? 1 : 0); };

  function smelting() {
    const f = 10 ** Number($('cdf').value), n = 440 * 30, P = 1 - Math.exp(-f * n);
    $('o-cdf').textContent = '1 op ' + rond(1 / f);
    $('cdf-tekst').textContent = `Verwacht aantal in 30 jaar: ${getal(f * n, f * n < 0.1 ? 3 : 1)}. De kans op minstens één kernsmelting ergens ter wereld is ${P < 0.01 ? getal(P * 100, 2) : P > 0.99 ? 'meer dan 99' : getal(P * 100)}%.`;
  }
  $('cdf').addEventListener('input', smelting); smelting();

  const R = 5e-5, GEWOON = 0.25; // extra sterfte per millisievert, en het deel van de mensen dat hoe dan ook aan kanker overlijdt
  function lnt() {
    const d = 10 ** Number($('ldosis').value), N = 10 ** Number($('mensen').value), extra = R * d * N, s = Math.sqrt(N * GEWOON * (1 - GEWOON)), z = extra / s;
    $('o-ldosis').textContent = getal(d, d < 10 ? 1 : 0) + ' millisievert'; $('o-mensen').textContent = rond(N);
    $('lnt-tekst').textContent = `Verwacht: ${extra < 1 ? 'minder dan 1' : rond(extra)} extra sterfgevallen, naast ${rond(N * GEWOON)} gewone sterfgevallen door kanker. Dat gewone aantal schommelt door toeval met ongeveer ${rond(s)}. ` +
      (z < 2 ? 'Het effect is minder dan twee keer zo groot als die schommeling. In de sterftecijfers is het dan niet van toeval te onderscheiden.' : `Het effect is ${getal(z, z < 10 ? 1 : 0)} keer zo groot als die schommeling. Statistisch is het zichtbaar, als de groepen verder gelijk zijn.`);
  }
  for (const id of ['ldosis', 'mensen']) $(id).addEventListener('input', lnt);
  lnt();
})();
