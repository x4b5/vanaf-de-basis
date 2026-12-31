/* De verdubbeling van het vierkant uit Plato's Meno: het snelle antwoord is fout, en de tekening zegt waarom. */
(function () {
  'use strict';
  const { LICHT, LOOD, INKT, ROOD, tekst, lood, glas, vier, strook, zet, rij, $ } = T;
  const Z = {
    twee: 'Je krijgt 16 vakjes in plaats van 8. Twee keer zo lang is ook twee keer zo breed, dus het vlak wordt vier keer zo groot. ‘Twee keer zo groot’ klinkt als ‘twee keer zo lang’, en daarom proberen veel mensen dit het eerst.',
    half: 'Nu zijn het er 9. Heel dichtbij, en nog steeds mis. In een verhaal van de Griekse filosoof Plato krijgt een slaaf die nooit les heeft gehad deze opgave. Ook hij probeert dit als tweede. Wie hier blijft schuiven met getallen, zoekt nog steeds op dezelfde plek.',
    schuin: 'Acht. Het schuine vierkant bestaat uit vier halve vierkanten van 2 bij 2. De lijn die je nodig had, is de schuine lijn van hoek naar hoek door het vierkant waarmee je begon. Met rekenen alleen vind je hem moeilijk. Je ziet hem als je rustig naar de tekening kijkt.'
  };
  let k = '';
  const teken = zet('vierkantplaat', b => {
    const e = Math.min(64, (b - 60) / 5), h = e * 4 + 76, x0 = b / 2 - e * 2, y0 = 44; const kop = tekst(b / 2, 26, k ? `Jouw vierkant: ${{ twee: 16, half: 9, schuin: 8 }[k]} vakjes` : 'Het begin: 4 vakjes. Gevraagd: 8 vakjes', { anker: 'middle', vet: 1, maat: 17 }); let s = strook(0, 0, b, 38);
    // elk vakje is een eigen ruitje, zodat je ze kunt tellen; bij de schuine lijn is een ruitje langs de rand in tweeën gesneden
    const G = ['#ffdc3e', '#ffe778', '#ffd21f'], R = ['#f3a394', '#ee8f7e', '#f7b8ab'], B = ['#f6f2fc', '#e7eafb', '#efe8f8', '#fdfbff'];
    for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) {
      const x = x0 + q * e, y = y0 + r * e, n = (q * 5 + r * 3) % 7, begin = q < 2 && r > 1, in_ = k === 'twee' || (k === 'half' && q < 3 && r > 0);
      s += glas(vier(x, y, e, e), in_ ? R[n % 3] : begin && !k ? G[n % 3] : B[n % 4], 3);
      if (k === 'schuin') { const rechts = q > 1, onder = r > 1, vol = (q === 1 || q === 2) && (r === 1 || r === 2); if (vol) s += glas(vier(x, y, e, e), G[n % 3], 3); else if ((q === 0 || q === 3) !== (r === 0 || r === 3)) { const op = rechts === onder, hoek = [[x, y], [x + e, y], [x + e, y + e], [x, y + e]], weg = (onder ? 2 : 0) + (onder ? (rechts ? 0 : 1) : (rechts ? 1 : 0)); s += glas('M' + hoek.filter((_, i) => i !== weg).map(p => p.join(' ')).join('L') + 'Z', G[n % 3], 3); } }
    }
    if (k === 'twee') s += lood(vier(x0, y0, e * 4, e * 4), 6); if (k === 'half') s += lood(vier(x0, y0 + e, e * 3, e * 3), 6);
    if (k === 'schuin') s += lood(`M${x0} ${y0 + 2 * e}L${x0 + 2 * e} ${y0}L${x0 + 4 * e} ${y0 + 2 * e}L${x0 + 2 * e} ${y0 + 4 * e}Z`, 6);
    s += lood(vier(x0, y0 + 2 * e, e * 2, e * 2), 8); if (k === 'schuin') s += `<path d="M${x0} ${y0 + 2 * e}L${x0 + 2 * e} ${y0 + 4 * e}" stroke="${ROOD}" stroke-width="6" stroke-linecap="round"/>`;
    return { h, s: s + kop };
  });
  rij('vierkant-kies', [['twee', 'Maak de zijde twee keer zo lang'], ['half', 'Maak de zijde anderhalf keer zo lang'], ['schuin', 'Gebruik de lijn van hoek tot hoek']], n => { k = n; teken(); $('vierkant-tekst').textContent = Z[n]; }, '');
})();
