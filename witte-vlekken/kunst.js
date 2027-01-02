/* De tekeningen als gestempeld leer: geverfd leer met een fijne nerf, de vormen erin gedrukt, met een gestikte rand.
   Wit blijft glad en leeg, want wit betekent hier onbekend. De tekencode zelf blijft gelijk. */
(function () {
  'use strict';
  const V = 2; let q = 191; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  // nerf: kleine bobbeltjes dicht tegen elkaar, met donkere plooitjes ertussen
  const nerf = tegel(110, 110, (c, b, h) => { const al = []; for (let i = 0; i < 9000 && al.length < 900; i++) { const x = kans() * b, y = kans() * h, r = tussen(1.3, 2.7); if (al.every(([u, v, s]) => { let dx = Math.abs(u - x), dy = Math.abs(v - y); dx = Math.min(dx, b - dx); dy = Math.min(dy, h - dy); return Math.hypot(dx, dy) > (r + s) * .82; })) al.push([x, y, r]); } al.forEach(([x, y, r]) => door(c, b, h, () => { c.beginPath(); c.ellipse(x, y, r, r * .8, x, 0, 7); c.strokeStyle = 'rgb(28 42 79 / .13)'; c.lineWidth = .7; c.stroke(); c.beginPath(); c.arc(x - r * .25, y - r * .3, r * .42, 0, 7); c.fillStyle = `rgb(255 255 255 / ${tussen(.14, .34)})`; c.fill(); })); });
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="k-nerf" width="110" height="110" patternUnits="userSpaceOnUse"><image href="${nerf}" width="110" height="110"/></pattern></defs></svg>`);
  // een laagje over een vorm heen: dezelfde vorm, zonder naam en zonder klikgedrag
  const kopie = (v, o) => { const z = v.cloneNode(false); [...z.attributes].forEach(({ name: a }) => { if (/^(id|stroke|stroke-width|tabindex|role|aria-.*|data-.*)$/.test(a)) z.removeAttribute(a); }); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'line') return 0; if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k.toLowerCase();
  // eerst alles meten, daarna pas tekenen: dat scheelt veel rekenwerk
  const vormen = svg => [...svg.querySelectorAll('path, rect, circle, ellipse')].filter(v => !v.closest('defs, clipPath') && !(+(v.getAttribute('opacity') || 1) < .6) && !v.getAttribute('stroke-dasharray')).map(v => ({ v, k: kleur(v.getAttribute('fill')), l: v.getAttribute('stroke-width') === '0' ? '' : kleur(v.getAttribute('stroke')), w: +v.getAttribute('stroke-width') || 1, op: v.getAttribute('transform') || '', m: maat(v) }));
  const schuif = (op, x, y) => `translate(${x} ${y})${op}`;
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return; const al = vormen(svg), veel = al.length > 200;
    al.forEach(({ v, k, l, w, op, m }) => {
      if (!k || v.closest('.bordje') || m < 9 || /^#f{3,6}$/.test(k) || (veel && m < 16) || (v.getAttribute('d') || '').length > 2500) return; const na = [], donker = k === '#1c2a4f';
      if (donker && v.tagName === 'circle') return; na.push(kopie(v, { fill: 'url(#k-nerf)' }));
      // de moet: de stempel drukt de rand in, dus boven een donkere en onder een lichte lijn
      if (!veel && m > 14 && m < 240) na.push(kopie(v, { fill: 'none', stroke: '#1c2a4f', 'stroke-opacity': .26, 'stroke-width': (l ? w : 0) + 3 }), kopie(v, { fill: 'none', stroke: '#fff', 'stroke-opacity': .5, 'stroke-width': 1.1, transform: schuif(op, .9, 1.3) }));
      if (l || (na.length > 1)) na.push(kopie(v, { fill: 'none', stroke: l || k, 'stroke-width': l ? w : 1.2 })); v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, zetVar = (n, w) => document.documentElement.style.setProperty(n, w);
  /* de rand: bruin leer met een dubbel stiksel en een gestempelde bloem in elke hoek */
  zetVar('--nerf', `url("${nerf}")`);
  const bloem = (x, y) => `<g transform="translate(${x} ${y})"><circle r="8" fill="#8a4f2a"/>${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="0" cy="-4.300" rx="2" ry="3" transform="rotate(${a})" fill="#ffd9a8" stroke="#5a2c10" stroke-width=".7"/>`).join('')}<circle r="1.900" fill="#ffe066" stroke="#5a2c10" stroke-width=".7"/></g>`;
  zetVar('--stiksel', url(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect x="1" y="1" width="98" height="98" rx="7" fill="none" stroke="#5a2c10" stroke-width="1.600"/><rect x="4.500" y="4.500" width="91" height="91" rx="5" fill="none" stroke="#5a2c10" stroke-opacity=".4" stroke-width="2.400"/><rect x="4.500" y="4.500" width="91" height="91" rx="5" fill="none" stroke="#fff0d8" stroke-width="1.500" stroke-dasharray="4.500 3" stroke-linecap="round"/><rect x="16" y="16" width="68" height="68" fill="none" stroke="#fff0d8" stroke-width="1.300" stroke-dasharray="4.500 3.057" stroke-linecap="round"/><rect x="18.800" y="18.800" width="62.400" height="62.400" fill="none" stroke="#5a2c10" stroke-width="1.600"/>${bloem(10.300, 10.300)}${bloem(89.700, 10.300)}${bloem(10.300, 89.700)}${bloem(89.700, 89.700)}</svg>`));
  document.querySelectorAll('svg[role]:not(.eindtoets svg)').forEach(e => { const d = document.createElement('div'); d.className = 'leerrand'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); if (e.tagName === 'svg') volg(e); });
})();
