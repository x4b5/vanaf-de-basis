/* De tekeningen in pastelkrijt: elk vlak is met de zijkant van een krijtje gevuld, lijnen stuiven een beetje uit, en overal komt de korrel van het papier erdoorheen.
   De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt krijt() er één keer langs. Bordjes en cijfers blijven glad. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', V = 2; let q = 67; const kans = () => (q = q * 16807 % 2147483647) / 2147483647;
  const tegel = (n, f) => { const z = document.createElement('canvas'); z.width = z.height = n * V; const c = z.getContext('2d'); c.scale(V, V); f(c, n); return z.toDataURL(); };
  const korrel = (c, n, aantal, kleur, sterk) => { for (let i = 0; i < aantal; i++) { c.fillStyle = `rgb(${kleur} / ${sterk * (.3 + kans())})`; const m = .5 + kans() * .7; c.fillRect(kans() * n, kans() * n, m, m); } };
  const vulling = tegel(150, (c, n) => { c.lineCap = 'round'; for (let i = 0; i < 230; i++) { const x = kans() * n, y = kans() * n, l = 14 + kans() * 34, licht = kans() > .42; c.strokeStyle = licht ? `rgb(255 255 255 / ${.07 + kans() * .17})` : `rgb(23 26 58 / ${.02 + kans() * .055})`; c.lineWidth = 1.4 + kans() * 3; for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { c.beginPath(); c.moveTo(x + dx, y + dy); c.lineTo(x + dx + l * .74, y + dy - l * .67); c.stroke(); } } korrel(c, n, 5200, '255 253 246', .42); korrel(c, n, 1300, '23 26 58', .1); });
  const streek = tegel(90, (c, n) => korrel(c, n, 3600, '255 253 246', .62)), pat = (id, u, n, m) => `<pattern id="${id}" width="${n}" height="${n}" patternUnits="userSpaceOnUse" patternTransform="scale(${m})"><image href="${u}" width="${n}" height="${n}"/></pattern>`;
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${pat('k-vul', vulling, 150, 1)}${pat('k-vul-g', vulling, 150, 1.8)}${pat('k-streek', streek, 90, 1)}${pat('k-streek-g', streek, 90, 1.8)}</defs></svg>`);
  const kopie = (v, o) => { const z = v.cloneNode(false); ['id', 'stroke', 'stroke-width'].forEach(a => z.removeAttribute(a)); z.setAttribute('class', 'krijt'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  function krijt(svg) {
    if (!svg || svg.querySelector('.krijt')) return; const g = svg.id === 'plaat' ? '-g' : '';
    [...svg.querySelectorAll('path, rect, circle, ellipse')].forEach(v => {
      if (v.closest('.bordje, [data-cijfer]')) return; const kl = v.getAttribute('fill') || '#000', l = v.getAttribute('stroke'), dik = +v.getAttribute('stroke-width') || 1, na = [];
      if (kl !== 'none' && kl !== 'transparent') { const bb = v.getBBox(); if (Math.min(bb.width, bb.height) > 7) na.push(kopie(v, { fill: `url(#k-vul${g})`, 'fill-opacity': 1, stroke: 'none' })); }
      if (l && l !== 'none' && dik >= 2 && !v.getAttribute('stroke-opacity')) {
        if (!v.getAttribute('stroke-dasharray')) v.before(kopie(v, { fill: 'none', stroke: l, 'stroke-opacity': .16, 'stroke-width': dik * 2.8 }));
        if (na.length) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': dik })); na.push(kopie(v, { fill: 'none', stroke: `url(#k-streek${g})`, 'stroke-width': dik }));
      }
      v.after(...na);
    });
  }
  const volg = (e, geef) => { const k = new MutationObserver(() => { krijt(geef()); k.takeRecords(); }); k.observe(e, { childList: true }); }, plaat = document.getElementById('plaat'), band = document.getElementById('band');
  volg(plaat, () => plaat); volg(band, () => band.querySelector('svg')); document.querySelectorAll('.grafiek svg').forEach(e => volg(e, () => e));
  document.documentElement.style.setProperty('--krijtpapier', `url("${vulling}")`);
})();
