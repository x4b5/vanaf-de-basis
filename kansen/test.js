/* Duizend mensen en een test. Wat zegt een slechte uitslag? */
(function () {
  'use strict';
  const { $, nl, pct, zet, lijn, vak, tekst, chip, INKT, ROOD, WIT, RAND, GEEL, schuif } = T;
  let teken = null, gevoelig = 0.71, naam = 'borst';
  const los = () => { naam = ''; document.querySelectorAll('[data-test]').forEach(k => k.setAttribute('aria-pressed', false)); teken(); };
  const sb = schuif('basis', n => nl(n) + ' van de 1.000', los), sv = schuif('vals', n => nl(n) + ' van de 1.000 gezonden', los);
  teken = zet('testplaat', b => {
    const basis = sb.v, echt = Math.round(basis * gevoelig), loos = Math.round((1000 - basis) * sv.v / 1000), mist = basis - echt, positief = echt + loos;
    // eerst de mensen met een slechte uitslag, groot; daaronder de rest, klein
    const rij = (n, r, x0, breedte, y, soort) => { const kol = Math.floor(breedte / (2 * r + 2)); let s = ''; for (let i = 0; i < n; i++) s += chip(x0 + r + (i % kol) * (2 * r + 2), y + r + Math.floor(i / kol) * (2 * r + 2), r, soort(i)); return { s, h: Math.ceil(n / kol) * (2 * r + 2) }; };
    const w = b - 32; let r1 = 13; while (r1 > 5 && Math.ceil(positief / Math.floor(w / (2 * r1 + 2))) * (2 * r1 + 2) > 150) r1--;
    let y = 30, s = tekst(16, y - 6, `Slechte uitslag: ${nl(positief)}`, { vet: true, maat: 16 });
    const boven = rij(positief, r1, 16, w, y + 6, i => i < echt ? 'rood' : 'geel'); s += boven.s; y += boven.h + 34;
    s += lijn(16, y - 16, b - 16, y - 16, INKT, 1.5) + tekst(16, y + 6, `Goede uitslag: ${nl(1000 - positief)}`, { vet: true, maat: 16 });
    let r2 = 6; while (r2 > 2.5 && Math.ceil((1000 - positief) / Math.floor(w / (2 * r2 + 2))) * (2 * r2 + 2) > 210) r2 -= 0.5;
    const onder = rij(1000 - positief, r2, 16, w, y + 18, i => i < mist ? 'open' : 'wit'); s += onder.s;
    $('t-echt').textContent = nl(echt); $('t-loos').textContent = nl(loos); $('t-mis').textContent = nl(mist); $('t-rust').textContent = nl(1000 - positief - mist);
    const p = positief ? echt / positief : 0;
    $('test-tekst').textContent = positief ? `Van de ${nl(positief)} mensen met een slechte uitslag ${echt === 1 ? 'is er 1' : `zijn er ${nl(echt)}`} echt ziek. Dat is ${pct(p)}.` + (naam === 'borst' ? ' Met de cijfers achter de komma komt het RIVM op 32%.' : naam === 'arts' ? ' Het antwoord dat artsen en studenten het vaakst gaven, was 95%.' : naam === 'klacht' ? ' De test is geen haar beter geworden. Er zijn alleen meer zieken om te vinden.' : '') : 'Niemand krijgt een slechte uitslag.';
    return { h: y + 18 + onder.h + 14, s };
  });
  const STAND = { borst: [10, 16, 0.71], klacht: [200, 16, 0.71], arts: [1, 50, 1] };
  document.querySelectorAll('[data-test]').forEach(k => k.addEventListener('click', () => {
    naam = k.dataset.test; const [a, v, g] = STAND[naam]; sb.zet(a); sv.zet(v); gevoelig = g;
    document.querySelectorAll('[data-test]').forEach(q => q.setAttribute('aria-pressed', q === k)); teken();
  }));

  // verdieping: Bayes met een aannemelijkheidsquotiënt, en herhalen
  let tekenBayes = null; const s1 = schuif('gevoelig', n => n + '%', () => tekenBayes()), s2 = schuif('specifiek', n => nl(n, 1) + '%', () => tekenBayes()), s3 = schuif('voor', i => { const p = Math.pow(10, i / 10); return p < 0.1 ? nl(p, 2) + '%' : nl(p, p < 10 ? 1 : 0) + '%'; }, () => tekenBayes());
  tekenBayes = zet('bayesplaat', b => {
    const g = s1.v / 100, sp = s2.v / 100, voor = Math.pow(10, s3.v / 10) / 100, lr = g / (1 - sp), na = p => { const o = p / (1 - p) * lr; return o / (1 + o); };
    const x0 = 50, w = b - x0 - 20, H = 210, top = 18, x = p => x0 + w * (Math.log10(p) + 4) / 4, y = p => top + H * (1 - p);
    let s = [0, 0.5, 1].map(p => lijn(x0, y(p), x0 + w, y(p), RAND, 1) + tekst(x0 - 8, y(p) + 5, pct(p), { anker: 'end', maat: 14 })).join('') + [[1e-4, '0,01%'], [1e-3, '0,1%'], [1e-2, '1%'], [1e-1, '10%'], [1, '100%']].map(([p, t], i) => tekst(x(p), top + H + 22, t, { anker: i === 0 ? 'start' : i === 4 ? 'end' : 'middle', maat: 14 })).join('');
    const kromme = (f, dik, streep) => `<path d="M${T.reeks(100, i => { const p = Math.pow(10, -4 + i * 0.03995); return x(p).toFixed(1) + ' ' + y(f(p)).toFixed(1); }).join('L')}" fill="none" stroke="${INKT}" stroke-width="${dik}" ${streep ? 'stroke-dasharray="6 5"' : ''}/>`;
    s += kromme(na, 3) + kromme(p => na(na(p)), 2, true) + lijn(x(voor), y(0), x(voor), y(na(voor)), ROOD, 2) + chip(x(voor), y(na(voor)), 9, 'rood') + tekst(x0 + 4, top + H + 44, 'Kans vooraf', { maat: 14 });
    $('bayes-tekst').textContent = `Aannemelijkheidsquotiënt ${nl(lr, lr < 10 ? 1 : 0)}. Vooraf ${nl(voor * 100, voor < 0.001 ? 2 : 1)}%, na één slechte uitslag ${pct(na(voor), 1)}, na twee onafhankelijke slechte uitslagen ${pct(na(na(voor)), 1)}.`;
    return { h: top + H + 56, s };
  });
})();
