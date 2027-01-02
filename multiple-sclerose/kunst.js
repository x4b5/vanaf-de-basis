/* De tekeningen als anatomisch wasmodel, zoals artsen daar vroeger van leerden: gladde, met de hand beschilderde was in een houten vitrine.
   Rood blijft een ontsteking. Het beeld van wat Noor ziet blijft zoals het was, want daar gaat het om de vlek. De tekencode zelf blijft gelijk. */
(function () {
  'use strict';
  const V = 2; let q = 151; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  // gladde was, met heel fijne penseelstreken. Geen vlekken: die zou je op deze pagina voor een ontsteking aanzien
  const was = tegel(150, 150, (c, b, h) => { for (let i = 0; i < 900; i++) { const x = kans() * b, y = kans() * h, a = tussen(-.3, .3), l = tussen(6, 22); door(c, b, h, () => { c.strokeStyle = i % 3 ? `rgb(255 255 255 / ${tussen(.05, .2)})` : `rgb(90 20 48 / ${tussen(.02, .06)})`; c.lineWidth = tussen(.4, 1.1); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2 - 1, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }); } });
  const hout = tegel(160, 60, (c, b, h) => { c.fillStyle = '#d9a26a'; c.fillRect(0, 0, b, h); for (let y = -4; y < h + 4; y += 1.6) { const f = kans() * .6; c.strokeStyle = kans() > .5 ? `rgb(255 232 196 / ${tussen(.1, .4)})` : `rgb(110 55 15 / ${tussen(.08, .3)})`; c.lineWidth = tussen(.5, 1.4); c.beginPath(); for (let x = 0; x <= b; x += 4) c.lineTo(x, y + 2 * Math.sin(x / b * 6.283 + f) + Math.sin(x / b * 12.566 + 2)); c.stroke(); } });
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="k-bol" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".4" stop-color="#fff" stop-opacity=".04"/><stop offset=".7" stop-color="#5a1430" stop-opacity=".02"/><stop offset="1" stop-color="#5a1430" stop-opacity=".22"/></linearGradient><pattern id="k-was" width="150" height="150" patternUnits="userSpaceOnUse"><image href="${was}" width="150" height="150"/></pattern><pattern id="k-wask" width="150" height="150" patternUnits="userSpaceOnUse" patternTransform="scale(.5)"><image href="${was}" width="150" height="150"/></pattern></defs></svg>`);
  // een laagje over een vorm heen: dezelfde vorm, zonder naam en zonder klikgedrag
  const kopie = (v, o) => { const z = v.cloneNode(false); [...z.attributes].forEach(({ name: a }) => { if (/^(id|stroke|stroke-width|tabindex|role|aria-.*|data-.*)$/.test(a)) z.removeAttribute(a); }); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'line') return 0; if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k.toLowerCase();
  // eerst alles meten, daarna pas tekenen: dat scheelt veel rekenwerk
  const vormen = svg => [...svg.querySelectorAll('path, rect, circle, ellipse')].filter(v => !v.closest('defs, clipPath') && !(+(v.getAttribute('opacity') || 1) < .6) && !v.getAttribute('stroke-dasharray')).map(v => ({ v, k: kleur(v.getAttribute('fill')), l: kleur(v.getAttribute('stroke')), w: +v.getAttribute('stroke-width') || 1, op: v.getAttribute('transform') || '', m: maat(v) }));
  const schuif = (op, x, y) => `translate(${x} ${y})${op}`;
  const KAAL = ['schub-zicht'];
  function bewerk(el) {
    const svg = el.tagName === 'svg' ? el : el.querySelector('svg'); if (!svg || !svg.firstElementChild || svg.querySelector('.kunst') || KAAL.includes(svg.id)) return; const al = vormen(svg), veel = al.length > 260;
    if (veel && svg.id === 'mensen') return;
    al.forEach(({ v, k, l, w, op, m }) => {
      if (v.closest('.bordje, .ontsteking') || v.classList.contains('gloed') || v.getAttribute('fill-opacity')) return;
      if (!k) { if (l && w >= 7) { v.after(kopie(v, { fill: 'none', stroke: '#fff', 'stroke-opacity': .38, 'stroke-width': w * .24, transform: schuif(op, -w * .1, -w * .2) })); } return; }
      if (m < 9) return; const na = [], wit = /^#f{3,6}$/.test(k);
      if (wit) return; if (m < 300) na.push(kopie(v, { fill: `url(#k-was${m < 40 ? 'k' : ''})` })); if (m < 260 && !veel) na.push(kopie(v, { fill: 'url(#k-bol)' }));
      if (l && na.length) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, zetVar = (n, w) => document.documentElement.style.setProperty(n, w);
  /* de vitrine: licht hout met koperen hoeken */
  zetVar('--vitrinehout', `url("${hout}")`);
  zetVar('--koperhoek', url(`<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80">${[0, 90, 180, 270].map(a => `<g transform="rotate(${a} 40 40)"><path d="M0 0H24L17 8Q9 9 8 17L0 24Z" fill="#e8c05a" stroke="#7a5410" stroke-width=".9"/><path d="M1.500 21V1.500H21" fill="none" stroke="#fff3c4" stroke-width="1.300"/><circle cx="6" cy="6" r="1.800" fill="#a87a1e" stroke="#6b4a10" stroke-width=".5"/></g>`).join('')}</svg>`));
  addEventListener('DOMContentLoaded', () => document.querySelectorAll('.lichaam').forEach(volg));
  document.querySelectorAll('svg[role]:not(.eindtoets svg)').forEach(e => { const d = document.createElement('div'); d.className = 'vitrine'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); if (e.tagName !== 'CANVAS') volg(e); });
})();
