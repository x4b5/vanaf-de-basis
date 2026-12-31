/* De tekeningen als luxe drukwerk: glimmend goudfolie en vormen die in dik karton zijn gedrukt.
   Alleen een beloning krijgt goudfolie. Zo zie je meteen waar de verleiding zit. De tekencode zelf blijft gelijk. */
(function () {
  'use strict';
  const V = 2; let q = 83; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  // folie: schuine banen licht en donker, met kreukels
  const folie = tegel(120, 120, (c, b, h) => { for (let s = 0; s < 2 * b; s += .5) { const u = s / b * 2 * Math.PI, z = .5 * Math.sin(u) + .32 * Math.sin(3 * u + 1) + .2 * Math.sin(7 * u + 2); c.strokeStyle = z > 0 ? `rgb(255 253 225 / ${z * .62})` : `rgb(170 95 0 / ${-z * .42})`; c.lineWidth = .8; c.beginPath(); c.moveTo(s, 0); c.lineTo(0, s); c.stroke(); } for (let i = 0; i < 46; i++) { const x = kans() * b, y = kans() * h, a = kans() * 7, l = tussen(4, 15), g = tussen(2, 6), wit = i % 2; door(c, b, h, () => { c.fillStyle = wit ? 'rgb(255 255 240 / .3)' : 'rgb(150 80 0 / .13)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.lineTo(x + Math.cos(a + .8) * g, y + Math.sin(a + .8) * g); c.fill(); }); } });
  // karton met een linnenpersing
  const linnen = tegel(60, 60, (c, b, h) => { for (let y = 0; y < h; y += 2) for (let x = 0; x < b; x += 2) { const w = (x + y) / 2 % 2; c.fillStyle = w ? `rgb(255 255 255 / ${tussen(.2, .42)})` : `rgb(40 20 110 / ${tussen(.03, .08)})`; c.fillRect(x, y, w ? 2 : 1.6, w ? 1 : 1.6); } });
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="k-bol" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#170f3d" stop-opacity=".22"/></linearGradient><pattern id="k-folie" width="120" height="120" patternUnits="userSpaceOnUse"><image href="${folie}" width="120" height="120"/></pattern><pattern id="k-linnen" width="60" height="60" patternUnits="userSpaceOnUse"><image href="${linnen}" width="60" height="60"/></pattern></defs></svg>`);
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
      if (i === 0) { v.after(kopie(v, { fill: 'url(#k-linnen)' })); return; }
      if (!k || m < 8) return; const na = [], goud = k === '#ffcf2e', tand = v.nextElementSibling && /^0 /.test(v.nextElementSibling.getAttribute('stroke-dasharray') || ''), wit = /^#f{3,6}$/.test(k);
      na.push(kopie(v, { fill: `url(#k-${goud ? 'folie' : 'linnen'})` })); if (!goud && !wit && m < 130) na.push(kopie(v, { fill: 'url(#k-bol)' }));
      // de moet: een lichte lijn linksboven en een donkere rechtsonder
      if (m > 13 && !tand) v.before(kopie(v, { fill: '#170f3d', 'fill-opacity': wit ? .1 : .24, transform: schuif(op, 1.2, 2) }), kopie(v, { fill: '#fff', transform: schuif(op, -.9, -1) }));
      if (tand && m > 28) { const d = Math.min(9, m * .14), r = [+v.getAttribute('x') + d, +v.getAttribute('y') + d, v.getAttribute('width') - 2 * d, v.getAttribute('height') - 2 * d]; for (const [q, s, o] of [[1, goud ? '#fff' : '#fff', .85], [0, goud ? '#9a5a00' : '#170f3d', .5]]) na.push(kopie(v, { x: r[0] + q, y: r[1] + q, width: r[2], height: r[3], rx: 1.5, fill: 'none', stroke: s, 'stroke-opacity': o, 'stroke-width': 1 })); }
      if (l) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); else if (goud && !tand && m > 13) na.push(kopie(v, { fill: 'none', stroke: '#a86a00', 'stroke-opacity': .75, 'stroke-width': 1 }));
      v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  /* de rand: dik paars karton met twee biezen van goudfolie, en in elke hoek een ingedrukte ster */
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, ster = (x, y, r) => { let d = ''; for (let i = 0; i < 10; i++) { const s = i % 2 ? r * .45 : r, a = -Math.PI / 2 + i * Math.PI / 5; d += `${i ? 'L' : 'M'}${(x + s * Math.cos(a)).toFixed(1)} ${(y + s * Math.sin(a)).toFixed(1)}`; } return d + 'Z'; };
  const st = '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b87400"/><stop offset=".18" stop-color="#ffe88a"/><stop offset=".34" stop-color="#e0a012"/><stop offset=".5" stop-color="#fff6c4"/><stop offset=".68" stop-color="#d89408"/><stop offset=".84" stop-color="#ffe88a"/><stop offset="1" stop-color="#a86a00"/></linearGradient>';
  document.documentElement.style.setProperty('--foliekaart', url(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><defs>${st}</defs><path d="M12 0H84A12 12 0 0 1 96 12V84A12 12 0 0 1 84 96H12A12 12 0 0 1 0 84V12A12 12 0 0 1 12 0ZM22 22V74H74V22Z" fill="#7b5cf0"/><rect x="4" y="4" width="88" height="88" rx="9" fill="none" stroke="url(#g)" stroke-width="2.600"/><path d="M20 24V72M76 24V72M24 20H72M24 76H72" stroke="url(#g)" stroke-width="1.600"/><path d="M20.500 20V76M75.500 20V76M20 20.500H76M20 75.500H76" stroke="#ffe27a" stroke-width="1.400"/>${[[13, 13], [83, 13], [13, 83], [83, 83]].map(([x, y]) => `<path d="${ster(x + .7, y + 1.1, 5.6)}" fill="#2a1580"/><path d="${ster(x, y, 5.6)}" fill="url(#g)" stroke="#fff3b0" stroke-width=".5"/>`).join('')}</svg>`));
  document.querySelectorAll('svg[role]:not(.eindtoets svg)').forEach(e => { const d = document.createElement('div'); d.className = 'foliekaart'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); volg(e); });
})();
