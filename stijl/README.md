# De stijl

Elk thema heeft een eigen gezicht: eigen kleuren, eigen titelletter en een eigen manier van tekenen. Wat overal hetzelfde blijft,
is hoe een pagina werkt: de bladspiegel, de genummerde labels en de knoppen waar je aan draait.

Voorbeelden: `thuisbatterij/` en `git/`. Leg ze naast elkaar en je ziet hoe ver twee thema's uit elkaar mogen liggen.

## Wat staat waar

| Bestand | Wat het doet |
|---|---|
| `plaat.css` | Bladspiegel, knoppen, schuiven, `.kolom`, `.opening`, `.breed`, `.cijferlijst`, `.foto` |
| `helder.css` | Per thema vier kleuren en een titelletter, plus labels, foto's in kleur en de donkere stand |
| `helder.js` | `window.Helder`: `bordje` (label), `wijd` (breedte van een tekst), `reeks` en `f1` |
| `telefoon.css`, `telefoon.js` | Knop Inhoud en kijkraam op een telefoon |
| `begin.js` | Onderwerp en datums boven de titel, en de knop naar het begin |
| `datums.json`, `datums.py` | Wanneer elke pagina gemaakt en gewijzigd is, en het script dat dat uitzoekt |
| `eindtoets.css`, `eindtoets.js` | De toets onder aan een pagina |
| `plaat.js`, `huisraad.js` | Van de oude, gearceerde stijl. Alleen nog voor pagina's die niet zijn omgezet. Verdwijnt daarna |

De tekenstijl zelf staat in de map van het thema, niet hier.

## Aansluiten

```html
<html lang="nl" data-onderwerp="mcp">
<link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,600&family=Schibsted+Grotesk:wght@700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../stijl/plaat.css?v=1">
<link rel="stylesheet" href="../stijl/helder.css?v=3">
<link rel="stylesheet" href="mcp.css?v=3">
...
<script src="../stijl/helder.js?v=1"></script>
<script src="mcp.js?v=3"></script>
```

AI en Economie staan in een eigen repo: zet daar een kopie van `plaat.css`, `helder.css` en `helder.js` neer en verander die niet.
Wijzigingen gebeuren hier.

## Links

Een link naar een andere site opent in een nieuw venster: `<a href="https://…" target="_blank" rel="noopener">`. `helder.css` (vanaf `?v=17`)
zet er een pijltje achter en vertelt het aan schermlezers. Links binnen de pagina en naar andere onderwerpen blijven in hetzelfde venster.
Zet links op de plek waar de lezer meer wil weten, liefst naar de bron zelf of naar een Nederlandse uitleg. Eén keer per begrip is genoeg.

## De thema's

Kleuren en letter staan boven in `helder.css`. De kolom rechts is het uitgangspunt voor de tekeningen; werk het uit in de eigen map.

