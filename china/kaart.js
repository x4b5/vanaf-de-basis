/* Tekent een kaart van China voor een gegeven jaar. Gebieden komen uit gebieden.js, kust en rivieren uit grond.js.
   Kleur betekent overal op de pagina hetzelfde, zie KLEUR. */
(function () {
  'use strict';
  const KLEUR = { r: '#e2584d', b: '#5b82e0', g: '#f1cf7a', p: '#a78bd0', c: '#8f1f2b' }, RAND = { r: '#8f2a22', b: '#24459c', g: '#a37a1c', p: '#5d3f90', c: '#4d0c14' };
  const f = n => Math.round(n * 10) / 10, G = window.GEBIEDEN, rad = Math.PI / 180;
  /* kegelprojectie van Lambert, met dezelfde getallen als grond.js */
  const N = 0.591467495882782, F = 2.0006064140177515, rho = la => F / Math.pow(Math.tan(Math.PI / 4 + la * rad / 2), N), R0 = rho(35);
  const P = ([lo, la]) => { const r = rho(la), t = N * (lo - 104) * rad; return [500 + 1010 * r * Math.sin(t), 395 + 1010 * (r * Math.cos(t) - R0)]; };
  /* een gesloten vloeiende lijn door de punten */
  const rond = p => { const n = p.length; let s = `M${f(p[0][0])} ${f(p[0][1])}`; for (let i = 0; i < n; i++) { const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n], k = 7; s += `C${f(b[0] + (c[0] - a[0]) / k)} ${f(b[1] + (c[1] - a[1]) / k)} ${f(c[0] - (d[0] - b[0]) / k)} ${f(c[1] - (d[1] - b[1]) / k)} ${f(c[0])} ${f(c[1])}`; } return s + 'Z'; };
  const vorm = v => v === 'nu' ? window.GROND.nu : v.o ? rond(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 2 * Math.PI, w = 1 + 0.07 * Math.sin(i * 2.4); return P([v.o[0] + v.o[2] * w * Math.cos(a), v.o[1] + v.o[3] * w * Math.sin(a)]); })) : rond(v.map(P));
  const lijn = p => 'M' + p.map(q => P(q).map(f).join(' ')).join('L');
  const KANAAL = { 1: [[[120.2, 30.3], [120.6, 31.3], [119.4, 32.4], [119, 33.5], [117, 33.6], [114.3, 34.8], [112.5, 34.7]], [[113.6, 34.9], [114.5, 35.6], [116, 37.5], [116.4, 39.9]]], 2: [[[120.2, 30.3], [120.6, 31.3], [119.4, 32.4], [119, 33.5], [117.3, 34.5], [116.3, 36], [116.6, 38], [116.4, 39.9]]] };
  const MUUR = [[98.2, 39.8], [100.5, 39], [102.6, 37.8], [104, 37.3], [106.3, 38.7], [107.5, 37.6], [109.7, 38.3], [111.5, 39.5], [113.5, 40.3], [116, 40.4], [117.5, 40.6], [119.8, 40]];
  /* de kaart die er het dichtst bij ligt, maar nooit de Taiping vóór 1851 */
  const beeld = j => { if (j === 1912) j = 1924; if (j > 1800 && j < 1851) j = 1800; let b = 0; G.forEach((g, i) => { if (Math.abs(g.j - j) < Math.abs(G[b].j - j)) b = i; }); return b; };
  const jaar = (j, kort) => j < 0 ? `${(j > -1e4 ? -j : (-j).toLocaleString('nl-NL'))} v.Chr.` : j >= 2026 && !kort ? 'Nu' : String(Math.floor(j));
  let nr = 0;
  /* el: een svg. o: { i: nummer in GEBIEDEN, zicht: [x, y, breedte], hoogte: verhouding, stip: [lengte, breedte], naam: tekst bij de stip } */
  function teken(el, o) {
    const g = G[o.i], [x, y, b] = o.zicht || [40, 20, 910], h = b * (o.hoogte || 0.78), px = el.clientWidth || 600, k = b / px, id = 'k' + (el.dataset.nr || (el.dataset.nr = ++nr)), D = window.GROND, smal = px < 480;
    const kaal = o.kaal, vakken = g.r.map(([s, n, p, v]) => ({ s, n, p: p && P(p), d: vorm(v) }));
    let s = `<defs><clipPath id="${id}"><path d="${D.land}"/></clipPath></defs><rect x="${x}" y="${y}" width="${b}" height="${h}" fill="#d5e6ee"/><path d="${D.land}" fill="#fdfbf5"/>`;
    s += `<g clip-path="url(#${id})">${vakken.map(v => `<path d="${v.d}" fill="${KLEUR[v.s]}" fill-opacity="${v.s === 'g' ? 0.8 : 0.88}" stroke="${RAND[v.s]}" stroke-width="${f(1.6 * k)}" stroke-linejoin="round"/>`).join('')}</g>`;
    s += `<path d="${D.land}" fill="none" stroke="#8fa9b5" stroke-width="${f(1 * k)}"/><g fill="none" stroke="#2f86b5" stroke-linecap="round" stroke-linejoin="round"><path d="${D.overig}" stroke-width="${f(1 * k)}" opacity=".5"/><path d="${D.huang}${D.yangtze}" stroke-width="${f(2.6 * k)}"/></g>`;
    if (g.kanaal) s += KANAAL[g.j >= 1290 ? 2 : 1].map(p => `<path d="${lijn(p)}" fill="none" stroke="#fff" stroke-width="${f(5 * k)}"/><path d="${lijn(p)}" fill="none" stroke="#14456b" stroke-width="${f(2.4 * k)}" stroke-dasharray="${f(5 * k)} ${f(3 * k)}"/>`).join('');
    if (g.muur) s += `<path d="${lijn(MUUR)}" fill="none" stroke="#1b1524" stroke-width="${f(4 * k)}" stroke-dasharray="${f(3 * k)} ${f(2 * k)}"/>`;
    if (g.j < 1955 && !kaal) s += `<path d="${D.nu}" fill="none" stroke="#1b1524" stroke-opacity=".55" stroke-width="${f(1.3 * k)}" stroke-dasharray="${f(2 * k)} ${f(5 * k)}" stroke-linecap="round"/>`;
    const m = (smal ? 12.5 : 15) * k, bezet = [], uit = [];
    const past = (a, c, w, u) => { const r = [a - w / 2, c - u * .6, a + w / 2, c + u * .6]; if (r[0] < x + 2 * k || r[2] > x + b - 2 * k || r[1] < y || r[3] > y + h) return false; if (bezet.some(q => q[0] < r[2] && q[2] > r[0] && q[1] < r[3] && q[3] > r[1])) return false; bezet.push(r); return true; };
    const stip = o.stip && P(o.stip);
    if (stip) { const w = window.Helder.wijd(o.naam || '', 600) * m; let zij = stip[0] + w + 22 * k > x + b ? -1 : 1; bezet.push([stip[0] - 10 * k, stip[1] - 10 * k, stip[0] + 10 * k, stip[1] + 10 * k]); const tx = stip[0] + zij * 14 * k; if (o.naam) bezet.push(zij > 0 ? [tx, stip[1] - m * .7, tx + w, stip[1] + m * .7] : [tx - w, stip[1] - m * .7, tx, stip[1] + m * .7]);
      uit.push(`<circle cx="${f(stip[0])}" cy="${f(stip[1])}" r="${f(9 * k)}" fill="#1b1524"/><circle cx="${f(stip[0])}" cy="${f(stip[1])}" r="${f(5 * k)}" fill="#9fe6c4"/>` + (o.naam ? `<text x="${f(tx)}" y="${f(stip[1])}" dy=".35em" text-anchor="${zij > 0 ? 'start' : 'end'}" class="plek" style="font-size:${f(m)}px;stroke-width:${f(4 * k)}px">${o.naam}</text>` : '')); }
    [...vakken].sort((a, c) => (a.s === 'g') - (c.s === 'g')).forEach(v => { if (!v.p || !v.n) return; let w = window.Helder.wijd(v.n, 600) * m, xx = Math.max(x + w / 2 + 4 * k, Math.min(x + b - w / 2 - 4 * k, v.p[0])); if (Math.abs(xx - v.p[0]) > 60 * k) return; for (const dy of [0, -1.2, 1.2, 2.2]) if (past(xx, v.p[1] + dy * m, w, m)) { uit.unshift(`<text x="${f(xx)}" y="${f(v.p[1] + dy * m)}" dy=".35em" text-anchor="middle" class="rijk" style="font-size:${f(m)}px;stroke-width:${f(3.5 * k)}px">${v.n}</text>`); break; } });
    el.setAttribute('viewBox', `${x} ${y} ${b} ${f(h)}`); el.setAttribute('role', 'img'); el.setAttribute('aria-label', `Kaart, ${jaar(g.j)}: ${g.kop}. ${g.r.map(q => q[1]).filter(Boolean).join(', ')}.`); el.innerHTML = s + uit.join('');
  }
  window.Kaart = { teken, beeld, jaar, KLEUR, RAND, P };
})();
