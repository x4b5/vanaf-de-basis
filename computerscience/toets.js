/* De toetsvragen: v = vraag, o = antwoorden, g = nummer van het goede antwoord, u = uitleg.
   Komt er een vraag bij, pas dan ook het lijstje `vragen` in ../voortgang.js aan. */
window.TOETS = {
  bits: [
    { v: 'Waarom gebruikt een computer maar twee standen?', o: ['Omdat rekenen met tien cijfers niet kan', 'Omdat je aan en uit bijna nooit verwart', 'Omdat er dan minder stroom in huis nodig is'], g: 1, u: 'Een beetje meer of minder stroom maakt niet uit. Aan blijft aan.' },
    { v: 'Je hebt 8 schakelaars en krijgt er één bij. Hoeveel meer patronen kun je maken?', o: ['Eén meer', 'Acht meer', 'Twee keer zoveel'], g: 2, u: 'Elk oud patroon kan nu met de nieuwe schakelaar aan of uit. Van 256 ga je naar 512.' },
    { v: 'In het geheugen staat het getal 65. Wat is dat?', o: ['De letter A', 'Een donkere grijstint', 'Dat hangt af van de afspraak'], g: 2, u: 'Aan het getal zelf zie je het niet. Het programma weet of het tekst of beeld leest.' }
  ],
  poorten: [
    { v: 'Welke regel past bij "Precies één"?', o: ['Aan als er één aan is, niet allebei', 'Aan als er minstens één aan is', 'Aan als ze allebei aan zijn'], g: 0, u: 'Dat is het verschil met "Of": die is ook aan als ze allebei aan zijn.' },
    { v: 'Hoe schrijf je één plus één met alleen nullen en enen?', o: ['11', '10', '01'], g: 1, u: 'Nul opschrijven, één onthouden. Die 1 staat in de kolom van de tweeën.' },
    { v: 'Wat doet de poort "En" in de optelmachine?', o: ['Hij onthoudt of er iets naar links moet', 'Hij schrijft het rechtercijfer op', 'Hij zet de lampen uit'], g: 0, u: 'Alleen als beide cijfers 1 zijn, loopt de kolom over.' }
  ],
  processor: [
    { v: 'Waarom kan een computer steeds een andere klus doen?', o: ['Er zit voor elke klus een eigen chip in', 'De opdrachten staan in het geheugen en kun je vervangen', 'Hij wordt telkens omgebouwd'], g: 1, u: 'De machine blijft gelijk. Alleen de rij opdrachten verandert.' },
    { v: 'Wat doet een processor de hele dag?', o: ['Opdracht ophalen, uitvoeren, volgende', 'Bedenken wat jij wilt', 'Alle opdrachten tegelijk uitvoeren'], g: 0, u: 'Steeds datzelfde rondje, miljarden keren per seconde.' },
    { v: 'Waarvoor dient een sprong terug?', o: ['Om fouten te wissen', 'Om stappen te herhalen', 'Om het geheugen leeg te maken'], g: 1, u: 'Met een sprong terug doet een kort lijstje heel lang werk.' }
  ],
  planner: [
    { v: 'Waarom lijkt alles tegelijk te gebeuren?', o: ['De beurten zijn zo kort dat je het wisselen niet merkt', 'Elk programma heeft een eigen processor', 'Programma’s wachten tot jij niet kijkt'], g: 0, u: 'Een paar duizendsten van een seconde per beurt, en dan de volgende.' },
    { v: 'Wat gaat er mis als beurten heel lang duren?', o: ['Er gaat veel tijd verloren aan wisselen', 'Programma’s moeten te lang wachten en gaan haperen', 'Niets, dat is juist sneller'], g: 1, u: 'Heel korte beurten kosten juist veel wisseltijd. Het gaat om het midden.' },
    { v: 'Wat deed de computer van Apollo 11 toen het te druk werd?', o: ['Hij viel uit', 'Hij gaf de landing op', 'Hij bouwde zijn planning opnieuw op en ging door'], g: 2, u: 'Er ging wat werk verloren, maar er bleef genoeg over om op koers te blijven.' }
  ],
  programma: [
    { v: 'Waarom gebruik je een herhaling?', o: ['Het programma wordt er altijd sneller van', 'Je schrijft één keer op wat vaak moet gebeuren', 'De computer vergeet anders wat hij deed'], g: 1, u: 'En wil je iets aanpassen, dan hoeft dat maar op één plek.' },
    { v: '"Als het regent, neem een paraplu." Welke bouwsteen is dit?', o: ['Na elkaar', 'Herhalen', 'Kiezen'], g: 2, u: 'Wat er gebeurt, hangt af van of iets waar is.' },
    { v: 'Wat doet een compiler?', o: ['Hij vertaalt leesbare code naar opdrachten voor de machine', 'Hij bedenkt programma’s', 'Hij controleert je spelling'], g: 0, u: 'Zo kun jij in woorden schrijven, terwijl de processor getallen krijgt.' }
  ],
  zoeken: [
    { v: 'De lijst wordt twee keer zo lang. Hoeveel extra stappen kost halveren?', o: ['Eén', 'Twee keer zoveel', 'Geen'], g: 0, u: 'Eén keer extra door de helft en je bent weer waar je was.' },
    { v: 'Wat moet er gelden voordat je kunt halveren?', o: ['De lijst is kort', 'De lijst staat op volgorde', 'Je kent het antwoord al'], g: 1, u: 'Zonder volgorde weet je niet welke helft weg mag.' },
    { v: 'Wat is een algoritme?', o: ['Een snelle computer', 'Een geheim van techbedrijven', 'Een vast stappenplan dat een antwoord oplevert'], g: 2, u: 'Een recept is er ook een, als het precies genoeg is opgeschreven.' }
  ],
  sorteren: [
    { v: 'Je hebt twee keer zoveel kaarten. Hoeveel meer werk is buren ruilen?', o: ['Ongeveer twee keer', 'Ongeveer vier keer', 'Evenveel'], g: 1, u: 'Twee keer zo lange rondes, en ook twee keer zoveel rondes.' },
    { v: 'Waarom gaat twee gesorteerde stapels samenvoegen zo snel?', o: ['Je hoeft alleen de bovenste kaarten te vergelijken', 'Je hoeft niets te vergelijken', 'De stapels zijn altijd klein'], g: 0, u: 'De kleinste van de twee bovenste is altijd de volgende.' },
    { v: 'Een sortering van een miljoen namen is te traag. Wat helpt het meest?', o: ['Een computer die twee keer zo snel is', 'Een beter plan', 'De namen korter maken'], g: 1, u: 'Een snellere computer scheelt een factor twee. Een beter plan scheelt hier een factor van tienduizenden.' }
  ],
  kluisjes: [
    { v: 'Hoe vind je iets terug in een hashtabel?', o: ['Je loopt alle kluisjes langs', 'Je rekent het kluisnummer uit de naam', 'Je begint in het midden'], g: 1, u: 'Dezelfde som als bij het opbergen wijst meteen het goede kluisje aan.' },
    { v: 'Twee namen komen in hetzelfde kluisje. Wat nu?', o: ['Niets aan de hand, je kijkt in dat kluisje wie je zoekt', 'De eerste naam wordt gewist', 'De tabel is kapot'], g: 0, u: 'Zolang het er maar een paar zijn, blijft het snel.' },
    { v: 'Wat krijg je met meer kluisjes?', o: ['Meer snelheid, en dat kost ruimte', 'Minder ruimte en meer snelheid', 'Alleen een langere som'], g: 0, u: 'Ruimte ruilen voor tijd. Dat kom je in de informatica overal tegen.' }
  ],
  route: [
    { v: 'Welke plek zet het algoritme steeds als volgende vast?', o: ['De plek die het dichtst bij de bestemming ligt', 'De plek die je het snelst kunt bereiken', 'Een willekeurige plek'], g: 1, u: 'Van dichtbij naar ver weg, gemeten vanaf het vertrekpunt.' },
    { v: 'Waarom weet je zeker dat de gevonden route de snelste is?', o: ['Een snellere had je al eerder gevonden', 'Alle routes zijn geprobeerd', 'Dat weet je niet zeker'], g: 0, u: 'De vlek groeit op volgorde van tijd. Wat sneller is, komt eerder aan de beurt.' },
    { v: 'Wat kun je nog meer als netwerk zien?', o: ['Alleen wegen', 'Wegen en spoorlijnen, verder niets', 'Alles met plekken en verbindingen, ook vriendschappen'], g: 2, u: 'Daarom werkt hetzelfde algoritme voor heel verschillende vragen.' }
  ],
  internet: [
    { v: 'Waarom krijgt elk pakketje een nummer?', o: ['Om de volgorde te herstellen en te zien wat er mist', 'Om te weten wie het betaalt', 'Om het sneller te maken'], g: 0, u: 'Pakketjes kunnen door elkaar aankomen of kwijtraken.' },
    { v: 'Een pakketje raakt kwijt. Wat gebeurt er bij TCP?', o: ['Het hele bericht gaat opnieuw', 'Alleen dat pakketje gaat opnieuw', 'De ontvanger raadt wat erin stond'], g: 1, u: 'De melding "ontvangen" blijft uit, dus de afzender stuurt het nog eens.' },
    { v: 'Wat was het eerste bericht op de voorloper van internet?', o: ['hello world', 'login', 'lo'], g: 2, u: 'Het had "login" moeten worden, maar het systeem liep vast na twee letters.' }
  ],
  database: [
    { v: 'Hoe wordt het laatste kaartje twee keer verkocht?', o: ['Beide kopers keken voordat een van de twee kocht', 'De computer kan niet tellen', 'Iemand klikte twee keer'], g: 0, u: 'Tussen kijken en kopen zat een gaatje.' },
    { v: 'Wat betekent "alles of niets" bij een transactie?', o: ['Alle klanten kopen tegelijk', 'Alle stappen gebeuren, of geen enkele', 'Alles wordt gewist bij een fout'], g: 1, u: 'Dus nooit wel betaald maar geen kaartje.' },
    { v: 'Waarom staat je adres maar op één plek?', o: ['Dan is het geheim', 'Dan past het beter op het scherm', 'Dan hoef je het maar één keer aan te passen'], g: 2, u: 'Alle bestellingen verwijzen naar diezelfde regel.' }
  ],
  grenzen: [
    { v: 'Waarom helpt een twee keer zo snelle computer nauwelijks bij alle rondjes proberen?', o: ['Eén adres erbij maakt het werk al vele malen groter', 'Computers kunnen geen kaarten lezen', 'Dat helpt juist enorm'], g: 0, u: 'Van 21 naar 22 adressen is al ruim twintig keer zoveel werk.' },
    { v: 'Kan er een programma bestaan dat van elk programma zegt of het ooit stopt?', o: ['Ja, met genoeg geheugen', 'Nee, dat is bewezen onmogelijk', 'Dat weet niemand'], g: 1, u: 'Een dwars programma dat het omgekeerde doet, maakt elke controleur fout.' },
    { v: 'Het beste antwoord duurt te lang. Wat doe je dan?', o: ['Opgeven', 'Wachten op een snellere computer', 'Een antwoord zoeken dat goed genoeg is'], g: 2, u: 'Je bezorger rijdt elke dag zo’n route.' }
  ]
};
