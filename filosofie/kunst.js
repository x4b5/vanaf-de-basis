/* De tekeningen als papieren lampions: dun papier met vezels, over ribben van bamboe gespannen.
   Alleen een geel raampje geeft licht, want dat betekent hier dat iemand iets meemaakt. De tekencode zelf blijft gelijk. */
(function () {
  'use strict';
  const V = 2; let q = 167; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  // handgeschept papier: lange, dunne vezels die alle kanten op liggen
  const papier = tegel(150, 150, (c, b, h) => { for (let i = 0; i < 210; i++) { const x = kans() * b, y = kans() * h, a = kans() * 6.283, l = tussen(8, 30), q = tussen(-7, 7); door(c, b, h, () => { c.strokeStyle = i % 4 ? `rgb(255 255 255 / ${tussen(.1, .38)})` : `rgb(70 20 60 / ${tussen(.05, .15)})`; c.lineWidth = tussen(.4, 1.1); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l / 2 - q, y + Math.sin(a) * l / 2 + q, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }); } });
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="k-rond" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#341346" stop-opacity=".2"/><stop offset=".3" stop-color="#fff" stop-opacity=".16"/><stop offset=".55" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#341346" stop-opacity=".24"/></linearGradient><pattern id="k-papier" width="150" height="150" patternUnits="userSpaceOnUse"><image href="${papier}" width="150" height="150"/></pattern><pattern id="k-rib" width="40" height="11" patternUnits="userSpaceOnUse"><path d="M0 1.200H40" stroke="#341346" stroke-opacity=".17" stroke-width="1.100"/><path d="M0 2.600H40" stroke="#fff" stroke-opacity=".34" stroke-width="1.500"/></pattern></defs></svg>`);
  // een laagje over een vorm heen: dezelfde vorm, zonder naam en zonder klikgedrag
  const kopie = (v, o) => { const z = v.cloneNode(false); [...z.attributes].forEach(({ name: a }) => { if (/^(id|stroke|stroke-width|tabindex|role|aria-.*|data-.*)$/.test(a)) z.removeAttribute(a); }); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'line') return 0; if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k.toLowerCase();
  // eerst alles meten, daarna pas tekenen: dat scheelt veel rekenwerk
  const vormen = svg => [...svg.querySelectorAll('path, rect, circle, ellipse')].filter(v => !v.closest('defs, clipPath') && !(+(v.getAttribute('opacity') || 1) < .6) && !v.getAttribute('stroke-dasharray')).map(v => ({ v, k: kleur(v.getAttribute('fill')), l: v.getAttribute('stroke-width') === '0' ? '' : kleur(v.getAttribute('stroke')), w: +v.getAttribute('stroke-width') || 1, op: v.getAttribute('transform') || '', m: maat(v) }));
  const schuif = (op, x, y) => `translate(${x} ${y})${op}`;
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return; const al = vormen(svg), veel = al.length > 150;
    al.forEach(({ v, k, l, w, op, m }) => {
      if (!k || v.closest('.raam, .bordje') || m < 14 || (veel && m < 40)) return; const na = [], groot = m > 250 || (v.tagName === 'rect' && +v.getAttribute('width') > 330), wit = /^#f{3,6}$/.test(k);
      na.push(kopie(v, { fill: 'url(#k-papier)' })); if (k === '#ffe45c') { v.after(...na); return; } if (!groot && !wit && m > 22) na.push(kopie(v, { fill: 'url(#k-rib)' })); if (!groot && !wit) na.push(kopie(v, { fill: 'url(#k-rond)' }));
      if (l) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, zetVar = (n, w) => document.documentElement.style.setProperty(n, w);
  /* de lijst: gelakt hout met in elke hoek een lampion */
  const bol = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 -13V13" stroke="#341346" stroke-width="2"/><ellipse rx="11" ry="9.500" fill="#f05a28" stroke="#341346" stroke-width="1.300"/><ellipse rx="6" ry="9.500" fill="#ffb066" fill-opacity=".55"/><path d="M-9.400 -5H9.400M-10.900 -1.500H10.900M-10.900 2H10.900M-9.300 5.300H9.300" stroke="#8f2408" stroke-opacity=".55" stroke-width=".9"/><path d="M-5 -10H5M-5 10H5" stroke="#341346" stroke-width="2.600" stroke-linecap="round"/></g>`;
  zetVar('--lampion', url(`<svg xmlns="http://www.w3.org/2000/svg" width="110" height="110"><rect x="14" y="14" width="82" height="82" fill="none" stroke="#341346" stroke-width="9"/><rect x="11.500" y="11.500" width="87" height="87" fill="none" stroke="#a77bc0" stroke-width="1.200"/><rect x="17.500" y="17.500" width="75" height="75" fill="none" stroke="#ffc46b" stroke-width="1.300"/>${bol(14, 14)}${bol(96, 14)}${bol(14, 96)}${bol(96, 96)}</svg>`));
  addEventListener('DOMContentLoaded', () => document.querySelectorAll('.rij svg, .beklaagden svg').forEach(e => volg(e)));
  document.querySelectorAll('svg[role]:not(.eindtoets svg)').forEach(e => { const d = document.createElement('div'); d.className = 'lampionlijst'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); if (e.tagName === 'svg') volg(e); });
})();
