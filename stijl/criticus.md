# De criticus: is elke tekst te begrijpen?

Laat elke nieuwe of gewijzigde pagina lezen door iemand die er niet aan meeschreef en
niets van het onderwerp weet. Die criticus schrijft niets om. Hij wijst aan waar hij
afhaakt en welke vraag hij dan heeft. De schrijver beantwoordt die vraag in de tekst.
Daarna leest een tweede criticus de nieuwe versie, ook op tegenspraak tussen de onderdelen.

Lees alles wat een bezoeker kan zien, ook wat pas na een klik of een schuif verschijnt:
kaartjes, uitkomsten, bijschriften, uitklapblokken, labels in tekeningen en de toets.

## Waar de criticus op let

1. **Los te lezen.** Een kaartje of uitkomst wordt vaak los gelezen. Staat erin wie wat
   doet, tegen wie, en waarom? Wie of wat al eerder is uitgelegd, krijgt een paar woorden
   als geheugensteun.
2. **Geen open vragen.** Roept een zin een vraag op (waarom gaan ze de cel in? welke les?),
   dan staat het antwoord er meteen achter.
3. **Letterlijk zeggen wat er gebeurde.** Geen hints, halve grappen of beeldspraak die de
   lezer moet ontcijferen. Een beeld mag, als de gewone betekenis erbij staat.
4. **Zinnen die aan elkaar vastzitten.** Losse korte zinnen achter elkaar laten de lezer het
   verband raden. Schrijf ‘omdat’, ‘daardoor’, ‘maar’ op.
5. **Namen, woorden en afkortingen** krijgen uitleg waar ze voor het eerst staan.
6. **Verwijswoorden kloppen.** Bij ‘het’, ‘dat’, ‘er’ en ‘ze’ is meteen duidelijk wat bedoeld is.
7. **Getallen betekenen iets.** Honderd waarvan, en is dat veel?
8. **Het begin zegt wat het probleem is.** Wie alleen de kop en de eerste alinea leest, weet wat er
   misgaat of wat er te ontdekken valt, en waarom dat ertoe doet. Een vraag als ‘wat doe jij, en waar
   eindigt dat?’ laat de lezer raden. Zeg eerst wat er gebeurt en laat de lezer het daarna zelf proberen.
9. **Koppen, knoppen en vragen** zeggen waar het over gaat, ook voor wie de tekst nog niet las.

## Waar de schrijver op let

- De toon blijft volwassen. Duidelijk is niet kinderachtig, en niet alles hoeft langer:
  schrap liever een mooie zin dan er een uitleg achter te plakken.
- Een antwoord op een vraag is een feit. Zoek het op en controleer het bij een bron.
- Past een langere tekst nog in de tekening, op telefoon en computer?
- Kloppen de vragen van de toets nog?

## De proeflezer

De criticus is ook een vaste agent: [`.claude/agents/proeflezer.md`](../.claude/agents/proeflezer.md). Hij leest de pagina zonder voorkennis,
vertelt elk onderdeel na, zegt waarom het op het vorige volgt en meldt waar hij afhaakt. Alle tekst, ook wat pas na een klik verschijnt, haalt hij op met
`node .claude/proeflezer/tekst.js <map>`. Laat hem lezen voor een pull request opengaat, en laat een nieuwe proeflezer de verbeterde versie nog eens lezen.

## Voorbeeld

Onduidelijk:

> In Albany, Georgia, gaan honderden mensen de cel in. De politiechef houdt zich keurig.
> Na maanden is er niets getekend. King noemt het later een les.

Waarom gaan ze de cel in? Wat is keurig? Wat had er getekend moeten worden, en door wie?
Welke les? De herschreven versie staat in `martin-luther-king/leven.js`.
