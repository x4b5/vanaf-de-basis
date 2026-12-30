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

## De thema's

Kleuren en letter staan boven in `helder.css`. De kolom rechts is het uitgangspunt voor de tekeningen; werk het uit in de eigen map.

| Thema | Kleur | Titelletter | Hoe je tekent |
|---|---|---|---|
| AI | lichtblauw met kobalt | Spectral | Werkplaats: machines van binnen, witte panelen, gekleurde knoppen en draden |
| Hoe AI leert | citroengeel met balpenblauw | Playwrite NL | Schrijfblok: geel papier, inkt in hokjes, oranje telt mee en blauw telt tegen |
| Economie | hemelsblauw met goud | Outfit | Reisaffiche: grote vlakken zonder omtrek, markt, haven, munten en fabriek |
| Energie, saldering | zonnegeel met bosgroen | Bricolage Grotesque | Knipwerk: lagen gekleurd papier over elkaar, met een klein schaduwrandje en geen omtrek |
| Thuisbatterij | aqua met zongeel | Red Hat Display | Opengewerkt huis: dunne donkere omtrek, felle techniek, bleke meubels |
| Kernenergie | oranje met lichtblauw | Barlow Semi Condensed | Technische doorsnede: dikke gekleurde leidingen met donkere rand, per kring een kleur |
| MCP | mintgroen | Schibsted Grotesk | Metrokaart: dikke gekleurde lijnen, ronde haltes, stekkers en stopcontacten |
| Kortste dag | lichtblauw met avondoranje | Familjen Grotesk | Landschap: kleurverlopen in de lucht, silhouetten, een grote zon |
| Vaccins en mRNA | zalmroze | Newsreader | Bobbels en kralen: alles bestaat uit bolletjes, en de platen passen in elkaar als je inzoomt |
| Wat komt eraan? | koraal | Gabarito | Maquette: schuine blokken met drie tinten per blok, als speelgoed op tafel |
| Werken met Claude | lila | Funnel Display | Bureau van boven: briefjes, mappen en potloden, los neergelegd |
| Computer science | roze met munt | Handjet | Pixels: alles op een raster van vierkantjes, zonder ronde hoeken |
| Git en GitHub | appelgroen | Lexend | Stickers: dikke ronde omtrek, taart, foto's en een map met kelder |
| Digitale veiligheid | cyaan met geel | Zilla Slab | Slotenmaker: sloten en sleutels doorgezaagd, metaal in twee tinten, pinnen elk een kleur |
| Quantumcomputer | abrikoos met paars | Syne | Rimpels in water: ringen en bulten zonder omtrek, oranje is omhoog en paars omlaag |
| AI en werk | blank hout met turkoois | Fredoka | Blokkendoos: houten poppetjes die hun werk als stapel blokken dragen |
| DNA aanpassen | oranje met pruim | Fredoka | Kralensnoer: elke letter een kraal met een vaste kleur, cellen als zachte vormen zonder omtrek, paars is veranderd |
| AI en filosofie | oranje met paarse inkt | Young Serif | Lantaarns: effen figuren zonder omtrek, elk met een rond raampje. Geel licht betekent dat daar iemand iets meemaakt |
| Kernfusie | neonroze met paarse inkt | Tilt Neon | Neonbuizen: dikke glazen lijnen met een witte kern. Roze is plasma, blauw is magneet, groen is de wand, oranje is warmte |
| Multiple sclerose | orchidee met aubergine | DM Serif Text | Anatomische les: bleke huid en kleren, elk onderdeel van het zenuwstelsel één volle kleur, rood is altijd een ontsteking |
| Software engineering | fluorgeel met grafiet | JetBrains Mono | Veiligheidshesje: dikke donkere omtrek en vlakke signaalkleuren. Groen is aantoonbaar goed, rood is fout, paars is van de agent |
| Muziekproductie | metergroen met nachtblauw | Unbounded | Golfvormen en lampjes: elk spoor één vaste kleur, op lichte panelen als van een mengtafel. Groen, geel en rood is altijd niveau |
| AI en het milieu | terracotta met dennengroen | Besley | Vierkanten op schaal: het oppervlak is de uitstoot. Blauw is AI, oranje de auto, rood eten, turkoois vliegen, geel het huis |
| Notenleer | kersenrood met aubergine | Bodoni Moda | Muziekdruk: echte notentekens op ware verhouding. Elke toonnaam heeft een vaste kleur, op de balk, het klavier en in blokken |
| Synthesizers | zilvergrijs met acidgeel | Righteous | Bedieningspaneel: zilver en hout. Oranje is de oscillator, blauw het filter, roze het verloop, paars de LFO, groen de versterker |
| Morphine | oud messing met nachtblauw | Dela Gothic One | Clubposter: vlakke figuren onder een spot. Blauw is de bas, messing de sax, rood de drums, paars de stem, grijs de gitaar die er niet is |
| Hardrock en metal | spijkerblauw met geel en rood | Grenze Gotisch | Spijkerjack: geborduurde patches op denim, met een lichte rand en stiksel. Elke stijl heeft één vaste patch |
| Elektronische muziek | vermiljoen met neonblauw | Big Shoulders | Ritmeringen: elke stijl een ronde hoes die uit zijn eigen maat is berekend. Rood is de bastrom, blauw de snare, geel de hihat, groen percussie, paars bas, oranje akkoorden, roze melodie |
| Zwarte gaten | ultramarijn met gloeiend oranje | Anybody | Ruitjespapier dat krom trekt: blauw is ruimte, oranje licht, roze wat valt, en alleen het gat is bijna zwart |
| Het klimaat | ijsblauw met hitterood | Epilogue | Warmtekaart: kleur is altijd temperatuur, van donkerblauw naar donkerrood. Geel is zonlicht, rode golven zijn warmtestraling |
| Slaap | nachtblauw met lampgeel | Fraunces | Doorsnede bij nachtlicht: kamer en lichaam bleek, alleen de stoffen vol van kleur. Paars is slaapdruk, geel licht, blauw melatonine, oranje cafeïne, groen de klok |
| Kansen en statistiek | lichtgroen laken met dobbelrood | Alfa Slab One | Speeltafel: fiches en dobbelstenen. Rood is echt raak, wit niet raak, geel is toeval dat ergens op lijkt, blauw is jouw gok |
| Muziek in je brein | salie met donkerpaars en zalm | Yeseva One | Regenboog: toonhoogte heeft overal dezelfde kleur. Wat klinkt is een harde vorm, wat je hoort een zachte vlek met een stippelrand |
| Jazz | mosterd met inktblauw | Anton | Platenhoes: geknipte vormen zonder omtrek. Elke rol in de band houdt overal dezelfde kleur: melodie rood, tegenstem paars, akkoorden geel, bas blauw, ritme groen |
| Hiphop | spuitbusoranje met nachtblauw | Dela Gothic One | Platenhoes: donkerblauw vinyl. Elke klank heeft een vaste kleur: bastrommel oranje, klap blauw, hihat geel, bas groen, sample roze, stem paars, scratch lichtblauw |
| Radiohead en The Smile | ijsblauw met oranje | Anton | Geluidsband: elk instrument is een spoor met blokjes. Een kleur is altijd dezelfde muzikant, op het podium en op de band |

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
