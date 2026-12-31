/* Wat werkt er? Een effectmaat als honderd mensen, stappen tijdens en na het spel, en het tekenproefje uit 1973. */
(function () {
  'use strict';
  const { $, GOUD, BLAUW, ROOD, INKT, BLEEK, WIT, RAND, nl, reeks, vak, lijn, tekst, pop, ster, zet, schuif, keuze } = G;
  const s = schuif('effect', n => nl(n / 100, 2), () => { kies(''); teken(); });
  const teken = zet('effectplaat', b => {
    const boven = Math.round(100 * R.boven(s.v / 100)), kol = b < 560 ? 20 : 25, stap = (b - 28) / kol, r = Math.min(34, stap * 1.02), h = r * 1.22; let t = '';
    const n = 100;
    for (let i = 0; i < n; i++) { const x = 14 + stap * (i % kol + 0.5), y = 14 + h * (Math.floor(i / kol) + 1); t += pop(x, y, r, i < 50 ? INKT : i < boven ? BLAUW : BLEEK); }
    const y = 14 + h * n / kol + 32; let ly = y, lx = 14;
    [[INKT, '50 hadden het zonder spel ook gehaald'], [BLAUW, `${boven - 50} extra door het spel`], [BLEEK, `${100 - boven} blijven onder het gemiddelde`]].forEach(([k, z]) => { const w = 26 + Helder.wijd(z) * 15 + 18; if (lx > 14 && lx + w > b) { lx = 14; ly += 26; } t += vak(lx, ly - 13, 16, 16, k, 3) + tekst(lx + 24, ly, z); lx += w; });
    $('effect-tekst').textContent = `Van de 100 mensen in de spelgroep scoren er ${boven} beter dan het gemiddelde van de gewone groep. Zonder enig effect zouden dat er 50 zijn. Vergelijk je steeds één willekeurige persoon uit elke groep, dan scoort die uit de spelgroep hoger in ${nl(100 * R.duel(s.v / 100))} van de 100 gevallen.`;
    return { h: ly + 16, s: t };
  });
  const kies = keuze('effect', v => { s.zet(+v); teken(); });

  // STEP UP: extra stappen per dag boven de controlegroep, met 95%-interval (tabel 2 en tekst)
  const STAP = [['Tegen elkaar', [920, 513, 1328], [569, 142, 996]], ['Met een supporter', [689, 267, 977], [428, 19, 837]], ['Samen in een team', [637, 258, 1017], [126, -248, 468]]];
  let deel = 0;
  const tekenStap = zet('stapplaat', b => {
    const x0 = 16, w = b - 32, lo = -300, hi = 1400, X = v => x0 + w * (v - lo) / (hi - lo); let t = [0, 500, 1000].map(v => lijn(X(v), 14, X(v), 224, v ? BLEEK : INKT, v ? 1.2 : 2) + tekst(X(v), 244, v ? '+' + nl(v) : '0', { anker: 'middle', maat: 14 })).join('');
    STAP.forEach(([naam, ...m], i) => { const [v, a, c] = m[deel], y = 26 + i * 68; t += tekst(X(0) + 8, y + 6, naam, { vet: true }) + vak(X(0), y + 14, X(v) - X(0), 26, GOUD, 3) + lijn(X(a), y + 27, X(c), y + 27, INKT, 2) + lijn(X(a), y + 21, X(a), y + 33, INKT, 2) + lijn(X(c), y + 21, X(c), y + 33, INKT, 2) + tekst(X(c) + 8, y + 32, nl(v), { vet: true, maat: 16 }); });
    $('stap-tekst').textContent = deel ? 'Twaalf weken nadat het spel stopte. De groep die tegen elkaar speelde en de groep met een supporter houden allebei iets meer dan de helft van hun extra stappen over. Bij de teams is het verschil niet meer van toeval te onderscheiden: de lijn loopt door de nul.' : 'Tijdens het spel, 24 weken lang. Alle drie de groepen lopen meer dan de groep die alleen een stappenteller kreeg.';
    return { h: 256, s: t };
  });
  keuze('stap', v => { deel = +v; tekenStap(); });

  // Lepper, Greene en Nisbett 1973, tabel 1
  const TEKEN = [['Beloning beloofd', 8.59, ROOD], ['Beloning als verrassing', 18.09, BLAUW], ['Geen beloning', 16.73, BLAUW]];
  let onthuld = false;
  const tekenKind = zet('kindplaat', b => {
    let t = ''; const w = b - 32 - 66;
    TEKEN.forEach(([naam, v, k], i) => { const y = 18 + i * 62; t += tekst(16, y + 12, naam, { vet: true }) + vak(16, y + 20, onthuld ? w * v / 20 : w, 26, onthuld ? k : WIT, 3, onthuld ? '' : `stroke="${RAND}" stroke-width="2" stroke-dasharray="6 6"`) + tekst(onthuld ? 26 + w * v / 20 : 28, y + 39, onthuld ? nl(v, 1) + '%' : '?', { vet: true, maat: 16 }); });
    return { h: 212, s: t };
  });
  document.querySelectorAll('[data-kind]').forEach(k => k.addEventListener('click', () => {
    onthuld = true; document.querySelectorAll('[data-kind]').forEach(q => { q.disabled = true; q.setAttribute('aria-pressed', q === k); });
    $('kind-tekst').textContent = (k.dataset.kind === '0' ? 'Klopt. ' : 'Nee, juist de kinderen met een beloofde beloning. ') + 'Zij tekenden een tot twee weken later nog maar half zo veel in hun vrije tijd. De kinderen die er onverwacht een kregen, verloren hun plezier niet.'; tekenKind();
  }));
})();
