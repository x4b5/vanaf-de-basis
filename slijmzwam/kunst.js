/* De tekeningen als kintsugi: wit porselein met haarscheurtjes in het glazuur, en de slijmzwam als de gouden naden waarmee in Japan gebroken servies wordt gelijmd.
   De tekencode zelf blijft gelijk. Zodra een tekening klaar is, loopt lijm() er één keer langs. Kleuren houden hun betekenis: goudgeel is slijmzwam, bruin voedsel, lila spoor. */
(function () {
  'use strict';
  const D = window.Teken, K = D.K, NS = 'http://www.w3.org/2000/svg', V = 2, klaar = {}, bak = {};
  document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs></defs></svg>');
  const defs = document.body.firstElementChild.firstElementChild;
  let q = 77; const kans = () => (q = q * 16807 % 2147483647) / 2147483647;
  const tegel = (m, f) => { const z = document.createElement('canvas'); z.width = z.height = m * V; const c = z.getContext('2d'); c.scale(V, V); f(c, m); z.m = m; return z; };
  const rondom = (m, x, y, r, f) => { for (const dx of [-m, 0, m]) for (const dy of [-m, 0, m]) if (x + dx > -r && x + dx < m + r && y + dy > -r && y + dy < m + r) f(x + dx, y + dy); };
  const wolk = (c, m, n, r0, k, a) => { for (let i = 0; i < n; i++) { const x = kans() * m, y = kans() * m, r = r0 * (.6 + kans() * .8), kl = k[i % k.length]; rondom(m, x, y, r, (X, Y) => { const g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgb(${kl} / ${a})`); g.addColorStop(1, `rgb(${kl} / 0)`); c.fillStyle = g; c.fillRect(X - r, Y - r, r * 2, r * 2); }); } };
  // haarscheurtjes: de grenzen tussen willekeurige punten, zoals glazuur echt barst
  const barst = (c, m, n, kl) => {
    const P = Array.from({ length: n }, () => [kans() * m, kans() * m]), s = 1.5, G = Math.round(m / s), naast = new Int16Array(G * G);
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { let b = 1e9, w = 0; P.forEach(([x, y], k) => { let dx = Math.abs(x - i * s), dy = Math.abs(y - j * s); dx = Math.min(dx, m - dx); dy = Math.min(dy, m - dy); const d = dx * dx + dy * dy; if (d < b) { b = d; w = k; } }); naast[j * G + i] = w; }
    c.fillStyle = kl; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const a = naast[j * G + i]; if (a !== naast[j * G + (i + 1) % G] || a !== naast[(j + 1) % G * G + i]) c.fillRect(i * s, j * s, .8, .8); }
  };
  const glazuur = (kl, scheur = '120 105 80 / .2') => bak[kl + scheur] ||= tegel(180, (c, m) => { c.fillStyle = kl; c.fillRect(0, 0, m, m); wolk(c, m, 12, 46, ['255 255 255', '90 110 105'], .065); if (scheur) barst(c, m, 22, `rgb(${scheur})`); });
  const goud = () => bak.goud ||= tegel(90, (c, m) => { c.fillStyle = '#f0b90f'; c.fillRect(0, 0, m, m); wolk(c, m, 26, 15, ['255 236 130', '196 128 0', '255 222 80'], .55); for (let i = 0; i < 260; i++) { c.fillStyle = kans() > .5 ? 'rgb(255 246 190 / .55)' : 'rgb(150 90 0 / .25)'; c.fillRect(kans() * m, kans() * m, .6 + kans(), .6); } });
  const lak = kl => bak['lak' + kl] ||= tegel(120, (c, m) => { c.fillStyle = kl; c.fillRect(0, 0, m, m); wolk(c, m, 9, 40, ['255 255 255', '10 0 30'], .13); for (let i = 0; i < 90; i++) { c.fillStyle = `rgb(255 240 220 / ${(.1 + kans() * .22).toFixed(2)})`; c.fillRect(kans() * m, kans() * m, .8, .8); } });
  // voor een canvas: s is hoeveel eenheden van de tekening één beeldpunt zijn
  const verf = (p, z, s = 1) => { const f = p.createPattern(z, 'repeat'); f.setTransform(new DOMMatrix().scale(s / V)); return f; };
  D.kunst = { glazuur, goud, lak, verf, lijm };

  /* het slijmnet als goudnaad: een lichte rand van lijm, een donkere kant, goud, en een lichtstreep over de dikke aders */
  D.slijmnet = (p, net, { dik = 13, t = 0, spoor = true, film = 1.6 } = {}) => {
    const { x, y, a, b, D: dikte, leeft, was } = net; p.lineCap = 'round'; p.lineJoin = 'round';
    if (spoor) { p.strokeStyle = '#e6def2'; p.lineWidth = net.gem * 1.05; p.beginPath(); for (let e = 0; e < net.m; e++) if (was[a[e]] && was[b[e]] && !net.dicht[a[e]] && !net.dicht[b[e]]) { p.moveTo(x[a[e]], y[a[e]]); p.lineTo(x[b[e]], y[b[e]]); } p.stroke(); }
    const lijn = (e, br, d = 0) => { p.lineWidth = br; p.beginPath(); p.moveTo(x[a[e]] - d, y[a[e]] - d); p.lineTo(x[b[e]] - d, y[b[e]] - d); p.stroke(); }, B = new Float32Array(net.m);
    for (let e = 0; e < net.m; e++) if (leeft[e]) B[e] = dik * Math.pow(dikte[e], .4) * (1 + .1 * Math.sin(t / 260 + x[a[e]] / 34 + y[a[e]] / 41));
    p.strokeStyle = '#f8e7a6'; for (let e = 0; e < net.m; e++) if (leeft[e]) lijn(e, B[e] * film + 3);
    p.strokeStyle = '#9a6400'; for (let e = 0; e < net.m; e++) if (leeft[e] && dikte[e] > .03) lijn(e, B[e] + 2.6, -.5);
    p.strokeStyle = verf(p, goud(), 1.4); for (let e = 0; e < net.m; e++) if (leeft[e]) lijn(e, B[e]);
    p.strokeStyle = 'rgb(255 250 214 / .85)'; for (let e = 0; e < net.m; e++) if (leeft[e] && B[e] > 5) lijn(e, B[e] * .2, B[e] * .2);
  };

  /* --- svg --- */
  const inSvg = (id, z) => { if (klaar[id]) return klaar[id]; defs.insertAdjacentHTML('beforeend', `<pattern id="${id}" width="${z.m}" height="${z.m}" patternUnits="userSpaceOnUse"><image href="${z.toDataURL()}" width="${z.m}" height="${z.m}"/></pattern>`); return klaar[id] = `url(#${id})`; };
  const naam = k => 'gl' + k.replace(/[^a-z0-9]/gi, '');
  const kopie = (e, o) => { const n = e.cloneNode(false); ['id', 'class'].forEach(a => n.removeAttribute(a)); n.setAttribute('class', 'naad'); n.setAttribute('pointer-events', 'none'); for (const a in o) n.setAttribute(a, o[a]); return n; };
  const kleur = k => k && k[0] === '#';
  const vulling = (v, m) => v === K.slijm ? inSvg('goud', goud()) : v === K.rand ? '#a87100' : v === K.muur ? inSvg('lak', lak(K.muur)) : [K.agar, '#fff', '#ffffff', K.film, '#d9cdef', K.spoor, '#e6def2'].includes(v) ? (m > 34 ? inSvg(naam(v), glazuur(v)) : v) : m > 12 ? inSvg(naam(v), glazuur(v, '')) : v;
  function lijm(svg) {
    if (svg.querySelector('.naad') || !svg.firstElementChild) return; svg.firstElementChild.classList.add('naad');
    svg.querySelectorAll('path, rect, circle, ellipse').forEach(e => {
      if (e.closest('[data-cijfer]') || e.closest('[data-stad]')) return; const v = e.getAttribute('fill'), l = e.getAttribute('stroke'), dik = Number(e.getAttribute('stroke-width') || 1), soort = e.tagName;
      const m = soort === 'circle' ? e.r.baseVal.value * 2 : soort === 'rect' ? Math.min(e.width.baseVal.value, e.height.baseVal.value) : 60;
      if (kleur(v)) { e.setAttribute('fill', vulling(v, m)); if (soort === 'circle' && m > 16) { const r = m / 2, x = e.cx.baseVal.value, y = e.cy.baseVal.value, p = document.createElementNS(NS, 'path'); Object.entries({ d: `M${x - r * .62} ${y - r * .1}A${r * .64} ${r * .64} 0 0 1 ${x + r * .05} ${y - r * .64}`, class: 'naad', fill: 'none', stroke: '#fff', 'stroke-opacity': .8, 'stroke-width': Math.max(1.4, r * .11), 'stroke-linecap': 'round', 'pointer-events': 'none' }).forEach(a => p.setAttribute(...a)); e.after(p); } }
      if (!kleur(l) || e.getAttribute('stroke-dasharray')) return;
      if (l === K.rand) e.setAttribute('stroke', '#a87100');
      if (l === K.slijm) { e.setAttribute('stroke', inSvg('goud', goud())); if (dik > 4 && v === 'none') e.after(kopie(e, { stroke: '#fffbe0', 'stroke-opacity': .85, 'stroke-width': dik * .16, transform: `translate(${-dik * .16} ${-dik * .2})` })); }
      if (l === K.muur && dik > 6) { e.before(kopie(e, { stroke: '#2a1f40', 'stroke-opacity': .25, transform: 'translate(1.5 4)' })); e.setAttribute('stroke', inSvg('lak', lak(K.muur))); e.after(kopie(e, { stroke: '#fff', 'stroke-opacity': .28, 'stroke-width': dik * .14, transform: `translate(${-dik * .2} ${-dik * .24})` })); }
    });
  }
  const oud = D.maat; D.maat = (svg, h) => { const b = oud(svg, h); if (b) queueMicrotask(() => lijm(svg)); return b; };

  /* de lijst: porselein dat op twee hoeken gebroken was en met goud is gelijmd */
  const css = document.documentElement.style; css.setProperty('--porselein', `url(${glazuur('#fbfaf5').toDataURL()}) 0 0 / 180px`);
  const naden = d => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260" fill="none" stroke-linejoin="round" stroke-linecap="round"><g stroke="#9a6400" stroke-width="4.6" transform="translate(.6 .9)">${d}</g><g stroke="#eeb617" stroke-width="3.4">${d}</g><g stroke="#fff3b8" stroke-width="1" transform="translate(-.6 -.7)">${d}</g></svg>`)}")`;
  css.setProperty('--naad1', naden('<path d="M120 0L108 9L103 22M108 9L96 12L88 24M0 74L9 82L22 84M196 0L203 10L200 24M0 178L10 172L24 176"/>'));
  css.setProperty('--naad2', naden('<path d="M260 138L251 146L238 149M251 146L249 158L237 164M132 260L139 250L137 237M56 260L61 251L72 247L74 236M260 214L250 208L236 211"/>'));
  document.querySelectorAll('.plaat:not(.schaal) > svg, .plaat > .doek, .plaat > canvas').forEach(e => { if (e.closest('.schaal')) return; const d = document.createElement('div'); d.className = 'porselein'; e.before(d); d.append(e); });
})();
