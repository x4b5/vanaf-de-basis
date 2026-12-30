/* Per moment: waar het vandaan komt (de sleutel is het id uit tijdperken.js), en een zoekopdracht om het te horen.
   Een zoekopdracht verloopt niet, een losse video wel. */
(function () {
  'use strict';
  const W = (a, n) => ['https://en.wikipedia.org/wiki/' + a, n || 'Wikipedia'];
  const BRONNEN = {
    congo: [W('Congo_Square')], bolden: [W('Buddy_Bolden')], creoleband: [W('Freddie_Keppard')], woord: [W('Jazz_(word)')], oliver: [W('King_Oliver')], parker: [W('Bebop')],
    kindofblue: [W('Kind_of_Blue')], ambassadeurs: [W('Jazz_ambassadors')], kaart: [W('New_York_City_Cabaret_Card')], ramblers: [W('Dutch_jazz', 'Wikipedia over jazz in Nederland')], icp: [W('Dutch_jazz', 'Wikipedia over jazz in Nederland')],
    bimhuis: [['https://www.bimhuis.nl/en/about-us/history/', 'het Bimhuis over zijn eigen geschiedenis']], northsea: [W('North_Sea_Jazz_Festival')], eeuw: [W('2026_in_jazz'), ['https://stereogum.com/2533137/the-10-best-jazz-albums-of-2026/lists/year-in-review/2026-in-review', 'Stereogum over 2026']]
  };
  const ZOEK = { hotfive: 'Louis Armstrong Potato Head Blues 1927', strayhorn: 'Duke Ellington Ko-Ko 1940', monk: 'Thelonious Monk Misterioso 1948', mingus: 'Charles Mingus Better Git It in Your Soul', bimhuis: 'Live at the Bimhuis jazz concert', reys: 'Rita Reys The Cool Voice 1956', epistles: 'Jazz Epistles Verse 1', eeuw: 'Jason Moran plays Duke Ellington' };
  window.hoorBij = s => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(ZOEK[s.id] || s.hoor.replace(/[‘’,]/g, ' ').replace(/ (met|en|bij) /g, ' ').replace(/\s+/g, ' ').trim());
  window.leesBij = s => BRONNEN[s.id] ? 'Lees verder: ' + BRONNEN[s.id].map(([u, n]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(', ') : '';
})();
