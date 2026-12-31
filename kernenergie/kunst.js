/* De tekeningen als majolica: gekleurd glazuur tussen donkere lijnen, met fijne haarscheurtjes, in een rand van tegels.
   De kleuren houden hun betekenis. De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt bewerk() er één keer langs. */
(function () {
  'use strict';
  const V = 2; let q = 137; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  // glazuur: het vloeit niet overal even dik uit, en krijgt bij het afkoelen haarscheurtjes
  const glazuur = tegel(180, 180, (c, b, h) => { for (let i = 0; i < 34; i++) { const x = kans() * b, y = kans() * h, r = tussen(10, 34), kl = i % 2 ? '255 255 255' : '10 30 70'; door(c, b, h, () => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgb(${kl} / ${i % 2 ? .22 : .018})`); g.addColorStop(1, `rgb(${kl} / 0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }); }
    const p = Array.from({ length: 46 }, () => [kans() * b, kans() * h]), af = (u, v) => { let x = Math.abs(u[0] - v[0]), y = Math.abs(u[1] - v[1]); x = Math.min(x, b - x); y = Math.min(y, h - y); return x * x + y * y; }; const wie = new Uint8Array(b * 2 * h * 2); for (let y = 0; y < h * 2; y++) for (let x = 0; x < b * 2; x++) { let m = 1e9, w = 0; const q = [(x / 2 + 2 * Math.sin(y / h * 3.1416 * 3) + b) % b, (y / 2 + 2 * Math.sin(x / b * 3.1416 * 4) + h) % h]; p.forEach((z, i) => { const d = af(q, z); if (d < m) { m = d; w = i; } }); wie[y * b * 2 + x] = w; }
    c.fillStyle = 'rgb(16 33 63 / .15)'; for (let y = 0; y < h * 2; y++) for (let x = 0; x < b * 2; x++) { const w = wie[y * b * 2 + x]; if (w !== wie[y * b * 2 + (x + 1) % (b * 2)] || w !== wie[(y + 1) % (h * 2) * b * 2 + x]) c.fillRect(x / 2, y / 2, .5, .5); } });
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="k-dik" cx=".42" cy=".36" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".5" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#10213f" stop-opacity=".26"/></radialGradient><pattern id="k-glazuur" width="180" height="180" patternUnits="userSpaceOnUse"><image href="${glazuur}" width="180" height="180"/></pattern></defs></svg>`);
  // een laagje over een vorm heen: dezelfde vorm, zonder naam en zonder klikgedrag
  const kopie = (v, o) => { const z = v.cloneNode(false); [...z.attributes].forEach(({ name: a }) => { if (/^(id|stroke|stroke-width|tabindex|role|aria-.*|data-.*)$/.test(a)) z.removeAttribute(a); }); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'line') return 0; if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k.toLowerCase();
  // eerst alles meten, daarna pas tekenen: dat scheelt veel rekenwerk
  const vormen = svg => [...svg.querySelectorAll('path, rect, circle, ellipse')].filter(v => !v.closest('defs, clipPath') && !(+(v.getAttribute('opacity') || 1) < .6) && !v.getAttribute('stroke-dasharray')).map(v => ({ v, k: kleur(v.getAttribute('fill')), l: kleur(v.getAttribute('stroke')), w: +v.getAttribute('stroke-width') || 1, op: v.getAttribute('transform') || '', m: maat(v) }));
  const schuif = (op, x, y) => `translate(${x} ${y})${op}`;
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst') || svg.id === 'verloop') return; const al = vormen(svg), veel = al.length > 160;
    al.forEach(({ v, k, l, w, op, m }) => {
      if (v.closest('[data-cijfer] .bordje, .bordje') || (v.tagName === 'circle' && k === '#10213f')) return;
      if (!k) { if (l && w >= 5 && !veel) v.after(kopie(v, { fill: 'none', stroke: '#fff', 'stroke-opacity': .32, 'stroke-width': w * .22, transform: schuif(op, -w * .1, -w * .2) })); return; }
      if (m < 8) return; const wit = /^#f{3,6}$/.test(k), na = [];
      if (m > 22) na.push(kopie(v, { fill: 'url(#k-glazuur)' })); if (!wit && m < 170 && !(veel && m < 14)) na.push(kopie(v, { fill: 'url(#k-dik)' }));
      if (l && na.length) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  /* de tegelrand: oranje en blauwe bogen op crème, tegen een lijst van gebakken klei */
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const rij = i => `<g transform="rotate(${i * 90} 60 60)"><rect x="26" y="3" width="68" height="20" fill="#fff6ea"/>${[26, 43, 60, 77].map((x, j) => `<path d="M${x} 23A8.500 10 0 0 1 ${x + 17} 23Z" fill="${j % 2 ? '#2aa7e8' : '#ff7a1a'}" stroke="#10213f" stroke-width="1.300"/><path d="M${x + 4} 23A4.500 5 0 0 1 ${x + 13} 23Z" fill="#ffd23f" stroke="#10213f" stroke-width="1"/><path d="M${x - 5} 3A5 5.500 0 0 0 ${x + 5} 3Z" fill="#3fa66b" stroke="#10213f" stroke-width="1"/><path d="M${x + 5} 15.500Q${x + 7} 13.500 ${x + 9} 13.700" fill="none" stroke="#fff" stroke-width="1.200" stroke-linecap="round"/>`).join('')}<path d="M26 3H94M26 23H94" stroke="#10213f" stroke-width="1.300"/><path d="M0 1.500H120" stroke="#b9572c" stroke-width="3"/><path d="M26 25H94" stroke="#b9572c" stroke-width="3"/></g>`;
  const hoek = (x, y) => `<rect x="${x - 11.5}" y="${y - 11.5}" width="23" height="23" fill="#2aa7e8" stroke="#10213f" stroke-width="1.300"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M0 -2.500Q3.400 -6.500 0 -10Q-3.400 -6.500 0 -2.500Z" fill="${a % 90 ? '#fff6ea' : '#ffd23f'}" stroke="#10213f" stroke-width=".7" transform="translate(${x} ${y}) rotate(${a})"/>`).join('')}<circle cx="${x}" cy="${y}" r="3" fill="#ff7a1a" stroke="#10213f" stroke-width=".9"/>`;
  document.documentElement.style.setProperty('--tegelrand', url(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><path d="M0 0H120V120H0ZM26 26V94H94V26Z" fill="#c9693a"/>${[0, 1, 2, 3].map(rij).join('')}${hoek(14.5, 14.5)}${hoek(105.5, 14.5)}${hoek(14.5, 105.5)}${hoek(105.5, 105.5)}</svg>`));
  document.documentElement.style.setProperty('--glazuur', `url("${glazuur}")`);
  document.querySelectorAll('svg.tekening:not(.eindtoets svg), #kern').forEach(e => { const d = document.createElement('div'); d.className = 'majolica'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); if (e.tagName !== 'CANVAS') volg(e); });
})();
