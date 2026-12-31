/* De zandrekenaar van Archimedes. De grenzen per bol komen uit de vertaling van Heath: elke stap maakt de bol honderd keer zo breed en dus een miljoen keer zo groot.
   Een stadion is hier 185 meter; hoe lang het zijne was, is niet zeker. De vergelijkingen met nu zijn van ons. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), svg = $('zand-svg'), s = $('zand-stap'); if (!svg) return;
  const R = [[4, 'een maanzaadje', 'Archimedes begint klein. In een maanzaadje passen volgens hem hooguit tienduizend korrels zand.'], [9, 'een vingerbreedte', 'Een bol zo breed als een vinger. Hij rondt steeds naar boven af, want hij wil aan de veilige kant blijven.'], [15, 'honderd vingers, bijna twee meter', 'Een bol waar je in kunt staan. Honderd keer zo breed is een miljoen keer zoveel zand.'], [21, 'een stadion', 'Een bol van bijna tweehonderd meter breed. Voor zulke aantallen had het Grieks geen woorden meer, dus die verzint hij erbij.'], [27, 'honderd stadions, 18,5 kilometer', 'Zo breed als een flinke stad.'], [33, 'tienduizend stadions, 1.850 kilometer', 'Ongeveer zo breed als de afstand van Maastricht tot Malta.'], [39, 'een miljoen stadions', 'Veertien keer zo breed als de aarde.'], [45, 'honderd miljoen stadions', 'Dertien keer zo breed als de zon.'], [51, 'tien miljard stadions', 'Tot hier reikte het heelal volgens de meeste geleerden van zijn tijd.'], [63, 'de bol van de vaste sterren', 'Dit was het grootste heelal dat iemand toen had bedacht. Een 1 met 63 nullen, en het zit vol zand.']];
  let erbij = 0;
  function teken() {
    const i = +s.value, [e, naam, uit] = R[i]; $('o-zand-stap').textContent = naam;
    const { knip, schijf, strook, korrel } = window.T; let h = '<rect width="400" height="292" fill="#fff6de"/>' + knip('M0 196Q70 168 150 190T290 186T400 178V292H0Z', '#ffe9b8') + knip('M0 214Q90 194 190 210T400 202V292H0Z', '#ffdc93') + knip('M0 262Q110 244 220 260T400 250V292H0Z', '#ffcf72');
    // het getal, voluit
    h += '<text x="16" y="30" style="font-size:15px;font-weight:600">Zoveel korrels, hooguit</text>';
    for (let k = 0; k <= e; k++) { const rij = Math.floor(k / 16), x = 22 + (k % 16) * 22.5 + Math.floor((k % 16) / 4) * 5, laatst = k === e && erbij; h += `<text x="${x}" y="${62 + rij * 30}" text-anchor="middle" style="font-size:23px;font-weight:600;fill:${laatst ? '#a3123f' : k ? '#3b0d24' : '#a3123f'}">${k ? (laatst ? 1 : 0) : 1}</text>`; }
    // de liniaal: links nul, rechts oneindig
    h += '' + strook(16, 226, 368, 226, 8, '#2a9490') + knip('M364 214l22 12-22 12z', '#2a9490') + schijf(16, 226, 12, '#fff') + schijf(16, 226, 8, '#f8b62d', 0.4) + '<text x="16" y="256" style="font-size:15px;font-weight:600">jij bent hier</text><text x="384" y="256" text-anchor="end" style="font-size:15px;font-weight:600">oneindig</text><text x="200" y="282" text-anchor="middle" style="font-size:14px">afgelegd: 0 procent</text>';
    svg.innerHTML = h + korrel(400, 292);
    $('zand-tekst').textContent = erbij ? (i === 9 ? 'Ook als het hele heelal vol zand zit, kun je er in gedachten nog een korrel bij tellen. Dan krijg je een groter getal. Bij oneindig is dat anders: oneindig veel korrels en nog één erbij is evenveel.' : 'Eén korrel erbij. Dat kan na elk getal, hoe groot ook. De gele stip blijft op nul staan, want oneindig is daarmee niet dichterbij gekomen.') : uit;
  }
  s.addEventListener('input', () => { erbij = 0; teken(); }); $('zand-erbij').addEventListener('click', () => { erbij = 1; teken(); }); teken();
})();
