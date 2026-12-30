/* Gereedschap voor de tekeningen. Kleur is altijd temperatuur: Teken.warm(t) geeft de kleur bij een aantal graden. */
(function () {
  'use strict';
  const { f1, wijd } = window.Helder, $ = id => document.getElementById(id), T = 'var(--ti)';
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  const graad = (n, d = 1) => nl(Math.abs(n) < .5 / 10 ** d ? 0 : n, d) + ' °C';
  const pad = (d, vul = 'none', dik = 2, lijn = T, o = '') => `<path d="${d}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${o}/>`;
  const vlek = (d, vul, o = '') => `<path d="${d}" fill="${vul}" ${o}/>`;
  const vak = (x, y, b, h, vul, dik = 0, r = 0, lijn = T) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(b, 0))}" height="${f1(Math.max(h, 0))}" rx="${r}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}"` : ''}/>`;
  const rond = (x, y, r, vul, dik = 0, lijn = T) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}"` : ''}/>`;
  const woord = (x, y, t, m = 15, o = '') => `<text x="${f1(x)}" y="${f1(y)}" style="font-size:${f1(m)}px" ${o}>${t}</text>`;
  const omrand = 'paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"';
  // brede pijl van (x, y) naar (u, v), waarvan de dikte de hoeveelheid is
  const pijl = (x, y, u, v, dik, kleur) => {
    const l = Math.hypot(u - x, v - y), a = (u - x) / l, b = (v - y) / l, k = Math.max(9, dik * .95), h = dik / 2, m = l - k * 1.1, p = (s, z) => f1(x + a * s - b * z) + ' ' + f1(y + b * s + a * z);
    return dik < .5 ? '' : vlek(`M${p(0, h)}L${p(m, h)}L${p(m, k)}L${p(l, 0)}L${p(m, -k)}L${p(m, -h)}L${p(0, -h)}Z`, kleur);
  };
  // golfje warmtestraling
  const golf = (x, y, u, v, kleur = '#e0402f', dik = 3, stappen = 0) => {
    const l = Math.hypot(u - x, v - y), n = stappen || Math.max(2, Math.round(l / 14)), a = (u - x) / l, b = (v - y) / l; let d = `M${f1(x)} ${f1(y)}`;
    for (let i = 0; i < n; i++) { const m = (i + .5) / n * l, e = (i + 1) / n * l, z = i % 2 ? 8 : -8; d += `Q${f1(x + a * m - b * z)} ${f1(y + b * m + a * z)} ${f1(x + a * e)} ${f1(y + b * e)}`; }
    const k = (s, z) => f1(u + a * s - b * z) + ' ' + f1(v + b * s + a * z);
    return pad(d, 'none', dik, kleur) + vlek(`M${k(11, 0)}L${k(-2, 7)}L${k(-2, -7)}Z`, kleur);
  };
  const SCHAAL = [[0, [8, 48, 107]], [.18, [33, 113, 181]], [.36, [124, 190, 226]], [.5, [240, 246, 248]], [.62, [252, 190, 150]], [.78, [226, 74, 52]], [1, [103, 0, 26]]];
  const kleur = p => { p = Math.min(1, Math.max(0, p)); let i = 1; while (SCHAAL[i][0] < p) i++; const [a, x] = SCHAAL[i - 1], [b, y] = SCHAAL[i], q = (p - a) / (b - a); return `rgb(${x.map((v, j) => Math.round(v + (y[j] - v) * q)).join(',')})`; };
  const warm = (t, laag = -40, hoog = 40) => kleur((t - laag) / (hoog - laag));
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
  window.Teken = { $, T, nl, graad, pad, vlek, vak, rond, woord, omrand, pijl, golf, warm, kleur, maat, bij, op, w, keuzes, f1, wijd };
})();
