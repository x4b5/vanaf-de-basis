/* Hoe groot is het gebied dat ooit contact had? Aanname: inflatie bij 10¹⁶ GeV. De straal waarbinnen licht toen kon reizen (c/H) is 1,4·10⁻³⁰ meter;
   sinds het einde van inflatie rekte alles 1,3·10²⁹ keer uit. Zonder inflatie blijft daar nu 18 centimeter van over. */
(function () {
  'use strict';
  const K = window.Korrel, { $, tekst, lijn } = K, NUL = 0.18, ZIEN = window.Heelal.STRAAL * window.Heelal.LJ, NODIG = Math.log2(ZIEN / NUL);
  const MATEN = [[1, 'mens'], [6.4e6, 'aarde'], [4.5e12, 'zonnestelsel'], [5e20, 'melkweg'], [ZIEN, 'alles wat wij zien']];
  function teken() {
    const n = +$('inf').value, s = NUL * 2 ** n, svg = $('p-inf'), b = K.doek(svg, 250), smal = b < 560, X = m => 12 + K.klem((Math.log10(m) + 2) / 35) * (b - 24), raak = n >= NODIG; let t = '';
    t += `<rect x="12" y="96" width="${b - 24}" height="46" rx="23" fill="#fff"/><rect x="12" y="96" width="${Math.max(46, X(s) - 12).toFixed(1)}" height="46" rx="23" fill="${raak ? K.ELEKTRON : K.PROTON}"/>`;
    for (let i = 0; i < 90; i++) { const x = 24 + i * 11; if (x < X(s) - 14) t += K.stip(x, 119 + Math.sin(i * 2.4) * 12, 2.4, '#fff', 'opacity=".75"'); }
    MATEN.forEach(([m, naam], i) => { const x = X(m), op = i % 2 === 0, laatste = i === 4, hoger = laatste && smal ? 14 : 0; t += lijn([[x, op ? 74 - hoger : 142], [x, op ? 96 : 166]], K.INKT, laatste ? 4 : 2) + tekst(laatste ? Math.min(x + 40, b - 8) : x, op ? 64 - hoger : 186, naam, { maat: smal ? 14.5 : 16, vet: laatste ? 700 : 400, aan: laatste ? 'end' : i ? 'middle' : 'start' }); });
    t += tekst(12, 26, 'Zo groot is nu het gebied dat contact had', { aan: 'start', maat: smal ? 14.5 : 17, vet: 600 }) + tekst(b - 12, 232, 'sterk samengedrukte schaal', { aan: 'end', maat: 14.5 });
    svg.innerHTML = t; $('o-inf').textContent = `${n} keer`;
    $('inf-tekst').textContent = n === 0 ? 'Zonder inflatie reikt het gebied nu 18 centimeter ver. Hoe kan de hele hemel dan dezelfde temperatuur hebben?' : !raak ? `De ruimte groeit ${n < 14 ? K.veel(2 ** n) : K.macht(Math.round(n * Math.LOG10E * Math.LN2))} keer. Het gebied reikt nu ${K.lengte(s)} ver. Nog niet genoeg: wij zien 46 miljard lichtjaar ver.` : `Genoeg. De ruimte groeit ${K.macht(Math.round(n * Math.LOG10E * Math.LN2))} keer, en alles wat wij zien komt uit één klein gebied waarin de warmte zich had kunnen verdelen. Daarom is de temperatuur nu overal gelijk.`;
  }
  K.schuif('inf', teken);
})();
