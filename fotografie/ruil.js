/* Zelfde hoeveelheid licht, andere foto. EV 12: het diafragma en de tijd leveren samen altijd twaalf stops in. */
(function () {
  'use strict';
  const F = window.Foto, { $ } = F;
  function toon(snel) {
    const n = +$('ruil').value, t = n + 1; $('o-ruil').textContent = `${F.nNaam(n)} en ${F.tNaam(t)}`; F.teken('ruil', $('p-ruil'), { N: F.N(n), t: F.t(t), iso: 100, licht: 'bewolkt', scherp: 1.5, statief: true }, snel);
    const s = $('p-balk'), b = s.clientWidth || 600, e = (b - 4) / 12; s.setAttribute('viewBox', `0 0 ${b} 44`); s.innerHTML = Array.from({ length: 12 }, (_, i) => `<rect x="${2 + i * e + 2}" y="4" width="${e - 4}" height="36" rx="4" fill="${i < n + 1 ? '#5b3fd6' : '#e2491d'}"/>`).join('') + `<text x="12" y="28" style="font-size:15px;fill:#fff;font-weight:600">${b > 480 ? 'gat' : ''}</text><text x="${b - 8}" y="28" text-anchor="end" style="font-size:15px;fill:#fff;font-weight:600">${b > 480 ? 'tijd' : ''}</text>`;
    $('ruil-tekst').textContent = n < 2 ? 'Groot gat, korte tijd: de straat is zacht en de fietser staat stil.' : n < 5 ? 'Halverwege: de straat krijgt vorm, de fietser begint te vegen.' : 'Klein gat, lange tijd: de straat is scherp en de fietser een veeg.';
  }
  $('ruil').addEventListener('input', () => toon(true)); new ResizeObserver(() => toon()).observe($('p-ruil')); F.later.add(toon);
})();
