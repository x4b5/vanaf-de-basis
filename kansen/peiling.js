/* Peilen: hoeveel mensen, en vooral wie. Plus de Peilingwijzer van 28 oktober 2025 naast de uitslag. */
(function () {
  'use strict';
  const { $, nl, pct, zet, lijn, vak, tekst, chip, INKT, ROOD, WIT, RAND, GEEL, LAKEN, schuif } = T;
  const P = 0.2, AANTAL = [100, 250, 500, 1000, 2500, 10000, 50000];
  let polls = [], teken = null;
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  const peil = () => { const n = AANTAL[sn.v], q = K.scheef(P, sd.v / 100); if (n > 2500) return Math.round(n * (q + K.sf(q, n) * gauss())) / n; let t = 0; for (let i = 0; i < n; i++) t += Math.random() < q; return t / n; };
  const opnieuw = () => { polls = T.reeks(100, peil); teken(); };
  const sn = schuif('ondervraagd', i => nl(AANTAL[i]) + ' mensen', opnieuw), sd = schuif('deelname', d => d === 100 ? 'even vaak als anderen' : `${d}% zo vaak als anderen`, opnieuw);
  polls = T.reeks(100, peil);
  teken = zet('peilplaat', b => {
    const van = 0.08, tot = 0.32, w = b - 32, x = p => 16 + w * (Math.min(tot, Math.max(van, p)) - van) / (tot - van), bw = 0.02 / (b < 600 ? 5 : 7), bak = w * bw / (tot - van), r = Math.min(8, bak / 2 - 0.3), H = 250, hoogte = {};
    const stapels = polls.map(p => { const k = Math.max(-Math.floor((P - van) / bw), Math.min(Math.floor((tot - P) / bw), Math.round((p - P) / bw * 0.999999))); hoogte[k] = (hoogte[k] || 0) + 1; return [p, k, hoogte[k]]; }), hoogst = Math.max(...Object.values(hoogte)), stap = Math.min(2 * r + 1, (H - 60) / hoogst);
    let s = vak(x(P - 0.01), 30, x(P + 0.01) - x(P - 0.01), H - 30, WIT) + lijn(x(P), 30, x(P), H, ROOD, 3) + tekst(x(P), 20, 'Echte aanhang: 20%', { anker: 'middle', vet: true, kleur: ROOD });
    stapels.forEach(([p, k, i]) => { s += chip(x(P) + k * bak, H - r - (i - 1) * stap, r, Math.abs(p - P) > 0.01 + 1e-9 ? 'geel' : 'wit'); });
    s += lijn(16, H, b - 16, H, INKT, 2) + [0.1, 0.15, 0.2, 0.25, 0.3].map(p => tekst(x(p), H + 22, pct(p), { anker: 'middle', maat: 14 })).join('');
    const mis = polls.filter(p => Math.abs(p - P) > 0.01 + 1e-9).length, gem = polls.reduce((a, p) => a + p, 0) / 100, sp = 1.96 * K.sf(K.scheef(P, sd.v / 100), AANTAL[sn.v]);
    $('peil-tekst').textContent = `${mis} van de 100 peilingen zitten er meer dan een procentpunt naast. ` + (sd.v === 100 ? `Bij ${nl(AANTAL[sn.v])} mensen is de foutmarge ${nl(100 * sp, 1)} punt naar beide kanten.` : `Gemiddeld komen ze uit op ${pct(gem, 1)}, niet op 20%. ` + (AANTAL[sn.v] >= 10000 ? 'De peilingen zijn het roerend met elkaar eens, en ze zijn allemaal te laag.' : 'Meer mensen ondervragen haalt die scheefheid er niet uit.'));
    return { h: H + 36, s };
  });
  $('peil100').addEventListener('click', opnieuw);

  // Peilingwijzer 28 oktober 2025 [laag, hoog] en de uitslag volgens de Kiesraad
  const ZETELS = [['PVV', 24, 28, 26], ['GroenLinks-PvdA', 22, 26, 20], ['D66', 21, 25, 26], ['CDA', 18, 22, 18], ['VVD', 15, 19, 22], ['JA21', 9, 12, 9], ['Forum', 4, 6, 7], ['BBB', 3, 5, 4], ['SP', 3, 5, 3], ['Denk', 2, 4, 3], ['PvdD', 2, 4, 3], ['SGP', 2, 4, 3], ['ChristenUnie', 2, 4, 3], ['50Plus', 1, 3, 2], ['Volt', 1, 3, 1], ['NSC', 0, 1, 0]];
  zet('zetels', b => {
    const x0 = b < 480 ? 126 : 150, x = z => x0 + (b - x0 - 24) * z / 30, rij = 28; let s = [0, 10, 20, 30].map(z => lijn(x(z), 12, x(z), 20 + ZETELS.length * rij, RAND, 1) + tekst(x(z), 40 + ZETELS.length * rij, z, { anker: 'middle', maat: 14 })).join('');
    ZETELS.forEach(([n, l, h, u], i) => { const y = 28 + i * rij, mis = u < l || u > h; s += tekst(x0 - 14, y + 5, b < 480 && n.length > 13 ? 'GL-PvdA' : n, { anker: 'end', vet: mis, maat: b < 480 ? 14 : 15 }) + `<rect x="${x(l) - 6}" y="${y - 9}" width="${x(h) - x(l) + 12}" height="18" rx="9" fill="#fff" stroke="${RAND}"/>` + (mis ? `<circle cx="${x(u)}" cy="${y}" r="12.5" fill="${GEEL}" stroke="${INKT}"/>` : '') + chip(x(u), y, 7.5, 'rood'); });
    return { h: 52 + ZETELS.length * rij, s };
  });

  // verdieping: hoeveel echte steekproef zit er in een grote, scheve peiling?
  let tekenEff = null; const e1 = schuif('groot', i => nl(Math.round(Math.pow(10, 2 + i / 10) / 10) * 10) + ' mensen', () => tekenEff()), e2 = schuif('scheef', d => d === 100 ? 'geen verschil' : `${d}% zo vaak`, () => tekenEff());
  const eff = (n, d) => { const q = K.scheef(P, d); return P * (1 - P) / ((q - P) ** 2 + q * (1 - q) / n); };
  tekenEff = zet('effplaat', b => {
    const x0 = 66, w = b - x0 - 20, H = 220, top = 18, x = n => x0 + w * (Math.log10(n) - 2) / 4, y = n => top + H * (1 - (Math.log10(Math.max(1, n)) - 0) / 6), n = Math.pow(10, 2 + e1.v / 10), d = e2.v / 100;
    let s = [1, 100, 1e4, 1e6].map(v => lijn(x0, y(v), x0 + w, y(v), RAND, 1) + tekst(x0 - 8, y(v) + 5, v === 1e6 ? '1 mln' : nl(v), { anker: 'end', maat: 14 })).join('') + [100, 1000, 1e4, 1e5, 1e6].map((v, i) => tekst(x(v), top + H + 22, v === 1e6 ? '1 mln' : b < 480 && v === 1e5 ? '' : nl(v), { anker: i === 4 ? 'end' : 'middle', maat: 14 })).join('');
    const kr = dd => `M${T.reeks(81, i => { const m = Math.pow(10, 2 + i / 20); return x(m).toFixed(1) + ' ' + y(eff(m, dd)).toFixed(1); }).join('L')}`;
    s += `<path d="${kr(1)}" fill="none" stroke="${INKT}" stroke-width="2" stroke-dasharray="6 5"/><path d="${kr(d)}" fill="none" stroke="${INKT}" stroke-width="3"/>` + chip(x(n), y(eff(n, d)), 9, 'rood') + tekst(x0, top + H + 44, 'Aantal ondervraagden', { maat: 14 });
    $('eff-tekst').textContent = `Deze peiling onder ${nl(Math.round(n / 10) * 10)} mensen is even nauwkeurig als een zuivere steekproef van ${nl(Math.round(eff(n, d)))}.`;
    return { h: top + H + 56, s };
  });
})();
