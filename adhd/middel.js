/* Wat medicijnen doen: korte proeven als honderd paren (Cortese 2018), en het Zweedse register (Zhang 2025). */
(function () {
  'use strict';
  const { K, $, f1, nl, tekst, tafereel, recht, honderd, doek, keuze, opnieuw } = T, { paren, GEMETEN } = Model;
  {
    const svg = $('p-middel'), NAAM = { methylfenidaat: 'methylfenidaat', amfetamine: 'een amfetamine', atomoxetine: 'atomoxetine' }; let wie = 'kind', wat = 'methylfenidaat', klaar = false;
    function teken() { const n = Math.round(paren(GEMETEN.middel[wie][wat]) * 100), bw = svg.clientWidth, g = honderd(0, 6, bw, bw < 480 ? 20 : 25, i => i < n ? (i < 50 ? K.groen : K.geel) : K.bleek); doek(svg, g.h + 16); svg.innerHTML = g.svg;
      $('middel-tekst').textContent = `In ongeveer ${n} van de 100 paren heeft ${wie === 'kind' ? 'het kind' : 'de volwassene'} met ${NAAM[wat]} na een week of twaalf minder klachten dan de ander, volgens de behandelaar. Bij een middel dat niets doet, zouden dat er 50 zijn. De ${n - 50} gele platen komen erbij door het medicijn.`; }
    keuze($('middel-wie'), { kind: 'Kinderen', volwassen: 'Volwassenen' }, 'kind', k => { wie = k; if (klaar) teken(); }); keuze($('middel-wat'), { methylfenidaat: 'Methylfenidaat', amfetamine: 'Amfetaminen', atomoxetine: 'Atomoxetine' }, 'methylfenidaat', k => { wat = k; if (klaar) teken(); }); klaar = true; opnieuw(teken);
  }
  {
    const RIJ = [['Misbruik van alcohol of drugs', 58.7, 69.1], ['Criminaliteit', 65.1, 76.1], ['Verkeersongeluk', 24.0, 27.5], ['Suïcidaal gedrag', 14.5, 16.9], ['Ander letsel door een ongeluk', 88.5, 90.1]], svg = $('p-register');
    opnieuw(() => { const h = 92, B = doek(svg, RIJ.length * h), t = tafereel({ dx: 4, dy: 7 }), s = (B - 62) / 92; let los = ''; RIJ.forEach(([naam, met, zonder], i) => { const y = i * h + 4; los += tekst(0, y + 14, naam, { aan: 'start', vet: 600, maat: B < 420 ? 15 : 16 }); t.draad(recht(2, y + 22, 2, y + 78), 3); [[met, K.groen], [zonder, K.bleek]].forEach(([n, kl], j) => { const yy = y + 25 + j * 25, b = n * s; t.vorm(`M2 ${yy}H${f1(b - 8)}Q${f1(b + 3)} ${yy} ${f1(b)} ${yy + 11}Q${f1(b - 3)} ${yy + 21} ${f1(b - 12)} ${yy + 21}H2Z`, kl); los += tekst(b + 10, yy + 16, nl(n, 1), { aan: 'start', maat: 15 }); }); }); svg.innerHTML = t.uit() + los; });
  }
})();
