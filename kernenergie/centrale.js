/* Halte 2: de kerncentrale van binnen, met regelstaven, een noodstop en koeling die kan uitvallen. De tekening bestaat uit twee gebouwen:
   op een breed scherm staan ze naast elkaar, op een telefoon onder elkaar. Vermogens zijn die van Borssele. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), { bordje, f1 } = window.Helder, svg = $('centrale');
  const T = 'var(--ti)', HEET = '#ef4b32', LAUW = '#ff9f8c', KOEL = '#2aa7e8', STOOM = '#8fa3c9', STROOM = '#8a4fe0', BETON = '#cfd6e0', LICHT = '#eef2f7';
  const WARMTE = 1366, STROOM_MAX = 485; // megawatt: warmte in de reactor en stroom op de lijn
  /* Nawarmte als deel van het volle vermogen, op vaste momenten na de noodstop */
  const NA = [['meteen na de stop', 0.065], ['een uur later', 0.015], ['een dag later', 0.004], ['een week later', 0.002]];
  let gestopt = false, gekozen = 0;

  const vak = (x, y, b, h, vul, r = 0, dik = 3) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}" fill="${vul}" stroke="${T}" stroke-width="${dik}"/>`;
  const pad = (d, vul, dik = 3) => `<path d="${d}" fill="${vul}" stroke="${T}" stroke-width="${dik}" stroke-linejoin="round"/>`;
  const buis = (d, kleur, loop, dik = 18) => `<path class="buis" d="${d}" stroke="${T}" stroke-width="${dik + 6}"/><path class="buis" d="${d}" stroke="${kleur}" stroke-width="${dik}"/><path class="loop ${loop}" d="${d}"/>`;

  function reactorgebouw() {
    let s = pad('M40 480V262A250 232 0 0 1 540 262V480Z', BETON) + pad('M66 480V264A224 206 0 0 1 514 264V480Z', LICHT, 2);
    // het bad met gebruikte splijtstof
    s += vak(80, 352, 66, 110, '#bfe6fb', 4) + `<path d="M83 366h60v93h-60Z" fill="#7fd0f7"/>` + [92, 108, 124].map(x => vak(x, 402, 10, 52, '#ff9d3c', 2, 2)).join('');
    // hoofdkring: van het vat naar de stoomgenerator en via de pomp terug
    s += buis('M262 292H382V262Q382 214 407 214T432 262V426H262', HEET, 'a') + `<path class="buis" d="M432 300V426H262" stroke="${LAUW}" stroke-width="18"/><path class="loop a" d="M432 300V426H262"/>`;
    // reactorvat
    s += pad('M176 262Q176 222 220 222T264 262V424Q264 462 220 462T176 424Z', '#9aa7ba') + `<path id="vatwater" d="M187 264Q187 233 220 233T253 264V422Q253 451 220 451T187 422Z" fill="#ffc3b6"/><clipPath id="k-vat"><path d="M187 264Q187 233 220 233T253 264V422Q253 451 220 451T187 422Z"/></clipPath><g clip-path="url(#k-vat)"><rect id="droog" x="180" y="200" width="80" height="0" fill="#fff"/></g>`;
    s += '<g id="kern-g">' + [193, 206, 219, 232].map(x => `<rect x="${x}" y="336" width="8" height="88" rx="2" fill="#ff7a1a" stroke="${T}" stroke-width="1.6"/>`).join('') + '</g>';
    s += `<g id="staven-g">${[201.5, 214.5, 227.5, 240.5].map(x => `<rect x="${x - 1}" y="190" width="5" height="146" rx="2" fill="${T}"/>`).join('')}<rect x="196" y="180" width="52" height="12" rx="3" fill="${T}"/></g>`;
    // stoomgenerator over de buis heen, doorzichtig
    s += `<path d="M352 250Q352 172 407 172T462 250V352Q462 384 407 384T352 352Z" fill="${STOOM}" fill-opacity=".3" stroke="${T}" stroke-width="3"/>`;
    s += `<g><circle cx="330" cy="426" r="24" fill="#fff" stroke="${T}" stroke-width="3"/><path class="draait p" d="M330 408v36M312 426h36" stroke="${T}" stroke-width="6" stroke-linecap="round"/></g>`;
    return s;
  }
  function turbinehal() {
    let s = `<path d="M400 428H620V560H400Z" fill="#a7dbf6"/><path d="M400 440q18 -10 37 0t37 0t37 0t37 0t37 0t37 0" fill="none" stroke="${KOEL}" stroke-width="4"/>`;
    s += pad('M14 480V170L200 130L386 170V480Z', LICHT);
    s += buis('M560 470H410V362H96V400H410V500H560', KOEL, 'c', 14);
    s += `<path d="M76 326H232V430H76Z" fill="${STOOM}" fill-opacity=".28" stroke="${T}" stroke-width="3"/>`;
    s += `<path d="M130 248H330" stroke="${T}" stroke-width="10"/>` + pad('M154 232L96 204V292L154 264Z', '#fff') + pad('M154 232L212 204V292L154 264Z', '#fff') + `<g class="draait t blad"><path d="M112 212v72M128 220v56M180 220v56M196 212v72" stroke="${STOOM}" stroke-width="6"/></g>` + pad('M126 296h56v30h-56Z', STOOM);
    s += vak(262, 210, 96, 76, '#d9c6fa', 8) + `<path d="M314 222l-20 28h16l-6 26l22 -32h-16Z" fill="${STROOM}" stroke="${T}" stroke-width="2"/>`;
    s += `<g id="draad"><path d="M358 230H430L476 178" fill="none" stroke="${STROOM}" stroke-width="7"/></g>` + `<path d="M500 420L520 130L540 420M508 320L536 250M532 320L506 250M511 250h20M476 178H564M488 222H552" fill="none" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` + pad('M486 420h68v14h-68Z', BETON);
    return s;
  }

  let vorm = '';
  function bouw() {
    const smal = svg.clientWidth < 700, soort = smal ? 's' : 'b';
    if (soort === vorm) return; vorm = soort;
    const bx = smal ? 0 : 590, by = smal ? 560 : 0, w = smal ? 600 : 1200, h = smal ? 1090 : 540;
    const heen = smal ? `M407 172V120H570V640H154V${by + 214}` : `M407 172V96H${bx + 154}V214`;
    const terug = smal ? `M76 ${by + 400}H36V600H556V340H462` : `M${bx + 76} 400H556V340H462`;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = `<rect width="${w}" height="${h}" fill="#dff1fb"/><path d="M0 480H${w}V540H0Z" fill="#c9b48f"/>` + (smal ? `<path d="M0 540H600V560H0Z" fill="#c9b48f"/><path d="M0 1040H600V1090H0Z" fill="#c9b48f"/>` : '') +
      reactorgebouw() + `<g transform="translate(${bx} ${by})">${turbinehal()}</g>` + buis(terug, KOEL, 'b', 12) + buis(heen, STOOM, 'b', 14) + '<g id="c-labels"></g>';
  }

  const DELEN = [
    { naam: 'Splijtstof', bij: [150, 316], naar: [196, 372], tekst: 'De tabletten zitten gestapeld in dunne buizen van een zirkoniumlegering. Borssele heeft 121 bundels van 205 buizen. Een tablet blijft ongeveer vijf jaar in de kern.' },
    { naam: 'Regelstaven', bij: [150, 150], naar: [196, 186], tekst: 'Ze nemen neutronen op. In Borssele hangen ze boven de kern aan elektromagneten. Valt de stroom uit, dan laten de magneten los en vallen de staven er vanzelf in.' },
    { naam: 'Water onder druk', bij: [310, 340], naar: [310, 293], tekst: 'Dit water is ruim 300 graden, maar kookt niet: de druk is 155 keer die van de buitenlucht. Het blijft in zijn eigen kring en komt nooit buiten het gebouw.' },
    { naam: 'Stoomgenerator', bij: [470, 210], naar: [444, 230], links: false, tekst: 'Het hete water uit de reactor loopt door duizenden dunne buizen. Daaromheen kookt ander water. De warmte gaat over, maar de twee kringen mengen niet.' },
    { naam: 'Turbine', b: true, bij: [60, 190], naar: [112, 226], tekst: 'De stoom zet uit en drijft de schoepen aan. Vanaf hier werkt een kerncentrale net als een kolencentrale.' },
    { naam: 'Generator', b: true, bij: [250, 180], naar: [290, 214], tekst: 'Een draaiende magneet wekt spanning op in koperen spoelen.' },
    { naam: 'Condensor', b: true, bij: [258, 452], naar: [214, 420], tekst: 'Hier condenseert de stoom tot water en begint de kringloop opnieuw. Borssele koelt met water uit de Westerschelde. Ongeveer een derde van de warmte wordt stroom. De rest gaat met dit water weg.' },
    { naam: 'Splijtstofbad', bij: [52, 510], naar: [112, 440], tekst: 'Gebruikte splijtstof geeft nog lang warmte en sterke straling af. Hij staat daarom jaren onder water, dat zowel koelt als afschermt.' },
    { naam: 'Dikke wand', bij: [64, 100], naar: [98, 164], tekst: 'Een stalen bol met een betonnen koepel eromheen. Bij een ongeluk moet dit omhulsel de radioactieve stoffen binnenhouden. In Tsjernobyl ontbrak zo\'n gebouw.' }
  ];
  function toon() {
    bouw();
    const smal = vorm === 's', schaal = (svg.clientWidth || 1200) / (smal ? 600 : 1200), maat = Math.max(16, 14.5 / schaal);
    const staven = Number($('c-staven').value), deel = gestopt ? 0 : 1 - staven / 100, koelt = $('koeling').checked, na = NA[Number($('na').value)];
    const warmte = gestopt ? WARMTE * na[1] : WARMTE * Math.max(deel, NA[0][1]);
    const stroom = gestopt || !koelt ? 0 : deel < 0.15 ? 0 : STROOM_MAX * deel;
    svg.classList.toggle('stil', !koelt); svg.classList.toggle('geenstoom', stroom === 0);
    svg.style.setProperty('--tempo', f1(0.7 + (1 - deel) * 1.4) + 's');
    const diep = gestopt ? 88 : staven / 100 * 88;
    svg.querySelector('#staven-g').style.transform = `translateY(${diep}px)`;
    svg.querySelector('#kern-g').style.filter = deel > 0.02 ? `drop-shadow(0 0 ${f1(4 + deel * 10)}px #ff7a1a)` : '';
    svg.querySelector('#draad').style.opacity = stroom ? 1 : 0.25;
    // Zonder koeling verdampt het water. Na een week staat de kern in deze tekening grotendeels droog.
    const peil = koelt ? 0 : gestopt ? [40, 150, 215, 235][Number($('na').value)] : 90;
    svg.querySelector('#droog').setAttribute('height', peil);
    svg.querySelector('#c-labels').innerHTML = DELEN.map((d, i) => { const dx = d.b && !smal ? 590 : 0, dy = d.b && smal ? 560 : 0; return bordje({ x: d.bij[0] + dx, y: d.bij[1] + dy, n: i + 1, naam: smal ? '' : d.naam, naar: [d.naar[0] + dx, d.naar[1] + dy + (i === 1 ? diep : 0)], maat, aan: gekozen === i + 1 }); }).join('');
    $('o-staven').textContent = gestopt ? 'helemaal erin' : staven + '% erin'; $('c-staven').disabled = gestopt;
    $('m-warmte').textContent = getal(warmte) + ' MW'; $('m-stroom').textContent = getal(stroom) + ' MW';
    $('m-huizen').textContent = stroom ? getal(Math.round(stroom * 8760 / 2.5 / 1000 / 10) * 10) + '.000' : '0';
    $('stop').textContent = gestopt ? 'Start opnieuw' : 'Noodstop';
    $('na-vak').hidden = !gestopt; $('o-na').textContent = na[0];
    $('c-tekst').textContent = !gestopt
      ? (!koelt && deel === 0 ? 'De kettingreactie is uit, maar de pompen staan stil. De nawarmte wordt niet afgevoerd, zodat het water begint te koken.' : !koelt ? 'De pompen staan stil terwijl de reactor draait. In een echte centrale volgt nu automatisch een noodstop.' : deel === 0 ? 'Alle staven zitten erin en de kettingreactie is uit. De splijtstof geeft nog nawarmte. Druk op de noodstop om te zien hoe die in de uren en dagen daarna afneemt.' : deel < 0.15 ? 'De reactor geeft nu te weinig warmte om de turbine stroom te laten maken.' : 'De centrale draait. Met de staven regel je het vermogen.')
      : koelt ? `De kettingreactie stopt binnen enkele seconden. Toch produceert de kern ${na[0]} nog ${getal(warmte)} megawatt warmte. Zolang de pompen draaien, wordt die afgevoerd.`
      : ['De pompen vallen uit, maar de kern gaat door met verwarmen. Het water begint te koken.', 'Er verdampt meer dan 30.000 liter per uur. Zonder nieuw water komt de kern bloot te liggen.', 'De splijtstof staat droog en smelt. Dit gebeurde in 2011 in Fukushima.', 'Ook na een week moet de splijtstof nog gekoeld worden. Daarom heeft een centrale meerdere koelsystemen, zodat er bij een storing altijd een ander overblijft.'][Number($('na').value)];
    $('ketels').textContent = gestopt ? `De splijtstof geeft nu ${(na[1] * 100).toLocaleString('nl-NL')}% van de warmte bij vol vermogen.` : '';
    $('deel-tekst').innerHTML = gekozen ? `<b>${DELEN[gekozen - 1].naam}.</b> ${DELEN[gekozen - 1].tekst}` : 'Klik op een cijfer om te zien wat een onderdeel doet.';
    document.querySelectorAll('#deel-lijst button').forEach((k, i) => k.setAttribute('aria-pressed', gekozen === i + 1));
  }
  const getal = x => (x < 10 ? Math.round(x * 10) / 10 : Math.round(x)).toLocaleString('nl-NL');
  $('deel-lijst').innerHTML = DELEN.map((d, i) => `<button type="button" aria-pressed="false" data-cijfer="${i + 1}"><b>${i + 1}</b>${d.naam}</button>`).join('');
  for (const id of ['centrale', 'deel-lijst']) $(id).addEventListener('click', e => { const k = e.target.closest('[data-cijfer]'); if (k) { gekozen = Number(k.dataset.cijfer); toon(); } });
  $('stop').addEventListener('click', () => { gestopt = !gestopt; if (!gestopt) { $('koeling').checked = true; $('c-staven').value = 0; } $('na').value = 0; toon(); });
  for (const id of ['c-staven', 'na', 'koeling']) $(id).addEventListener('input', toon);
  for (const e of ['resize', 'load']) window.addEventListener(e, toon);
  toon();
})();
