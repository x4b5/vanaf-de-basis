/* Wat levert oefenen op en wat kost het? Kans per ochtend uit Aspy (2020): 5,3 procent ervoor, 15,8 procent in de oefenweek. */
(function () {
  'use strict';
  const { $, INK, GEEL, svg, zeg, balk, stip, lijn, opnieuw, getal } = window.Teken, M = window.Model, n = $('leer-n'), w = $('leer-w');
  function teken() {
    const d = +n.value, m = +w.value, p = .158, el = $('p-leer'), b = el.getBoundingClientRect().width || 600, per = b < 520 ? 10 : 15, r = Math.min(18, b / per / 2 - 3), stap = b / per, rijen = Math.ceil(d / per), verw = d * p; svg(el, Math.max(1, rijen) * (r * 2 + 10) + 6);
    let s = ''; for (let i = 0; i < d; i++) { const x = (i % per + .5) * stap, y = Math.floor(i / per) * (r * 2 + 10) + r + 4, deel = Math.max(0, Math.min(1, verw - i)); s += stip(x, y, r, '#cfd9f2', INK, 1.5) + (deel > 0 ? `<clipPath id="lk${i}"><rect x="${x - r}" y="${y - r}" width="${r * 2 * deel}" height="${r * 2}"/></clipPath><g clip-path="url(#lk${i})">${stip(x, y, r, GEEL, INK, 1.5)}</g>` : ''); } el.innerHTML = s;
    $('o-leer-n').textContent = `${d} nachten`; $('o-leer-w').textContent = `${m} minuten`;
    $('leer-tekst').textContent = `Je mag gemiddeld ongeveer ${getal(verw, 1)} heldere dromen verwachten. De kans op minstens één is ${Math.round(M.minstensEen(p, d) * 100)} procent. Daar staat tegenover dat je in ${d} nachten je slaap onderbreekt en samen ${getal(d * m / 60, d * m % 60 ? 1 : 0)} uur wakker ligt.`;
  }
  n.addEventListener('input', teken); w.addEventListener('input', teken); opnieuw(teken);
})();
