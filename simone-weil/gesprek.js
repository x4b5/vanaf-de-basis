/* Het gesprek in de kop: elk antwoord richt het licht ergens anders op. */
(function () {
  'use strict';
  const { LICHT, LOOD, INKT, BLEEK, WIT, tekst, lijn, pad, vak, figuur, zet, rij, $ } = T;
  const A = {
    ik: ['‘Dat had mijn oma ook. Zo zwaar was dat.’', 'Het licht schuift naar jou. Je bedoelt het als troost, en toch gaat het gesprek nu over jouw oma. De ander mag naar jou luisteren.'],
    ding: ['‘Heb je de huisarts al gebeld?’', 'Het licht valt op het probleem. Dat kan straks nuttig zijn. Je weet alleen nog niet of iemand hier om een oplossing vroeg.'],
    uit: ['‘Gelukkig wordt ze goed verzorgd.’', 'Het licht gaat uit. De zin is vriendelijk en sluit het onderwerp af. Vooral jij hoeft er nu niet meer naar te kijken.'],
    stil: ['Niets zeggen en blijven', 'Het licht blijft waar het was: bij de ander. Stilte is hier geen gebrek aan een antwoord. Je laat ruimte voor wat er nog komt.'],
    vraag: ['‘Wat maak je mee?’', 'Het licht blijft bij de ander, en je geeft toe dat je het niet weet. Dit is bijna letterlijk de vraag waarin Simone Weil de hele naastenliefde samenvat: quel est ton tourment, wat kwelt je?']
  };
  let k = '';
  const teken = zet('gesprekplaat', b => {
    const smal = b < 560, h = smal ? 230 : 290, g = h - 34, m = smal ? 110 : 150, xa = b * 0.2, xj = b * 0.82, xd = b * 0.51, naar = { ik: xj, ding: xd, stil: xa, vraag: xa, '': xa }[k];
    let s = '';
    if (k !== 'uit') s += pad(`M${naar - 12} 20H${naar + 12}L${naar + m * 0.42} ${g + 6}H${naar - m * 0.42}Z`, LICHT, 'none', 0);
    s += lijn(0, 5, b, 5, BLEEK, 4) + vak((k === 'uit' ? b / 2 : naar) - 18, 0, 36, 22, k === 'uit' ? BLEEK : LOOD, 3) + lijn(0, g, b, g, INKT, 2);
    s += figuur(xa, g, m, WIT) + figuur(xj, g, m, WIT) + vak(xd - 26, g - 52, 52, 52, WIT, 2, INKT) + lijn(xd - 14, g - 36, xd + 14, g - 36, INKT) + lijn(xd - 14, g - 24, xd + 14, g - 24, INKT) + lijn(xd - 14, g - 12, xd + 4, g - 12, INKT);
    s += tekst(xa, h - 10, 'de ander', { anker: 'middle' }) + tekst(xd, h - 10, 'het probleem', { anker: 'middle' }) + tekst(xj, h - 10, 'jij', { anker: 'middle' });
    return { h, s };
  });
  rij('gesprek-kies', Object.keys(A).map(n => [n, A[n][0]]), n => { k = n; teken(); $('gesprek-tekst').textContent = A[n][1]; }, '');
})();
