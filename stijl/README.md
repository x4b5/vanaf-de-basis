# De stijl: een oude encyclopedie

Elke pagina ziet eruit als een plaat uit dezelfde encyclopedie. `thuisbatterij/` is het voorbeeld.

## Aansluiten

```html
<html lang="nl" data-onderwerp="saldering">
<link href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:ital,wght@0,400;0,700;1,400&family=Old+Standard+TT:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../stijl/plaat.css?v=1">
<link rel="stylesheet" href="saldering.css?v=2">
...
<script src="../stijl/plaat.js?v=1"></script>
<script src="saldering.js?v=2"></script>
```

`plaat.css` regelt papier, letters, knoppen, schuiven, labels, foto's en bladspiegel, ook voor donkere schermen. In het eigen
css-bestand staat alleen wat bij dat onderwerp hoort. AI en Economie staan in een eigen repo: zet daar een kopie van `plaat.css`
en `plaat.js` neer en verander die niet. Wijzigingen gebeuren hier.

## Kleur

- De pagina bestaat uit papier en inkt. Gebruik `--papier`, `--papier-diep`, `--inkt`, `--zacht` en `--lijn`, nooit losse kleuren.
- Eén accent, `--accent`, wijst aan waar de pagina over gaat. In de thuisbatterij is dat de batterij, en verder zo min mogelijk.
- De accentkleuren per onderwerp staan boven in `plaat.css`. Een nieuw onderwerp krijgt daar een regel met `--al` (op licht papier)
  en `--ad` (op donker papier). Beide moeten minstens 4,5:1 contrast hebben met het papier.
- Moet je soorten uit elkaar houden, doe dat dan met streep, stip en arcering, en niet met een tweede kleur.

## Letter

Titels, cijfers in labels en grote uitkomsten staan in Old Standard TT (`--titel`), al het andere in Alegreya Sans (`--tekst`).

## Tekenen

- Teken een doorsnede waarin elk onderdeel herkenbaar is, zo groot mogelijk. Op een telefoon komt hij tot de rand van het scherm.
  Schuif onderdelen daar dichter bij elkaar in plaats van alles te verkleinen.
- Fijne lijnen: omtrek 1,4 tot 1,8, details 0,7 tot 1.
- Het licht komt van linksboven. De rechterkant van een voorwerp ligt dus in de schaduw.
- Schaduw is arcering: `ets-licht`, `ets-half`, `ets-diep`. Materiaal ook: `ets-steen`, `ets-aarde`, `ets-zand`, `ets-vlak`.
  Gebruik ze als `fill="url(#ets-half)"`. `ets-accent` en `ets-accent-diep` zijn voor het onderdeel waar het om gaat.
- `window.Plaat` heeft hulpjes: `pad`, `vak`, `rond`, `doos` (schuine doos), `label` en `dobbel` (vast toeval).
- `huisraad.js` heeft wat in meer platen terugkomt: `lucht` (dag en nacht), `mast`, `boom`, `kamer`, `raam` en `hanglamp`.
- Zet een grote tekening in `<figure class="plaat">` met een `<figcaption>`.

## Genummerde labels

- Elk onderdeel krijgt een cijfer in een rondje met een lijntje ernaartoe: `Plaat.label({ x, y, n, naar: [x, y], maat })`.
- Kies `maat` zo dat een cijfer op een telefoon minstens 15 pixels groot is: `Math.max(16, 15 / schaal)`.
- Onder de tekening staat `<div class="cijferlijst">` met dezelfde cijfers en de namen. Klikken op cijfer of naam geeft uitleg.

## Foto's

`<figure class="foto">` toont een foto in één kleur. Zet maker en licentie eronder, met "in één kleur getoond" erbij.
Is kleur nodig om de foto te begrijpen, zet dan `filter: none` in het eigen css-bestand.

## Nakijken

Bekijk elke pagina op 390 en 1280 pixels breed, licht en donker, en draai aan elke knop.
