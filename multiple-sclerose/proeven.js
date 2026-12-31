/* De proefjes van Noors verhaal: de weken na een schub, het bewijs voor de arts, duizend mensen, de reserve en een dag met punten.
   Getallen die niet uit onderzoek komen maar zijn verzonnen om iets te laten zien, staan hieronder bij elkaar en worden op de pagina zo genoemd. */
(function () {
  'use strict';
  const { reeks, f1 } = window.Helder, { maak, PLEKKEN, SCENES, pad, rond, INKT, ROOD } = window.Lichaam;
  const $ = id => document.getElementById(id), ja = (k, a) => k.setAttribute('aria-pressed', a);

  /* ---------- zoekvragen ---------- */
  maak($('zoek-1'), { zoek: 'oogzenuw', vraag: '<h2>Noor, 29 jaar: één oog wordt wazig</h2><p>In een week verslechtert het zicht in haar linkeroog. Rood lijkt fletser en kijken naar opzij doet pijn. Het andere oog werkt normaal.</p><p><b>Welk onderdeel past bij deze klachten?</b></p>',
    leeg: 'Kies een onderdeel. Bij elke plaats horen andere klachten.', goed: 'Het oog zelf is gezond. De zenuw tussen oog en hersenen is ontstoken: een neuritis optica. Ook de andere plaatsen kunnen bij MS ontstoken raken.' });
  maak($('zoek-2'), { zoek: 'ruggenmerg', vraag: '<p>Noor is nu 31. Haar benen tintelen sinds vijf dagen. Het begon in haar voeten en reikt nu tot haar middel. Boven haar middel voelt alles normaal.</p><p><b>Waar zit de nieuwe plek?</b></p>',
    leeg: 'Let op de grens bij het middel, en op het feit dat beide benen meedoen.', goed: 'In het ruggenmerg liggen de banen van beide benen dicht bij elkaar. Eén ontstoken plek raakt ze samen, tot aan een duidelijke grens op de romp.' });

  /* ---------- de weken na een schub ---------- */
  const dag = $('dag'), kuur = $('kuur');
  // hoe wazig: 0 is scherp, 1 is het ergst. Een week erger, daarna in ongeveer zes weken beter; met een kuur sneller, met hetzelfde eind.
  const REST = .08, wazig = d => { const top = 8, traag = kuur.checked ? 7 : 13; return d < top ? .5 - .5 * Math.cos(Math.PI * d / top) : REST + (1 - REST) * Math.exp(-Math.pow((d - top) / traag, 1.35)); };
  const cel = (x, y, r, k) => rond(x, y, r, k, 2.5) + rond(x - r * .15, y, r * .5, 'rgb(46 26 71 / .35)');
  function schub() {
    const d = Number(dag.value), w = wazig(d), vuur = d < 8 ? w : Math.max(0, (w - REST) / (1 - REST)), herstel = Math.max(0, Math.min(1, (d - 14) / 36)), dicht = vuur < .12;
    $('o-dag').textContent = 'Dag ' + d; $('schub-zicht').innerHTML = SCENES.oogzenuw(w);
    let s = '<rect width="560" height="340" fill="#fff7ea"/>' + pad('M0 0H560V92H0Z', '#ffd0cf') + reeks(7, i => cel(30 + i * 86 + (d * 9) % 86, 30 + (i % 2) * 26, 10, '#ff8c8c'));
    // vaatwand met een opening zolang de ontsteking duurt
    const g = 34 * Math.min(1, vuur * 2);
    s += pad(`M0 98H${280 - g}M${280 + g} 98H560`, 'none', 14, INKT) + pad(`M0 98H${280 - g}M${280 + g} 98H560`, 'none', 8, '#f48a9a');
    // de zenuwvezel
    s += pad('M0 262H560', 'none', 30, INKT) + pad('M0 262H560', 'none', 25, '#cfe6ff');
    const mouw = (x, b, dik, op = 1) => `<g opacity="${op}">` + pad(`M${x} ${262 - 13 - dik}h${b}q8 0 8 8v${dik - 8 > 0 ? dik - 8 : 0}h${-b - 16}v${dik - 8 > 0 ? -(dik - 8) : 0}q0 -8 8 -8ZM${x - 8} ${262 + 13}h${b + 16}v${dik - 8 > 0 ? dik - 8 : 0}q0 8 -8 8h${-b}q-8 0 -8 -8Z`, '#ffd24d', 2.5) + '</g>';
    s += mouw(22, 120, 30) + mouw(418, 120, 30);
    const over = d < 8 ? 1 - w : 0;
    s += over > .15 ? mouw(176, 206, 10 + 20 * over) : '';
    if (herstel > .05) s += mouw(176, 206, 8 + 6 * herstel, f1(.35 + .65 * herstel));
    // afweercellen
    const n = Math.round(vuur * 9);
    s += reeks(n, i => { const x = 196 + (i * 71) % 180, y = 150 + (i * 43) % 70; return cel(x, y, 15, i % 3 ? '#e3264a' : '#ff9d45'); }) + (vuur > .3 ? cel(280, 100, 14, '#e3264a') : '');
    s += `<text x="16" y="82" style="font-weight:600">Bloedvat</text><text x="16" y="324" style="font-weight:600">Oogzenuw, één axon</text>`;
    s += n ? '<text x="544" y="324" text-anchor="end" style="font-weight:600">Rood en oranje: afweercellen</text>' : herstel > .3 ? '<text x="544" y="324" text-anchor="end" style="font-weight:600">Nieuw, dunner myeline</text>' : '';
    $('schub-binnen').innerHTML = s;
    const X = t => 10 + t / 70 * 540, Y = v => 104 - v * 88;
    $('schub-lijn').innerHTML = pad(`M10 104${reeks(71, i => `L${f1(X(i))} ${f1(Y(wazig(i)))}`)}L550 104Z`, '#ffc58c') + pad(reeks(71, i => `${i ? 'L' : 'M'}${f1(X(i))} ${f1(Y(wazig(i)))}`), 'none', 4, ROOD) + rond(X(d), Y(w), 9, '#ffe14d', 3) + '<text x="550" y="22" text-anchor="end" style="font-weight:600">Hoe wazig Noor ziet</text>';
    $('schub-tekst').textContent = d < 2 ? 'De ontsteking begint. De klachten zijn nog gering.' : d < 8 ? 'Afweercellen passeren de vaatwand en breken het myeline af. Het zicht neemt dagelijks af.' : d < 14 ? 'Rond dag 8 ziet Noor het slechtst. Daarna neemt de ontsteking langzaam af en wordt het beeld weer scherper.' : dicht ? 'De ontsteking is verdwenen. Het nieuwe myeline is dunner dan het oude. Het zicht is grotendeels terug, maar niet altijd helemaal.' : 'De vaatwand sluit en de zwelling neemt af. Er ontstaat nieuw myeline, en de hersenen passen zich aan het zwakkere signaal aan.';
  }
  dag.addEventListener('input', schub); kuur.addEventListener('change', schub); schub();

  /* ---------- het bewijs, sterk vereenvoudigd naar de criteria van 2024 ---------- */
  const bewijs = { tijd: false, vocht: false };
  let gekozen = [];
  function oordeel() {
    const n = new Set(gekozen.map(p => p === 'kleine' ? 'hersenstam' : p)).size, uit = $('oordeel');
    const [kop, t] = n === 0 ? ['Nog geen bewijs', 'Geef in het hoofd aan waar de scan een plek toont.']
      : n === 1 ? ['Meestal niet genoeg', 'Eén plaats kan ook een eenmalige ontsteking zijn. Alleen met extra, strenge MRI-kenmerken is de diagnose dan mogelijk. De hersenstam en de kleine hersenen tellen samen als één plaats.']
      : n >= 4 ? ['Dit past bij MS', 'Vier of vijf plaatsen vormen zo’n typisch patroon dat een tweede moment niet nodig is. Dat is nieuw sinds 2024.']
      : bewijs.tijd || bewijs.vocht ? ['Dit past bij MS', bewijs.tijd ? 'Er is schade op verschillende plaatsen en op verschillende momenten. Dat is van oudsher de basis voor de diagnose.' : 'Er is schade op verschillende plaatsen, en het hersenvocht laat zien dat de afweer binnen het zenuwstelsel actief is. Volgens de regels hoeft een tweede moment dan niet te worden aangetoond.']
      : ['Nog niet rond', 'Er is schade op genoeg verschillende plaatsen. Er ontbreekt nog bewijs dat de schade op verschillende momenten ontstond, of een ander aanvullend kenmerk.'];
    uit.innerHTML = `<p class="kopje">${kop}</p><p>${t}</p>`; uit.classList.toggle('ja', kop === 'Dit past bij MS');
  }
  maak($('bewijs-hoofd'), { meer: true, leeg: 'Tik een plaats aan of uit.', na: a => { gekozen = a; oordeel(); } });
  ['tijd', 'vocht'].forEach(k => $('b-' + k).addEventListener('change', e => { bewijs[k] = e.target.checked; oordeel(); }));

  /* ---------- duizend mensen ---------- */
  const GROEP = {
    virus: { n: 950, kleur: '#8f6fd1', t: '<b>950 van de 1.000</b> volwassenen dragen het epstein-barrvirus bij zich, de veroorzaker van pfeiffer. Meestal merk je daar niets van.' },
    iedereen: { n: 2, kleur: ROOD, t: '<b>2 van de 1.000</b> mensen in Nederland hebben MS. Vrijwel iedereen draagt het virus, en vrijwel niemand krijgt MS.' },
    ouder: { n: 30, kleur: ROOD, t: '<b>20 tot 40 van de 1.000</b> kinderen van een ouder met MS krijgen het zelf ook. Er staan er hier 30. De andere 970 krijgen het niet.' },
    tweeling: { n: 200, kleur: ROOD, t: '<b>200 van de 1.000</b> mensen met een eeneiige tweelingbroer of -zus met MS krijgen het zelf ook. Het DNA is vrijwel gelijk, en toch krijgt 4 van de 5 het niet. Aanleg alleen verklaart MS dus niet.' }
  };
  const volg = Array.from({ length: 1000 }, (_, i) => i); { let z = 11; for (let i = 999; i; i--) { z = z * 16807 % 2147483647; const j = z % (i + 1); [volg[i], volg[j]] = [volg[j], volg[i]]; } }
  let groep = 'virus';
  function mensen() {
    const svg = $('mensen'), kol = svg.clientWidth < 560 ? 25 : 50, m = 22, g = GROEP[groep], rood = new Set(volg.slice(0, g.n));
    svg.setAttribute('viewBox', `0 0 ${kol * m} ${1000 / kol * m}`);
    svg.innerHTML = reeks(1000, i => { const x = i % kol * m + 11, y = Math.floor(i / kol) * m + 11, k = rood.has(i) ? g.kleur : '#dccbe0'; return `<circle cx="${x}" cy="${y}" r="7" fill="${k}"/>`; }) +
      (g.n === 2 ? volg.slice(0, 2).map(i => rond(i % kol * m + 11, Math.floor(i / kol) * m + 11, 17, 'none', 3.5, ROOD)).join('') : '');
    $('mensen-tekst').innerHTML = g.t;
    document.querySelectorAll('[data-groep]').forEach(k => ja(k, k.dataset.groep === groep));
  }
  document.querySelectorAll('[data-groep]').forEach(k => k.addEventListener('click', () => { groep = k.dataset.groep; mensen(); }));

  /* ---------- de reserve: een getekend voorbeeld, geen voorspelling ---------- */
  const JAREN = 35, MOMENT = [0, 2, 3.2, 5, 6.1, 7.8, 9, 10.7, 12, 14.2, 16, 18.5, 21, 24]; // de aanvallen zonder rem
  const PER_AANVAL = 5, STIL = 1.6, REM = { geen: [1, 1], gewoon: [.55, .85], sterk: [.2, .65] }; // [deel van de aanvallen, deel van de stille schade] dat overblijft
  let rem = 'geen';
  function loop() {
    const start = Number($('begin').value), [a, stil] = REM[rem], punt = [], schubs = []; let over = 100, teller = 0;
    for (let q = 0; q <= JAREN * 4; q++) {
      const j = q / 4, aan = rem !== 'geen' && j >= start; punt.push([j, over]);
      MOMENT.forEach(m => { if (m >= j && m < j + .25) { teller += aan ? a : 1; if (teller >= 1) { teller -= 1; schubs.push(j); over -= PER_AANVAL; } } });
      over = Math.max(0, over - STIL * (aan ? stil : 1) / 4);
    }
    return { punt, schubs, start };
  }
  const DREMPEL = 45;
  function reserve() {
    const svg = $('reserve'), smal = svg.clientWidth < 620, B = smal ? 620 : 1100, H = smal ? 520 : 460, L = 20, R = B - 20, T = 56, O = H - 74;
    const { punt, schubs, start } = loop(), X = j => L + j / JAREN * (R - L), Y = v => O - v / 100 * (O - T), D = Y(DREMPEL);
    const lijn = punt.map(([j, v], i) => `${i ? 'L' : 'M'}${f1(X(j))} ${f1(Y(v))}`).join(''), door = punt.find(([, v]) => v < DREMPEL), m = smal ? 23 : 17, tk = (x, y, t, a = 'start', k = '') => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${a}" style="font-size:${m}px;font-weight:600;${k}">${t}</text>`;
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`);
    let s = `<rect width="${B}" height="${H}" fill="#fff"/><rect x="${L}" y="${f1(D)}" width="${R - L}" height="${f1(O - D)}" fill="#ffe0e4"/>`;
    s += pad(`${lijn}L${R} ${O}L${L} ${O}Z`, '#a9d0fb') + (door ? `<clipPath id="r-onder"><rect x="${f1(X(door[0]))}" y="${f1(D)}" width="${B}" height="${H}"/></clipPath><g clip-path="url(#r-onder)">${pad(`M${f1(X(door[0]))} ${f1(D)}H${R}V${O}H${f1(X(door[0]))}Z`, '#f58a9c')}${pad(`${lijn}L${R} ${O}L${L} ${O}Z`, '#a9d0fb')}</g>` : '');
    s += pad(lijn, 'none', 5, '#1f6fe0') + pad(`M${L} ${f1(D)}H${R}`, 'none', 3, ROOD, 'stroke-dasharray="9 8"');
    if (rem !== 'geen') s += pad(`M${f1(X(start))} ${T - 14}V${O}`, 'none', 3, INKT) + tk(X(start) + (start > 17 ? -8 : 8), T - 20, 'Start behandeling', start > 17 ? 'end' : 'start');
    s += schubs.map(j => pad(`M${f1(X(j) - 9)} ${O + 30}L${f1(X(j))} ${O + 6}L${f1(X(j) + 9)} ${O + 30}Z`, ROOD)).join('');
    s += tk(L + 10, O - 12, 'Reserve') + tk(R - 8, D + m + 8, 'Hieronder: blijvende klachten', 'end', 'stroke:#fff;stroke-width:5;paint-order:stroke;stroke-linejoin:round') + tk(L, H - 14, 'Noor is 29') + tk(R, H - 14, '64', 'end') + (smal ? '' : tk(B / 2, H - 14, 'Rood driehoekje: een schub', 'middle'));
    svg.innerHTML = s;
    $('o-begin').textContent = rem === 'geen' ? 'geen behandeling' : start ? `na ${start} jaar` : 'meteen'; $('begin').disabled = rem === 'geen';
    $('reserve-tekst').textContent = `In dit model: ${schubs.length} schubs, en ${door ? `blijvende klachten vanaf ongeveer Noors ${Math.round(29 + door[0])}e.` : 'geen blijvende klachten vóór Noors 64e.'}`;
    document.querySelectorAll('[data-rem]').forEach(k => ja(k, k.dataset.rem === rem));
  }
  document.querySelectorAll('[data-rem]').forEach(k => k.addEventListener('click', () => { rem = k.dataset.rem; reserve(); }));
  $('begin').addEventListener('input', reserve);

  /* ---------- een donderdag met de Activiteitenweger: per half uur 1, 2 of 3 punten, ontspanning geeft er 1 terug ---------- */
  // [naam, halve uren, punten per half uur, kleur]; de zwaarte is een voorbeeld
  const DOEN = [['Douchen en aankleden', 1, 3, '#ffd24d'], ['Kind naar school brengen', 1, 2, '#ffb46b'], ['Ochtend werken', 6, 2, '#8fc1f7'], ['Middag werken', 6, 2, '#6aa7ee'], ['Boodschappen', 2, 3, '#9fdcb8'], ['Koken', 2, 2, '#f8b3c4'], ['Zwemmen', 2, 3, '#7fd6cb'], ['Uit eten met vrienden', 4, 2, '#c4a2f2']];
  const punten = i => DOEN[i][1] * DOEN[i][2], RUST = 2, uren = n => n === 1 ? '½ uur' : `${n / 2} uur`;
  let keus = new Set([0, 1, 2, 5]), rust = false;
  function donderdag() {
    const basis = Number($('basis').value), bruto = [...keus].reduce((s, i) => s + punten(i), 0), kost = Math.max(0, bruto - (rust ? RUST : 0)), grens = basis + (rust ? RUST : 0), breed = Math.max(grens, bruto, 1) * 1.04;
    $('o-basis').textContent = `${basis} punten`;
    $('dag-doen').innerHTML = DOEN.map(([t, u,, k], i) => `<button type="button" data-doe="${i}" aria-pressed="${keus.has(i)}"><i style="background:${k}"></i>${t}, ${uren(u)}<b>${punten(i)}</b></button>`).join('') + `<button type="button" data-doe="rust" aria-pressed="${rust}"><i style="background:#fff"></i>Ontspannen, 1 uur<b>−${RUST}</b></button>`;
    $('dag-baan').innerHTML = `<div class="blokken">${[...keus].map(i => `<span style="width:${punten(i) / breed * 100}%;background:${DOEN[i][3]}"></span>`).join('')}</div><div class="grens" style="left:${grens / breed * 100}%"><em>basisniveau${rust ? ' plus rust' : ''}</em></div><div class="teveel" style="left:${Math.min(bruto, grens) / breed * 100}%;width:${Math.max(0, bruto - grens) / breed * 100}%"></div>`;
    $('dag-baan').querySelector('.grens').classList.toggle('rechts', grens / breed > .5);
    const af = DOEN.length - keus.size, alles = DOEN.reduce((s, _, i) => s + punten(i), 0);
    $('dag-tekst').textContent = kost > basis ? `${kost} punten, ${kost - basis} boven het basisniveau. Volgens deze methode is de kans groot dat Noor daar de dagen erna extra moe van is.` : !af ? `Alle activiteiten samen, ${kost} punten, passen in deze dag.` : `${kost} punten, binnen het basisniveau. ${af === 1 ? 'Eén activiteit valt' : `${af} activiteiten vallen`} af. Alles samen zou ${alles} punten kosten.`;
  }
  $('dag-doen').addEventListener('click', e => { const k = e.target.closest('[data-doe]'); if (!k) return; const i = k.dataset.doe; if (i === 'rust') rust = !rust; else keus.has(+i) ? keus.delete(+i) : keus.add(+i); donderdag(); $('dag-doen').querySelector(`[data-doe="${i}"]`).focus({ preventScroll: true }); });
  $('basis').addEventListener('input', donderdag); donderdag();

  /* ---------- honderd mensen per groep: het nieuwe middel ---------- */
  $('honderd').innerHTML = [['Placebo, een nepmiddel', 31], ['Tolebrutinib', 23]].map(([t, n]) => `<div><p><b>${n} van de 100</b> gingen achteruit</p><div class="raster" role="img" aria-label="${n} van de 100 stippen zijn rood">${reeks(100, i => `<i${i < n ? ' class="r"' : ''}></i>`)}</div><p>${t}</p></div>`).join('');

  const alles = () => { mensen(); reserve(); };
  window.addEventListener('resize', alles); alles();
})();
