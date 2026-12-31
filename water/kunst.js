/* De tekeningen als tegeltableau in Delfts blauw: witte tinglazuur, vormen met een kobaltblauwe omtrek (de trek) en een gewassen vulling,
   op elke tegelhoek een ossenkopje. Zee, land, zand en gevaar houden hun kleur: blauw, groen en bruin, geel, oranje.
   De tekencode blijft gelijk. Zodra een tekening klaar is, loopt schilder() er één keer langs. */
(function () {
  'use strict';
  const K = window.Teken, NS = 'http://www.w3.org/2000/svg', M = 120, V = 3, TREK = '#173f8f', oud = K.maat, grafiek = window.tekenGrafiek;
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <g id="ossenkop" fill="none" stroke="${TREK}" stroke-width="1.5" stroke-linecap="round"><path d="M3 14C3 8 8 3 14 3M7 11q6 0 7 6M11 7q0 6 6 7M5 18q-1 4 3 5M18 5q4-1 5 3"/><path d="M9 9l6 6" stroke-width="2.6"/><circle cx="18" cy="18" r="1.7" fill="${TREK}" stroke="none"/><circle cx="8" cy="22.500" r="1.200" fill="${TREK}" stroke="none"/><circle cx="22.500" cy="8" r="1.200" fill="${TREK}" stroke="none"/></g></defs></svg>`);
  const defs = document.body.firstElementChild.firstElementChild, klaar = {};
  let q = 41; const kans = () => (q = q * 16807 % 2147483647) / 2147483647;
  // de kleuren van de plateelbakker: iets doffer en dieper dan gewone verf
  const VERF = { '#2f86d6': '#3f7cc6', '#8fc4ef': '#8db7e0', '#bfe0f7': '#c4daf0', '#eef6fc': '#f5f8f8', '#d5e2ec': '#dde6ec', '#6fbf4b': '#79a858', '#4d9a30': '#5a8a3e', '#b7bd55': '#b3b45c', '#b98a5a': '#bd9264', '#6b4630': '#765044', '#f2d68a': '#f0d485', '#7f8b99': '#8090a6', '#d8492b': '#c9502f', '#8a3f2a': '#8a4a3a', '#1d5fa8': '#1f4f9f' };
  const SOORT = { '#2f86d6': 'water', '#8fc4ef': 'water', '#6b4630': 'streep', '#b98a5a': 'streep', '#f2d68a': 'stip' };
  /* een gewassen vlak: brede natte streken die over elkaar vallen, met een paar penseelstreepjes erin */
  function was(kl) {
    const id = 'was' + kl.slice(1); if (klaar[id]) return klaar[id];
    const z = document.createElement('canvas'); z.width = z.height = M * V; const c = z.getContext('2d'); c.scale(V, V); c.lineCap = 'round'; c.fillStyle = VERF[kl] || kl; c.fillRect(0, 0, M, M);
    const rond = f => { for (const dx of [-M, 0, M]) for (const dy of [-M, 0, M]) { c.save(); c.translate(dx, dy); f(); c.restore(); } };
    if (kl === '#eef6fc' || kl === '#d5e2ec') { for (let i = 0; i < 40; i++) { c.fillStyle = `rgb(40 80 150 / ${(.03 + kans() * .06).toFixed(3)})`; c.beginPath(); c.arc(kans() * M, kans() * M, .4 + kans() * .5, 0, 7); c.fill(); } } // glazuur: wit met kleine puntjes
    else for (let i = 0; i < 26; i++) { const x = kans() * M, y = kans() * M, l = 30 + kans() * 60, d = 5 + kans() * 9, a = .05 + kans() * .07, licht = i % 2, b = (kans() - .5) * 8; rond(() => { c.strokeStyle = licht ? `rgb(255 255 255 / ${(a * 1.5).toFixed(3)})` : `rgb(15 40 105 / ${a.toFixed(3)})`; c.lineWidth = d; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + b, x + l, y); c.stroke(); }); }
    const s = SOORT[kl];
    if (s) for (let i = 0; i < 15; i++) { const x = (i % 3 + (Math.floor(i / 3) % 2) * .5 + kans() * .2) * M / 3, y = (Math.floor(i / 3) + .5) * M / 5; rond(() => { c.lineWidth = 1.5; c.strokeStyle = c.fillStyle = s === 'water' ? 'rgb(18 55 135 / .5)' : s === 'streep' ? 'rgb(45 30 60 / .34)' : 'rgb(140 90 30 / .5)'; c.beginPath(); if (s === 'water') { c.moveTo(x, y); c.quadraticCurveTo(x + 5, y - 5, x + 10, y); c.quadraticCurveTo(x + 15, y + 4, x + 21, y - 1); c.stroke(); } else if (s === 'streep') { c.moveTo(x, y); c.lineTo(x + 11, y - 2); c.moveTo(x + 4, y + 4); c.lineTo(x + 12, y + 2.6); c.stroke(); } else { c.arc(x, y, 1.1, 0, 7); c.fill(); c.beginPath(); c.arc(x + 11, y + 7, .9, 0, 7); c.fill(); } }); }
    defs.insertAdjacentHTML('beforeend', `<pattern id="${id}" width="${M}" height="${M}" patternUnits="userSpaceOnUse"><image href="${z.toDataURL()}" width="${M}" height="${M}"/></pattern>`);
    return klaar[id] = `url(#${id})`;
  }
  const el = (n, o) => { const e = document.createElementNS(NS, n); for (const a in o) e.setAttribute(a, o[a]); e.setAttribute('class', 'trek'); e.setAttribute('pointer-events', 'none'); return e; };
  const na = (e, o) => { const n = e.cloneNode(false); n.removeAttribute('id'); n.setAttribute('class', 'trek'); for (const a in o) n.setAttribute(a, o[a]); return n; };
  // hele tegels: het aantal volgt uit de breedte, zodat er nergens een smalle strook overblijft
  const verdeel = (b, h) => { const n = Math.max(2, Math.round(b / (b < 300 ? 65 : 98))), t = b / n, m = Math.max(1, Math.round(h / t)); return [n, m, t, h / m]; };

  function schilder(svg) {
    if (!svg.getAttribute('viewBox') || svg.querySelector('.trek')) return;
    const [, , b, h] = svg.getAttribute('viewBox').split(' ').map(Number), los = svg.id === 'norm-svg', klein = b < 300;
    // een grafiek is één grote tegel, anders lijken de voegen op hulplijnen
    const lijnen = svg.classList.contains('lijngrafiek') || svg.classList.contains('grafiek'), [n, m, tb, th] = lijnen ? [1, 1, b, h] : verdeel(b, h);
    svg.querySelectorAll('path, rect, circle, ellipse').forEach(e => {
      const vul = e.getAttribute('fill'), lijn = e.getAttribute('stroke'), stippel = e.getAttribute('stroke-dasharray'), dik = Number(e.getAttribute('stroke-width') || 1), r = e.tagName === 'rect', c = e.tagName === 'circle';
      if (c && e.r.baseVal.value < 12) { if (los && lijn) e.setAttribute('stroke', TREK); return; }
      if (VERF[vul]) {
        const groot = !r || Math.min(e.width.baseVal.value, e.height.baseVal.value) > 12; e.setAttribute('fill', groot ? was(vul) : VERF[vul]);
        if (r && Number(e.getAttribute('rx')) > 9) return;
        // de trek: een omtrek die met de hand is gezet, dus de tweede haal valt er net naast
        const breekt = svg.id === 'dijk-svg' && vul !== '#f2d68a'; // zee en dijk schuiven hier in elkaar, een omtrek zou de naden tonen
        if (!lijn && !breekt && groot && vul !== '#eef6fc' && vul !== '#d5e2ec' && !e.getAttribute('opacity')) { e.setAttribute('stroke', TREK); e.setAttribute('stroke-width', 1.5); e.setAttribute('stroke-linejoin', 'round'); if (!r) e.after(na(e, { fill: 'none', 'stroke-width': .8, 'stroke-opacity': .55, transform: 'translate(1.3 .9)' })); }
      }
      if (lijn === K.T || lijn === '#0a1f3a') { e.setAttribute('stroke', TREK); if (!stippel && dik > 1.7 && !r && !c) e.after(na(e, { fill: 'none', stroke: TREK, 'stroke-width': .8, 'stroke-opacity': .5, transform: 'translate(1.6 1.1)' })); }
      else if (VERF[lijn] && vul === 'none' || VERF[lijn] && !vul) {
        e.setAttribute('stroke', VERF[lijn]); if (stippel) return;
        // gras: korte penseelstreepjes overeind
        if (/^#(6fbf4b|b7bd55)$/.test(lijn)) e.after(na(e, { stroke: '#2f5f3a', 'stroke-width': dik + 3, 'stroke-dasharray': '1.3 5.2', 'stroke-linecap': 'butt', 'stroke-opacity': .75 }));
        else if (e.classList.contains('lijn')) e.after(na(e, { fill: 'none', stroke: '#fff', 'stroke-width': 1.1, 'stroke-opacity': .5, 'stroke-dasharray': '22 7' }));
      }
    });
    // ossenkopjes onder de voorstelling, voegen en glans erbovenop, letters als laatste
    const kop = el('g', { opacity: klein ? .5 : lijnen ? .7 : .42 }), k = klein ? .55 : .8;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const [x, y, a, c] of [[i, j, 1, 1], [i + 1, j, -1, 1], [i, j + 1, 1, -1], [i + 1, j + 1, -1, -1]]) { const u = document.createElementNS(NS, 'use'); u.setAttribute('href', '#ossenkop'); u.setAttribute('transform', `translate(${(x * tb).toFixed(1)} ${(y * th).toFixed(1)}) scale(${a * k} ${c * k})`); kop.append(u); }
    const lucht = svg.querySelector(':scope > rect'), vol = lucht && lucht.width.baseVal.value >= b - 1; if (!los) vol ? lucht.after(kop) : svg.prepend(kop);
    let d = ''; for (let i = 1; i < n; i++) d += `M${(i * tb).toFixed(1)} 0V${h}`; for (let j = 1; j < m; j++) d += `M0 ${(j * th).toFixed(1)}H${b}`;
    const voeg = lijnen ? [el('rect', { x: 3, y: 3, width: b - 6, height: h - 6, rx: 9, fill: 'none', stroke: TREK, 'stroke-width': 1.4, 'stroke-opacity': .55 })] : los ? [] : [el('path', { d, fill: 'none', stroke: '#8496ab', 'stroke-width': 1.9, 'stroke-opacity': .6 }), el('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 1.1, 'stroke-opacity': .85, transform: 'translate(1.3 1.3)' })];
    lijnen ? kop.after(...voeg) : svg.append(...voeg); svg.querySelectorAll(':scope > text').forEach(t => svg.append(t));
    // een label met een vakje eromheen blijft bij zijn letters
    if (svg.id === 'straks-svg') svg.querySelectorAll(':scope > rect[rx="14"], :scope > circle').forEach(e => svg.querySelector(':scope > text').before(e));
  }
  K.maat = (svg, h) => { const b = oud(svg, h); if (b) queueMicrotask(() => schilder(svg)); return b; };
  window.tekenGrafiek = (svg, o) => { grafiek(svg, o); schilder(svg); };
  document.querySelectorAll('.richtingen svg').forEach(schilder);

  /* de kaarten: zelfde kleuren, met een kobalten kustlijn, voegen, een schip en een windroos op zee */
  const P = { zee: 'M-30 8Q0 16 30 8L25 20Q0 25 -24 20Z', mast: 'M-14 10V-24M4 11V-34M19 9V-18M-30 8L-41 1M30 8l7-7', zeil: 'M-22 -6Q-15 -10 -6 -6Q-8 -14 -7 -21Q-15 -25 -21 -21Q-24 -14 -22 -6ZM-5 -4Q4 -9 14 -4Q11 -12 12 -18Q4 -22 -3 -18Q-6 -12 -5 -4ZM-3 -21Q4 -25 11 -21L9 -31Q4 -33 -1 -31ZM13 0Q19 -3 26 0Q24 -8 25 -15Q19 -18 14 -15Q12 -8 13 0Z', vlag: 'M4 -34q7 -4 12 0q-6 0 -12 4ZM19 -18q5 -3 9 0q-5 0 -9 3Z', golf: 'M-44 27q8 -6 16 0t16 0t16 0t16 0t16 0M-34 33q7 -5 14 0t14 0t14 0' };
  K.kust = (x, beeld, b, h) => { x.save(); x.shadowColor = TREK; const p = x.getTransform().a; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { x.shadowOffsetX = a * p; x.shadowOffsetY = c * p; x.drawImage(beeld, 0, 0, b, h); } x.restore(); x.drawImage(beeld, 0, 0, b, h); };
  K.tegels = (x, b, h) => {
    const [n, m, tb, th] = verdeel(b, h), kleur = (a, w) => { x.strokeStyle = a; x.lineWidth = w; }; x.save(); x.lineCap = x.lineJoin = 'round';
    x.save(); x.translate(b * .2, h * .235); const s = Math.min(1.5, b / 400) * .95; x.scale(s, s); kleur(TREK, 1.5); for (const [d, v] of [['mast'], ['zee', '#8db7e0'], ['zeil', '#fff'], ['vlag', '#c9502f'], ['golf']]) { const q = new Path2D(P[d]); if (v) { x.fillStyle = v; x.fill(q); } x.stroke(q); } x.restore();
    x.save(); x.translate(b * .15, h * .47); x.scale(s, s); kleur(TREK, 1.2); x.beginPath(); x.arc(0, 0, 13, 0, 7); x.stroke(); for (let i = 0; i < 8; i++) { const l = i % 2 ? 14 : 25; x.beginPath(); x.moveTo(0, 0); x.lineTo(-4, -6); x.lineTo(0, -l); x.closePath(); x.fillStyle = TREK; x.fill(); x.stroke(); x.beginPath(); x.moveTo(0, 0); x.lineTo(4, -6); x.lineTo(0, -l); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.stroke(); x.rotate(Math.PI / 4); } x.restore();
    const kop = new Path2D('M3 14C3 8 8 3 14 3M7 11q6 0 7 6M11 7q0 6 6 7M5 18q-1 4 3 5M18 5q4-1 5 3M9 9l6 6'); for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { x.save(); x.translate(u * b, v * h); x.scale(u ? -1.2 : 1.2, v ? -1.2 : 1.2); kleur(TREK, 1.6); x.stroke(kop); x.restore(); }
    for (const [k, w, a] of [['rgb(90 110 135 / .5)', 1.7, 0], ['rgb(255 255 255 / .75)', 1, 1.2]]) { kleur(k, w); x.beginPath(); for (let i = 1; i < n; i++) { x.moveTo(i * tb + a, 0); x.lineTo(i * tb + a, h); } for (let j = 1; j < m; j++) { x.moveTo(0, j * th + a); x.lineTo(b, j * th + a); } x.stroke(); }
    x.restore();
  };
})();
