/* Het muntje: de lezer kiest, en uit de keuzes volgt hoe zwaar verlies telt. Daaronder de waardefunctie met een schuif. */
(function () {
  'use strict';
  const { $, INK, JIJ, REKEN, ANDER, WINST, VERLIES, BLEEK, WIT, svg, zeg, lijn, vlak, stip, balk, kaart, opnieuw, getal, euro, schuif } = window.Teken;
  let antw = [];
  const doek = $('p-munt');
  const teken = opnieuw(() => {
    const klaar = antw.length >= M.MUNTVRAGEN, s = M.munt(antw), b = svg(doek, 210);
    if (!klaar) {
      const r = Math.min(74, b * .16), y = 96, x1 = b * .27, x2 = b * .73, v = Math.round(s.vraag);
      const munt = (x, k, t, o) => stip(x, y + 5, r, INK) + stip(x, y, r, k, INK, 3) + stip(x, y, r - 9, 'none', WIT, 2.5) + zeg(t, x, y + r * .13, { anker: 'middle', vet: true, maat: r * .37, kleur: WIT }) + zeg(o, x, 202, { anker: 'middle', maat: 16 });
      doek.innerHTML = munt(x1, WINST, '+' + euro(100), 'kop: je wint') + munt(x2, VERLIES, '−' + euro(v), 'munt: je verliest') + zeg('of', b / 2, y + 6, { anker: 'middle', maat: 18 });
      return;
    }
    // uitslag: hoe ver ging jij, en waar houdt de rekenaar op?
    const x = q => 14 + (b - 28) * q / 200, y = 112, stop = s.vraag;
    doek.innerHTML = balk(x(0), y, x(200) - x(0), 20, BLEEK, 4) + balk(x(0), y, x(stop) - x(0), 20, JIJ, 4, `stroke="${INK}" stroke-width="1.5"`) + [0, 50, 100, 150, 200].map(q => lijn(`M${x(q)} ${y + 24}v6`) + zeg(euro(q), x(q), y + 48, { anker: q === 0 ? 'start' : q === 200 ? 'end' : 'middle' })).join('')
      + kaart('jij: tot ' + euro(Math.round(stop)), x(stop), y - 4, JIJ, { max: b, maat: 16 }) + zeg('Zo veel wilde je riskeren voor € 100 winst', 0, 20, { maat: b < 420 ? 14 : 16, vet: true }) + zeg('Blauw: wie alleen rekent, gaat tot € 100', 0, 181, { maat: 15, kleur: '#1f5fa8' }) + `<g class="anderen">${zeg('Groot overzicht uit 2024: zo’n € 50', 0, 202, { maat: 15, kleur: '#7a3590' })}${lijn(`M${x(50)} ${y - 6}V${y + 26}`, ANDER, 4)}</g>` + lijn(`M${x(100)} ${y - 6}V${y + 26}`, REKEN, 4);
  });
  function bij() {
    const klaar = antw.length >= M.MUNTVRAGEN, s = M.munt(antw); teken(); $('munt-knoppen').hidden = klaar; $('munt-opnieuw').hidden = !antw.length;
    if (!klaar) { $('munt-tekst').textContent = `Vraag ${antw.length + 1} van ${M.MUNTVRAGEN}. De munt wordt één keer opgegooid. Doe je mee met deze bedragen?`; return; }
    const l = s.lambda, t = getal(l, 1);
    $('munt-tekst').textContent = l > 1.15 ? (l > 12 ? 'Je nam bijna geen enkel risico. Het verlies telde voor jou veel zwaarder dan de winst.' : `Een verlies telt in jouw keuzes ongeveer ${t} keer zo zwaar als een even grote winst.`) : l > .87 ? 'Winst en verlies tellen in jouw keuzes ongeveer even zwaar. Zo kiest ook iemand die alleen naar het gemiddelde kijkt.' : 'Je ging verder dan € 100. In jouw keuzes telde de winst zwaarder dan het verlies.';
    window.Bewaar.zet('munt', { stop: Math.round(s.vraag), l }); if (l >= 1 && l <= 4) { sl.v = Math.round(l * 10); kromme(); }
  }
  $('munt-ja').addEventListener('click', () => { antw.push(true); bij(); }); $('munt-nee').addEventListener('click', () => { antw.push(false); bij(); });
  $('munt-opnieuw').addEventListener('click', () => { antw = []; bij(); });

  // de waardefunctie
  const el = $('p-kromme'), sl = schuif('zwaarte', v => getal(v / 10, 1) + ' keer', () => kromme());
  const kromme = opnieuw(() => {
    const L = sl.v / 10, a = .88, b = svg(el, 330), mx = b / 2, my = 130, sx = (b / 2 - 16) / 100, top = M.waarde(100, 1, a), sy = 92 / top;
    const y = x => my - M.waarde(x, L, a) * sy, onder = 316; let win = '', ver = '';
    for (let x = 0; x <= 100; x += 2) { win += `${x ? 'L' : 'M'}${mx + x * sx} ${y(x)}`; if (y(-x) <= onder) ver += `${x ? 'L' : 'M'}${mx - x * sx} ${y(-x)}`; }
    const q = 30;
    el.innerHTML = lijn(`M8 ${my}H${b - 8}M${mx} 16V${onder}`, '#b9b19c', 1.5) + zeg('verlies', 8, my - 9) + zeg('winst', b - 8, my + 22, { anker: 'end' }) + zeg('voelt goed', mx + 10, 26) + zeg('voelt slecht', mx + 10, onder)
      + balk(mx + q * sx - 5, y(q), 10, my - y(q), WINST) + balk(mx - q * sx - 5, my, 10, y(-q) - my, VERLIES) + lijn(win, WINST, 5) + lijn(ver, VERLIES, 5)
      + kaart('+' + euro(q), mx + q * sx, y(q) - 6, WINST, { max: b }) + kaart('−' + euro(q), mx - q * sx, y(-q) + 6, VERLIES, { max: b, op: true });
    $('kromme-tekst').textContent = L <= 1.05 ? 'Bij 1 keer is de lijn links even steil als rechts. Dertig euro verliezen voelt dan even erg als dertig euro winnen goed voelt.' : `Dertig euro verliezen weegt nu ongeveer even zwaar als ${getal(M.waarde(1, 1, 1) * 30 * Math.pow(L, 1 / a))} euro winnen. Dat is meer dan je op grond van de schuif zou verwachten, omdat elke volgende euro winst wat minder extra gevoel geeft.`;
  });
  bij();

  // het gewicht van kansen (verdieping)
  const ge = $('p-gewicht'), sg = schuif('gamma', v => getal(v / 100, 2), () => gewicht());
  const gewicht = opnieuw(() => {
    const b = svg(ge, 300), g = sg.v / 100, x = p => 44 + (b - 60) * p, y = p => 262 - 240 * p; let d = '';
    for (let i = 0; i <= 100; i++) d += `${i ? 'L' : 'M'}${x(i / 100)} ${y(M.gewicht(i / 100, g))}`;
    ge.innerHTML = lijn(`M${x(0)} ${y(0)}H${x(1)}M${x(0)} ${y(0)}V${y(1)}`, '#b9b19c', 1.5) + lijn(`M${x(0)} ${y(0)}L${x(1)} ${y(1)}`, REKEN, 2.5, 'stroke-dasharray="6 6"') + lijn(d, ANDER, 4.5) + [0, .5, 1].map(p => zeg(getal(p * 100) + '%', x(p), 284, { anker: p ? p === 1 ? 'end' : 'middle' : 'start' }) + zeg(getal(p * 100) + '%', 38, y(p) + 5, { anker: 'end', maat: 14 })).join('') + zeg('echte kans', (x(0) + x(1)) / 2 + 60, 298, { maat: 14 });
    $('gewicht-tekst').textContent = `Een kans van 1 procent weegt als ${getal(M.gewicht(.01, g) * 100, 1)} procent. Een kans van 99 procent weegt als ${getal(M.gewicht(.99, g) * 100, 1)} procent.`;
  });
})();
