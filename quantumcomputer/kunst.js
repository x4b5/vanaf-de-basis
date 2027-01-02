/* De tekeningen als zandtuin: gekleurd zand op een bak met licht zand, met harklijnen in de grote vlakken, in een lijst van bamboe.
   Harklijnen lopen als golven, en golven zijn waar deze pagina over gaat. Oranje en paars houden hun betekenis. De tekencode zelf blijft gelijk. */
(function () {
  'use strict';
  const V = 2; let q = 163; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  // korrels: heel veel kleine stipjes, licht en donker
  const korrels = (n, a, d) => (c, b, h) => { for (let i = 0; i < n; i++) { c.fillStyle = kans() > .45 ? `rgb(255 255 255 / ${tussen(.15, a)})` : `rgb(70 30 60 / ${tussen(.05, d)})`; const s = tussen(.6, 1.5); c.fillRect(kans() * (b - s), kans() * (h - s), s, s); } };
  const zand = tegel(130, 130, korrels(5200, .44, .22)), bak = tegel(150, 150, korrels(3200, .9, .1));
  // de hark: evenwijdige golfjes, elk met een lichte en een donkere kant
  const hark = tegel(72, 40, (c, b, h) => { for (let y = 0; y <= h; y += 8) for (const [dy, kl] of [[0, 'rgb(70 30 60 / .16)'], [1.5, 'rgb(255 255 255 / .5)']]) { c.strokeStyle = kl; c.lineWidth = 1.2; c.beginPath(); for (let x = -2; x <= b + 2; x += 2) c.lineTo(x, y + dy + 2.2 * Math.sin(x / b * 2 * Math.PI)); c.stroke(); } });
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="k-zand" width="130" height="130" patternUnits="userSpaceOnUse"><image href="${zand}" width="130" height="130"/></pattern><pattern id="k-hark" width="72" height="40" patternUnits="userSpaceOnUse"><image href="${hark}" width="72" height="40"/></pattern></defs></svg>`);
  // een laagje over een vorm heen: dezelfde vorm, zonder naam en zonder klikgedrag
  const kopie = (v, o) => { const z = v.cloneNode(false); [...z.attributes].forEach(({ name: a }) => { if (/^(id|stroke|stroke-width|tabindex|role|aria-.*|data-.*)$/.test(a)) z.removeAttribute(a); }); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'line') return 0; if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k.toLowerCase();
  // eerst alles meten, daarna pas tekenen: dat scheelt veel rekenwerk
  const vormen = svg => [...svg.querySelectorAll('path, rect, circle, ellipse')].filter(v => !v.closest('defs, clipPath') && !(+(v.getAttribute('opacity') || 1) < .6) && !v.getAttribute('stroke-dasharray')).map(v => ({ v, k: kleur(v.getAttribute('fill')), l: v.getAttribute('stroke-width') === '0' ? '' : kleur(v.getAttribute('stroke')), w: +v.getAttribute('stroke-width') || 1, op: v.getAttribute('transform') || '', m: maat(v) }));
  const schuif = (op, x, y) => `translate(${x} ${y})${op}`;
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return; const al = vormen(svg), veel = al.length > 190;
    al.forEach(({ v, k, l, w, op, m }) => {
      if (v.closest('.bordje')) return;
      if (!k) { if (l && w >= 4 && !veel) v.after(kopie(v, { fill: 'none', stroke: 'url(#k-zand)', 'stroke-width': w })); return; }
      if (m < 7 || /^#f{3,6}$/.test(k)) return; const na = [];
      if (!veel && !l && m < 200) v.before(kopie(v, { fill: 'none', stroke: k, 'stroke-opacity': .28, 'stroke-width': 3.5, 'stroke-dasharray': '.1 3.1', 'stroke-linecap': 'round' }));
      na.push(kopie(v, { fill: 'url(#k-zand)' })); if (m > 34 && k !== '#2b1252') na.push(kopie(v, { fill: 'url(#k-hark)' }));
      if (l) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, zetVar = (n, w) => document.documentElement.style.setProperty(n, w);
  /* de lijst: vier stokken bamboe, in de hoeken met touw aan elkaar gebonden */
  zetVar('--zandbak', `url("${bak}")`);
  const stok = '<rect x="-2" y="6" width="124" height="13" fill="#d9b25a"/><rect x="-2" y="8" width="124" height="3" fill="#fbe9ad"/><rect x="-2" y="15.500" width="124" height="3.500" fill="#a67a28" fill-opacity=".6"/><path d="M-2 6H122M-2 19H122" stroke="#6b4a12" stroke-width="1.100"/><path d="M60 5V20" stroke="#6b4a12" stroke-width="1.300"/><path d="M62 5V20" stroke="#fff3c9" stroke-width="1.500"/>';
  const touw = [-6, -2, 2, 6].map(i => `<path d="M${i - 7} ${i + 7}L${i + 7} ${i - 7}" stroke="#6a2be8" stroke-width="2.600"/><path d="M${i - 7} ${i + 6.4}L${i + 6.4} ${i - 7}" stroke="#c9b0ff" stroke-width=".8"/>`).join('');
  zetVar('--bamboe', url(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120">${[0, 180, 90, 270].map(a => `<g transform="rotate(${a} 60 60)">${stok}</g>`).join('')}${[[12.5, 12.5, 0], [107.5, 12.5, 90], [12.5, 107.5, 90], [107.5, 107.5, 0]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})" stroke-linecap="round">${touw}</g>`).join('')}</svg>`));
  document.querySelectorAll('svg[role]:not(.eindtoets svg), canvas[role], #watervak').forEach(e => { const d = document.createElement('div'); d.className = 'zandtuin'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); if (e.tagName === 'svg') volg(e); });
})();
