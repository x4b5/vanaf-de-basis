/* De tekeningen als verluchte oorkonde: verf en bladgoud op perkament. Een zetel die meedoet krijgt een lakzegel, een lege zetel blijft open.
   De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt bewerk() er één keer langs. */
(function () {
  'use strict';
  const V = 2; let q = 113; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  const wolk = (c, b, h, n, kl, r0, r1) => { for (let i = 0; i < n; i++) { const x = kans() * b, y = kans() * h, r = tussen(r0, r1); door(c, b, h, () => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgb(${kl[0]} / ${kl[1]})`); g.addColorStop(1, `rgb(${kl[0]} / 0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }); } };
  const perkament = tegel(220, 220, (c, b, h) => { c.fillStyle = '#fbf4e0'; c.fillRect(0, 0, b, h); wolk(c, b, h, 12, ['255 255 255', .6], 24, 60); wolk(c, b, h, 9, ['222 188 120', .08], 24, 60); for (let i = 0; i < 1500; i++) { const x = kans() * b, y = kans() * h, l = tussen(1, 5), a = kans() * 7; c.strokeStyle = `rgb(150 110 50 / ${tussen(.05, .16)})`; c.lineWidth = .5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } });
  // dekkende verf die met een klein penseel is opgebracht
  const verf = tegel(120, 120, (c, b, h) => { wolk(c, b, h, 16, ['255 255 255', .2], 8, 24); wolk(c, b, h, 12, ['30 20 60', .12], 8, 22); for (let i = 0; i < 520; i++) { const x = kans() * b, y = kans() * h, l = tussen(5, 16); c.strokeStyle = kans() > .45 ? 'rgb(255 255 255 / .15)' : 'rgb(30 20 60 / .1)'; c.lineWidth = tussen(.5, 1.3); door(c, b, h, () => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + tussen(-1, 1), x + l, y); c.stroke(); }); } });
  // de ruitjes met gouden stippen die monniken achter hun figuren schilderden
  const ruit = tegel(14, 14, (c, b, h) => { c.strokeStyle = 'rgb(255 255 255 / .85)'; c.lineWidth = .9; c.beginPath(); c.moveTo(0, 0); c.lineTo(b, h); c.moveTo(b, 0); c.lineTo(0, h); c.stroke(); for (const [x, y] of [[0, 7], [14, 7], [7, 0], [7, 14]]) { c.fillStyle = '#d9a514'; c.beginPath(); c.arc(x, y, 1.1, 0, 7); c.fill(); } });
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="k-lak" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#f2606a"/><stop offset=".35" stop-color="#d3202f"/><stop offset="1" stop-color="#8f0f1c"/></radialGradient><pattern id="k-verf" width="120" height="120" patternUnits="userSpaceOnUse"><image href="${verf}" width="120" height="120"/></pattern><pattern id="k-ruit" width="14" height="14" patternUnits="userSpaceOnUse"><image href="${ruit}" width="14" height="14"/></pattern><pattern id="k-perkament" width="220" height="220" patternUnits="userSpaceOnUse"><image href="${perkament}" width="220" height="220"/></pattern></defs></svg>`);
  // een laagje over een vorm heen: dezelfde vorm, zonder naam en zonder klikgedrag
  const kopie = (v, o) => { const z = v.cloneNode(false); [...z.attributes].forEach(({ name: a }) => { if (/^(id|stroke|stroke-width|tabindex|role|aria-.*|data-.*)$/.test(a)) z.removeAttribute(a); }); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'line') return 0; if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k.toLowerCase();
  // eerst alles meten, daarna pas tekenen: dat scheelt veel rekenwerk
  const vormen = svg => [...svg.querySelectorAll('path, rect, circle, ellipse')].filter(v => !v.closest('defs, clipPath') && !(+(v.getAttribute('opacity') || 1) < .6) && !v.getAttribute('stroke-dasharray')).map(v => ({ v, k: kleur(v.getAttribute('fill')), l: kleur(v.getAttribute('stroke')), w: +v.getAttribute('stroke-width') || 1, op: v.getAttribute('transform') || '', m: maat(v) }));
  const schuif = (op, x, y) => `translate(${x} ${y})${op}`;
  const ster = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? .15 : .36; return [q * Math.cos(a), q * Math.sin(a)]; });
  const BLEEK = ['#d5f0eb', '#e8defa', '#fde6cf', '#fbf0c4', '#d9e6fb', '#f9dcec'];
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return;
    vormen(svg).forEach(({ v, k, l, w, op, m }) => {
      if (v.tagName === 'ellipse' && k === '#d3202f') { // het lakzegel: een ronde klodder met een ingedrukte ring
        const x = +v.getAttribute('cx'), y = +v.getAttribute('cy'), r = v.getAttribute('rx') / .86, p = v.nextElementSibling; v.removeAttribute('transform'); v.setAttribute('rx', r * 1.04); v.setAttribute('ry', r * 1.0); v.setAttribute('fill', 'url(#k-lak)');
        if (p && p.tagName === 'path') { p.setAttribute('d', `M${x - r * .56} ${y}a${r * .56} ${r * .56} 0 1 0 ${r * 1.12} 0a${r * .56} ${r * .56} 0 1 0 ${-r * 1.12} 0M${ster.map(([a, b]) => `${(x + a * r).toFixed(1)} ${(y + b * r).toFixed(1)}`).join('L')}Z`); p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#7a0a16'); p.setAttribute('class', 'kunst'); } return;
      }
      if (!k) return; if (k === '#f4fbf9') { if (m > 60) v.after(kopie(v, { fill: 'url(#k-perkament)' })); return; } if (m < 7) return; const wit = /^#f{3,6}$/.test(k), na = [];
      if (BLEEK.includes(k) && m > 60) na.push(kopie(v, { fill: 'url(#k-ruit)' })); else if (!wit && m > 7) na.push(kopie(v, { fill: 'url(#k-verf)' })); else return;
      if (l) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); else if (v.tagName === 'rect') na.push(kopie(v, { fill: 'none', stroke: '#1c2340', 'stroke-opacity': .65, 'stroke-width': .9 }));
      v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  /* de versierde rand: een rank met blaadjes en bessen, en bladgoud in de hoeken */
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, zetVar = (n, w) => document.documentElement.style.setProperty(n, w);
  const blad = (x, y, a, k) => `<path d="M0 0Q4 -5 10 0Q4 5 0 0Z" fill="${k}" stroke="#1c2340" stroke-width=".6" transform="translate(${x} ${y}) rotate(${a})"/>`;
  const rank = i => `<g transform="rotate(${i * 90} 70 70)"><path d="M30 15C38 3 42 3 50 15S62 27 70 15S82 3 90 15S102 27 110 15" fill="none" stroke="#2c7a4b" stroke-width="1.500"/>${blad(39, 7, 60, '#2f6fd0')}${blad(50, 15, -50, '#d3202f')}${blad(61, 23, -60, '#2f9e8f')}${blad(70, 15, 50, '#2f6fd0')}${blad(79, 7, 60, '#d3202f')}${blad(90, 15, -50, '#2f9e8f')}${blad(101, 23, -60, '#2f6fd0')}${[[45, 22], [55, 6], [85, 22], [95, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.900" fill="#e8b21c" stroke="#8a5f00" stroke-width=".5"/>`).join('')}<path d="M30 28.800H110" stroke="#c8920a" stroke-width="1.400"/><path d="M0 1H140" stroke="#c8920a" stroke-width="2"/></g>`;
  const hoek = (x, y) => `<rect x="${x - 13.5}" y="${y - 13.5}" width="27" height="27" rx="2" fill="url(#g)" stroke="#8a5f00"/>${[0, 90, 180, 270].map(a => `<path d="M0 0Q-5 -5 0 -10.500Q5 -5 0 0Z" fill="${a % 180 ? '#2f6fd0' : '#d3202f'}" stroke="#1c2340" stroke-width=".6" transform="translate(${x} ${y}) rotate(${a})"/>`).join('')}<circle cx="${x}" cy="${y}" r="2.600" fill="#fff6d8" stroke="#1c2340" stroke-width=".6"/>`;
  zetVar('--rank', url(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7d768"/><stop offset=".45" stop-color="#e0a816"/><stop offset=".6" stop-color="#ffeaa0"/><stop offset="1" stop-color="#cf940c"/></linearGradient></defs><path d="M0 0H140V140H0ZM30 30V110H110V30Z" fill="#fbf4e0"/>${[0, 1, 2, 3].map(rank).join('')}${hoek(14.5, 14.5)}${hoek(125.5, 14.5)}${hoek(14.5, 125.5)}${hoek(125.5, 125.5)}</svg>`));
  zetVar('--perkament', `url("${perkament}")`);
  document.querySelectorAll('svg[role]:not(.eindtoets svg)').forEach(e => { const d = document.createElement('div'); d.className = 'oorkonde'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); if (e.tagName !== 'CANVAS') volg(e); });
})();
