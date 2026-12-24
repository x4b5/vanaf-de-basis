/* Hoort bij energie, saldering en thuisbatterij. De hoofdlijn staat open, de verdieping zit in <details class="diep">. Een tekening in een dicht blok heeft geen breedte,
   dus na het openen tekent alles opnieuw. */
(function () {
  'use strict';
  const diep = [...document.querySelectorAll('details.diep')], knop = document.getElementById('alles-open');
  let wacht = 0;
  const bij = () => {
    const alles = diep.every(d => d.open);
    knop.setAttribute('aria-pressed', alles); knop.textContent = alles ? 'Klap alle verdieping dicht' : 'Klap alle verdieping open';
    dispatchEvent(new Event('resize'));
  };
  diep.forEach(d => d.addEventListener('toggle', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(bij); }));
  knop.addEventListener('click', () => { const open = !diep.every(d => d.open); diep.forEach(d => { d.open = open; }); });
})();
