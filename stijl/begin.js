/* Boven de titel: het onderwerp en de datums van de pagina. Rechtsonder: een knop naar het begin.
   Eén regel per pagina is genoeg, de opmaak zit hierin. De datums staan in datums.json, dat GitHub zelf bijwerkt. Uitleg in README.md. */
(function () {
  'use strict';
  const eigen = document.currentScript.src, wortel = new URL('../', eigen), titel = document.querySelector('h1');
  const stijl = document.createElement('style');
  stijl.textContent = `
  .paginaregel { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 14px; min-height: 1.5rem; margin: 0 0 10px; padding: 0; color: inherit; font: 400 .9375rem/1.5 var(--tekst, sans-serif); letter-spacing: normal; text-transform: none; text-align: left; }
  .paginaregel b { font-size: 1.0625rem; font-weight: 700; } .paginaregel span { white-space: nowrap; }
  .naar-begin { position: fixed; z-index: 29; right: max(16px, env(safe-area-inset-right)); bottom: calc(var(--begin-op, 0px) + 16px + env(safe-area-inset-bottom)); display: flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 16px; border: 2px solid #14181f; border-radius: 999px; background: #fff; color: #14181f; font: 600 1rem/1 var(--tekst, sans-serif); text-decoration: none; box-shadow: 0 2px 10px rgb(0 0 0 / .3); }
  .naar-begin:hover { background: #14181f; color: #fff; } .naar-begin:focus-visible { outline: 3px solid #14181f; outline-offset: 3px; box-shadow: 0 0 0 3px #fff; }
  .naar-begin[hidden] { display: none; } h1[data-begin]:focus { outline: none; }
  @media (max-width: 700px), (pointer: coarse) and (max-height: 500px) {
    .naar-begin { right: max(12px, env(safe-area-inset-right)); bottom: calc(var(--begin-op, 0px) + 12px + env(safe-area-inset-bottom)); width: 48px; height: 48px; padding: 0; }
    .naar-begin.boven-inhoud { bottom: calc(var(--begin-op, 0px) + 68px + env(safe-area-inset-bottom)); } .naar-begin i { display: none; }
  }
  .naar-begin i { font-style: normal; margin-left: 6px; }
  @media print { .naar-begin { display: none; } }`;
  document.head.append(stijl);

  /* ---------- onderwerp en datums ---------- */
  if (titel) {
    const regel = document.createElement('p'); regel.className = 'paginaregel';
    // staat de titel in een rij of raster naast iets anders, dan komt de regel daar in de volle breedte boven
    let plek = titel; const raster = e => /grid|flex/.test(getComputedStyle(e).display);
    while (raster(plek.parentElement) && plek.parentElement.tagName !== 'BODY') {
      const deur = plek.parentElement.querySelector(':scope > .terug, :scope > nav:has(.terug)');
      plek.style.alignSelf = 'start'; if (deur) { plek = deur.nextElementSibling; regel.style.cssText = 'grid-column: 1 / -1; flex-basis: 100%'; break; }
      plek = plek.parentElement;
    }
    plek.before(regel);
    const pad = location.pathname.slice(wortel.pathname.length).replace(/index\.html$/, '') || './';
    const dag = d => new Date(d + 'T12:00:00').toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '');
    const tijd = d => `<time datetime="${d}">${dag(d)}</time>`, plat = t => t.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').trim();
    fetch(new URL('datums.json', eigen), { cache: 'no-cache' }).then(r => r.json()).then(alle => {
      const p = alle[pad]; if (!p) return regel.remove();
      const [gemaakt, gewijzigd, naam] = p;
      // staat het onderwerp al in de titel of in de link terug, dan niet nog een keer
      const staatEr = [titel.getAttribute('aria-label') || titel.textContent, document.querySelector('a.terug')?.textContent || ''].some(t => plat(t).includes(plat(naam)));
      if (naam && !staatEr) { const b = document.createElement('b'); b.textContent = naam; regel.append(b); }
      const s = document.createElement('span'); s.innerHTML = 'Gemaakt ' + tijd(gemaakt) + (gewijzigd !== gemaakt ? ', gewijzigd ' + tijd(gewijzigd) : ''); regel.append(s);
    }).catch(() => regel.remove());
  }

  /* ---------- naar het begin ---------- */
  const smal = matchMedia('(max-width: 700px), (pointer: coarse) and (max-height: 500px)');
  // een link met #: daardoor biedt telefoon.js na de sprong de knop Terug aan
  const knop = document.createElement('a'); knop.className = 'naar-begin'; knop.href = '#begin'; knop.hidden = true;
  knop.innerHTML = '<span aria-hidden="true">↑</span><i>Begin</i>'; knop.setAttribute('aria-label', 'Naar het begin van de pagina');
  knop.addEventListener('click', e => {
    e.preventDefault(); scrollTo({ top: 0, behavior: 'instant' });
    if (titel) { titel.dataset.begin = ''; titel.tabIndex = -1; titel.focus({ preventScroll: true }); }
  });
  let laatst = scrollY, omhoog = false, t = 0;
  function plaats() {
    t = 0;
    const y = scrollY, rest = document.documentElement.scrollHeight - innerHeight - y;
    if (Math.abs(y - laatst) > 8) { omhoog = y < laatst; laatst = y; }
    // op een telefoon alleen als je omhoog veegt of onderaan bent, zodat hij onder het lezen niets bedekt
    knop.hidden = y < innerHeight * 1.5 || (smal.matches && !omhoog && rest > innerHeight / 2);
    if (knop.hidden) return;
    let op = 0;
    document.querySelectorAll('.balk, #balk, .stand').forEach(b => {
      const s = getComputedStyle(b), r = b.getBoundingClientRect();
      if (/fixed|sticky/.test(s.position) && s.visibility !== 'hidden' && r.height && r.bottom > innerHeight - 30 && r.top > innerHeight / 2 && r.top < innerHeight) op = Math.max(op, innerHeight - r.top);
    });
    document.documentElement.style.setProperty('--begin-op', Math.round(op) + 'px');
    const inhoud = document.querySelector('.tel-knoppen'); knop.classList.toggle('boven-inhoud', !!inhoud && inhoud.getClientRects().length > 0);
  }
  const straks = () => { t ||= setTimeout(plaats, 120); };
  document.body.append(knop); addEventListener('scroll', straks, { passive: true }); addEventListener('resize', straks); plaats();
})();
