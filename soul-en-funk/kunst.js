/* De tekeningen als quilt: elke speler is een lap katoen met een eigen print, genaaid op een deken van lichte lappen, met een rand van driehoekjes.
   Kleuren en plaatsen zijn gelijk aan die van teken.js. Het stilstaande deel van het weefsel wordt één keer genaaid en bewaard, daarna komt alleen de lap die klinkt er los bovenop. */
(function () {
  'use strict';
  const D = window.Teken, { KLEUR, INKT, klem, licht } = D, V = 2;
  let q = 31; const kans = () => (q = q * 16807 % 2147483647) / 2147483647;
  const tegel = (m, f) => { const z = document.createElement('canvas'); z.width = z.height = m * V; const c = z.getContext('2d'); c.scale(V, V); f(c, m); return z; };
  const rond = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  /* katoen: draden over en onder elkaar, heel licht */
  const draden = (c, m, a = .1) => { for (let i = 0; i < m; i += 2) { c.fillStyle = `rgb(255 255 255 / ${a * (.6 + kans() * .8)})`; c.fillRect(i, 0, 1, m); c.fillStyle = `rgb(20 0 40 / ${a * .55 * (.6 + kans() * .8)})`; c.fillRect(0, i, m, 1); } };
  /* zes prints, zodat een speler ook zonder zijn kleur te herkennen is */
  const W = 'rgb(255 255 255 / .5)', PRINT = {
    slag: [12, c => { c.fillStyle = W; rond(c, 3, 3, 1.6); rond(c, 9, 9, 1.6); }],
    bas: [10, c => { c.fillStyle = 'rgb(255 255 255 / .36)'; c.fillRect(0, 1, 10, 2); c.fillRect(0, 6, 10, 1); }],
    gitaar: [16, c => { c.fillStyle = 'rgb(255 255 255 / .26)'; c.fillRect(0, 0, 8, 16); c.fillRect(0, 0, 16, 8); }],
    toets: [14, c => { c.strokeStyle = W; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 7); c.lineTo(7, 0); c.lineTo(14, 7); c.lineTo(7, 14); c.closePath(); c.stroke(); }],
    blaas: [18, c => { for (const [x, y] of [[5, 5], [14, 14]]) { c.fillStyle = 'rgb(255 236 170 / .85)'; for (let i = 0; i < 5; i++) rond(c, x + Math.cos(i * 1.257) * 2.3, y + Math.sin(i * 1.257) * 2.3, 1.5); c.fillStyle = '#ffb52e'; rond(c, x, y, 1.2); } }],
    stem: [16, c => { c.strokeStyle = W; c.lineWidth = 1.5; c.lineCap = 'round'; for (const y of [2, 10]) { c.beginPath(); c.moveTo(0, y + 2); c.quadraticCurveTo(4, y - 2, 8, y + 2); c.quadraticCurveTo(12, y + 6, 16, y + 2); c.stroke(); } }]
  };
  const lap = (kleur, print) => tegel(PRINT[print][0], (c, m) => { c.fillStyle = kleur; c.fillRect(0, 0, m, m); PRINT[print][1](c); draden(c, m); });
  const LAP = {}, NAAR = {}; for (const r in KLEUR) { LAP[r] = lap(KLEUR[r], r); NAAR[KLEUR[r]] = r; }
  const GRIJS = tegel(12, (c, m) => { c.fillStyle = '#c3b8cf'; c.fillRect(0, 0, m, m); draden(c, m, .2); });
  const BODEM = [['#fffdf8', '#f3e8dc'], ['#fbf4f9', '#eadff0']].map(([a, b], n) => tegel(24, (c, m) => { c.fillStyle = a; c.fillRect(0, 0, m, m); c.fillStyle = b; if (n) for (const [x, y] of [[6, 6], [18, 18]]) rond(c, x, y, 1.5); else for (const [x, y] of [[6, 18], [18, 6]]) { c.fillRect(x - 2.2, y - .5, 4.4, 1); c.fillRect(x - .5, y - 2.2, 1, 4.4); } draden(c, m, .07); }));
  /* een patroon op ware grootte, per doek bewaard */
  const vullingen = new WeakMap(), stof = (c, z) => { let m = vullingen.get(c); if (!m) vullingen.set(c, m = new Map()); if (!m.has(z)) { const p = c.createPattern(z, 'repeat'); p.setTransform(new DOMMatrix().scale(1 / V)); m.set(z, p); } return m.get(z); };
  const pad = (c, x, y, b, h, r) => { c.beginPath(); c.roundRect(x, y, b, h, Math.min(r, b / 2, h / 2)); };
  const steek = (c, k, w = 1.3, d = [4, 3]) => { c.strokeStyle = k; c.lineWidth = w; c.lineCap = 'butt'; c.setLineDash(d); c.stroke(); c.setLineDash([]); };
  /* een lap op de deken: schaduw, stof, en een stiksel langs de rand als er plaats voor is */
  function naai(c, x, y, b, h, vul, r = 2) {
    pad(c, x + .6, y + 1.6, b, h, r); c.fillStyle = 'rgb(36 16 56 / .22)'; c.fill(); pad(c, x, y, b, h, r); c.fillStyle = vul; c.fill();
    if (b > 11 && h > 11) { pad(c, x + 2.6, y + 2.6, b - 5.2, h - 5.2, 1); steek(c, 'rgb(255 255 255 / .92)', 1.2, [3.5, 2.5]); }
  }
  /* de deken: vierkante lappen om en om, met een stiksel in elke lap */
  function deken(c, x, y, b, h, kol, rij) {
    const w = b / kol, v = h / rij; for (let i = 0; i < kol; i++) for (let j = 0; j < rij; j++) { c.fillStyle = stof(c, BODEM[(i + j) % 2]); c.fillRect(x + i * w, y + j * v, w + .5, v + .5); }
  }
  /* onder een grafiek: één lap met een schuin ruitjesstiksel, want rechte naden zou je voor hulplijnen aanzien */
  function ondergrond(c, b, h) { c.fillStyle = stof(c, BODEM[0]); c.fillRect(0, 0, b, h); c.save(); c.beginPath(); c.rect(0, 0, b, h); c.clip(); c.beginPath(); for (let x = -h; x < b + h; x += 46) { c.moveTo(x, 0); c.lineTo(x + h, h); c.moveTo(x, 0); c.lineTo(x - h, h); } steek(c, '#eadfe9', 1.2, [4, 3.5]); c.restore(); }

  const vlak = D.vlak; D.vlak = (c, x, y, b, h, k, r = 3) => {
    if (k === '#fff' && x === 0 && y === 0) return ondergrond(c, b, h);
    if (NAAR[k] && b > 0 && h > 0) return naai(c, x, y, b, h, stof(c, LAP[NAAR[k]]), r); vlak(c, x, y, b, h, k, r);
  };
  /* een dikke lijn is een lint, met een stiksel in het midden */
  const lijn = D.lijn; D.lijn = (c, p, k = INKT, w = 3) => { if (w >= 5 && k !== INKT) lijn(c, p.map(([x, y]) => [x + .6, y + 1.8]), 'rgb(36 16 56 / .2)', w); lijn(c, p, k, w); if (w >= 5 && k !== INKT) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); steek(c, 'rgb(255 255 255 / .9)', 1.4, [5, 4]); } };
  /* een stip is een knoop met vier gaatjes */
  D.knoop = (c, x, y, r, k) => { c.fillStyle = 'rgb(36 16 56 / .25)'; rond(c, x + .7, y + 2, r + 1); c.fillStyle = k; c.strokeStyle = INKT; c.lineWidth = 2.2; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); if (r > 7) { c.strokeStyle = 'rgb(36 16 56 / .3)'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, r * .68, 0, 7); c.stroke(); } c.fillStyle = INKT; const g = r * .27; for (const a of [-1, 1]) for (const b of [-1, 1]) rond(c, x + a * g, y + b * g, Math.max(.8, r * .12)); };
  D.stof = (c, k) => NAAR[k] ? stof(c, LAP[NAAR[k]]) : k;

  /* het weefsel, met dezelfde maten als in teken.js */
  function lappen(c, x, y, b, h, L, uit, rijen, nu) { // nu < 0: alles behalve wat klinkt; anders alleen wat nu klinkt
    const rh = h / rijen.length, sb = b / L.heel;
    rijen.forEach((r, i) => {
      const my = y + rh * (i + .5), dood = uit.has(r), vul = stof(c, dood ? GRIJS : LAP[r]); if (nu >= 0 && dood) return;
      if (nu < 0) { const leeg = !L.stem[r].length; c.beginPath(); c.moveTo(x + 3, my); c.lineTo(x + b - 3, my); steek(c, leeg ? '#d8cce2' : licht(dood ? '#8d7fa0' : KLEUR[r], .6), leeg ? 1.4 : Math.max(2, rh * .07), [6, 4]); }
      L.stem[r].forEach(([s, d, g, w]) => {
        const raak = nu >= s && nu < s + Math.max(d, .9); if (nu >= 0 && !raak) return; const g2 = klem(g, .3, 1.25), H = rh * (raak ? .92 : .74), X = x + s * sb + 1, B = Math.max(2.5, d * sb - 2);
        if (r !== 'slag') naai(c, X, my - H * g2 / 2, B, H * g2, vul);
        else if (w === 'h' || w === 'o' || w === 't' || w === 'b') naai(c, X + B * .2, my - rh * .43, B * .6, rh * (raak ? .2 : .14), vul);
        else if (w === 'k' || w === 'm' || w === 'q') naai(c, X, my + rh * .04, B, rh * .38 * Math.min(1, g2 + .2), vul);
        else naai(c, X, my - rh * .22, B, rh * .24 * Math.min(1, g2 + .1), licht(dood ? '#8d7fa0' : '#0a6b55', dood ? .7 : g2 < .5 ? .5 : 1));
      });
    });
  }
  const bewaard = new WeakMap();
  D.weefsel = (c, x, y, b, h, L, { uit = new Set(), fase = -1, rijen = window.Klank.SPELERS } = {}) => {
    const s = Math.min(2, devicePixelRatio || 1), sleutel = [b, h, s, [...uit], rijen].join('|'), nu = fase < 0 ? -1 : fase * L.heel, sb = b / L.heel; let v = bewaard.get(c);
    if (!v || v.L !== L || v.sleutel !== sleutel) {
      const z = v ? v.z : document.createElement('canvas'), k = z.getContext('2d'); z.width = Math.round(b * s); z.height = Math.round(h * s); k.setTransform(s, 0, 0, s, 0, 0);
      const tel = L.heel / L.spb * 4; deken(k, 0, 0, b, h, tel, rijen.length); const kwart = L.spb / 4;
      for (let i = kwart; i < L.heel; i += kwart) { k.beginPath(); k.moveTo(i * sb, 0); k.lineTo(i * sb, h); steek(k, i % L.spb === 0 ? '#a58fbd' : '#cfbedd', i % L.spb === 0 ? 2 : 1.4, [5, 3]); }
      lappen(k, 0, 0, b, h, L, uit, rijen, -1); v = { L, sleutel, z }; bewaard.set(c, v);
    }
    c.drawImage(v.z, x, y, b, h); if (nu < 0) return;
    c.fillStyle = '#ffc83d66'; c.fillRect(x + Math.floor(nu) * sb, y, sb, h); lappen(c, x, y, b, h, L, uit, rijen, nu);
  };

  /* de rand van de deken: driehoekjes in de kleuren van de spelers */
  const k = Object.values(KLEUR), n = 12, m = n * 6; let rand = `<rect width="${m}" height="${m}" fill="#fff6e6"/>`;
  for (let i = 0; i < 6; i++) for (const [x, y, d] of [[i, 0, 0], [5, i, 1], [5 - i, 5, 2], [0, 5 - i, 3]]) rand += `<path transform="translate(${x * n + n / 2} ${y * n + n / 2}) rotate(${d * 90})" d="M-6 6L0 -5L6 6Z" fill="${k[(i + d) % 6]}"/>`;
  document.documentElement.style.setProperty('--rand-quilt', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${m}" height="${m}">${rand}</svg>`)}")`);
  document.documentElement.style.setProperty('--katoen', `url(${tegel(24, (c, w) => draden(c, w, .16)).toDataURL()})`);

  /* de kaart: het land als lap op blauwe stof, vastgezet met een stiksel */
  D.kaartstof = svg => {
    const [, land] = svg.querySelectorAll(':scope > rect, :scope > g'), e = svg.viewBox.baseVal.width / (svg.clientWidth || 500), p = land.querySelector('path'), z = p.cloneNode(false), s = p.cloneNode(false), kx = land.getAttribute('transform');
    s.setAttribute('fill', 'rgb(36 16 56 / .2)'); s.setAttribute('transform', `translate(${1.5 * e} ${2.5 * e})`); p.before(s);
    z.setAttribute('fill', 'none'); z.setAttribute('stroke', '#c98a2e'); z.setAttribute('stroke-width', 1.6); z.setAttribute('vector-effect', 'non-scaling-stroke'); z.setAttribute('stroke-dasharray', '5 3.5'); p.after(z);
    const r = svg.firstElementChild, vb = svg.viewBox.baseVal, ns = 'http://www.w3.org/2000/svg', g = document.createElementNS(ns, 'g'), w = 15 * e; g.setAttribute('pointer-events', 'none');
    let d = ''; for (let x = vb.x; x < vb.x + vb.width; x += w) for (let y = vb.y, j = 0; y < vb.y + vb.height; y += w, j++) d += `M${(x + (j % 2) * w / 2).toFixed(2)} ${y.toFixed(2)}h0`;
    g.innerHTML = `<path d="${d}" stroke="#fff" stroke-opacity=".75" stroke-width="${3.4 * e}" stroke-linecap="round"/>`; r.after(g);
    const rivier = svg.querySelector(':scope > path'); if (rivier) { const t = rivier.cloneNode(false); t.setAttribute('stroke', '#fff'); t.setAttribute('stroke-width', 1.2 * e); t.setAttribute('stroke-dasharray', `${4 * e} ${3 * e}`); rivier.after(t); }
  };
})();
