/* Gereedschap voor de tekeningen. Vaste kleuren op de hele pagina: geel is suiker, blauw is voeding uit de bodem,
   paars is schimmel, turkoois is de andere soort schimmel, groen is boom, rood betekent slechter af. */
(function () {
  'use strict';
  const { f1, wijd } = window.Helder, $ = id => document.getElementById(id), T = 'var(--ti)';
  const K = { suiker: '#ffc21f', voeding: '#2b7de0', schimmel: '#7a3bd0', schimmelL: '#cdb2f5', ander: '#12a08f', aarde: '#e9d5bd', aardeD: '#d9bf9f', lucht: '#eef4fb', slecht: '#cf3426', goed: '#2d8a4e', hout: '#8a6444', wortel: '#a9835e' };
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  const pad = (d, vul = 'none', dik = 2, lijn = T, o = '') => `<path d="${d}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${o}/>`;
  const vlek = (d, vul, o = '') => `<path d="${d}" fill="${vul}" ${o}/>`;
  const vak = (x, y, b, h, vul, dik = 0, r = 0, lijn = T) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(b, 0))}" height="${f1(Math.max(h, 0))}" rx="${r}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}"` : ''}/>`;
  const rond = (x, y, r, vul, dik = 0, lijn = T, o = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}"` : ''} ${o}/>`;
  const ei = (x, y, a, b, vul, o = '') => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(a)}" ry="${f1(b)}" fill="${vul}" ${o}/>`;
  const woord = (x, y, t, m = 15, o = '') => `<text x="${f1(x)}" y="${f1(y)}" style="font-size:${f1(m)}px" ${o}>${t}</text>`;
  const omrand = 'paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"';
  const gooi = zaad => { let a = zaad >>> 0; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; };

  /* bomen: voet op (x, y), h hoog */
  function boom(soort, x, y, h) {
    const s = h / 100, p = (dx, dy) => `${f1(x + dx * s)} ${f1(y - dy * s)}`;
    const stam = (b, kl, top = 60) => vlek(`M${p(-b * 1.6, 0)}Q${p(-b, 6)} ${p(-b * .8, top)}H${f1(x + b * .8 * s)}Q${p(b, 6)} ${p(b * 1.6, 0)}Z`, kl);
    const bol = (rij, kl) => rij.map(([dx, dy, r]) => rond(x + dx * s, y - dy * s, r * s, kl)).join('');
    if (soort === 'beuk') return stam(4.5, '#a59c96') + pad(`M${p(0, 34)}L${p(-16, 56)}M${p(0, 40)}L${p(17, 60)}`, 'none', 4 * s, '#a59c96') + bol([[-25, 52, 15], [25, 54, 16], [0, 60, 24], [-17, 74, 18], [17, 76, 18], [0, 84, 16]], '#4c9a5a') + bol([[-20, 56, 8], [6, 68, 13], [-12, 80, 9], [20, 78, 9]], '#6db775');
    if (soort === 'eik') return stam(5.5, '#7d5b3f', 50) + pad(`M${p(0, 28)}L${p(-20, 48)}M${p(0, 32)}L${p(20, 50)}`, 'none', 5 * s, '#7d5b3f') + bol([[-30, 50, 12], [30, 52, 12], [-14, 56, 17], [14, 56, 17], [-22, 68, 14], [22, 70, 14], [0, 74, 19], [-8, 88, 11], [10, 87, 11]], '#7a9c35') + bol([[-24, 56, 7], [0, 64, 10], [18, 72, 8], [-8, 82, 7]], '#9fbe55');
    if (soort === 'berk') return stam(3, '#f7f5ef', 80) + pad(`M${p(-3, 0)}Q${p(-2.4, 40)} ${p(-2.2, 80)}M${p(3, 0)}Q${p(2.4, 40)} ${p(2.2, 80)}`, 'none', 1.2, '#8f8a80') + [8, 17, 25, 33, 42].map((d, i) => pad(`M${p(i % 2 ? -2.4 : .3, d)}L${p(i % 2 ? .2 : 2.6, d)}`, 'none', 2, '#3b3a36')).join('') + [[0, 88, 9, 12], [-10, 72, 9, 13], [10, 74, 9, 13], [-13, 55, 8, 12], [13, 56, 8, 12], [0, 66, 10, 14]].map(([a, b, r, q]) => ei(x + a * s, y - b * s, r * s, q * s, '#93c645')).join('') + [[2, 84, 4, 6], [-10, 68, 4, 6], [11, 68, 4, 6]].map(([a, b, r, q]) => ei(x + a * s, y - b * s, r * s, q * s, '#bfe07c')).join('');
    if (soort === 'den') return stam(3.4, '#c9764a', 76) + vlek(`M${p(-5.4, 0)}Q${p(-3.4, 6)} ${p(-3, 30)}H${f1(x + 3 * s)}Q${p(3.4, 6)} ${p(5.4, 0)}Z`, '#8a5a42') + pad(`M${p(0, 50)}L${p(-17, 57)}M${p(0, 58)}L${p(17, 66)}`, 'none', 3 * s, '#c9764a') + [[-19, 60, 13, 7], [19, 69, 14, 7], [-9, 75, 17, 9], [9, 83, 15, 8], [0, 92, 13, 8]].map(([a, b, r, q]) => ei(x + a * s, y - b * s, r * s, q * s, '#1f7a63')).join('') + [[-18, 62, 8, 3], [18, 71, 8, 3], [-8, 78, 10, 4], [2, 94, 8, 4]].map(([a, b, r, q]) => ei(x + a * s, y - b * s, r * s, q * s, '#48a487')).join('');
    if (soort === 'esdoorn') return stam(4, '#8a6b56') + vlek(`M${p(0, 100)}Q${p(10, 90)} ${p(16, 88)}Q${p(18, 78)} ${p(28, 74)}Q${p(24, 64)} ${p(30, 54)}Q${p(18, 46)} ${p(14, 38)}Q${p(0, 42)} ${p(-14, 38)}Q${p(-18, 46)} ${p(-30, 54)}Q${p(-24, 64)} ${p(-28, 74)}Q${p(-18, 78)} ${p(-16, 88)}Q${p(-10, 90)} ${p(0, 100)}Z`, '#3fae8c') + vlek(`M${p(0, 88)}Q${p(9, 76)} ${p(16, 68)}Q${p(6, 62)} ${p(0, 52)}Q${p(-8, 62)} ${p(-16, 66)}Q${p(-8, 76)} ${p(0, 88)}Z`, '#74cdb0');
    // zaailing: veel te groot getekend
    const blad = (dx, dy, a) => `<g transform="translate(${p(dx, dy)}) rotate(${a}) scale(${f1(s * 10) / 10})">` + vlek('M0 0Q14 -14 34 0Q14 14 0 0Z', '#6dbb4d') + pad('M2 0H26', 'none', 1.6, '#3f8230') + '</g>';
    return pad(`M${p(0, 0)}Q${p(3, 40)} ${p(0, 78)}`, 'none', Math.max(3, 6 * s), '#7a5a3c') + blad(0, 40, -20) + blad(0, 52, 200) + blad(0, 76, -48) + blad(0, 76, -128);
  }
  // paddenstoel met de voet op (x, y)
  function paddenstoel(x, y, h, kap, steel = '#fbf3e4', vorm = 'bol', stip = '') {
    const b = h * .42, t = y - h, m = y - h * .5;
    const hoed = vorm === 'trechter' ? `M${f1(x - b)} ${f1(t + h * .1)}Q${f1(x)} ${f1(t + h * .3)} ${f1(x + b)} ${f1(t + h * .1)}Q${f1(x + b * .5)} ${f1(m)} ${f1(x + b * .2)} ${f1(y - h * .22)}H${f1(x - b * .2)}Q${f1(x - b * .5)} ${f1(m)} ${f1(x - b)} ${f1(t + h * .1)}Z` : vorm === 'plat' ? `M${f1(x - b * 1.1)} ${f1(m - h * .08)}Q${f1(x - b * .7)} ${f1(t + h * .08)} ${f1(x)} ${f1(t + h * .1)}Q${f1(x + b * .7)} ${f1(t + h * .08)} ${f1(x + b * 1.1)} ${f1(m - h * .08)}Q${f1(x)} ${f1(m + h * .04)} ${f1(x - b * 1.1)} ${f1(m - h * .08)}Z` : `M${f1(x - b)} ${f1(m)}Q${f1(x - b)} ${f1(t)} ${f1(x)} ${f1(t)}Q${f1(x + b)} ${f1(t)} ${f1(x + b)} ${f1(m)}Q${f1(x)} ${f1(m + h * .1)} ${f1(x - b)} ${f1(m)}Z`;
    return vlek(`M${f1(x - h * .1)} ${f1(m)}L${f1(x - h * .13)} ${f1(y)}H${f1(x + h * .13)}L${f1(x + h * .1)} ${f1(m)}Z`, steel) + vlek(hoed, kap) + (stip ? [[-.5, .74], [.05, .86], [.5, .72], [-.1, .64]].map(([a, q]) => rond(x + a * b, y - q * h, h * .045, stip)).join('') : '');
  }
  const maat = (svg, h) => { const b = svg.clientWidth; if (!b) return 0; svg.setAttribute('viewBox', `0 0 ${b} ${typeof h === 'function' ? h(b) : h}`); return b; };
  const opnieuw = [], bij = f => { opnieuw.push(f); f(); };
  let wacht = 0;
  addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => opnieuw.forEach(f => f())); });
  const w = id => Number($(id).value);
  function keuzes(plek, rij, begin, doe) {
    plek.innerHTML = rij.map(r => `<button type="button" data-id="${r[0]}" aria-pressed="${r[0] === begin}">${r[1]}</button>`).join('');
    const zet = id => [...plek.children].forEach(k => k.setAttribute('aria-pressed', k.dataset.id === id));
    plek.addEventListener('click', e => { const k = e.target.closest('button'); if (k) { zet(k.dataset.id); doe(k.dataset.id); } });
    return zet;
  }
  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // korrel die langs een pad beweegt; staat stil bij wie geen beweging wil
  const korrel = (d, vul, duur, start = 0, r = 5) => rustig ? '' : `<circle r="${r}" fill="${vul}" stroke="${T}" stroke-width="1.5"><animateMotion dur="${duur}s" begin="${-start}s" repeatCount="indefinite" path="${d}"/></circle>`;
  const verschil = v => Math.abs(v) < .015 ? 'gelijk' : v >= 1 ? '×\u00a0' + nl(1 + v, 1) : (v > 0 ? '+' : '−') + nl(Math.abs(v) * 100) + '%';
  window.Teken = { $, T, K, nl, pad, vlek, vak, rond, ei, woord, omrand, gooi, boom, paddenstoel, maat, bij, w, keuzes, korrel, verschil, rustig, f1, wijd };
})();
