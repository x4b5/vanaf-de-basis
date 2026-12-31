/* Haar leven op een kaart. De kustlijn is sterk vereenvoudigd; de plaatsen staan op hun echte lengte en breedte. */
(function () {
  'use strict';
  const { LICHT, LOOD, INKT, BLEEK, ROOD, WIT, RAND, tekst, lijn, glas, lood, vier, veld, krans, steen, zet, $ } = T;
  const LAND = [[[-1.8, 43.4], [-1.2, 44.6], [-1.2, 46], [-2.2, 47.2], [-4.7, 47.9], [-4.7, 48.5], [-1.6, 48.6], [-1.9, 49.7], [-1.2, 49.4], [.2, 49.6], [1.6, 50.5], [1.7, 50.95], [3.5, 51.5], [4.6, 52.9], [7, 53.5], [8.6, 53.9], [8.5, 56], [17, 56], [17, 43], [15.6, 44.1], [13.6, 45.6], [12.3, 45.2], [12.4, 44.2], [13.6, 43.5], [14.2, 42.4], [16, 41.8], [17, 41], [17, 39], [15.7, 39], [15.6, 40], [13.5, 41.2], [12.2, 41.8], [10.5, 42.9], [10.2, 44], [8.8, 44.4], [7.5, 43.8], [6.2, 43.1], [4.8, 43.4], [3.1, 43.2], [3.2, 42], [.8, 41], [-.3, 39.5], [-.3, 38], [-8.9, 38], [-9.4, 38.8], [-8.8, 41], [-9, 43], [-7.9, 43.7], [-3.8, 43.5]],
    [[-5.5, 50.1], [-3.5, 50.3], [-1.5, 50.7], [1, 50.9], [1.4, 51.3], [.7, 51.5], [1.7, 52.7], [.2, 53], [0, 53.7], [-1.5, 55], [-3, 56], [-5, 56], [-3, 54.9], [-3, 53.5], [-4.5, 53.3], [-4.6, 52.5], [-5.2, 51.8], [-3, 51.4], [-4.2, 51.1]]];
  const P = { Parijs: [2.35, 48.86], 'Le Puy': [3.88, 45.04], Berlijn: [13.4, 52.5], Portugal: [-8.6, 41.2], 'Pina de Ebro': [-.53, 41.49], Assisi: [12.6, 43.07], Solesmes: [-.3, 47.85], Marseille: [5.37, 43.3], Londen: [-.13, 51.5], Ashford: [.87, 51.15] };
  const J = [
    ['1909', 'Parijs', 'Een huis vol boeken', '', 'Simone Weil wordt op 3 februari geboren als dochter van een arts, in een Joodse familie die niet gelovig is. Haar broer André is drie jaar ouder en wordt een van de grote wiskundigen van de eeuw.'],
    ['1915', 'Parijs', 'Geen suiker', '6 jaar', 'Haar vader is als legerarts weg. Ze hoort dat soldaten aan het front geen suiker krijgen en wil die zelf ook niet meer. Het verhaal wordt vaak verteld als voorteken. Het is ook gewoon een kind dat iets oneerlijk vindt.'],
    ['1926', 'Parijs', 'De klas van Alain', '17 jaar', 'Op het lyceum Henri IV krijgt ze les van de filosoof Alain, die leert dat denken een oefening van de wil is. Ze gaat daarna naar de École normale supérieure, waar bijna geen vrouwen studeren, en schrijft een scriptie over Descartes.'],
    ['1931', 'Le Puy', 'Lerares en vakbondsvrouw', '22 jaar', 'Ze geeft filosofie op een meisjesschool en loopt mee in optochten van werklozen. Mijnwerkers in Saint-Étienne krijgen les van haar. Schoolbestuur en ouders vinden dat ongepast voor een lerares, en ze moet meer dan eens naar een andere school.'],
    ['1932', 'Berlijn', 'Kijken in Duitsland', '23 jaar', 'Een half jaar voor Hitler aan de macht komt, reist ze langs Duitse arbeiders. De arbeidersbeweging heeft miljoenen leden, maar communisten en socialisten bestrijden elkaar in plaats van Hitler. Volgens Weil staat ze daardoor machteloos. In 1934 schrijft ze waarom ook een revolutie nieuwe onderdrukking kan brengen.'],
    ['1934', 'Parijs', 'Aan de machine', '25 jaar', 'Op 4 december begint ze bij Alsthom als ongeschoold arbeidster. Daarna volgen een metaalfabriek in Boulogne-Billancourt en Renault. In augustus 1935 is het voorbij. Ze werkte er bij elkaar zo’n 24 weken. De rest van de tijd was ze ziek of zocht ze werk.'],
    ['1935', 'Portugal', 'Een processie bij de zee', '26 jaar', 'Uitgeput ziet ze vissersvrouwen zingend langs de boten lopen. Later schrijft ze dat ze daar begreep dat het christendom ‘bij uitstek de godsdienst van slaven’ is, en dat zij erbij hoorde.'],
    ['1936', 'Pina de Ebro', 'Kort aan het front', '27 jaar', 'In Spanje is een burgeroorlog begonnen: generaals onder wie Franco willen de linkse regering met geweld verdrijven. Weil is tegen oorlog, maar wil niet veilig thuisblijven terwijl anderen vechten. Ze sluit zich in Aragón aan bij anarchisten die tegen Franco vechten. Op 20 augustus stapt ze in een pan kokende olie. Haar ouders halen haar op. Wat ze over de oorlog hoort, laat haar niet meer los.'],
    ['1937', 'Assisi', 'Op de knieën', '28 jaar', 'In een kapelletje bij Assisi dwingt iets haar voor het eerst van haar leven te knielen. Een jaar later, in de abdij van Solesmes, luistert ze dagenlang naar gezang, dwars door haar hoofdpijn heen.'],
    ['1940', 'Marseille', 'Wachten op een schip', '31 jaar', 'Op de vlucht voor de bezetting vult ze schrift na schrift. Ze helpt vluchtelingen in kampen, werkt mee aan de druivenoogst en praat met pater Perrin over de doop. Een baan als lerares krijgt ze niet meer, vermoedelijk door de Jodenwetten. Haar stukken tekent ze met Émile Novis, de letters van haar eigen naam door elkaar, met een v in plaats van de w.'],
    ['1942', 'New York', 'Te ver weg', '33 jaar', 'Ze brengt haar ouders in veiligheid, maar krijgt spijt: ze vindt dat ze haar land in de steek laat. Op 10 november vaart ze zonder hen terug over de oceaan. In Londen sluit ze zich aan bij de Vrije Fransen, de beweging van generaal De Gaulle tegen de Duitse bezetter.'],
    ['1943', 'Londen', 'Achthonderd bladzijden', '34 jaar', 'Ze wil in bezet Frankrijk meevechten, maar krijgt een baan achter een bureau. In ongeveer vier maanden schrijft ze achthonderd bladzijden, over hoe Frankrijk na de oorlog verder moet en wat mensen elkaar verplicht zijn. In april wordt tuberculose vastgesteld. Op 24 augustus sterft ze in Ashford.']];
  const pd = 'publiek domein', C = 'https://commons.wikimedia.org/wiki/File:';
  /* foto bij een jaar: bestand, breedte, hoogte, alt, onderschrift, pagina op Commons */
  const F = {
    1915: ['meisje', 330, 463, 'Portret van een meisje met kort donker haar en een ernstige blik.', 'Simone Weil in 1921, twaalf jaar oud.', 'Simone_Weil_-_1921.jpg'],
    1936: ['spanje', 250, 358, 'Simone Weil in een donkere overall op straat, naast een boom.', 'In het uniform van de militie, 1936. Kameraden bleven uit de buurt als ze oefende: ze was erg bijziend.', 'SimoneWeil_(Spain).jpg'],
    1942: ['newyork', 500, 661, 'Portret van Simone Weil met kort donker haar, een ronde bril en een lichte kraag.', 'In New York, 1942.', 'Simone_Weil_(1909-1943)_portrait.png']
  };
  let n = 0;
  $('jaren').innerHTML = J.map((j, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}">${j[0]}</button>`).join('');
  const teken = zet('levenplaat', b => {
    const L0 = -10.5, B1 = 54.5, s1 = b / 26.5, s2 = s1 / 0.68, h = 15 * s2, x = l => (l - L0) * s1, y = l => (B1 - l) * s2, id = 'zee';
    let s = `<defs><clipPath id="${id}"><rect width="${b}" height="${h}" rx="6"/></clipPath></defs><g clip-path="url(#${id})">${veld(b, h, ['#a9c6f2', '#bcd5f6', '#9bbcee', '#c9dcf8', '#b3c4f1'], b < 560 ? 62 : 96, 19)}`;
    LAND.forEach((p, i) => { const d = 'M' + p.map(q => `${x(q[0]).toFixed(1)} ${y(q[1]).toFixed(1)}`).join('L') + 'Z'; s += `<clipPath id="land${i}"><path d="${d}"/></clipPath><g clip-path="url(#land${i})">${veld(b, h, ['#fdf6e4', '#f8ecd3', '#fffaf0', '#f3e6f2', '#fbf0dc'], b < 560 ? 70 : 104, 41 + i)}</g>${lood(d, 4)}`; });
    const plek = i => J[i][1] === 'New York' ? [18, y(49.6)] : [x(P[J[i][1]][0]), y(P[J[i][1]][1])];
    for (let i = 1; i <= n; i++) { const a = plek(i - 1), c = plek(i); s += lijn(...a, ...c, i === n ? ROOD : LOOD, i === n ? 5 : 2.5, i === n ? '' : '1 7'); }
    for (let i = 0; i < n; i++) s += steen(...plek(i), 6, '#8d7bd0', 2);
    const [px, py] = plek(n), r = px > b * 0.6; s += krans(px, py, 21) + steen(px, py, 8, ROOD);
    const w = Helder.wijd(J[n][1], 600) * 17 + 20, tx = r ? px - 26 - w : px + 26; s += glas(vier(tx, py - 16, w, 32), '#fffaf0', 3.5) + tekst(tx + 10, py + 6, J[n][1], { vet: 1, maat: 17 });
    return { h, s: s + '</g>', kaal: 1 };
  });
  function toon() {
    const j = J[n]; $('jaren').querySelectorAll('button').forEach((k, i) => k.setAttribute('aria-pressed', i === n));
    $('leven-tekst').innerHTML = `<h3>${j[2]}</h3><p class="leeftijd">${j[0]}, ${j[1]}${j[3] ? ', ' + j[3] : ''}</p><p>${j[4]}</p>`; $('leven-door').disabled = n === J.length - 1; teken();
    const f = F[j[0]], e = $('leven-foto'); e.hidden = !f; if (f) e.innerHTML = `<img src="foto/${f[0]}.jpg" width="${f[1]}" height="${f[2]}" alt="${f[3]}"><figcaption>${f[4]} Fotograaf onbekend, <a href="${C}${f[5]}" target="_blank" rel="noopener">Wikimedia Commons</a>, ${pd}, verkleind.</figcaption>`;
  }
  $('jaren').addEventListener('click', e => { const k = e.target.closest('button'); if (k) { n = +k.dataset.i; toon(); } });
  $('leven-door').addEventListener('click', () => { n = Math.min(J.length - 1, n + 1); toon(); }); toon();
})();
