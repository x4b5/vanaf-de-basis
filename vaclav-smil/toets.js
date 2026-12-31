/* Uitspraken nakijken, de telwijze, het glas en de boekenplank. */
(function () {
  'use strict';
  const { K, $, getal, vak, streep, tekst, doek, keuze, opnieuw } = T, S = Smil;
  const L = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const KEUS = { raak: 'Kwam uit', deels: 'Hangt ervan af', mis: 'Kwam niet uit' };
  const KAARTEN = [
    { jaar: '2008', zegt: 'Geen enkele nieuwe energiebron verovert in de komende tien jaar 20 tot 25 procent van zijn markt.', goed: 'raak', uit: `In 2020, twaalf jaar later, leverden zon en wind samen 9 procent van alle stroom in de wereld. Toen Smil dit schreef, waren er in Amerika plannen om alle stroom binnen tien jaar schoon te maken. Bronnen: ${L('https://acl.kaist.ac.kr/?p=154', 'Smil')}, ${L('https://www.pewresearch.org/short-reads/2026/07/20/how-global-energy-production-is-changing-in-6-charts/', 'Pew en Ember')}.` },
    { jaar: '2012', zegt: 'Als wind in 2025 vijftien procent van de Amerikaanse stroom levert, is dat een verbluffend succes.', goed: 'raak', uit: `Het werd ongeveer 10 procent. Zijn voorzichtigheid over wind klopte. Maar zonnepanelen, waar hij in hetzelfde stuk ook weinig van verwachtte, telden daar nog 7 procent bij op. Bronnen: ${L('https://spectrum.ieee.org/energy/renewables/a-skeptic-looks-at-alternative-energy', 'Smil')}, ${L('https://www.eia.gov/TODAYinEnergy/detail.php?id=67367', 'EIA')}. De aandelen zijn uitgerekend uit de aantallen kilowattuur.` },
    { jaar: '2014', zegt: 'Duurzame energie komt niet sneller op dan kolen, olie en gas vroeger.', goed: 'deels', uit: `Kijk je naar alle energie, dan staat hij sterk: alles wat duurzaam is behalve waterkracht was in 2025 nog geen 6 procent. Kijk je alleen naar stroom, dan niet. Zon en wind gingen daar in tien jaar van 5 naar 17 procent. Kolen deden over 5 naar 15 procent 25 jaar. Bronnen: ${L('https://www.scientificamerican.com/article/a-global-transition-to-renewable-energy-will-take-many-decades/', 'Smil')}, ${L('https://assets.kpmg.com/content/dam/kpmgsites/au/pdf/2026/statistical-review-of-world-energy.pdf', 'Energy Institute')}.` },
    { jaar: '2017', zegt: 'Trek je de lijn door, dan rijden er in 2025 wereldwijd ongeveer 32 miljoen elektrische auto’s.', goed: 'mis', uit: `Veel te laag. Eind 2025 reden er alleen al in China naar schatting 44 miljoen. Smil waarschuwde in dat stuk juist voor de hoge schattingen van anderen. Het Internationaal Energieagentschap zat met 40 tot 70 miljoen dichter bij de waarheid. Bronnen: ${L('https://spectrum.ieee.org/transportation/advanced-cars/electric-vehicles-arent-taking-over-our-roads-as-fast-as-hype-artists-claim', 'Smil')}, ${L('https://www.iea.org/reports/global-ev-outlook-2026/trends-in-electric-cars', 'IEA')}.` }
  ];
  const gedaan = {}, el = $('kaarten');
  el.insertAdjacentHTML('afterbegin', KAARTEN.map((k, i) => `<article class="kaart" data-i="${i}"><p class="jaar">Smil in ${k.jaar}</p><p>${k.zegt}</p><div class="knoppen">${Object.entries(KEUS).map(([s, n]) => `<button type="button" data-s="${s}">${n}</button>`).join('')}</div><div class="na" aria-live="polite"></div></article>`).join(''));
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-s]'); if (!b) return; const kaart = b.closest('.kaart'), i = kaart.dataset.i, k = KAARTEN[i]; if (gedaan[i] !== undefined) return; gedaan[i] = b.dataset.s === k.goed;
    kaart.querySelectorAll('[data-s]').forEach(q => { q.disabled = true; q.setAttribute('aria-pressed', q === b); if (q.dataset.s === k.goed) q.classList.add('juist'); });
    kaart.querySelector('.na').innerHTML = `<p class="oordeel">${gedaan[i] ? 'Goed gezien.' : 'Ons oordeel is anders'}${gedaan[i] ? '' : `: ${KEUS[k.goed].toLowerCase()}.`}</p><p>${k.uit}</p>`;
    const n = Object.keys(gedaan).length; $('kaart-tekst').textContent = n === 4 ? 'Twee keer raak, één keer mis, en één keer hangt het af van wat je telt. Zijn vuistregel dat grote dingen traag gaan, werkt vaak. Bij producten die in grote aantallen uit de fabriek komen, zoals zonnepanelen en elektrische auto’s, schatte hij de groei te laag in.' : `${n} van de 4 bekeken.`;
  });

  let brandstof = false;
  function tel() {
    const r = S.telwijze(brandstof), svg = $('p-tel'), b = doek(svg, 128), w = b - 4, d = r.deel * w;
    svg.innerHTML = vak(2, 40, w, 56, K.licht, 4, 2) + vak(2, 40, d, 56, K.wind) + tekst(2, 26, `Zon en wind: ${getal(r.deel * 100, 1)}%`, { aan: 'start', vet: 600, maat: 18 }) + tekst(b - 4, 120, 'Alle energie in de wereld, 2025', { aan: 'end' });
    $('tel-tekst').textContent = brandstof ? `Zo tellen veel critici. Een centrale op kolen of gas maakt van 100 eenheden brandstof er ongeveer 41 stroom. De rest wordt afvalwarmte. Elke eenheid zonnestroom spaart dus ruim twee eenheden brandstof uit.` : `Een kilowattuur zonnestroom telt als één kilowattuur, en kolen tellen mee met alle warmte die door de schoorsteen gaat. Zo rekent het Energy Institute nu, en zo lijken zon en wind klein.`;
  }
  keuze($('telwijze'), { direct: 'Tel de stroom', brandstof: 'Tel de brandstof die je uitspaart' }, 'direct', k => { brandstof = k === 'brandstof'; tel(); }); opnieuw(tel);

  function glas() {
    const t = Number($('buiten').value), svg = $('p-glas'), b = doek(svg, 236), max = S.verlies('enkel', 20, -15), L = b < 480 ? 0 : 232, uit = [];
    Object.entries(S.GLAS).forEach(([k, g], i) => { const w = S.verlies(k, 20, t), y = i * 58, smal = !L, br = w / max * (b - L - 96); uit.push(smal ? tekst(0, y + 16, `${g.naam}`, { aan: 'start', vet: 600, maat: 15 }) : tekst(0, y + 32, g.naam, { aan: 'start', vet: 600, maat: 15.5 }), vak(L, y + (smal ? 22 : 10), Math.max(2, br), smal ? 24 : 34, K.diesel, 3), tekst(L + br + 8, y + (smal ? 40 : 33), getal(Math.round(w / 10) * 10) + ' watt', { aan: 'start' })); });
    svg.innerHTML = uit.join(''); $('o-buiten').textContent = `${getal(t)} °C`.replace('-', '−'); const a = S.verlies('enkel', 20, t), c = S.verlies('triple', 20, t);
    $('glas-tekst').textContent = t >= 20 ? 'Buiten is het even warm als binnen, dus er lekt door geen enkel raam warmte weg.' : `Door 20 vierkante meter enkel glas lekt nu ${getal(a / 1000, 1)} kilowatt weg, de hele dag door. Bij drievoudig glas is dat ${getal(c / 1000, 1)}. Het verschil hoeft je verwarming niet te leveren.`;
  }
  $('buiten').addEventListener('input', glas); opnieuw(glas);

  const BOEKEN = [
    ['Enriching the Earth', 2001, '#8fd0c4', 'Over de uitvinding van kunstmest door Fritz Haber en Carl Bosch, en wat die met het aantal mensen deed. Lees dit als je na de proef met kunstmest wilt weten hoe die uitvinding tot stand kwam.', 250],
    ['Power Density', 2015, '#f5c542', 'Een heel boek over één maat: watt per vierkante meter. Droog en vol tabellen. De vergelijking van energiebronnen bij ‘Hoeveel land kost een stopcontact?’ gaat over deze maat.', 215],
    ['Energy and Civilization', 2017, '#e79a55', 'De geschiedenis van de mens als geschiedenis van energie, van jagers en ploegossen tot turbines. Zijn hoofdwerk volgens veel lezers.', 300],
    ['Growth', 2019, '#a8cf8e', 'Hoe dingen groeien: bacteriën, bomen, steden, rijken. Bijna alles volgt een S-kromme, en zijn slot is dat ook de economie niet eeuwig kan groeien.', 290],
    ['Numbers Don’t Lie', 2020, '#f0a5c0', 'Tientallen korte stukken, elk rond een paar getallen. De makkelijkste ingang, ook in het Nederlands: Cijfers liegen niet.', 230],
    ['How the World Really Works', 2022, '#ffd9a0', 'Zijn bekendste overzicht. De diesel in je eten en de vier pijlers komen hieruit. Wil je er één lezen, neem dan deze.', 285],
    ['Invention and Innovation', 2023, '#c3b4e6', 'Over uitvindingen die tegenvielen, zoals benzine met lood, de koelgassen die de ozonlaag aantastten (cfk’s) en de zeppelin. Een rem op te veel vertrouwen in de volgende doorbraak.', 260],
    ['How to Feed the World', 2024, '#b9dc8f', 'Kunnen we iedereen voeden? Volgens Smil is de verdeling het probleem en gaat er te veel verloren. Hij wil minder verspilling en rekent niet op kweekvlees.', 265],
    ['Speed', 2025, '#9cc9ea', 'Over snelheid, van evolutie tot straalvliegtuigen, en wat die ons kost. In 2026 ook in Amerika verschenen.', 210],
    ['Numbers Tell Stories', 2026, '#ffb38a', 'Zijn nieuwste boek, sinds oktober 2026 te koop. Weer korte stukken over wat getallen laten zien. Meer weten we er nog niet over, dus een langere samenvatting ontbreekt hier.', 270]
  ];
  const plank = $('plank'); plank.innerHTML = BOEKEN.map((q, i) => `<button type="button" data-b="${i}" style="background:${q[2]};height:${q[4]}px" aria-label="${q[0]}, ${q[1]}">${q[0]}</button>`).join('');
  const kies = i => { [...plank.children].forEach((b, n) => b.setAttribute('aria-pressed', n === i)); $('boek-naam').textContent = `${BOEKEN[i][0]} (${BOEKEN[i][1]})`; $('boek-tekst').textContent = BOEKEN[i][3]; };
  plank.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) kies(Number(b.dataset.b)); }); kies(5);
})();
