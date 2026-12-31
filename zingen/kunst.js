/* De tekeningen als reliëf van boetseerklei: zachte bolle vormen, met hier en daar de afdruk van een vinger.
   De kleuren van de keel houden hun betekenis. De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt bewerk() er één keer langs. */
(function () {
  'use strict';
  const V = 2; let q = 53; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  // vingerafdrukken: gebogen richels die naar de rand toe verdwijnen, en wat deukjes
  const klei = tegel(200, 200, (c, b, h) => { for (let i = 0; i < 34; i++) { const x = kans() * b, y = kans() * h, r = tussen(8, 26), wit = i % 2; door(c, b, h, () => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, wit ? 'rgb(255 255 255 / .2)' : 'rgb(150 40 70 / .035)'); g.addColorStop(1, wit ? 'rgb(255 255 255 / 0)' : 'rgb(70 10 30 / 0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }); } for (let i = 0; i < 9; i++) { const x = (i % 3 + .5 + tussen(-.25, .25)) * b / 3, y = ((i / 3 | 0) + .5 + tussen(-.25, .25)) * h / 3, a = kans() * 7, s = tussen(.8, 1.1); door(c, b, h, () => { c.translate(x, y); c.rotate(a); c.scale(s, s * 1.35); for (let r = 2; r < 15; r += 2) for (const [d, k] of [[0, '70 10 30'], [.8, '255 255 255']]) { c.strokeStyle = `rgb(${k} / ${(d ? .3 : .1) * (1 - r / 17)})`; c.lineWidth = .8; c.beginPath(); c.ellipse(d, d + r * .25, r, r * .85, 0, .3, 5.8); c.stroke(); } }); } for (let i = 0; i < 700; i++) { c.fillStyle = kans() > .5 ? 'rgb(255 255 255 / .22)' : 'rgb(70 10 30 / .08)'; c.fillRect(kans() * b, kans() * h, tussen(.6, 1.6), tussen(.6, 1.2)); } });
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="k-bol" x1=".1" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".36"/><stop offset=".35" stop-color="#fff" stop-opacity=".06"/><stop offset=".7" stop-color="#46001e" stop-opacity=".03"/><stop offset="1" stop-color="#46001e" stop-opacity=".22"/></linearGradient><pattern id="k-klei" width="200" height="200" patternUnits="userSpaceOnUse"><image href="${klei}" width="200" height="200"/></pattern></defs></svg>`);
  const kopie = (v, o) => { const z = v.cloneNode(false); ['id', 'stroke', 'stroke-width', 'tabindex', 'role'].forEach(a => z.removeAttribute(a)); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k;
  const VLOT = ['p-klep', 'p-plooi', 'p-opening', 'p-scheef', 'p-scheefopen', 'p-register', 'p-contact', 'p-rand']; // deze bewegen de hele tijd: daar alleen licht en schaduw, geen vingerafdrukken
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return; const vlot = VLOT.includes(svg.id);
    const alle = [...svg.querySelectorAll('path, rect, circle, ellipse')], maten = alle.map(maat); // eerst alles meten, dan pas toevoegen: dat scheelt veel rekenwerk
    alle.forEach((v, i) => {
      if (v.closest('[data-cijfer], .bordje, defs, clipPath') || v.getAttribute('opacity') || v.getAttribute('stroke-dasharray')) return;
      const k = kleur(v.getAttribute('fill')), l = kleur(v.getAttribute('stroke')), w = +v.getAttribute('stroke-width') || 1, op = v.getAttribute('transform') || '';
      if (!k) { if (l && w >= 4) { v.before(kopie(v, { stroke: '#46001e', 'stroke-opacity': .22, 'stroke-width': w, transform: `${op}translate(1.2 2)` })); v.after(kopie(v, { stroke: '#fff', 'stroke-opacity': .38, 'stroke-width': w * .3, transform: `${op}translate(${-w * .1} ${-w * .2})` })); } return; }
      const m = maten[i]; if (m < (svg.id === 'p-klep' ? 16 : 6)) return; const na = [];
      if (m < 190 && !(v.tagName === 'rect' && +v.getAttribute('width') > 200)) { v.before(kopie(v, { fill: '#46001e', 'fill-opacity': .18, transform: `${op}translate(1.4 2.6)` })); na.push(kopie(v, { fill: 'url(#k-bol)' })); }
      if (!vlot && m > 12) na.push(kopie(v, { fill: 'url(#k-klei)' })); if (l) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w }));
      v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  document.documentElement.style.setProperty('--klei', `url("${klei}")`);
  document.querySelectorAll('svg[role]:not(.eindtoets svg)').forEach(e => { const d = document.createElement('div'); d.className = 'kleibord'; e.before(d); d.append(e); if (e.tagName === 'svg') volg(e); });
})();
