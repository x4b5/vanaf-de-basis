/* Trek zelf de grens: welke eisen stel je aan jazz, en wat valt er dan af? De indeling is een keuze van deze pagina en staat zo in de tekst. */
(function () {
  'use strict';
  // naam, swingt, improvisatie, blues, wordt gewoonlijk jazz genoemd
  const M = [['Louis Armstrongs Hot Five, 1925', 1, 1, 1, 1], ['‘So What’ van Miles Davis, 1959', 1, 1, 1, 1], ['Een volledig uitgeschreven bigbandstuk', 1, 0, 1, 1], ['‘Rhapsody in Blue’, 1924', 0, 0, 1, 0], ['Ragtime van Scott Joplin, 1899', 0, 0, 0, 0], ['Bossa nova van Getz en Gilberto, 1964', 0, 1, 0, 1], ['‘The Köln Concert’, 1975', 0, 1, 0, 1], ['‘Machine Gun’ van Brötzmann, 1968', 0, 1, 0, 1], ['‘Black Radio’ van Robert Glasper, 2012', 0, 1, 1, 1], ['Smooth jazz op de radio, 1987', 0, 1, 1, 0], ['Een Indiase raga', 0, 1, 0, 0]];
  const $ = id => document.getElementById(id), eis = ['eis-swing', 'eis-improv', 'eis-blues'].map($);
  function laat() {
    const e = eis.map(x => x.checked), in_ = m => e.every((v, i) => !v || m[i + 1]), n = M.filter(in_), mist = M.filter(m => !in_(m) && m[4]), teveel = n.filter(m => !m[4]);
    $('grens-lijst').innerHTML = M.map(m => `<li class="${in_(m) ? 'in' : 'uit'}"><b>${in_(m) ? 'Binnen' : 'Buiten'}</b><span>${m[0]}</span></li>`).join('');
    $('grens-tekst').textContent = !e.some(Boolean) ? 'Zonder eisen valt alles binnen, ook een raga.' : `Je sluit ${mist.length ? mist.length + (mist.length === 1 ? ' stuk' : ' stukken') + (mist.length === 1 ? ' uit dat' : ' uit die') + ' de meeste platenwinkels wel bij de jazz zetten' : 'niets uit wat gewoonlijk jazz heet'}${teveel.length ? `, en je laat ${teveel.length} ${teveel.length === 1 ? 'stuk binnen dat gewoonlijk geen jazz heet' : 'stukken binnen die gewoonlijk geen jazz heten'}` : ''}.`;
  }
  eis.forEach(x => x.addEventListener('change', laat)); laat();
})();
