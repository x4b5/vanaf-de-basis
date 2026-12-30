/* Wortels: de lezer kiest waar hij aan vastzit, en ziet wat er bij drie oorzaken van ontworteling wordt afgesneden. */
(function () {
  'use strict';
  const { LICHT, LOOD, GROEN, INKT, BLEEK, ROOD, WIT, tekst, lijn, pad, rond, vak, zet, klik, raak, $ } = T;
  const W = ['plek', 'taal', 'werk', 'buren', 'gebruiken', 'verhalen'], G = {
    niets: ['Nog niets', [], ''],
    verovering: ['Verovering', [0, 1, 4, 5], 'Een veroveraar verandert de namen, de taal op school en de feestdagen. Voor Weil begon ontworteling hier, en ze schreef het ook over de Franse koloniën.'],
    geld: ['Alles wordt geld', [0, 2, 3, 4], 'Als elk motief wordt vervangen door de vraag wat het oplevert, zijn een werkplaats, een buurt en een vakmanschap uitwisselbaar. Daar is geen vijandelijk leger voor nodig.'],
    school: ['School zonder grond', [2, 4, 5], 'Onderwijs dat alleen op examens gericht is, leert je weg te gaan en noemt achterlaten vooruitgang. Weil zag het bij arbeiders- en boerenkinderen die zich voor thuis gingen schamen.'] };
  const vast = new Set([0, 1, 3]); let g = 'niets';
  const teken = zet('wortelplaat', b => {
    const h = 330, m = b / 2, y = 120, weg = G[g][1]; let s = vak(0, y, b, h - y, '#e6ddcf') + lijn(0, y, b, y, INKT);
    const over = [...vast].filter(i => !weg.includes(i)).length, hel = vast.size ? (1 - over / vast.size) * 24 : 24;
    s += `<g transform="rotate(${hel.toFixed(1)} ${m} ${y})">${pad(`M${m - 9} ${y}L${m - 6} 66H${m + 6}L${m + 9} ${y}Z`, LOOD)}${rond(m, 48, 36, over ? '#8fd0b1' : BLEEK)}</g>`;
    let draden = '', namen = '';
    W.forEach((naam, i) => {
      const smal = b < 560, kol = smal ? i % 3 : i, x = b * (kol + 0.5) / (smal ? 3 : 6), ye = smal && i > 2 ? 288 : smal ? 214 : 256 - Math.abs(i - 2.5) * 14, af = vast.has(i) && weg.includes(i), aan = vast.has(i), w = Math.min(112, b / (smal ? 3 : 6) - 8);
      if (aan) draden += pad(`M${m} ${y}C${m} ${y + 44} ${x} ${y + 20} ${x} ${ye - 17}`, 'none', af ? ROOD : GROEN, af ? 3 : 6, af ? 'stroke-dasharray="3 10"' : '');
      namen += `<g ${raak('w', i, `${naam}: ${aan ? af ? 'afgesneden' : 'vast' : 'geen wortel'}`)}>${vak(x - w / 2, ye - 18, w, 40, aan ? af ? '#f7d3cb' : '#c9ead9' : WIT, 4, aan ? af ? ROOD : GROEN : '#8a829c', 2.5)}${tekst(x, ye + 7, naam, { anker: 'middle', vet: aan })}</g>`;
    });
    return { h, s: s + draden + namen };
  });
  function zeg() {
    const n = vast.size, over = [...vast].filter(i => !G[g][1].includes(i)).length;
    $('wortel-tekst').textContent = !n ? 'Je hebt nu geen enkele wortel. Weil noemde dat de gevaarlijkste ziekte van een samenleving.' : g === 'niets' ? `Je staat vast met ${n} ${n === 1 ? 'wortel' : 'wortels'}. Kies met de knoppen wat er gebeurt.` : `${G[g][2]} Van jouw ${n} ${n === 1 ? 'wortel' : 'wortels'} ${over === 1 ? 'blijft er 1' : `blijven er ${over || 'geen'}`} over.`;
  }
  klik('wortelplaat', 'w', v => { vast.has(+v) ? vast.delete(+v) : vast.add(+v); teken(); zeg(); });
  T.rij('wortel-kies', Object.keys(G).map(k => [k, G[k][0]]), k => { g = k; teken(); zeg(); }, 'niets'); zeg();
})();
