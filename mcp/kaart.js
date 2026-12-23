/* De metrokaart: één grote tekening waar de camera overheen beweegt, met een treintje dat over de sporen rijdt. */
(function () {
  'use strict';
  const { pad, vak, rond, lijn, halte, app, DIENST, VORM, LIJN, INKT } = window.Teken, { f1, reeks } = window.Helder;
  const svg = document.getElementById('kaart'), HOOG = 1100, AX = 520, MX = 1040, DX = 1840, POORT = 1590;
  const rij = (i, n) => HOOG * (i + .5) / n, perron = (i, n) => 550 + (i - (n - 1) / 2) * 60;
  const groot = (x, y, g, inhoud) => `<g transform="translate(${x} ${y}) scale(${g})">${inhoud}</g>`;
  const recht = p => 'M' + p.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L');
  /* metrolijn: recht, onder 45 graden schuin, weer recht */
  const spoor = (x1, y1, x2, y2, bij = 60) => { const h = Math.abs(y2 - y1), s = Math.min(h, x2 - x1 - bij - 20); return [[x1, y1], [x1 + bij, y1], [x1 + bij + s, y2], [x2, y2]]; };
  const naarDienst = j => spoor(MX + 80, perron(j, 3), DX - 110, rij(j, 3));
  const omkeer = p => p.slice().reverse();
  const heen = j => [[MX, perron(j, 3)], ...naarDienst(j)];

  const ROUTE = {
    vertrek: [[262, 550], [400, 550]],
    dood: [[640, 550], [700, 550], [800, 650], [800, 730]],
    station: [[640, 550], [MX, 550]],
    mail: [[MX, 550], ...heen(0)],
    agenda: [...omkeer(heen(0)), ...heen(1)],
    bestanden: [...omkeer(heen(0)), ...heen(2)],
    weg: [...omkeer(heen(2)), [MX, 1080]],
    app: [...omkeer(heen(1)), [640, 550]],
    verstuur: [[640, 550], [MX, 550], ...heen(0)],
    terug: [...omkeer(heen(0)), [MX, 550], [262, 550]]
  };
  const lengte = p => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
  function op(p, s) {
    s = Math.max(0, s);
    for (let i = 1; i < p.length; i++) { const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], l = Math.hypot(dx, dy); if (l && (s <= l || i === p.length - 1)) { const t = Math.min(1, s / l); return [p[i - 1][0] + dx * t, p[i - 1][1] + dy * t, Math.atan2(dy, dx) * 180 / Math.PI]; } s -= l; }
    return [...p[0], 0];
  }

  /* wat er op de kaart staat */
  const stand = { station: false, gelegd: 0, a: 3, d: 3, recht: { mail: 0, agenda: 0, bestanden: 0 }, wagens: ['vraag'], nadruk: '', gestolen: false };

  function mens(x, y) {
    return groot(x, y, 1.5, pad('M-26 62V20Q-26 -4 0 -4T26 20V62Z', '#ffd84a') + pad('M-20 62V96h15V70h10v26h15V62Z', '#1c4f86') + rond(0, -26, 21, '#f2b98c') + pad('M-21 -26Q-26 -52 2 -50Q24 -48 21 -28Q8 -38 -8 -36Q-16 -34 -21 -26Z', '#6b3f22') + rond(-7, -24, 2, INKT, 0) + rond(8, -24, 2, INKT, 0) + pad('M-6 -14q7 6 13 0', 'none', 2.4) + pad('M24 22Q44 26 48 8', 'none', 13) + pad('M24 22Q44 26 48 8', 'none', 8.5, '#ffd84a') + rond(49, 4, 6, '#f2b98c', 2.2));
  }
  function aiapp(x, y, hoofd) {
    if (!hoofd) return groot(x, y, 1.5, app(0, 0));
    /* het scherm van dichtbij, met een hoofd zonder handen erin */
    return vak(x - 120, y - 120, 240, 176, '#17473a', 4, 16) + vak(x - 104, y - 104, 208, 144, '#e9fff5', 0, 6) + pad(`M${x - 124} ${y + 56}h248l26 30h-300Z`, '#c9d8d2', 4) + pad(`M${x - 34} ${y + 70}h68`, 'none', 6, '#8fa8a0') +
      vak(x - 50, y - 86, 100, 88, '#ffd84a', 4, 26) + rond(x - 20, y - 48, 9, '#ffffff', 3) + rond(x + 20, y - 48, 9, '#ffffff', 3) + rond(x - 18, y - 47, 3.4, INKT, 0) + rond(x + 22, y - 47, 3.4, INKT, 0) + pad(`M${x - 14} ${y - 22}q14 10 28 0`, 'none', 4) + pad(`M${x} ${y - 86}v-10`, 'none', 4) +
      pad(`M${x - 24} ${y + 2}v14M${x + 24} ${y + 2}v14`, 'none', 5) + pad(`M${x - 84} ${y - 46}v24M${x + 84} ${y - 46}v24`, 'none', 4, '#7fcdb0');
  }
  /* het overstapstation, met de voorkant eraf: perrons links (clients) en rechts (servers) */
  function station(a, d) {
    const n = Math.max(a, d), t = 360, h = 380, b = 80;
    let s = vak(MX - b + 9, t + 11, 2 * b, h, INKT, 0, 34) + vak(MX - b, t, 2 * b, h, '#ffffff', 6, 34) + pad(`M${MX - b} ${t + 72}v-38q0 -34 34 -34h${2 * b - 68}q34 0 34 34v38Z`, LIJN.mcp, 6) + `<text x="${MX}" y="${t + 53}" text-anchor="middle" style="font:800 46px var(--titel);fill:#fff">MCP</text>`;
    for (let i = 0; i < a; i++) s += pad(`M${MX - b + 3} ${perron(i, a)}H${MX}`, 'none', 15, LIJN.mcp);
    for (let j = 0; j < d; j++) s += pad(`M${MX} ${perron(j, d)}H${MX + b - 3}`, 'none', 15, DIENST[j][1]);
    s += vak(MX - 17, perron(0, n) - 20, 34, (n - 1) * 60 + 40, '#ffffff', 6, 17);
    return s;
  }
  function poort(j) {
    const id = ['mail', 'agenda', 'bestanden'][j], r = stand.recht[id], y = rij(j, 3), k = DIENST[j][1], h = r ? -72 : 0;
    return vak(POORT - 13, y - 66, 26, 132, '#ffffff', 5, 8) + `<g class="slagboom" style="transform-origin:${POORT}px ${y - 48}px;transform:rotate(${h}deg)">` + pad(`M${POORT} ${y - 48}L${POORT - 4} ${y + 60}`, 'none', 18) + pad(`M${POORT} ${y - 48}L${POORT - 4} ${y + 60}`, 'none', 11, '#ffffff') + pad(`M${POORT} ${y - 40}v18M${POORT - 2} ${y}v18M${POORT - 3} ${y + 40}v14`, 'none', 11, r ? LIJN.mcp : '#e5432f') + '</g>' + rond(POORT, y - 84, 17, r === 2 ? '#ffd84a' : r ? '#9cf0cc' : '#ff8d7c', 5) + (j === 9 ? k : '');
  }

  /* de stad onder de kaart: water, parken en straten, heel licht */
  const ONDER = `<rect x="-900" y="-900" width="4000" height="3000" fill="#f2fff9"/>` + reeks(17, i => pad(`M${-700 + i * 230} -900V2100`, 'none', 5, '#e2f7ee')) + reeks(12, i => pad(`M-900 ${-700 + i * 230}H3100`, 'none', 5, '#e2f7ee')) +
    pad('M-900 300H60Q260 300 340 420T700 860T1300 960T1700 1180T3100 1250', 'none', 120, '#d0effb') + pad('M1240 20h180v120h-180ZM60 720h170v190h-170ZM1330 640h140v110h-140ZM700 60h130v150h-130Z', '#d3f3cf', 0) + reeks(7, i => rond([1275, 1330, 1385, 100, 190, 1370, 765][i], [70, 100, 60, 770, 850, 700, 130][i], 17, '#aee3a4', 0));

  function teken() {
    const { a, d } = stand; let s = ONDER;
    const naam = (x, y, t, bij = '') => `<text class="naam" x="${x}" y="${y}" dy="1.2em" text-anchor="middle">${t}${bij ? `<tspan class="rol" x="${x}" dy="1.25em">${bij}</tspan>` : ''}</text>`;
    if (!stand.net) s += lijn(recht([[262, 550], [420, 550]]), LIJN.mcp, 15);
    if (!stand.station) {
      let n = 0;
      for (let k = 0; k < a * d; k++) {
        /* begin bij de middelste app, zodat je eigen spoor er het eerst ligt */
        const i = (Math.floor(k / d) + 1) % a, j = k % d; if (n++ >= stand.gelegd) break;
        const y1 = rij(i, a) + (j - (d - 1) / 2) * 24, y2 = rij(j, d) + (i - (a - 1) / 2) * 24, x1 = AX + 125, x2 = DX - 125, h = Math.abs(y2 - y1), m = (x1 + x2) / 2;
        s += lijn(recht([[x1, y1], [m - h / 2, y1], [m + h / 2, y2], [x2, y2]]), DIENST[j][1], 9) + groot(x1, y1, 1.3, VORM[(i * 2 + j) % 5](0, 0)) + groot(x2, y2, 1.3, VORM[(i * 2 + j) % 5](0, 0));
      }
      if (!stand.gelegd) s += lijn(recht(ROUTE.dood.slice(0, 3).concat([[800, 770]])), '#8fa8a0', 13) + vak(758, 768, 84, 24, '#e5432f', 5, 5) + pad('M775 768l-10 24M800 768l-10 24M825 768l-10 24', 'none', 5, '#ffffff');
    } else {
      for (let i = 0; i < a; i++) { const h = Math.abs(rij(i, a) - perron(i, a)); s += lijn(recht([[AX + 100, rij(i, a)], [MX - 140 - h > AX + 110 ? MX - 140 - h : AX + 110, rij(i, a)], [MX - 140, perron(i, a)], [MX - 80, perron(i, a)]]), LIJN.mcp, 15); }
      for (let j = 0; j < d; j++) s += lijn(recht(spoor(MX + 80, perron(j, d), DX - 110, rij(j, d))), DIENST[j][1], 15);
      s += station(a, d);
      for (let i = 0; i < a; i++) s += halte(MX - 80, perron(i, a), 14); for (let j = 0; j < d; j++) s += halte(MX + 80, perron(j, d), 14);
      if (d === 3 && stand.poorten) s += [0, 1, 2].map(poort).join('');
    }
    if (!stand.net) s += mens(190, 540) + naam(190, 690, 'Jij');
    for (let i = 0; i < a; i++) { const zelf = a === 3 && i === 1; s += zelf ? aiapp(AX, 550, true) + (stand.net ? '' : halte(400, 550, 13)) + halte(640, 550, 13) + naam(AX, 640, 'AI-app', stand.rollen ? 'de host' : '') : aiapp(AX, rij(i, a)) + (stand.net ? naam(AX, rij(i, a) + 50, i === 1 ? 'Jouw app' : 'Andere app') : ''); }
    for (let j = 0; j < d; j++) s += groot(DX, rij(j, d), d > 3 ? 1.6 : 2.3, DIENST[j][2](0, 0)) + (d > 3 ? '' : halte(DX - 115, rij(j, d), 13)) + naam(DX, rij(j, d) + (d > 3 ? 62 : 88), DIENST[j][0]);
    if (stand.rollen) s += `<text class="rol" x="${MX - 100}" y="520" text-anchor="end">clients</text><text class="rol" x="${MX + 104}" y="${550 + 24}">servers</text>`;
    vast.innerHTML = s;
  }

  /* elke wagon draagt iets: jouw vraag, een mail, een tijd, of iemand die er niet hoort */
  const LADING = {
    vraag: () => vak(-19, -21, 38, 30, '#ffffff', 3, 7) + pad('M-6 9l-4 10l14 -10Z', '#ffffff', 3) + '<text y="2" text-anchor="middle" style="font:800 23px var(--titel)">?</text>',
    brief: () => vak(-23, -18, 46, 32, '#ffffff', 3, 4) + pad('M-22 -17L0 3L22 -17', 'none', 3),
    vreemd: () => vak(-23, -18, 46, 32, '#ff8d7c', 3, 4) + pad('M-9 -10L9 7M9 -10L-9 7', 'none', 5),
    tijd: () => rond(0, -2, 18, '#ffffff', 3) + pad('M0 -13V-2L8 3', 'none', 3.4),
    map: () => pad('M-22 14v-32h14l5 6h25v26Z', '#f66fae', 3)
  };
  const wagon = (soort, kop, om) => vak(-46, -34, 92, 62, soort === 'vreemd' ? '#5b3b3b' : '#ffd84a', 5, 16) + vak(-34, -26, 68, 42, soort === 'vreemd' ? '#ffd9d2' : '#eafff5', 3, 8) + `<g${om ? ' transform="scale(-1 1)"' : ''}>${LADING[soort]()}</g>` + rond(-24, 30, 9, INKT, 0) + rond(24, 30, 9, INKT, 0) + (kop ? rond(44, 10, 6, '#ffffff', 3) : '');

  const vast = document.createElementNS('http://www.w3.org/2000/svg', 'g'), trein = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  svg.append(vast, trein);
  let plek = { p: ROUTE.vertrek, s: 0 }, blik = null, bezig = 0;
  function zetTrein() {
    trein.innerHTML = stand.wagens.map((w, k) => { const s = plek.s - k * 104; if (k && s < 0) return ''; const [x, y, h] = op(plek.p, s), om = Math.abs(h) > 91; return `<g transform="translate(${f1(x)} ${f1(y - 6)}) rotate(${f1(om ? h - 180 : h)})${om ? ' scale(-1 1)' : ''}">${wagon(w, !k, om)}</g>`; }).reverse().join('');
  }
  /* de camera: b is hoeveel van de kaart je in de breedte ziet; op een breed scherm schuift het midden naast het paneel */
  function zetBlik({ x, y, b }) {
    const w0 = b; if (innerWidth <= 860 && b > 1500) b *= 1.12;
    const w = svg.clientWidth || 1, h = svg.clientHeight || 1, paneel = innerWidth > 860 ? 500 : 0, vrij = w - paneel, u = Math.max(b / vrij, b * .52 / h);
    blik = { x, y, b: w0 };
    svg.setAttribute('viewBox', `${f1(x - (paneel + vrij / 2) * u)} ${f1(y - h / 2 * u)} ${f1(w * u)} ${f1(h * u)}`);
    svg.style.setProperty('--u', u.toFixed(3));
  }
  const rust = matchMedia('(prefers-reduced-motion: reduce)');
  /* rijd over een route en beweeg de camera mee; daarna verder met klaar() */
  function rijd(route, doel, klaar, stop = 0, start = 0) {
    cancelAnimationFrame(bezig); bezig = 0;
    const p = route ? ROUTE[route] : null, l = p ? lengte(p) - stop : 0, van = blik || doel, duur = p ? Math.min(2600, 500 + (l - start) * 1.15) : 700; let t0 = 0;
    if (p) plek = { p, s: start };
    const zet = t => { const q = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2; if (p) { plek.s = start + (l - start) * q; zetTrein(); } zetBlik({ x: van.x + (doel.x - van.x) * q, y: van.y + (doel.y - van.y) * q, b: van.b + (doel.b - van.b) * q + (p && l > 900 ? Math.sin(q * Math.PI) * 500 : 0) }); };
    if (rust.matches) { zet(1); if (klaar) klaar(); return; }
    const stap = nu => { t0 = t0 || nu; const t = Math.min(1, (nu - t0) / duur); zet(t); if (t < 1) bezig = requestAnimationFrame(stap); else { bezig = 0; if (klaar) klaar(); } };
    bezig = requestAnimationFrame(stap);
  }
  function staan(route, doel, stop = 0) { cancelAnimationFrame(bezig); bezig = 0; const p = ROUTE[route]; plek = { p, s: lengte(p) - stop }; zetTrein(); zetBlik(doel); }
  addEventListener('resize', () => { if (blik) zetBlik(blik); });
  window.Kaart = { parkeer: route => { plek = { p: ROUTE[route], s: lengte(ROUTE[route]) }; zetTrein(); }, stand, teken, rijd, staan, zetTrein, bezig: () => !!bezig, lengte: r => lengte(ROUTE[r]) };
})();
