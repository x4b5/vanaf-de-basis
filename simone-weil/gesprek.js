/* Het gesprek in de kop: elk antwoord richt het licht ergens anders op. */
(function () {
  'use strict';
  const { LICHT, LOOD, INKT, BLEEK, WIT, RAND, tekst, lijn, vak, glas, vier, bundel, strook, krans, figuur, zet, rij, $ } = T;
  const A = {
    ik: ['‘Dat had mijn oma ook. Zo zwaar was dat.’', 'Het licht schuift naar jou. Je bedoelt het als troost, en toch gaat het gesprek nu over jouw oma. De ander mag naar jou luisteren.'],
    ding: ['‘Heb je de huisarts al gebeld?’', 'Het licht valt op het probleem. Dat kan straks nuttig zijn. Je weet alleen nog niet of iemand hier om een oplossing vroeg.'],
    uit: ['‘Gelukkig wordt ze goed verzorgd.’', 'Het licht gaat uit. De zin is vriendelijk en sluit het onderwerp af. Vooral jij hoeft er nu niet meer naar te kijken.'],
    stil: ['Niets zeggen en blijven', 'Het licht blijft waar het was: bij de ander. Stilte is hier geen gebrek aan een antwoord. Je laat ruimte voor wat er nog komt.'],
    vraag: ['‘Wat maak je mee?’', 'Het licht blijft bij de ander, en je geeft toe dat je het niet weet. Dit is bijna letterlijk de vraag waarin Simone Weil de hele naastenliefde samenvat: quel est ton tourment, wat kwelt je?']
  };
  let k = '';
  const teken = zet('gesprekplaat', b => {
    const smal = b < 560, h = smal ? 230 : 290, g = h - 36, m = smal ? 110 : 150, xa = b * 0.2, xj = b * 0.82, xd = b * 0.51, naar = { ik: xj, ding: xd, stil: xa, vraag: xa, '': xa }[k];
    let s = '';
    if (k !== 'uit') s += bundel(naar, 20, g, 13, m * 0.46) + (k === 'ding' ? '' : krans(naar, g - m * 0.84, m * 0.27));
    s += glas(vier((k === 'uit' ? b / 2 : naar) - 20, 0, 40, 23), k === 'uit' ? BLEEK : LOOD);
    s += figuur(xa, g, m, '#7fa2ea') + figuur(xj, g, m, '#c48ad6') + glas(vier(xd - 27, g - 56, 54, 56), '#fffaf0') + lijn(xd - 14, g - 36, xd + 14, g - 36, INKT) + lijn(xd - 14, g - 24, xd + 14, g - 24, INKT) + lijn(xd - 14, g - 12, xd + 4, g - 12, INKT) + strook(0, g, b, h - g);
    s += tekst(xa, h - 13, 'de ander', { anker: 'middle' }) + tekst(xd, h - 13, 'het probleem', { anker: 'middle' }) + tekst(xj, h - 13, 'jij', { anker: 'middle' });
    return { h, s };
  });
  rij('gesprek-kies', Object.keys(A).map(n => [n, A[n][0]]), n => { k = n; teken(); $('gesprek-tekst').textContent = A[n][1]; }, '');
})();
