/* De tekeningen als mozaïek: elk vlak is gelegd met steentjes in een voeg van kalk, elke omtrek is een rij donkere steentjes.
   De kleuren blijven die van de tekencode. Over elk vlak komt een doorzichtig legpatroon, dus gelijke kleuren blijven ook gelijk.
   Voor de getekende octopus op canvas legt steentjes() een mozaïek van de beeldpunten zelf. De meting van de camouflage gebeurt daarvoor. */
(function () {
  'use strict';
  const K = window.Teken, oud = K.maat, M = 108, V = 3, INKT = K.K.inkt;
  document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs></defs></svg>');
  const defs = document.body.firstElementChild.firstElementChild;
  let q = 77; const kans = () => (q = q * 16807 % 2147483647) / 2147483647;
  // hoekpunten van een scheef rooster: n bij m, met een vaste afwijking per punt
  const rooster = (n, m, los, rond) => { const p = Array.from({ length: (n + 1) * (m + 1) }, () => [(kans() - .5) * los, (kans() - .5) * los]); return (i, j) => { const [a, b] = p[rond ? (j % m) * (n + 1) + i % n : j * (n + 1) + i]; return [i + a, j + b]; }; };
  // een steentje: het vierkant tussen vier hoekpunten, iets naar binnen gehaald voor de voeg
  function steen(c, h, i, j, d, voeg) { const p = [h(i, j), h(i + 1, j), h(i + 1, j + 1), h(i, j + 1)], x = (p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4 * d, y = (p[0][1] + p[1][1] + p[2][1] + p[3][1]) / 4 * d, f = 1 - voeg / d; c.beginPath(); p.forEach(([a, b], k) => c[k ? 'lineTo' : 'moveTo'](x + (a * d - x) * f, y + (b * d - y) * f)); c.closePath(); return [x, y]; }
  function legsel(id, d, voeg, draai, sterk, maal = 1) {
    const n = Math.round(M / d), z = document.createElement('canvas'); z.width = z.height = M * V; const c = z.getContext('2d'), h = rooster(n, n, .3, true); c.scale(V, V); c.fillStyle = voeg; c.fillRect(0, 0, M, M);
    for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) {
      const a = (i + n) % n, b = (j + n) % n, g = (u, v) => { const [x, y] = h((a + u - i) % n, (b + v - j) % n), kx = (a + u - i) % n, ky = (b + v - j) % n; return [x - kx + u, y - ky + v]; };
      const t = Math.sin(a * 12.99 + b * 78.23) * 43758.5; const r = t - Math.floor(t);
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; steen(c, g, i, j, d, 1.35); c.fill(); c.globalCompositeOperation = 'source-over';
      c.fillStyle = r > .5 ? `rgb(255 255 255 / ${((r - .5) * .5 * sterk).toFixed(3)})` : `rgb(45 10 40 / ${((.5 - r) * .36 * sterk).toFixed(3)})`; c.fill();
      // licht van linksboven op de rand van het steentje
      c.save(); c.clip(); c.lineWidth = 1; c.strokeStyle = 'rgb(255 255 255 / .38)'; c.translate(.35, .35); c.stroke(); c.restore();
    }
    defs.insertAdjacentHTML('beforeend', `<pattern id="${id}" width="${M}" height="${M}" patternUnits="userSpaceOnUse" patternTransform="rotate(${draai}) scale(${maal})"><image href="${z.toDataURL()}" width="${M}" height="${M}"/></pattern>`);
  }
  [0, 32, -28].forEach((g, i) => { legsel('licht' + i, 9, 'rgb(120 92 100 / .34)', g, .8); legsel('donker' + i, 9, 'rgb(255 240 226 / .5)', g, 1); });
  legsel('grond', 12, 'rgb(90 80 100 / .17)', 0, .55); legsel('fijn', 7.2, 'rgb(255 240 226 / .42)', 0, .9);
  // de doorsnede van het lijf wordt op een telefoon verkleind, dus daar zijn de steentjes groter
  [0, 32, -28].forEach((g, i) => { legsel('Glicht' + i, 9, 'rgb(120 92 100 / .34)', g, .8, 1.6); legsel('Gdonker' + i, 9, 'rgb(255 240 226 / .5)', g, 1, 1.6); }); legsel('Ggrond', 12, 'rgb(90 80 100 / .17)', 0, .55, 1.6);

  const helder = k => { const m = /^#(..)(..)(..)$/.exec(k) || /^rgb\((\d+),(\d+),(\d+)\)$/.exec(k); if (!m) return 200; const [r, g, b] = m.slice(1).map(v => k[0] === '#' ? parseInt(v, 16) : Number(v)); return .3 * r + .59 * g + .11 * b; };
  const na = (e, o) => { const n = e.cloneNode(false); ['id', 'class', 'opacity', 'stroke'].forEach(a => n.removeAttribute(a)); n.setAttribute('class', 'steentjes'); n.setAttribute('pointer-events', 'none'); for (const a in o) n.setAttribute(a, o[a]); return n; };
  function leg(svg) {
    if (svg.querySelector('.steentjes') || !svg.getAttribute('viewBox')) return;
    const [, , b, h] = svg.getAttribute('viewBox').split(' ').map(Number); let n = 0; const groot = ['d-svg', 'br-svg'].includes(svg.id) ? 'G' : '';
    if (svg.id === 'n-svg') svg.insertAdjacentHTML('afterbegin', `<rect width="${b}" height="${h}" fill="#ffffff"/>`);
    svg.querySelectorAll('path, rect, circle, ellipse').forEach(e => {
      if (e.closest('clipPath, [data-cijfer], [clip-path], .vraag')) return;
      const vul = e.getAttribute('fill'), lijn = e.getAttribute('stroke'), dik = Number(e.getAttribute('stroke-width') || 0), doos = e.getBBox(), m = Math.min(doos.width, doos.height);
      const label = e.tagName === 'rect' && Number(e.getAttribute('rx')) > 10, gevuld = vul && vul !== 'none' && !vul.startsWith('url');
      if (lijn && lijn !== 'none' && dik >= 2.4 && !e.getAttribute('stroke-dasharray')) {
        // een lijn wordt een rij steentjes: dunne voegen dwars op de lijn
        const l = Math.max(5, dik * 1.15); e.after(na(e, { fill: 'none', stroke: '#fff3e6', 'stroke-opacity': dik > 5 ? .62 : .8, 'stroke-width': dik + .3, 'stroke-dasharray': `1.1 ${K.f1(l)}`, 'stroke-linecap': 'butt' }));
      }
      if (!gevuld || label || m < 13 || vul.startsWith('rgba') || vul.startsWith('var')) return;
      const vlakte = doos.width >= b * .97 && doos.height >= h * .25;
      const soort = svg.id === 's-svg' ? 'fijn' : vlakte && helder(vul) > 150 ? 'grond' : (helder(vul) > 175 ? 'licht' : 'donker') + (e.tagName === 'rect' ? 0 : n++ % 3);
      e.after(na(e, { fill: `url(#${groot}${soort})`, 'stroke-width': 0 }));
    });
    if (svg.id === 'z-svg') { const v = svg.querySelector('clipPath rect'); if (v) svg.querySelector('[clip-path]').after(na(v, { fill: 'url(#licht0)' })); svg.querySelectorAll(':scope > rect[rx="14"], :scope > text').forEach(t => svg.append(t)); }
  }
  K.maat = (svg, h) => { const b = oud(svg, h); if (b) queueMicrotask(() => leg(svg)); return b; };

  K.leg = leg;

  /* mozaïek van een canvas: per steentje de gemiddelde kleur van vijf punten eronder */
  const bewaard = {};
  K.steentjes = (c, W, H, d) => {
    const n = Math.ceil(W / d), m = Math.ceil(H / d), s = n + ':' + m, h = bewaard[s] ||= rooster(n, m, .34), D = c.getImageData(0, 0, W, H).data; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    let r = 0, g = 0, b = 0; for (let i = 0; i < D.length; i += 4004) { r += D[i]; g += D[i + 1]; b += D[i + 2]; } const k = Math.ceil(D.length / 4004), voeg = [r, g, b].map(v => Math.round(v / k * .55 + 235 * .45)); c.fillStyle = `rgb(${voeg})`; c.fillRect(0, 0, W, H);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const [x, y] = steen(c, h, i, j, d, Math.max(1.1, d * .14)); let R = 0, G = 0, B = 0; for (const [u, v] of [[0, 0], [-.27, -.27], [.27, -.27], [-.27, .27], [.27, .27]]) { const p = (Math.min(H - 1, Math.max(0, Math.round(y + v * d))) * W + Math.min(W - 1, Math.max(0, Math.round(x + u * d)))) * 4; R += D[p]; G += D[p + 1]; B += D[p + 2]; }
      const f = .2 * (.93 + .14 * ((i * 7919 + j * 104729) % 97) / 97); c.fillStyle = `rgb(${Math.round(R * f)} ${Math.round(G * f)} ${Math.round(B * f)})`; c.fill();
    }
    c.restore();
  };
})();
