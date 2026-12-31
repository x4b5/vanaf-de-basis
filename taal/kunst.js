/* De tekeningen als kleitabletten: elke plaat is een plak klei met spijkers langs de rand, en elke tegel ligt er als los blokje bovenop.
   De tekencode zelf blijft gelijk. Zodra een tekening klaar is, loopt klei() er één keer langs en geeft elke kleur korrel, een rand en een schaduw.
   Kleuren houden hun betekenis: ongebakken klei, en blauw, groen of turkoois glazuur. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', M = 120, V = 2, klaar = {}, stijl = document.documentElement.style;
  document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs></defs></svg>');
  const defs = document.body.firstElementChild.firstElementChild;
  let q = 41; const kans = () => (q = q * 16807 % 2147483647) / 2147483647;
  // een stuk klei: vlekken van de hand, korrels en kleine putjes; alles loopt over de rand door, zodat de naad niet te zien is
  const plak = (kl, sterk = 1) => {
    const z = document.createElement('canvas'); z.width = z.height = M * V; const c = z.getContext('2d'); c.scale(V, V); c.fillStyle = kl; c.fillRect(0, 0, M, M);
    const rondom = (x, y, r, f) => { for (const dx of [-M, 0, M]) for (const dy of [-M, 0, M]) if (x + dx > -r && x + dx < M + r && y + dy > -r && y + dy < M + r) f(x + dx, y + dy); };
    for (let i = 0; i < 26; i++) { const x = kans() * M, y = kans() * M, r = 14 + kans() * 26, k = kans() > .5 ? '255 246 226' : '96 52 16', a = (.05 + kans() * .07) * sterk; rondom(x, y, r, (X, Y) => { const g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgb(${k} / ${a.toFixed(3)})`); g.addColorStop(1, `rgb(${k} / 0)`); c.fillStyle = g; c.fillRect(X - r, Y - r, r * 2, r * 2); }); }
    for (let i = 0; i < 520; i++) { const r = .35 + kans() * .6; c.fillStyle = kans() > .45 ? `rgb(255 250 236 / ${(.3 * sterk).toFixed(2)})` : `rgb(90 48 14 / ${(.2 * sterk).toFixed(2)})`; c.fillRect(kans() * M, kans() * M, r * 1.6, r); }
    for (let i = 0; i < (sterk < .9 ? 0 : 7); i++) { const x = kans() * M, y = kans() * M, r = .7 + kans() * 1.1; c.fillStyle = `rgb(80 42 12 / ${(.34 * sterk).toFixed(2)})`; c.beginPath(); c.ellipse(x, y, r * 1.5, r, kans() * 3, 0, 7); c.fill(); c.fillStyle = `rgb(255 250 236 / ${(.5 * sterk).toFixed(2)})`; c.beginPath(); c.ellipse(x + .5, y + r + .3, r * 1.2, .45, 0, 0, 7); c.fill(); }
    return z;
  };
  const vul = (kl, sterk = .85) => {
    const id = 'klei' + kl.replace(/[^a-z0-9]/gi, ''); if (klaar[id]) return klaar[id];
    defs.insertAdjacentHTML('beforeend', `<pattern id="${id}" width="${M}" height="${M}" patternUnits="userSpaceOnUse"><image href="${plak(kl, sterk).toDataURL()}" width="${M}" height="${M}"/></pattern>`);
    return klaar[id] = `url(#${id})`;
  };
  // dezelfde klei voor de tegels die gewone knoppen zijn
  [['klei', T.KLEI], ['licht', '#f3e2cb'], ['blauw', '#bcd0ff'], ['turkoois', T.GEKOZEN], ['grond', T.VLAK], ['plak', '#d9a468']].forEach(([n, k]) => stijl.setProperty('--k-' + n, `url(${plak(k, n === 'grond' || n === 'licht' ? .6 : n === 'plak' ? 1 : .85).toDataURL()}) 0 0 / ${M}px`));
  const spijker = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-3.4 -3.6L3.8 -3.6L.7 .6L.5 7.5L-.4 7.5L-.5 .6Z" transform="translate(.9 .9)" fill="%23ffe9c8"/><path d="M-3.4 -3.6L3.8 -3.6L.7 .6L.5 7.5L-.4 7.5L-.5 .6Z" fill="%237a4413"/></g>`;
  stijl.setProperty('--k-spijkers', `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' width='112' height='16'>${[[7, 6, 0], [17, 6, 0], [27, 8, -90], [45, 6, 0], [55, 8, 45], [70, 8, -90], [84, 6, 0], [93, 6, 0], [102, 6, 0]].map(s => spijker(...s)).join('')}</svg>`.replace(/"/g, "'").replace(/</g, '%3C').replace(/>/g, '%3E')}")`);

  const kopie = (e, o) => { const n = e.cloneNode(false); ['id', 'class', 'data-sleutel'].forEach(a => n.removeAttribute(a)); n.setAttribute('class', 'afdruk'); n.setAttribute('pointer-events', 'none'); for (const a in o) n.setAttribute(a, o[a]); return n; };
  const kleur = k => k && k[0] === '#';
  function klei(svg) {
    if (svg.querySelector('.afdruk') || !svg.firstElementChild) return; const grond = svg.firstElementChild; grond.setAttribute('fill', vul(T.VLAK, .6)); grond.classList.add('afdruk'); grond.setAttribute('rx', 8);
    svg.querySelectorAll('path, rect, circle, line').forEach(e => {
      if (e === grond) return; const v = e.getAttribute('fill'), lijn = e.getAttribute('stroke'), dik = Number(e.getAttribute('stroke-width') || 0), soort = e.tagName;
      if (soort === 'rect' && kleur(v)) {
        const b = e.width.baseVal.value, h = e.height.baseVal.value; if (b < 6 || h < 12) return; e.setAttribute('fill', vul(v));
        if (v === T.WIT || v === '#fff' || v === '#e6ddd2') { e.after(kopie(e, { fill: 'none', stroke: '#8a5a2c', 'stroke-width': 1.5, 'stroke-opacity': .45 })); return; } // een uitgespaarde, lege baan
        // een los blokje: donkere onderkant, licht op de bovenrand
        const x = e.x.baseVal.value, y = e.y.baseVal.value, r = Math.min(e.rx.baseVal.value, h / 2);
        e.before(kopie(e, { fill: '#6e3d12', 'fill-opacity': .5, stroke: 'none', y: y + 3 }));
        if (b > 14) { const p = document.createElementNS(NS, 'path'), i = Math.max(r, 2); p.setAttribute('d', `M${x + i} ${y + 1.4}H${x + b - i}M${x + 1.4} ${y + i}V${y + h - i}`); Object.entries({ class: 'afdruk', 'pointer-events': 'none', stroke: '#fff8e6', 'stroke-opacity': .75, 'stroke-width': 1.8, 'stroke-linecap': 'round' }).forEach(a => p.setAttribute(...a)); e.after(p); }
      } else if (soort === 'circle' && kleur(v)) { const r = e.r.baseVal.value, x = e.cx.baseVal.value, y = e.cy.baseVal.value; if (r < 5) return; e.before(kopie(e, { fill: '#6e3d12', 'fill-opacity': .45, stroke: 'none', cx: x + 1, cy: y + 2.6 })); if (r > 7) e.setAttribute('fill', vul(v)); }
      else if (dik >= 2.8 && kleur(lijn) && (v === 'none' || soort === 'line') && !e.getAttribute('stroke-dasharray')) { // een lijn is een rolletje klei op de plak
        e.before(kopie(e, { stroke: '#6e3d12', 'stroke-opacity': .32, transform: 'translate(1 2.2)' })); if (dik > 10 && soort === 'path') e.setAttribute('stroke', vul(lijn));
        else e.after(kopie(e, { stroke: '#fff', 'stroke-opacity': .38, 'stroke-width': dik * .3, transform: `translate(${-dik * .12} ${-dik * .2})` }));
      } else if (lijn === '#e3d3bd') { e.setAttribute('stroke', '#c99a66'); e.after(kopie(e, { stroke: '#fffaf0', transform: 'translate(0 1.4)' })); } // een groef met een lichte onderrand
    });
  }
  // de rand van klei om elke plaat
  document.querySelectorAll('.plaat > svg, .plaat > canvas').forEach(e => { const d = document.createElement('div'); d.className = 'tablet'; e.before(d); d.append(e); });
  const oud = T.zet; T.zet = (id, f) => oud(id, b => { queueMicrotask(() => klei(T.$(id))); return f(b); }); T.klei = klei; T.plak = plak; T.M = M;
  // een oud teken is in de klei gedrukt: donker gat, licht op de rand eronder
  const tk = T.teken; T.teken = (...a) => tk(...a).replace(/<path d="([^"]*)"\/>/, '<path class="licht" d="$1" transform="translate(3 4)"/><path d="$1"/>');
})();
