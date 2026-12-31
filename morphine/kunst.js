/* De tekeningen als een instrument uit de jaren zestig: glitterlak op de bas en de trommels, messing voor de saxofoon, gevlamd hout, in een versterkerkast van tweed.
   Elke muzikant houdt zijn eigen kleur. De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt bewerk() er één keer langs. */
(function () {
  'use strict';
  const V = 2; let q = 131; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  const glitter = tegel(110, 110, (c, b, h) => { for (let i = 0; i < 2600; i++) { const m = tussen(.6, 1.9); c.fillStyle = kans() > .42 ? `rgb(255 255 255 / ${tussen(.08, .62)})` : `rgb(0 0 30 / ${tussen(.06, .28)})`; c.save(); c.translate(kans() * b, kans() * h); c.rotate(kans() * 7); c.fillRect(0, 0, m, m * .8); c.restore(); } });
  const hout = tegel(160, 60, (c, b, h) => { for (let y = -4; y < h + 4; y += 1.7) { const f = kans() * .6, o = kans() > .5; c.strokeStyle = o ? `rgb(255 224 170 / ${tussen(.08, .26)})` : `rgb(50 16 0 / ${tussen(.08, .26)})`; c.lineWidth = tussen(.5, 1.5); c.beginPath(); for (let x = 0; x <= b; x += 4) c.lineTo(x, y + 2.4 * Math.sin(x / b * 6.283 + f) + Math.sin(x / b * 12.566 + 2)); c.stroke(); } });
  const tweed = tegel(12, 12, (c, b, h) => { c.fillStyle = '#d9b472'; c.fillRect(0, 0, b, h); for (let i = -1; i < 4; i++) for (const d of [0]) { c.strokeStyle = '#a87a35'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(i * 6 + d, h); c.lineTo(i * 6 + 12 + d, 0); c.stroke(); c.strokeStyle = '#f2d9a4'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(i * 6 + 2.6, h); c.lineTo(i * 6 + 14.6, 0); c.stroke(); } for (let y = 0; y < h; y += 2) { c.fillStyle = 'rgb(90 55 10 / .12)'; c.fillRect(0, y, b, .8); } });
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="k-lak" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".28" stop-color="#fff" stop-opacity=".08"/><stop offset=".6" stop-color="#0a0d2a" stop-opacity="0"/><stop offset="1" stop-color="#0a0d2a" stop-opacity=".32"/></linearGradient><linearGradient id="k-messing" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#8a5200" stop-opacity=".4"/><stop offset=".22" stop-color="#fff6cf" stop-opacity=".85"/><stop offset=".42" stop-color="#fff6cf" stop-opacity="0"/><stop offset=".7" stop-color="#8a5200" stop-opacity=".3"/><stop offset=".86" stop-color="#fff6cf" stop-opacity=".55"/><stop offset="1" stop-color="#8a5200" stop-opacity=".4"/></linearGradient><pattern id="k-glitter" width="110" height="110" patternUnits="userSpaceOnUse"><image href="${glitter}" width="110" height="110"/></pattern><pattern id="k-hout" width="160" height="60" patternUnits="userSpaceOnUse"><image href="${hout}" width="160" height="60"/></pattern></defs></svg>`);
  // een laagje over een vorm heen: dezelfde vorm, zonder naam en zonder klikgedrag
  const kopie = (v, o) => { const z = v.cloneNode(false); [...z.attributes].forEach(({ name: a }) => { if (/^(id|stroke|stroke-width|tabindex|role|aria-.*|data-.*)$/.test(a)) z.removeAttribute(a); }); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'line') return 0; if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k.toLowerCase();
  // eerst alles meten, daarna pas tekenen: dat scheelt veel rekenwerk
  const vormen = svg => [...svg.querySelectorAll('path, rect, circle, ellipse')].filter(v => !v.closest('defs, clipPath') && !(+(v.getAttribute('opacity') || 1) < .6) && !v.getAttribute('stroke-dasharray')).map(v => ({ v, k: kleur(v.getAttribute('fill')), l: kleur(v.getAttribute('stroke')), w: +v.getAttribute('stroke-width') || 1, op: v.getAttribute('transform') || '', m: maat(v) }));
  const schuif = (op, x, y) => `translate(${x} ${y})${op}`;
  const LAK = ['#2f62d9', '#d63f4c', '#7d4bc0', '#7b8592'], HOUT = ['#c2894d', '#8a4a24', '#9b6630', '#7a4322'];
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return;
    vormen(svg).forEach(({ v, k, l, w, op, m }) => {
      if (!k) { if (l === '#e3a21a' && w > 6) v.after(kopie(v, { fill: 'none', stroke: '#fff6cf', 'stroke-opacity': .75, 'stroke-width': w * .28 })); return; }
      if (m < 9) return; const na = [], groot = m > 150 && v.tagName !== 'path';
      if (LAK.includes(k)) na.push(kopie(v, { fill: 'url(#k-glitter)' }), kopie(v, { fill: 'url(#k-lak)' })); else if (k === '#e3a21a') na.push(kopie(v, { fill: 'url(#k-messing)' })); else if (HOUT.includes(k)) na.push(kopie(v, { fill: 'url(#k-hout)' })); else if (!groot && k !== '#dfe4f1' && k !== '#ffe9ad' && !/^#f{3,6}$/.test(k)) na.push(kopie(v, { fill: 'url(#k-lak)', 'fill-opacity': .5 }));
      if (l) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  /* de versterkerkast: tweed, een goudgele bies en metalen hoeken */
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, hoek = a => `<g transform="rotate(${a} 40 40)"><path d="M0 8Q0 0 8 0H22L19 9Q10 9 9 19L0 22Z" fill="#dfe5ee" stroke="#5a627c" stroke-width=".9"/><path d="M2.500 9Q3 3 9 2.500H18" fill="none" stroke="#fff" stroke-width="1.400"/><circle cx="6.500" cy="6.500" r="1.700" fill="#7b8592" stroke="#3a4258" stroke-width=".5"/></g>`;
  document.documentElement.style.setProperty('--tweed', `url("${tweed}")`);
  document.documentElement.style.setProperty('--hoeken', url(`<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80">${[0, 90, 180, 270].map(hoek).join('')}</svg>`));
  document.querySelectorAll('svg[role]:not(.eindtoets svg), canvas[role]').forEach(e => { const d = document.createElement('div'); d.className = 'kast'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); if (e.tagName !== 'CANVAS') volg(e); });
})();
