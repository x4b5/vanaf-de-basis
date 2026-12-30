/* Twee teksten door elkaar. Je volgt de gemarkeerde; wat bleef er hangen van de andere? */
(function () {
  'use strict';
  const { $, schud } = window.Teken, vak = $('feest-tekst'), uit = $('feest-uit'), knop = $('feest-klaar');
  const VOLG = 'Toen mijn oma twaalf was verhuisde ze naar een dorp aan de rivier waar niemand haar kende. Op de eerste schooldag liep ze per ongeluk de verkeerde klas in. Pas na een uur durfde ze dat te zeggen. De juf lachte en liet haar de som op het bord toch even afmaken.'.split(' ');
  const LANGS = 'paard ladder zon paard koffer blauw melk paard station winter paard touw kaars paard brug appel paard'.split(' ');
  const WAAR = ['paard', 'koffer', 'station', 'kaars'], ONWAAR = ['fiets', 'lepel', 'wolk', 'sleutel']; let t0 = 0;
  $('feest-start').addEventListener('click', () => { let k = 0; vak.innerHTML = VOLG.map((w, i) => `<mark>${w}</mark>` + (i % 3 !== 1 ? ` <span>${LANGS[k++ % LANGS.length]}</span>` : '')).join(' '); vak.hidden = false; uit.innerHTML = ''; knop.hidden = false; $('feest-start').hidden = true; t0 = performance.now(); });
  knop.addEventListener('click', () => {
    const s = Math.round((performance.now() - t0) / 1000); vak.hidden = true; knop.hidden = true;
    const w = schud([...WAAR, ...ONWAAR]); uit.innerHTML = `<p><b>Welke van deze woorden stonden er tussen?</b> Er zijn er vier goed. Kies ze op gevoel.</p><div class="rij">${w.map(x => `<button type="button" aria-pressed="false">${x}</button>`).join('')}</div><button type="button" class="doe">Kijk na</button>`;
    uit.querySelectorAll('.rij button').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));
    uit.lastChild.addEventListener('click', () => {
      const g = [...uit.querySelectorAll('.rij button[aria-pressed=true]')].map(b => b.textContent), r = g.filter(x => WAAR.includes(x)).length, m = g.length - r; window.Bewaar.zet('feest', [r, m]);
      const n = VOLG.map((_, i) => i % 3 !== 1).filter(Boolean).length, p = Array.from({ length: n }, (_, i) => LANGS[i % LANGS.length]).filter(x => x === 'paard').length;
      uit.innerHTML = `<p class="uitkomst">Je herkende er ${r} van de 4 en koos er ${m} die er niet stonden. Je las ${s} seconden. Goed waren: paard, koffer, station en kaars. Het woord ‘paard’ stond er ${p} keer. ${g.includes('paard') ? 'Dat drong bij jou dus door.' : 'Het ging aan je voorbij.'}</p>`; $('feest-start').hidden = false; $('feest-start').textContent = 'Lees nog eens';
    });
  });
})();