| Thema | Kleur | Titelletter | Hoe je tekent |
|---|---|---|---|
| AI | lichtblauw met kobalt | Spectral | Werkplaats: machines van binnen, witte panelen, gekleurde knoppen en draden |
| Hoe AI leert | citroengeel met balpenblauw | Playwrite NL | Schrijfblok: geel papier, inkt in hokjes, oranje telt mee en blauw telt tegen |
| Economie | hemelsblauw met goud | Outfit | Reisaffiche: grote vlakken zonder omtrek, markt, haven, munten en fabriek |
| Energie, saldering | zonnegeel met bosgroen | Bricolage Grotesque | Knipwerk: lagen gekleurd papier over elkaar, met een klein schaduwrandje en geen omtrek |
| Thuisbatterij | aqua met zongeel | Red Hat Display | Opengewerkt huis: dunne donkere omtrek, felle techniek, bleke meubels |
| Kernenergie | oranje met lichtblauw | Barlow Semi Condensed | Technische doorsnede: dikke gekleurde leidingen met donkere rand, per kring een kleur. Kunstvorm: majolica, met glazuur tussen donkere lijnen en een tegelrand; de grafiek die live meeloopt blijft vlak (`kunst.js`) |
| MCP | mintgroen | Schibsted Grotesk | Metrokaart: dikke gekleurde lijnen, ronde haltes, stekkers en stopcontacten |
| Kortste dag | lichtblauw met avondoranje | Familjen Grotesk | Landschap: kleurverlopen in de lucht, silhouetten, een grote zon |
| Vaccins en mRNA | zalmroze | Newsreader | Geblazen glas (`kunst.js`): een lichtstreep en een gloed op elke bobbel, snoeren van glazen kralen, grafieken in een geslepen rand. Bobbels en kralen: alles bestaat uit bolletjes, en de platen passen in elkaar als je inzoomt |
| Wat komt eraan? | koraal | Gabarito | Maquette: schuine blokken met drie tinten per blok, als speelgoed op tafel |
| Werken met Claude | lila | Funnel Display | Bureau van boven: briefjes, mappen en potloden, los neergelegd |
| Computer science | roze met munt | Handjet | Pixels: alles op een raster van vierkantjes, zonder ronde hoeken |
| Git en GitHub | appelgroen | Lexend | Stickers: dikke ronde omtrek, taart, foto's en een map met kelder |
| Digitale veiligheid | cyaan met geel | Zilla Slab | Slotenmaker: sloten en sleutels doorgezaagd, metaal in twee tinten, pinnen elk een kleur |
| Quantumcomputer | abrikoos met paars | Syne | Rimpels in water: ringen en bulten zonder omtrek, oranje is omhoog en paars omlaag |
| AI en werk | blank hout met turkoois | Fredoka | Blokkendoos: houten poppetjes die hun werk als stapel blokken dragen |
| DNA aanpassen | oranje met pruim | Fredoka | Kralenwerk (`kunst.js`): glazen kralen, lijnen als snoeren, vlakken geweven van kleine kraaltjes. Kralensnoer: elke letter een kraal met een vaste kleur, cellen als zachte vormen zonder omtrek, paars is veranderd |
| AI en filosofie | oranje met paarse inkt | Young Serif | Lantaarns: effen figuren zonder omtrek, elk met een rond raampje. Geel licht betekent dat daar iemand iets meemaakt |
| Kernfusie | neonroze met paarse inkt | Tilt Neon | Neonbuizen: dikke glazen lijnen met een witte kern. Roze is plasma, blauw is magneet, groen is de wand, oranje is warmte. Kunstvorm: neonreclame, met gloed om elke buis en een neonrand (`kunst.js`) |
| Multiple sclerose | orchidee met aubergine | DM Serif Text | Anatomische les: bleke huid en kleren, elk onderdeel van het zenuwstelsel één volle kleur, rood is altijd een ontsteking. Kunstvorm: anatomisch wasmodel in een houten vitrine; geen vlekken in de textuur, want die lijken op een ontsteking. Wat Noor ziet blijft vlak (`kunst.js`) |
| Software engineering | fluorgeel met grafiet | JetBrains Mono | Veiligheidshesje: dikke donkere omtrek en vlakke signaalkleuren. Groen is aantoonbaar goed, rood is fout, paars is van de agent |
| Muziekproductie | metergroen met nachtblauw | Unbounded | Golfvormen en lampjes: elk spoor één vaste kleur, op lichte panelen als van een mengtafel. Groen, geel en rood is altijd niveau |
| AI en het milieu | terracotta met dennengroen | Besley | Vierkanten op schaal: het oppervlak is de uitstoot. Blauw is AI, oranje de auto, rood eten, turkoois vliegen, geel het huis |
| Notenleer | kersenrood met aubergine | Bodoni Moda | Muziekdruk: echte notentekens op ware verhouding. Elke toonnaam heeft een vaste kleur, op de balk, het klavier en in blokken |
| Synthesizers | zilvergrijs met acidgeel | Righteous | Bedieningspaneel: zilver en hout. Oranje is de oscillator, blauw het filter, roze het verloop, paars de LFO, groen de versterker |
| Morphine | oud messing met nachtblauw | Dela Gothic One | Clubposter: vlakke figuren onder een spot. Blauw is de bas, messing de sax, rood de drums, paars de stem, grijs de gitaar die er niet is. Kunstvorm: glitterlak, messing en gevlamd hout in een versterkerkast van tweed (`kunst.js`) |
| Hardrock en metal | spijkerblauw met geel en rood | Grenze Gotisch | Spijkerjack: geborduurde patches op denim, met een lichte rand en stiksel. Elke stijl heeft één vaste patch |
| Elektronische muziek | vermiljoen met neonblauw | Big Shoulders | Ritmeringen: elke stijl een ronde hoes die uit zijn eigen maat is berekend. Rood is de bastrom, blauw de snare, geel de hihat, groen percussie, paars bas, oranje akkoorden, roze melodie |
| Zwarte gaten | ultramarijn met gloeiend oranje | Anybody | Zeefdruk op roomwit papier, met stippen waar een kleur uitloopt (`zwarte-gaten/kunst.js`). Blauw is ruimte, oranje licht, roze wat valt, en alleen het gat is bijna zwart |
| Het klimaat | ijsblauw met hitterood | Epilogue | Geweven wandkleed (`kunst.js`): linnen, vormen die per steek verspringen, lijnen van getwijnd garen, franje. Kleur is altijd temperatuur, van donkerblauw naar donkerrood. Geel is zonlicht, rode golven zijn warmtestraling. Wat je afleest verspringt niet |
| Slaap | nachtblauw met lampgeel | Fraunces | Pastelkrijt op korrelig papier (`kunst.js`), grafieken in een passe-partout. Doorsnede bij nachtlicht: kamer en lichaam bleek, alleen de stoffen vol van kleur. Paars is slaapdruk, geel licht, blauw melatonine, oranje cafeïne, groen de klok |
| Kansen en statistiek | lichtgroen laken met dobbelrood | Alfa Slab One | Ingelegd steen, zoals een Italiaanse speeltafel (`kunst.js`): blad van groene steen, marmeren rand met ruiten. Speeltafel: fiches en dobbelstenen. Rood is echt raak, wit niet raak, geel is toeval dat ergens op lijkt, blauw is jouw gok |
| Muziek in je brein | salie met donkerpaars en zalm | Yeseva One | Regenboog: toonhoogte heeft overal dezelfde kleur. Wat klinkt is een harde vorm, wat je hoort een zachte vlek met een stippelrand. Kunstvorm: quilling, opgerolde papierstrookjes in een witte kijkdoos (`kunst.js`) |
| Jazz | mosterd met inktblauw | Anton | Platenhoes: geknipte vormen zonder omtrek. Elke rol in de band houdt overal dezelfde kleur: melodie rood, tegenstem paars, akkoorden geel, bas blauw, ritme groen |
| Hiphop | spuitbusoranje met nachtblauw | Dela Gothic One | Platenhoes: donkerblauw vinyl. Elke klank heeft een vaste kleur: bastrommel oranje, klap blauw, hihat geel, bas groen, sample roze, stem paars, scratch lichtblauw |
| Radiohead en The Smile | ijsblauw met oranje | Anton | Geluidsband: elk instrument is een spoor met blokjes. Een kleur is altijd dezelfde muzikant, op het podium en op de band. Kunstvorm: tape-art van gekleurd crêpeplakband op een vel dat met tape vastzit (`kunst.js`) |
| Evolutie | eucalyptus met roestbruin | Caprasimo | Inlegwerk van hout (`kunst.js`): elk vlak een stukje fineer met eigen nerf, in een lijst van notenhout. De nerf ligt doorzichtig over de kleur, zodat die precies blijft wat het model zegt. Landschap met één bedacht dier. Elke eigenschap heeft een vaste kleur: roze oren, blauw vachtdikte, groen poten, bruin vachtkleur |
| De oerknal | vanille met gloeiend oranje en paarse inkt | Krona One | Pointillisme (`kunst.js`): ondergrond, lijnen en lijst in stipjes verf; een lijn waar je iets afleest houdt een dichte kern. Korrels: alles bestaat uit stippen. Rood is proton, blauw neutron, groen elektron, oranje licht, paars donkere materie. De achtergrond heeft de kleur van de hitte |
| De diepzee | zeeblauw met koraalrood | Paytone One | Batik (`kunst.js`): lichte randen van was om de dieren, golven in het water en barstjes over het doek. Een dier dat in het donker wegvalt, krijgt ook geen lichte rand. Waterkolom: de kleur van het water is altijd de diepte. Rood is een dier dat zich verbergt, turkoois licht dat een dier zelf maakt, geel lamplicht, wit eten dat valt |
| Nederland en het water | zeeblauw met oranje | Saira Stencil One | Tegeltableau in Delfts blauw (`kunst.js`): witte tegels met ossenkopjes, kobaltblauwe omtrek, gewassen vulling. Een grafiek is één grote tegel. Elke tekening is een doorsnede met de NAP-lijn erin. Blauw is water, groen gras, bruin veen of klei, geel zand, oranje is waar het misgaat |
| Het geheugen | zeegroen met robijnrood | Sansita Swashed | Draad en knopen: een herinnering is een draad tussen twee knopen. Rood is vastgehouden, grijs en gerafeld is kwijt, blauw gestreept is door je brein zelf ingevuld, geel is nu aan de beurt. Kunstvorm: draadkunst, garen gespannen tussen koperen spijkers op een bord (`kunst.js`) |
| Kleur en licht | magenta met inktpaars | Caprasimo | Verfstalen op neutraal grijs, want elke andere achtergrond verandert de kleur ernaast. Rood, groen en blauw zijn de drie soorten kegels, verder is kleur altijd iets om naar te kijken |
| Fotografie | grijskaart met vier knopkleuren | Michroma | Doorsnede van een camera en een berekende foto. Paars is diafragma, oranje sluitertijd, groen ISO, geel is licht |
| Bestuur van Nederland | zeegroen met potloodrood | Bitter | Stembiljet: elke zetel is een rondje. Rood potlood is voor of doet mee, leeg is niet. Partijen krijgen nergens een eigen kleur. Kunstvorm: verluchte oorkonde op perkament; een zetel die meedoet krijgt een lakzegel (`kunst.js`) |
| Reggae en dub | grasgroen met goudgeel en rood | Lilita One | Sound system: beschilderde houten kasten en banen met blokjes. Elke rol heeft een vaste kleur: hihat lichtblauw, gitaar geel, orgel oranje, melodie roze, drum blauw, bas rood. De gele strook is altijd tel 1, turkoois is echo |
| Soul en funk | paars met goud | Shrikhand | Quilt (`kunst.js`): elke speler is een draad met een vaste kleur, en waar hij klinkt ligt een lapje stof met zijn eigen print. Onder grafieken een schuin stiksel, want rechte naden lijken op hulplijnen. Drums groen, bas paars, gitaar oranje, toetsen blauw, blazers rood, stem roze. Een lapje waar hij klinkt, een stippellijn waar hij zwijgt |
| Blues | helder blauw met geel | Londrina Solid | Handgeschilderd uithangbord dat jaren buiten hing (`kunst.js`): verf op planken met nerf en kwasten, schilfers, een lijst van ruw hout. Elke speler heeft een vaste kleur. Stem rood, mondharmonica groen, gitaar geel, toetsen paars, blazers roze, bas blauw, slagwerk bruin |
| Oorlog | kaartzand met klaproosrood | Rokkitt | Stafkaart met hoogtelijnen. Blauw en oranje zijn altijd twee partijen, zonder goede of slechte kant. Rood is geweld, groen een akkoord of vrede, paars honger en ziekte |
| Psychologie | pistache met petrol en wijnrood | Gloock | Hoofden van opzij, uitgeknipt, met binnenin wat je van buiten niet ziet. Blauw ben jij, petrol zijn de anderen, paars is wat de onderzoeker verandert. Groen bleef overeind, geel deels, rood niet. Kunstvorm: scheurcollage van gekleurd papier met een witte scheurrand; lampen, kleurwoorden, kamer en de puntenwolk blijven vlak (`kunst.js`) |
| Gezond leven | botergeel met busrood | Jost | Beeldstatistiek: rijen gelijke poppetjes, zoals Neurath en Arntz ze maakten. Meer is een langere rij, nooit een groter poppetje. Grijs is roken, groen bewegen, oranje eten, paars alcohol, blauw rust, rood bloeddruk, bruin geld. Kunstvorm: beschilderd blik als oud speelgoed, in een koektrommel (`kunst.js`) |
| Het netwerk onder het bos | amethist met dennengroen | Bagel Fat One | Borduurwerk (`kunst.js`): linnen, vlakken in satijnsteek, draden in stiksteek, stippen als knoopjes. Waar je een waarde aan afleest, loopt de draad door. Geel is suiker, blauw voeding, paars schimmel, turkoois de andere groep schimmels, groen boom |
| Tijd | klokwit met zwart en seconderood | Archivo | Email op goud (`kunst.js`): gekleurd glas over gegraveerde golflijnen, gouddraad als rand, een gouden lijst en witte wijzerplaten met een rozet. Rood is jouw klok, blauw de andere, geel licht en nu, groen deeltjes, paars tijd in je hoofd |
| Zingen | keelroze met wijnrood | Bagel Fat One | Anatomische doorsnede met dezelfde kleuren als de keel bij metal: rood is de echte stemplooi, oranje de valse, blauwgrijs kraakbeen, blauw lucht, geel de ruimte die meeklinkt, roze de tong. Kunstvorm: reliëf van boetseerklei met vingerafdrukken (`kunst.js`) |
| Geschiedenis van China | lakrood met jadegroen | Gloock | Schildering op zijde (`kunst.js`): draden als grond, verf die aan de rand donkerder opdroogt, golfjes in zee, een hangrol met brokaat eromheen. Wie regeert staat in één volle kleur: rood zegt China te regeren, blauw ook maar met een top uit de steppe of het noorden, geel is een ander, paars een land van overzee |
| Gamification en serious games | violet met goud | Bowlby One | Spaarkaart: zegels met tandjes. Goud is de beloning, blauw wat je echt doet of leert, rood wat het kost, bleek de rest. Kunstvorm: goudfolie en preegdruk op dik karton; alleen een beloning glimt (`kunst.js`) |
| Antropologie | oudroze met nachtblauw | Bree Serif | Verwantschapsschema: driehoek is man, rondje is vrouw, ruit maakt niet uit. Rode draad is familie, turkoois is een gift, geel ben jij. Kunstvorm: rotsschildering, aardkleuren op een ruwe roze wand (`kunst.js`) |
| Bewustzijn | roomgeel met nachtblauw | Gloock | Vol en hol: vol oranjerood is wat iemand meemaakt, hol met een stippelrand is wat het brein doet zonder dat iemand het merkt. Kunstvorm: olieverf op linnen in een smalle lijst; de blinde vlek, de kubus en de stippen blijven vlak (`kunst.js`) |
| Aphex Twin | zand met amber en framboos | Chakra Petch | Klankfoto: tijd naar rechts, toonhoogte omhoog, donkerder is harder. Alles wat klinkt, is ook zo te zien |
| Triphop | rookroze met petrol | Saira Stencil One | Spuitsjabloon op een muur: effen vormen met een waas verf eromheen. Elke rol heeft een vaste kleur: kick oranje, snare rood, hihat geel, bas petrol, oude plaat roze, stem paars. In de tijdlijn is oranje altijd Bristol |
| Humor | bananengeel met inktblauw | Chango | Tekenfilm: vlakke figuren. Blauw is wat je verwacht of wat in orde is, rood de draai of wat mis is, geel waar gelachen wordt. Kunstvorm: vilt in een poppenkast, met stiksel, gordijnen en een rand van bogen (`kunst.js`) |
| De octopus | diep turkoois met aubergine | Sour Gummy | Mozaïek (`kunst.js`): elk vlak in steentjes, elke omtrek een rij donkere steentjes, de octopus op canvas gelegd uit zijn eigen beeldpunten. Gelijke kleuren blijven gelijk. Oranje is octopus, blauw is zenuw, turkoois is bloed. Schuiven zijn een arm met zuignappen |
| Zwermen | avondrood met nachtblauw | Oleo Script | Japanse houtsnede (`kunst.js`): uitlopende luchten, een zwarte lijn, houtnerf en een rode stempel. Avondlucht met vogels als silhouet: oranje is afstand houden, blauw meedraaien, groen bijeenblijven, geel de gekozen vogel, rood de valk |
| De slijmzwam | dooiergeel met aubergine | Modak | Kintsugi (`kunst.js`): wit porselein met haarscheurtjes, de slijmzwam is de gouden naad. Petrischaal van boven: geel is slijmzwam, bruin voedsel, lila het slijmspoor, rood wat hij vies vindt, blauw ben jij. Dikte van een buis is hoeveel erdoor stroomt |
| Aandacht | markeerstiftgroen met inktpaars | Calistoga | Potlood en markeerstift: alles is bleek, een groene haal is waar aandacht op ligt. Roze is wat haar wegtrekt of kost. Kunstvorm: schetsboek met ringband; het zoeken, de pijlen en het tellen blijven vlak (`kunst.js`) |
| Simone Weil | grijslila met lichtgeel | Marcellus | Glas in lood (`kunst.js`): elk stuk glas een eigen tint in een loden rand. Geel licht is aandacht, donkerpaars lood is zwaarte of macht, mensen zijn een hoofd en een romp zonder gezicht |
| Oneindigheid | turkoois met tapijtrood en koper | Limelight | Papierknipsel van een hotel uit de jaren dertig: vellen papier op elkaar met een schaduwrand, boogdeuren in vier lagen, gasten met een hoed (`oneindigheid/kunst.js`). Rood is wie er al was, goud wie erbij komt, turkoois de kamers en de lijst, paars wat in geen enkele lijst past |
| Geheimschrift | legergroen met inktblauw | Kode Mono | Kopergravure (`kunst.js`): elke tint is een veld fijne lijnen, de schijf heeft stralen zoals een oud bankbiljet, elke prent ligt in een koperen plaat. Strookjes papier met letters, als telegrammen. Blauw is leesbaar, oranje geheim, geel sleutel, groen gekraakt, rood kan niet |
| Leven buiten de aarde | lichtgroen met paars | Tilt Warp | Gemarmerd papier (`kunst.js`): vlakken met aders, een gekamde rand, de Melkweg als draaikolk van verf. Wat gemeten is blijft zonder aders. Zekerheid is smal, onzekerheid is breed. Groen is leven of een mogelijk spoor, oranje een verklaring zonder leven, blauw water, paars wat de lezer kiest |
| Dromen | zeeschuim met pruim | Limelight | Aquarel (`kunst.js`): een geschilderde kijkdoos, verf in dunne lagen met een opgedroogde rand. Roze is wat het brein opvoert, blauw het slapende lichaam, geel weten dat je droomt, groen wakker, rood de rem |
| Taal | klei met lapisblauw | Calistoga | Kleitabletten (`kunst.js`): spijkers langs de rand, tekens in de klei gedrukt. Geen putjes in de tegels, want die lijken op accenten. Kleitegels: elke klank of elk teken is een tegel. Klei is onbekend, blauw is gelezen, groen leert een kind, rood is verdwenen |
| Vaclav Smil | staalblauw met dieseloranje | Oswald | Maatglas: alles staat op schaal. Vol vlak is een getal van Smil, stippelrand een nieuwer getal van een ander. Oranje is diesel en olie, geel zon, blauw wind, groen hout, paars gas, donker kolen. Kunstvorm: stalendoos van beton, waarin elke kleur het materiaal zelf is (steentjes in cement, geborsteld staal, nerf in hout) (`kunst.js`) |
| Gedragseconomie | ambergeel met zeeblauw | Changa One | Prijskaartjes en kassabon. Geel ben jij, blauw is de rekenaar, paars zijn andere mensen, groen is winst en rood is verlies. Kunstvorm: bankbiljet, met golflijnen, rozetten in de munten en een gegraveerde rand (`kunst.js`) |
| Sociale dilemma's | weidegroen met aubergine | Rowdies | Beeldjes met licht van linksboven: blauw en gedraaid houdt zich in, rood en gevouwen pakt zijn kans, geel is de lezer, groen is wat je samen hebt (`sociale-dilemmas/kunst.js`) |
| Bruce Lee | trainingspakgeel met zwart | Passion One | Penseel en inkt op rijstpapier (`kunst.js`): dunne waterverf, bergen in de nevel, een rood stempel met het teken voor water. Dikke ronde figuren van gewricht naar gewricht, zonder gezicht. Geel met een zwarte streep is Bruce Lee, grijs is de ander, blauw is water of zien, rood is raak |
| Martin Luther King | busgroen met geel | League Gothic | Protestborden op een lat: geel doet mee, rood is dwang of tegenstand, blauw de wet en Washington, groen bereikt, grijs kijkt toe. Kunstvorm: muurschildering op een gekalkte bakstenen muur (`kunst.js`) |
| Shackleton | ijsgroen met inkt | Stardos Stencil | Linosnede (`kunst.js`): uitgestoken strepen in water, ijs en hout, een zwarte lijn en een rafelige rand. Oranje is Shackletons ploeg, paars de Rosszee-ploeg, bruin hout, geel de zon, rood gevaar |
| Elektriciteit | koper met inkt | Oxanium | Installatiedraad met lasdozen als jaartallen. Rood is plus en hoge spanning, blauw min en nul, geel elektronen, groen aarde, paars magnetisme, oranje licht en warmte. Kunstvorm: gedreven koper: koper is gehamerd, de rest gelakt, in een koperen lijst (`kunst.js`) |
| Kwantummechanica | fosforgroen met inktpaars | Doto | Een oplichtend scherm. Een harde roze stip is gemeten, zacht blauw is de golf uit de theorie, een stippelrand is uitleg. Oranje is energie, donkerpaars wand en apparaat |
| Big History | lila met acht strepen | Abril Fatface | Een boorkern met acht lagen. Geel oerknal, oranje sterren, rood zware elementen, bruin zon en aarde, groen leven, blauw samen leren, turkoois landbouw, paars moderne tijd |
| Belangrijk, maar weinig bekend | perzik met inkt | Hepta Slab | Een oude landkaart met witte vlekken die je inkleurt. Groen is goed beantwoord of veilig, oranje nieuw of let op, rood verlies of gevaar, geel jouw keuze |
| Opkomende technologie | helder cyaan met inkt | Tektur | Bruggen in aanbouw. Groen is af of werkt, oranje is in aanbouw of een plan, rood is waar het misgaat, blauw is gewoon, geel jouw keuze, stippellijn is er nog niet |
| ADHD | lichtblauw met geel | Josefin Sans | Hangende mobiles van beschilderd metaal met schaduw op de muur. Oranje is met ADHD, blauw zonder, geel de taak of je keuze, groen wat helpt of overeind blijft, bleek wat afvalt |

