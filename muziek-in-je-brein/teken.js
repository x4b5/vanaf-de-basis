/* Tekengereedschap. Hoogte heeft overal op de pagina dezelfde kleur: rood is laag, paars is hoog, net als op het slakkenhuis.
   Wat er klinkt is een harde stip of balk. Wat je hoort is een zachte vlek met een gestippelde rand. */
(function () {
  'use strict';
  const INK = '#2f1430', f = n => Number(n.toFixed(1)), $ = id => document.getElementById(id);
  const TRAP = [[0, 176, 36, 58], [0.08, 214, 62, 48], [0.16, 240, 133, 45], [0.26, 240, 184, 32], [0.38, 76, 166, 80], [0.53, 24, 150, 168], [0.72, 51, 98, 214], [0.9, 124, 63, 200], [1, 150, 50, 170]];
  const mix = (a, b, t) => a + (b - a) * t;
  function kleur(hz) { const x = window.Meten.plek(hz); let i = 1; while (i < TRAP.length - 1 && TRAP[i][0] < x) i++; const a = TRAP[i - 1], b = TRAP[i], t = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))); return `rgb(${[1, 2, 3].map(k => Math.round(mix(a[k], b[k], t)))})`; }
  // zet de tekening op ware grootte; geeft de breedte terug
  function svg(el, h) { const b = Math.max(260, Math.round(el.getBoundingClientRect().width)) || 700; el.setAttribute('viewBox', `0 0 ${b} ${h}`); el.style.height = 'auto'; el.style.aspectRatio = `${b} / ${h}`; return b; }
  const zeg = (t, x, y, o = {}) => `<text x="${f(x)}" y="${f(y)}" text-anchor="${o.anker || 'start'}" style="font-size:${o.maat || 15}px${o.vet ? ';font-weight:600' : ''}${o.kleur ? `;fill:${o.kleur}` : ''}">${t}</text>`;
  const lijn = (d, k = INK, w = 2, meer = '') => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${meer}/>`;
  const vlak = (d, k, rand = 'none', w = 0, meer = '') => `<path d="${d}" fill="${k}" stroke="${rand}" stroke-width="${w}" stroke-linejoin="round" ${meer}/>`;
  const stip = (x, y, r, k, rand = 'none', w = 0, meer = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${k}" stroke="${rand}" stroke-width="${w}" ${meer}/>`;
  const balk = (x, y, b, h, k, r = 0, meer = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0, b))}" height="${f(Math.max(0, h))}" rx="${r}" fill="${k}" ${meer}/>`;
  const kromme = punten => punten.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('');
  // hertz op een logaritmische as
  const as = (a, b, x0, x1) => hz => x0 + Math.log2(hz / a) / Math.log2(b / a) * (x1 - x0);
  let wacht; const lijst = []; const opnieuw = fn => { lijst.push(fn); fn(); };
  addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => lijst.forEach(fn => fn())); });
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  // knoppen waarvan er een gekozen is
  function keuze(el, opties, kies, begin) { const zet = i => { [...el.children].forEach((k, j) => k.setAttribute('aria-pressed', i === j)); }; el.innerHTML = ''; opties.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.setAttribute('aria-pressed', i === begin); b.addEventListener('click', () => { zet(i); kies(i); }); el.append(b); }); return zet; }
  const schud = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  window.Teken = { $, f, INK, kleur, svg, zeg, lijn, vlak, stip, balk, kromme, as, opnieuw, getal, keuze, schud, mix };
})();
