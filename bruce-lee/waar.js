/* Citaten met hun herkomst, en beweringen om zelf te beoordelen. */
(function () {
  'use strict';
  const { $, rij } = T;
  const C = {
    water: ['‘Wees water’', '‘Maak je geest leeg. Wees vormloos, zonder vorm, als water. Doe je water in een kop, dan wordt het de kop.’', 'Uit een tv-serie, en toch van hem', 'Hij zegt het in 1971 als leraar Li Tsung in de serie <i>Longstreet</i>, en herhaalt het op 9 december van dat jaar in een gesprek met de Canadese journalist Pierre Berton. Het scenario was van Stirling Silliphant, die bij hem les had. Het idee staat ook in een eigen opstel van Lee, en is veel ouder: de <i>Daodejing</i>, een Chinese tekst van ruim tweeduizend jaar oud, noemt water het zachtste dat het hardste overwint.'],
    vinger: ['De vinger en de maan', '‘Denk niet, voel. Het is als een vinger die naar de maan wijst.’', 'Uit een film, met een veel ouder beeld', 'Hij zegt het tegen een leerling in <i>Enter the Dragon</i> uit 1973. De vergelijking komt uit het boeddhisme en is daar eeuwen oud. Lee gebruikte haar ook in een artikel uit 1971: kijk niet naar mijn woorden, kijk naar waar ze heen wijzen.'],
    weg: ['Geen weg als weg', '‘Geen weg als weg gebruiken, geen beperking als beperking hebben.’', 'Van hem, goed te volgen', 'Deze regel staat in Chinese tekens rond zijn embleem van Jeet Kune Do. De vorm is typisch voor de Chinese denkers die hij las: iets zeggen door het tegelijk te ontkennen.'],
    familie: ['Eén familie', '‘Onder de hemel is er maar één familie.’', 'Van hem, op band', 'Pierre Berton vraagt of hij zichzelf Chinees of Amerikaans vindt. Als mens, zegt Lee. Hij voegt eraan toe dat hij niet als Confucius wil klinken. Dit gesprek was jaren zoek en werd pas in 1994 weer uitgezonden.'],
    minder: ['Elke dag minder', '‘Het is geen dagelijkse toename, maar een dagelijkse afname. Hak weg wat niet nodig is.’', 'Van hem, naar een oud voorbeeld', 'Zo vatte hij zijn manier van trainen samen. Het lijkt sterk op hoofdstuk 48 van de <i>Daodejing</i>: wie leert, krijgt er elke dag iets bij, en wie de weg volgt, laat elke dag iets los.'],
    trap: ['Tienduizend trappen', '‘Ik ben niet bang voor wie tienduizend trappen één keer heeft geoefend, wel voor wie één trap tienduizend keer heeft geoefend.’', 'Waarschijnlijk, maar zonder vindplaats', 'Zijn beroemdste zin op internet. De Bruce Lee Foundation zei in 2022 tegen de feitencontroleurs van Snopes dat de zin echt is en uit het familiearchief komt. Waar en wanneer hij het schreef, werd er niet bij verteld. Wij hebben de bron ook niet gevonden.']
  };
  const cit = k => { const c = C[k]; $('citaat').innerHTML = `<blockquote>${c[1]}</blockquote><p class="oordeel">${c[2]}</p><p>${c[3]}</p>`; };
  rij('citaat-kies', Object.entries(C).map(([k, c]) => [k, c[0]]), cit, 'water'); cit('water');

  const W = ['Klopt', 'Onzeker', 'Klopt niet'];
  const B = [
    ['Bruce Lee was danskampioen.', 0, 'In 1958 won hij het kampioenschap chachacha van Hongkong. Wie zijn voetenwerk ziet, is niet verbaasd.'],
    ['Zijn vuist was in vijf honderdste van een seconde een meter verder.', 1, 'Zijn vriend Jesse Glover beschrijft zo’n meting met een elektrische klok, over drie voet, ruim 90 centimeter. Reken na: dat is gemiddeld 18 meter per seconde. Bij ervaren boksers is een topsnelheid van ongeveer 7 gemeten, bij andere vechters 8 tot 10. Hij was opvallend snel, maar bij dit getal gaat er waarschijnlijk iets mis met de klok of met het moment waarop die begon.'],
    ['Zijn films zijn versneld, anders kan het niet.', 2, 'Voor zijn stoten en trappen is daar geen aanwijzing voor. Vaak gebeurde het omgekeerde: ze werden vertraagd. Dat een camera hem ‘niet kon bijhouden’, klopt ook niet helemaal. Bij de films hierboven zie je waarom een snelle stoot op het doek bijna verdwijnt.'],
    ['Hij vocht met Wong Jack Man om niet-Chinezen les te mogen geven.', 2, 'Zo staat het in veel boeken en in een speelfilm. Scholen in San Francisco hadden toen al leerlingen die niet Chinees waren. Biografen wijzen op iets gewoners: Lee had de oude meesters op een podium in Chinatown beledigd.'],
    ['Hij versloeg een karateka in elf seconden.', 1, 'Dat gevecht was in Seattle, in een sportzaal, tegen Yoichi Nakachi. Het getal komt van vrienden van Lee die erbij waren. Dat hij won, wordt breed verteld. Er is geen film en geen verslag van een ander.'],
    ['Hij was een ongeslagen kampioen.', 1, 'Er valt te weinig te tellen. Eén toernooi staat vast, het schoolboksen in 1958. Verder zijn er een paar gevechten achter gesloten deuren. Aan wedstrijden in karate deed hij niet mee: hij vond punten tellen iets anders dan vechten.'],
    ['De serie Kung Fu was van hem gestolen.', 1, 'Lee stelde in 1971 een serie voor over een Chinese vechter in het Wilde Westen. Warner Bros. maakte <i>Kung Fu</i>, met de witte acteur David Carradine. Het bedrijf zei dat dat idee al in 1969 bij twee andere schrijvers lag, en die staan ook als makers vermeld. Zijn weduwe zag dat anders. Vast staat dat hij de rol niet kreeg.'],
    ['Hij is vermoord.', 2, 'Daar is geen enkel bewijs voor. Bij de sectie zijn geen verwondingen gevonden en geen gif. Waaraan hij wel stierf, lees je onder <a href="#dood">Waaraan stierf Bruce Lee?</a>'],
    ['In Shanghai stond een bord ‘Verboden voor honden en Chinezen’.', 1, 'Zoals in <i>Fist of Fury</i>, met die woorden, waarschijnlijk niet. Historici vonden een lijst met regels bij het park. Eén regel hield het park voor buitenlanders, een andere verbood honden en fietsen. De uitsluiting was dus echt en duurde tot 1928. Het korte bord vat haar samen.'],
    ['Hij kon zich opdrukken op twee vingers.', 0, 'Hij deed het in 1964 voor publiek in Long Beach, en daar is film van.']
  ];
  let i = 0, goed = 0; const zet = () => {
    const b = B[i]; $('waar-vraag').textContent = b[0]; $('waar-stand').textContent = `Bewering ${i + 1} van ${B.length}`; $('waar-uit').innerHTML = ''; $('waar-door').hidden = true;
    $('waar-kies').innerHTML = W.map((w, k) => `<button type="button" data-k="${k}">${w}</button>`).join('');
  };
  $('waar-kies').addEventListener('click', e => {
    const k = e.target.closest('button'); if (!k || k.disabled) return; const b = B[i], g = +k.dataset.k; goed += g === b[1]; k.setAttribute('aria-pressed', 'true');
    $('waar-kies').querySelectorAll('button').forEach(q => { q.disabled = q !== k; }); $('waar-uit').innerHTML = `<p class="oordeel">${g === b[1] ? 'Dat zeggen wij ook' : 'Wij komen ergens anders uit'}: ${W[b[1]].toLowerCase()}.</p><p>${b[2]}</p>`;
    $('waar-door').hidden = false; $('waar-door').textContent = i < B.length - 1 ? 'Volgende bewering' : 'Bekijk het totaal'; k.dataset.k = 'x';
  });
  $('waar-door').addEventListener('click', () => {
    if (i < B.length - 1) { i++; zet(); $('waar-kies').querySelector('button').focus({ preventScroll: true }); return; }
    $('waar-vraag').textContent = `Je was het ${goed} van de ${B.length} keer met ons eens.`; $('waar-stand').textContent = 'Klaar'; $('waar-kies').innerHTML = ''; $('waar-uit').innerHTML = '<p>Let op hoe vaak het antwoord ‘onzeker’ is. De meeste verhalen komen van vrienden, familie en leerlingen. Verslagen van mensen die geen partij waren, zijn er weinig.</p>'; i = -1; goed = 0; $('waar-door').textContent = 'Begin opnieuw';
  });
  zet();
})();