Een nieuw thema krijgt een regel in deze tabel en in `helder.css`:

- `--kleur` is de grote kleur, voor de kop van de pagina. Licht genoeg om donkere tekst op te lezen.
- `--ti` is de donkere inkt, voor tekst en voor lijnen in tekeningen.
- `--fel` laat zien wat gekozen is.
- `--al` is voor links en knoppen, en haalt minstens 4,5:1 contrast op wit. Gebruik hem niet als tekst op `--kleur`.

De rest volgt daaruit: `--band`, `--inkt`, `--zacht`, `--lijn`, `--papier`, `--papier-diep` en `--blad`, ook voor donkere schermen.

## Tekenen

- **In één oogopslag.** Wie nog niets leest, moet zien wat het is. Kijk er op armlengte naar.
- Teken een doorsnede waarin alle onderdelen los te herkennen zijn, zo groot mogelijk. Laat weg wat niets uitlegt.
- Wat telt krijgt een volle, felle kleur. Omgeving en meubels zijn bleek, met een dunnere of lichtere lijn.
- Vlakke kleur, geen arcering. Schaduw is een tweede tint van dezelfde kleur.
- Eén kleur betekent overal op de pagina hetzelfde. Bij de thuisbatterij is geel altijd zon. Laat kleur nooit het enige verschil
  zijn: zet er ook een woord, een vorm of een plek bij.
