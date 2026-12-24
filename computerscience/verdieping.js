/* De hoofdlijn staat open, de verdieping zit in <details class="diep">. Eén knop opent of sluit alles. */
(function () {
  'use strict';
  const diep = [...document.querySelectorAll('details.diep')], knop = document.getElementById('alles-open');
  const bij = () => { const alles = diep.every(d => d.open); knop.setAttribute('aria-pressed', String(alles)); knop.textContent = alles ? 'Klap alle verdieping dicht' : 'Klap alle verdieping open'; };
  diep.forEach(d => d.addEventListener('toggle', bij));
  knop.addEventListener('click', () => { const open = !diep.every(d => d.open); diep.forEach(d => { d.open = open; }); });
})();
