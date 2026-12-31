/* De vier pijlers op schaal, en het vierkant op de kaart. */
(function () {
  'use strict';
  const { K, $, getal, vak, tekst, streep, doek, keuze, tik, opnieuw } = T, S = Smil;
  const NAAM = { cement: 'Cement', staal: 'Staal', kunststof: 'Kunststof', ammoniak: 'Ammoniak' };
  const UITLEG = {
    cement: 'Cement plakt zand en grind tot beton. Kalksteen moet ervoor tot ruim 1.400 graden worden verhit, en uit de steen zelf komt ook CO₂ vrij. Met schone warmte ben je er dus nog niet. De wereld maakt nu minder dan Smil noteerde: vooral in China wordt minder gebouwd.',
    staal: 'Staal zit in bruggen, schepen, auto’s, windmolens en in het beton van je huis. Uit erts maak je het met cokes, een brandstof van steenkool, die ook de zuurstof uit het erts trekt. Waterstof kan dat overnemen. De eerste grote fabriek daarvoor, Stegra in Noord-Zweden, moet begin 2027 beginnen en zocht eind 2026 nog geld.',
    kunststof: 'Kunststof wordt van olie en gas gemaakt, en de fabrieken gebruiken die ook als brandstof. Smil denkt minder aan tasjes dan aan slangen, handschoenen en bloedzakken in een ziekenhuis. Van alle nieuwe kunststof in 2024 kwam ongeveer een tiende uit gebruikt plastic.',
    ammoniak: 'Ammoniak is de kleinste van de vier in gewicht, en volgens Smil de belangrijkste. Het grootste deel gaat naar kunstmest. De waterstof erin komt uit aardgas of kolen. Met waterstof uit stroom kan het ook, maar dat gebeurt nog nauwelijks.'
  };
  let aan = 'cement';
  function pijlers() {
    const svg = $('p-pijlers'), b0 = svg.clientWidth, smal = b0 < 520, ks = Object.keys(NAAM), z = k => Math.sqrt(S.perMens(Math.max(S.PIJLERS[k].smil, S.PIJLERS[k].nieuw))), min = smal ? 74 : 84;
    const gat = smal ? 6 : 34; let m = 1; while (ks.reduce((s, k) => s + Math.max(min, z(k) * (m + .05)), 0) < b0 - gat * 3 - 8 && m < 13) m += .05;
    const h = z('cement') * m + 92, b = doek(svg, h), bodem = h - 76; let x = 4, uit = streep(0, bodem, b, bodem, 3);
    for (const k of ks) {
      const p = S.PIJLERS[k], a = Math.sqrt(S.perMens(p.smil)) * m, c = Math.sqrt(S.perMens(p.nieuw)) * m, w = Math.max(a, c, min), mx = x + w / 2;
      uit += `<g class="tik" data-p="${k}" tabindex="0" role="button" aria-pressed="${aan === k}" aria-label="${NAAM[k]}: ${getal(S.perMens(p.smil))} kilo per persoon per jaar">${vak(x, 0, w, h - 2, aan === k ? '#fff0d2' : 'transparent', 6)}${vak(mx - a / 2, bodem - a, a, a, K[k])}${vak(mx - c / 2, bodem - c, c, c, 'none', 0, 2.5, K.inkt, 'stroke-dasharray="6 5"')}${tekst(mx, bodem + 24, NAAM[k], { vet: 600, maat: smal ? 14.5 : 17 })}${tekst(mx, bodem + 45, getal(S.perMens(p.smil)) + ' kg', { maat: smal ? 14.5 : 16 })}${tekst(mx, bodem + 65, 'nu ' + getal(S.perMens(p.nieuw)), { maat: smal ? 14.5 : 15, kleur: '#43565f' })}</g>`; x += w + gat;
    }
    svg.innerHTML = uit; const p = S.PIJLERS[aan];
    $('pijler-getal').textContent = `${NAAM[aan]}: ${getal(p.smil / 1000, 2)} miljard ton per jaar volgens Smil, ${getal(p.nieuw / 1000, 2)} miljard in ${p.jaar}`; $('pijler-tekst').textContent = UITLEG[aan];
  }
  tik($('p-pijlers'), 'p', k => { aan = k; pijlers(); }); opnieuw(pijlers);

  let bron = 'zon';
  function land() {
    const d = S.DICHT[bron], deel = Number($('deel').value) / 100, twh = S.NL_STROOM * deel, groot = S.oppervlak(twh, d.laag), klein = S.oppervlak(twh, d.hoog), nieuw = S.oppervlak(twh, d.nieuw);
    const svg = $('p-land'), b0 = svg.clientWidth, h = Math.min(b0, 460), b = doek(svg, h), zij = h - 8, m = zij / Math.sqrt(S.NL_LAND), x0 = (b - zij) / 2, y0 = 4, q = km2 => Math.min(zij, Math.sqrt(km2) * m);
    const kl = K[bron], donker = bron === 'zon' ? K.inkt : '#fff';
    let uit = vak(x0, y0, zij, zij, '#eaf1e4', 0, 2) + vak(x0, y0 + zij - q(groot), q(groot), q(groot), kl, 0, 0, '', 'opacity=".42"') + vak(x0, y0 + zij - q(klein), Math.max(2, q(klein)), Math.max(2, q(klein)), kl) + vak(x0, y0 + zij - q(nieuw), Math.max(2, q(nieuw)), Math.max(2, q(nieuw)), 'none', 0, 2.5, K.inkt, 'stroke-dasharray="7 5"');
    if (q(groot) < zij * .86) uit += tekst(x0 + zij - 12, y0 + 26, 'Al het land van Nederland', { aan: 'end', vet: 600 }) + tekst(x0 + zij - 12, y0 + 48, '33.500 km², als vierkant', { aan: 'end' });
    svg.innerHTML = uit; $('o-deel').textContent = `${getal(deel * 100)}%, ${getal(twh)} miljard kWh`;
    const pct = km2 => { const p = km2 / S.NL_LAND * 100; return p < 1 ? 'minder dan 1%' : getal(p) + '%'; }, km = n => getal(n < 100 ? n : Math.round(n / 10) * 10);
    $('land-getal').textContent = `${d.naam}: ${km(klein)} tot ${km(groot)} km²`;
    $('land-tekst').textContent = `Dat is ${pct(klein) === pct(groot) ? pct(klein) : pct(klein) + ' tot ' + pct(groot)} van het land, met de getallen van Smil uit 2010. Met de middelste waarde uit een overzicht van 2018 is het ${km(nieuw)} km²${nieuw > S.NL_LAND ? ', meer dan het hele land' : ''}.` + (bron === 'hout' ? ' Dat overzicht telt ook gewassen mee die voor brandstof worden verbouwd, en die leveren per vierkante meter veel minder op.' : '');
  }
  $('deel').addEventListener('input', land); keuze($('bronnen'), Object.fromEntries(Object.entries(S.DICHT).map(([k, d]) => [k, d.naam])), 'zon', k => { bron = k; land(); }); opnieuw(land);
})();
