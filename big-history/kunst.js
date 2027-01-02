/* De tekeningen als agaat: doorgezaagde en gepolijste steen, met banden die in miljoenen jaren laag voor laag zijn gegroeid.
   De lijst heeft acht banden in de vaste kleuren van de acht drempels. De tekencode zelf blijft gelijk. */
(function () {
  'use strict';
  const V = 2; let q = 181; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  // banden: hoogtelijnen van een golvend vlak dat aan de randen precies doorloopt
  const agaat = (a, d) => tegel(160, 160, (c, b, h) => { const g = (x, y) => Math.sin(x) * 1.3 + Math.sin(y + 1.4 * Math.sin(x + .6)) * 1.5 + .5 * Math.sin(2 * x + y + 2) + .35 * Math.sin(3 * y - x); for (let x = 0; x < b; x++) for (let y = 0; y < h; y++) { const f = g(x / b * 6.2832, y / h * 6.2832) * 3.1, n = Math.floor(f), t = f - n, s = Math.sin(n * 12.9898) * 43758.5453, r = s - Math.floor(s), rand = Math.min(1, Math.min(t, 1 - t) * 5); c.fillStyle = r > .5 ? `rgb(255 255 255 / ${(a * (r - .35) * rand).toFixed(3)})` : `rgb(42 20 32 / ${(d * (.6 - r) * rand).toFixed(3)})`; c.fillRect(x, y, 1, 1); } });
  const band = agaat(.72, .3);
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="k-glans" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".3" stop-color="#fff" stop-opacity=".06"/><stop offset=".7" stop-color="#2a1420" stop-opacity="0"/><stop offset="1" stop-color="#2a1420" stop-opacity=".2"/></linearGradient><pattern id="k-agaat" width="160" height="160" patternUnits="userSpaceOnUse"><image href="${band}" width="160" height="160"/></pattern><pattern id="k-agaatk" width="160" height="160" patternUnits="userSpaceOnUse" patternTransform="scale(.42)"><image href="${band}" width="160" height="160"/></pattern></defs></svg>`);
  // een laagje over een vorm heen: dezelfde vorm, zonder naam en zonder klikgedrag
  const kopie = (v, o) => { const z = v.cloneNode(false); [...z.attributes].forEach(({ name: a }) => { if (/^(id|stroke|stroke-width|tabindex|role|aria-.*|data-.*)$/.test(a)) z.removeAttribute(a); }); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'line') return 0; if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k.toLowerCase();
  // eerst alles meten, daarna pas tekenen: dat scheelt veel rekenwerk
  const vormen = svg => [...svg.querySelectorAll('path, rect, circle, ellipse')].filter(v => !v.closest('defs, clipPath') && !(+(v.getAttribute('opacity') || 1) < .6) && !v.getAttribute('stroke-dasharray')).map(v => ({ v, k: kleur(v.getAttribute('fill')), l: v.getAttribute('stroke-width') === '0' ? '' : kleur(v.getAttribute('stroke')), w: +v.getAttribute('stroke-width') || 1, op: v.getAttribute('transform') || '', m: maat(v) }));
  const schuif = (op, x, y) => `translate(${x} ${y})${op}`;
  const KAAL = ['#fffaf4', '#e4e4fa', '#2a1420', '#d4e4f7'];
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst')) return; const al = vormen(svg), veel = al.length > 170;
    al.forEach(({ v, k, l, w, op, m }) => {
      if (!k || v.closest('.bordje') || m < 8 || /^#f{3,6}$/.test(k) || KAAL.includes(k) || (v.tagName === 'rect' && m > 90 && +v.getAttribute('width') > 200 && ['#e4e4fa', '#d4e4f7', '#e3e3fa', '#d3e3f7'].some(z => [1, 3, 5].every(i => Math.abs(parseInt(z.slice(i, i + 2), 16) - parseInt(k.slice(i, i + 2), 16)) < 14)))) return; const na = []; // grote achtergronden blijven effen
      if (m < 260 && !(v.tagName === 'circle' && m < 34)) na.push(kopie(v, { fill: `url(#k-agaat${m < 34 ? 'k' : ''})` })); if (m < 260 && !veel) na.push(kopie(v, { fill: 'url(#k-glans)' }));
      if (l && na.length) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w })); v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, zetVar = (n, w) => document.documentElement.style.setProperty(n, w);
  /* de lijst: een plak agaat met acht banden, van de oerknal buiten tot de moderne tijd binnen */
  const ban = ['#ffd23f', '#ff8a2b', '#d8334a', '#8f5d3b', '#3f9d4f', '#2f6fd0', '#17a394', '#7d3cc4'].map((k, i) => { const r = 2.6 + i * 2.5; return `<rect x="${r}" y="${r}" width="${100 - 2 * r}" height="${100 - 2 * r}" rx="${14 - i * 1.300}" fill="none" stroke="${k}" stroke-width="2.700"/><rect x="${r - .9}" y="${r - .9}" width="${101.800 - 2 * r}" height="${101.800 - 2 * r}" rx="${14.800 - i * 1.300}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".6"/>`; }).join('');
  zetVar('--plak', url(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">${ban}<rect x=".8" y=".8" width="98.400" height="98.400" rx="15" fill="none" stroke="#2a1420" stroke-width="1.200"/><rect x="21.500" y="21.500" width="57" height="57" rx="3" fill="none" stroke="#2a1420" stroke-width="1.200"/></svg>`));
  document.querySelectorAll('svg[role]:not(.eindtoets svg), canvas[role]').forEach(e => { const d = document.createElement('div'); d.className = 'agaat'; d.style.cssText = e.style.marginTop ? 'margin-top:' + e.style.marginTop : ''; e.style.marginTop = 0; e.before(d); d.append(e); if (e.tagName === 'svg') volg(e); });
})();
