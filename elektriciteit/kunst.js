/* De tekeningen als gedreven koper: plaatjes metaal die met een hamer in vorm zijn geslagen, beschilderd met lak.
   Koper is hier overal echt koper. De andere kleuren houden hun betekenis. De tekencode zelf blijft gelijk. */
(function () {
  'use strict';
  const V = 2; let q = 157; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  // hamerslag: ronde deukjes die elkaar raken, elk met een lichte en een donkere kant
  const slag = tegel(130, 130, (c, b, h) => { const al = []; for (let i = 0; i < 900; i++) { const x = kans() * b, y = kans() * h, r = tussen(4, 7.5); if (al.every(([u, v, s]) => { let dx = Math.abs(u - x), dy = Math.abs(v - y); dx = Math.min(dx, b - dx); dy = Math.min(dy, h - dy); return Math.hypot(dx, dy) > (r + s) * .78; })) al.push([x, y, r]); } al.forEach(([x, y, r]) => door(c, b, h, () => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.1); g.addColorStop(0, 'rgb(60 20 0 / .2)'); g.addColorStop(.55, 'rgb(60 20 0 / .04)'); g.addColorStop(.85, 'rgb(255 236 214 / .4)'); g.addColorStop(1, 'rgb(255 236 214 / 0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 1.1, 0, 7); c.fill(); })); });
  const lak = tegel(120, 120, (c, b, h) => { for (let i = 0; i < 460; i++) { const x = kans() * b, y = kans() * h, l = tussen(6, 24), a = tussen(-.25, .25); door(c, b, h, () => { c.strokeStyle = i % 2 ? `rgb(255 255 255 / ${tussen(.05, .2)})` : `rgb(20 35 63 / ${tussen(.02, .07)})`; c.lineWidth = tussen(.5, 1.6); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }); } });
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="k-bol" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".35" stop-color="#fff" stop-opacity=".06"/><stop offset=".65" stop-color="#14233f" stop-opacity="0"/><stop offset="1" stop-color="#14233f" stop-opacity=".22"/></linearGradient><pattern id="k-slag" width="130" height="130" patternUnits="userSpaceOnUse"><image href="${slag}" width="130" height="130"/></pattern><pattern id="k-slagk" width="130" height="130" patternUnits="userSpaceOnUse" patternTransform="scale(.55)"><image href="${slag}" width="130" height="130"/></pattern><pattern id="k-lak" width="120" height="120" patternUnits="userSpaceOnUse"><image href="${lak}" width="120" height="120"/></pattern></defs></svg>`);
  // een laagje over een vorm heen: dezelfde vorm, zonder naam en zonder klikgedrag
  const kopie = (v, o) => { const z = v.cloneNode(false); [...z.attributes].forEach(({ name: a }) => { if (/^(id|stroke|stroke-width|tabindex|role|aria-.*|data-.*)$/.test(a)) z.removeAttribute(a); }); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'line') return 0; if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k.toLowerCase();
  // eerst alles meten, daarna pas tekenen: dat scheelt veel rekenwerk
  const vormen = svg => [...svg.querySelectorAll('path, rect, circle, ellipse')].filter(v => !v.closest('defs, clipPath') && !(+(v.getAttribute('opacity') || 1) < .6) && !v.getAttribute('stroke-dasharray')).map(v => ({ v, k: kleur(v.getAttribute('fill')), l: kleur(v.getAttribute('stroke')), w: +v.getAttribute('stroke-width') || 1, op: v.getAttribute('transform') || '', m: maat(v) }));
  const schuif = (op, x, y) => `translate(${x} ${y})${op}`;
  const KOPER = ['#c4703d', '#8a5a38', '#b5622f', '#a85c2c'], VLOT = ['p-bord', 'p-kompas'];
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return; const al = vormen(svg), licht = VLOT.includes(svg.id) || al.length > 160;
    al.forEach(({ v, k, l, w, op, m }) => {
      if (v.closest('.bordje')) return;
      if (!k) { if (l && w >= 4 && !licht) v.after(kopie(v, { fill: 'none', stroke: '#fff', 'stroke-opacity': KOPER.includes(l) ? .5 : .32, 'stroke-width': w * .26, transform: schuif(op, -w * .1, -w * .18) })); return; }
      if (m < 8 || /^#f{3,6}$/.test(k)) return; const na = [], groot = m > 170, koper = KOPER.includes(k);
      if (koper) na.push(kopie(v, { fill: `url(#k-slag${m < 60 ? 'k' : ''})` })); else if (!licht && m > 16 && !groot) na.push(kopie(v, { fill: 'url(#k-lak)' })); if (!groot) na.push(kopie(v, { fill: 'url(#k-bol)' }));
      if (l && na.length) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, zetVar = (n, w) => document.documentElement.style.setProperty(n, w);
  /* de koperen lijst: gehamerd, met een geslagen parelrand en klinknagels */
  zetVar('--slag', `url("${slag}")`);
  const parel = Array.from({ length: 14 }, (_, i) => 19 + i * 6).flatMap(x => [[x, 15.5], [x, 100.5], [15.5, x], [100.5, x]]);
  zetVar('--parels', url(`<svg xmlns="http://www.w3.org/2000/svg" width="116" height="116"><rect x="1" y="1" width="114" height="114" rx="4" fill="none" stroke="#ffd9b8" stroke-width="1.600"/><rect x="2.400" y="2.400" width="111.200" height="111.200" rx="3" fill="none" stroke="#6b3110" stroke-opacity=".5" stroke-width="1"/><rect x="18.500" y="18.500" width="79" height="79" fill="none" stroke="#5a2608" stroke-width="1.200"/>${parel.map(([x, y]) => `<circle cx="${x + .4}" cy="${y + .6}" r="2.200" fill="#5a2608" fill-opacity=".55"/><circle cx="${x}" cy="${y}" r="1.900" fill="#e39a66"/><circle cx="${x - .6}" cy="${y - .7}" r=".7" fill="#fff0e0"/>`).join('')}${[[8, 8], [108, 8], [8, 108], [108, 108]].map(([x, y]) => `<circle cx="${x + .7}" cy="${y + 1}" r="4.200" fill="#5a2608" fill-opacity=".5"/><circle cx="${x}" cy="${y}" r="3.700" fill="#d98a55" stroke="#6b3110" stroke-width=".8"/><circle cx="${x - 1.100}" cy="${y - 1.200}" r="1.200" fill="#fff0e0"/>`).join('')}</svg>`));
  document.querySelectorAll('svg[role]:not(.eindtoets svg), canvas[role]').forEach(e => { const d = document.createElement('div'); d.className = 'koperlijst'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); if (e.tagName !== 'CANVAS') volg(e); });
})();
