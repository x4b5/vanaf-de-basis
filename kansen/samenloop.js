/* Gedeelde verjaardagen, en het getal waarmee Lucia de Berk werd veroordeeld. */
(function () {
  'use strict';
  const { $, nl, pct, eenOp, zet, lijn, vak, tekst, chip, INKT, ROOD, WIT, RAND, GEEL, LAKEN, schuif, reeks } = T;
  const MAAND = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'], DAGEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let dagen = [], tekenRing = null, keren = 0, raak = 0;
  const datum = d => { let m = 0; while (d >= DAGEN[m]) d -= DAGEN[m++]; return `${d + 1} ${MAAND[m]}`; };
  const groep = () => { dagen = reeks(sn.v, () => Math.floor(Math.random() * 365)); };
  const sn = schuif('mensen', n => n + ' mensen', () => { keren = raak = 0; groep(); tekenRing(); });
  groep();
  tekenRing = zet('ring', b => {
    const h = Math.min(b, 470), cx = b / 2, cy = h / 2, R = h / 2 - 44, hoek = d => 2 * Math.PI * d / 365 - Math.PI / 2;
    let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff" stroke="${RAND}" stroke-width="2"/>`, dag = 0;
    MAAND.forEach((m, i) => { const a = hoek(dag), c = hoek(dag + DAGEN[i] / 2); s += lijn(cx + Math.cos(a) * (R - 6), cy + Math.sin(a) * (R - 6), cx + Math.cos(a) * (R + 6), cy + Math.sin(a) * (R + 6), RAND, 2) + tekst(cx + Math.cos(c) * (R + 28), cy + Math.sin(c) * (R + 28) + 5, m, { anker: 'middle', maat: 14 }); dag += DAGEN[i]; });
    const per = {}; dagen.forEach(d => { per[d] = (per[d] || 0) + 1; });
    const dubbel = Object.entries(per).filter(([, n]) => n > 1);
    // enkele verjaardagen op de ring, gedeelde erbinnen gestapeld en geel
    Object.entries(per).forEach(([d, n]) => { const a = hoek(+d); if (n > 1) s += lijn(cx + Math.cos(a) * R, cy + Math.sin(a) * R, cx + Math.cos(a) * (R - 22 * n), cy + Math.sin(a) * (R - 22 * n), INKT, 2); for (let i = 0; i < n; i++) s += chip(cx + Math.cos(a) * (R - i * 22), cy + Math.sin(a) * (R - i * 22), n > 1 ? 10 : 7, n > 1 ? 'geel' : 'wit'); });
    const p = K.verjaardag(sn.v);
    s += tekst(cx, cy - 26, nl(K.paren(sn.v)), { anker: 'middle', maat: 40, vet: true }) + tekst(cx, cy - 2, 'paren', { anker: 'middle', maat: 16 }) + tekst(cx, cy + 34, 'kans ' + (p > 0.9995 ? 'bijna 100%' : pct(p, p < 0.1 ? 1 : 0)), { anker: 'middle', maat: 20, vet: true });
    $('ring-tekst').textContent = `${sn.v} mensen vormen ${nl(K.paren(sn.v))} paren. ` + (dubbel.length ? `In deze groep zijn mensen samen jarig op ${dubbel.slice(0, 3).map(([d]) => datum(+d)).join(' en ')}${dubbel.length > 3 ? ` en nog ${dubbel.length - 3} dagen` : ''}.` : 'In deze groep deelt niemand een verjaardag.') + (keren ? ` In ${raak} van de ${keren} groepen was het raak.` : '');
    return { h, s };
  });
  const heeftDubbel = () => new Set(dagen).size < dagen.length;
  $('groep').addEventListener('click', () => { groep(); keren++; raak += heeftDubbel(); tekenRing(); });
  $('groep100').addEventListener('click', () => { for (let i = 0; i < 100; i++) { groep(); keren++; raak += heeftDubbel(); } tekenRing(); });

  // wie vaker van werk wisselt, wordt vanzelf verdacht
  let tekenAfd = null; const sa = schuif('afdelingen', n => n === 1 ? '1 afdeling' : n + ' afdelingen', () => tekenAfd());
  tekenAfd = zet('afdelingplaat', b => {
    const n = sa.v, kol = b < 560 ? 6 : 15, stap = (b - 32) / kol, h = 46, rijen = Math.ceil(30 / kol);
    let s = '';
    for (let i = 0; i < 30; i++) { const x = 16 + i % kol * stap, y = 14 + Math.floor(i / kol) * (h + 8); s += `<g opacity="${i < n ? 1 : 0.35}">` + vak(x + 2, y, stap - 4, h, WIT, 6) + tekst(x + stap / 2, y + 29, '1 op 2', { anker: 'middle', maat: 14 }) + '</g>'; }
    const y = 14 + rijen * (h + 8) + 34; s += tekst(16, y, `Vermenigvuldigd: ${eenOp(2 ** n)}`, { vet: true, maat: 20 });
    $('afdeling-tekst').textContent = n < 5 ? 'Op elke afdeling is de uitkomst zo gewoon als kop of munt.' : n < 20 ? `Er is op geen enkele afdeling iets vreemds gebeurd, en toch staat er ${eenOp(2 ** n)}.` : `Volledig normale jaren op ${n} afdelingen leveren samen een getal op waarmee je iemand zou kunnen aanklagen.`;
    return { h: y + 18, s };
  });

  // verdieping: hoeveel verschillen verpleegkundigen onderling? Vorm van de gammaverdeling = 1 / spreiding²
  const mu = 201 * 27 / 1734;
  function staart(cv) {
    if (cv === 0) { let c = 0, t = Math.exp(-mu); for (let i = 0; i < 14; i++) { c += t; t *= mu / (i + 1); } return 1 - c; }
    const a = 1 / cv / cv, q = mu / (a + mu); let t = Math.pow(a / (a + mu), a), c = 0; for (let i = 0; i < 14; i++) { c += t; t *= (a + i) / (i + 1) * q; } return 1 - c;
  }
  let tekenSpreiding = null; const sv = schuif('spreiding', v => v === 0 ? 'geen verschil' : nl(v) + '%', () => tekenSpreiding());
  tekenSpreiding = zet('spreidingplaat', b => {
    const x0 = 16, w = b - 32, L = 6, x = p => x0 + w * (1 + Math.log10(p) / L), p = staart(sv.v / 100);
    let s = tekst(16, 26, b < 480 ? 'Kans op 14 of meer incidenten: 1 op ...' : 'Kans op 14 of meer incidenten, door toeval alleen', { vet: true }) + lijn(x0, 62, x0 + w, 62, RAND, 5);
    [[1e-6, b < 480 ? '1 mln' : '1 op 1 mln'], [1e-4, b < 480 ? '10.000' : '1 op 10.000'], [1e-2, b < 480 ? '100' : '1 op 100'], [1, '1']].forEach(([q, t], i) => { s += lijn(x(q), 54, x(q), 70, INKT, 2) + tekst(x(q), 92, t, { anker: i === 0 ? 'start' : i === 3 ? 'end' : 'middle', maat: 14 }); });
    s += chip(x(p), 62, 12, 'rood');
    $('spreiding-tekst').textContent = `Uitkomst: ${eenOp(1 / p)}.` + (sv.v === 0 ? ' In dit model loopt iedereen per dienst precies evenveel risico op een incident. Alleen toeval zorgt dan voor verschillen.' : sv.v === 100 ? ' Dit is het model van Gill, Groeneboom en De Jong.' : '');
    return { h: 106, s };
  });
  window.Samenloop = { staart };
})();
