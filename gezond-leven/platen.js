/* De drie grote platen: de opengewerkte dubbeldekker, het lichaam en de gedekte tafel. */
(function () {
  'use strict';
  const { C, $, vak, rond, vlek, streek, tekst, mens, zet, keuze, reeks } = T, { bordje } = Helder;

  /* ---------- de bus ---------- */
  const BUS = {
    1: ['De chauffeur', 'Hij zat ruim negentig procent van zijn dienst in een eigen hokje voor in de bus. Hij had dezelfde werkgever, dezelfde stad en hetzelfde rooster als zijn collega achterin.'],
    2: ['De conducteur', 'Hij liep langs alle banken om kaartjes te verkopen, beneden en boven, de hele dienst lang.'],
    3: ['De trap', 'De conducteur klom vijfhonderd tot zevenhonderdvijftig treden per dienst, de chauffeur geen enkele. De onderzoekers vermoedden dat dit verschil het hart beschermt.'],
    4: ['De passagiers', 'Voor chauffeur en conducteur dezelfde mensen en dezelfde verkoudheden. Dat maakt de vergelijking zo aantrekkelijk: bijna alles is gelijk, behalve de trap.'],
    5: ['De open instap', 'De conducteur stapte hier bij elke halte uit en weer in. Een chauffeur kwam zijn hokje pas aan het eindpunt uit.']
  };
  let busAan = 0;
  const zitter = (x, y, kleur, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">` + rond(0, -47, 10, kleur) + vlek('M-10 -34Q-10 -36 -8 -36H7Q10 -36 10 -32V-13H26Q30 -13 30 -9V12H22V-3H-6Q-10 -3 -10 -8Z', kleur) + '</g>';
  const bank = (x, y) => vak(x - 18, y - 34, 6, 36, C.lijn, 2) + vak(x - 18, y - 3, 34, 6, C.lijn, 2);
  function bus(b) {
    const smal = b < 620, schaal = b / 1000, maat = Math.max(19, 14.5 / schaal);
    let s = vak(0, 505, 1100, 55, C.bleek) + vak(0, 505, 1100, 5, C.stil);
    // opbouw: buitenkant rood, binnenkant wit
    s += vlek('M130 60Q130 36 156 36H846Q872 36 872 62V250H872V470H130Z', C.bus) + vlek('M60 268Q60 252 76 252H140V470H60Z', C.bus);
    s += vak(150, 58, 704, 176, C.wit, 10) + vak(212, 262, 642, 184, C.wit, 6) + vak(872, 440, 40, 30, C.bus) + vak(842, 262, 32, 178, C.grond) + vak(864, 262, 6, 178, C.busD);
    s += vak(76, 268, 122, 92, C.wit, 6) + vak(60, 392, 80, 40, C.busD, 4) + reeks(5, i => vak(68, 397 + i * 7, 60, 3, C.bus)) + rond(72, 446, 9, '#ffe9a8') + vak(150, 234, 704, 28, C.busD);
    // passagiers, bleek
    [240, 330, 420, 510, 600].forEach(x => { s += bank(x, 214) + zitter(x, 214, C.stil); });
    [300, 390, 480].forEach(x => { s += bank(x, 426) + zitter(x, 426, C.stil); });
    // de trap: van de instap naar boven
    s += vak(690, 232, 116, 32, C.wit);
    s += reeks(9, i => vak(806 - i * 13, 424 - i * 22, 26, 7, C.bewegen, 1)) + streek('M828 380L716 192', C.bewegen, 5);
    // de conducteur, halverwege, met kaartjesmachine
    s += `<g transform="translate(762 336)">` + rond(0, -84, 13, C.bewegen) + vlek('M-13 -68H13Q17 -68 17 -63V-24H11L20 -4V20H9V0L-2 -20L-8 2V40H-19V0L-13 -26H-17V-63Q-17 -68 -13 -68Z', C.bewegen) + vak(-8, -54, 16, 14, C.wit, 2) + '</g>';
    // de chauffeur
    s += vak(166, 316, 7, 50, C.lijn, 2) + vak(140, 362, 36, 8, C.lijn, 2) + `<g transform="translate(152 368) scale(-1.15 1.15)">` + rond(0, -47, 10, C.inkt) + vlek('M-10 -34Q-10 -36 -8 -36H7Q10 -36 10 -32V-13H26Q30 -13 30 -9V6H22V-3H-6Q-10 -3 -10 -8Z', C.inkt) + streekArm() + '</g>' + streek('M108 318L98 346', C.lijn, 6);
    s += vak(76, 360, 122, 14, C.busD, 0);
    // wielen
    [180, 690].forEach(x => { s += rond(x, 470, 42, C.inkt) + rond(x, 470, 17, C.stil); });
    s += (smal ? '' : tekst(430, 255, 'LONDON TRANSPORT', { anker: 'middle', maat: 17, vet: true, licht: true }));
    const L = smal
      ? [[1, 44, 212, [146, 306]], [2, 640, 300, [748, 262]], [3, 780, 482, [790, 408]], [4, 555, 118, [518, 160]], [5, 950, 340, [880, 400]]]
      : [[1, 40, 214, [146, 306]], [2, 560, 300, [748, 262]], [3, 770, 486, [790, 408]], [4, 540, 100, [516, 158]], [5, 900, 330, [878, 400]]];
    s += L.map(([n, x, y, naar]) => bordje({ x, y, n, naar, maat, aan: n === busAan, naam: smal ? '' : BUS[n][0], links: n === 5 && !smal ? false : false })).join('');
    return { b: 1000 + (smal ? 0 : 90), h: 560, s };
  }
  function streekArm() { return streek('M6 -28L30 -26', C.inkt, 7); }
  const tekenBus = zet('busplaat', bus);
  function kiesBus(n) { busAan = n; $('bus-zin').innerHTML = `<b>${BUS[n][0]}.</b> ${BUS[n][1]}`; document.querySelectorAll('[data-bus]').forEach(k => k.setAttribute('aria-pressed', +k.dataset.bus === n)); tekenBus(); }
  $('busplaat').addEventListener('click', e => { const k = e.target.closest('[data-cijfer]'); if (k) kiesBus(+k.dataset.cijfer); });
  document.querySelectorAll('[data-bus]').forEach(k => k.addEventListener('click', () => kiesBus(+k.dataset.bus)));

  /* ---------- het lichaam ---------- */
  const DEEL = { 1: 'Hersenen', 2: 'Mond en keel', 3: 'Longen', 4: 'Hart', 5: 'Bloedvaten', 6: 'Lever', 7: 'Darmen', 8: 'Spieren', 9: 'Botten' };
  const DOET = {
    roken: { kleur: C.roken, naam: 'Roken', kop: 'Roken komt binnen via de longen en gaat met het bloed overal naartoe.', d: {
      1: 'Beschadigde bloedvaten in het hoofd maken een beroerte waarschijnlijker.', 2: 'Kanker in mond, keel en strottenhoofd komt bij rokers veel vaker voor.', 3: 'Teer en fijne deeltjes beschadigen de longblaasjes, en die groeien niet terug. Zo ontstaan COPD, een blijvende longziekte waarbij je steeds benauwder wordt, en de meeste gevallen van longkanker.', 4: 'Koolmonoxide bezet plekken in het bloed waar zuurstof hoort. Het hart moet harder werken en krijgt zelf minder.', 5: 'De binnenwand van de vaten raakt ontstoken en stolsels vormen zich sneller. Dat herstelt na stoppen voor een groot deel.', 9: 'Botten verliezen sneller hun stevigheid.' } },
    bewegen: { kleur: C.bewegen, naam: 'Bewegen', kop: 'Bewegen is een prikkel. Wat er verandert, gebeurt vooral in de rust erna.', d: {
      1: 'Meer bewegen gaat in groepen samen met minder somberheid en minder dementie. Bij dementie is het bewijs nog dun.', 4: 'Het hart pompt per slag meer bloed rond. In rust kan het daardoor langzamer kloppen.', 5: 'In getrainde spieren komen haarvaatjes bij, in de eerste vier weken al ongeveer 13 procent.', 7: 'Mensen die meer bewegen, krijgen minder vaak darmkanker.', 8: 'Spiercellen bouwen extra energiecentrales. Na een aantal weken duurtraining is dat bijna een kwart meer.', 9: 'Bot dat belast wordt, blijft sterker. Krachttraining en springen doen hier meer dan fietsen of zwemmen.' } },
    voeding: { kleur: C.voeding, naam: 'Eten', kop: 'Het gaat om wat je jarenlang ongeveer eet. Eén maaltijd verandert hier niets aan.', d: {
      4: 'Onverzadigd vet in plaats van verzadigd vet verlaagt het LDL-cholesterol. Dat is het cholesterol dat zich in de vaatwand ophoopt, dus de kans op een hartinfarct daalt mee.', 5: 'Veel zout duwt de bloeddruk omhoog. Peulvruchten en havervezels verlagen het LDL-cholesterol.', 7: 'Bacteriën in de dikke darm leven van vezels. Wie veel vezels eet, krijgt minder vaak darmkanker; veel bewerkt vlees werkt de andere kant op.', 9: 'Botten hebben calcium en vitamine D nodig om stevig te blijven.' } },
    alcohol: { kleur: C.alcohol, naam: 'Alcohol', kop: 'Je lichaam breekt alcohol af tot aceetaldehyde, een stof die het DNA beschadigt.', d: {
      1: 'Alcohol verdooft de hersenen en maakt de slaap onrustiger. Jarenlang veel drinken tast het geheugen aan.', 2: 'Hier komt alcohol het eerst langs. Kanker in mond, keel, strottenhoofd en slokdarm neemt al bij kleine hoeveelheden toe.', 4: 'Lang gedacht: goed voor het hart. Verderop zie je waarom dat zo leek.', 5: 'De bloeddruk stijgt met de hoeveelheid mee.', 6: 'De lever doet het afbreken en krijgt de meeste schade: eerst vervetting, daarna ontsteking en littekens. De eerste stap is omkeerbaar.', 7: 'Meer kans op darmkanker, oplopend met de hoeveelheid.' } },
    rust: { kleur: C.rust, naam: 'Spanning en rust', kop: 'Korte spanning is nuttig, want je lichaam maakt zich klaar om iets te doen. Schadelijk wordt het als de spanning lang aanhoudt en je niet meer tot rust komt.', d: {
      1: 'Lang aanhoudende spanning maakt slapen, onthouden en stoppen met piekeren moeilijker.', 4: 'Stresshormonen laten het hart sneller en krachtiger kloppen. Bij langdurige werkdruk komen hartinfarcten iets vaker voor.', 5: 'De bloeddruk schiet omhoog bij spanning en hoort daarna weer te zakken.', 7: 'Darmen en hersenen zijn met zenuwen verbonden. Buikpijn van de zenuwen is echt.', 8: 'Spieren blijven licht gespannen, vaak in nek en schouders.' } }
  };
  let gewoonte = 'bewegen', deel = 8;
  function lijf(b) {
    const smal = b < 620, W = smal ? 560 : 1000, k = smal ? 280 : 500, maat = Math.max(20, 14.5 * W / b), G = DOET[gewoonte], doet = n => n in G.d, kl = n => doet(n) ? G.kleur : C.stil, dof = n => doet(n) ? '' : 'opacity=".55"', H = 660;
    let s = `<g transform="translate(${k - 200} 0)">`;
    // het lichaam: een effen figuur, van voren
    s += vlek('M200 22C236 22 250 52 248 84C246 112 236 130 226 138V160C236 172 262 176 290 184C322 193 330 216 334 250L352 396C355 420 326 424 320 402L292 272V660H214V500H186V660H108V272L80 402C74 424 45 420 48 396L66 250C70 216 78 193 110 184C138 176 164 172 174 160V138C164 130 154 112 152 84C150 52 164 22 200 22Z', C.huid);
    // spieren in arm en bovenbeen, bot in het andere been
    s += `<g ${dof(8)}>` + vlek('M300 206C322 214 324 238 326 262C322 282 312 286 304 276C294 250 290 222 300 206Z', kl(8)) + vlek('M228 520C240 500 276 500 284 522C288 566 282 610 270 652H236C226 610 224 560 228 520Z', kl(8)) + '</g>';
    s += `<g ${dof(9)}>` + rond(138, 516, 13, kl(9)) + rond(158, 514, 11, kl(9)) + vak(141, 516, 15, 122, kl(9), 5) + rond(140, 640, 12, kl(9)) + rond(158, 640, 12, kl(9)) + '</g>';
    // grote bloedvaten
    s += `<g ${dof(5)}>` + streek('M200 250V452M200 452L160 508M200 452L240 508M200 196V130M208 236C250 206 292 214 306 292L326 384M192 236C150 206 108 214 94 292L74 384', kl(5), 8) + '</g>';
    // hersenen
    s += `<g ${dof(1)}>` + vlek('M200 34C228 32 240 52 236 72C232 86 214 88 200 86C186 88 168 86 164 72C160 52 172 32 200 34Z', kl(1)) + streek('M200 36V84M182 46q8 8 0 16t2 16M218 46q-8 8 0 16t-2 16', C.wit, 2.6) + '</g>';
    // mond en keel
    s += `<g ${dof(2)}>` + vak(182, 104, 36, 12, kl(2), 6) + vak(194, 112, 12, 62, kl(2), 5) + '</g>';
    // longen
    s += `<g ${dof(3)}>` + vlek('M190 206C178 196 158 200 146 226C136 254 132 290 136 314C152 322 178 312 190 302Z', kl(3)) + vlek('M210 206C222 196 242 200 254 226C264 254 268 290 264 314C248 322 222 312 210 302Z', kl(3)) + '</g>';
    // hart
    s += `<g ${dof(4)}>` + vlek('M212 304C186 284 182 262 194 252C204 244 214 250 216 260C222 248 236 248 242 258C248 274 234 292 212 304Z', kl(4), `stroke="${C.wit}" stroke-width="4"`) + '</g>';
    // lever
    s += `<g ${dof(6)}>` + vlek('M132 332C160 320 210 322 246 334C238 350 206 352 190 372C170 382 142 382 134 366Z', kl(6)) + '</g>';
    // darmen
    s += `<g ${dof(7)}>` + streek('M150 470V404H250V476', kl(7), 17) + streek('M174 428H226M226 444H174M174 460H226', kl(7), 11) + '</g>';
    s += '</g>';
    const P = { 1: [30, 58], 2: [18, 132], 3: [-48, 262], 4: [22, 270], 5: [-112, 320], 6: [-50, 350], 7: [42, 440], 8: [58, 574], 9: [-52, 588] };
    const PL = { 1: [1, 62], 2: [1, 150], 4: [1, 262], 7: [1, 440], 8: [1, 566], 3: [-1, 190], 5: [-1, 306], 6: [-1, 412], 9: [-1, 566] };
    for (const n in P) { const [kant, y] = PL[n]; s += bordje({ x: k + kant * (smal ? 240 : 230), y, n: +n, naar: [k + P[n][0], P[n][1]], maat, aan: +n === deel, naam: smal ? '' : DEEL[n], links: kant < 0 }); }
    return { b: W, h: H, s };
  }
  const tekenLijf = zet('lijfplaat', lijf);
  function kiesDeel(n) {
    deel = n; const G = DOET[gewoonte];
    $('lijf-zin').innerHTML = `<b>${DEEL[n]}.</b> ` + (G.d[n] || `${G.naam} werkt hier niet duidelijk op in, of het bewijs is te dun om iets te beweren.`);
    document.querySelectorAll('[data-deel]').forEach(k => { k.setAttribute('aria-pressed', +k.dataset.deel === n); k.style.opacity = +k.dataset.deel in G.d ? 1 : .6; }); tekenLijf();
  }
  const zetGewoonte = keuze('data-gewoonte', w => { gewoonte = w; $('lijf-kop').textContent = DOET[w].kop + ' De gekleurde delen zijn waar dit op inwerkt. Klik op een cijfer om te lezen hoe.'; kiesDeel(deel in DOET[w].d ? deel : +Object.keys(DOET[w].d)[0]); });
  zetGewoonte('bewegen');
  $('lijfplaat').addEventListener('click', e => { const k = e.target.closest('[data-cijfer]'); if (k) kiesDeel(+k.dataset.cijfer); });
  document.querySelectorAll('[data-deel]').forEach(k => k.addEventListener('click', () => kiesDeel(+k.dataset.deel)));

  /* ---------- de tafel ---------- */
  const RUIL = {
    brood: ['Wit brood wordt volkoren', 'In groepen die de meeste volkorenproducten eten, sterven 19 procent minder mensen dan in groepen die er het minst van eten. Onderzoekers hebben die groepen alleen gevolgd en er geen proef met loting mee gedaan. Daarom geldt het bewijs als zwak. Voor vezels in het algemeen is het sterker.'],
    beleg: ['Vleeswaren worden hummus', 'Hummus is een smeersel van kikkererwten. De Gezondheidsraad zegt over bewerkt vlees, zoals vleeswaren: zo min mogelijk. Wie er veel van eet, krijgt vaker darmkanker en hart- en vaatziekten. Dat komt vooral uit onderzoek dat groepen heeft gevolgd. Proeven met loting over precies deze ruil kennen we niet.'],
    pan: ['Gehakt wordt bruine bonen', 'Het advies is 250 gram gare peulvruchten per week. Dat ze het LDL-cholesterol verlagen, is in proeven met loting aangetoond. Ongeveer de helft van de Nederlanders eet ze nooit.'],
    snack: ['Zoutjes worden ongezouten noten', 'Bij een handje van 28 gram per dag komen 29 procent minder hartziekten voor. Maar noteneters leven gemiddeld ook op andere punten anders, dus een deel van dat verschil hoort niet bij de noten.'],
    zout: ['Keukenzout wordt zout met kalium', 'De sterkste proef van deze tafel. In 600 Chinese dorpen werd geloot wie zout kreeg waarvan een kwart is vervangen door kaliumchloride. De K in de tekening is het scheikundige teken voor kalium. Er kwamen 14 procent minder beroertes en 12 procent minder sterfgevallen. Heb je een nierziekte of slik je medicijnen voor hart of bloeddruk, overleg dan eerst: kalium kan dan gevaarlijk oplopen.']
  };
  const om = { brood: 0, beleg: 0, pan: 0, snack: 0, zout: 0 }; let laatst = ''; const NAAM = Object.keys(om);
  function tafel(b) {
    const smal = b < 620, maat = Math.max(19, 14.5 * (smal ? 620 : 1000) / b), g = (x, y, i, sch = 1) => `<g transform="translate(${x} ${y}) scale(${sch})">${i}</g>`;
    const W = smal ? 620 : 1000, H = smal ? 680 : 480, p = smal ? { brood: [165, 150], pan: [455, 170], beleg: [165, 400], snack: [460, 420], zout: [310, 580] } : { brood: [160, 160], pan: [500, 210], beleg: [175, 370], snack: [820, 340], zout: [780, 140] };
    let s = vak(18, 18, W - 36, H - 36, '#cfe3d6', 18);
    const v = om.brood, brood = v ? '#a8672c' : '#f6e3b4', korst = v ? '#74401a' : '#d9a95a';
    s += g(...p.brood, rond(0, 0, 100, C.wit) + [[-34, -8], [30, 12]].map(([x, y]) => vlek(`M${x - 38} ${y - 18}C${x - 46} ${y - 48} ${x + 46} ${y - 48} ${x + 38} ${y - 18}V${y + 38}H${x - 38}Z`, korst) + vlek(`M${x - 30} ${y - 16}C${x - 34} ${y - 38} ${x + 34} ${y - 38} ${x + 30} ${y - 16}V${y + 30}H${x - 30}Z`, brood) + (v ? reeks(7, i => rond(x - 22 + (i * 17) % 44, y - 20 + (i * 13) % 42, 2.6, korst)) : '')).join(''));
    s += g(...p.beleg, om.beleg ? rond(0, 0, 58, C.pil) + rond(0, 0, 46, '#e9cf9a') + streek('M-24 4C-14 -20 20 -20 22 2C20 20 -6 18 -4 4', '#c9a562', 6) + rond(14, -22, 5, '#7a4a1c') + rond(-22, 22, 5, '#7a4a1c') : rond(0, 0, 62, C.wit) + [[-18, -10], [18, -14], [2, 18]].map(([x, y]) => rond(x, y, 30, '#e58a90', `stroke="${C.wit}" stroke-width="3"`) + rond(x - 8, y - 6, 4, '#f6c5c8') + rond(x + 9, y + 5, 5, '#f6c5c8')).join(''));
    s += g(...p.pan, vak(-12, 96, 24, 88, C.inkt, 10) + rond(0, 0, 112, C.inkt) + rond(0, 0, 98, '#3b4a66') + [[-50, -30], [-10, -58], [40, -40], [58, 6], [20, 44], [-36, 40], [-66, 12], [0, -10], [30, -8]].map(([x, y], i) => om.pan ? `<ellipse cx="${x}" cy="${y}" rx="19" ry="12" transform="rotate(${i * 47} ${x} ${y})" fill="#8a4b22"/><ellipse cx="${x}" cy="${y}" rx="5" ry="3" transform="rotate(${i * 47} ${x} ${y})" fill="#f1d6ad"/>` : vlek(`M${x - 18} ${y}q4 -18 18 -14q18 -2 17 14q2 14 -16 13q-18 2 -19 -13Z`, '#8d5a44')).join('') + [[-24, 12], [14, 18], [-30, -8], [62, -26]].map(([x, y]) => rond(x, y, 11, '#d8331f') + rond(x - 3, y - 3, 3, '#f58d7c')).join(''));
    s += g(...p.snack, rond(0, 0, 66, C.rust) + rond(0, 0, 54, '#dcebf8') + [[-24, -18], [8, -28], [28, 0], [6, 24], [-24, 18], [0, -2]].map(([x, y], i) => om.snack ? `<ellipse cx="${x}" cy="${y}" rx="17" ry="10" transform="rotate(${i * 61} ${x} ${y})" fill="#b0713a"/><path d="M${x - 11} ${y}h22" transform="rotate(${i * 61} ${x} ${y})" stroke="#83491d" stroke-width="2"/>` : vlek(`M${x - 18} ${y + 8}q18 -30 36 0q-18 12 -36 0Z`, '#f4bf3a')).join(''));
    s += g(...p.zout, vlek('M-24 -28H24L32 52H-32Z', C.wit) + vlek('M-24 -28Q-24 -54 0 -54T24 -28Z', om.zout ? C.bewegen : C.lijn) + [[-9, -40], [0, -45], [9, -40]].map(([x, y]) => rond(x, y, 2.6, C.wit)).join('') + tekst(0, 14, 'zout', { anker: 'middle', maat: smal ? 19 : 17, vet: true }) + (om.zout ? tekst(0, 38, '+ K', { anker: 'middle', maat: smal ? 19 : 17, vet: true }) : ''), smal ? 1.35 : 1.4);
    const L = smal ? { brood: [60, 62], pan: [560, 62], beleg: [62, 330], snack: [560, 338], zout: [230, 560] } : { brood: [62, 70], pan: [606, 90], beleg: [64, 330], snack: [900, 270], zout: [866, 84] };
    NAAM.forEach((n, i) => { s += bordje({ x: L[n][0], y: L[n][1], n: i + 1, maat, aan: laatst === n }); });
    return { b: W, h: H, s };
  }
  const tekenTafel = zet('bordplaat', tafel);
  function ruil(n) {
    om[n] = 1 - om[n]; laatst = n;
    document.querySelectorAll('[data-ruil]').forEach(k => k.setAttribute('aria-pressed', !!om[k.dataset.ruil]));
    $('bord-zin').innerHTML = om[n] ? `<b>${RUIL[n][0]}.</b> ${RUIL[n][1]}` : `Teruggezet. Dat is hier geen fout antwoord: wat telt is wat er in een gewoon jaar meestal op tafel staat.`;
    tekenTafel();
  }
  document.querySelectorAll('[data-ruil]').forEach(k => k.addEventListener('click', () => ruil(k.dataset.ruil)));
  $('bordplaat').addEventListener('click', e => { const k = e.target.closest('[data-cijfer]'); if (k) ruil(NAAM[k.dataset.cijfer - 1]); });
})();
