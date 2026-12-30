/* Gereedschap voor de tekeningen. Een vierkant staat altijd op schaal: het oppervlak is de hoeveelheid. */
(function () {
  'use strict';
  const { f1, wijd } = window.Helder, $ = id => document.getElementById(id), T = 'var(--ti)';
  const vak = (x, y, b, h, vul, dik = 2, r = 0, lijn = T, o = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(b, 0))}" height="${f1(Math.max(h, 0))}" rx="${r}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" ${o}/>`;
  const pad = (d, vul = 'none', dik = 2, lijn = T, o = '') => `<path d="${d}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${o}/>`;
  const rond = (x, y, r, vul, dik = 2, lijn = T) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}"/>`;
  const woord = (x, y, t, m = 15, o = '') => `<text x="${f1(x)}" y="${f1(y)}" style="font-size:${f1(m)}px" ${o}>${t}</text>`;
  // Tekening op ware pixelgrootte: 1 eenheid is 1 pixel, zodat letters overal even groot zijn
  const maat = (svg, h) => { const b = svg.clientWidth; if (!b) return 0; svg.setAttribute('viewBox', `0 0 ${b} ${typeof h === 'function' ? h(b) : h}`); return b; };
  const opnieuw = [];
  const bij = f => { opnieuw.push(f); f(); };
  let wacht = 0;
  addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => opnieuw.forEach(f => f())); });
  // Schuiven in één keer maken. rij: [{ id, naam, min, max, stap, begin, toon }]
  function schuiven(plek, rij, bijWijzig) {
    plek.innerHTML = rij.map(s => `<div><label for="${s.id}">${s.naam} <output id="o-${s.id}" for="${s.id}"></output></label><input type="range" id="${s.id}" min="${s.min}" max="${s.max}" step="${s.stap}" value="${s.begin}"></div>`).join('');
    const lees = () => Object.fromEntries(rij.map(s => { const w = Number($(s.id).value); $('o-' + s.id).textContent = s.toon(w); return [s.sleutel, w]; }));
    plek.addEventListener('input', () => bijWijzig(lees()));
    return lees;
  }
  function keuzes(plek, rij, begin, bijKeuze) {
    plek.innerHTML = rij.map(r => `<button type="button" data-id="${r.id}" aria-pressed="${r.id === begin}">${r.naam}</button>`).join('');
    const zet = id => [...plek.children].forEach(k => k.setAttribute('aria-pressed', k.dataset.id === id));
    plek.addEventListener('click', e => { const k = e.target.closest('button'); if (k) { zet(k.dataset.id); bijKeuze(k.dataset.id); } });
    return zet;
  }
  // Een vierkant in een tekening als knop, ook met het toetsenbord
  const knopTik = (svg, doe) => {
    svg.addEventListener('click', e => { const g = e.target.closest('[data-kies]'); if (g) doe(g.dataset.kies); });
    svg.addEventListener('keydown', e => { const g = e.target.closest('[data-kies]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const id = g.dataset.kies; doe(id); svg.querySelector(`[data-kies="${id}"]`)?.focus(); } });
  };
  const ICOON = {
    thee: k => pad('M12 16h26v12q0 10 -10 10h-6q-10 0 -10 -10Z', k) + pad('M38 19h5q4 0 4 5t-9 6M19 11q-3 -3 0 -6M30 11q-3 -3 0 -6'),
    tv: k => vak(6, 8, 42, 26, k, 2, 3) + pad('M23 15l10 6l-10 6Z', '#fff') + pad('M18 40h18M27 34v6'),
    douche: k => pad('M14 42V12q0 -7 8 -7t8 7v3') + pad('M20 21q0 -7 10 -7t10 7Z', k) + pad('M24 27v4M30 27v4M36 27v4M24 36v4M30 36v4M36 36v4', 'none', 2.4, '#3a9fd8'),
    auto: k => pad('M5 34v-9l7 -2l6 -10h18l8 10l5 2v9Z', k) + pad('M19 17h7v6h-11ZM30 17h4l5 6h-9Z', '#fff', 1.6) + rond(16, 35, 5, '#fff') + rond(39, 35, 5, '#fff'),
    vlees: k => pad('M9 20q0 -13 18 -13t18 13Z', '#f2b260') + pad('M8 25h38', 'none', 5, '#6fae5c') + vak(8, 27, 38, 6, k, 2, 3) + pad('M9 36h36q0 7 -7 7h-22q-7 0 -7 -7Z', '#f2b260'),
    vlucht: k => pad('M6 28l5 -1l5 4l11 -3l-14 -15l5 -1l20 12l9 -2q5 0 5 3t-5 4l-33 9q-5 0 -8 -10Z', k),
  };
  window.Teken = { $, T, vak, pad, rond, woord, maat, bij, schuiven, keuzes, knopTik, ICOON, f1, wijd };
})();
