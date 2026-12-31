/* Gereedschap van deze map. Tekenstijl: een boorkern. Elke drempel is een laag met een vaste kleur, de oudste onderop. */
(function () {
  'use strict';
  const INKT = '#2a1420', $ = id => document.getElementById(id), rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // nummer, naam, kleur, jaren geleden
  const LAGEN = [null,
    { naam: 'Oerknal', kleur: '#ffd23f', jaar: 13.8e9, toen: '13,8 miljard jaar geleden' },
    { naam: 'Sterren', kleur: '#ff8a2b', jaar: 13.65e9, toen: 'ongeveer 13,6 miljard jaar geleden' },
    { naam: 'Zware elementen', kleur: '#d8334a', jaar: 13.6e9, toen: 'vanaf 13,6 miljard jaar geleden' },
    { naam: 'Zon en aarde', kleur: '#8f5d3b', jaar: 4.57e9, toen: '4,6 miljard jaar geleden' },
    { naam: 'Leven', kleur: '#3f9d4f', jaar: 4e9, toen: 'ongeveer 4 miljard jaar geleden' },
    { naam: 'Samen leren', kleur: '#2f6fd0', jaar: 3e5, toen: 'minstens 300.000 jaar geleden' },
    { naam: 'Landbouw', kleur: '#17a394', jaar: 11500, toen: 'ongeveer 11.500 jaar geleden' },
    { naam: 'Moderne tijd', kleur: '#7d3cc4', jaar: 250, toen: 'ongeveer 250 jaar geleden' }];
  const klem = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { maximumFractionDigits: d });
  const rond = (n, s = 2) => nl(Number(n.toPrecision(s)), 6);
  const veel = n => n >= 1e9 ? `${rond(n / 1e9)} miljard` : n >= 1e6 ? `${rond(n / 1e6)} miljoen` : rond(n);
  const tekst = (x, y, t, { maat = 16, aan = 'start', vet = 400, kleur = '' } = {}) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${aan}" style="font-size:${maat}px;font-weight:${vet}${kleur ? `;fill:${kleur}` : ''}">${t}</text>`;
  const lijn = (p, kleur, dik = 3, extra = '') => `<path d="${p.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join('')}" fill="none" stroke="${kleur}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const vak = (x, y, b, h, vul, extra = '') => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0, b).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" fill="${vul}" ${extra}/>`;
  const stip = (x, y, r, vul, extra = '') => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${vul}" ${extra}/>`;
  /* breek een zin af op breedte b */
  const regels = (t, b, maat = 16, vet = 400) => { const uit = []; let r = ''; t.split(' ').forEach(w => { const p = r ? r + ' ' + w : w; if (r && window.Helder.wijd(p, vet) * maat > b) { uit.push(r); r = w; } else r = p; }); if (r) uit.push(r); return uit; };
  /* een tekening op ware grootte: 1 punt is 1 pixel */
  const doek = (svg, h) => { const b = Math.max(260, Math.round(svg.clientWidth)); svg.setAttribute('viewBox', `0 0 ${b} ${h}`); svg.style.height = h + 'px'; return b; };
  const canvas = el => { const s = Math.min(2, devicePixelRatio || 1), b = el.clientWidth, h = el.clientHeight; if (el.width !== Math.round(b * s) || el.height !== Math.round(h * s)) { el.width = Math.round(b * s); el.height = Math.round(h * s); } const c = el.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); return { c, b, h }; };
  /* roept f(dt) op zolang el in beeld is */
  function loop(el, f) {
    let zicht = false, bezig = false, vorig = 0;
    const stap = t => { if (!zicht) { bezig = false; return; } const dt = klem((t - vorig) / 1000, 0, 0.05); vorig = t; if (el.clientWidth) f(dt); requestAnimationFrame(stap); };
    new IntersectionObserver(([e]) => { zicht = e.isIntersecting; if (zicht && !bezig) { bezig = true; vorig = performance.now(); requestAnimationFrame(stap); } }).observe(el);
  }
  /* toeval dat elke keer hetzelfde uitvalt */
  const dobbel = z => () => { z |= 0; z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const schuif = (id, f) => { $(id).addEventListener('input', f); addEventListener('resize', f); f(); };
  /* een rij knoppen waarvan er één aan staat */
  const keuze = (id, lijst, begin, f) => { const el = $(id); el.innerHTML = lijst.map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === begin}">${n}</button>`).join(''); el.addEventListener('click', e => { const q = e.target.closest('button'); if (!q) return; [...el.children].forEach(b => b.setAttribute('aria-pressed', b === q)); f(q.dataset.k); }); };
  window.Boor = { INKT, LAGEN, $, rustig, klem, nl, rond, veel, tekst, lijn, vak, stip, regels, doek, canvas, loop, dobbel, schuif, keuze };
})();
