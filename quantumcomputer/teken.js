/* Tekengereedschap voor deze map. Oranje is overal een positieve amplitude, paars een negatieve.
   Paden in de interferometer hebben eigen kleuren: groen loopt via 0, roze via 1. */
(function () {
  'use strict';
  const { f1 } = window.Helder;
  const OP = ['#ffd9b8', '#ffa45c', '#f26a0a'], NEER = ['#ddccff', '#a67bf7', '#6a2be8'], INKT = '#2b1252', BLEEK = '#f3e9f7', STIL = '#cbb8dc', GEEL = '#ffe14d', PAD0 = '#0b8a6f', PAD1 = '#d12f7e';
  const pad = (d, vul = 'none', dik = 0, lijn = 'none', extra = '') => `<path d="${d}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const vak = (x, y, b, h, vul, r = 0, extra = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(Math.max(0, h))}" rx="${r}" fill="${vul}" ${extra}/>`;
  const rond = (x, y, r, vul, dik = 0, lijn = 'none', extra = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(Math.max(0, r))}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" ${extra}/>`;
  const tekst = (x, y, t, maat = 16, extra = '') => `<text x="${f1(x)}" y="${f1(y)}" ${extra.includes('text-anchor') ? '' : 'text-anchor="middle"'} style="font-size:${maat}px" ${extra}>${t}</text>`;
  function pijl(x1, y1, x2, y2, dik, kleur) {
    const l = Math.hypot(x2 - x1, y2 - y1), k = dik * 2.6;
    if (l < 1.5) return rond(x1, y1, dik * .8, kleur);
    const ux = (x2 - x1) / l, uy = (y2 - y1) / l, q = Math.min(k, l), bx = x2 - ux * q, by = y2 - uy * q;
    return pad(`M${f1(x1)} ${f1(y1)}L${f1(bx)} ${f1(by)}`, 'none', dik, kleur) + `<path d="M${f1(x2)} ${f1(y2)}L${f1(bx - uy * q * .6)} ${f1(by + ux * q * .6)}L${f1(bx + uy * q * .6)} ${f1(by - ux * q * .6)}Z" fill="${kleur}"/>`;
  }
  const rustig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop(ms, stap, klaar = () => {}) {
    if (rustig()) { stap(1); klaar(); return; }
    const begin = performance.now();
    requestAnimationFrame(function tik(nu) {
      const t = Math.min(1, Math.max(0, (nu - begin) / ms)); stap(t * t * (3 - 2 * t));
      if (t < 1) requestAnimationFrame(tik); else klaar();
    });
  }
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { maximumFractionDigits: d });
  const vast = (n, d = 2) => (Math.abs(n) < 5 * 10 ** (-d - 1) ? 0 : n).toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  // 3.2e-7 als 3,2 · 10⁻⁷
  const macht = n => { if (n === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(n)) + 1e-9); return e >= -3 && e < 5 ? getal(n, e < 0 ? 1 - e : 1) : `${vast(n / 10 ** e, 1)} · 10<sup>${String(e).replace('-', '−')}</sup>`; };
  function doek(svg, H) { const B = svg.clientWidth || 560, h = typeof H === 'function' ? H(B) : H; svg.setAttribute('viewBox', `0 0 ${B} ${h}`); svg.style.height = h + 'px'; return [B, h]; }
  const op = (el, f) => { el.addEventListener('click', f); el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('button')) { e.preventDefault(); f(e); } }); };
  window.Teken = { pad, vak, rond, tekst, pijl, loop, rustig, getal, vast, macht, doek, op, OP, NEER, INKT, BLEEK, STIL, GEEL, PAD0, PAD1 };
})();
