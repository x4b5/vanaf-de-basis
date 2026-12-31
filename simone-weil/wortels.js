/* Wortels: de lezer kiest waar hij aan vastzit, en ziet wat er bij drie oorzaken van ontworteling wordt afgesneden. */
(function () {
  'use strict';
  const { LICHT, LOOD, GROEN, INKT, BLEEK, ROOD, WIT, tekst, glas, lood, vier, kring, veld, toon, zet, klik, raak, $ } = T;
  const W = ['plek', 'taal', 'werk', 'buren', 'gebruiken', 'verhalen'], G = {
    niets: ['Nog niets', [], ''],
    verovering: ['Verovering', [0, 1, 4, 5], 'Een veroveraar verandert de namen, de taal op school en de feestdagen. Voor Weil begon ontworteling hier, en ze schreef het ook over de Franse koloniën.'],
    geld: ['Alles wordt geld', [0, 2, 3, 4], 'Als elk motief wordt vervangen door de vraag wat het oplevert, zijn een werkplaats, een buurt en een vakmanschap uitwisselbaar. Daar is geen vijandelijk leger voor nodig.'],
    school: ['School zonder grond', [2, 4, 5], 'Onderwijs dat alleen op examens gericht is, leert je weg te gaan en noemt achterlaten vooruitgang. Weil zag het bij arbeiders- en boerenkinderen die zich voor thuis gingen schamen.'] };
  const vast = new Set([0, 1, 3]); let g = 'niets';
  // de kroon is een roosvenster: een hart met twee ringen blad, dat verkleurt als er geen wortel over is
  function kroon(x, y, r, leeft) {
    const K = leeft ? ['#4fae84', '#8fd0b1', '#69c09a', '#b5e3c8', '#3f9c74'] : ['#cdc4de', '#ddd6e9', '#bdb2d2', '#e6e1ee', '#c5bad8'], p = (a, q) => `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; let s = '';
    [[0.98, 0.62, 12], [0.62, 0.28, 8]].forEach(([u, i, n], ring) => { for (let j = 0; j < n; j++) { const a = (j + ring * 0.5) / n * 2 * Math.PI, e = (j + 1 + ring * 0.5) / n * 2 * Math.PI, w = (a + e) / 2; s += glas(`M${p(a, r * i)}L${p(a, r * u * 0.93)}Q${p(w, r * u * 1.13)} ${p(e, r * u * 0.93)}L${p(e, r * i)}Z`, K[(j * 2 + ring) % 5], 2.4); } });
    return s + glas(kring(x, y, r * 0.28), leeft ? LICHT : '#eee9f4', 2.4);
  }
  const teken = zet('wortelplaat', b => {
    const h = 330, m = b / 2, y = 120, weg = G[g][1]; let s = `<g transform="translate(0 ${y})">${veld(b, h - y, ['#dcc6a2', '#e6d4b6', '#d2b78f', '#ecdfc8', '#d9c0a8'], b < 560 ? 70 : 110, 13)}</g>${lood(`M0 ${y}H${b}`, 5)}`;
    const over = [...vast].filter(i => !weg.includes(i)).length, hel = vast.size ? (1 - over / vast.size) * 24 : 24;
    s += `<g transform="rotate(${hel.toFixed(1)} ${m} ${y})">${glas(`M${m - 11} ${y}L${m - 6} 76H${m + 6}L${m + 11} ${y}Z`, '#8a5f3c')}${kroon(m, 48, 42, over)}</g>`;
    let draden = '', namen = '';
    W.forEach((naam, i) => {
      const smal = b < 560, kol = smal ? i % 3 : i, x = b * (kol + 0.5) / (smal ? 3 : 6), ye = smal && i > 2 ? 288 : smal ? 214 : 256 - Math.abs(i - 2.5) * 14, af = vast.has(i) && weg.includes(i), aan = vast.has(i), w = Math.min(112, b / (smal ? 3 : 6) - 8);
      if (aan) { const d = `M${m} ${y}C${m} ${y + 44} ${x} ${y + 20} ${x} ${ye - 17}`; draden += af ? `<path d="${d}" fill="none" stroke="${ROOD}" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/>` : `<path d="${d}" fill="none" stroke="#1d5f46" stroke-width="10"/><path d="${d}" fill="none" stroke="#5cc095" stroke-width="5"/>`; }
      namen += `<g ${raak('w', i, `${naam}: ${aan ? af ? 'afgesneden' : 'vast' : 'geen wortel'}`)}>${glas(vier(x - w / 2, ye - 18, w, 40), aan ? af ? '#f5b5a8' : '#a5dfc3' : '#fffaf0', aan ? 5 : 3)}${tekst(x, ye + 7, naam, { anker: 'middle', vet: aan })}</g>`;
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
