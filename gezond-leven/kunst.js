/* De tekeningen als beschilderd blik, zoals oud speelgoed: gebogen plaatjes met een lichte bovenkant, een donkere vouw onderaan en kleine krasjes, in een koektrommel met klinknagels.
   De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt bewerk() er één keer langs. De poppetjes krijgen hun lichtstreep in T.mens. */
(function () {
  'use strict';
  const V = 2; let q = 29; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  const blik = tegel(190, 190, (c, b, h) => { for (let i = 0; i < 2600; i++) { c.fillStyle = kans() > .5 ? `rgb(255 255 255 / ${tussen(.05, .3)})` : `rgb(70 40 10 / ${tussen(.03, .13)})`; const m = tussen(.4, 1.1); c.fillRect(kans() * b, kans() * h, m, m); } for (let i = 0; i < 46; i++) { const x = kans() * b, y = kans() * h, a = tussen(-.5, .5) + (kans() > .7 ? 1.3 : 0), l = tussen(4, 20); door(c, b, h, () => { for (const [d, k] of [[0, 'rgb(255 255 255 / .5)'], [.8, 'rgb(70 40 10 / .16)']]) { c.strokeStyle = k; c.lineWidth = .6; c.beginPath(); c.moveTo(x, y + d); c.lineTo(x + Math.cos(a) * l, y + d + Math.sin(a) * l); c.stroke(); } }); } for (let i = 0; i < 9; i++) { const x = kans() * b, y = kans() * h; c.fillStyle = 'rgb(125 120 110 / .4)'; c.beginPath(); for (let j = 0; j < 7; j++) c.lineTo(x + Math.cos(j * .9) * tussen(.7, 2.2), y + Math.sin(j * .9) * tussen(.7, 2.2)); c.fill(); } });
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="k-bol" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".3" stop-color="#fff" stop-opacity=".1"/><stop offset=".6" stop-color="#2a1400" stop-opacity="0"/><stop offset="1" stop-color="#2a1400" stop-opacity=".26"/></linearGradient><pattern id="k-blik" width="190" height="190" patternUnits="userSpaceOnUse"><image href="${blik}" width="190" height="190"/></pattern></defs></svg>`);
  const kopie = (v, o) => { const z = v.cloneNode(false); ['id', 'stroke', 'stroke-width', 'tabindex', 'role'].forEach(a => z.removeAttribute(a)); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k;
  const T = window.T, mens = T.mens; T.mens = (x, y, h, k, soort = '') => { const s = mens(x, y, h, k, soort); return soort === 'weg' || h < 12 ? s : s.replace(/<\/g>$/, '<path d="M-3.700 -16.800V-9.700M-2 -24A2.200 2.200 0 0 1 -.4 -25" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.100" stroke-linecap="round" pointer-events="none"/><path d="M4.400 -16.800V-9.700M2.700 -8.500V-.6" fill="none" stroke="#1a0d00" stroke-opacity=".28" stroke-width="1.100" pointer-events="none"/></g>'); };
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return;
    const alle = [...svg.querySelectorAll('path, rect, circle, ellipse')], maten = alle.map(maat); // eerst alles meten, dan pas toevoegen: dat scheelt veel rekenwerk
    alle.forEach((v, i) => {
      if (v.closest('[data-cijfer], .bordje, g[transform*="scale"]') || v.getAttribute('opacity') || v.getAttribute('stroke-dasharray')) return;
      const k = kleur(v.getAttribute('fill')), l = kleur(v.getAttribute('stroke')), w = +v.getAttribute('stroke-width') || 1;
      if (i === 0) { v.after(kopie(v, { fill: 'url(#k-blik)' })); return; }
      if (!k) { if (l && w >= 5) v.after(kopie(v, { stroke: '#fff', 'stroke-opacity': .4, 'stroke-width': w * .28, transform: `${v.getAttribute('transform') || ''}translate(${-w * .12} ${-w * .2})` })); return; }
      const m = maten[i]; if (m < 9) return; const na = [], groot = m > 170 || (v.tagName === 'rect' && +v.getAttribute('width') > 240 && m > 60);
      if (!groot) { v.before(kopie(v, { fill: '#2a1400', 'fill-opacity': .2, transform: `${v.getAttribute('transform') || ''}translate(1.2 2.2)` })); na.push(kopie(v, { fill: 'url(#k-bol)' })); }
      if (m > 26) na.push(kopie(v, { fill: 'url(#k-blik)' })); if (l) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); else if (!groot) na.push(kopie(v, { fill: 'none', stroke: '#2a1400', 'stroke-opacity': .3, 'stroke-width': .8 }));
      v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  /* de trommel: een omgerolde rode rand met een goudgele bies en in elke hoek een klinknagel */
  document.documentElement.style.setProperty('--trommel', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60">${[[0, '#8f1810'], [1, '#d8392d'], [3, '#f0685a'], [5, '#c8281e'], [10, '#8f1810'], [11, '#f3c14b'], [13, '#fff0b8'], [14, '#c98d1c'], [15, '#7d5510']].map(([d, k]) => `<rect x="${d}" y="${d}" width="${60 - 2 * d}" height="${60 - 2 * d}" rx="${Math.max(1, 13 - d)}" fill="${k}"/>`).join('')}${[[9, 9], [51, 9], [9, 51], [51, 51]].map(([x, y]) => `<circle cx="${x + .5}" cy="${y + .8}" r="3.600" fill="#3a0a05" fill-opacity=".5"/><circle cx="${x}" cy="${y}" r="3.200" fill="#f3c14b" stroke="#7d5510" stroke-width=".7"/><circle cx="${x - .9}" cy="${y - 1}" r="1" fill="#fff7d8"/>`).join('')}</svg>`)}")`);
  document.querySelectorAll('svg[role]:not(.eindtoets svg)').forEach(e => { const d = document.createElement('div'); d.className = 'trommel'; e.before(d); d.append(e); if (e.tagName === 'svg') volg(e); });
})();
