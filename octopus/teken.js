/* Gereedschap voor de tekeningen, en de kleuren met een vaste betekenis:
   oranje is octopus, blauw is zenuw en alles wat een signaal draagt, turkoois is bloed, geel is wat gekozen is. */
(function () {
  'use strict';
  const { f1, wijd, reeks, bordje } = window.Helder, $ = id => document.getElementById(id);
  const K = { inkt: '#34102b', huid: '#f0764a', huidDof: '#c94f2c', huidLicht: '#ffb08a', nap: '#ffe3d3', zenuw: '#2b55e0', zenuwLicht: '#b9c8ff', bloed: '#0f9d94', bloedLicht: '#a9e6e0', wit: '#ffffff', bleek: '#e3eef0', water: '#d5f1f2', steen: '#b9aeb4', fel: '#ffd23f', organ: '#e9c7d8' };
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  const pad = (d, vul = 'none', dik = 0, streep = K.inkt, o = '') => `<path d="${d}" fill="${vul}"${dik ? ` stroke="${streep}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${o}/>`;
  const vak = (x, y, b, h, vul, r = 0, o = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(b, 0))}" height="${f1(Math.max(h, 0))}" rx="${r}" fill="${vul}" ${o}/>`;
  const rond = (x, y, r, vul, o = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(Math.max(r, 0))}" fill="${vul}" ${o}/>`;
  const ei = (x, y, a, b, vul, o = '') => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(a)}" ry="${f1(b)}" fill="${vul}" ${o}/>`;
  const woord = (x, y, t, m = 15, o = '') => `<text x="${f1(x)}" y="${f1(y)}" style="font-size:${f1(m)}px" ${o}>${t}</text>`;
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

  /* Een arm: een lijn die per stukje van richting verandert. hoek(u) geeft de richting op plek u (0 is de wortel, 1 de punt).
     De lijn draagt haar dikte mee; omtrek maakt er een vlak van, nappen de rij zuignappen langs een kant. */
  const dikte = (dik, punt, u) => dik * (punt + (1 - punt) * Math.pow(1 - u, .8)) / 2;
  function lijn(x, y, lang, dik, hoek, n = 60, punt = .1) {
    const p = [];
    for (let i = 0; i <= n; i++) { const u = i / n, h = hoek(u); p.push({ x, y, h, u, r: dikte(dik, punt, u) }); x += Math.cos(h) * lang / n; y += Math.sin(h) * lang / n; }
    return p;
  }
  // dezelfde arm, vloeiend langs vaste punten
  function langs(pt, dik, n = 60, punt = .1) {
    const q = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), m = pt.length - 1, r = [];
    for (let i = 0; i <= n; i++) {
      const s = Math.min(m - 1e-6, i / n * m), k = Math.floor(s), t = s - k, g = j => pt[Math.max(0, Math.min(m, j))];
      r.push({ x: q(g(k - 1)[0], g(k)[0], g(k + 1)[0], g(k + 2)[0], t), y: q(g(k - 1)[1], g(k)[1], g(k + 1)[1], g(k + 2)[1], t), u: i / n, r: dikte(dik, punt, i / n) });
    }
    r.forEach((p, i) => { const a = r[Math.max(0, i - 1)], b = r[Math.min(n, i + 1)]; p.h = Math.atan2(b.y - a.y, b.x - a.x); });
    return r;
  }
  const rand = (p, k, f = 1) => [p.x - Math.sin(p.h) * p.r * k * f, p.y + Math.cos(p.h) * p.r * k * f];
  function omtrek(P) {
    const a = P.map(p => rand(p, -1)), e = P[P.length - 1], b = P.map(p => rand(p, 1)).reverse(), s = q => q.map(v => f1(v[0]) + ' ' + f1(v[1])).join('L');
    return `M${s(a)}A${f1(e.r)} ${f1(e.r)} 0 0 1 ${s(b)}Z`;
  }
  function nappen(P, kant = 1, stap = 1.5, vul = K.nap, streep = K.huidDof) {
    let s = '', weg = 0, v = P[1];
    for (const p of P) {
      weg += Math.hypot(p.x - v.x, p.y - v.y); v = p;
      if (weg < p.r * stap || p.u < .04 || p.r < 1.2) continue;
      weg = 0; const [x, y] = rand(p, kant, .72);
      s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(p.r * .46)}" ry="${f1(p.r * .3)}" transform="rotate(${f1(p.h * 57.3)} ${f1(x)} ${f1(y)})" fill="${vul}" stroke="${streep}" stroke-width="1.5"/>`;
    }
    return s;
  }
  const arm = (P, kant = 1, vul = K.huid, streep = K.inkt) => pad(omtrek(P), vul, 2.5, streep) + nappen(P, kant);
  const midden = (P, van = 0, tot = 1) => 'M' + P.filter(p => p.u >= van && p.u <= tot).map(p => f1(p.x) + ' ' + f1(p.y)).join('L');
  const stil = matchMedia('(prefers-reduced-motion: reduce)');
  // speel iets af: stap(q) krijgt een getal van 0 naar 1; geeft een functie om te stoppen
  function speel(ms, stap, klaar) {
    let nr = 0, begin = 0; if (stil.matches) { stap(1); if (klaar) klaar(); return () => {}; }
    const tik = t => { begin = begin || t; const q = Math.min(1, (t - begin) / ms); stap(q); if (q < 1) nr = requestAnimationFrame(tik); else if (klaar) klaar(); };
    nr = requestAnimationFrame(tik); return () => cancelAnimationFrame(nr);
  }
  window.Teken = { $, K, nl, pad, vak, rond, ei, woord, ruis, maat, bij, op, w, keuzes, plaat, stil, speel, lijn, langs, omtrek, nappen, arm, midden, f1, wijd, reeks, bordje };
})();
