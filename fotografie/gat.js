/* De doos met een gaatje: 10 cm diep, beeld van 7,2 cm breed. De vlek is het gat zelf plus de buiging van het licht. */
(function () {
  'use strict';
  const F = window.Foto, { $, nl } = F, L = 550e-6, D = 100, W = 72;
  const gat = () => 0.1 * 80 ** (+$('gat').value / 100), tijd = () => 2 ** +$('gat-t').value, scherpst = 1.9 * Math.sqrt(D * L);
  function toon(snel) {
    const d = gat(), t = tijd(), v = Math.hypot(d, 2.44 * L * D / d), N = D / d, af = F.afwijking({ N, t, iso: 100, licht: 'zon' });
    $('o-gat').textContent = `${nl(d, d < 1 ? 2 : 1)} mm`; $('o-gat-t').textContent = t >= 1 ? `${nl(t)} s` : `1/${nl(1 / t)} s`;
    F.teken('gat', $('p-gat'), { N, t, iso: 100, licht: 'zon', gat: v / W, stil: true, statief: true, ruis: false, omgekeerd: true }, snel);
    $('gat-tekst').textContent = (af < -0.7 ? 'Te donker. ' : af > 0.7 ? 'Overbelicht. ' : 'Goed belicht. ') + (d > 1.6 ? 'Elk punt van de straat wordt een vlek zo groot als het gat. Het beeld is er wel, maar niets heeft een rand.' : d > 0.6 ? 'Het beeld wordt herkenbaar. Kleiner geeft meer scherpte, en vraagt meer tijd.' : d > 0.25 ? 'Scherper dan dit wordt het niet. Dezelfde foto kost nu wel een paar seconden.' : 'Nog kleiner maakt het weer onscherper: bij zo’n nauwe opening waaiert licht uit.');
  }
  ['gat', 'gat-t'].forEach(i => $(i).addEventListener('input', () => toon(true))); new ResizeObserver(() => toon()).observe($('p-gat')); F.later.add(toon);
})();
