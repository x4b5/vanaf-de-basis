/* De tekeningen als kralenwerk: ronde vormen zijn glazen kralen op een draad, lijnen zijn snoeren, vlakken zijn geweven van rijen kleine kraaltjes.
   De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt rijg() er één keer langs. De boeken in de kast en het eiwit houden hun precieze maat: daar lees je iets af. */
(function () {
  'use strict';
  const D = window.Dna, NS = 'http://www.w3.org/2000/svg', V = 3;
  let q = 41; const kans = () => (q = q * 16807 % 2147483647) / 2147483647;
  /* geweven kraaltjes: rijen die een halve kraal verspringen, elk met een schaduw onderaan, een zacht licht en een net andere tint */
  const weef = (b, h, k, r, sterk) => { const z = document.createElement('canvas'), B = b * k, H = h * r; z.width = B * V; z.height = H * V; const c = z.getContext('2d'); c.scale(V, V);
    for (let j = 0; j < r; j++) for (let i = 0; i < k; i++) { const x = (i + (j % 2) / 2) * b, y = j * h, t = kans(), l = kans(); for (const dx of [0, -B]) { const X = x + dx; if (X > B || X + b < 0) continue;
      const p = () => { c.beginPath(); c.roundRect(X + .3, y + .3, b - .6, h - .6, Math.min(b, h) * .36); }; c.fillStyle = t > .5 ? `rgb(255 255 255 / ${(t - .5) * .34 * sterk})` : `rgb(80 10 40 / ${(.5 - t) * .16 * sterk})`; p(); c.fill();
      c.strokeStyle = `rgb(80 20 50 / ${.17 * sterk})`; c.lineWidth = .5; p(); c.stroke(); c.fillStyle = `rgb(80 20 50 / ${.1 * sterk})`; c.beginPath(); c.roundRect(X + .8, y + h * .64, b - 1.6, h * .25, .6); c.fill(); c.fillStyle = `rgb(255 255 255 / ${(.4 + l * .3) * sterk})`; c.beginPath(); c.roundRect(X + b * .2, y + h * .2, b * .34, h * .2, .6); c.fill(); } }
    return { u: z.toDataURL(), B, H }; };
  const W = { grond: weef(8, 6.4, 16, 16, .62), vlak: weef(6.4, 5.2, 14, 14, 1.15) }, pat = (id, w) => `<pattern id="${id}" width="${w.B}" height="${w.H}" patternUnits="userSpaceOnUse"><image href="${w.u}" width="${w.B}" height="${w.H}" preserveAspectRatio="none"/></pattern>`;
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${pat('k-grond', W.grond)}${pat('k-vlak', W.vlak)}
    <radialGradient id="k-bol" cx=".36" cy=".32" r=".72"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".3" stop-color="#fff" stop-opacity=".14"/><stop offset=".62" stop-color="#40102c" stop-opacity="0"/><stop offset="1" stop-color="#40102c" stop-opacity=".34"/></radialGradient>
    <pattern id="k-staaf" width="5" height="26" patternUnits="userSpaceOnUse"><rect x="2" width=".7" height="26" fill="#40102c" fill-opacity=".16"/><rect x="3" width="1.1" height="26" fill="#fff" fill-opacity=".6"/><rect x="5.2" width=".8" height="26" fill="#40102c" fill-opacity=".24"/><rect x="0" width="1" height="26" fill="#40102c" fill-opacity=".24"/></pattern></defs></svg>`);
  const maak = (naam, o) => { const e = document.createElementNS(NS, naam); e.setAttribute('class', 'rijg'); e.setAttribute('pointer-events', 'none'); for (const a in o) e.setAttribute(a, o[a]); return e; };
  const kopie = (v, o) => { const z = v.cloneNode(false); z.removeAttribute('stroke'); z.removeAttribute('stroke-width'); z.setAttribute('class', 'rijg'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const VAST = new Set(['keten', 'kast']);

  function rijg(svg) {
    if (!svg.firstElementChild || svg.querySelector('.rijg')) return;
    if (svg.id === 'kast') { svg.querySelectorAll('path').forEach((p, i) => { if (i !== 2) p.after(kopie(p, { fill: 'url(#k-staaf)' })); }); return; }
    [...svg.querySelectorAll('path, rect, circle, ellipse')].forEach((v, i) => {
      if (v.closest('[data-cijfer]:not(.halte)')) return; const kl = v.getAttribute('fill') || '', l = v.getAttribute('stroke'), dik = +v.getAttribute('stroke-width') || 0, soort = v.tagName; if (kl === 'transparent' || v.getAttribute('stroke-dasharray')) return;
      // een lijn is een snoer: een draad met kralen, elk met een lichtje
      if (kl === 'none') {
        if (dik < 4 || !l || soort !== 'path' && soort !== 'circle' || v.closest('.kaal')) return; const stap = (dik * 1.06).toFixed(2);
        const d = kopie(v, { stroke: l, 'stroke-width': Math.max(1.2, dik * .3) }), g = kopie(v, { stroke: '#fff', 'stroke-opacity': .62, 'stroke-width': dik * .32, 'stroke-dasharray': `0.01 ${stap}`, 'stroke-linecap': 'round', transform: `translate(${-dik * .14} ${-dik * .18})` });
        v.before(d); v.setAttribute('stroke-dasharray', `0.01 ${stap}`); v.setAttribute('stroke-linecap', 'round'); v.after(g); return;
      }
      if (kl.length === 9 || +v.getAttribute('fill-opacity')) return; const bb = v.getBBox(), klein = Math.min(bb.width, bb.height);
      if (soort === 'circle') { // een kraal
        if (klein < 7) return; const x = +v.getAttribute('cx'), y = +v.getAttribute('cy'), r = +v.getAttribute('r'), diep = v.previousElementSibling?.tagName === 'circle' && kl === D.DIEP; if (diep || kl === '#fbd8d5') return;
        v.after(maak('circle', { cx: x, cy: y, r, fill: 'url(#k-bol)' })); return;
      }
      if (klein < 9) return;
      const grond = i === 0 || soort === 'rect' && bb.width > svg.viewBox.baseVal.width * .9; v.after(kopie(v, { fill: `url(#${grond ? 'k-grond' : 'k-vlak'})` }));
      // de omtrek van een los vlak: een rij kraaltjes in dezelfde kleur, donkerder
      if (!grond && !dik && !VAST.has(svg.id) && klein > 26) { const o = kopie(v, { fill: 'none', stroke: kl, 'stroke-width': 5, 'stroke-dasharray': '0.01 5.6', 'stroke-linecap': 'round' }), s = kopie(v, { fill: 'none', stroke: '#40102c', 'stroke-opacity': .22, 'stroke-width': 5, 'stroke-dasharray': '0.01 5.6', 'stroke-linecap': 'round' }), g = kopie(v, { fill: 'none', stroke: '#fff', 'stroke-opacity': .7, 'stroke-width': 1.7, 'stroke-dasharray': '0.01 5.6', 'stroke-linecap': 'round', transform: 'translate(-.7 -.8)' }); v.nextElementSibling.after(o, s, g); }
    });
  }
  D.rijg = rijg;
  /* elke keer dat een tekening opnieuw is gemaakt; dit gebeurt nog voordat ze op het scherm komt */
  ['vat', 'kast', 'keten', 'fabriek', 'bloed', 'reis', 'uitslag', 'erf', 'winkel'].forEach(id => { const svg = D.$(id), k = new MutationObserver(() => { rijg(svg); k.takeRecords(); }); k.observe(svg, { childList: true }); });

  /* de rand: een geweven band met ruitjes in de vier kleuren van de letters */
  const KR = D.KRAAL, kl = [KR.A, KR.T, KR.C, KR.G], n = 6; let band = '';
  for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) { const a = Math.abs((i % 6) - 2.5) + Math.abs((j % 6) - 2.5), k = a < 1.6 ? '#fff8ec' : a < 3.2 ? kl[(Math.floor(i / 6) + Math.floor(j / 6)) % 4] : '#8f1d5e'; band += `<g transform="translate(${i * n} ${j * n})"><rect x=".3" y=".3" width="5.4" height="5.4" rx="1.9" fill="${k}"/><rect x="1.2" y="1.1" width="2" height="1.3" rx=".6" fill="#fff" fill-opacity=".6"/><rect x="1" y="4" width="4" height="1.3" rx=".6" fill="#40102c" fill-opacity=".16"/></g>`; }
  document.documentElement.style.setProperty('--kralenband', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144"><rect width="144" height="144" fill="#4d1235"/>${band}</svg>`)}")`);
  document.querySelectorAll('.plaat > svg').forEach(e => { const d = document.createElement('div'); d.className = 'kralenlijst'; e.before(d); d.append(e); });
})();
