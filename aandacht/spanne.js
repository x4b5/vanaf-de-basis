/* Waar komt de goudvis vandaan? En wat zeggen echte metingen? */
(function () {
  'use strict';
  const { $, GROEN, ROZE, zeg, balk, stift, svg, opnieuw, keuze } = window.Teken;
  const STAP = [
    ['Krantenkoppen, 2015', 'Mensen houden hun aandacht nog 8 seconden vast, een goudvis 9. De koppen verwijzen naar een rapport van Microsoft Canada.'],
    ['Het rapport', 'Dat gaat over reclame. Microsoft deed zelf onderzoek, maar het getal komt daar niet uit. Er staat een andere bron bij: Statistic Brain.'],
    ['Statistic Brain', 'Een website met losse statistieken. Die noemt op haar beurt een Amerikaanse medische bibliotheek en het persbureau AP.'],
    ['De bronnen daarvan', 'Een journalist van The Wall Street Journal belde ze na. Geen van beide kon het getal terugvinden. Statistic Brain gaf geen antwoord.'],
    ['En de vis?', 'Voor de 9 seconden is ook geen meting. Goudvissen worden juist al meer dan een eeuw gebruikt om leren en geheugen te onderzoeken, omdat ze dat goed kunnen.']
  ]; let i = 0;
  const toon = () => { $('spoor').innerHTML = STAP.slice(0, i + 1).map(([k, t], j) => `<li${j === i ? ' class="nu"' : ''}><b>${k}</b><span>${t}</span></li>`).join(''); $('spoor-verder').hidden = i === STAP.length - 1; };
  $('spoor-verder').addEventListener('click', () => { i++; toon(); }); toon();

  opnieuw(() => { const g = $('p-scherm'), b = svg(g, 200), w = b - 150; g.innerHTML = [['2003', 150], ['2012', 75], ['rond 2020', 47]].map(([j, s], k) => { const y = 14 + k * 60; return zeg(j, 0, y + 24) + balk(80, y, w, 34, '#e9e7f1') + stift(80, y, w * s / 150, 34) + zeg(`${s} s`, 80 + w + 12, y + 24, { vet: 1 }); }).join(''); });

  keuze($('raad'), ['slechter', 'even goed', 'beter'], k => { $('raad-uit').hidden = false; $('raad-kop').textContent = k === 2 ? 'Dat klopt.' : 'Nee, het ging eerder omhoog.'; window.Bewaar.zet('raad', k); });
})();
