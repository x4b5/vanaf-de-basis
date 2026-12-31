/* Welke klok reikt hoe ver? Balken op een as waarop elke stap tien keer zo ver terug is. */
(function () {
  'use strict';
  const { INKT, $, tekst, vak, lijn, stip, doek, rond, veel, schuif, keuze, klem } = window.Boor;
  // naam, van, tot (jaren geleden), kleur, sinds wanneer in gebruik, hoe het werkt
  const K = [['Geschreven bronnen', 10, 5200, '#7d3cc4', 0], ['Jaarringen in hout', 10, 14000, '#3f9d4f', 1], ['Koolstof-14', 300, 55000, '#2f6fd0', 1], ['Laatst verhit of belicht', 100, 4e5, '#17a394', 1], ['Laagjes in poolijs', 10, 1.2e6, '#5bb3e6', 1], ['Uranium naar lood', 1e6, 4.57e9, '#8f5d3b', 1], ['Licht van ver weg', 1e6, 13.5e9, '#ff8a2b', 1]];
  const E = [[178, 'de Grondwet van Thorbecke', 'Daar is een gedrukte tekst van, met datum.'], [2000, 'het begin van onze jaartelling', 'Teksten en munten noemen jaren en keizers.'], [4600, 'de piramide van Cheops', 'Koningslijsten en koolstof-14 in de mortel controleren elkaar.'], [11500, 'de eerste akkers', 'Verkoolde graankorrels bevatten koolstof-14.'], [45000, 'de eerste moderne mensen in Europa', 'Dit ligt vlak voor de grens van koolstof-14. Ouder bot bevat er bijna niets meer van.'], [3e5, 'de oudste schedels die op de onze lijken, in Marokko', 'Vuursteen onthoudt wanneer hij voor het laatst in een vuur lag.'], [3.3e6, 'de oudste stenen werktuigen, in Kenia', 'Eromheen ligt vulkanische as. Die is gedateerd met een klok die hier niet bij staat: het gas argon, dat in de as langzaam uit kalium ontstaat.'], [6.6e7, 'het einde van de grote dinosauriërs', 'Kristallen in vulkanische as bevatten uranium dat langzaam lood wordt.'], [5.4e8, 'de eerste dieren met schelpen en ogen', 'Ook hier liggen aslagen met uranium tussen de fossielen.'], [4.57e9, 'het ontstaan van het zonnestelsel', 'Meteorieten bewaren de verhouding tussen uranium en lood van toen.'], [1.35e10, 'de vroegste sterrenstelsels die we zien', 'Hun licht is al die tijd onderweg geweest. Je ziet ze zoals ze toen waren.']];
  let toen = false; const LO = 1, HI = Math.log10(13.5e9);
  const jaren = j => j >= 1e9 ? `${rond(j / 1e9, 3)} miljard` : j >= 1e6 ? `${rond(j / 1e6, 3)} miljoen` : rond(j, 3);
  function teken() {
    const svg = $('p-klok'), h = 46, t = 14, b = doek(svg, t + K.length * h + 40), X = j => 10 + (Math.log10(j) - LO) / (HI - LO) * (b - 20), v = 10 ** (LO + $('klok').value / 1000 * (HI - LO)), o = t + K.length * h; let s = '';
    [[100, '100'], [1e4, '10.000'], [1e6, '1 miljoen'], [1e8, b < 480 ? '' : '100 mln'], [1e10, '10 mld']].forEach(([j, n]) => { s += lijn([[X(j), t], [X(j), o]], '#d9cdd6', 1.5) + tekst(X(j), o + 20, n, { aan: j === 1e10 ? 'end' : 'middle', maat: 15 }); });
    let raak = 0; K.forEach(([n, a, z, kl, nieuw], i) => { const y = t + i * h, uit = toen && nieuw, op = !uit && v >= a && v <= z * 1.001; if (op) raak++; s += tekst(12, y + 14, n, { vet: op ? 700 : 400, kleur: uit ? '#a797a3' : '' }) + vak(X(a), y + 20, X(z) - X(a), 16, uit ? '#e9e2e8' : kl, `rx="8" opacity="${op || uit ? 1 : .38}"`); });
    s += lijn([[X(v), t - 8], [X(v), o]], INKT, 3) + stip(X(v), t - 4, 7, INKT); svg.innerHTML = s;
    $('o-klok').textContent = `${v >= 1e10 ? jaren(v) : veel(v)} jaar geleden`;
    const e = E.reduce((a, q) => Math.abs(Math.log(q[0] / v)) < Math.abs(Math.log(a[0] / v)) ? q : a);
    $('klok-tekst').textContent = toen ? (raak ? 'Rond 1900 kwam je hier alleen met geschreven bronnen. Zulke bronnen gaan vooral over volken en mensen die het schrift kenden, en dat was lang maar een klein deel van de mensheid.' : 'Rond 1900 had je hier geen enkele klok. Je zag wel aan aardlagen wat ouder was dan wat, maar niet hoeveel jaar ouder.') : `Dichtstbijzijnde voorbeeld: ${e[1]}, ${jaren(e[0])} jaar geleden. ${e[2]}`;
    $('klok-aantal').textContent = raak === 1 ? '1 klok werkt hier' : `${raak} klokken werken hier`;
  }
  keuze('klok-tijd', [['nu', 'Klokken van nu'], ['toen', 'Klokken rond 1900']], 'nu', k => { toen = k === 'toen'; teken(); }); schuif('klok', teken);
})();
