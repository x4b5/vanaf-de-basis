/* De tekeningen als borduurwerk: linnen als grond, vlakken in satijnsteek, draden in stiksteek, stippen als knoopjes.
   De tekencode zelf blijft gelijk. Zodra een tekening klaar is, loopt borduur() er één keer langs en maakt van elke kleur garen.
   Lijnen waar je een waarde aan afleest, houden een doorlopende kern. Van een gekleurd vlak verandert alleen de vulling, niet de rand. */
(function () {
  'use strict';
  const K = window.Teken, oud = K.maat, NS = 'http://www.w3.org/2000/svg', M = 60, V = 3;
  document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs></defs></svg>');
  const defs = document.body.firstElementChild.firstElementChild, klaar = {};
  let q = 23; const kans = () => (q = q * 16807 % 2147483647) / 2147483647;
  const patroon = (id, m, teken, draai = 0) => {
    if (klaar[id]) return klaar[id];
    const z = document.createElement('canvas'); z.width = z.height = m * V; const c = z.getContext('2d'); c.scale(V, V); teken(c, m);
    defs.insertAdjacentHTML('beforeend', `<pattern id="${id}" width="${m}" height="${m}" patternUnits="userSpaceOnUse"${draai ? ` patternTransform="rotate(${draai})"` : ''}><image href="${z.toDataURL()}" width="${m}" height="${m}"/></pattern>`);
    return klaar[id] = `url(#${id})`;
  };
  const sleutel = k => k.replace(/[^a-z0-9]/gi, '');
  // linnen: draden over en onder elkaar, met hier en daar een dikkere
  const linnen = (kl, sterk = 1) => patroon('linnen' + sleutel(kl) + sterk * 10, M, (c, m) => {
    c.fillStyle = kl; c.fillRect(0, 0, m, m);
    for (let i = 0; i < m / 2; i++) for (let j = 0; j < m / 2; j++) { const op = (i + j) % 2; c.fillStyle = `rgb(255 255 255 / ${((.16 + kans() * .22) * sterk).toFixed(3)})`; op ? c.fillRect(i * 2, j * 2 + .3, 2, 1.1) : c.fillRect(i * 2 + .3, j * 2, 1.1, 2); c.fillStyle = `rgb(70 45 20 / ${((.05 + kans() * .06) * sterk).toFixed(3)})`; op ? c.fillRect(i * 2, j * 2 + 1.5, 2, .5) : c.fillRect(i * 2 + 1.5, j * 2, .5, 2); }
    for (let i = 0; i < 5; i++) { c.fillStyle = `rgb(90 60 25 / ${(.028 * sterk).toFixed(3)})`; const p = Math.floor(kans() * m / 2) * 2; i % 2 ? c.fillRect(0, p, m, 1.6) : c.fillRect(p, 0, 1.6, m); }
  });
  // satijnsteek: lange draden naast elkaar, om en om verspringend
  const satijn = (kl, hoek) => patroon('satijn' + sleutel(kl) + hoek, M, (c, m) => {
    c.fillStyle = kl; c.fillRect(0, 0, m, m);
    for (let j = 0; j < m / 2; j++) {
      const y = j * 2, t = kans(); c.fillStyle = t > .5 ? `rgb(255 255 255 / ${((t - .5) * .34).toFixed(3)})` : `rgb(10 20 30 / ${((.5 - t) * .26).toFixed(3)})`; c.fillRect(0, y, m, 2);
      c.fillStyle = 'rgb(255 255 255 / .2)'; c.fillRect(0, y + .35, m, .55); c.fillStyle = 'rgb(10 20 30 / .17)'; c.fillRect(0, y + 1.6, m, .4);
      const x = (j % 3) * 10 + kans() * 6; for (const d of [0, 30]) { c.fillStyle = 'rgb(10 20 30 / .3)'; c.fillRect(x + d, y + .2, .7, 1.6); c.fillStyle = 'rgb(255 255 255 / .4)'; c.fillRect(x + d + .9, y + .3, 2.4, .9); }
    }
  }, hoek);
  const HOEK = [-38, 24, -12, 52, 82, -64], kleur = k => k && k !== 'none' && k !== 'transparent' && !k.startsWith('url');
  const GROND = new Set(['#fff', K.K.lucht, K.K.aarde, '#e4efcf', '#dff0dc', '#fff2c4', '#cfeacb']);
  const eraf = (e, o) => { const n = e.cloneNode(false); ['id', 'class', 'opacity', 'data-i', 'data-j'].forEach(a => n.removeAttribute(a)); n.setAttribute('class', 'garen'); n.setAttribute('pointer-events', 'none'); for (const a in o) n.setAttribute(a, o[a]); return n; };
  const maten = e => e.tagName === 'circle' ? e.r.baseVal.value * 2 : e.tagName === 'ellipse' ? Math.max(e.rx.baseVal.value, e.ry.baseVal.value) * 2 : e.tagName === 'rect' ? Math.min(e.width.baseVal.value, e.height.baseVal.value) : 40;

  function borduur(svg) {
    if (svg.querySelector('.garen')) return; const kaart = svg.id === 'kaart-svg'; let n = 0;
    svg.querySelectorAll('path, rect, circle, ellipse').forEach(e => {
      if (e.closest('[data-cijfer]') || e.querySelector('animateMotion')) return;
      const vul = e.getAttribute('fill'), lijn = e.getAttribute('stroke'), dik = Number(e.getAttribute('stroke-width') || 1), m = maten(e); n++;
      if (kaart && e.dataset.i) { e.after(eraf(e, { fill: 'url(#kruis)' })); return; }
      if (kleur(vul) && GROND.has(vul)) e.setAttribute('fill', linnen(vul, vul === K.K.aarde ? 1.5 : 1));
      else if (kleur(vul) && !vul.startsWith('var') && m > 15 && !(e.tagName === 'rect' && e.closest('.knoop'))) {
        e.setAttribute('fill', satijn(vul, HOEK[n % 6]));
        // de rand van een vlak zonder omlijning: de uiteinden van de steken, en eronder een dun schaduwtje op het doek
        if (!lijn && e.tagName !== 'rect') { e.before(eraf(e, { fill: '#2a1c10', opacity: .2, transform: 'translate(.8 1.8)' })); e.setAttribute('stroke', vul); e.setAttribute('stroke-width', 2.4); e.setAttribute('stroke-dasharray', '1.5 .9'); }
      } else if (kleur(vul) && (e.tagName === 'circle' && m > 6 && m <= 40)) {
        // een geborduurd knoopje: de draad draait één keer rond
        const x = e.cx.baseVal.value, y = e.cy.baseVal.value, r = m / 2, k = document.createElementNS(NS, 'path');
        k.setAttribute('d', `M${x - r * .55} ${y + r * .1}A${r * .55} ${r * .55} 0 1 1 ${x + r * .2} ${y + r * .5}`); k.setAttribute('fill', 'none'); k.setAttribute('stroke', '#fff'); k.setAttribute('stroke-opacity', .5); k.setAttribute('stroke-width', Math.max(1, r * .2)); k.setAttribute('stroke-linecap', 'round'); k.setAttribute('class', 'garen'); k.setAttribute('pointer-events', 'none');
        if (!e.closest('.knoop')) e.after(k);
      }
      if (e.tagName !== 'path' || !kleur(lijn) || !kleur(lijn) || e.getAttribute('stroke-dasharray') || lijn === K.T || vul !== 'none' || dik < 1.2) return;
      if (dik >= 10) { e.setAttribute('stroke', satijn(lijn, -64)); return; }
      if (dik < 3) { if (!svg.dataset.kern) { e.setAttribute('stroke-dasharray', '7 1.5'); e.setAttribute('stroke-linecap', 'butt'); } return; }
      e.before(eraf(e, { stroke: '#2a1c10', opacity: .2, transform: 'translate(.8 1.8)' }));
      e.after(eraf(e, { stroke: '#fff', 'stroke-opacity': .42, 'stroke-width': dik * .5, 'stroke-dasharray': `${Math.max(2, dik * .45)} ${Math.max(3, dik * .6)}`, 'stroke-linecap': 'butt' }), eraf(e, { stroke: '#1a1208', 'stroke-opacity': .22, 'stroke-width': dik, 'stroke-dasharray': `.9 ${Math.max(2, dik * .45) + Math.max(3, dik * .6) - .9}`, 'stroke-linecap': 'butt' }));
    });
    // de zoom: een rijgsteek langs de rand van het doek
    if (svg.id === 'gok-svg') return;
    const [, , b, h] = svg.getAttribute('viewBox').split(' ').map(Number), z = document.createElementNS(NS, 'rect');
    Object.entries({ x: 5, y: 5, width: b - 10, height: h - 10, rx: 9, fill: 'none', stroke: '#7a3bd0', 'stroke-width': 2.2, 'stroke-dasharray': '8 5', 'stroke-opacity': .75, class: 'garen', 'pointer-events': 'none' }).forEach(a => z.setAttribute(...a));
    const eerste = svg.querySelector(':scope > text, :scope > g'); eerste ? eerste.before(z) : svg.append(z);
  }
  // kruissteek voor de kaart onderaan
  patroon('kruis', 8, c => { c.lineCap = 'round'; for (const [a, b, w, k] of [[[1, 7], [7, 1], 2, '10 30 20 / .1'], [[1, 1], [7, 7], 2, '10 30 20 / .14'], [[1, .6], [7, 6.6], 1.5, '255 255 255 / .42']]) { c.strokeStyle = `rgb(${k})`; c.lineWidth = w; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } });
  // elke tekening vraagt eerst haar maat en vult zich dan; meteen daarna komt het borduurwerk
  K.maat = (svg, h) => { const b = oud(svg, h); if (b) queueMicrotask(() => borduur(svg)); return b; };
})();
