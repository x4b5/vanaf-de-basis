/* Een gezicht met drie knoppen, en dezelfde uitdrukking in vier situaties. */
(function () {
  'use strict';
  const { $, nl, zet, tekst, vak, rond, lijn, schuif, INKT, ANDER, WIT } = T;
  let waar = 'geen';
  const SITUATIE = {
    geen: ['', 'Zonder situatie noemen de meeste mensen dit boos.'],
    rij: ['Iemand dringt voor bij de kassa', 'Boos ligt voor de hand. Je leest de situatie, en het gezicht past erbij.'],
    zon: ['Laagstaande zon, recht van voren', 'Nu voelt deze persoon misschien niets. Fronsen beschermt de ogen.'],
    puzzel: ['De laatste drie vakjes van een sudoku', 'Zo kijkt iemand die nadenkt. Aan de spieren is niets veranderd.'],
    finish: ['Net gewonnen, na een sprint', 'Nu lijkt het opluchting of triomf. Het gezicht is nog steeds hetzelfde.']
  };
  const los = () => { plaat(); $('gezicht-tekst').textContent = 'Je hebt het gezicht zelf veranderd. Welk gevoel lees je er nu in?'; }, sw = schuif('g-w', v => v < 35 ? 'gefronst' : v > 65 ? 'opgetrokken' : 'gewoon', los), sm = schuif('g-m', v => v < 35 ? 'omlaag' : v > 65 ? 'omhoog' : 'recht', los), so = schuif('g-o', v => v < 35 ? 'geknepen' : v > 65 ? 'wijd open' : 'gewoon', los);
  const plaat = zet('gezichtplaat', b => {
    const h = 380, cx = b / 2, cy = 214, w = (sw.v - 50) / 50, m = (sm.v - 50) / 50, o = 0.35 + 0.9 * so.v / 100;
    const HUID = '#c98f68', SCH = '#ad7551';
    const g = Math.min(34, (cx - 102) / 4), gx = Math.max(6, cx - 106 - 4 * g - (cx > 300 ? 20 : 0)); let a = '';
    if (waar === 'zon') a = rond(cx, 40, 250, '#ffe9a0') + rond(b - 60, 74, 34, '#ffc928');
    if (waar === 'rij') a = [0.1, 0.24, 0.8, 0.94].map(p => T.hoofd(b * p - 50, 150, 170, '#b9c4b0')).join('') + vak(0, 318, b, 62, '#8f9d92');
    if (waar === 'puzzel') a = T.reeks(16, i => vak(gx + (i % 4) * g, 120 + (i >> 2) * g, g - 2, g - 2, WIT, 3) + (i % 3 ? tekst(gx + g / 2 - 1 + (i % 4) * g, 119 + g * 0.66 + (i >> 2) * g, 1 + (i * 7) % 9, { anker: 'middle', maat: Math.min(17, g * 0.6) }) : '')).join('');
    if (waar === 'finish') a = vak(0, 262, b, 118, '#d98a5b') + T.reeks(6, i => lijn(0, 276 + i * 19, b, 276 + i * 19, '#f7e3cf', 2)).join('') + T.reeks(26, i => vak((i * 97) % b, (i * 53) % 230, 9, 14, ['#c9342b', '#2f6fde', '#f0b02a', '#23894f'][i % 4], 2, `transform="rotate(${i * 31} ${(i * 97) % b} ${(i * 53) % 230})"`)).join('');
    const oog = x => `<ellipse cx="${x}" cy="${cy - 18}" rx="17" ry="${(11 * o).toFixed(1)}" fill="#fff" stroke="${INKT}" stroke-width="2"/>` + `<clipPath id="o${x | 0}"><ellipse cx="${x}" cy="${cy - 18}" rx="16" ry="${(10.4 * o).toFixed(1)}"/></clipPath><g clip-path="url(#o${x | 0})">${rond(x, cy - 18, 8, '#4a2c1a')}${rond(x + 2, cy - 21, 2.4, WIT)}</g>`;
    const brauw = k => { const bx = cx + k * 36, bin = cy - 46 - w * (w > 0 ? 12 : 15), buit = cy - 46 - w * (w > 0 ? 9 : -5); return `<path d="M${bx - k * 22} ${bin}Q${bx} ${Math.min(bin, buit) - 7} ${bx + k * 24} ${buit}" fill="none" stroke="#2a1a12" stroke-width="8" stroke-linecap="round"/>`; };
    let s = a + `<path d="M${cx - 120} 380c4-40 50-46 86-60v-50h68v50c36 14 82 20 86 60z" fill="${SCH}"/>` + `<path d="M${cx - 92} 190c-12-96 28-140 92-140s104 44 92 140l-6 40H${cx - 86}z" fill="#2a1a12"/>` +
      `<path d="M${cx - 76} ${cy - 40}c0-56 32-78 76-78s76 22 76 78c0 74-34 128-76 128s-76-54-76-128z" fill="${HUID}"/>` + `<path d="M${cx - 78} ${cy - 44}c10-60 60-70 88-52 30-10 58 8 68 52-10-86-46-110-78-110s-70 24-78 110z" fill="#2a1a12"/>`;
    s += oog(cx - 36) + oog(cx + 36) + brauw(-1) + brauw(1);
    if (w < -0.3) s += lijn(cx - 5, cy - 44, cx - 4, cy - 30, SCH, 3) + lijn(cx + 5, cy - 44, cx + 4, cy - 30, SCH, 3);
    s += `<path d="M${cx + 2} ${cy - 8}c2 14 10 22 8 28-2 5-16 5-20 1" fill="none" stroke="${SCH}" stroke-width="4" stroke-linecap="round"/>`;
    s += `<path d="M${cx - 27} ${cy + 48 - m * 7}Q${cx} ${cy + 48 + m * 17} ${cx + 27} ${cy + 48 - m * 7}" fill="none" stroke="#7c2f2a" stroke-width="7" stroke-linecap="round"/>`;
    if (SITUATIE[waar][0]) { const t = SITUATIE[waar][0], bw = Helder.wijd(t, 600) * 15 + 24; s += vak(12, 10, bw, 32, WIT, 16) + tekst(24, 31, t, { vet: true }); }
    return { h, s, vel: '#e3ead9' };
  });
  T.keuze('waar', v => { waar = v; sw.zet(8); sm.zet(38); so.zet(28); plaat(); $('gezicht-tekst').textContent = SITUATIE[v][1]; });
})();
