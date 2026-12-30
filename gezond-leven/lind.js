/* Zes paren matrozen, zes middelen. Eerst voorspellen, dan kijken. Uitkomst volgens Lind (1753): citrus het best, cider daarna. */
(function () {
  'use strict';
  const { C, $, mens, tekst, vak, zet } = window.T;
  const PAAR = ['Cider', 'Vitriool', 'Azijn', 'Zeewater', 'Citrus', 'Knoflookpasta'], VOL = ['de cider', 'het zwavelzuur', 'de azijn', 'het zeewater', 'de sinaasappels en citroen', 'de knoflookpasta'];
  let keus = null;
  const plaat = zet('lindplaat', b => {
    const smal = b < 560, k = smal ? 3 : 6, w = b / k, h = 128; let s = '';
    PAAR.forEach((n, i) => {
      const x = (i % k) * w, y = Math.floor(i / k) * h, na = keus !== null, kl = na && i === 4 ? C.voeding : na && i === 0 ? '#f0b46a' : C.roken;
      if (i === keus) s += vak(x + 5, y + 6, w - 10, h - 12, '#fff', 8, `stroke="${C.inkt}" stroke-width="2.5"`);
      s += mens(x + w / 2 - 15, y + 84, 62, kl) + mens(x + w / 2 + 15, y + 84, 62, kl) + tekst(x + w / 2, y + 108, n, { anker: 'middle', vet: i === keus, maat: w < 110 ? 14 : 15 });
    });
    return { s, h: Math.ceil(6 / k) * h + 4 };
  });
  document.querySelectorAll('[data-lind]').forEach(k => k.addEventListener('click', () => {
    keus = +k.dataset.lind; document.querySelectorAll('[data-lind]').forEach(q => q.setAttribute('aria-pressed', q === k));
    $('lind-zin').textContent = (keus === 4 ? 'Goed gekozen. ' : `Niet ${VOL[keus]}. `) + 'De twee met sinaasappels en citroen knapten het snelst op: de een kon na zes dagen weer aan het werk. De cider kwam op de tweede plaats. De andere vier paren gingen nauwelijks vooruit.'; plaat();
  }));
})();
