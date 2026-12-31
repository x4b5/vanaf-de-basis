/* De tekeningen als olieverf op linnen: dikke streken waarin je de haren van de kwast ziet, in een smalle lijst.
   Bij de proeven waar elk extra vlekje de waarneming stuurt (de blinde vlek, de kubus, de stippen) blijft het beeld vlak en krijgt alleen de rand het doek.
   De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt bewerk() er één keer langs. */
(function () {
  'use strict';
  const V = 2; let q = 89; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  // een toets verf is een kort, dik lint: een lijf dat iets lichter of donkerder is, een paar haren erin, licht op de bovenrand en schaduw eronder. De toetsen volgen een golvende richting.
  const verf = (b, n, lang, breed, licht, donker) => tegel(b, b, (c, w, h) => { c.lineCap = 'round'; const W = 2 * Math.PI / b; for (let i = 0; i < n; i++) { const x = kans() * w, y = kans() * h, a = .9 * Math.sin(x * W) + .8 * Math.cos(y * W) + tussen(-.15, .15), l = lang * tussen(.6, 1.2), m = breed * tussen(.7, 1.2), bocht = tussen(-.12, .12) * l, op = kans() > .45, haren = [-.28, -.05, .2].map(d => [d * m, kans() > .5, tussen(2, 6)]);
    const boog = (d, s, k, dik) => { c.strokeStyle = k; c.lineWidth = dik; c.beginPath(); c.moveTo(s, d); c.quadraticCurveTo(l / 2, d + bocht, l - s, d); c.stroke(); };
    door(c, w, h, () => { c.translate(x, y); c.rotate(a); boog(0, 0, op ? `rgb(255 252 240 / ${licht})` : `rgb(60 34 60 / ${donker})`, m); for (const [d, z, s] of haren) boog(d, s, z ? `rgb(255 255 255 / ${licht * .7})` : `rgb(60 34 60 / ${donker * .8})`, .9); boog(-m / 2, 1, `rgb(255 255 255 / ${licht * 1.5})`, 1); boog(m / 2 + .4, 1, `rgb(60 34 60 / ${donker * 1.7})`, 1); }); } });
  const S = { verf: verf(180, 420, 24, 7, .1, .075), grond: verf(260, 330, 44, 12, .2, .014) }, N = { verf: 180, grond: 260 };
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.keys(S).map(k => `<pattern id="k-${k}" width="${N[k]}" height="${N[k]}" patternUnits="userSpaceOnUse"><image href="${S[k]}" width="${N[k]}" height="${N[k]}"/></pattern>`).join('')}</defs></svg>`);
  const kopie = (v, o) => { const z = v.cloneNode(false); ['id', 'stroke', 'stroke-width', 'tabindex', 'role'].forEach(a => z.removeAttribute(a)); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k;
  const KAAL = ['p-vlek', 'p-kubus'];
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst') || KAAL.includes(svg.id)) return;
    const alle = [...svg.querySelectorAll('path, rect, circle, ellipse')], veel = alle.length > 150; // het hoofd met zestig gebieden beweegt: daar ligt de verf alleen op het doek eromheen, anders hapert het
    (svg.id === 'p-strook' ? alle.slice(0, 1) : alle).forEach(v => {
      if (v.closest('[data-cijfer], .bordje') || v.getAttribute('opacity')) return;
      const k = kleur(v.getAttribute('fill')), l = kleur(v.getAttribute('stroke')), w = +v.getAttribute('stroke-width') || 1, streep = v.getAttribute('stroke-dasharray'), na = [], m = !k || (veel && svg.id === 'p-echo') ? 0 : maat(v), licht = /^#(fff|ffffff|ffefc2|fffaf0)$/i.test(k);
      if (k && m > 9) na.push(kopie(v, { fill: `url(#k-${licht || m > 150 ? 'grond' : 'verf'})`, stroke: 'none' }));
      if (l && w >= 2.5 && !streep && !veel) { if (na.length) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); v.before(kopie(v, { fill: 'none', stroke: '#32203c', 'stroke-opacity': .2, 'stroke-width': w, transform: `${v.getAttribute('transform') || ''}translate(1.4 1.8)` })); na.push(kopie(v, { fill: 'none', stroke: 'url(#k-verf)', 'stroke-width': w })); }
      else if (l && na.length) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w }));
      v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  document.documentElement.style.setProperty('--grond', `url("${S.grond}")`);
  document.querySelectorAll('.proef svg, .diep-in > svg, #stippen').forEach(e => { const d = document.createElement('div'); d.className = 'schilderij'; e.before(d); d.append(e); if (e.tagName === 'svg') volg(e); });
})();
