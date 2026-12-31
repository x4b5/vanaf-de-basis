/* De tekeningen als rotsschildering: aardkleuren die met de hand op een ruwe, roze rotswand zijn gewreven. Verf pakt niet overal, dus de steen schemert erdoorheen.
   De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt bewerk() er één keer langs. */
(function () {
  'use strict';
  const V = 2; let q = 57; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  const wolk = (c, b, h, n, kl, sterk, r0) => { for (let i = 0; i < n; i++) { const x = kans() * b, y = kans() * h, r = r0 * tussen(.4, 1.4); door(c, b, h, () => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgb(${kl} / ${sterk})`); g.addColorStop(1, `rgb(${kl} / 0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }); } };
  const korrel = (c, b, h, n, kl, sterk, m) => { for (let i = 0; i < n; i++) { c.fillStyle = `rgb(${kl} / ${sterk * tussen(.3, 1.2)})`; const w = tussen(.5, m); c.fillRect(kans() * b, kans() * h, w, w * tussen(.6, 1.2)); } };
  const barst = (c, b, h, n) => { for (let i = 0; i < n; i++) { let x = kans() * b, y = kans() * h, a = kans() * 7; const p = [[x, y]]; for (let j = 0; j < 16; j++) { a += tussen(-.7, .7); x += Math.cos(a) * 9; y += Math.sin(a) * 9; p.push([x, y]); } door(c, b, h, () => { for (const [d, k] of [[1.1, 'rgb(255 255 255 / .55)'], [0, 'rgb(120 60 60 / .19)']]) { c.strokeStyle = k; c.lineWidth = .9; c.beginPath(); p.forEach(m => c.lineTo(m[0] + d, m[1] + d)); c.stroke(); } }); } };
  const S = { rots: tegel(340, 340, (c, b, h) => { wolk(c, b, h, 16, '190 110 100', .13, 70); wolk(c, b, h, 16, '255 255 255', .4, 60); wolk(c, b, h, 9, '214 160 110', .14, 55); korrel(c, b, h, 9000, '120 60 60', .13, 1.3); korrel(c, b, h, 5000, '255 255 255', .5, 1.5); barst(c, b, h, 5); }), verf: tegel(170, 170, (c, b, h) => { wolk(c, b, h, 16, '255 240 232', .16, 26); wolk(c, b, h, 12, '70 20 20', .07, 24); korrel(c, b, h, 6500, '250 232 230', .5, 1.5); korrel(c, b, h, 2600, '60 20 25', .16, 1.3); }), wit: tegel(170, 170, (c, b, h) => { wolk(c, b, h, 9, '236 190 188', .3, 24); korrel(c, b, h, 5200, '222 170 170', .32, 1.3); }) }, N = { rots: 340, verf: 170, wit: 170 };
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.keys(S).map(k => `<pattern id="k-${k}" width="${N[k]}" height="${N[k]}" patternUnits="userSpaceOnUse"><image href="${S[k]}" width="${N[k]}" height="${N[k]}"/></pattern>`).join('')}</defs></svg>`);
  const kopie = (v, o) => { const z = v.cloneNode(false); ['id', 'stroke', 'stroke-width', 'tabindex', 'role'].forEach(a => z.removeAttribute(a)); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k;
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return;
    const alle = [...svg.querySelectorAll('path, rect, circle, ellipse, line')], veel = alle.length > 150; // honderden ruitjes: alleen de rotswand zelf krijgt steen, anders hapert de schuif
    alle.forEach((v, i) => {
      if (v.closest('[data-cijfer], .bordje') || v.getAttribute('opacity') || v.getAttribute('stroke-dasharray')) return;
      const k = kleur(v.getAttribute('fill')), l = kleur(v.getAttribute('stroke')), w = +v.getAttribute('stroke-width') || 1;
      if (i === 0) { v.after(kopie(v, { fill: `url(#k-${k === '#1f2344' ? 'verf' : 'rots'})`, 'fill-opacity': k === '#1f2344' ? .35 : 1, stroke: 'none' })); return; } if (veel) return; const na = [], m = v.tagName === 'line' ? 0 : maat(v);
      if (k && m > 9) { na.push(kopie(v, { fill: /^#(1f2344|7c4a3a|6f6989)$/i.test(k) ? 'url(#k-verf)' : /^#f{3,6}$/i.test(k) ? 'url(#k-wit)' : m > 190 ? 'url(#k-rots)' : 'url(#k-verf)', 'fill-opacity': /^#(1f2344|7c4a3a|6f6989)$/i.test(k) ? .5 : 1, stroke: 'none' })); if (!l && m < 190) v.before(kopie(v, { fill: 'none', stroke: k, 'stroke-opacity': .2, 'stroke-width': 6, 'stroke-linejoin': 'round' })); }
      if (l && w >= 1.5) { if (m > 9 || !k) v.before(kopie(v, { fill: 'none', stroke: l, 'stroke-opacity': .15, 'stroke-width': w + 4.5 })); if (na.length) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); if (m > 9 || !k) na.push(kopie(v, { fill: 'none', stroke: 'url(#k-verf)', 'stroke-width': w })); }
      v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  document.documentElement.style.setProperty('--rots', `url("${S.rots}")`);
  document.querySelectorAll('.plaat > svg').forEach(e => { const d = document.createElement('div'); d.className = 'rots'; e.before(d); d.append(e); if (e.tagName === 'svg') volg(e); });
})();