- De tekening ligt altijd op een licht vlak, ook op een donker scherm. Gebruik in de tekening dus vaste kleuren of `--ti`, en nooit
  `--inkt` of `--papier`, want die draaien om. Nacht is middenblauw, geen zwart.
- Zet een grote tekening in `<figure class="plaat">` met een `<figcaption>`.

## De kijkwijzer: eerst uitleg, dan de tekening

Boven elke tekening, grafiek, kaart en proef staat een korte uitleg, dus niet eronder: `<p class="kijkwijzer">`, boven de knoppen
en schuiven die erbij horen. De stijl staat in `helder.css`.

- Een tot vier korte zinnen: wat zie je, hoe lees je het, wat kun je doen of waar let je op.
- Leg uit wat een lijn, stip, hoogte of kleur betekent. Bij een grafiek: wat staat er naar rechts, wat naar boven.
- Verklap de uitkomst niet als de lezer die zelf kan ontdekken.
- Doet de alinea erboven dit al, geef die dan de class in plaats van het nog eens te zeggen.
- Een `figcaption` onder de tekening is voor bron, maker en kleine lettertjes.
- Zet hem vlak boven de tekening, in dezelfde kolom. Staat er tekst tussen, dan raakt de uitleg op een telefoon los van het beeld.
- Zegt de tekst links en rechts, en komen die vakken op een telefoon onder elkaar, gebruik dan `class="kijkwijzer stapelt"`:
  er komt vanzelf een zin bij. Bij stappen: schrijf "op volgorde" in plaats van "van links naar rechts".
