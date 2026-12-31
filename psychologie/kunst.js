/* De tekeningen als scheurcollage: gekleurd papier dat met de hand is gescheurd, zodat de witte kern van het papier langs de rand te zien is.
   De precieze rand van een balk of stip blijft de gekleurde vorm zelf. Bij de lampen, de kleurwoorden en de kamer blijft het beeld vlak, want daar meet de lezer zichzelf.
   De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt bewerk() er één keer langs. */
(function () {
  'use strict';
  const V = 2; let q = 97; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  // papier met vezels, een paar vouwen en verfstreken
  const papier = tegel(200, 200, (c, b, h) => { c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = kans() * b, y = kans() * h, r = tussen(16, 44), wit = i % 3; door(c, b, h, () => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, wit ? 'rgb(255 255 255 / .17)' : 'rgb(10 20 30 / .035)'); g.addColorStop(1, wit ? 'rgb(255 255 255 / 0)' : 'rgb(10 20 30 / 0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }); } for (let i = 0; i < 620; i++) { const x = kans() * b, y = kans() * h, a = kans() * 7, l = tussen(2, 8), u = tussen(-2, 2); door(c, b, h, () => { c.strokeStyle = kans() > .35 ? 'rgb(255 255 255 / .28)' : 'rgb(10 20 30 / .13)'; c.lineWidth = tussen(.4, .8); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l / 2 + u, y + Math.sin(a) * l / 2, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }); } });
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="k-papier" width="200" height="200" patternUnits="userSpaceOnUse"><image href="${papier}" width="200" height="200"/></pattern></defs></svg>`);
  // een laagje over een vorm heen: dezelfde vorm, zonder naam en zonder klikgedrag
  const kopie = (v, o) => { const z = v.cloneNode(false); [...z.attributes].forEach(({ name: a }) => { if (/^(id|stroke|stroke-width|tabindex|role|aria-.*|data-.*)$/.test(a)) z.removeAttribute(a); }); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'line') return 0; if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k.toLowerCase();
  // eerst alles meten, daarna pas tekenen: dat scheelt veel rekenwerk
  const vormen = svg => [...svg.querySelectorAll('path, rect, circle, ellipse')].filter(v => !v.closest('defs, clipPath') && !(+(v.getAttribute('opacity') || 1) < .6) && !v.getAttribute('stroke-dasharray')).map(v => ({ v, k: kleur(v.getAttribute('fill')), l: kleur(v.getAttribute('stroke')), w: +v.getAttribute('stroke-width') || 1, op: v.getAttribute('transform') || '', m: maat(v) }));
  const schuif = (op, x, y) => `translate(${x} ${y})${op}`;
  // loopt langs de rand van een vorm en scheurt die: elk punt gaat een beetje naar buiten, de ene keer meer dan de andere
  const reken = (v, m) => { let lang; try { lang = v.getTotalLength(); } catch { return ''; } if (!lang) return ''; const n = Math.min(240, Math.max(20, Math.round(lang / 4))), p = []; for (let i = 0; i < n; i++) { const a = v.getPointAtLength(i / n * lang); p.push([a.x, a.y]); }
    let o = 0; p.forEach((a, i) => { const b = p[(i + 1) % n]; o += a[0] * b[1] - b[0] * a[1]; }); const s = o > 0 ? 1 : -1; let ruim = 2; const top = Math.min(4.5, 1.6 + m / 40);
    return 'M' + p.map((a, i) => { const e = p[(i + n - 1) % n], b = p[(i + 1) % n], dx = b[0] - e[0], dy = b[1] - e[1], l = Math.hypot(dx, dy) || 1; ruim += tussen(-1.3, 1.3); ruim = Math.max(.7, Math.min(top, ruim)); return `${(a[0] + s * dy / l * ruim).toFixed(1)} ${(a[1] - s * dx / l * ruim).toFixed(1)}`; }).join('L') + 'Z'; };
  // dezelfde vorm houdt dezelfde scheur, ook als de tekening opnieuw wordt gemaakt
  const kast = new Map(), scheur = (v, m) => { const s = v.tagName + ['d', 'x', 'y', 'width', 'height', 'rx', 'cx', 'cy', 'r', 'ry'].map(a => v.getAttribute(a) || '').join(); if (!kast.has(s)) { if (kast.size > 900) kast.clear(); kast.set(s, reken(v, m)); } return kast.get(s); };
  const los = d => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); for (const a in d) e.setAttribute(a, d[a]); e.setAttribute('class', 'kunst'); e.setAttribute('pointer-events', 'none'); return e; };
  const KAAL = ['stroop-plaat', 'lampen', 'kamerplaat', 'knipplaat'];
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst') || KAAL.includes(svg.id)) return; const al = vormen(svg), veel = al.length > 70;
    al.map((q, i) => ({ ...q, d: i && q.k && q.m > 13 && !veel && !(svg.id === 'gezichtplaat' && q.m < 40) ? scheur(q.v, q.m) : '' })).forEach(({ v, k, l, w, op, m, d }, i) => {
      if (i === 0) { v.after(kopie(v, { fill: 'url(#k-papier)' })); return; } if (!k || m < 10) return; const na = [];
      if (d) v.before(los({ d, fill: '#16303a', 'fill-opacity': .22, transform: schuif(op, 1.3, 2.4) }), los({ d, fill: '#fffdf6', transform: op }));
      na.push(kopie(v, { fill: 'url(#k-papier)' })); if (l) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  /* de rand: gescheurde stroken gekleurd papier die over elkaar geplakt zijn */
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const rafel = (x0, x1, y, sp) => { let d = ''; const n = Math.round((x1 - x0) / 4); for (let i = 0; i <= n; i++) d += `L${(x0 + (x1 - x0) * i / n).toFixed(1)} ${(y + (i && i < n ? tussen(-sp, sp) : 0)).toFixed(1)}`; return d; };
  const strook = (x0, x1, h, k, dr) => `<g transform="rotate(${dr} 120 120)"><path d="M${x0} 0${rafel(x0, x1, h + 2.4, 1.5)}V0Z" fill="#16303a" fill-opacity=".25"/><path d="M${x0} 0${rafel(x0, x1, h + .6, 1.3)}V0Z" fill="#fffdf6"/><path d="M${x0} 0${rafel(x0, x1, h - 2.2, 1.1)}V0Z" fill="${k}"/></g>`;
  const K = ['#f0b02a', '#2f6fde', '#ef7f63', '#23a08a', '#8347cf', '#f7c9d6'];
  document.documentElement.style.setProperty('--stroken', url(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240">${[0, 1, 2, 3].map(i => strook(30, 128, 21, K[i % 6], i * 90) + strook(118, 210, 18, K[(i + 3) % 6], i * 90)).join('')}${[0, 1, 2, 3].map(i => strook(0, 34, 23, K[(i * 2 + 5) % 6], i * 90)).join('')}</svg>`));
  document.querySelectorAll('svg[role]:not(.eindtoets svg)').forEach(e => { const d = document.createElement('div'); d.className = 'collage'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); volg(e); });
})();
