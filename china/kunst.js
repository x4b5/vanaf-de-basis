/* De kaarten en proeven als schildering op zijde: zijden draad als grond, verf in zachte lagen die aan de rand donkerder opdroogt, golflijnen in de zee, en een rand van brokaat zoals bij een hangrol.
   De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt schilder() er één keer langs. Grenzen, balken en stippen houden hun precieze rand. */
(function () {
  'use strict';
  const K = window.Kaart, NS = 'http://www.w3.org/2000/svg', V = 2; let q = 71; const kans = () => (q = q * 16807 % 2147483647) / 2147483647;
  const doek = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c); return z.toDataURL(); };
  /* zijde: heel fijne draden, met hier en daar een dikkere */
  const zijde = doek(120, 120, c => { for (let i = 0; i < 80; i++) { const p = i * 1.5; c.fillStyle = `rgb(110 80 30 / ${.03 + kans() * .06})`; c.fillRect(0, p, 120, .6); c.fillStyle = `rgb(255 255 255 / ${.08 + kans() * .22})`; c.fillRect(p, 0, .6, 120); } for (let i = 0; i < 16; i++) { c.fillStyle = `rgb(120 85 30 / ${.03 + kans() * .05})`; const l = 14 + kans() * 40, x = kans() * 120, y = Math.floor(kans() * 80) * 1.5; for (const d of [0, -120]) c.fillRect(x + d, y, l, 1); } });
  /* penseel: wolkige lagen waterverf, donker en licht */
  const penseel = doek(200, 200, c => { for (let i = 0; i < 46; i++) { const x = kans() * 200, y = kans() * 200, r = 18 + kans() * 34, licht = kans() > .45; for (const dx of [-200, 0, 200]) for (const dy of [-200, 0, 200]) { const X = x + dx, Y = y + dy; if (X + r < 0 || Y + r < 0 || X - r > 200 || Y - r > 200) continue; const g = c.createRadialGradient(X, Y, 0, X, Y, r), k = licht ? '255 250 235' : '110 35 10'; g.addColorStop(0, `rgb(${k} / ${licht ? .24 : .05})`); g.addColorStop(.75, `rgb(${k} / ${licht ? .14 : .04})`); g.addColorStop(1, `rgb(${k} / 0)`); c.fillStyle = g; c.fillRect(X - r, Y - r, 2 * r, 2 * r); } } });
  const golven = [0, 1].map(r => `<g transform="translate(${r * 22} ${r * 9})">${[-44, 0, 44].map(x => `<path d="M${x} 7q11 -8 22 0q-11 -4 -22 0M${x + 4} 9.500q8 -4.500 14 -.5"/>`).join('')}</g>`).join('');
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="k-zijde" width="120" height="120" patternUnits="userSpaceOnUse"><image href="${zijde}" width="120" height="120"/></pattern><pattern id="k-penseel" width="200" height="200" patternUnits="userSpaceOnUse"><image href="${penseel}" width="200" height="200"/></pattern><pattern id="k-golven" width="44" height="18" patternUnits="userSpaceOnUse"><g fill="none" stroke="#3f7f95" stroke-opacity=".34" stroke-width=".9" stroke-linecap="round">${golven}</g></pattern></defs></svg>`);
  const kopie = (v, o) => { const z = v.cloneNode(false); ['stroke', 'stroke-width', 'fill-opacity'].forEach(a => z.removeAttribute(a)); z.setAttribute('class', 'verf'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const rol = e => { if (e.parentElement.className === 'rol') return; const d = document.createElement('div'); d.className = 'rol'; e.before(d); d.append(e); };

  /* een kaart heeft een eigen maat: de patronen worden zo geschaald dat ze op het scherm overal even fijn zijn */
  const teken = K.teken; K.teken = (el, o) => {
    rol(el); teken(el, o); const vb = el.viewBox.baseVal, k = vb.width / (el.clientWidth || 600), id = el.dataset.nr, defs = el.querySelector('defs');
    defs.insertAdjacentHTML('beforeend', ['zijde', 'penseel', 'golven'].map(n => `<pattern id="k-${n}${id}" href="#k-${n}" patternTransform="scale(${k.toFixed(3)})"/>`).join(''));
    const zee = defs.nextElementSibling, land = zee.nextElementSibling, groep = land.nextElementSibling; zee.setAttribute('fill', '#cfe5e4'); land.setAttribute('fill', '#fbf3df');
    zee.after(kopie(zee, { fill: `url(#k-golven${id})` }), ...[17, 7].map(b => kopie(land, { fill: 'none', stroke: '#fbf6e6', 'stroke-width': b * k, 'stroke-opacity': .5 })));
    [...groep.children].forEach(v => { const r = v.getAttribute('stroke'), s = r === K.RAND.g ? .1 : .2; v.after(kopie(v, { fill: 'none', stroke: r, 'stroke-opacity': s, 'stroke-width': 13 * k, 'stroke-linejoin': 'round' }), kopie(v, { fill: 'none', stroke: r, 'stroke-opacity': s, 'stroke-width': 6 * k, 'stroke-linejoin': 'round' }), kopie(v, { fill: `url(#k-penseel${id})` })); });
    groep.after(kopie(zee, { fill: `url(#k-zijde${id})` }));
  };

  function schilder(svg) {
    if (!svg.firstElementChild || svg.querySelector('.verf')) return;
    [...svg.querySelectorAll('path, rect, circle')].forEach(v => {
      const kl = v.getAttribute('fill') || '', r = v.getAttribute('stroke'); if (!/^#/.test(kl) || kl === '#fff' || kl === '#1b1524') return; const bb = v.getBBox(), klein = Math.min(bb.width, bb.height); if (klein < 7) return;
      if (kl === '#d5e6ee') { v.setAttribute('fill', '#cfe5e4'); v.after(kopie(v, { fill: 'url(#k-golven)' })); return; }
      const z = [kopie(v, { fill: 'url(#k-penseel)' })]; if (klein > 14) z.push(kopie(v, { fill: 'none', stroke: '#5a1a12', 'stroke-opacity': .16, 'stroke-width': Math.min(7, klein * .25), 'stroke-linejoin': 'round' })); if (r && klein > 14) z.push(kopie(v, { fill: 'none', stroke: r, 'stroke-width': v.getAttribute('stroke-width') || 1.5, 'stroke-linejoin': 'round' })); v.after(...z);
    });
  }
  document.querySelectorAll('.proef > svg, #ho-schat').forEach(e => { rol(e); const k = new MutationObserver(() => { schilder(e); k.takeRecords(); }); k.observe(e, { childList: true }); });

  /* brokaat: bloemen in ruiten, in twee tinten van dezelfde draad met een gouden hart */
  const bloem = (x, y) => `<g transform="translate(${x} ${y})"><g fill="#8fbfa6">${[0, 60, 120, 180, 240, 300].map(h => `<ellipse cy="-6" rx="3.200" ry="4.600" transform="rotate(${h})"/>`).join('')}</g><circle r="2.500" fill="#e5bd62"/></g>`;
  const ruit = `<path d="M0 24L24 0L48 24L24 48Z" fill="none" stroke="#8fbfa6" stroke-width="1.600"/><path d="M0 24L24 0L48 24L24 48Z" fill="none" stroke="#e5bd62" stroke-width=".6" stroke-dasharray="2 3"/>`;
  document.documentElement.style.setProperty('--brokaat', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" fill="#6fa58b"/>${Array.from({ length: 24 }, (_, i) => `<path d="M0 ${i * 2 + 1}H48" stroke="#fff" stroke-opacity=".12" stroke-width=".7"/>`).join('')}${ruit}${bloem(24, 24)}${[[0, 0], [48, 0], [0, 48], [48, 48]].map(p => bloem(...p)).join('')}</svg>`)}")`);
  document.documentElement.style.setProperty('--zijde', `url("${zijde}")`);
})();
