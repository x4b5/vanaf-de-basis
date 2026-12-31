/* De vier rekenmodellen in de verdieping. Elke schuif zet een grootheid uit de formule die erboven staat:
   geleiding (Rushton 1951, constante uit een latere fit), Bayes, het drempelmodel van Falconer (1965) en Poisson. */
(function () {
  'use strict';
  const { reeks, f1 } = window.Helder, { pad, rond, INKT, ROOD } = window.Lichaam;
  const $ = id => document.getElementById(id), nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const BLAUW = '#1f6fe0', PAARS = '#8a1f9e';

  /* Een grafiek met assen. fx en fy maken van een waarde een plaats; op een telefoon is het beeld smaller, zodat de letters leesbaar blijven. */
  function vlak(svg, { x, y, xs, ys, xnaam, ynaam }) {
    const smal = (svg.clientWidth || 400) < 520, B = smal ? 400 : 760, H = 300, L = 54, R = B - 16, T = 34, O = H - 56;
    const fx = v => L + (v - x[0]) / (x[1] - x[0]) * (R - L), fy = v => O - (v - y[0]) / (y[1] - y[0]) * (O - T);
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`);
    const t = (a, b, w, anker = 'middle', extra = '') => `<text x="${f1(a)}" y="${f1(b)}" text-anchor="${anker}" ${extra}>${w}</text>`;
    const basis = `<rect width="${B}" height="${H}" fill="#fff"/>` + ys.map(([v, w]) => pad(`M${L} ${f1(fy(v))}H${R}`, 'none', 1, '#ddd3e6') + t(L - 8, fy(v) + 5, w, 'end')).join('') +
      pad(`M${L} ${O}H${R}`, 'none', 2, INKT) + xs.map(([v, w]) => t(fx(v), O + 22, w)).join('') + t(R, H - 10, xnaam, 'end') + t(8, 18, ynaam, 'start');
    const lijn = (f, n = 120) => reeks(n + 1, i => { const v = x[0] + i / n * (x[1] - x[0]); return `${i ? 'L' : 'M'}${f1(fx(v))} ${f1(fy(f(v)))}`; });
    return { fx, fy, basis, lijn, t, smal, L, R, T, O };
  }
  const luister = (ids, f) => { ids.forEach(id => $(id).addEventListener('input', f)); window.addEventListener('resize', f); f(); };

  /* ---------- geleiding: v = p·d·√(−ln g) ---------- */
  const P = 17, KAAL = 1; // meter per seconde per micrometer; een kaal stuk geleidt hier met 1 m/s
  luister(['m-d', 'm-g'], () => {
    const d = Number($('m-d').value), g = Number($('m-g').value), v = x => P * d * Math.sqrt(-Math.log(x)), nu = v(g), gaaf = v(.77);
    $('o-m-d').textContent = nl(d, 1) + ' µm'; $('o-m-g').textContent = nl(g, 2);
    const k = vlak($('m-geleiding'), { x: [.5, .98], y: [0, 44], xs: [[.5, '0,5'], [.6, '0,6'], [.7, '0,7'], [.8, '0,8'], [.9, '0,9']], ys: [[0, '0'], [10, '10'], [20, '20'], [30, '30'], [40, '40']], xnaam: 'g-ratio (naar rechts: dunner myeline)', ynaam: 'Snelheid in meter per seconde' });
    $('m-geleiding').innerHTML = k.basis + pad(k.lijn(v), 'none', 4, BLAUW) + pad(`M${f1(k.fx(.77))} ${k.T}V${k.O}`, 'none', 2, INKT, 'stroke-dasharray="5 6"') + k.t(k.fx(.77) + 6, k.T + 12, 'gezond', 'start') + rond(k.fx(g), k.fy(nu), 9, '#ffe14d', 3);
    $('m-geleiding-uit').textContent = `Deze vezel haalt ${nl(nu, 1)} meter per seconde, ${nl(nu / gaaf * 100)}% van dezelfde vezel met een gezonde g-ratio van 0,77. Over een plek van 1 centimeter kost dat ${nl(10 / nu, 1)} milliseconde. Zonder myeline, bij ${KAAL} meter per seconde, zou het er ${nl(10 / KAAL)} kosten.`;
  });

  /* ---------- Bayes: wat een positieve uitslag waard is ---------- */
  const TEST = { ocb: [.714, .864], cvs: [.827, .875], rand: [.55, .95] };
  let test = 'ocb';
  const bayes = () => {
    const p = Number($('m-vooraf').value) / 100, [se, sp] = TEST[test], wp = p * se, fp = (1 - p) * (1 - sp), fn = p * (1 - se), wn = (1 - p) * sp, plus = wp / (wp + fp), min = fn / (fn + wn);
    $('o-m-vooraf').textContent = nl(p * 100) + '%';
    const n = [wp, fp, fn, wn].map(v => Math.round(v * 1000));
    $('m-bayes').innerHTML = `<tr><td></td><th>Heeft MS</th><th>Heeft iets anders</th></tr><tr><th>Test positief</th><td>${n[0]}</td><td>${n[1]}</td></tr><tr><th>Test negatief</th><td>${n[2]}</td><td>${n[3]}</td></tr>`;
    $('m-bayes-uit').textContent = `Na een positieve uitslag is de kans op MS ${nl(plus * 100)}%, na een negatieve ${nl(min * 100)}%. ${plus < .5 ? 'De meeste positieve uitslagen zijn hier dus vals alarm.' : plus < .9 ? 'Alleen met deze test is de diagnose niet rond.' : 'De uitslag bevestigt vooral wat de arts al vermoedde.'}`;
    document.querySelectorAll('[data-test]').forEach(k => k.setAttribute('aria-pressed', k.dataset.test === test));
  };
  document.querySelectorAll('[data-test]').forEach(k => k.addEventListener('click', () => { test = k.dataset.test; bayes(); }));
  luister(['m-vooraf'], bayes);

  /* ---------- het drempelmodel: aanleg en omgeving tellen op, boven de drempel word je ziek ---------- */
  const dicht = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  const boven = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), v = dicht(x) * t * (.319381530 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x >= 0 ? v : 1 - v; };
  const K = .003, DREMPEL = 2.748; // drie op de duizend mensen liggen boven deze drempel
  // kans dat een familielid boven de drempel ligt, gegeven dat jij erboven ligt, bij correlatie r tussen jullie
  const familie = r => { const n = 400, h = 5 / n; let s = 0; for (let i = 0; i <= n; i++) { const x = DREMPEL + i * h; s += (i % n ? 1 : .5) * dicht(x) * boven((DREMPEL - r * x) / Math.sqrt(1 - r * r)) * h; } return s / K; };
  luister(['m-a', 'm-c'], () => {
    const a = Number($('m-a').value) / 100, c = Number($('m-c').value) / 100, twee = familie(Math.min(.98, a + c)) * 100, kind = familie(a / 2) * 100;
    $('o-m-a').textContent = nl(a * 100) + '%'; $('o-m-c').textContent = nl(c * 100) + '%';
    const svg = $('m-drempel'), smal = (svg.clientWidth || 400) < 520, B = smal ? 400 : 760, x0 = 16, s = (B - 100) / 50; svg.setAttribute('viewBox', `0 0 ${B} 208`);
    const balk = (y, w, v, laag, hoog, waar) => `<text x="${x0}" y="${y}" style="font-weight:600">${w}</text><rect x="${x0}" y="${y + 10}" width="${f1(Math.max(2, v * s))}" height="26" rx="5" fill="${PAARS}"/><text x="${f1(x0 + Math.max(2, v * s) + 8)}" y="${y + 29}">${nl(v, 1)}%</text>` +
      pad(`M${f1(x0 + laag * s)} ${y + 46}H${f1(x0 + hoog * s)}`, 'none', 7, '#f08a00') + `<text x="${f1(x0 + hoog * s + 12)}" y="${y + 52}">${waar}</text>`;
    svg.innerHTML = `<rect width="${B}" height="208" fill="#fff"/>` + balk(28, 'Eeneiige tweeling', twee, 15, 25, 'gemeten: 15 tot 25%') + balk(124, 'Kind van een ouder met MS', kind, 2, 4, 'gemeten: 2 tot 4%');
    const past = twee >= 15 && twee <= 25 && kind >= 1.95 && kind <= 4;
    $('m-drempel-uit').textContent = `Er blijft ${nl(Math.max(0, 1 - a - c) * 100)}% over voor toeval en eigen omstandigheden. ${past ? 'Met deze verdeling kloppen beide uitkomsten met de metingen.' : twee > 25 ? 'Tweelingen zouden dan vaker allebei MS hebben dan in werkelijkheid.' : twee < 15 ? 'Tweelingen zouden dan minder vaak allebei MS hebben dan in werkelijkheid.' : 'De kans voor een tweeling klopt nu met de metingen, maar de kans voor een kind van een ouder met MS niet.'}`;
  });

  /* ---------- Poisson: kans op geen enkele schub ---------- */
  luister(['m-l'], () => {
    const l = Number($('m-l').value) / 100, vrij = t => Math.exp(-l * t) * 100;
    $('o-m-l').textContent = nl(l, 2) + ' per jaar';
    const k = vlak($('m-poisson'), { x: [0, 10], y: [0, 100], xs: [0, 2, 4, 6, 8, 10].map(v => [v, v]), ys: [0, 25, 50, 75, 100].map(v => [v, v + '%']), xnaam: 'jaren', ynaam: 'Deel zonder schub' });
    const punt = (y, w) => rond(k.fx(2), k.fy(y), 7, ROOD, 2) + k.t(k.fx(2) + 13, k.fy(y) + (y > 50 ? -7 : 18), w, 'start', 'style="paint-order:stroke;stroke:#fff;stroke-width:5"');
    $('m-poisson').innerHTML = k.basis + pad(k.lijn(vrij), 'none', 4, BLAUW) + punt(67, 'natalizumab, gemeten') + punt(41, 'placebo, gemeten');
    $('m-poisson-uit').textContent = `Gemiddeld één schub per ${nl(1 / l, 1)} jaar. Na twee jaar heeft ${nl(vrij(2))}% er nog geen gehad, na tien jaar ${nl(vrij(10))}%.`;
  });
})();
