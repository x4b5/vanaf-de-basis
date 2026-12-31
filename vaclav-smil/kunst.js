/* De tekeningen als een doos met stalen: elke kleur is het materiaal zelf. Cement is beton met steentjes, staal is geborsteld, hout heeft een nerf, diesel is een dikke vloeistof.
   De maten blijven precies gelijk, want hier is alles op schaal. De tekencode zelf blijft gelijk. */
(function () {
  'use strict';
  const V = 2; let q = 109; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  const lijnen = (c, n, f) => { for (let i = 0; i < n; i++) f(i); }, vlek = (c, b, h, n, kl, r0, r1) => lijnen(c, n, () => { const x = kans() * b, y = kans() * h, r = tussen(r0, r1), k = kl[kans() * kl.length | 0]; door(c, b, h, () => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgb(${k})`); g.addColorStop(1, `rgb(${k.replace(/\/.*/, '/ 0')})`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }); });
  const steen = (c, x, y, r, k) => { const n = 6 + (kans() * 3 | 0), a0 = kans() * 7, p = Array.from({ length: n }, (_, i) => [x + Math.cos(a0 + i / n * 6.283) * r * tussen(.7, 1.1), y + Math.sin(a0 + i / n * 6.283) * r * tussen(.6, 1)]); return () => { c.fillStyle = k; c.beginPath(); p.forEach(q => c.lineTo(...q)); c.fill(); }; };
  // bij elk materiaal hoort een tegel van 120 bij 120
  const B = {
    cement: (c, b, h) => { vlek(c, b, h, 12, ['255 255 255 / .22', '40 50 55 / .12'], 14, 34); lijnen(c, 3200, () => { c.fillStyle = kans() > .5 ? `rgb(255 255 255 / ${tussen(.1, .4)})` : `rgb(30 40 45 / ${tussen(.06, .24)})`; const m = tussen(.4, 1.2); c.fillRect(kans() * b, kans() * h, m, m); }); lijnen(c, 34, i => { const s = steen(c, kans() * b, kans() * h, tussen(1.5, 5), ['#8d979b', '#c9cfcf', '#d8cfc0', '#77838a', '#b8aa97'][i % 5]); door(c, b, h, s); }); },
    staal: (c, b, h) => { for (let y = 0; y < h; y += .5) { const z = .5 * Math.sin(y / h * 6.283) + .3 * Math.sin(y / h * 6.283 * 3 + 1); c.fillStyle = z > 0 ? `rgb(255 255 255 / ${z * .3})` : `rgb(10 30 50 / ${-z * .22})`; c.fillRect(0, y, b, .5); } lijnen(c, 420, () => { const x = kans() * b, y = kans() * h, l = tussen(14, 60); door(c, b, h, () => { c.fillStyle = kans() > .45 ? 'rgb(255 255 255 / .2)' : 'rgb(10 30 50 / .16)'; c.fillRect(x, y, l, .5); }); }); },
    kunststof: (c, b, h) => { for (let y = 5; y < h; y += 10) for (let x = 5 + (y - 5) / 10 % 2 * 5; x < b + 5; x += 10) door(c, b, h, () => { c.fillStyle = 'rgb(120 10 60 / .2)'; c.beginPath(); c.arc(x + .5, y + .8, 3, 0, 7); c.fill(); c.fillStyle = 'rgb(255 190 222 / .9)'; c.beginPath(); c.arc(x, y, 2.8, 0, 7); c.fill(); c.fillStyle = 'rgb(255 255 255 / .85)'; c.beginPath(); c.arc(x - .9, y - 1, .9, 0, 7); c.fill(); }); },
    ammoniak: (c, b, h) => lijnen(c, 520, () => { const x = kans() * b, y = kans() * h, r = tussen(1.4, 2.8); door(c, b, h, () => { c.fillStyle = 'rgb(0 60 52 / .2)'; c.beginPath(); c.arc(x + .5, y + .7, r, 0, 7); c.fill(); c.fillStyle = 'rgb(74 190 172 / .75)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = 'rgb(255 255 255 / .6)'; c.beginPath(); c.arc(x - r * .3, y - r * .35, r * .3, 0, 7); c.fill(); }); }),
    hout: (c, b, h) => { for (let y = -6; y < h + 6; y += 2.4) { const a = tussen(.1, .34), o = tussen(-.5, .5); c.strokeStyle = kans() > .4 ? `rgb(24 60 14 / ${a})` : `rgb(230 255 200 / ${a})`; c.lineWidth = tussen(.5, 1.3); c.beginPath(); for (let x = 0; x <= b; x += 4) c.lineTo(x, y + o + 3 * Math.sin(x / b * 6.283) + 1.4 * Math.sin(x / b * 12.566 + 1)); c.stroke(); } },
    kolen: (c, b, h) => { lijnen(c, 190, i => { const x = kans() * b, y = kans() * h, r = tussen(4, 11), s = steen(c, x, y, r, ['rgb(255 255 255 / .1)', 'rgb(0 0 0 / .26)', 'rgb(170 200 220 / .16)', 'rgb(0 0 0 / .18)'][i % 4]); door(c, b, h, s); }); },
    diesel: (c, b, h) => { vlek(c, b, h, 12, ['255 214 110 / .4', '110 40 0 / .16'], 14, 34); for (let i = 0; i < 9; i++) { const y0 = i * h / 9, a = tussen(4, 9), f = kans() * 6; c.strokeStyle = i % 2 ? 'rgb(255 232 160 / .38)' : 'rgb(110 40 0 / .15)'; c.lineWidth = tussen(1.5, 4); for (const d of [-h, 0, h]) { c.beginPath(); for (let x = 0; x <= b; x += 3) c.lineTo(x, y0 + d + a * Math.sin(x / b * 6.283 + f)); c.stroke(); } } },
    gas: (c, b, h) => { vlek(c, b, h, 26, ['255 255 255 / .3', '50 10 110 / .15'], 10, 30); },
    zon: (c, b, h) => { lijnen(c, 420, i => { const x = kans() * b, y = kans() * h, s = steen(c, x, y, tussen(2.5, 7), ['rgb(255 255 220 / .2)', 'rgb(200 110 0 / .12)', 'rgb(255 236 120 / .26)'][i % 3]); door(c, b, h, s); }); },
    wind: (c, b, h) => { for (let i = 0; i < 10; i++) { const y0 = i * h / 10, f = kans() * 6; c.strokeStyle = i % 3 ? 'rgb(255 255 255 / .42)' : 'rgb(0 40 100 / .15)'; c.lineWidth = tussen(.8, 2.2); for (const d of [-h, 0, h]) { c.beginPath(); for (let x = 0; x <= b; x += 3) c.lineTo(x, y0 + d + 7 * Math.sin(x / b * 6.283 + f)); c.stroke(); } } }
  };
  const KL = { '#a9b2b6': 'cement', '#4d7d99': 'staal', '#e77fae': 'kunststof', '#1fa08f': 'ammoniak', '#4d9a3a': 'hout', '#39424a': 'kolen', '#d9761a': 'diesel', '#7a4fb5': 'gas', '#f5b400': 'zon', '#2f8fd0': 'wind' };
  const S = {}; for (const k in B) S[k] = tegel(120, 120, B[k]);
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="k-bol" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset=".75" stop-color="#14262f" stop-opacity="0"/><stop offset="1" stop-color="#14262f" stop-opacity=".22"/></linearGradient>${Object.keys(S).map(k => `<pattern id="k-${k}" width="120" height="120" patternUnits="userSpaceOnUse"><image href="${S[k]}" width="120" height="120"/></pattern><pattern id="k-${k}-k" width="120" height="120" patternUnits="userSpaceOnUse" patternTransform="scale(.5)"><image href="${S[k]}" width="120" height="120"/></pattern>`).join('')}</defs></svg>`);
  // een laagje over een vorm heen: dezelfde vorm, zonder naam en zonder klikgedrag
  const kopie = (v, o) => { const z = v.cloneNode(false); [...z.attributes].forEach(({ name: a }) => { if (/^(id|stroke|stroke-width|tabindex|role|aria-.*|data-.*)$/.test(a)) z.removeAttribute(a); }); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'line') return 0; if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k.toLowerCase();
  // eerst alles meten, daarna pas tekenen: dat scheelt veel rekenwerk
  const vormen = svg => [...svg.querySelectorAll('path, rect, circle, ellipse')].filter(v => !v.closest('defs, clipPath') && !(+(v.getAttribute('opacity') || 1) < .6) && !v.getAttribute('stroke-dasharray')).map(v => ({ v, k: kleur(v.getAttribute('fill')), l: kleur(v.getAttribute('stroke')), w: +v.getAttribute('stroke-width') || 1, op: v.getAttribute('transform') || '', m: maat(v) }));
  const schuif = (op, x, y) => `translate(${x} ${y})${op}`;
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return;
    vormen(svg).forEach(({ v, k, l, w, op, m }) => {
      const stof = KL[k]; if (!k) { const s = KL[l]; if (s && w >= 3) { v.before(kopie(v, { stroke: '#14262f', 'stroke-opacity': .18, 'stroke-width': w, transform: schuif(op, 1, 2) })); v.after(kopie(v, { stroke: `url(#k-${s}-k)`, 'stroke-width': w })); } return; }
      if (!stof || m < 5) return; const na = [kopie(v, { fill: `url(#k-${stof}${m < 34 ? '-k' : ''})` })], half = v.getAttribute('fill-opacity');
      if (!half && m > 8) { v.before(kopie(v, { fill: '#14262f', 'fill-opacity': .2, transform: schuif(op, 1.4, 2.4) })); na.push(kopie(v, { fill: 'url(#k-bol)' })); }
      if (l) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  /* de stalendoos: een lijst van gegoten beton met in elke hoek een stalen bout */
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, bout = (x, y) => `<circle cx="${x + .6}" cy="${y + 1}" r="5.600" fill="#14262f" fill-opacity=".35"/><circle cx="${x}" cy="${y}" r="5" fill="#8fb0c2" stroke="#2f5468" stroke-width=".8"/><path d="M${x - 2.6} ${y}L${x - 1.3} ${y - 2.3}H${x + 1.3}L${x + 2.6} ${y}L${x + 1.3} ${y + 2.3}H${x - 1.3}Z" fill="#2f5468"/><path d="M${x - 3.8} ${y - 1.5}A4 4 0 0 1 ${x - .5} ${y - 4}" fill="none" stroke="#fff" stroke-width=".9"/>`;
  document.documentElement.style.setProperty('--beton', `url("${S.cement}")`);
  document.documentElement.style.setProperty('--bouten', url(`<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60">${bout(9, 9)}${bout(51, 9)}${bout(9, 51)}${bout(51, 51)}</svg>`));
  document.querySelectorAll('svg[role]:not(.eindtoets svg)').forEach(e => { const d = document.createElement('div'); d.className = 'stalendoos'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); volg(e); });
})();
