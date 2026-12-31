/* De tekeningen als neonreclame: glazen buizen met een gekleurde gloed eromheen, in een witte lichtbak met een neonrand.
   De kleuren houden hun betekenis. De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt bewerk() er één keer langs.
   Alles is hier getekend zonder plaatjes, want veel van deze tekeningen bewegen. */
(function () {
  'use strict';
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="k-bol" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity=".1"/><stop offset=".65" stop-color="#2f0b3d" stop-opacity="0"/><stop offset="1" stop-color="#2f0b3d" stop-opacity=".22"/></linearGradient></defs></svg>`);
  // een laagje over een vorm heen: dezelfde vorm, zonder naam en zonder klikgedrag
  const kopie = (v, o) => { const z = v.cloneNode(false); [...z.attributes].forEach(({ name: a }) => { if (/^(id|stroke|stroke-width|tabindex|role|aria-.*|data-.*)$/.test(a)) z.removeAttribute(a); }); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'line') return 0; if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k.toLowerCase();
  // eerst alles meten, daarna pas tekenen: dat scheelt veel rekenwerk
  const vormen = svg => [...svg.querySelectorAll('path, rect, circle, ellipse')].filter(v => !v.closest('defs, clipPath') && !(+(v.getAttribute('opacity') || 1) < .6) && !v.getAttribute('stroke-dasharray')).map(v => ({ v, k: kleur(v.getAttribute('fill')), l: kleur(v.getAttribute('stroke')), w: +v.getAttribute('stroke-width') || 1, op: v.getAttribute('transform') || '', m: maat(v) }));
  const schuif = (op, x, y) => `translate(${x} ${y})${op}`;
  const DOF = ['#2f0b3d', '#cfc3dc', '#efe6f6', '#fff7fe', '#ffffff', '#fff'];
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return; const al = vormen(svg), veel = al.length > 140;
    al.forEach(({ v, k, l, w, op, m }) => {
      if (v.closest('.bordje, defs')) return;
      if (!k) { // een buis bestaat uit drie lijnen: een donkere rand, de kleur en een witte kern. De gloed komt achter de rand
        const n = v.nextElementSibling; if (l !== '#2f0b3d' && !DOF.includes(l) && l && w >= 3 && !veel) { const eerste = v.previousElementSibling && v.previousElementSibling.getAttribute('d') === v.getAttribute('d') ? v.previousElementSibling : v; for (const [d, o] of [[20, .09], [12, .13]]) eerste.before(kopie(v, { fill: 'none', stroke: l, 'stroke-opacity': o, 'stroke-width': w + d })); if (w >= 8) v.after(kopie(v, { fill: 'none', stroke: '#fff', 'stroke-opacity': .28, 'stroke-width': w * .62 })); } return;
      }
      if (m < 9 || DOF.includes(k)) return; const na = [];
      if (!veel && m < 150) for (const [d, o] of [[18, .09], [10, .13]]) v.before(kopie(v, { fill: 'none', stroke: k, 'stroke-opacity': o, 'stroke-width': w + d, 'stroke-linejoin': 'round' }));
      if (m < 200 && !v.closest('#p-gamow')) na.push(kopie(v, { fill: 'url(#k-bol)' })); if (l && na.length) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, zetVar = (n, w) => document.documentElement.style.setProperty(n, w);
  /* de neonrand: een roze en een blauwe buis, met glazen steuntjes */
  const buis = (r, k, h) => `<rect x="${r}" y="${r}" width="${100 - 2 * r}" height="${100 - 2 * r}" rx="${h}" fill="none" stroke="${k}" stroke-opacity=".16" stroke-width="10"/><rect x="${r}" y="${r}" width="${100 - 2 * r}" height="${100 - 2 * r}" rx="${h}" fill="none" stroke="#2f0b3d" stroke-width="5.600"/><rect x="${r}" y="${r}" width="${100 - 2 * r}" height="${100 - 2 * r}" rx="${h}" fill="none" stroke="${k}" stroke-width="4"/><rect x="${r}" y="${r}" width="${100 - 2 * r}" height="${100 - 2 * r}" rx="${h}" fill="none" stroke="#fff" stroke-width="1.300"/>`;
  zetVar('--neon', url(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><path d="M10 0H90A10 10 0 0 1 100 10V90A10 10 0 0 1 90 100H10A10 10 0 0 1 0 90V10A10 10 0 0 1 10 0ZM24 24V76H76V24Z" fill="#fff7fe"/>${buis(7, '#ff4fc8', 11)}${buis(16.5, '#3d8bff', 6)}</svg>`));
  document.querySelectorAll('svg[role]:not(.eindtoets svg), canvas[role]').forEach(e => { const d = document.createElement('div'); d.className = 'neonbak'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); if (e.tagName !== 'CANVAS') volg(e); });
})();
