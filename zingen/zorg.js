/* Hoe vaak stemplooien op een dag op elkaar slaan, en een knobbeltje in het spiegeltje. */
(function () {
  'use strict';
  const T = window.Teken, { $, C } = T; const WIE = [['Lage stem', 120], ['Hoge stem', 200]]; let wie = 1;
  function teken() { const u = +$('uren').value, n = u * 3600 * 0.23 * WIE[wie][1], el = $('p-klap'), b = T.svg(el, 74), max = 10 * 3600 * 0.23 * 200; el.innerHTML = T.balk(0, 22, b, 34, '#f6dfe5', 8) + T.balk(0, 22, n / max * b, 34, C.echt, 8) + T.lijn(`M${T.f(1e6 / max * b)} 14V64`, C.ink, 2) + T.zeg('een miljoen', 1e6 / max * b - 8, 12, { anker: 'end', maat: 14.5 }); $('o-uren').textContent = `${T.getal(u, u % 1 ? 1 : 0)} uur`; $('klap-tekst').textContent = `Ongeveer ${T.getal(Math.round(n / 1e4) * 1e4)} klappen op een dag.${wie === 1 && u >= 5.5 && u <= 7 ? ' Dit is een gewone schooldag voor een docent met een hoge stem.' : ''}`; }
  $('uren').addEventListener('input', teken); T.keuze($('klap-wie'), WIE.map(w => w[0]), i => { wie = i; teken(); }, 1); T.opnieuw(teken);
  const Z = [['Gezond', { wit: true, golf: 0.1 }, 'Zo zien ze er echt uit: parelwit, met gladde randen die overal sluiten.'], ['Knobbeltjes', { wit: true, knobbel: 1 }, 'Twee eeltplekjes tegenover elkaar, op de plek waar de plooien het hardst op elkaar slaan. Ernaast blijft een kier. Er lekt lucht en de stem wordt hees.']];
  const kies = i => { $('p-knobbel').innerHTML = window.Keel.vanboven(Z[i][1]); $('knobbel-tekst').textContent = Z[i][2]; }; T.keuze($('knobbel-keuze'), Z.map(z => z[0]), kies, 0); kies(0);
})();
