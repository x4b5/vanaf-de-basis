/* Tekengereedschap. Vaste kleuren, dezelfde als bij de keel op de pagina over metal:
   rood de echte stemplooien, oranje de valse, blauwgrijs kraakbeen, blauw lucht, geel de ruimte die meeklinkt, roze de tong, paars spier. */
(function () {
  'use strict';
  const C = { ink: '#35101f', huid: '#ffe6db', vlees: '#ffd2c2', echt: '#e8402a', vals: '#ff9a4d', kraak: '#a9c4ea', lucht: '#2f6fd0', ruimte: '#ffd84d', tong: '#f48ba3', spier: '#9a4fa8', bot: '#f0e6d2', wit: '#fff' };
  const f = n => Number(n.toFixed(1)), $ = id => document.getElementById(id), mix = (a, b, t) => a + (b - a) * t;
  // tekening op ware grootte: een eenheid is een pixel. Geeft de breedte
  function svg(el, h) { const b = Math.round(el.getBoundingClientRect().width) || 700; el.setAttribute('viewBox', `0 0 ${b} ${h}`); el.style.aspectRatio = `${b} / ${h}`; return b; }
  const zeg = (t, x, y, o = {}) => `<text x="${f(x)}" y="${f(y)}" text-anchor="${o.anker || 'start'}" style="font-size:${f(o.maat || 15)}px${o.vet ? ';font-weight:600' : ''}${o.kleur ? `;fill:${o.kleur}` : ''}">${t}</text>`;
  const lijn = (d, k = C.ink, w = 2, meer = '') => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" ${meer}/>`;
  const vlak = (d, k, rand = 'none', w = 0, meer = '') => `<path d="${d}" fill="${k}" stroke="${rand}" stroke-width="${w}" stroke-linejoin="round" ${meer}/>`;
  const stip = (x, y, r, k, rand = 'none', w = 0, meer = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${k}" stroke="${rand}" stroke-width="${w}" ${meer}/>`;
  const balk = (x, y, b, h, k, r = 0, meer = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0, b))}" height="${f(Math.max(0, h))}" rx="${r}" fill="${k}" ${meer}/>`;
  const kromme = p => p.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('');
  // vloeiende lijn door punten (Catmull-Rom)
  function glad(p, begin = 'M') { let s = `${begin}${f(p[0][0])} ${f(p[0][1])}`; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c; s += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (d[0] - b[0]) / 6)} ${f(c[1] - (d[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; } return s; }
  const pijl = (x, y, dx, dy, k = C.lucht, w = 7) => { const l = Math.hypot(dx, dy), a = dx / l, b = dy / l, q = w * 1.9, ex = x + dx, ey = y + dy; return lijn(`M${f(x)} ${f(y)}L${f(ex)} ${f(ey)}M${f(ex - a * q - b * q)} ${f(ey - b * q + a * q)}L${f(ex)} ${f(ey)}L${f(ex - a * q + b * q)} ${f(ey - b * q - a * q)}`, k, w); };
  let wacht; const lijst = [], opnieuw = fn => { lijst.push(fn); fn(); }; addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => lijst.forEach(fn => fn())); });
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  function keuze(el, opties, kies, begin = 0) { const zet = i => [...el.children].forEach((k, j) => k.setAttribute('aria-pressed', i === j)); el.innerHTML = ''; opties.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.setAttribute('aria-pressed', i === begin); b.addEventListener('click', () => { zet(i); kies(i); }); el.append(b); }); return zet; }
  const stil = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // schuif een stel getallen vloeiend naar nieuwe waarden
  function glijder(nu, teken) { let raf, doel = { ...nu }; return { nu, naar(d, ms = 350) { cancelAnimationFrame(raf); const van = { ...nu }; doel = { ...doel, ...d }; if (stil || !ms) { Object.assign(nu, doel); return teken(); } const t0 = performance.now(), stap = t => { const u = Math.min(1, Math.max(0, (t - t0) / ms)), e = u * u * (3 - 2 * u); for (const k in doel) nu[k] = mix(van[k], doel[k], e); teken(); if (u < 1) raf = requestAnimationFrame(stap); }; raf = requestAnimationFrame(stap); } }; }

  /* Balkjes per boventoon, met de lijn van keel en mond erachter. o: { hz, steil, F, B, h, max, kleur, extra(X, Y) } */
  function spectrum(el, o) {
    const R = window.Reken, h = o.h || 230, b = svg(el, h), max = o.max || 5000, onder = h - 26, X = q => q / max * b, laag = o.laag ?? -58, hoog = o.hoog ?? 14, Y = d => R.klem(onder - (d - laag) / (hoog - laag) * (onder - 24), 4, onder), Bw = o.B || window.Klank.B; let s = '';
    if (o.F) { const p = []; for (let x = 0; x <= b; x += 3) { const q = x / b * max; p.push([x, Y(R.dB(R.keel(q, o.F, Bw)) - (o.steil * 20 * Math.log10(Math.max(1, q / o.hz))))]); } s += vlak(`M0 ${onder}` + kromme(p).replace('M', 'L') + `L${b} ${onder}Z`, C.ruimte, 'none', 0, 'opacity=".5"'); }
    if (o.achter) s += o.achter(X, Y, onder, b);
    for (let n = 1; n * o.hz < max; n++) { const q = n * o.hz, y = Y(-o.steil * 20 * Math.log10(n) + (o.F ? R.dB(R.keel(q, o.F, Bw)) : 0)), k = o.kleur ? o.kleur(n) : C.echt; s += balk(X(q) - Math.min(4, X(o.hz) / 4), y, Math.min(8, X(o.hz) / 2), onder - y, k, 1.5); }
    s += lijn(`M0 ${onder}H${b}`, C.ink, 1.5); for (let k = 1; k <= max / 1000; k++) s += zeg(`${k}.000`, X(k * 1000) - (k * 1000 === max ? 2 : 0), h - 8, { anker: k * 1000 === max ? 'end' : 'middle', maat: 14.5 });
    if (o.over) s += o.over(X, Y, onder, b); el.innerHTML = s;
  }
  window.Teken = { C, $, f, mix, svg, zeg, lijn, vlak, stip, balk, kromme, glad, pijl, opnieuw, getal, keuze, stil, glijder, spectrum };
})();
