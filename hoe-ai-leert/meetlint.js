/* Het meetlint: 4.150 knoppen is één millimeter. Alles op het lint ligt op ware schaal. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), MM = 4150;
  const NETTEN = [{ naam: 'jouw netwerk', n: 4150 }, { naam: 'postcodes lezen, 1989', n: 9760 }, { naam: 'GPT-2, 2019', n: 1.5e9 }, { naam: 'GPT-3, 2020', n: 175e9 }];
  // lengtes in millimeter
  const DINGEN = [['een zandkorrel', 1], ['een mier', 5], ['een potlood', 180], ['een fiets', 1800], ['een bus', 12000], ['een voetbalveld', 105000], ['de Afsluitdijk', 32e6], ['een marathon', 42.195e6]];
  const maat = mm => { const k = v => (v < 10 ? Math.round(v * 10) / 10 : Math.round(v)).toLocaleString('nl-NL'); return mm < 10 ? k(mm) + ' mm' : mm < 1000 ? k(mm / 10) + ' cm' : mm < 1e6 ? k(mm / 1000) + ' m' : k(mm / 1e6) + ' km'; };
  function teken() {
    const breed = 3 * Math.pow(48e6 / 3, $('schaal').value / 100), X = mm => mm / breed * 420;
    const balk = (y, x, vul) => `<rect x="10" y="${y}" width="${Math.max(1.5, Math.min(x, 440)).toFixed(1)}" height="16" rx="${x > 6 ? 4 : 0}" fill="${vul}"/>`;
    let s = '<path d="M10 0V250" stroke="#18245c" stroke-width="2"/>';
    NETTEN.forEach(({ naam, n }, i) => { const x = X(n / MM), y = 12 + i * 38; s += balk(y + 16, x, i ? '#2a45c2' : '#ef6a1a') + `<text x="16" y="${y + 11}">${naam}: ${maat(n / MM)}${x > 430 ? ' →' : ''}</text>`; });
    DINGEN.filter(([, l]) => X(l) > 3 && X(l) <= 425).slice(-2).forEach(([naam, l], i) => { const y = 168 + i * 38; s += balk(y + 16, X(l), '#d9d5a0') + `<text x="16" y="${y + 11}">${naam}</text>`; });
    $('meetlint').innerHTML = s; $('o-schaal').textContent = 'tot ' + maat(breed);
    $('u-schaal').textContent = breed < 12 ? 'Van 4.150 naar 9.760 knoppen: het netwerk dat postcodes las was maar iets groter dan dat van jou.' : breed < 3e5 ? 'Jouw netwerk is bijna niet meer te zien. De twee taalmodellen lopen nog van het papier af.' : breed < 4.2e7 ? 'GPT-2 had anderhalf miljard knoppen. Dat is ruim drie voetbalvelden.' : 'GPT-3 had 175 miljard knoppen. Tegenover jouw zandkorrel is dat een hele marathon.';
  }
  $('schaal').addEventListener('input', teken); teken();
})();