- Maakt JavaScript de tekening, zet de uitleg dan mee in het sjabloon. Foto's en versiering hebben geen kijkwijzer nodig.

## Op een telefoon: minder terugvegen

Zet op elke pagina `<link rel="stylesheet" href="../stijl/telefoon.css?v=3">` na `helder.css`, en
`<script src="../stijl/telefoon.js?v=2"></script>` als laatste script. Verder hoef je niets te doen. Op een breed scherm gebeurt er niets.

- **Inhoud.** Rechtsonder staat een vaste ronde knop (☰, zonder woord, zodat hij weinig van een tekening bedekt) met alle kopjes (`h2`, en ook `h3` als een onderdeel langer is dan zes schermen).
  Na een sprong staat er een halve minuut een knop *Terug* naast. Pagina's korter dan vijf schermen, of met minder dan drie kopjes, krijgen de knop niet.
- **Kijkraam.** Sleep je aan een `input type=range` terwijl de tekening die verandert buiten beeld staat, dan komt er een kleine kopie in beeld.
  Dat werkt voor `svg` en `canvas` in hetzelfde onderdeel (`figure`, `.proef`, `section` of `article`).
- Heeft de pagina zelf een balk onderin, geef die dan de klasse `.balk`, dan gaat de knop erboven staan.
- De voorpagina doet niet mee: die heeft bovenin al een balk met groepen.

