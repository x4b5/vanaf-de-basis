/* Vader Jacob met een lage terts en sext, trager en dieper. In D, zoals bij Mahler. */
(function () {
  'use strict';
  const N = window.Noten, S = window.Schrift, K = window.Klank, { $ } = S, OCT = { '-2': 'twee octaven lager', '-1': 'een octaaf lager', 0: 'gewoon', 1: 'een octaaf hoger' };
  const ladder = () => { const l = [...N.LADDER.majeur]; if ($('terts').checked) l[2] = 3; if ($('sext').checked) l[5] = 8; return l; };
  const lied = () => N.zet(N.JACOB, { s: 29 }, ladder());
  function teken() {
    const t = $('terts').checked, x = $('sext').checked, bpm = +$('m-tempo').value, h = +$('m-hoog').value; S.schrijf($('p-mineur'), { noten: lied(), kruisen: t && x ? -1 : 2 }, { namen: 'noot' }); $('o-m-tempo').textContent = `${bpm} tellen per minuut`; $('o-m-hoog').textContent = OCT[h];
    $('mineur-tekst').textContent = t && x ? (bpm < 80 && h < 0 ? 'Mineur, traag en laag. Zo ongeveer begint Mahlers treurmars, in d klein.' : bpm > 125 ? 'Mineur, maar snel. Eerder een dans dan een begrafenis.' : 'Dit is d klein. Vooraan staat nu één mol, de bes, in plaats van twee kruisen. Zet het tempo onder de 80 en de hoogte een octaaf lager, dan kom je in de buurt van Mahlers treurmars.') : t ? 'Alleen de terts is lager. ‘Vader Jacob’ klinkt al mineur, maar bij ‘alle klokken’ hoor je nog de hoge sext uit majeur. Een ladder met een lage terts en een hoge sext heet dorisch.' : x ? 'Alleen de sext is lager. Je merkt het pas bij ‘alle klokken’. De rest is gewoon majeur.' : bpm < 80 ? 'Majeur, maar traag. Plechtig, niet echt droevig.' : 'Zo ken je het: D groot, met twee kruisen vooraan.';
  }
  ['terts', 'sext', 'm-tempo', 'm-hoog'].forEach(i => $(i).addEventListener('input', () => { teken(); })); S.opnieuw(teken);
  K.knop($('hoor-mineur'), () => ({ noten: K.rij(lied()).map(n => ({ ...n, m: n.m + 12 * $('m-hoog').value, v: +$('m-hoog').value < 0 ? 1.5 : 1 })), bpm: +$('m-tempo').value, bij: i => S.licht($('p-mineur'), i) }));
})();
