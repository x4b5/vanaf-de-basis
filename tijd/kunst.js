/* De tekeningen als email op goud: elk vlak is gekleurd glas over een gegraveerd golfpatroon, met een gouddraadje als rand.
   De wijzerplaten zijn van wit email met een gouden rozet. De tekencode en de kleuren blijven gelijk; wijzers en maatstreepjes blijven donker.
   Zodra een tekening klaar is, loopt emaille() er één keer langs. */
(function () {
  'use strict';
  const T = window.T, K = T.K, f1 = T.f1, NS = 'http://www.w3.org/2000/svg', oudDoek = T.doek, oudPlaat = T.wijzerplaat;
  // guilloche: fijne golflijnen die onder het glas in het metaal zijn gesneden
  const golf = (w, h, wit, donker) => { let d = ''; for (let y = -h; y <= 2 * h; y += h / 3) d += `M${-w / 2} ${f1(y)}q${w / 4} ${-h / 2.4} ${w / 2} 0t${w / 2} 0t${w / 2} 0t${w / 2} 0`; return `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${wit}" stroke-width=".9"/><path d="${d}" transform="translate(0 1.1)" fill="none" stroke="#101a2e" stroke-opacity="${donker}" stroke-width=".7"/>`; };
  // rozet voor de wijzerplaat, voor een straal van 100: golvende stralen vanuit het midden
  let rozet = ''; for (let i = 0; i < 72; i++) { const p = r => { const a = (i + Math.sin(r / 9) * .55) / 72 * 2 * Math.PI; return `${f1(Math.sin(a) * r)} ${f1(-Math.cos(a) * r)}`; }; rozet += 'M' + Array.from({ length: 13 }, (_, k) => p(14 + k * 3.8)).join('L'); }
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <pattern id="golf" width="18" height="12" patternUnits="userSpaceOnUse">${golf(18, 12, .3, .13)}</pattern><pattern id="golfgrond" width="26" height="18" patternUnits="userSpaceOnUse">${golf(26, 18, .7, .055)}</pattern>
    <linearGradient id="goud" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7dc8d"/><stop offset=".35" stop-color="#d6a63c"/><stop offset=".55" stop-color="#fbeab4"/><stop offset=".8" stop-color="#b98524"/><stop offset="1" stop-color="#e9c566"/></linearGradient>
    <linearGradient id="glas" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".36"/><stop offset=".42" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#101a2e" stop-opacity=".17"/></linearGradient>
    <radialGradient id="wit" cx=".4" cy=".34" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#fbfaf4"/><stop offset="1" stop-color="#e6e4da"/></radialGradient>
    <path id="rozet" d="${rozet}" fill="none" stroke="#c4973a" stroke-width=".8"/></defs></svg>`);

  T.wijzerplaat = (x, y, R, o) => {
    const s = oudPlaat(x, y, R, o), n = s.indexOf('/>') + 2, dik = R * .09, ring = (r, w) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="none" stroke="#6d4a12" stroke-width="${f1(w + 1)}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="none" stroke="url(#goud)" stroke-width="${f1(w)}"/>`, w = Math.max(1.1, R * .018), klein = R < 70, b = R * .15; // op een kleine klok telt vooral de rode of blauwe rand: die wordt dikker, met één gouddraad eromheen
    return `<g class="email">${s.slice(0, n).replace(`fill="${K.wit}"`, 'fill="url(#wit)"').replace(/stroke-width="[^"]*"/, m => klein ? `stroke-width="${f1(b)}"` : m)}<use href="#rozet" transform="translate(${f1(x)} ${f1(y)}) scale(${(R / 100).toFixed(3)})" opacity="${R > 40 ? .5 : .35}"/>${klein ? ring(R + b / 2 + .4, 1.2) : ring(R - dik / 2, w) + ring(R + dik / 2, w)}${s.slice(n)}</g>`;
  };

  const el = (n, o) => { const e = document.createElementNS(NS, n); for (const a in o) e.setAttribute(a, o[a]); e.setAttribute('pointer-events', 'none'); return e; };
  const na = (e, o) => { const n = e.cloneNode(false); ['stroke', 'opacity'].forEach(a => n.removeAttribute(a)); n.setAttribute('pointer-events', 'none'); for (const a in o) n.setAttribute(a, o[a]); return n; };
  function emaille(svg) {
    if (!svg.childElementCount || svg.querySelector('.lijst, .gemaakt')) return; svg.firstElementChild.classList.add('gemaakt');
    const [, , b, h] = svg.getAttribute('viewBox').split(' ').map(Number);
    svg.querySelectorAll('path, rect, circle, ellipse').forEach(e => {
      if (e.closest('.email, [data-cijfer]') || e.getAttribute('opacity')) return;
      const vul = e.getAttribute('fill'), lijn = e.getAttribute('stroke'), stippel = e.getAttribute('stroke-dasharray'), dik = Number(e.getAttribute('stroke-width') || 0);
      if (!vul || vul === 'none' || vul === 'transparent' || vul === K.inkt || stippel) {
        // een gekleurde lijn: een draad glas met een lichtstreep erop
        if (lijn && dik >= 4 && !stippel && vul === 'none' && lijn !== K.inkt && lijn !== K.grijs && lijn !== K.midden) e.after(na(e, { fill: 'none', stroke: '#fff', 'stroke-opacity': .45, 'stroke-width': f1(dik * .28) }));
        return;
      }
      if (svg.id === 'p-leven') { e.after(na(e, { fill: 'url(#golf)' }), na(e, { fill: 'url(#glas)' })); return; } // smalle jaren: de breedte is de boodschap, dus geen rand
      const g = e.getBBox(), m = Math.min(g.width, g.height), vol = e.tagName === 'rect' && g.width >= b * .97; if (m < 7) return;
      if (vol) { e.after(na(e, { fill: 'url(#golfgrond)', 'stroke-width': 0 })); return; }
      const extra = [na(e, { fill: 'url(#glas)', 'stroke-width': 0 })]; if (m > 16) extra.unshift(na(e, { fill: 'url(#golf)', 'stroke-width': 0 }));
      const draad = na(e, { fill: 'none', stroke: 'url(#goud)', 'stroke-width': lijn ? Math.min(4, Math.max(2, dik * .75)) : m < 16 ? 1.2 : 1.9, 'stroke-linejoin': 'round' });
      if (lijn && lijn !== K.inkt) { e.after(...extra); return; } // een gekleurde rand heeft een betekenis en blijft
      if (lijn) { e.setAttribute('stroke', '#5b3d10'); e.setAttribute('stroke-width', Math.min(5.4, dik + .6)); } else extra.push(na(e, { fill: 'none', stroke: '#5b3d10', 'stroke-width': m < 16 ? 1.8 : 2.8, 'stroke-opacity': .75, 'stroke-linejoin': 'round' }));
      e.after(...extra, draad);
    });
    // de plaat zelf: een lichte grond als die er nog niet is, en een gouden lijst
    const r = svg.querySelector(':scope > rect'), grond = r && r.width.baseVal.value >= b * .97;
    if (!grond && svg.id !== 'p-honderd') svg.prepend(el('rect', { width: b, height: h, fill: '#fbf9f2' }), el('rect', { width: b, height: h, fill: 'url(#golfgrond)' }));
    if (svg.classList.contains('lijst-om') || svg.id === 'p-honderd') return;
    const lijst = w => ({ x: 2, y: 2, width: b - 4, height: h - 4, rx: 7, fill: 'none', 'stroke-width': w });
    const rand = [el('rect', { ...lijst(3.6), stroke: '#5b3d10', class: 'lijst' }), el('rect', { ...lijst(2.5), stroke: 'url(#goud)' })], eerste = svg.querySelector(':scope > text, :scope > g'); eerste ? eerste.before(...rand) : svg.append(...rand);
  }
  // de gouden lijst staat om de tekening heen, zodat er binnenin niets van af gaat
  T.doek = (svg, h) => { const om = svg.id !== 'p-honderd'; if (om) svg.classList.add('lijst-om'); const b = oudDoek(svg, h); if (om) svg.style.height = h + 10 + 'px'; queueMicrotask(() => emaille(svg)); return b; };
  T.emaille = emaille;

  /* het gas op canvas: gouden lijst, gegraveerde grond en deeltjes als druppels email */
  let grond = null;
  T.grond = (c, x, y, b, h) => { if (!grond) { const z = document.createElement('canvas'); z.width = 26; z.height = 18; const g = z.getContext('2d'); g.strokeStyle = 'rgb(18 120 80 / .16)'; for (let i = -1; i < 4; i++) { g.beginPath(); for (let u = 0; u <= 26; u++) g.lineTo(u, i * 6 + 3 - Math.sin(u / 26 * 2 * Math.PI) * 3.4); g.stroke(); } grond = z; } c.fillStyle = c.createPattern(grond, 'repeat'); c.fillRect(x, y, b, h); };
  T.goud = c => { c.strokeStyle = '#5b3d10'; c.lineWidth = 6.4; c.stroke(); c.strokeStyle = '#d9ac45'; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = '#fbeab4'; c.lineWidth = 1.2; c.stroke(); };
  T.druppel = (c, x, y, r) => { c.lineWidth = Math.max(1, r * .16); c.strokeStyle = '#c4973a'; c.stroke(); c.beginPath(); c.arc(x - r * .3, y - r * .34, r * .24, 0, 7); c.fillStyle = 'rgb(255 255 255 / .6)'; c.fill(); };
})();
