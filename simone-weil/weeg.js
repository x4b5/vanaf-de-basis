/* Bezwaren tegen Weil: het bezwaar, wat ertegenover staat, en wat er vaststaat. */
(function () {
  'use strict';
  const B = {
    joods: ['Haar oordeel over het Jodendom', 'Ze schrijft over het oude Israël als over een volk van de macht, zet het in één rij met Rome en noteert dat ‘de vloek van Israël’ op het christendom drukt. De Amerikaanse schrijver Susan Sontag nam aanstoot aan de vergelijkingen die ze trok tussen nazisme, Rome en Israël, en aan haar zwijgen over de vervolging. De literatuurcriticus George Steiner, zelf Joods, sprak van Joodse zelfhaat. In Londen moest ze commentaar geven op een rapport uit het Franse verzet over de plaats van Joden na de oorlog. Volgens haar biografe Pétrement moedigde ze daarin gemengde huwelijken en een christelijke opvoeding aan. Zo zou het Jodendom in Frankrijk langzaam verdwijnen.',
      'Robert Chenavier, die er in 2021 een boek over schreef, vindt dat het woord antisemiet niet past: ze vereenzelvigde zich eenvoudig niet met het Jodendom, en haar critici leggen latere maatstaven op eerdere teksten. Ze noemde de Jodenwetten van Vichy onrechtvaardig en absurd. Ook hij vindt het Londense commentaar een probleem, en niet eens samenhangend.',
      'Ze las de Hebreeuwse Bijbel eenzijdig, en ze schreef dit terwijl Joden uit Frankrijk werden weggevoerd. Wie over aandacht spreekt, mag hierop worden aangesproken.'],
    offer: ['Het offer als voorbeeld', 'Sontag schreef in 1963 dat niemand die van het leven houdt haar toewijding aan het martelaarschap zou willen navolgen. Wie lijden een weg naar waarheid noemt, kan mensen leren het te verdragen in plaats van het te stoppen. Dat raakt vooral wie toch al weinig heeft.',
      'Weilkenner Eric Springsted antwoordt dat ze lijden alleen waarde gaf waar het niet te vermijden was. Waar dat wel kon, vocht ze tegen de oorzaken: lage lonen, koloniën, bezetting.',
      'Volgens haar teksten moet je lijden dat je kunt voorkomen, ook voorkomen. Zelf zocht ze het juist op. Je kunt de tekst waarderen zonder het leven na te doen.'],
    ik: ['Het ik dat moet verdwijnen', 'Weil wil dat het ik plaatsmaakt. Haar woord daarvoor is ontschepping, <i>décréation</i>. Voor iemand die nooit een ik mocht hebben, klinkt dat als meer van hetzelfde. En wie maakt er in een gezin of bedrijf eigenlijk altijd plaats?',
      'Volgens haar kan alleen iemand met een ik het weggeven. Wordt het van buitenaf gebroken, dan is dat het tegendeel: geweld. Daarom telt honger bij haar als eerste plicht, en komt inkeer pas daarna.',
      'Als raad aan een ander is dit gevaarlijk. Als vraag aan jezelf, op een moment dat je alle aandacht opeist, is het bruikbaar.'],
    fabriek: ['Een bezoeker in de fabriek', 'Ze kon weg. Haar ouders hadden geld, haar baan als lerares wachtte en een kennis regelde haar plek bij Alsthom. Wat ze over arbeiders schrijft, komt van iemand die er 24 weken was.',
      'Dat wist ze. Haar dagboek is vooral een verslag van wat het werk met háár deed, inclusief het vernederende. Ze trok de conclusie dat je mensen niet moet vertellen wat zij voelen, en liet arbeiders later zelf schrijven in een fabrieksblad.',
      'Het dagboek is een getuigenis van één persoon. Als meting van ‘de arbeider’ deugt het niet.'],
    plan: ['Haar plannen voor de staat', 'In <i>Verworteling</i> (<i>L’Enracinement</i>) wil ze alle propaganda in radio en dagbladen verbieden, met rechtbanken die ook vermijdbare fouten bestraffen. Elders wil ze alle politieke partijen afschaffen. Wie beslist wat een leugen is? Hetzelfde voorstel past ook een dictator.',
      'Ze schreef tijdens een bezetting, toen kranten en radio in Frankrijk propaganda voor de bezetter maakten. Haar analyse van partijen is scherp: een machine die collectieve hartstocht maakt, druk zet op het denken en alleen wil groeien. Dat herken je ook zonder haar oplossing.',
      'De diagnose houdt stand. De voorstellen hebben geen rem tegen misbruik, en dat is een echte fout.']
  };
  const toon = k => { const b = B[k]; T.$('bezwaar').innerHTML = `<h3>Het bezwaar</h3><p>${b[1]}</p><h3>Wat ertegenover staat</h3><p>${b[2]}</p><h3>Ons oordeel</h3><p>${b[3]}</p>`; };
  T.rij('bezwaar-kies', Object.keys(B).map(k => [k, B[k][0]]), toon, 'joods'); toon('joods');
})();
