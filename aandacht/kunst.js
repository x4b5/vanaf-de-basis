/* De tekeningen als bladen uit een schetsboek: potloodarcering, en halen van een markeerstift die donkerder worden waar ze elkaar raken.
   Bij het zoeken, de pijlen en het tellen blijft het beeld vlak, want daar meet de lezer zichzelf.
   De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt bewerk() er één keer langs. */
(function () {
  'use strict';
  const V = 2; let q = 61; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  const potlood = tegel(150, 150, (c, b, h) => { c.lineCap = 'round'; for (let i = 0; i < 620; i++) { const x = kans() * b, y = kans() * h, l = tussen(16, 40), a = -.85 + tussen(-.09, .09), z = tussen(.05, .2), w = tussen(.5, 1.1), u = tussen(-2, 2); door(c, b, h, () => { c.strokeStyle = `rgb(31 20 70 / ${z})`; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l / 2 + u, y + Math.sin(a) * l / 2, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }); } });
  const korrel = tegel(110, 110, (c, b, h) => { for (let i = 0; i < 5200; i++) { c.fillStyle = `rgb(255 255 255 / ${tussen(.15, .6)})`; const m = tussen(.4, 1.1); c.fillRect(kans() * b, kans() * h, m, m); } });
  const stift = tegel(180, 60, (c, b, h) => { for (let y = 0; y < h; y += 12) { const k = tussen(-1, 1); c.fillStyle = 'rgb(10 90 20 / .13)'; c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(b / 2, y + k, b, y); c.lineTo(b, y + 2.4); c.quadraticCurveTo(b / 2, y + 2.4 + k, 0, y + 2.4); c.fill(); for (let i = 0; i < 9; i++) { c.fillStyle = kans() > .45 ? `rgb(255 255 255 / ${tussen(.08, .3)})` : `rgb(10 90 20 / ${tussen(.03, .08)})`; c.fillRect(0, y + tussen(2, 12), b, tussen(.4, 1.3)); } } });
  const vel = tegel(160, 160, (c, b, h) => { for (let i = 0; i < 4200; i++) { c.fillStyle = kans() > .5 ? `rgb(255 255 255 / ${tussen(.2, .8)})` : `rgb(60 50 90 / ${tussen(.015, .06)})`; c.fillRect(kans() * b, kans() * h, tussen(.5, 1.6), tussen(.4, 1)); } });
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="k-potlood" width="150" height="150" patternUnits="userSpaceOnUse"><image href="${potlood}" width="150" height="150"/></pattern><pattern id="k-korrel" width="110" height="110" patternUnits="userSpaceOnUse"><image href="${korrel}" width="110" height="110"/></pattern><pattern id="k-stift" width="180" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(-1)"><image href="${stift}" width="180" height="60"/></pattern></defs></svg>`);
  const kopie = (v, o) => { const z = v.cloneNode(false); ['id', 'stroke', 'stroke-width', 'tabindex', 'role'].forEach(a => z.removeAttribute(a)); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k;
  const KAAL = ['p-zoek', 'p-pijl'], STIFT = /^#(84f86a|ff8fcf|ffc4e6)$/i;
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst') || KAAL.includes(svg.id)) return;
    const alle = [...svg.querySelectorAll('path, rect, circle, ellipse')], maten = alle.map(maat); // eerst alles meten, dan pas toevoegen: dat scheelt veel rekenwerk
    alle.forEach((v, i) => {
      if (v.closest('[data-cijfer], .bordje') || v.getAttribute('opacity')) return;
      const k = kleur(v.getAttribute('fill')), l = kleur(v.getAttribute('stroke')), w = +v.getAttribute('stroke-width') || 1, na = [], m = k ? maten[i] : 0, streep = v.getAttribute('stroke-dasharray'), op = v.getAttribute('transform') || '';
      if (m > 7 && !/^#(fff|ffffff)$/i.test(k)) na.push(kopie(v, { fill: `url(#k-${STIFT.test(k) ? 'stift' : 'potlood'})` })); if (m > 14 && !STIFT.test(k) && !/^#f/i.test(k)) na.push(kopie(v, { fill: 'url(#k-korrel)' }));
      if (l && !streep && w >= 1.5) { na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w }), kopie(v, { fill: 'none', stroke: 'url(#k-korrel)', 'stroke-width': w }), kopie(v, { fill: 'none', stroke: l, 'stroke-opacity': .5, 'stroke-width': .8, transform: `${op}translate(1.6 -1.1)` })); }
      v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`; document.documentElement.style.setProperty('--vel', `url("${vel}")`);
  /* de ringband boven aan elk blad */
  document.documentElement.style.setProperty('--ringen', url('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="26"><circle cx="12" cy="19" r="3.600" fill="#1f1446" fill-opacity=".75"/><path d="M10 19Q6.500 2 11 2T13.500 18" fill="none" stroke="#5a5570" stroke-width="2.600" stroke-linecap="round"/><path d="M10 17Q7 3.500 10.500 2.600" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width=".9" stroke-linecap="round"/></svg>'));
  document.querySelectorAll('svg[role]:not(.eindtoets svg), #tel-doek').forEach(e => { const d = document.createElement('div'); d.className = 'schetsblad'; e.before(d); d.append(e); if (e.tagName === 'svg') volg(e); });
})();