## Datum, onderwerp en knop naar het begin

Zet op elke pagina `<script src="../stijl/begin.js?v=1"></script>` als allerlaatste script, na `telefoon.js`. Meer is niet nodig: de opmaak zit erin.

- **Datums.** Boven de titel staat wanneer de pagina gemaakt en gewijzigd is. Vul die nooit met de hand in. Na elke samenvoeging op `main` zoekt
  GitHub ze zelf op in de geschiedenis (`.github/workflows/datums.yml` draait `datums.py`) en zet ze in `datums.json`. Neem `datums.json` dus niet mee in een pull request.
  Alleen wat een lezer merkt telt: tekst, tekeningen, proefjes en foto's. Opmaak in `.css`, nummers achter `?v=` en het inladen van bestanden tellen niet.
  Waarom een pagina een datum heeft, zie je met `python3 stijl/datums.py --uitleg water/`.
- **Onderwerp.** Voor de datums staat de naam van de deur op de voorpagina, behalve als die al in de titel of in de link terug staat. Een nieuwe deur is dus genoeg.
- **Naar het begin.** Op een computer staat de knop rechtsonder zodra je anderhalf scherm gelezen hebt. Op een telefoon komt hij alleen als je omhoog veegt of
  onderaan bent, boven de knop ☰, zodat hij tijdens het lezen niets bedekt.

