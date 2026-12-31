/* De tekeningen als quilling: strookjes papier, op hun kant gezet en opgerold tot krullen, zoals het slakkenhuis zelf ook een opgerolde strook is.
   De kleur van een vorm blijft de toonhoogte. De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt bewerk() er één keer langs. */
(function () {
  'use strict';
  const V = 2; let q = 37; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  // een tegel vol krullen van verschillende grootte: van elke strook zie je de lichte bovenkant en de schaduw ernaast
  const krul = (c, x, y, r, a, r2) => { for (const [dx, dy, k, w] of [[.9, 1.1, 'rgb(47 20 48 / .34)', 1.1], [0, 0, 'rgb(255 255 255 / .72)', 1]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); for (let t = 0; t <= 1.001; t += .02) { const h = a + r2 * t * r * 1.75, q = r * (1 - t * .93); c.lineTo(x + dx + Math.cos(h) * q, y + dy + Math.sin(h) * q); } c.stroke(); } };
  const krullen = tegel(84, 84, (c, b, h) => { c.lineCap = 'round'; const al = []; for (let i = 0; i < 1500; i++) { const x = kans() * b, y = kans() * h; let r = i < 60 ? 9 : i < 500 ? 6.5 : 4; for (const [u, v, s] of al) for (const p of [-b, 0, b]) for (const q of [-h, 0, h]) r = Math.min(r, Math.hypot(x - u - p, y - v - q) - s - .2); if (r > 2.2) al.push([x, y, r]); } al.forEach(([x, y, r]) => { const a = kans() * 7, z = kans() > .5 ? 1 : -1; door(c, b, h, () => krul(c, x, y, r, a, z)); }); });
  const papier = tegel(140, 140, (c, b, h) => { for (let i = 0; i < 5200; i++) { c.fillStyle = kans() > .5 ? `rgb(255 255 255 / ${tussen(.2, .7)})` : `rgb(80 60 70 / ${tussen(.015, .07)})`; c.fillRect(kans() * b, kans() * h, tussen(.5, 2.2), tussen(.4, .9)); } });
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="k-krul" width="84" height="84" patternUnits="userSpaceOnUse"><image href="${krullen}" width="84" height="84"/></pattern><pattern id="k-krulk" width="84" height="84" patternUnits="userSpaceOnUse" patternTransform="scale(.62)"><image href="${krullen}" width="84" height="84"/></pattern><pattern id="k-papier" width="140" height="140" patternUnits="userSpaceOnUse"><image href="${papier}" width="140" height="140"/></pattern></defs></svg>`);
  const kopie = (v, o) => { const z = v.cloneNode(false); ['id', 'stroke', 'stroke-width', 'tabindex', 'role'].forEach(a => z.removeAttribute(a)); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k;
  const licht = k => { const m = k.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i), v = m ? m.slice(1).map(h => parseInt(h, 16)) : /^#fff$/i.test(k) ? [255] : [0]; return Math.min(...v) > 190; };
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return;
    const alle = [...svg.querySelectorAll('path, rect, circle, ellipse')], veel = alle.length > 90, maten = veel ? [] : alle.map(maat); // het slakkenhuis bestaat uit veel partjes: die krijgen alleen een lichte papierrand
    alle.forEach((v, i) => {
      if (v.closest('[data-cijfer], .bordje') || v.getAttribute('opacity') || v.getAttribute('fill-opacity') || v.getAttribute('stroke-dasharray')) return;
      const f = v.getAttribute('fill') || '', k = kleur(f) || (f.startsWith('url') ? f : ''), l = kleur(v.getAttribute('stroke')), w = +v.getAttribute('stroke-width') || 1, op = v.getAttribute('transform') || '';
      if (!k) { if (l && w >= 2.5) { v.before(kopie(v, { stroke: '#2f1430', 'stroke-opacity': .2, 'stroke-width': w, transform: `${op}translate(1.2 1.8)` })); v.after(kopie(v, { stroke: '#fff', 'stroke-opacity': .5, 'stroke-width': Math.min(1.2, w * .3) })); } return; }
      if (veel && !l) { if (v.tagName === 'path') v.after(kopie(v, { fill: 'none', stroke: '#fff', 'stroke-opacity': .4, 'stroke-width': .7 })); return; }
      const m = veel ? maat(v) : maten[i]; if (m < 7) return; const na = [], bleek = licht(k);
      if (m < 230) v.before(kopie(v, { fill: '#2f1430', 'fill-opacity': bleek ? .1 : .2, transform: `${op}translate(1.5 2.2)` }));
      na.push(kopie(v, { fill: `url(#k-${bleek ? 'papier' : m < 20 ? 'krulk' : 'krul'})` }));
      if (l) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); if (!bleek) na.push(kopie(v, { fill: 'none', stroke: '#fff', 'stroke-opacity': .75, 'stroke-width': 1.1 }));
      v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  document.documentElement.style.setProperty('--papier-vezel', `url("${papier}")`);
  document.querySelectorAll('svg[role]:not(.eindtoets svg)').forEach(e => { const d = document.createElement('div'); d.className = 'kijkdoos'; e.before(d); d.append(e); if (e.tagName === 'svg') volg(e); });
})();
