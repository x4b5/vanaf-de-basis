/* Gereedschap voor de tekeningen, met de vaste kleuren van deze pagina in K. Teken.nap tekent de peilschaal die in elke doorsnede staat. */
(function () {
  'use strict';
  const { f1, wijd } = window.Helder, $ = id => document.getElementById(id), T = 'var(--ti)';
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  const m = (n, d = 2) => (n > .004 ? '+' : '') + nl(Math.abs(n) < .004 ? 0 : n, d) + ' m';
  const K = { water: '#2f86d6', diep: '#1d5fa8', licht: '#bfe0f7', lucht: '#eef6fc', gras: '#6fbf4b', gras2: '#4d9a30', klei: '#b98a5a', veen: '#6b4630', zand: '#f2d68a', steen: '#7f8b99', mis: '#ff6a13', wit: '#fff' };
  const pad = (d, vul = 'none', dik = 2, lijn = T, o = '') => `<path d="${d}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${o}/>`;
  const vlek = (d, vul, o = '') => `<path d="${d}" fill="${vul}" ${o}/>`;
  const vak = (x, y, b, h, vul, dik = 0, r = 0, lijn = T) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(b, 0))}" height="${f1(Math.max(h, 0))}" rx="${r}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}"` : ''}/>`;
  const rond = (x, y, r, vul, dik = 0, lijn = T) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}"` : ''}/>`;
  const woord = (x, y, t, m = 15, o = '') => `<text x="${f1(x)}" y="${f1(y)}" style="font-size:${f1(m)}px" ${o}>${t}</text>`;
  const omrand = 'paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"';
  // peilschaal op x van hoogte a tot b, met Y als omrekening van meters naar beeldpunten
  function nap(x, Y, a, b, stap = 1) {
    let s = vak(x, Y(b), 12, Y(a) - Y(b), '#fff', 1.5);
    for (let h = Math.ceil(a); h < b; h++) s += vak(x + (h % 2 ? 0 : 6), Y(h + 1 > b ? b : h + 1), 6, Y(h) - Y(h + 1 > b ? b : h + 1), '#1d5fa8');
    for (let h = Math.ceil(a / stap) * stap; h <= b; h += stap) if (Y(h) > 14) s += woord(x + 17, Y(h) + 5, h === 0 ? 'NAP' : (h > 0 ? '+' : '−') + Math.abs(h), 14, (h === 0 ? 'class="vet" ' : '') + omrand);
    return s;
  }
  const huis = (x, y, k = 1, dak = '#d8492b') => vak(x - 17 * k, y - 22 * k, 34 * k, 22 * k, '#fff', 1.8) + pad(`M${f1(x - 22 * k)} ${f1(y - 21 * k)}L${f1(x)} ${f1(y - 42 * k)}L${f1(x + 22 * k)} ${f1(y - 21 * k)}Z`, dak, 1.8) + vak(x - 11 * k, y - 15 * k, 8 * k, 8 * k, K.licht, 1.2) + vak(x + 3 * k, y - 15 * k, 7 * k, 15 * k, '#0a1f3a');
  const maat = (svg, h) => { const b = svg.clientWidth; if (!b) return 0; const H = typeof h === 'function' ? h(b) : h; svg.setAttribute('viewBox', `0 0 ${b} ${H}`); return b; };
  const opnieuw = [], bij = f => { opnieuw.push(f); f(); };
  let wacht = 0;
  addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => opnieuw.forEach(f => f())); });
  const op = (ids, f) => { ids.forEach(id => $(id).addEventListener('input', f)); bij(f); };
  const w = id => Number($(id).value);
  function keuzes(plek, rij, begin, doe) {
    plek.innerHTML = rij.map(r => `<button type="button" data-id="${r.id}" aria-pressed="${r.id === begin}">${r.naam}</button>`).join('');
    const zet = id => [...plek.children].forEach(k => k.setAttribute('aria-pressed', k.dataset.id === id));
    plek.addEventListener('click', e => { const k = e.target.closest('button'); if (k) { zet(k.dataset.id); doe(k.dataset.id); } });
    return zet;
  }
  window.Teken = { $, T, nl, m, K, nap, huis, pad, vlek, vak, rond, woord, omrand, maat, bij, op, w, keuzes, f1, wijd };
})();
