/* De tekeningen als bankbiljet: fijne golflijnen die door elkaar lopen, rozetten in de munten, en een gegraveerde rand.
   De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt bewerk() er één keer langs. */
(function () {
  'use strict';
  const V = 2; let q = 71; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  // golflijnen die elkaar kruisen, zoals de drukker ze op geld zet tegen het namaken
  const golf = (kl, dik) => tegel(60, 36, (c, b, h) => { c.strokeStyle = kl; c.lineWidth = dik; for (const [f, a, t] of [[0, 5, 1], [Math.PI, 5, 1], [1.2, 2.5, 2]]) for (let y = -12; y < h + 12; y += 6) { c.beginPath(); for (let x = -1; x <= b + 1; x++) c.lineTo(x, y + a * Math.sin(x / b * 2 * Math.PI * t + f)); c.stroke(); } });
  const S = { wit: golf('rgb(255 255 255 / .34)', .7), inkt: golf('rgb(110 70 0 / .4)', .6), vaag: golf('rgb(60 80 60 / .2)', .6) };
  const rozet = (x, y, r0, r1, n, kl, dik, fase = 0) => { let d = ''; for (let i = 0; i <= 360; i++) { const a = i / 180 * Math.PI, r = (r0 + r1) / 2 + (r1 - r0) / 2 * Math.sin(n * a + fase); d += `${i ? 'L' : 'M'}${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}`; } return `<path d="${d}Z" fill="none" stroke="${kl}" stroke-width="${dik}"/>`; };
  const bloem = (x, y, r0, r1, n, kl, dik) => [0, 1, 2, 3].map(i => rozet(x, y, r0, r1, n, kl, dik, i * Math.PI / 2)).join('');
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="k-bol" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#12303a" stop-opacity=".25"/></linearGradient>${Object.keys(S).map(k => `<pattern id="k-${k}" width="60" height="36" patternUnits="userSpaceOnUse"><image href="${S[k]}" width="60" height="36"/></pattern>`).join('')}</defs></svg>`);
  // een laagje over een vorm heen: dezelfde vorm, zonder naam en zonder klikgedrag
  const kopie = (v, o) => { const z = v.cloneNode(false); [...z.attributes].forEach(({ name: a }) => { if (/^(id|stroke|stroke-width|tabindex|role|aria-.*|data-.*)$/.test(a)) z.removeAttribute(a); }); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'line') return 0; if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k.toLowerCase();
  // eerst alles meten, daarna pas tekenen: dat scheelt veel rekenwerk
  const vormen = svg => [...svg.querySelectorAll('path, rect, circle, ellipse')].filter(v => !v.closest('defs, clipPath') && !(+(v.getAttribute('opacity') || 1) < .6) && !v.getAttribute('stroke-dasharray')).map(v => ({ v, k: kleur(v.getAttribute('fill')), l: kleur(v.getAttribute('stroke')), w: +v.getAttribute('stroke-width') || 1, op: v.getAttribute('transform') || '', m: maat(v) }));
  const schuif = (op, x, y) => `translate(${x} ${y})${op}`;
  const LICHT = { '#ffcf3f': 'inkt', '#ffe28a': 'inkt', '#ece6d6': 'vaag', '#ffffff': '', '#fff': '' };
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return;
    vormen(svg).forEach(({ v, k, l, w, op, m }) => {
      if (!k) { if (l && w >= 3) v.after(kopie(v, { stroke: '#fff', 'stroke-opacity': .65, 'stroke-width': .9 })); return; }
      if (m < 9) return; const na = [], soort = k in LICHT ? LICHT[k] : 'wit';
      if (v.tagName === 'circle' && m > 40) { const x = +v.getAttribute('cx'), y = +v.getAttribute('cy'), r = m / 2, g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'kunst'); g.setAttribute('pointer-events', 'none'); g.innerHTML = bloem(x, y, r * .62, r * .93, 18, soort === 'inkt' ? '#6e4600' : '#fff', .7); na.push(kopie(v, { fill: 'url(#k-bol)' }), g); }
      else if (soort) na.push(kopie(v, { fill: `url(#k-${soort})` }));
      if (v.tagName === 'circle' && m <= 40) na.push(kopie(v, { fill: 'url(#k-bol)' })); if (m > 24 && !l && soort !== 'vaag' && v.tagName === 'rect') na.push(kopie(v, { fill: 'none', stroke: '#12303a', 'stroke-opacity': .5, 'stroke-width': 1 }));
      if (l) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  /* de rand van het biljet: gevlochten golven, met een rozet in elke hoek en een heel lichte rozet in het papier */
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, zetVar = (n, w) => document.documentElement.style.setProperty(n, w);
  const vlecht = i => { const p = f => { let d = ''; for (let x = 28; x <= 92; x += 2) d += `${x > 28 ? 'L' : 'M'}${x} ${(14 + 6.5 * Math.sin((x - 28) / 32 * 2 * Math.PI + f)).toFixed(1)}`; return d; }; return `<g transform="rotate(${i * 90} 60 60)"><path d="M0 2.500H120M0 25.500H120" stroke="#17705a" stroke-width="1.200"/>${[[0, '#17705a'], [2.1, '#9a4fb0'], [4.2, '#c98a00']].map(([f, k]) => `<path d="${p(f)}" fill="none" stroke="${k}" stroke-width="1.300"/>`).join('')}</g>`; };
  const hoek = (x, y) => `<rect x="${x - 14}" y="${y - 14}" width="28" height="28" fill="#f3f7ea"/><circle cx="${x}" cy="${y}" r="12.500" fill="#dff0dc"/>${bloem(x, y, 4, 12.5, 8, '#17705a', .8)}<circle cx="${x}" cy="${y}" r="3" fill="#ffcf3f" stroke="#17705a" stroke-width=".8"/>`;
  zetVar('--biljet', url(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><path d="M0 0H120V120H0ZM28 28V92H92V28Z" fill="#f3f7ea"/>${[0, 1, 2, 3].map(vlecht).join('')}${hoek(14, 14)}${hoek(106, 14)}${hoek(14, 106)}${hoek(106, 106)}</svg>`));
  zetVar('--watermerk', url(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><g opacity=".3">${bloem(150, 150, 95, 146, 24, '#9a4fb0', .5)}${bloem(150, 150, 50, 98, 16, '#17705a', .5)}${bloem(150, 150, 14, 52, 10, '#c98a00', .5)}</g></svg>`));
  document.querySelectorAll('svg[role]:not(.eindtoets svg)').forEach(e => { const d = document.createElement('div'); d.className = 'biljet'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); volg(e); });
})();
