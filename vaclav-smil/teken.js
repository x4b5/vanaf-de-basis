/* Tekengereedschap van de pagina over Vaclav Smil. Alles staat op schaal: het oppervlak of de hoogte is altijd de hoeveelheid.
   Vol vlak = een getal van Smil. Stippelrand = een nieuwer getal van een ander.
   Tekeningen liggen altijd op een wit vlak, dus hier staan vaste kleuren. */
(function () {
  'use strict';
  const K = { inkt: '#14262f', diesel: '#d9761a', kolen: '#39424a', gas: '#7a4fb5', zon: '#f5b400', wind: '#2f8fd0', hout: '#4d9a3a', cement: '#a9b2b6', staal: '#4d7d99', kunststof: '#e77fae', ammoniak: '#1fa08f', grijs: '#8b9aa2', licht: '#e6edf0', wit: '#ffffff' };
  const $ = id => document.getElementById(id), f1 = n => Number(n.toFixed(1)), getal = (n, d = 0) => n.toLocaleString('nl-NL', { maximumFractionDigits: d });
  const pad = (d, vul = 'none', dik = 0, lijn = K.inkt, extra = '') => `<path d="${d}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${extra}/>`;
  const streep = (x1, y1, x2, y2, dik = 2, lijn = K.inkt, extra = '') => pad(`M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`, 'none', dik, lijn, extra);
  const rond = (x, y, r, vul, dik = 0, lijn = K.inkt, extra = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}"` : ''} ${extra}/>`;
  const vak = (x, y, b, h, vul, r = 0, dik = 0, lijn = K.inkt, extra = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(Math.max(0, h))}" rx="${r}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}"` : ''} ${extra}/>`;
  const tekst = (x, y, t, { maat = 16, aan = 'middle', vet = 400, kleur = '' } = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${aan}" style="font-size:${f1(maat)}px;font-weight:${vet}${kleur ? `;fill:${kleur}` : ''}">${t}</text>`;
  const kromme = (punten, dik, lijn, extra) => pad(punten.map(([x, y], i) => `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`).join(''), 'none', dik, lijn, extra);
  /* 1 punt is 1 pixel */
  const doek = (svg, h) => { const b = Math.max(120, Math.round(svg.clientWidth)); svg.setAttribute('viewBox', `0 0 ${b} ${h}`); svg.style.height = h + 'px'; return b; };
  function keuze(el, namen, begin, f) {
    el.innerHTML = Object.entries(namen).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
    const zet = k => { [...el.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); f(k); };
    el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) zet(b.dataset.k); }); zet(begin);
  }
  function tik(svg, sleutel, f) {
    const doe = e => { const g = e.target.closest(`[data-${sleutel}]`); if (!g) return; const w = g.getAttribute(`data-${sleutel}`), had = document.activeElement === g; e.preventDefault(); f(w); if (had) svg.querySelector(`[data-${sleutel}="${w}"]`)?.focus(); };
    svg.addEventListener('click', doe); svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') doe(e); });
  }
  const opnieuw = f => { f(); addEventListener('resize', f); };
  window.T = { K, $, f1, getal, pad, streep, rond, vak, tekst, kromme, doek, keuze, tik, opnieuw };
})();
