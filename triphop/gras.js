/* Proef: de uitstoot van Act 1.5. Gemeten: 5 procent van het publiek kwam met het vliegtuig en veroorzaakte 64 procent van de uitstoot. De rest is rechtlijnig doorgerekend. */
(function () {
  'use strict';
  const { $, INKT, KLEUR, doek, tekst, vlak, getal } = window.Teken, el = $('p-gras'), V = $('gr-vlieg');
  function teken() {
    const { c, b, h } = doek(el); if (!b) return; const p = +V.value / 2, vl = 64 / 5 * p, tot = 36 + vl, kol = b < 520 ? 20 : 32, n = Math.round(tot), stap = Math.min((b - 20) / kol, (h - 54) / Math.ceil(200 / kol)); c.fillStyle = '#fff'; c.fillRect(0, 0, b, h);
    for (let i = 0; i < 200; i++) { const x = 10 + (i % kol) * stap, y = 10 + Math.floor(i / kol) * stap; if (i < n) vlak(c, x, y, stap - 3, stap - 3, i < 36 ? KLEUR.bas : KLEUR.kick, 1); else if (i < 100) { c.strokeStyle = '#a9b6b5'; c.lineWidth = 1.5; c.setLineDash([3, 3]); c.strokeRect(x + 1, y + 1, stap - 5, stap - 5); c.setLineDash([]); } }
    vlak(c, 10, h - 26, 16, 16, KLEUR.bas, 1); tekst(c, 'al het andere', 34, h - 12); vlak(c, 160, h - 26, 16, 16, KLEUR.kick, 1); tekst(c, 'vliegreizen', 184, h - 12, INKT);
    $('o-gr').textContent = `${getal(p, p % 1 ? 1 : 0)} van de 100`; $('gr-tekst').textContent = p === 5 ? 'Zo was het echt: vijf van de honderd bezoekers vlogen, en dat was 64 procent van alle uitstoot. Honderd blokjes is het hele concert.' : p === 0 ? 'Zonder vliegreizen blijft ruim een derde over: accu’s, eten, vrachtwagens, treinen en bussen samen.' : p < 5 ? `De uitstoot is nu ${getal(100 - tot)} procent lager dan in het echt. Daarvoor hoefden van elke honderd bezoekers maar een paar mensen anders te reizen.` : `Nu ${getal(tot - 100)} procent meer dan in het echt. Een paar extra vliegers op de honderd bezoekers maken dus al een groot verschil.`;
  }
  V.addEventListener('input', teken); $('gr-echt').addEventListener('click', () => { V.value = 10; teken(); }); addEventListener('resize', teken); teken();
})();
