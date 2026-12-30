/* Gereedschap voor de tekeningen, en de kleuren met een vaste betekenis:
   de kleur van het water is altijd de diepte, rood is een dier dat zich in het donker verbergt, turkoois is licht dat een dier zelf maakt,
   geel is lamplicht, wit is eten dat naar beneden valt. */
(function () {
  'use strict';
  const { f1, wijd, reeks, bordje } = window.Helder, $ = id => document.getElementById(id);
  const K = { inkt: '#0a1c38', rood: '#ee4b3a', roodDof: '#b52a2a', gloed: '#6ff5e4', lamp: '#ffe27a', wit: '#ffffff', bleek: '#d6e6f0', bleekDof: '#a9c3d6', metaal: '#c9d3dc', bodem: '#8d7f78' };
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  const meter = n => nl(Math.round(n)) + ' m';
  // kleur van het water bij een diepte, met een logaritmische schaal zoals ons oog werkt
  const WATER = [[0, [126, 205, 238]], [40, [70, 164, 222]], [120, [38, 122, 196]], [250, [27, 88, 160]], [500, [20, 60, 124]], [1000, [13, 38, 88]], [4000, [9, 26, 64]], [11000, [7, 18, 46]]];
  const rgb = d => { let i = 1; while (i < WATER.length - 1 && WATER[i][0] < d) i++; const [a, x] = WATER[i - 1], [b, y] = WATER[i], q = Math.min(1, Math.max(0, (d - a) / (b - a))); return x.map((v, j) => Math.round(v + (y[j] - v) * q)); };
  const water = d => `rgb(${rgb(Math.max(0, d)).join(',')})`;
  const pad = (d, vul = 'none', dik = 0, lijn = K.inkt, o = '') => `<path d="${d}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${o}/>`;
  const vak = (x, y, b, h, vul, r = 0, o = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(b, 0))}" height="${f1(Math.max(h, 0))}" rx="${r}" fill="${vul}" ${o}/>`;
  const rond = (x, y, r, vul, o = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(Math.max(r, 0))}" fill="${vul}" ${o}/>`;
  const ei = (x, y, a, b, vul, o = '') => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(a)}" ry="${f1(b)}" fill="${vul}" ${o}/>`;
  const woord = (x, y, t, m = 15, o = '') => `<text x="${f1(x)}" y="${f1(y)}" style="font-size:${f1(m)}px" ${o}>${t}</text>`;
  const zet = (x, y, s, inhoud, o = '') => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})" ${o}>${inhoud}</g>`;
  // lichtpuntje met een zachte rand
  const lampje = (x, y, r) => rond(x, y, r * 2.6, K.gloed, 'opacity=".28"') + rond(x, y, r, K.gloed);
  // vast toeval: hetzelfde getal tussen 0 en 1 bij hetzelfde nummer
  const ruis = i => { const s = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); };
  const maat = (svg, h) => { const b = svg.clientWidth; if (!b) return 0; const H = typeof h === 'function' ? h(b) : h; svg.setAttribute('viewBox', `0 0 ${b} ${H}`); svg.style.height = H + 'px'; return b; };
  const opnieuw = [], bij = f => { opnieuw.push(f); f(); };
  let wacht = 0;
  addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => opnieuw.forEach(f => f())); });
  const op = (ids, f) => { ids.forEach(id => $(id).addEventListener('input', f)); bij(f); };
  const w = id => Number($(id).value);
  function keuzes(id, rij, begin, doe) {
    const plek = $(id); plek.innerHTML = rij.map(r => `<button type="button" data-id="${r[0]}" aria-pressed="${r[0] === begin}">${r[1]}</button>`).join('');
    const kies = k => [...plek.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.id === k));
    plek.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { kies(b.dataset.id); doe(b.dataset.id); } });
    return kies;
  }
  // genummerde plaat: cijfers in de tekening en dezelfde cijfers eronder, met uitleg bij wat je kiest
  function plaat(svgId, lijstId, tekstId, delen, teken) {
    let aan = 1; const svg = $(svgId), lijst = $(lijstId);
    lijst.innerHTML = delen.map((d, i) => `<button type="button" data-cijfer="${i + 1}"><b>${i + 1}</b>${d[0]}</button>`).join('');
    const toon = () => { teken(svg, aan); lijst.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.cijfer) === aan)); $(tekstId).innerHTML = `<b>${delen[aan - 1][0]}.</b> ${delen[aan - 1][1]}`; };
    const klik = e => { const k = e.target.closest('[data-cijfer]'); if (k) { aan = Number(k.dataset.cijfer); toon(); } };
    svg.addEventListener('click', klik); lijst.addEventListener('click', klik); bij(toon);
  }
  const stil = matchMedia('(prefers-reduced-motion: reduce)');
  window.Teken = { $, K, nl, meter, water, rgb, pad, vak, rond, ei, woord, zet, lampje, ruis, maat, bij, op, w, keuzes, plaat, stil, f1, wijd, reeks, bordje };
})();
