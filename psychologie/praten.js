/* Honderd mensen met een depressie: hoeveel knappen duidelijk op, met en zonder gesprekstherapie. */
(function () {
  'use strict';
  const { $, nl, zet, hoofd, reeks, GROEN, ANDER, WIT, LIJN } = T;
  const STAND = { therapie: [41, 'Met gesprekstherapie knappen er 41 van de 100 duidelijk op.'], zorg: [17, 'Met de zorg die mensen ook buiten het onderzoek zouden krijgen, zijn het er 17 van de 100.'], lijst: [16, 'Op de wachtlijst zijn het er 16. Een deel van de mensen herstelt dus zonder behandeling.'] };
  let nu = 'therapie';
  const plaat = zet('honderd', b => {
    const kol = b < 560 ? 10 : 20, w = (b - 24) / kol, hh = Math.min(w * 1.05, 50), n = STAND[nu][0];
    return { h: 24 + 100 / kol * (hh + 8), s: reeks(100, i => hoofd(12 + (i % kol) * w + (w - hh * 0.84) / 2, 14 + Math.floor(i / kol) * (hh + 8), hh, i < n ? (i < 16 || nu !== 'therapie' ? '#7fb893' : GROEN) : WIT, i < n ? '' : `stroke="${LIJN}" stroke-width="4"`)).join('') };
  });
  T.keuze('zorg', v => { nu = v; plaat(); $('zorg-tekst').textContent = STAND[v][1]; });
})();
