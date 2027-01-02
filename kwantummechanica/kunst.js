/* De tekeningen als verlicht plexiglas: gekleurde platen waar het licht langs de randen uit komt, achter een glasplaat op vier stalen knoppen.
   Een harde roze stip blijft een harde stip, want dat is iets wat gemeten is. Hier zitten geen plaatjes in de lagen, want veel tekeningen bewegen. De tekencode zelf blijft gelijk. */
(function () {
  'use strict';
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="k-plaat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".28" stop-color="#fff" stop-opacity=".12"/><stop offset=".285" stop-color="#fff" stop-opacity=".34"/><stop offset=".44" stop-color="#fff" stop-opacity=".2"/><stop offset=".445" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1d0f4a" stop-opacity=".16"/></linearGradient></defs></svg>`);
  // een laagje over een vorm heen: dezelfde vorm, zonder naam en zonder klikgedrag
  const kopie = (v, o) => { const z = v.cloneNode(false); [...z.attributes].forEach(({ name: a }) => { if (/^(id|stroke|stroke-width|tabindex|role|aria-.*|data-.*)$/.test(a)) z.removeAttribute(a); }); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'line') return 0; if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k.toLowerCase();
  // eerst alles meten, daarna pas tekenen: dat scheelt veel rekenwerk
  const vormen = svg => [...svg.querySelectorAll('path, rect, circle, ellipse')].filter(v => !v.closest('defs, clipPath') && !(+(v.getAttribute('opacity') || 1) < .6) && !v.getAttribute('stroke-dasharray')).map(v => ({ v, k: kleur(v.getAttribute('fill')), l: v.getAttribute('stroke-width') === '0' ? '' : kleur(v.getAttribute('stroke')), w: +v.getAttribute('stroke-width') || 1, op: v.getAttribute('transform') || '', m: maat(v) }));
  const schuif = (op, x, y) => `translate(${x} ${y})${op}`;
  const KAAL = ['#f3ffe2', '#f3f6ea', '#e6edff', '#ffffff', '#fff', '#e0125f'];
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return; const al = vormen(svg), veel = al.length > 150;
    al.forEach(({ v, k, l, w, op, m }) => {
      if (v.closest('.bordje')) return;
      if (!k) { if (l && w >= 2.5 && !veel && !['#1d0f4a', '#c6c9dc'].includes(l)) { v.before(kopie(v, { fill: 'none', stroke: l, 'stroke-opacity': .13, 'stroke-width': w + 9 })); v.after(kopie(v, { fill: 'none', stroke: '#fff', 'stroke-opacity': .55, 'stroke-width': w * .3 })); } return; }
      if (m < 12 || KAAL.includes(k) || (veel && m < 20)) return; const na = [];
      if (!veel && m < 230 && k !== '#1d0f4a') v.before(kopie(v, { fill: 'none', stroke: k, 'stroke-opacity': .14, 'stroke-width': 12 }));
      na.push(kopie(v, { fill: 'url(#k-plaat)' })); if (!l && m > 20) na.push(kopie(v, { fill: 'none', stroke: k, 'stroke-width': 1.6 }), kopie(v, { fill: 'none', stroke: '#fff', 'stroke-opacity': .5, 'stroke-width': .9 }));
      if (l) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, zetVar = (n, w) => document.documentElement.style.setProperty(n, w);
  /* de lijst: een plaat plexiglas met groen oplichtende randen, op vier stalen afstandhouders */
  const knop = (x, y) => `<circle cx="${x + .8}" cy="${y + 1.600}" r="6.600" fill="#1d0f4a" fill-opacity=".28"/><circle cx="${x}" cy="${y}" r="6.300" fill="#c9cede" stroke="#4a4670" stroke-width="1"/><path d="M${x - 4.500} ${y - 1}A4.600 4.600 0 0 1 ${x + 1} ${y - 4.500}" fill="none" stroke="#fff" stroke-width="1.700" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="2.100" fill="#8a8fae"/>`;
  zetVar('--plexi', url(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect x="2.500" y="2.500" width="95" height="95" rx="9" fill="none" stroke="#9cff3c" stroke-opacity=".4" stroke-width="5"/><rect x="2" y="2" width="96" height="96" rx="9" fill="none" stroke="#5fc400" stroke-width="2.400"/><rect x="2" y="2" width="96" height="96" rx="9" fill="none" stroke="#f0ffd8" stroke-width=".9"/><rect x="19" y="19" width="62" height="62" rx="2" fill="none" stroke="#5fc400" stroke-opacity=".8" stroke-width="1.200"/><path d="M8 40L40 8M12 46L46 12" stroke="#fff" stroke-opacity=".8" stroke-width="1.500"/>${knop(11, 11)}${knop(89, 11)}${knop(11, 89)}${knop(89, 89)}</svg>`));
  document.querySelectorAll('svg[role]:not(.eindtoets svg), canvas[role]').forEach(e => { const d = document.createElement('div'); d.className = 'plexi'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); if (e.tagName === 'svg') volg(e); });
})();
