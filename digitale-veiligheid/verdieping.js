/* De hoofdlijn staat open, de verdieping zit in <details class="diep">. Eén knop opent of sluit alles.
   Een tekening in een dicht blok heeft geen breedte; na het openen laat 'resize' alles opnieuw tekenen. */
(function () {
  'use strict';
  const diep = [...document.querySelectorAll('details.diep')];
  const knop = document.getElementById('alles-open');
  if (!knop) return;
  let wacht = 0;
  const bij = () => {
    const alles = diep.every((d) => d.open);
    knop.setAttribute('aria-pressed', alles);
    knop.textContent = alles ? 'Klap alle verdieping dicht' : 'Klap alle verdieping open';
    dispatchEvent(new Event('resize'));
  };
  diep.forEach((d) => d.addEventListener('toggle', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(bij); }));
  knop.addEventListener('click', () => { const open = !diep.every((d) => d.open); diep.forEach((d) => { d.open = open; }); });
})();
