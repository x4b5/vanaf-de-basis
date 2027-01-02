/* De tekeningen als terrazzo: gekleurd cement met stukjes marmer erin, glad geslepen, met een messing randje.
   Elk vierkant blijft precies op schaal. De kleuren houden hun betekenis. De tekencode zelf blijft gelijk. */
(function () {
  'use strict';
  const V = 2; let q = 173; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  // scherven: kleine hoekige stukjes steen die elkaar niet raken
  const scherf = (kl, n, r0, r1, maat) => tegel(maat, maat, (c, b, h) => { const al = []; for (let i = 0; i < n * 12 && al.length < n; i++) { const x = kans() * b, y = kans() * h, r = tussen(r0, r1); if (al.some(([u, v, s]) => { let dx = Math.abs(u - x), dy = Math.abs(v - y); dx = Math.min(dx, b - dx); dy = Math.min(dy, h - dy); return Math.hypot(dx, dy) < r + s + .8; })) continue; al.push([x, y, r]); const k = 4 + Math.floor(kans() * 3), f = kans() * 6, p = Array.from({ length: k }, (_, j) => [f + (j + tussen(-.25, .25)) / k * 6.283, r * tussen(.65, 1)]); c.fillStyle = kl[i % kl.length]; door(c, b, h, () => { c.beginPath(); p.forEach(([a, q]) => c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * .8)); c.closePath(); c.fill(); }); } });
  const steen = scherf(['rgb(255 255 255 / .62)', 'rgb(255 246 232 / .42)', 'rgb(17 49 43 / .2)', 'rgb(255 255 255 / .3)'], 100, 1.6, 6, 130), vloer = scherf(['#d9694a', '#3a4bff', '#34b3c9', '#fcc73a', '#2f7a5c', '#b9a08c', '#ffffff', '#e7b7a2'], 190, 1.3, 4.6, 150);
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="k-glans" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#11312b" stop-opacity=".14"/></linearGradient><pattern id="k-steen" width="130" height="130" patternUnits="userSpaceOnUse"><image href="${steen}" width="130" height="130"/></pattern><pattern id="k-steenk" width="130" height="130" patternUnits="userSpaceOnUse" patternTransform="scale(.5)"><image href="${steen}" width="130" height="130"/></pattern></defs></svg>`);
  // een laagje over een vorm heen: dezelfde vorm, zonder naam en zonder klikgedrag
  const kopie = (v, o) => { const z = v.cloneNode(false); [...z.attributes].forEach(({ name: a }) => { if (/^(id|stroke|stroke-width|tabindex|role|aria-.*|data-.*)$/.test(a)) z.removeAttribute(a); }); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'line') return 0; if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k.toLowerCase();
  // eerst alles meten, daarna pas tekenen: dat scheelt veel rekenwerk
  const vormen = svg => [...svg.querySelectorAll('path, rect, circle, ellipse')].filter(v => !v.closest('defs, clipPath') && !(+(v.getAttribute('opacity') || 1) < .6) && !v.getAttribute('stroke-dasharray')).map(v => ({ v, k: kleur(v.getAttribute('fill')), l: v.getAttribute('stroke-width') === '0' ? '' : kleur(v.getAttribute('stroke')), w: +v.getAttribute('stroke-width') || 1, op: v.getAttribute('transform') || '', m: maat(v) }));
  const schuif = (op, x, y) => `translate(${x} ${y})${op}`;
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return; const al = vormen(svg), veel = al.length > 200, stel = {};
    al.forEach(({ v, k, l, w, op, m }) => {
      if (!k || v.closest('.bordje') || m < 9 || /^#f{3,6}$/.test(k) || /^#ffe?[0-9a-f]?f?[0-9a-f]*$/.test(k) && k === '#fff3ea') return;
      if (v.getAttribute('fill-opacity') && +v.getAttribute('fill-opacity') < .6) return;
      // honderden gelijke hokjes krijgen samen één laag: dat tekent veel sneller
      if (veel && v.tagName === 'rect' && !op && !l && m < 30) { const g = n => +v.getAttribute(n), s = stel[k] = stel[k] || { d: '' }; s.d += `M${g('x')} ${g('y')}h${g('width')}v${g('height')}h${-g('width')}Z`; s.v = v; return; }
      const na = [kopie(v, { fill: `url(#k-steen${m < 30 ? 'k' : ''})` })];
      if (!veel) na.push(kopie(v, { fill: 'url(#k-glans)' })); if (l && !v.getAttribute('stroke-dasharray')) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); v.after(...na);
    });
    Object.values(stel).forEach(({ d, v }) => v.insertAdjacentHTML('afterend', `<path class="kunst" pointer-events="none" d="${d}" fill="url(#k-steenk)"/>`));
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, zetVar = (n, w) => document.documentElement.style.setProperty(n, w);
  /* de lijst: een band terrazzo met een messing strip aan beide kanten */
  zetVar('--vloer', `url("${vloer}")`);
  document.querySelectorAll('svg[role]:not(.eindtoets svg)').forEach(e => { const d = document.createElement('div'); d.className = 'terrazzo'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); if (e.tagName === 'svg') volg(e); });
})();