## De toets aan het eind

Elke pagina eindigt met een korte meerkeuzetoets, vlak voor *Hier raakt dit aan iets anders*, of anders als laatste onderdeel voor de
bronnen. De voorpagina krijgt er geen. Het onderdeel is overal hetzelfde, de vragen staan in `eindtoets.js` in de map van het onderwerp.

```html
<link rel="stylesheet" href="../stijl/eindtoets.css?v=4">          <!-- na telefoon.css -->

<section class="eindtoets" id="eindtoets">
  <h2>Wat weet je nog?</h2>
</section>

<script src="eindtoets.js?v=1"></script>                            <!-- de vragen -->
<script src="../stijl/eindtoets.js?v=4"></script>                   <!-- daarna het onderdeel, en telefoon.js als laatste -->
```

```js
window.EINDTOETS = { pagina: 'klimaat', vragen: [
  { vraag: '…', naar: 'planeet',
    goed: ['het antwoord', 'waarom het klopt'],
    fout: [['een misverstand', 'waarom het niet klopt'], ['nog een', 'waarom niet']] }
] };
```

- `pagina` is de naam van de map. `naar` is de `id` van het onderdeel waar het antwoord staat; de titel wordt daar vanzelf opgehaald.
- Vijf tot acht vragen. Vraag of iemand het begrijpt en kan toepassen, niet naar jaartallen of namen.
- Een fout antwoord is een misverstand dat echt voorkomt. De uitleg gaat in op dat misverstand.
- Het goede antwoord is niet steeds het langste. De volgorde van de antwoorden wisselt vanzelf.
- Alles klopt met de tekst van de pagina en staat in de hoofdlijn, niet alleen in een uitklapblok. Vraag geen mening als kennis.
- Verandert de tekst of een `id`, kijk dan of de toets nog klopt.

