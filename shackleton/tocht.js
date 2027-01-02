/* Dwars over Zuid-Georgië, 19 en 20 mei 1916. De kust is echt, de lijn over de bergen is vereenvoudigd. */
(function () {
  'use strict';
  const { ORANJE, INKT, ZEE, IJS, ROOD, plat, kust, route, naam, bol, raam, zet, rij, $ } = T;
  const S = [['3 uur ’s nachts', [-37.17, -54.14], 'Vertrek bij volle maan', 'McCarthy, Vincent en McNish kunnen niet verder en blijven achter onder de omgekeerde boot. In de zolen van de laarzen zitten schroeven uit die boot. Mee gaan: eten voor drie dagen, een brander, een touw en de bijl van de timmerman. Geen tent, geen slaapzak, geen kaart van het binnenland. Die bestaat niet.'],
    ['Ochtend', [-37.064, -54.133], 'De eerste pas loopt dood', 'Ze klimmen naar een opening in een rij rotspunten. Aan de andere kant gaat het loodrecht omlaag. Terug, langs de voet, en opnieuw omhoog.'],
    ['Middag', [-37.021, -54.136], 'De tweede ook, en de derde', 'Elke keer kost het uren. Achter hen komt mist opzetten. Het wordt donker.'],
    ['Avond', [-36.972, -54.131], 'De vierde pas', 'Ook hier is het steil. Ze zien alleen niet hoe steil, want het is nu bijna nacht. Hoe ze beneden kwamen, lees je bij de keuze onder deze kaart.'],
    ['5 uur ’s ochtends', [-36.89, -54.144], 'Vijf minuten slaap', 'Ze gaan even zitten, armen om elkaar heen. De andere twee slapen binnen een minuut. Shackleton weet dat ze hier niet meer wakker worden. Na vijf minuten schudt hij hen wakker en zegt dat ze een half uur hebben geslapen. Later vertellen ze alle drie dat het onderweg leek of er een vierde met hen meeliep.'],
    ['7 uur ’s ochtends', [-36.83, -54.154], 'Een fluit', 'Ze staan stil en luisteren met het horloge in de hand. Precies op tijd gaat de stoomfluit van het walvisstation. Het is het eerste geluid van buiten hun eigen groep in bijna anderhalf jaar.'],
    ['Middag', [-36.743, -54.157], 'De waterval', 'Een beek is de enige weg omlaag en eindigt in een waterval van een meter of acht. Ze binden het touw aan een rots en laten zich door het ijswater zakken. Het touw blijft hangen.'],
    ['Na 36 uur', [-36.714, -54.168], 'Stromness', 'Twee jongens zien drie mannen met lange baarden en zwarte gezichten, en rennen weg. De baas van het station doet open. Hij herkent zijn oude bekende niet.']];
  let n = 0;
  const teken = zet('tochtplaat', b => {
    const h = Math.min(360, Math.max(240, b * 0.5)), sch = b / (0.98 * Math.cos(54.2 * Math.PI / 180)), p = plat(-37.5, -54.13 + h / 2 / sch, sch, -54.2);
    let s = kust(GEO.sg, p, IJS, INKT, 1.8); const r = S.slice(0, n + 1).map(q => q[1]);
    s += route(S.map(q => q[1]), p, '#8aa7ad', 2.5, '1 8') + route([...r, r[r.length - 1]], p, ORANJE, 5);
    S.forEach((q, i) => { if (i < n) s += bol(...p(...q[1]), INKT, 5); });
    const a = p(...S[0][1]), z = p(...S[7][1]); s += naam(a[0], a[1] + 34, 'kamp bij de boot', { anker: 'middle' }) + naam(z[0] + 4, z[1] + 34, 'Stromness', { anker: 'middle' }) + bol(...p(...S[n][1]), ORANJE, 11);
    return { h, s: raam(b, h, s) };
  });
  const toon = () => { $('tocht-tekst').innerHTML = `<p class="datum">${S[n][0]}</p><p><b>${S[n][2]}.</b> ${S[n][3]}</p>`; $('tocht-terug').disabled = !n; $('tocht-door').disabled = n === S.length - 1; teken(); };
  $('tocht-door').addEventListener('click', () => { n = Math.min(n + 1, S.length - 1); toon(); }); $('tocht-terug').addEventListener('click', () => { n = Math.max(0, n - 1); toon(); }); toon();
})();
