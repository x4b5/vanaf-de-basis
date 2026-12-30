/* Rekenmodellen in de verdieping: van risico naar levensjaren, en hoe sterk een verborgen oorzaak moet zijn. */
(function () {
  'use strict';
  const { C, $, nl, vak, rond, streek, tekst, zet, schuif, reeks, f1 } = T, M = window.Model;
  let teken = () => {};
  const hr = schuif('hr', v => nl(v, 2), () => teken());
  teken = zet('hrplaat', b => {
    const x0 = 44, w = b - x0 - 16, H = 230, top = 14, x = a => x0 + w * (a - 40) / 60, y = p => top + H * (1 - p), lijn = (f, k, d) => { const S = []; let s = 0, uit = 'M' + f1(x(40)) + ' ' + f1(y(1)); for (let a = 40; a < 100; a += 0.5) { s += M.tempo(a + 0.25) * f * 0.5; uit += `L${f1(x(a + 0.5))} ${f1(y(Math.exp(-s)))}`; } return streek(uit, k, d); };
    const v = M.verloren(hr.v), wv = M.eindleeftijd(40, () => hr.v);
    $('hr-zin').textContent = Math.abs(hr.v - 1) < 0.005 ? 'Gelijk risico, gelijke levensduur.' : `Een sterftetempo dat vanaf je veertigste altijd ${nl(hr.v, 2)} keer zo ${hr.v > 1 ? 'hoog' : 'laag'} ligt, scheelt gemiddeld ${nl(Math.abs(v), 1)} jaar ${v > 0 ? 'verlies' : 'winst'}: van ${nl(M.eindleeftijd(40, M.gewoon), 1)} naar ${nl(wv, 1)}.`;
    return { h: top + H + 48, s: [0, 0.5, 1].map(p => streek(`M${x0} ${f1(y(p))}H${b - 16}`, C.stil, 1) + tekst(x0 - 6, y(p) + 5, p * 100, { anker: 'end', maat: 14.5 })).join('') + [40, 60, 80, 100].map(a => tekst(x(a), top + H + 20, a, { anker: 'middle', maat: 14.5 })).join('') + tekst(12, top + H + 42, 'nog in leven, van de 100, per leeftijd', { maat: 14.5 }) + lijn(1, C.inkt, 3) + lijn(hr.v, C.bloeddruk, 4) };
  });
  const rr = schuif('rr', v => nl(v, 2), () => bij()), bij = () => { const e = M.eWaarde(rr.v); $('rr-zin').textContent = `Bij een verband van ${nl(rr.v, 2)} moet een verborgen oorzaak zowel met de gewoonte als met sterfte samenhangen met een factor van minstens ${nl(e, 2)}. ${e < 2 ? 'Zulke oorzaken zijn er volop: inkomen en roken halen dat makkelijk.' : e < 4 ? 'Dat is veel, maar niet uitgesloten.' : 'Zo’n sterke oorzaak zou waarschijnlijk al zijn opgevallen.'}`; }; bij();
})();
