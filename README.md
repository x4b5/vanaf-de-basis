# Vanaf de basis

De voordeur van een reeks Nederlandstalige leersites: **https://x4b5.github.io/vanaf-de-basis/**

- [AI vanaf de basis](https://github.com/x4b5/ai-vanaf-de-basis)
- Hoe AI leert: je leert een echt netwerk je eigen handschrift lezen, staat in deze repo in `hoe-ai-leert/`
- [Economie vanaf de basis](https://github.com/x4b5/economie-vanaf-de-basis)
- Energie: een thema met een overzicht in `energie/` en drie pagina's, Saldering in `saldering/`, Thuisbatterij in `thuisbatterij/` en Kernenergie in `kernenergie/`
- MCP: één pagina, staat in deze repo in `mcp/`
- De kortste dag: één pagina, staat in deze repo in `kortste-dag/`
- Vaccins en mRNA: je zoomt van een mens naar de letters van het recept en weer uit tot een dorp, staat in deze repo in `vaccins/`
- Wat komt eraan?: één pagina over zes technologische ontwikkelingen, staat in deze repo in `ontwikkelingen/`
- Werken met Claude: één pagina over CLAUDE.md, MCP, skills, subagents, hooks, artifacts en het vak eromheen, staat in deze repo in `ai-toepassen/`
- Computer science: je volgt één berichtje langs twaalf haltes, staat in deze repo in `computerscience/`
- Git en GitHub: één pagina, staat in deze repo in `git/`
- Digitale veiligheid: een verdacht telefoontje waarin jij kiest, met twintig hoofdstukken om op te zoeken, staat in deze repo in `digitale-veiligheid/`
- De quantumcomputer: van één qubit tot het kraken van RSA, met de wiskunde in uitklapblokken, staat in deze repo in `quantumcomputer/`
- AI en werk: jij runt een webwinkel met tien mensen en verdeelt het werk met AI, staat in deze repo in `ai-en-werk/`
- DNA aanpassen: één pagina over CRISPR en genetische modificatie, staat in deze repo in `dna/`
- AI en filosofie: je kiest een reden en test hem met een denkproef, staat in deze repo in `filosofie/`
- Kernfusie: je klimt langs een thermometer naar 150 miljoen graden en weer terug, staat in deze repo in `kernfusie/`
- Multiple sclerose: je volgt Noor en zoekt telkens waar de plek zit, staat in deze repo in `multiple-sclerose/`
- Software engineering in 2027: je volgt één regel code van tekst tot processor en van test tot klant, en geeft hetzelfde werk daarna aan een agent, staat in deze repo in `software-engineering/`

Nieuw onderwerp: een deur in `index.html` (met `data-onderwerp`), een regel op dezelfde plek in `PLEKKEN` in `huis.js` en een
kleur en letter in `stijl/helder.css`. De cijfers in het huis en bij de deuren volgen de volgorde.
Hoort een onderwerp bij een bestaand thema, zoals energie, dan krijgt het geen eigen deur maar een plek op de themapagina.

Geen bouwstap: wat in de repo staat, is de bron. De voordeur is `index.html`, `style.css` en `voortgang.js`; elke losse
pagina heeft haar eigen bestanden in haar eigen map.

`voortgang.js` leest de voortgang die de sites zelf in de browser bewaren. Komt er in een site een hoofdstuk of
toetsvraag bij, pas dan ook het lijstje `vragen` in dat bestand aan.

Verandert een `.css` of `.js`? Hoog dan het nummer achter `?v=` op in de pagina die hem laadt. Anders tonen browsers
de nieuwe tekst met de oude, bewaarde opmaak.

De cijfers en datums in `ontwikkelingen/` zijn van december 2026. Verschuift er een, pas dan de tekst in `index.html` én het
lijstje `SPOREN` in `straat.js` aan.

De prijzen en regels in `thuisbatterij/` zijn ook van december 2026. Het rekenmodel staat apart in `model.js`; de beginstanden
van de schuiven staan in `index.html`.

De drie pagina's over energie rekenen met dezelfde stroomprijzen: 30 cent kopen (16 stroom, 14 belasting) en 3 cent overhouden bij verkopen
(8 min 5 kosten). Verandert dat, pas dan `energie/index.html`, `saldering/index.html`, `saldering/dagspel.js`, `saldering/meter.js`, `thuisbatterij/index.html` en `thuisbatterij/thuisbatterij.js`
samen aan. `energie/` gebruikt ook het rekenmodel uit `thuisbatterij/model.js`.

Elke pagina over energie heeft een eigen route. In `thuisbatterij/` loopt een klok door één etmaal: elk moment is een `<article class="moment">` met zijn uur in
`data-t`, en de zin die bij de gekozen dag past staat in `NU` in `thuisbatterij.js`. In `saldering/` klik je op een regel van de rekening: elke regel wijst met
`data-blad` naar een `<article class="blad">`. In `energie/` stuur je één kWh op pad; de vier wegen staan in `WEGEN` in `energie.js`.

De tekenstijl van `energie/` en `saldering/` is knipwerk en staat in `energie/papier.js` en `energie/papier.css`. Verandert een van die twee, verhoog dan `?v=` op beide pagina's.

`kernenergie/` volgt één pilletje uranium. Elke halte duurt langer dan de vorige, van een flits tot honderdduizend jaar, en de tijdlat bovenaan laat zien
waar je bent. `flits.js` is de kettingreactie, `centrale.js` de opengewerkte centrale met de noodstop, `rekenen.js` de week op het stroomnet en de kostprijs,
`afval.js` de reis van het afval en `kernenergie.js` de rest. De cijfers en plannen zijn van december 2026. De stand in Nederland (Terneuzen, Borssele na 2033,
kosten) verandert snel en staat onder `#nu` en `#bouwen` in `index.html`.

Elk thema heeft een eigen gezicht: eigen kleuren, letter en tekenstijl. Welke dat zijn en hoe je tekent staat in `stijl/README.md`.
De voorpagina, `thuisbatterij/` en `git/` zijn de voorbeelden; de andere pagina's volgen.

De uitleg in `ai-toepassen/` volgt de documentatie van december 2026. Namen, prijzen en mogelijkheden van Claude veranderen
snel, dus loop de bronnen onder elk stuk na als je de pagina bijwerkt. De woorden van de kaart en de prijzen per model staan in
`vakmanschap.js`, de proefjes van de werkplek in `ai-toepassen.js` en alle tekeningen in `tekeningen.js`. De foto's in
`ai-toepassen/beeld/` komen van Wikimedia Commons. Maker en licentie staan onder elke foto en moeten daar blijven staan.

In `computerscience/` volgt de lezer één berichtje, van de eigen telefoon tot bij oma. Alle teksten staan in `index.html`. `reis.js`
bewaart wat de lezer onderweg verandert (bericht, tekening, stoel) en laat dat bij oma terugkomen; ook de wegkaart, de balk en de
voortgang staan daar. `proefjes.js` heeft de proefjes, `doorsnede.js` de opengewerkte tekeningen en `platen.js` de getekende platen.
Alle tekeningen zijn pixels: `pixels.js` bevat het raster, de vaste kleuren en de pixelletters. De foto's in `foto/` komen van
Wikimedia Commons; maker en licentie staan in het onderschrift.

`git/` is een verhaal in plaats van een pagina met hoofdstukken: één verslag dat van maandag tot vrijdag misgaat. Alle momenten, teksten en keuzes
staan in het lijstje `MOMENTEN` in `verhaal.js`, het gereedschap dat je onderweg krijgt in `GEREEDSCHAP`, en de werktafel in `platen.js`.

In `vaccins/` hoort bij elk stuk tekst een plaat (`data-plaat`), en de platen zitten in elkaar: dorp, mens, arm of lymfeklier, cel, en daarin het vetbolletje
en het ribosoom. `platen.js` tekent ze, `zoom.js` is de camera, `proeven.js` heeft de proefjes met hun cijfers en teksten, `teken.js` het gereedschap en de vaste
kleuren. De cijfers zijn van december 2026. Vooral de vaccinatiegraad (elk jaar in juni) en de stukjes over griep en kanker (`STRAKS` in `proeven.js`) verouderen snel.
In `vaccins/` en `quantumcomputer/` leest de hoofdlijn zonder voorkennis en zonder formules. De verdieping staat in `<details class="diep">`; `verdieping.js` bedient de knop
die alles opent. Formules zijn MathML in de HTML, met daaronder een zin in gewone woorden.
De foto's in `vaccins/foto/` komen van Wikimedia Commons, met maker en licentie in het onderschrift.

In `hoe-ai-leert/` leert een echt neuraal netwerk in de browser. `netwerk.js` is het rekenwerk, `machine.js` het beeld dat naast het verhaal blijft staan,
`verhaal.js` de stappen en `meetlint.js` de vergelijking met grote modellen. De cijfers komen uit MNIST en staan als raster van 14 bij 14 hokjes in `oefen.png`
(4.000 stuks) en `examen.png` (1.000 stuks): rij na rij, telkens 0 tot en met 9. De foto's in `foto/` komen van Wikimedia Commons, met maker en licentie in het onderschrift.

De foto's in `git/foto/` komen van Wikimedia Commons. Maker en licentie staan onder elke foto op de pagina; laat die staan.

De tekst van `digitale-veiligheid/` komt van [digi-fort.nl](https://digi-fort.nl/) en is daarna losgeknipt: een wijziging daar
komt hier niet vanzelf mee. Telefoonnummers van banken staan dus op twee sites. Hier staan ze in `noodgeval.html`,
`geld-terug.html` en bovenaan `index.html`, de bronnen in `bronnen.html`. `verhaal.js` is het telefoontje op `index.html`: elke scène
met haar keuzes, en de tekening van beide kanten van de lijn. `veilig.css` is de opmaak van elke pagina, `onderdelen.css` en
`onderdelen.js` horen bij de vaste onderdelen (huischeck, stappen, woordenboek), `proeven.js` bij het fort en de proeven, en
`gegevens.js` bevat de vragen en stappen. Maker en licentie staan bij elke foto; laat die staan.

De winkel in `ai-en-werk/` is verzonnen: mensen, klussen en uren staan in `winkel.js`. De cijfers over echte bedrijven en beroepen zijn van december
2026 en staan in `CBS` en `PLANKEN` in `proeven.js` en in `index.html`, met de bronnen onderaan de pagina. UWV en het CBS komen elk jaar met nieuwe.
Alle tekeningen komen uit `blokken.js`. De foto's in `foto/` komen van Wikimedia Commons; maker en licentie staan eronder.

`dna/` volgt één letter: je vindt hem, knipt erin, en kijkt bij wie dat mag. `letters.js` heeft de eerste drie proeven, `cel.js` de behandeling en de
stamboom, `regels.js` de tomaat en de grens, `teken.js` de kralen, de bloedcellen en de genetische code. De feiten zijn van december 2026. Loop deze na:
de Europese regels voor planten (gelden vanaf 17 juli 2028), of Casgevy in het basispakket zit, en het Amerikaanse besluit over het infuus (uiterlijk 10 maart 2027).

In `filosofie/` kiest de lezer een reden waarom een chatbot wel of niet iemand is; bij elke reden hoort een denkproef (`<article class="tegen">`). De figuren van
de rij staan in `WEZENS` in `teken.js`, de vijf proeven in `denkproeven.js`, en schuld, weegschaal en eindstand in `verder.js`. De zinnen over botsende antwoorden
staan in `stand()`. Er wordt niets bewaard. De cijfers over de Turingtest, de enquêtes en de wet zijn van december 2026.

`kernfusie/` loopt langs een thermometer. Elke `<section class="halte">` heeft in `data-graden` haar temperatuur en in `data-naam` de naam op de meter; `thermometer.js`
leest dat zelf uit. Het rekenmodel van de reactor staat bovenaan `reactor.js`, met uitleg over de aannames. `botsen.js` en `magneten.js` hebben elk één proef, `proeven.js` de rest.
De stand van zaken is van december 2026: verschuift er iets bij ITER, SPARC of de laserproeven, pas dan `JAREN` en de zinnen eronder in `proeven.js` aan, en de tekst in `index.html`.
De foto's in `kernfusie/foto/` komen van Wikimedia Commons, met maker en licentie in het onderschrift.

In `multiple-sclerose/` staan alle teksten en bronnen in `index.html`. `lichaam.js` tekent het hoofd, de persoon en het venster
"Kijk mee"; de vijf plekken en hun klachten staan in `PLEKKEN`. `zenuw.js` is de draad met isolatie, `steppe.js` de kaart met de herders van de steppe en `proeven.js` de andere proefjes.
Verzonnen getallen (de reserve, de donderdag, de stippen op de kaart) staan daar bij elkaar en worden op de pagina ook verzonnen genoemd. Laat dat zo.
De medische feiten zijn van december 2026. Het snelst verouderen de medicijnen, vooral of tolebrutinib in Nederland te krijgen is.

Het opengewerkte huis op de voorpagina staat als tekening in `index.html`. De stippen erop staan in het lijstje `PLEKKEN` in `huis.js`:
een nieuw onderwerp krijgt daar een regel. Een deur op de voorpagina begint met een foto (`<figure class="beeld">`); zonder foto blijft die rij leeg.

Ook de foto's in `saldering/foto/`, `mcp/foto/`, `kortste-dag/foto/`, `dna/foto/`, `ontwikkelingen/foto/`, `kernenergie/foto/` en `foto/` komen van Wikimedia Commons, met maker en
licentie in het onderschrift.

In `quantumcomputer/` heeft elk onderwerp zijn eigen rekenmodel: `qubit.js` (de bol en de interferentie), `golven.js` (de golfbak), `verstrengeld.js` (de Bell-proef), `grover.js`,
`shor.js` en `ruis.js` (foutcorrectie, en de schattingen voor RSA). `binnenkant.js` tekent de opengewerkte machine. Oranje is overal een golf omhoog, paars een golf
omlaag. De stand van zaken is van december 2026: verschuift er iets, pas dan de meetlat (`LAT` in `ruis.js`) en de tekst onder "Hoe ver is het kraken van RSA?" aan. De foto's in
`quantumcomputer/foto/` komen van Wikimedia Commons, met maker en licentie in het onderschrift.

In `software-engineering/` komt overal dezelfde regel terug: vanaf € 50 is verzending gratis, anders € 4,95. `code.js` draait de code van de lezer in een Web Worker en toetst
testbedragen op zes foute versies. `vertaal.js` volgt de regel tot in de processor: de bytes komen uit gcc 13 (`-Og`, x86-64) en de tijden zijn gemeten, zie het commentaar bovenin.
`straat.js` heeft de opengewerkte winkel, het zoeken in commits, de poorten en het uitrollen, `agent.js` alles over werken met agents. Het verloop van de agent is nagespeeld en staat in
`opdracht()`. De cijfers zijn van 24 december 2026. Snel verouderen het aandeel van agents, de onderzoeken naar snelheid, de versies in het CI-voorbeeld, de instellingen van Claude Code en
de tekst onder `#in-2027`. De foto's in `software-engineering/foto/` komen van Wikimedia Commons, met maker en licentie in het onderschrift.
