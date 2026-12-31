/* De tekeningen als draadkunst: een bord met koperen spijkertjes, waar garen omheen gespannen is. Dat past bij de vaste beeldspraak: een herinnering is een draad tussen twee knopen.
   De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt bewerk() er één keer langs. */
(function () {
  'use strict';
  const V = 2; let q = 73; const kans = () => (q = q * 16807 % 2147483647) / 2147483647, tussen = (a, b) => a + kans() * (b - a);
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * V; z.height = h * V; const c = z.getContext('2d'); c.scale(V, V); f(c, b, h); return z.toDataURL(); };
  // tekent iets ook aan de overkant van de tegel, zodat de naad niet te zien is
  const door = (c, b, h, f) => { for (const x of [-b, 0, b]) for (const y of [-h, 0, h]) { c.save(); c.translate(x, y); f(); c.restore(); } };
  // garen dat strak naast elkaar gespannen is: per draad een lichte en een donkere kant
  const garen = tegel(96, 96, (c, b, h) => { for (let y = 0; y < h; y += 3) { const s = tussen(.7, 1.3); c.fillStyle = `rgb(27 34 64 / ${.3 * s})`; c.fillRect(0, y + 2.2, b, .8); c.fillStyle = `rgb(255 255 255 / ${.5 * s})`; c.fillRect(0, y + .4, b, .9); for (let x = 0; x < b; x += 4) { c.fillStyle = `rgb(27 34 64 / ${tussen(0, .1)})`; c.fillRect(x + (y % 2) * 2, y + .3, 1.3, 1.8); } } });
  const doek = tegel(120, 120, (c, b, h) => { for (let i = 0; i < 5200; i++) { const l = kans() > .5; c.fillStyle = l ? `rgb(255 255 255 / ${tussen(.1, .6)})` : `rgb(40 110 100 / ${tussen(.02, .12)})`; c.fillRect(kans() * b, kans() * h, tussen(.5, 1.1), tussen(.8, 2.4)); } });
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[28, -32, 84].map((h, i) => `<pattern id="k-garen${i}" width="96" height="96" patternUnits="userSpaceOnUse" patternTransform="rotate(${h})"><image href="${garen}" width="96" height="96"/></pattern>`).join('')}</defs></svg>`);
  const kopie = (v, o) => { const z = v.cloneNode(false); ['id', 'stroke', 'stroke-width', 'tabindex', 'role'].forEach(a => z.removeAttribute(a)); z.setAttribute('class', 'kunst'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const maat = v => { if (v.tagName === 'circle') return 2 * v.getAttribute('r'); if (v.tagName === 'rect') return Math.min(+v.getAttribute('width'), +v.getAttribute('height')); const b = v.getBBox(); return Math.min(b.width, b.height); };
  const kleur = k => !k || /^(none|transparent)$/.test(k) || k.startsWith('url') ? '' : k;
  const KAAL = ['p-kleur', 'p-spiegel']; // hier telt elke kleur en elke lijn voor de proef zelf
  function bewerk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.kunst') || KAAL.includes(svg.id)) return; const spijkers = svg.id !== 'rij-beeld';
    [...svg.querySelectorAll('path, rect, circle, ellipse')].forEach((v, i) => {
      if (v.closest('[data-cijfer], .bordje') || v.getAttribute('opacity') || v.getAttribute('stroke-dasharray')) return;
      const k = kleur(v.getAttribute('fill')), l = kleur(v.getAttribute('stroke')), w = +v.getAttribute('stroke-width') || 1, na = [];
      if (!k) { if (l && w >= 2.5 && !v.nextElementSibling?.getAttribute('stroke-dasharray')) v.after(kopie(v, { stroke: '#fff', 'stroke-opacity': .42, 'stroke-width': w * .4, 'stroke-dasharray': `${w * .5} ${w * .95}` })); return; }
      const m = maat(v); if (m < 13 || (v.tagName === 'circle' && m < 21)) return; const rand = v.tagName === 'circle' && m < 40; if (rand && l) return;
      na.push(kopie(v, { fill: `url(#k-garen${i % 3})`, stroke: 'none' })); if (l) na.push(kopie(v, { fill: 'none', stroke: l, 'stroke-width': w }));
      if (spijkers && m > 34 && !rand && !(v.tagName === 'rect' && !l)) for (const [d, b, kl] of [[1.2, 5, '#1b224055'], [0, 4.6, '#7d5520'], [0, 3.8, '#c8923f'], [-.6, 1.5, '#fff0c4']]) na.push(kopie(v, { fill: 'none', stroke: kl, 'stroke-width': b, 'stroke-linecap': 'round', 'stroke-dasharray': '.01 16', ...(v.closest('[transform]') || v.getAttribute('transform') ? {} : { transform: `translate(${d} ${d})` }) }));
      v.after(...na);
    });
  }
  const volg = svg => { const k = new MutationObserver(() => { bewerk(svg); k.takeRecords(); }); k.observe(svg, { childList: true, subtree: true }); bewerk(svg); };
  document.documentElement.style.setProperty('--doek', `url("${doek}")`);
  /* het bord: zeegroen vilt in een rand van licht hout met koperen spijkers */
  document.documentElement.style.setProperty('--spijkers', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><rect width="60" height="60" fill="#d9b384"/><path d="M0 4H60M0 9.500H60M0 51H60M0 56H60" stroke="#a87a48" stroke-opacity=".5" stroke-width=".8"/><path d="M4 0V60M9 0V60M51 0V60M56 0V60" stroke="#a87a48" stroke-opacity=".5" stroke-width=".8"/><rect x=".5" y=".5" width="59" height="59" fill="none" stroke="#8a6236"/><rect x="12.500" y="12.500" width="35" height="35" fill="none" stroke="#8a6236"/>${[[6.5, 6.5], [30, 6.5], [53.5, 6.5], [6.5, 30], [53.5, 30], [6.5, 53.5], [30, 53.5], [53.5, 53.5]].map(([x, y]) => `<circle cx="${x + .7}" cy="${y + .9}" r="2.800" fill="#1b2240" fill-opacity=".35"/><circle cx="${x}" cy="${y}" r="2.600" fill="#b9853a" stroke="#7d5520" stroke-width=".6"/><circle cx="${x - .7}" cy="${y - .7}" r=".9" fill="#ffe9b0"/>`).join('')}</svg>`)}")`);
  document.querySelectorAll('.proef svg, .diep > svg').forEach(e => { const d = document.createElement('div'); d.className = 'spijkerbord'; e.before(d); d.append(e); if (e.tagName === 'svg') volg(e); });
})();
