/* De tekeningen als tape-art: gekleurd plakband van crêpepapier op een wit vel, met kreukels en een dun schaduwrandje.
   De hele pagina draait om stroken geluidsband, dus alles is hier een strook band. De tekencode zelf blijft gelijk. */
(function () {
  'use strict';
  const V = 2; let q = 149; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  // crêpe: fijne kreukels dwars op de band
  const crepe = tegel(150, 60, (c, b, h) => { for (let i = 0; i < 620; i++) { const x = kans() * b, y = kans() * h, l = tussen(3, 13), wit = kans() > .4; c.strokeStyle = wit ? `rgb(255 255 255 / ${tussen(.1, .4)})` : `rgb(28 31 59 / ${tussen(.03, .1)})`; c.lineWidth = tussen(.4, 1.1); const u = tussen(-1.4, 1.4); door(c, b, h, () => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + u, y + l / 2, x + tussen(-.5, .5), y + l); c.stroke(); }); } for (let i = 0; i < 5; i++) { const x = kans() * b, d = tussen(5, 14); const g = c.createLinearGradient(x, 0, x + d, 0); g.addColorStop(0, 'rgb(255 255 255 / 0)'); g.addColorStop(.5, 'rgb(255 255 255 / .24)'); g.addColorStop(1, 'rgb(255 255 255 / 0)'); c.fillStyle = g; c.fillRect(x, 0, d, h); } });
  const vel = tegel(160, 160, (c, b, h) => { for (let i = 0; i < 3600; i++) { c.fillStyle = kans() > .5 ? `rgb(255 255 255 / ${tussen(.3, .9)})` : `rgb(40 60 90 / ${tussen(.015, .06)})`; c.fillRect(kans() * b, kans() * h, tussen(.5, 1.8), tussen(.4, 1)); } });
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="k-crepe" width="150" height="60" patternUnits="userSpaceOnUse"><image href="${crepe}" width="150" height="60"/></pattern><pattern id="k-crepek" width="150" height="60" patternUnits="userSpaceOnUse" patternTransform="scale(.55)"><image href="${crepe}" width="150" height="60"/></pattern></defs></svg>`);
  // een laagje over een vorm heen: dezelfde vorm, zonder naam en zonder klikgedrag
  const kopie = (v, o) => { const z = v.cloneNode(false); [...z.attributes].forEach(({ name: a }) => { if (/^(id|stroke|stroke-width|tabindex|role|aria-.*|data-.*)$/.test(a)) z.removeAttribute(a); }); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'line') return 0; if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k.toLowerCase();
  // eerst alles meten, daarna pas tekenen: dat scheelt veel rekenwerk
  const vormen = svg => [...svg.querySelectorAll('path, rect, circle, ellipse')].filter(v => !v.closest('defs, clipPath') && !(+(v.getAttribute('opacity') || 1) < .6) && !v.getAttribute('stroke-dasharray')).map(v => ({ v, k: kleur(v.getAttribute('fill')), l: kleur(v.getAttribute('stroke')), w: +v.getAttribute('stroke-width') || 1, op: v.getAttribute('transform') || '', m: maat(v) }));
  const schuif = (op, x, y) => `translate(${x} ${y})${op}`;
  const bleek = k => k === '#1c1f3b' || /^#fff$/.test(k) || (k.length === 7 && Math.min(...[1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16))) > 208);
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return; const al = vormen(svg), veel = al.length > 170;
    al.forEach(({ v, k, l, w, op, m }) => {
      if (v.closest('.bordje')) return; if (!k) { if (l && w >= 5 && l !== '#1c1f3b') v.after(kopie(v, { fill: 'none', stroke: 'url(#k-crepek)', 'stroke-width': w })); return; }
      if (m < 5 || bleek(k)) return; const na = [];
      if (!veel && !l && m < 190) v.before(kopie(v, { fill: '#1c1f3b', 'fill-opacity': .2, transform: schuif(op, .9, 1.5) }));
      na.push(kopie(v, { fill: `url(#k-crepe${m < 20 ? 'k' : ''})` })); if (l) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, zetVar = (n, w) => document.documentElement.style.setProperty(n, w);
  /* het vel zit met vier stukken gescheurd plakband vast */
  const tand = (x, y0, y1, r) => { let d = ''; const n = 5; for (let i = 0; i <= n; i++) d += `L${(x + (i % 2 ? r : 0)).toFixed(1)} ${(y0 + (y1 - y0) * i / n).toFixed(1)}`; return d; };
  const stuk = (k, a, x, y) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-21 -7${tand(21, -7, 7, 2.6)}${tand(-21, 7, -7, -2.6)}Z" fill="#1c1f3b" fill-opacity=".2" transform="translate(.8 1.600)"/><path d="M-21 -7${tand(21, -7, 7, 2.6)}${tand(-21, 7, -7, -2.6)}Z" fill="${k}" fill-opacity=".92"/><path d="M-14 -7V7M-9 -7L-8 7M-2 -7V7M5 -7L6 7M12 -7V7M16 -7L15 7" stroke="#fff" stroke-opacity=".4" stroke-width="1.200"/></g>`;
  zetVar('--tape', url(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140">${stuk('#ff7a3d', -45, 17, 17)}${stuk('#4b95ff', 45, 123, 17)}${stuk('#ffc21a', 45, 17, 123)}${stuk('#a36bff', -45, 123, 123)}</svg>`)); zetVar('--vel', `url("${vel}")`);
  document.querySelectorAll('svg[role]:not(.eindtoets svg)').forEach(e => { const d = document.createElement('div'); d.className = 'plakvel'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); if (e.tagName !== 'CANVAS') volg(e); });
})();
