/* De tekeningen als muurschildering: spuitbus en kwast op een bakstenen muur die eerst wit is gekalkt.
   De kleuren houden hun betekenis. De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt bewerk() er één keer langs. */
(function () {
  'use strict';
  const V = 2; let q = 127; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  // brede kwaststreken, alle kanten op
  const kwast = tegel(180, 180, (c, b, h) => { c.lineCap = 'round'; for (let i = 0; i < 190; i++) { const x = kans() * b, y = kans() * h, a = tussen(-.5, .3), l = tussen(18, 52), wit = kans() > .4, kl = wit ? '255 255 255' : '28 26 43', z = wit ? tussen(.06, .17) : tussen(.02, .055); for (let j = 0; j < 7; j++) { const o = (j - 3) * 1.3, u = tussen(-1, 1); c.strokeStyle = `rgb(${kl} / ${z * tussen(.5, 1.3)})`; c.lineWidth = tussen(.6, 1.5); door(c, b, h, () => { c.beginPath(); c.moveTo(x - Math.sin(a) * o, y + Math.cos(a) * o); c.quadraticCurveTo(x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2 + o + u, x + Math.cos(a) * l, y + Math.sin(a) * l + o); c.stroke(); }); } } });
  // witte kalk met korreltjes en wat plekken waar de steen doorschemert
  const kalk = tegel(200, 200, (c, b, h) => { for (let i = 0; i < 4200; i++) { c.fillStyle = kans() > .5 ? `rgb(255 255 255 / ${tussen(.3, .9)})` : `rgb(110 90 80 / ${tussen(.03, .12)})`; c.fillRect(kans() * b, kans() * h, tussen(.6, 1.8), tussen(.5, 1.1)); } for (let i = 0; i < 14; i++) { const x = kans() * b, y = kans() * h; c.fillStyle = 'rgb(190 96 66 / .2)'; for (let j = 0; j < 7; j++) c.fillRect((x + tussen(-6, 6) + b) % b, (y + tussen(-2, 2) + h) % h, tussen(.8, 2.6), tussen(.6, 1.4)); } });
  const muur = tegel(96, 48, (c, b, h) => { c.fillStyle = '#e4d8cb'; c.fillRect(0, 0, b, h); ['#c4593c', '#d06a48', '#b84f36', '#cc6244', '#d67854', '#bd5a40', '#c96546', '#b5503a'].forEach((k, i) => { const r = i >> 1, x = (i % 2) * 48 + (r % 2 ? 24 : 0), y = r * 12; for (const d of [-b, 0, b]) { c.fillStyle = k; c.beginPath(); c.roundRect(x + d + 1, y + 1, 46, 10, 1.4); c.fill(); c.fillStyle = 'rgb(255 255 255 / .2)'; c.fillRect(x + d + 2, y + 1.4, 44, 1.1); c.fillStyle = 'rgb(60 10 0 / .2)'; c.fillRect(x + d + 2, y + 9.4, 44, 1.2); } }); for (let i = 0; i < 700; i++) { c.fillStyle = kans() > .5 ? 'rgb(255 255 255 / .16)' : 'rgb(60 10 0 / .16)'; c.fillRect(kans() * b, kans() * h, tussen(.5, 1.5), .8); } });
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="k-kwast" width="180" height="180" patternUnits="userSpaceOnUse"><image href="${kwast}" width="180" height="180"/></pattern><pattern id="k-kalk" width="200" height="200" patternUnits="userSpaceOnUse"><image href="${kalk}" width="200" height="200"/></pattern></defs></svg>`);
  // een laagje over een vorm heen: dezelfde vorm, zonder naam en zonder klikgedrag
  const kopie = (v, o) => { const z = v.cloneNode(false); [...z.attributes].forEach(({ name: a }) => { if (/^(id|stroke|stroke-width|tabindex|role|aria-.*|data-.*)$/.test(a)) z.removeAttribute(a); }); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'line') return 0; if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k.toLowerCase();
  // eerst alles meten, daarna pas tekenen: dat scheelt veel rekenwerk
  const vormen = svg => [...svg.querySelectorAll('path, rect, circle, ellipse')].filter(v => !v.closest('defs, clipPath') && !(+(v.getAttribute('opacity') || 1) < .6) && !v.getAttribute('stroke-dasharray')).map(v => ({ v, k: kleur(v.getAttribute('fill')), l: kleur(v.getAttribute('stroke')), w: +v.getAttribute('stroke-width') || 1, op: v.getAttribute('transform') || '', m: maat(v) }));
  const schuif = (op, x, y) => `translate(${x} ${y})${op}`;
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return;
    vormen(svg).forEach(({ v, k, l, w, op, m }, i) => {
      if (i === 0) { v.after(kopie(v, { fill: 'url(#k-kalk)' })); return; } if (!k || m < 7) return; const wit = /^#f{3,6}$/.test(k), na = [];
      // de nevel van de spuitbus, net buiten de rand
      if (!wit && m > 12 && m < 170) for (const [d, o] of [[11, .1], [6, .16]]) v.before(kopie(v, { fill: 'none', stroke: k, 'stroke-opacity': o, 'stroke-width': w + d, 'stroke-linejoin': 'round' }));
      if (!wit) na.push(kopie(v, { fill: 'url(#k-kwast)' })); else if (m > 40) na.push(kopie(v, { fill: 'url(#k-kalk)' }));
      if (l && (na.length || m > 12)) { na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); if (m > 12 && w >= 1.8) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-opacity': .4, 'stroke-width': .8, transform: schuif(op, 1.3, 1.1) })); }
      v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  /* de bakstenen muur, met onderaan verf die naar beneden is gelopen */
  const drup = [[7, 9, '#ffcf3f'], [16, 5, '#ffcf3f'], [27, 12, '#ffcf3f'], [46, 12, '#d23f2c'], [55, 7, '#d23f2c'], [65, 5, '#d23f2c'], [90, 6, '#2f6fb5'], [100, 13, '#2f6fb5'], [112, 8, '#2f6fb5'], [137, 6, '#2f8f55'], [147, 11, '#2f8f55'], [159, 7, '#2f8f55']];
  document.documentElement.style.setProperty('--muur', `url("${muur}")`);
  document.documentElement.style.setProperty('--druppels', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="180" height="16">${[[0, 36, '#ffcf3f'], [38, 34, '#d23f2c'], [82, 38, '#2f6fb5'], [130, 36, '#2f8f55']].map(([x, b, k]) => `<rect x="${x}" width="${b}" height="3.500" rx="1.500" fill="${k}"/>`).join('')}${drup.map(([x, h, k]) => `<path d="M${x - 3.500} 2Q${x - 1.600} 4 ${x - 1.600} ${h - 1}A2 2.400 0 1 0 ${x + 1.600} ${h - 1}Q${x + 1.600} 4 ${x + 3.500} 2Z" fill="${k}"/><path d="M${x - .5} ${h - 1}v2" stroke="#fff" stroke-opacity=".7" stroke-width=".8"/>`).join('')}</svg>`)}")`);
  document.querySelectorAll('svg[role]:not(.eindtoets svg)').forEach(e => { const d = document.createElement('div'); d.className = 'muur'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); if (e.tagName !== 'CANVAS') volg(e); });
})();
