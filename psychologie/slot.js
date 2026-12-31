/* Het dossier: alles wat de lezer onderweg heeft gemeten, met wat het wel en niet zegt. */
(function () {
  'use strict';
  const { $, nl, dossier } = T;
  const RIJ = [
    ['stroop', 'Lezen tegenhouden', v => v < 0 ? `${nl(-v)} ms sneller` : `${nl(v)} ms extra`, 'Dat je lezen niet kunt uitzetten, zie je vaak al bij één persoon. Of jij er beter in bent dan je buurman, zegt één ronde niet.', '#begin'],
    ['donders', 'Herkennen en kiezen', v => `${nl(v.h)} en ${nl(v.k)} ms`, 'Dat een extra denkstap tijd kost, zie je meestal wel. De precieze tijden hangen ook aan je scherm en je vinger.', '#duur'],
    ['kamer', 'Een verandering vinden', v => `${nl(v.t, 1)} seconden, je langste zoektijd`, 'Bijna iedereen heeft tijd nodig. Snel vinden zegt weinig over hoe goed je oplet in het verkeer.', '#verslag'],
    ['anker', 'Schatten na een anker', v => `${nl(v.g)}, na het getal ${nl(v.anker)}`, 'Bij jou alleen is niets te zien. Pas aan de gemiddelden van twee gelote groepen zie je dat het getal schattingen meetrekt.', '#loten'],
    ['forer', 'Een verslag voor iedereen', v => `${v} van de 5`, 'Herkenning bewijst niet dat een test klopt.', '#karakter'],
    ['milgram', 'Hoever gaat een ander?', v => `${v} van de 40, het waren er 26`, 'Wie veel te laag gokt, onderschat hoeveel een situatie met mensen doet.', '#bevel'],
    ['vondsten', 'Welke vondst houdt stand?', v => `${v.goed} van de ${v.van} goed`, 'Je gevoel voor wat te mooi klinkt, is bruikbaar, maar niet genoeg.', '#herhalen']
  ];
  const teken = () => {
    $('dossier').innerHTML = RIJ.map(([k, naam, f, zegt, waar]) => `<tr${k in dossier ? ' class="vol"' : ''}><th scope="row">${naam}</th><td>${k in dossier ? f(dossier[k]) : `<a href="${waar}">nog niet gedaan</a>`}</td><td>${zegt}</td></tr>`).join('');
    const n = RIJ.filter(r => r[0] in dossier).length; $('dossier-tekst').textContent = n ? `${n} van de 7 proeven gedaan.` : 'Nog geen proeven gedaan. Elke regel hieronder brengt je naar de proef.';
  };
  addEventListener('dossier', teken); teken();
})();
