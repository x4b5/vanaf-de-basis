/* De tekeningen als stafkaart op linnen: inkt op geweven stof, met een genaaide zoom en koperen ogen in de hoeken.
   Bewust sober. De kleuren houden hun betekenis. De tekencode zelf blijft gelijk. */
(function () {
  'use strict';
  const V = 2; let q = 179; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  // het weefsel: draden over en onder elkaar, elke draad net iets anders van dikte
  const weef = (a, d) => tegel(96, 96, (c, b, h) => { const s = 3, n = b / s, X = Array.from({ length: n }, () => tussen(.5, 1)), Y = Array.from({ length: n }, () => tussen(.5, 1)); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const op = (i + j) % 2; c.fillStyle = `rgb(255 255 255 / ${(a * (op ? X[i] : Y[j])).toFixed(3)})`; op ? c.fillRect(i * s + .5, j * s, s - 1.1, s) : c.fillRect(i * s, j * s + .5, s, s - 1.1); c.fillStyle = `rgb(31 43 51 / ${(d * (op ? X[i] : Y[j])).toFixed(3)})`; op ? c.fillRect(i * s + s - .7, j * s, .7, s) : c.fillRect(i * s, j * s + s - .7, s, .7); } });
  const inkt = weef(.2, .17), doek = weef(.5, .13);
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="k-weef" width="96" height="96" patternUnits="userSpaceOnUse"><image href="${inkt}" width="96" height="96"/></pattern></defs></svg>`);
  // een laagje over een vorm heen: dezelfde vorm, zonder naam en zonder klikgedrag
  const kopie = (v, o) => { const z = v.cloneNode(false); [...z.attributes].forEach(({ name: a }) => { if (/^(id|stroke|stroke-width|tabindex|role|aria-.*|data-.*)$/.test(a)) z.removeAttribute(a); }); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'line') return 0; if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k.toLowerCase();
  // eerst alles meten, daarna pas tekenen: dat scheelt veel rekenwerk
  const vormen = svg => [...svg.querySelectorAll('path, rect, circle, ellipse')].filter(v => !v.closest('defs, clipPath') && !(+(v.getAttribute('opacity') || 1) < .6) && !v.getAttribute('stroke-dasharray')).map(v => ({ v, k: kleur(v.getAttribute('fill')), l: v.getAttribute('stroke-width') === '0' ? '' : kleur(v.getAttribute('stroke')), w: +v.getAttribute('stroke-width') || 1, op: v.getAttribute('transform') || '', m: maat(v) }));
  const schuif = (op, x, y) => `translate(${x} ${y})${op}`;
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return; const al = vormen(svg); if (al.length > 420) return;
    al.forEach(({ v, k, l, w, op, m }) => {
      if (!k) { if (l && w >= 5) v.after(kopie(v, { fill: 'none', stroke: 'url(#k-weef)', 'stroke-width': w })); return; }
      if (v.closest('.bordje') || m < 9 || /^#f{3,6}$/.test(k)) return; const na = [kopie(v, { fill: 'url(#k-weef)' })];
      // inkt trekt naar de rand van een vlek: daar is de kleur iets dieper
      if (!l && m < 200) na.push(kopie(v, { fill: 'none', stroke: k, 'stroke-opacity': .5, 'stroke-width': 1.6 }), kopie(v, { fill: 'none', stroke: '#1f2b33', 'stroke-opacity': .2, 'stroke-width': 1 })); if (l) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, zetVar = (n, w) => document.documentElement.style.setProperty(n, w);
  /* de rand: een omgeslagen zoom met stiksels en koperen ogen */
  zetVar('--linnen', `url("${doek}")`);
  const oog = (x, y) => `<circle cx="${x + .7}" cy="${y + 1}" r="6" fill="#1f2b33" fill-opacity=".3"/><circle cx="${x}" cy="${y}" r="5.600" fill="#c9973f" stroke="#6b4a12" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="2.500" fill="#3a2d18"/><path d="M${x - 3.9} ${y - .8}A4 4 0 0 1 ${x - .6} ${y - 3.9}" fill="none" stroke="#fff0c4" stroke-width="1.100"/>`;
  zetVar('--zoom', url(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect x="17.500" y="17.500" width="65" height="65" fill="none" stroke="#6f6234" stroke-opacity=".55" stroke-width="1"/><rect x="13.500" y="13.500" width="73" height="73" fill="none" stroke="#a12a20" stroke-opacity=".85" stroke-width="1.400" stroke-dasharray="5 3.111"/>${oog(9, 9)}${oog(91, 9)}${oog(9, 91)}${oog(91, 91)}</svg>`));
  document.querySelectorAll('svg[role]:not(.eindtoets svg), canvas[role]').forEach(e => { const d = document.createElement('div'); d.className = 'linnen'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); if (e.tagName !== 'CANVAS') volg(e); });
})();
