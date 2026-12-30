/* De verdubbeling van het vierkant uit Plato's Meno: het snelle antwoord is fout, en de tekening zegt waarom. */
(function () {
  'use strict';
  const { LICHT, LOOD, INKT, ROOD, tekst, lijn, pad, vak, zet, rij, $ } = T;
  const Z = {
    twee: 'Je krijgt 16 vakjes in plaats van 8. Twee keer zo lang is ook twee keer zo breed, dus het vlak wordt vier keer zo groot. ‘Twee keer zo groot’ klinkt als ‘twee keer zo lang’, en daarom proberen veel mensen dit het eerst.',
    half: 'Nu zijn het er 9. Heel dichtbij, en nog steeds mis. In een verhaal van de Griekse filosoof Plato krijgt een slaaf die nooit les heeft gehad deze opgave. Ook hij probeert dit als tweede. Wie hier blijft schuiven met getallen, zoekt nog steeds op dezelfde plek.',
    schuin: 'Acht. Het schuine vierkant bestaat uit vier halve vierkanten van 2 bij 2. De lijn die je nodig had, is de schuine lijn van hoek naar hoek door het vierkant waarmee je begon. Met rekenen alleen vind je hem moeilijk. Je ziet hem als je rustig naar de tekening kijkt.'
  };
  let k = '';
  const teken = zet('vierkantplaat', b => {
    const e = Math.min(64, (b - 60) / 5), h = e * 4 + 76, x0 = b / 2 - e * 2, y0 = 44; let s = tekst(b / 2, 27, k ? `Jouw vierkant: ${{ twee: 16, half: 9, schuin: 8 }[k]} vakjes` : 'Het begin: 4 vakjes. Gevraagd: 8 vakjes', { anker: 'middle', vet: 1, maat: 17 });
    if (k === 'twee') s += vak(x0, y0, e * 4, e * 4, '#f2b3a6', 0, ROOD, 3); if (k === 'half') s += vak(x0, y0 + e, e * 3, e * 3, '#f2b3a6', 0, ROOD, 3);
    if (k === 'schuin') s += pad(`M${x0} ${y0 + 2 * e}L${x0 + 2 * e} ${y0}L${x0 + 4 * e} ${y0 + 2 * e}L${x0 + 2 * e} ${y0 + 4 * e}Z`, LICHT, LOOD, 3);
    if (k !== 'schuin') s += vak(x0, y0 + 2 * e, e * 2, e * 2, k ? 'none' : LICHT, 0, INKT, 3); else s += vak(x0, y0 + 2 * e, e * 2, e * 2, 'none', 0, INKT, 3) + lijn(x0, y0 + 2 * e, x0 + 2 * e, y0 + 4 * e, ROOD, 4);
    for (let i = 0; i <= 4; i++) s += lijn(x0 + i * e, y0, x0 + i * e, y0 + 4 * e, '#a79cc0', 1) + lijn(x0, y0 + i * e, x0 + 4 * e, y0 + i * e, '#a79cc0', 1);
    return { h, s };
  });
  rij('vierkant-kies', [['twee', 'Maak de zijde twee keer zo lang'], ['half', 'Maak de zijde anderhalf keer zo lang'], ['schuin', 'Gebruik de lijn van hoek tot hoek']], n => { k = n; teken(); $('vierkant-tekst').textContent = Z[n]; }, '');
})();
