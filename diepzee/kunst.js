/* De tekeningen als batik: katoen dat in steeds donkerder blauw is geverfd. Waar was zat, bleef het doek licht: de randen om de dieren, de rijen stippen en de fijne barstjes.
   De tekencode zelf blijft gelijk. Zodra een tekening klaar is, loopt batik() er één keer langs. De kleur van het water blijft de diepte.
   De rand van was krijgt haar helderheid van het dier zelf: een dier dat in het donker wegvalt, valt ook hier weg. */
(function () {
  'use strict';
  const D = window.Teken, K = D.K, NS = 'http://www.w3.org/2000/svg', V = 2;
  let q = 19; const kans = () => (q = q * 16807 % 2147483647) / 2147483647;
  const tegel = (m, f) => { const z = document.createElement('canvas'); z.width = z.height = m * V; const c = z.getContext('2d'); c.scale(V, V); f(c, m); z.m = m; return z; };
  const rondom = (m, f) => { for (const dx of [-m, 0, m]) for (const dy of [-m, 0, m]) f(dx, dy); };
  // barstjes in de was: de verf is erin gelopen. Een licht en een donker randje, zodat je ze op elke kleur ziet
  const barst = tegel(220, (c, m) => {
    for (let i = 0; i < 14; i++) { const x = kans() * m, y = kans() * m, r = 26 + kans() * 34, k = i % 2 ? '255 255 255' : '6 20 60', a = .07; rondom(m, (dx, dy) => { const X = x + dx, Y = y + dy; if (X < -r || Y < -r || X > m + r || Y > m + r) return; const g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgb(${k} / ${a})`); g.addColorStop(1, `rgb(${k} / 0)`); c.fillStyle = g; c.fillRect(X - r, Y - r, r * 2, r * 2); }); }
    c.lineJoin = 'miter';
    for (let i = 0; i < 15; i++) {
      let x = kans() * m, y = kans() * m, h = kans() * 6.3; const p = [[x, y]]; for (let j = 0; j < 9; j++) { h += (kans() - .5) * 1.7; const l = 5 + kans() * 11; x += Math.cos(h) * l; y += Math.sin(h) * l; p.push([x, y]); if (j === 4 && kans() > .4) { const t = h + (kans() > .5 ? 1 : -1); p.tak = [[x, y], [x + Math.cos(t) * 12, y + Math.sin(t) * 12], [x + Math.cos(t + .4) * 22, y + Math.sin(t + .4) * 22]]; } }
      rondom(m, (dx, dy) => { for (const [kl, w, o] of [['255 255 255 / .3', .9, 0], ['8 24 70 / .2', .7, .8]]) for (const r of [p, p.tak]) if (r) { c.strokeStyle = `rgb(${kl})`; c.lineWidth = w; c.beginPath(); r.forEach(([a, b], n) => c[n ? 'lineTo' : 'moveTo'](a + dx + o, b + dy + o)); c.stroke(); } });
    }
  });
  const boog = (r, k, w) => `<g fill="none" stroke="#fff" stroke-opacity="${k}" stroke-width="${w}">${r.map(([x, y, a]) => `<path d="M${x - a} ${y}A${a} ${a} 0 0 1 ${x + a} ${y}"/>`).join('')}</g>`;
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <pattern id="b-barst" width="${barst.m}" height="${barst.m}" patternUnits="userSpaceOnUse"><image href="${barst.toDataURL()}" width="${barst.m}" height="${barst.m}"/></pattern>
    <pattern id="b-golf" width="44" height="22" patternUnits="userSpaceOnUse">${boog([[22, 11, 21], [22, 11, 14], [22, 11, 7], [0, 22, 21], [0, 22, 14], [0, 22, 7], [44, 22, 21], [44, 22, 14], [44, 22, 7]], .13, 1.3)}</pattern>
    <pattern id="b-zand" width="26" height="18" patternUnits="userSpaceOnUse"><g fill="#fff3dc" fill-opacity=".55"><circle cx="5" cy="5" r="1.5"/><circle cx="18" cy="14" r="1.5"/></g><g fill="none" stroke="#fff3dc" stroke-opacity=".42" stroke-width="1.2" stroke-linecap="round"><path d="M12 6q4 -5 8 0"/><path d="M-1 15q4 -5 8 0"/><path d="M25 15q4 -5 8 0"/></g></pattern></defs></svg>`);
  const maak = (naam, o) => { const e = document.createElementNS(NS, naam); e.setAttribute('class', 'was'); e.setAttribute('pointer-events', 'none'); for (const a in o) e.setAttribute(a, o[a]); return e; };
  const rgb = k => k[0] === '#' ? (k.length === 4 ? [1, 2, 3].map(i => parseInt(k[i] + k[i], 16)) : [1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16))) : k.startsWith('rgb(') ? k.slice(4, -1).split(',').map(Number) : null;
  // was op deze kleur: hoe lichter het vlak zelf, hoe lichter de rand
  const rand = k => { const c = k && rgb(k); if (!c) return null; const l = Math.max(...c) / 255; if (l < .3) return null; const p = Math.min(.8, (l - .22) * 1.3); return `rgb(${c.map((v, i) => Math.round(v + ([255, 246, 226][i] - v) * p))})`; };
  const KAAL = new Set(['k-svg', 'b-svg', 'h-svg']), DROOG = new Set(['kk-svg', 'th-svg']); // hier gaat het om wegvallen tegen de achtergrond, of om aflezen

  function batik(svg) {
    if (svg.querySelector(':scope > .was') || !svg.firstElementChild) return; const [, , b, h] = svg.getAttribute('viewBox').split(' ').map(Number), droog = DROOG.has(svg.id);
    if (!KAAL.has(svg.id)) {
      // het water: rijen golven, direct boven op de geverfde banen
      let e = svg.firstElementChild, laatste = null; while (e && ['rect', 'defs', 'radialGradient'].includes(e.tagName)) { if (e.tagName === 'rect' && !e.getAttribute('rx')?.match(/[1-9]/)) laatste = e; e = e.nextElementSibling; }
      if (laatste && !droog && svg.id !== 'kn-svg') laatste.after(maak('rect', { width: b, height: h, fill: 'url(#b-golf)' }));
      svg.querySelectorAll('path, ellipse, circle, rect').forEach(v => {
        if (v.classList.contains('was') || v.closest('[data-cijfer]')) return; const soort = v.tagName, kl = v.getAttribute('fill'), l = v.getAttribute('stroke');
        if (kl === K.bodem || kl === '#75675f' || (svg.id === 'kn-svg' && kl === '#b8a596')) { const z = v.cloneNode(false); ['class', 'was', 'pointer-events', 'none', 'fill', 'url(#b-zand)'].forEach((a, i, r) => { if (i % 2 === 0) z.setAttribute(a, r[i + 1]); }); v.after(z); if (soort === 'path') { v.setAttribute('stroke', '#f3e6d0'); v.setAttribute('stroke-width', 2.5); } return; }
        if (soort === 'rect' || droog) return;
        if (soort === 'circle' && v.r.baseVal.value < 12 || soort === 'ellipse' && v.rx.baseVal.value < 13 || v.getAttribute('opacity') || v.getAttribute('stroke-opacity')) return;
        if (kl && kl !== 'none' && !l) { const r = rand(kl); if (r) { v.setAttribute('stroke', r); v.setAttribute('stroke-width', 2); v.setAttribute('stroke-linejoin', 'round'); v.setAttribute('vector-effect', 'non-scaling-stroke'); } }
      });
    }
    // de barstjes lopen over alles heen, behalve over letters en cijfers
    const o = maak('rect', { width: b, height: h, fill: 'url(#b-barst)' }); if (droog) o.setAttribute('opacity', .7);
    const letters = [...svg.querySelectorAll(':scope > text, :scope > [data-cijfer]')]; svg.append(o, ...letters);
    const pil = [...svg.children].filter(e => e.tagName === 'rect' && e.getAttribute('fill') === K.lamp); pil.forEach(p => o.after(p));
  }
  const oud = D.maat; D.maat = (svg, h) => { const b = oud(svg, h); if (b) queueMicrotask(() => batik(svg)); return b; };
  const plaat = D.plaat; D.plaat = (a, b, c, d, teken) => plaat(a, b, c, d, (svg, aan) => { teken(svg, aan); batik(svg); });
  D.batik = batik; D.barst = barst;

  /* de rand van het doek: een strook met ruiten en stippen, in bruin en indigo */
  const zoom = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"><rect width="28" height="28" fill="#6b2f16"/><path d="M14 1L27 14L14 27L1 14Z" fill="#12316e" stroke="#fbeed2" stroke-width="1.6"/><path d="M14 8L20 14L14 20L8 14Z" fill="#ee6a4b" stroke="#fbeed2" stroke-width="1"/><g fill="#fbeed2"><circle r="2.2"/><circle cx="28" r="2.2"/><circle cy="28" r="2.2"/><circle cx="28" cy="28" r="2.2"/><circle cx="14" cy="14" r="1.6"/></g></svg>`;
  document.documentElement.style.setProperty('--zoom', `url("data:image/svg+xml,${encodeURIComponent(zoom)}")`);
  document.querySelectorAll('.plaat > svg, .plaat > .kaartvak').forEach(e => { const d = document.createElement('div'); d.className = 'doek-om'; e.before(d); d.append(e); });
})();
