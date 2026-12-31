/* De tekeningen als pointillisme: alles is opgebouwd uit losse stipjes verf, die pas in je oog tot een kleur mengen. Ook de rand is geschilderd in stippen, in de tegenkleur.
   Rekenen en plaatsen blijven gelijk. De ondergrond is één keer geschilderd als doorzichtige laag stippen, die over de kleur van de hitte ligt. Een lijn waar je iets op afleest houdt een dichte kern. */
(function () {
  'use strict';
  const K = window.Korrel, NS = 'http://www.w3.org/2000/svg', V = 2;
  let q = 53; const kans = () => (q = q * 16807 % 2147483647) / 2147483647;
  /* stippen verdelen zonder klonten: elke nieuwe stip zoekt van een paar plekken de leegste */
  const strooi = (m, n) => { const P = []; for (let i = 0; i < n; i++) { let best = null, ver = -1; for (let j = 0; j < 7; j++) { const x = kans() * m, y = kans() * m; let d = 1e9; for (const [a, b] of P) { const dx = Math.min(Math.abs(a - x), m - Math.abs(a - x)), dy = Math.min(Math.abs(b - y), m - Math.abs(b - y)); d = Math.min(d, dx * dx + dy * dy); } if (d > ver) { ver = d; best = [x, y]; } } P.push(best); } return P; };
  const verf = (m, n, r, kleuren) => { const z = document.createElement('canvas'); z.width = z.height = m * V; const c = z.getContext('2d'); c.scale(V, V); strooi(m, n).forEach(([x, y], i) => { c.fillStyle = kleuren[Math.floor(kans() * kleuren.length)]; const s = r * (.75 + kans() * .5); for (const dx of [-m, 0, m]) for (const dy of [-m, 0, m]) { c.beginPath(); c.ellipse(x + dx, y + dy, s, s * .84, .6, 0, 7); c.fill(); } }); return z; };
  const TINT = ['rgb(255 255 255 / .5)', 'rgb(255 255 255 / .34)', 'rgb(255 214 120 / .42)', 'rgb(255 150 150 / .26)', 'rgb(120 150 255 / .26)', 'rgb(150 90 200 / .15)', 'rgb(110 200 190 / .22)'];
  const GROND = verf(170, 760, 2.7, TINT), ZACHT = verf(150, 420, 2.4, ['rgb(255 255 255 / .8)', 'rgb(255 214 140 / .3)', 'rgb(255 170 170 / .2)', 'rgb(150 175 255 / .18)', 'rgb(140 215 200 / .2)']), VLAK = verf(90, 330, 1.9, ['rgb(255 255 255 / .42)', 'rgb(255 255 255 / .22)', 'rgb(255 214 90 / .34)', 'rgb(40 10 90 / .16)', 'rgb(40 10 90 / .1)']);

  /* doeken: de kleur van de hitte met de stippen erover */
  const laag = new WeakMap();
  K.grond = (c, kleur, b, h, sterk = 1) => { let p = laag.get(c); if (!p) { p = c.createPattern(GROND, 'repeat'); p.setTransform(new DOMMatrix().scale(1 / V)); laag.set(c, p); } c.fillStyle = kleur; c.fillRect(0, 0, b, h); c.globalAlpha = sterk; c.fillStyle = p; c.fillRect(0, 0, b, h); c.globalAlpha = 1; };
  /* een korrel is een klodder verf: een lichte toets linksboven, een donkere rechtsonder */
  const bol = K.bol; K.bol = (c, x, y, r, vul, rand) => { bol(c, x, y, r, vul, rand); if (!vul || r < 4 || vul === '#fff') return; const a = c.globalAlpha; c.globalAlpha = a * .5; bol(c, x - r * .3, y - r * .34, r * .34, '#fff'); c.globalAlpha = a * .2; bol(c, x + r * .3, y + r * .36, r * .42, K.INKT); c.globalAlpha = a; };

  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[['v-zacht', ZACHT], ['v-vlak', VLAK]].map(([id, z]) => `<pattern id="${id}" width="${z.width / V}" height="${z.width / V}" patternUnits="userSpaceOnUse"><image href="${z.toDataURL()}" width="${z.width / V}" height="${z.width / V}"/></pattern>`).join('')}</defs></svg>`);
  const maak = (naam, o) => { const e = document.createElementNS(NS, naam); e.setAttribute('class', 'verf'); e.setAttribute('pointer-events', 'none'); for (const a in o) e.setAttribute(a, o[a]); return e; };
  const VERF = new Map(), tinten = k => { if (!VERF.has(k)) VERF.set(k, [K.meng(k, '#ffffff', .42), K.meng(k, '#ffd23f', .34), K.meng(k, k === K.INKT ? '#5b6cf0' : K.INKT, .3)]); return VERF.get(k); };
  function stippel(svg) {
    if (!svg.firstElementChild || svg.querySelector('.verf')) return; const [, , b, h] = svg.getAttribute('viewBox').split(' ').map(Number); let z = 7; const r = () => (z = z * 16807 % 2147483647) / 2147483647;
    svg.prepend(maak('rect', { width: b, height: h, fill: 'url(#v-zacht)' }));
    [...svg.querySelectorAll('path, rect, circle')].forEach(v => {
      if (v.classList.contains('verf')) return; const l = v.getAttribute('stroke'), dik = +v.getAttribute('stroke-width'), kl = v.getAttribute('fill');
      if (v.tagName === 'path') { // een dikke lijn: een dunne dichte kern, met toetsen verf eromheen
        if (dik < 5 || !l || v.getAttribute('stroke-dasharray') || v.getAttribute('opacity')) return; const n = v.getTotalLength(), T = ['', '', '', '']; for (let s = 0; s <= n; s += dik * .5) { const p = v.getPointAtLength(s), a = r() * 6.28, u = dik * .3; T[Math.floor(r() * 4)] += `M${(p.x + Math.cos(a) * u).toFixed(1)} ${(p.y + Math.sin(a) * u).toFixed(1)}h0`; }
        const g = maak('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-width': (dik * .8).toFixed(1) }); g.innerHTML = [l, ...tinten(l)].map((k, i) => T[i] ? `<path d="${T[i]}" stroke="${k}"/>` : '').join(''); v.after(g); v.setAttribute('stroke-width', dik * .7);
      } else if (v.tagName === 'rect') { if (!kl || kl === 'none' || kl === '#fff' || v.getAttribute('opacity')) return; const c = v.cloneNode(false); c.setAttribute('fill', 'url(#v-vlak)'); c.setAttribute('class', 'verf'); c.removeAttribute('stroke'); c.setAttribute('pointer-events', 'none'); v.after(c); }
      else { const R = +v.getAttribute('r'); if (R < 5 || kl === '#fff') return; const x = +v.getAttribute('cx'), y = +v.getAttribute('cy'), o = v.getAttribute('opacity') || 1; v.after(maak('circle', { cx: x - R * .3, cy: y - R * .34, r: R * .34, fill: '#fff', opacity: .55 * o }), maak('circle', { cx: x + R * .3, cy: y + R * .36, r: R * .4, fill: K.INKT, opacity: .18 * o })); }
    });
  }
  const doek = K.doek; K.doek = (svg, h) => { queueMicrotask(() => stippel(svg)); return doek(svg, h); };
  K.stippel = stippel;

  /* de geschilderde lijst: diepblauw en paars, met oranje en roze ertussen */
  const RAND = verf(150, 900, 2.6, ['#2b3f9e', '#34227a', '#4a5fd0', '#2b3f9e', '#5a2f9a', '#34227a', '#ff9a3d', '#e0508a', '#6f8df0', '#ffcf5a']);
  { const c = RAND.getContext('2d'); c.globalCompositeOperation = 'destination-over'; c.fillStyle = '#2a2470'; c.fillRect(0, 0, 150, 150); }
  document.documentElement.style.setProperty('--stiplijst', `url(${RAND.toDataURL()})`);
  document.querySelectorAll('.proef > svg, .proef > canvas, .diep-in > svg, #machine').forEach(e => { const d = document.createElement('div'); d.className = 'stiplijst'; e.before(d); d.append(e); });
})();
