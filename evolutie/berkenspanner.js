/* Jij bent de vogel: motten op een stam. En daaronder de echte vangsten bij Liverpool. */
(function () {
  'use strict';
  const { $, nl, mix, pad, rond, ei, vak, maat, bij, keuzes, vast, grafiek, f1 } = window.Teken, M = window.Model, N = 40, HAP = 10;
  let motten, gen, op, reeks, roet = false, slot = false;
  const zwart = m => m.a + m.b > 0, deel = () => motten.filter(zwart).length / motten.length;
  function plaatsen() { const l = []; let p = 0; while (l.length < N && p++ < 6000) { const x = Math.random(), y = Math.random(); if (l.every(q => ((q[0] - x) * 2.2) ** 2 + (q[1] - y) ** 2 > .0215)) l.push([x, y]); } while (l.length < N) l.push([Math.random(), Math.random()]); return l; }
  function groep(kies) { const p = plaatsen(); return p.map(([x, y]) => ({ x, y, d: Math.random() * 360, weg: false, ...kies() })); }
  function begin() { const q = Math.SQRT1_2; motten = groep(() => ({ a: Math.random() > q ? 1 : 0, b: Math.random() > q ? 1 : 0 })); gen = 0; op = 0; slot = false; reeks = [[0, deel()]]; }
  const VLEUGEL = 'M0 -13C-9 -9 -27 1 -30 9C-24 15 -10 14 -5 7L0 17L5 7C10 14 24 15 30 9C27 1 9 -9 0 -13Z', r0 = vast(11), stipjes = Array.from({ length: 34 }, () => { const x = -26 + r0() * 52, y = -8 + r0() * 20; return y > -11 + Math.abs(x) * .75 && y < 12 ? ei(x, y, .8 + r0() * 2, .7 + r0() * 1.1, '#3a3430') : ''; }).join('');
  function stam(b, h) {
    const r = vast(5), basis = roet ? '#3d3734' : '#dcd8ca'; let s = vak(0, 0, b, h, basis);
    for (let i = 0; i < 260 * b / 900; i++) { const x = r() * b, y = r() * h, k = r(); s += k < .45 ? ei(x, y, 5 + r() * 20, 3 + r() * 11, mix(basis, roet ? '#1d1917' : '#f6f4ea', .3 + r() * .5), r() * 180) : k < .72 ? ei(x, y, 2 + r() * 9, 1 + r() * 3, mix(basis, '#2c2623', roet ? .8 : .35 + r() * .5), r() * 60 - 30) : ei(x, y, 2 + r() * 7, 2 + r() * 6, mix(basis, roet ? '#58504b' : '#b9bfa6', .6), r() * 180); }
    for (let i = 0; i < 12; i++) s += pad(`M${f1(r() * b)} ${f1(r() * h)}q${f1(20 + r() * 50)} ${f1(-6 + r() * 12)} ${f1(50 + r() * 110)} ${f1(-5 + r() * 10)}`, 'none', 2 + r() * 4, mix(basis, '#2c2623', roet ? .75 : .6)); return s;
  }
  function teken() {
    const svg = $('stam'), h = svg.clientWidth < 700 ? 420 : 400, b = maat(svg, h); if (!b) return; const s = b < 700 ? .62 : .95;
    svg.innerHTML = stam(b, h) + motten.map((m, i) => m.weg ? '' : `<g class="mot" data-i="${i}" transform="translate(${f1(30 + m.x * (b - 60))} ${f1(26 + m.y * (h - 52))}) rotate(${f1(m.d)}) scale(${s})"><circle r="25" fill="transparent"/>${pad(VLEUGEL, zwart(m) ? '#2a2523' : '#e4e0d3', 1, zwart(m) ? '#1d1917' : '#a9a497')}${zwart(m) ? '' : stipjes}${ei(0, 2, 3.2, 12, zwart(m) ? '#191514' : '#c9c4b5')}</g>`).join('');
    grafiek($('mot-lijn'), { h: 190, x: [0, Math.max(6, gen)], y: [0, 1], links: 48, rechts: 66, tx: Array.from({ length: Math.max(6, gen) + 1 }, (_, i) => [i, i]).filter(([i]) => gen < 13 || i % 5 === 0), ty: [[0, '0%'], [.5, '50%'], [1, '100%']], onder: 'generatie', boven: 'Aandeel zwarte motten', reeksen: [{ punten: reeks, kleur: '#2b1a12', naam: nl(100 * reeks[reeks.length - 1][1]) + '%' }] });
    const z = 100 * deel(); $('mot-tekst').innerHTML = op ? `<b>${nl(op)} van de ${HAP} gegeten.</b> Nog ${HAP - op} te gaan, dan komt de volgende generatie.` : gen ? `<b>Generatie ${nl(gen)}: ${nl(z)} procent zwart.</b> De ${N - HAP} motten die je miste, kregen jongen.` : `Veertig motten op een ${roet ? 'zwartgeblakerde' : 'schone'} stam. Klik tien keer op de mot die je het eerst ziet.`;
  }
  function verder() { const o = motten.filter(m => !m.weg), k = () => o[Math.floor(Math.random() * o.length)], g = m => Math.random() < .5 ? m.a : m.b; motten = groep(() => ({ a: g(k()), b: g(k()) })); gen++; op = 0; slot = false; reeks.push([gen, deel()]); }
  function hap(i) { if (slot || motten[i].weg) return; motten[i].weg = true; op++; if (op >= HAP) { slot = true; teken(); setTimeout(() => { if (slot) { verder(); teken(); } }, 500); } else teken(); }
  $('stam').addEventListener('click', e => { const m = e.target.closest('.mot'); if (m) hap(Number(m.dataset.i)); });
  $('mot-vogel').addEventListener('click', () => { slot = false; for (let g = 0; g < 1; g++) { while (op < HAP) { const l = motten.filter(m => !m.weg), w = l.map(m => zwart(m) === roet ? 1 : 6); let t = Math.random() * w.reduce((a, b) => a + b, 0), i = 0; while ((t -= w[i]) > 0) i++; l[i].weg = true; op++; } verder(); } teken(); });
  $('mot-weer').addEventListener('click', () => { begin(); teken(); });
  keuzes($('mot-bast'), [{ id: 'schoon', naam: 'Schone stam' }, { id: 'roet', naam: 'Stam vol roet' }], 'schoon', id => { roet = id === 'roet'; teken(); });
  begin(); bij(teken);

  // echte vangsten: West Kirby bij Liverpool (1990 tot 1995) en Liverpool (2002)
  const VANGST = [[1990, .331], [1991, .258], [1994, .187], [1995, .176], [2002, .08]];
  function past() {
    const s = $('mot-s').value / 100, v = M.vlinders(.93, s, 46), smal = $('mot-echt').clientWidth < 560; $('o-mot-s').textContent = nl(100 * s) + '%';
    grafiek($('mot-echt'), { h: 290, x: [1959, 2005], y: [0, 1], links: 48, rechts: 20, tx: (smal ? [1960, 1980, 2000] : [1960, 1970, 1980, 1990, 2000]).map(j => [j, j]), ty: [[0, '0%'], [.5, '50%'], [1, '100%']], boven: 'Aandeel zwarte motten bij Liverpool', reeksen: [{ punten: v.map((p, i) => [1959 + i, p]), kleur: '#a33c0c', dik: 4 }],
      extra: (X, Y) => VANGST.map(([j, p]) => rond(X(j), Y(p), 7, '#2b1a12', 'stroke="#fff" stroke-width="2"')).join('') });
    const af = VANGST.reduce((a, [j, p]) => a + Math.abs(v[j - 1959] - p), 0) / VANGST.length * 100, hoog = VANGST.reduce((a, [j, p]) => a + v[j - 1959] - p, 0) > 0;
    $('mot-past').innerHTML = af < 3.5 ? `<b>Deze past.</b> De lijn zit gemiddeld ${nl(af, 1)} procentpunt naast de vangsten. Een nadeel van ongeveer ${nl(100 * s)} procent per jaar is genoeg om zwart van ruim negentig naar acht procent te brengen.` : `De lijn zit gemiddeld ${nl(af)} procentpunt ${hoog ? 'te hoog. Maak het nadeel groter' : 'te laag. Maak het nadeel kleiner'}.`;
  }
  $('mot-s').addEventListener('input', past); bij(past);
})();
