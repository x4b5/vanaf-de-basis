/* De tekeningen als vilt in een poppenkast: lapjes met een stiksel langs de rand, onder een gordijn met kwastjes.
   De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt bewerk() er één keer langs. */
(function () {
  'use strict';
  const V = 2; let q = 41; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  const vilt = tegel(130, 130, (c, b, h) => { c.lineCap = 'round'; for (let i = 0; i < 2600; i++) { const x = kans() * b, y = kans() * h, a = kans() * 7, l = tussen(3, 9), licht = i % 2; c.strokeStyle = licht ? `rgb(255 255 255 / ${tussen(.06, .3)})` : `rgb(27 20 100 / ${tussen(.02, .11)})`; c.lineWidth = tussen(.35, .9); const u = tussen(-4, 4), w = tussen(-4, 4); door(c, b, h, () => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l / 2 + u, y + Math.sin(a) * l / 2 + w, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }); } });
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="k-vilt" width="130" height="130" patternUnits="userSpaceOnUse"><image href="${vilt}" width="130" height="130"/></pattern></defs></svg>`);
  const kopie = (v, o) => { const z = v.cloneNode(false); ['id', 'stroke', 'stroke-width', 'tabindex', 'role'].forEach(a => z.removeAttribute(a)); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k;
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return;
    [...svg.querySelectorAll('path, rect, circle, ellipse')].forEach((v, i) => {
      if (v.closest('[data-cijfer], .bordje') || +(v.getAttribute('opacity') || 1) < .7 || v.getAttribute('stroke-dasharray')) return; const k = kleur(v.getAttribute('fill')) || (v.getAttribute('fill') || '').startsWith('url'), l = kleur(v.getAttribute('stroke')), m = maat(v); if (!k) { const w = +v.getAttribute('stroke-width'); if (l && w >= 5) v.after(kopie(v, { stroke: 'url(#k-vilt)', 'stroke-width': w })); return; } if (m < 11) return;
      const z = [kopie(v, { fill: 'url(#k-vilt)', stroke: 'none' })];
      if (i && m > 29) { if (!l) { z.push(kopie(v, { fill: 'none', stroke: '#1b1464', 'stroke-opacity': .34, 'stroke-width': 6, 'stroke-linecap': 'butt', 'stroke-dasharray': '1.3 5.700' })); if (!v.closest('[transform]')) v.before(kopie(v, { fill: '#1b1464', 'fill-opacity': .16, transform: 'translate(1.5 2.5)' })); } else z.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': v.getAttribute('stroke-width') })); }
      v.after(...z);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  /* de poppenkast: een paars gordijn opzij, en boven een rand van vilten bogen met een belletje */
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, zetVar = (n, w) => document.documentElement.style.setProperty(n, w);
  zetVar('--vilt', `url("${vilt}")`);
  zetVar('--bogen', url(`<svg xmlns="http://www.w3.org/2000/svg" width="56" height="34">${[[0, '#5a2bc0'], [28, '#ff9c8a']].map(([x, k]) => `<path d="M${x} 0H${x + 28}V13Q${x + 26} 26 ${x + 14} 26T${x} 13Z" fill="#1b1464" fill-opacity=".22" transform="translate(0 2)"/><path d="M${x} 0H${x + 28}V12Q${x + 26} 25 ${x + 14} 25T${x} 12Z" fill="${k}"/><path d="M${x + 2.500} 11Q${x + 4} 22.500 ${x + 14} 22.500T${x + 25.500} 11" fill="none" stroke="#fff9d6" stroke-width="1.300" stroke-dasharray="3 2.500"/><circle cx="${x + 14}" cy="27.500" r="3.600" fill="#fff9d6" stroke="#1b1464" stroke-width="1"/>`).join('')}</svg>`));
  zetVar('--gordijn', url('<svg xmlns="http://www.w3.org/2000/svg" width="14" height="10"><rect width="14" height="10" fill="#5a2bc0"/><rect x="4" width="3" height="10" fill="#7d52dd"/><rect x="11" width="3" height="10" fill="#43209a"/></svg>'));
  document.querySelectorAll('.plaat > svg').forEach(e => { const d = document.createElement('div'); d.className = 'poppenkast'; e.before(d); d.append(e); if (e.tagName === 'svg') volg(e); });
})();
