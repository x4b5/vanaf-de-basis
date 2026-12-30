/* De droomuitlegger: wat je ook kiest, de uitleg is dezelfde. Dat wordt na het cijfer meteen verteld. */
(function () {
  'use strict';
  const { $, keuze } = window.Teken, B = window.Bewaar;
  const W = ['Water', 'Een huis', 'Een oude bekende', 'Een dier', 'Iets kwijt zijn'];
  const T = 'staat voor iets in je leven dat nog niet is afgerond. Je bent naar buiten toe rustiger dan je je vanbinnen voelt. Je twijfelt soms of je de goede keuze hebt gemaakt, maar je kunt meer aan dan je denkt. Iemand in je omgeving begrijpt nog niet helemaal wat jij nodig hebt.';
  let k = -1; const cijfer = $('uitleg-cijfer');
  keuze($('uitleg-keus'), W, i => { k = i; $('uitleg-uit').innerHTML = `<b>${W[i]}</b> ${T}`; $('uitleg-na').textContent = 'Hoe goed past dit bij jou? Geef een cijfer van 0 tot 5.'; cijfer.hidden = false; [...cijfer.children].forEach(b => b.setAttribute('aria-pressed', 'false')); });
  keuze(cijfer, ['0', '1', '2', '3', '4', '5'], c => { $('uitleg-na').textContent = `Je gaf een ${c}. Kies nu een ander beeld en lees de uitleg nog eens: er staat precies hetzelfde. Ik heb hem zelf verzonnen en hij past op bijna iedereen.`; B.zet('uitleg', c); }); cijfer.hidden = true;
})();
