/* De balk met groepen op de voorpagina: kleurt de groep waar je bent, en zet achter elke groepsnaam hoeveel onderwerpen erin zitten. */
(function () {
  'use strict';
  const balk = document.querySelector('.naar-groep .kolom'), links = [...balk.querySelectorAll('a')];
  const groepen = links.map(a => document.querySelector(a.getAttribute('href')).closest('.groep'));
  groepen.forEach(g => {
    const n = document.createElement('small');
    n.textContent = g.querySelectorAll('.deur').length + ' onderwerpen';
    g.querySelector('.groep-naam').append(n);
  });
  let nu = -1, wacht = false;
  function kijk() {
    wacht = false;
    const i = groepen.findLastIndex(g => g.getBoundingClientRect().top < innerHeight * 0.35);
    if (i === nu) return;
    if (nu >= 0) links[nu].removeAttribute('aria-current');
    nu = i;
    if (i < 0) { balk.scrollLeft = 0; return; }
    links[i].setAttribute('aria-current', 'true');
    // op een telefoon past de balk niet: schuif de gekozen groep in beeld
    balk.scrollLeft = links[i].offsetLeft - (balk.clientWidth - links[i].offsetWidth) / 2;
  }
  addEventListener('scroll', () => { if (!wacht) { wacht = true; requestAnimationFrame(kijk); } }, { passive: true });
  addEventListener('resize', kijk);
  kijk();
})();
