/* De tekeningen als maquette van golfkarton: uitgesneden, geverfd en op elkaar geplakt, zoals een ontwerper iets bouwt dat er nog niet is.
   De kleuren houden hun betekenis en een stippellijn blijft leeg. De tekencode zelf blijft gelijk. */
(function () {
  'use strict';
  const V = 2; let q = 193; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  // karton: de golven schemeren door de bovenste laag papier heen, met losse vezeltjes
  const golf = tegel(112, 112, (c, b, h) => { for (let x = 0; x < b; x += 7) { const g = c.createLinearGradient(x, 0, x + 7, 0); g.addColorStop(0, 'rgb(16 32 60 / .17)'); g.addColorStop(.3, 'rgb(255 255 255 / .05)'); g.addColorStop(.55, 'rgb(255 255 255 / .34)'); g.addColorStop(1, 'rgb(16 32 60 / .17)'); c.fillStyle = g; c.fillRect(x, 0, 7, h); } for (let i = 0; i < 260; i++) { const x = kans() * b, y = kans() * h, l = tussen(2, 7), a = kans() * 3.1; door(c, b, h, () => { c.strokeStyle = i % 2 ? `rgb(255 255 255 / ${tussen(.15, .4)})` : `rgb(70 40 10 / ${tussen(.06, .18)})`; c.lineWidth = tussen(.4, .8); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }); } });
  const kraft = tegel(120, 120, (c, b, h) => { for (let i = 0; i < 1300; i++) { const x = kans() * b, y = kans() * h, l = tussen(1, 6), a = kans() * 3.1; door(c, b, h, () => { c.strokeStyle = i % 2 ? `rgb(255 240 214 / ${tussen(.15, .5)})` : `rgb(90 50 12 / ${tussen(.08, .26)})`; c.lineWidth = tussen(.4, 1); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }); } });
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="k-golf" width="112" height="112" patternUnits="userSpaceOnUse"><image href="${golf}" width="112" height="112"/></pattern><pattern id="k-golfk" width="112" height="112" patternUnits="userSpaceOnUse" patternTransform="scale(.5)"><image href="${golf}" width="112" height="112"/></pattern></defs></svg>`);
  // een laagje over een vorm heen: dezelfde vorm, zonder naam en zonder klikgedrag
  const kopie = (v, o) => { const z = v.cloneNode(false); [...z.attributes].forEach(({ name: a }) => { if (/^(id|stroke|stroke-width|tabindex|role|aria-.*|data-.*)$/.test(a)) z.removeAttribute(a); }); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'line') return 0; if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k.toLowerCase();
  // eerst alles meten, daarna pas tekenen: dat scheelt veel rekenwerk
  const vormen = svg => [...svg.querySelectorAll('path, rect, circle, ellipse')].filter(v => !v.closest('defs, clipPath') && !(+(v.getAttribute('opacity') || 1) < .6) && !v.getAttribute('stroke-dasharray')).map(v => ({ v, k: kleur(v.getAttribute('fill')), l: v.getAttribute('stroke-width') === '0' ? '' : kleur(v.getAttribute('stroke')), w: +v.getAttribute('stroke-width') || 1, op: v.getAttribute('transform') || '', m: maat(v) }));
  const schuif = (op, x, y) => `translate(${x} ${y})${op}`;
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return; const al = vormen(svg), veel = al.length > 220;
    al.forEach(({ v, k, l, w, op, m }) => {
      if (!k || v.closest('.bordje') || m < (veel ? 12 : 7) || /^#f{3,6}$/.test(k)) return; const na = [kopie(v, { fill: `url(#k-golf${m < 30 ? 'k' : ''})`, 'fill-opacity': m > 150 ? .35 : 1 })];
      if (!veel && m < 220) v.before(kopie(v, { fill: '#10203c', 'fill-opacity': .2, transform: schuif(op, 2, 3) }), kopie(v, { fill: '#b98a55', stroke: '#7a5426', 'stroke-width': l ? w : .6, transform: schuif(op, .9, 1.4) }));
      if (l) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, zetVar = (n, w) => document.documentElement.style.setProperty(n, w);
  /* de rand: dik golfkarton, aan de zaagkant zie je de golf tussen twee lagen papier */
  zetVar('--kraft', `url("${kraft}")`);
  const g8 = (a, n) => { let d = `M${a} 8`; for (let i = 0; i < n; i++) d += `q2.500 ${i % 2 ? -7 : 7} 5 0`; return d; };
  const kant = `<path d="M0 3.800H100" stroke="#8a6030" stroke-width="1.800"/><path d="M0 12.400H100" stroke="#8a6030" stroke-width="1.800"/><path d="${g8(0, 20)}" fill="none" stroke="#9a6d38" stroke-width="1.700"/>`;
  const punaise = (x, y, k) => `<circle cx="${x + 1}" cy="${y + 1.600}" r="5.400" fill="#3a2408" fill-opacity=".35"/><circle cx="${x}" cy="${y}" r="5.200" fill="${k}" stroke="#10203c" stroke-width="1"/><circle cx="${x - 1.500}" cy="${y - 1.700}" r="1.500" fill="#fff" fill-opacity=".85"/>`;
  zetVar('--golfrand', url(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">${[0, 90, 180, 270].map(a => `<g transform="rotate(${a} 50 50)">${kant}</g>`).join('')}${[[0, 0], [83, 0], [0, 83], [83, 83]].map(([x, y]) => `<rect x="${x}" y="${y}" width="17" height="17" fill="#d3a56c"/>`).join('')}<rect x=".6" y=".6" width="98.800" height="98.800" fill="none" stroke="#7a5426" stroke-width="1.200"/>${punaise(9, 9, '#23845a')}${punaise(91, 9, '#ff9a55')}${punaise(9, 91, '#3f7fd6')}${punaise(91, 91, '#ffd84a')}</svg>`));
  document.querySelectorAll('svg[role]:not(.eindtoets svg)').forEach(e => { const d = document.createElement('div'); d.className = 'karton'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); if (e.tagName === 'svg') volg(e); });
})();
