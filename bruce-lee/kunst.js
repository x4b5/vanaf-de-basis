/* De tekeningen met penseel en inkt op rijstpapier: lijnen die dikker en droger worden, kleur als dunne waterverf, bergen in de nevel achter de figuren en een rood stempel als handtekening.
   De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt penseel() er één keer langs. Balken en strepen houden hun precieze lengte. */
(function () {
  'use strict';
  const T = window.T, NS = 'http://www.w3.org/2000/svg', INKT = T.INKT, V = 2; let q = 97; const kans = () => (q = q * 16807 % 2147483647) / 2147483647;
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c); return z.toDataURL(); };
  const wolk = (c, n, aantal, k, sterk, r0) => { for (let i = 0; i < aantal; i++) { const x = kans() * n, y = kans() * n, r = r0 * (.5 + kans()); for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); g.addColorStop(0, `rgb(${k} / ${sterk})`); g.addColorStop(.5, `rgb(${k} / ${sterk * .45})`); g.addColorStop(1, `rgb(${k} / 0)`); c.fillStyle = g; c.fillRect(0, 0, n, n); } } };
  const was = tegel(200, 200, c => { wolk(c, 200, 12, '255 255 255', .28, 62); wolk(c, 200, 9, '120 70 20', .06, 56); for (let i = 0; i < 60; i++) { const x = kans() * 200, y = kans() * 200, l = 20 + kans() * 60; c.strokeStyle = `rgb(255 255 255 / ${.05 + kans() * .1})`; c.lineWidth = .6 + kans() * 2; for (const d of [0, -200]) { c.beginPath(); c.moveTo(x + d, y); c.lineTo(x + d + l, y - 2); c.stroke(); } } });
  const papier = tegel(180, 180, c => { for (let i = 0; i < 90; i++) { const x = kans() * 180, y = kans() * 180, a = kans() * 7, l = 5 + kans() * 16; c.strokeStyle = kans() > .5 ? `rgb(150 110 50 / ${.08 + kans() * .1})` : `rgb(255 255 255 / ${.4 + kans() * .4})`; c.lineWidth = .4 + kans() * .5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 + 3, y + Math.sin(a) * l * .5 - 2, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } });
  const droog = tegel(70, 70, c => { for (let i = 0; i < 70; i++) { c.strokeStyle = `rgb(255 248 227 / ${.18 + kans() * .5})`; c.lineWidth = .3 + kans() * .6; const x = kans() * 60, y = kans() * 70, l = 3 + kans() * 10; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l * .5, y + l); c.stroke(); } });
  const pat = (id, u, n) => `<pattern id="${id}" width="${n}" height="${n}" patternUnits="userSpaceOnUse"><image href="${u}" width="${n}" height="${n}"/></pattern>`;
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${pat('k-was', was, 200)}${pat('k-papier', papier, 180)}${pat('k-droog', droog, 70)}<linearGradient id="k-nevel" x2="0" y2="1"><stop offset="0" stop-color="#3b4a55" stop-opacity=".34"/><stop offset=".3" stop-color="#3b4a55" stop-opacity=".16"/><stop offset="1" stop-color="#3b4a55" stop-opacity="0"/></linearGradient></defs></svg>`);
  const maak = (naam, o) => { const e = document.createElementNS(NS, naam); e.setAttribute('class', 'penseel'); e.setAttribute('pointer-events', 'none'); for (const a in o) e.setAttribute(a, o[a]); return e; };
  const kopie = (v, o) => { const z = v.cloneNode(false); ['stroke', 'stroke-width', 'data-w', 'data-p', 'data-sleutel', 'tabindex', 'role', 'aria-label'].forEach(a => z.removeAttribute(a)); z.setAttribute('class', 'penseel'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  /* bergen: steile toppen zoals in Zuid-China, van achteren naar voren */
  const TOP = [[0, .3], [.07, .62], [.12, .95], [.17, .7], [.23, .4], [.3, .55], [.36, .36], [.46, .2], [.55, .34], [.62, .78], [.67, 1], [.72, .74], [.79, .5], [.86, .82], [.92, .6], [1, .35]];
  const berg = (b, y, h, schuif) => { let d = `M0 ${y}`, vx = 0, vy = y; TOP.forEach(([x, t], i) => { const X = x * b, Y = y - h * (schuif ? TOP[TOP.length - 1 - i][1] : t); d += i ? `C${(vx + (X - vx) * .4).toFixed(1)} ${vy.toFixed(1)} ${(X - (X - vx) * .35).toFixed(1)} ${Y.toFixed(1)} ${X.toFixed(1)} ${Y.toFixed(1)}` : `L0 ${Y.toFixed(1)}`; vx = X; vy = Y; }); return d + `L${b} ${y}Z`; };
  const MET_BERG = { waterplaat: 170, inchplaat: 190, reactieplaat: 170 };

  function penseel(svg) {
    if (!svg.firstElementChild || svg.querySelector('.penseel')) return; const b = svg.viewBox.baseVal.width;
    [...svg.querySelectorAll('path, rect, circle, line')].forEach((v, i) => {
      if (v.closest('defs')) return; const kl = v.getAttribute('fill') || 'none', l = v.getAttribute('stroke') || 'none', dik = +v.getAttribute('stroke-width') || 0, soort = v.tagName;
      if (i === 0) { const z = [kopie(v, { fill: 'url(#k-papier)' })], hoogte = MET_BERG[svg.id]; if (hoogte) { const grond = svg.querySelector(`rect[fill="${T.BLEEK}"]`), y = grond ? +grond.getAttribute('y') : 280; z.push(maak('path', { d: berg(b, y, hoogte, 1), fill: 'url(#k-nevel)', opacity: .6 }), maak('path', { d: berg(b, y, hoogte * .6, 0), fill: 'url(#k-nevel)' })); } v.after(...z); return; }
      const na = [];
      if (/^#/.test(kl) && kl !== T.WIT && kl !== T.VLAK && !v.getAttribute('fill-opacity') && !v.getAttribute('opacity')) { const w = v.getBBox(); if (Math.min(w.width, w.height) > 5) na.push(kopie(v, { fill: `url(#${kl === INKT ? 'k-droog' : 'k-was'})`, stroke: 'none' })); }
      if (l !== 'none' && dik >= 2 && !v.getAttribute('stroke-dasharray')) {
        if (l === INKT) { if (na.length) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': dik })); // een tweede haal, net ernaast en met onderbrekingen: zo wordt de lijn dikker en dunner
          if (soort !== 'rect') na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': dik * (dik > 9 ? .82 : .7), 'stroke-dasharray': '34 15 58 9 21 26', transform: `translate(${dik > 9 ? 1.6 : .9} ${dik > 9 ? 1.3 : .8})` })); if (dik > 3) na.push(kopie(v, { fill: 'none', stroke: 'url(#k-droog)', 'stroke-width': dik })); }
        else if (dik > 5) na.push(kopie(v, { fill: 'none', stroke: 'url(#k-was)', 'stroke-width': dik }));
      }
      v.after(...na);
    });
  }
  const zet = T.zet; T.zet = (id, f) => zet(id, b => { queueMicrotask(() => penseel(T.$(id))); return f(b); });

  /* de rand: vier halen met een brede kwast, en een stempel met het teken voor water */
  const rand = tegel(240, 240, c => { const haal = (x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; for (let i = 0; i < 30; i++) { const o = (i / 29 - .5) * 7.5, a = kans() * .05, z = 1 - kans() * (Math.abs(o) > 2.4 ? .22 : .05); c.strokeStyle = `rgb(26 21 18 / ${.45 + kans() * .5})`; c.lineWidth = .35 + kans() * .55; c.beginPath(); c.moveTo(x0 + dx * a + nx * o, y0 + dy * a + ny * o); c.quadraticCurveTo(x0 + dx / 2 + nx * (o + 1.2), y0 + dy / 2 + ny * (o + 1.2), x0 + dx * z + nx * o, y0 + dy * z + ny * o); c.stroke(); } }; haal(3, 9, 238, 8); haal(231, 3, 232, 238); haal(237, 231, 4, 232); haal(8, 236, 9, 4); });
  const stempel = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M3 4L37 2.500L38 36.500L2.500 38Z" fill="#c9302a" stroke="#c9302a" stroke-width="2" stroke-linejoin="round"/><g fill="none" stroke="#fff8e3" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7V32.500Q18.500 33.500 15.500 31.500"/><path d="M8 15H16Q14.500 24 7.500 29"/><path d="M31.500 11.500Q27.500 16 22.500 18.500M21.500 16.500Q25.500 25.500 33 29.500"/></g></svg>`;
  const st = document.documentElement.style; st.setProperty('--kwastrand', `url("${rand}")`); st.setProperty('--rijstpapier', `url("${papier}")`); st.setProperty('--stempel', `url("data:image/svg+xml,${encodeURIComponent(stempel)}")`);
  document.querySelectorAll('.plaat > svg').forEach(e => { const d = document.createElement('div'); d.className = 'rijstlijst'; e.before(d); d.append(e); });
})();