Wat fout ging, komt aan het eind van de ronde terug. De uitslag blijft in de browser bewaard onder `toetsen-vanaf-de-basis-v1`, met een
datum om te herhalen: na 2 dagen, en bij minstens 80 procent goed daarna na 7, 21 en 60 dagen.

## Noten in de tekst

Een cijfertje achter een zin leidt naar de bron van die zin. Een gevuld blokje is onderzoek dat door vakgenoten is beoordeeld, een open blokje niet. Voorbeeld: `shackleton/`.

```html
<link rel="stylesheet" href="../stijl/noten.css?v=1">              <!-- na eindtoets.css -->

… tijd met meer ijs dan nu.<a class="noot" href="#n-edinburgh"></a>

<ul class="notentelling"></ul>                                     <!-- telt vanzelf hoeveel bronnen van elke soort -->
<ol class="noten">
  <li id="n-edinburgh" data-soort="vak">T. Edinburgh en J. Day, <a href="…" target="_blank" rel="noopener">titel</a>, tijdschrift, jaar. Waarvoor we het gebruiken.</li>
</ol>

<script src="../stijl/noten.js?v=1"></script>                      <!-- na de scripts van de pagina, voor telefoon.js -->
```

- Laat de link leeg: het nummer is de plaats in de lijst en komt er vanzelf in, ook in tekst die JavaScript maakt. Zet de lijst op volgorde van eerste vermelding.
- `data-soort` is `vak` (door vakgenoten beoordeeld), `hand` (iemand die erbij was), `naslag` (naslagwerk, boek, museum, journalist) of `eigen` (onze schatting).
- Weet je niet zeker of een tijdschrift laat beoordelen, kies dan `naslag` en zeg dat erbij. Las je alleen de samenvatting, zeg dat ook.
- Schrijf boven de lijst waarvoor je géén beoordeeld onderzoek vond.

## Reageren

Onder elk onderdeel staat een knop waarmee een lezer laat weten wat onduidelijk is, niet klopt, ontbreekt of goed werkt. Dat zet een mail klaar met de pagina,
het onderdeel en de geselecteerde tekst erin. Er is met opzet geen database. Sluit aan met `<link rel="stylesheet" href="../stijl/reactie.css?v=1">` en
`<script src="../stijl/reactie.js?v=1"></script>`, voor `telefoon.js`. Wil je bij een onderdeel geen knop, geef de `section` dan `data-geen-reactie`. Het adres staat bovenin `reactie.js`.

## Bruggetjes

Begin elk onderdeel met een zin die zegt waarom het op het vorige volgt: wat weet je nu, en welke vraag blijft open? Doe dat ook tussen een proef en de alinea erna.

## Genummerde labels

- `Helder.bordje({ x, y, n, naam, tekst, naar: [x, y], maat, aan, links })` tekent een cijfer met een naam, zo nodig een getal en een
  lijntje naar het onderdeel. Klikken vang je op met `[data-cijfer]`.
- Kies `maat` zo dat een cijfer minstens 14,5 pixels groot is: `Math.max(16, 14.5 / schaal)`.
- Op een breed scherm staat de naam in de tekening. Laat `naam` op een telefoon weg en schuif de onderdelen dichter bij elkaar.
- Onder de tekening staat `<div class="cijferlijst">` met dezelfde cijfers en de namen. Klikken op cijfer of naam geeft uitleg.

## Foto's

`<figure class="foto">`, in kleur, met maker en licentie eronder. Schrijf erbij als de foto verkleind of bijgesneden is.

## Nakijken

Bekijk elke pagina op 390 en 1280 pixels breed, licht en donker, en draai aan elke knop.

## Is de tekst te begrijpen?

Laat elke nieuwe of gewijzigde pagina lezen door een criticus, volgens [criticus.md](criticus.md).
