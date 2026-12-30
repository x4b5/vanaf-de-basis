/* Gereedschap en vaste kleuren. Blauw en oranje zijn twee partijen, rood is geweld, groen is een akkoord of vrede, paars is honger en ziekte. */
(function () {
  'use strict';
  const { f1, wijd } = window.Helder, $ = id => document.getElementById(id), T = 'var(--ti)';
  const K = { blauw: '#2f6fc4', oranje: '#ef8a2b', rood: '#c2302a', groen: '#4aa56c', paars: '#8a63b8', grijs: '#8d999c', geel: '#ffd23f', zand: '#e9e0bd', lijn: '#cbbd86' };
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  const vak = (x, y, b, h, vul, dik = 0, r = 0, lijn = T, o = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(b, 0))}" height="${f1(Math.max(h, 0))}" rx="${r}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}"` : ''} ${o}/>`;
  const rond = (x, y, r, vul, dik = 0, lijn = T) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}"` : ''}/>`;
  const pad = (d, vul = 'none', dik = 2, lijn = T, o = '') => `<path d="${d}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${o}/>`;
  const woord = (x, y, t, m = 15, o = '') => `<text x="${f1(x)}" y="${f1(y)}" style="font-size:${f1(m)}px" ${o}>${t}</text>`;
  const RAND = 'paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"', MIDDEN = 'text-anchor="middle"', EIND = 'text-anchor="end"';
  // pijl van (x, y) naar (u, v), aan beide kanten ingekort
  const pijl = (x, y, u, v, kleur, dik = 5, kort = 0, begin = 0) => {
    const l = Math.hypot(u - x, v - y), a = (u - x) / l, b = (v - y) / l, X = x + a * begin, Y = y + b * begin, U = u - a * kort, V = v - b * kort, k = dik * 1.5 + 5, p = (s, z) => f1(U + a * s - b * z) + ' ' + f1(V + b * s + a * z);
    return pad(`M${f1(X)} ${f1(Y)}L${p(-k, 0)}`, 'none', dik, kleur) + `<path d="M${p(0, 0)}L${p(-k * 1.4, k * .75)}L${p(-k * 1.4, -k * .75)}Z" fill="${kleur}"/>`;
  };
  // een groep hokjes met "per" naast elkaar, van onder of van boven gevuld
  const hokjes = (n, x, y, per, maat, tussen, vul, open = 0) => Array.from({ length: n }, (_, i) => { const u = x + i % per * maat, v = y + Math.floor(i / per) * maat, s = maat - tussen; return i < n - open ? vak(u, v, s, s, vul, 0, Math.min(3, s / 5)) : vak(u + 1.2, v + 1.2, s - 2.4, s - 2.4, '#fff', 2.4, Math.min(3, s / 5), vul); }).join('');
  const maat = (svg, h) => { const b = svg.clientWidth; if (!b) return 0; svg.setAttribute('viewBox', `0 0 ${b} ${typeof h === 'function' ? h(b) : h}`); return b; };
  const opnieuw = [], bij = f => { opnieuw.push(f); f(); };
  let wacht = 0;
  addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => opnieuw.forEach(f => f())); });
  const op = (ids, f) => { ids.forEach(id => $(id).addEventListener('input', f)); bij(f); };
  const w = id => Number($(id).value);
  function keuzes(plek, rij, begin, doe) {
    plek.innerHTML = rij.map(r => `<button type="button" data-id="${r.id}" aria-pressed="${r.id === begin}">${r.naam}</button>`).join('');
    plek.addEventListener('click', e => { const k = e.target.closest('button'); if (!k) return; [...plek.children].forEach(b => b.setAttribute('aria-pressed', b === k)); doe(k.dataset.id); });
  }
  const legenda = (plek, rij) => { plek.innerHTML = rij.map(([k, t, o]) => `<span><i style="--k:${k}"${o ? ' class="open"' : ''}></i>${t}</span>`).join(''); };
  window.Teken = { $, T, K, nl, vak, rond, pad, woord, RAND, MIDDEN, EIND, pijl, hokjes, maat, bij, op, w, keuzes, legenda, f1, wijd };
})();
