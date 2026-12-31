/* Het lijf van binnen: de doorsnede, de drie harten, het tellen van breinen en het gat in de wand. */
(function () {
  'use strict';
  const { $, K, pad, vak, rond, ei, woord, maat, bij, op, w, keuzes, plaat, stil, speel, langs, arm, midden, f1, reeks, bordje, ruis } = window.Teken, M = window.Model;
  const I = `stroke="${K.inkt}" stroke-width="3"`;

  const DELEN = [
    ['Mantel', 'Een zak van spier zonder bot. Hij beschermt de organen en is tegelijk de pomp: hij zuigt water aan en perst het weer naar buiten. In de weefsels zit een klein restant van de schelp die zijn voorouders droegen.', [250, 78], [205, 38]],
    ['Brein', 'Het ligt als een ring om de slokdarm, in een doosje van kraakbeen. Elke hap gaat dus dwars door het brein. Een octopus maalt zijn eten daarom eerst fijn.', [566, 214], [520, 92]],
    ['Oogkwab', 'Achter elk oog ligt een kwab die alleen beeld verwerkt. De twee kwabben samen hebben meer zenuwcellen dan de rest van het brein.', [597, 170], [640, 62]],
    ['Oog', 'Gebouwd als een camera, met een lens en een pupil, net als het onze. De pupil blijft vrijwel waterpas, ook als het dier kantelt.', [627, 178], [742, 112]],
    ['Snavel', 'Het enige harde deel van het lijf. Hij zit in het midden van de armen en lijkt op de snavel van een papegaai. Daarachter ligt een rasptong waarmee sommige soorten een gaatje in een schelp boren.', [668, 268], [700, 356]],
    ['Gifklier', 'Speekselklieren maken een gif dat krabben verlamt. Bijna alle octopussen hebben dit. Voor mensen is vooral de beet van de blauwgeringde octopus gevaarlijk.', [478, 214], [418, 58]],
    ['Krop', 'Een voorraadzak voor voedsel, in de slokdarm net achter het brein.', [420, 150], [330, 34]],
    ['Middendarmklier', 'De grootste klier van het lijf. Hij maakt verteringssappen en slaat voedingsstoffen op, en doet zo ongeveer het werk van onze lever en alvleesklier.', [360, 222], [120, 78]],
    ['Inktzak', 'Een voorraad donkere inkt met slijm. Bij gevaar spuit de octopus die via de sifon naar buiten. De inkt maakt ook dat zuignappen minder goed proeven, bleek in 2020 in het laboratorium.', [408, 290], [470, 476]],
    ['Maag', 'Hier wordt het voedsel verteerd. Wat niet bruikbaar is, gaat via de darm en de sifon naar buiten.', [238, 188], [54, 150]],
    ['Lichaamshart', 'Pompt bloed met verse zuurstof door het hele lijf. In rust slaat het ongeveer 40 tot 50 keer per minuut.', [262, 278], [60, 366]],
    ['Kieuwhart', 'Er zijn er twee, bij elke kieuw een. Ze duwen het bloed door de fijne vaatjes van de kieuw. Je ziet er hier een, de andere ligt erachter.', [220, 326], [112, 436]],
    ['Kieuw', 'Haalt zuurstof uit het water dat door de mantel stroomt. Ook die zijn er twee.', [306, 356], [250, 482]],
    ['Sifon', 'Een beweegbare buis. Het water uit de mantel gaat hierdoor naar buiten. Voor ademen gaat dat rustig, voor vluchten met kracht.', [506, 372], [590, 452]],
    ['Voortplantingsklier', 'Eierstok of zaadbal, achter in de mantel. Bij een vrouwtje van de gewone octopus komen er 100 duizend tot 500 duizend eitjes uit.', [130, 256], [44, 306]],
    ['Zenuwstreng', 'Midden door elke arm loopt een dikke streng met tientallen miljoenen zenuwcellen. Bij elke zuignap zit een eigen knoop van zenuwcellen.', [812, 262], [884, 176]]];
  function lijf(svg, aan) {
    const W0 = svg.clientWidth; if (!W0) return; const smal = W0 < 620, B = smal ? 780 : 1040, H = 512, z = W0 / B; svg.setAttribute('viewBox', `0 0 ${B} ${H}`); svg.style.height = H * z + 'px';
    let s = vak(0, 0, B, H, K.water);
    const A = (pt, d) => langs(pt, d, 90);
    // achterste armen
    s += [[[640, 200], [720, 150], [820, 168], [900, 120], [972, 134], [964, 172]], [[636, 300], [700, 392], [800, 408], [880, 462], [950, 440], [936, 408]]].map((p, i) => arm(A(p, 58), i ? -1 : 1, '#f8a987', K.huidDof)).join('');
    // sifon, mantel en kop
    s += pad('M420 366C450 392 474 398 536 408L560 370C520 356 500 340 470 322Z', K.huid, 3);
    s += pad('M560 108C470 100 420 66 330 58C180 46 62 110 52 214C42 330 160 418 300 418C390 418 440 398 474 356C520 350 560 340 600 326C660 330 700 300 700 252C704 190 690 130 636 112C610 104 590 106 560 108Z', K.huid, 3);
    // mantelholte: opengewerkt
    s += pad('M448 116C410 92 372 84 322 82C190 74 84 130 78 216C70 316 170 394 300 394C372 394 420 378 452 342C466 300 470 170 448 116Z', '#fff6f0', 2.5) + pad('M92 270C120 350 200 392 300 392C372 392 420 376 450 342C452 326 456 318 456 306C380 330 230 330 92 270Z', '#c4ebee');
    // kieuw
    s += pad('M206 352Q310 316 432 344Q316 400 206 352Z', '#7fd3cb', 2.5) + reeks(13, i => pad(`M${224 + i * 15} ${f1(349 - Math.sin((i + 1) / 14 * 3.14) * 12)}l5 ${f1(6 + Math.sin((i + 1) / 14 * 3.14) * 22)}`, 'none', 2.5, K.bloed));
    // spijsvertering: snavel, slokdarm dwars door het brein, krop, klier, maag
    s += pad('M664 268C620 238 590 220 556 218C510 214 470 190 440 162', 'none', 12, K.inkt) + pad('M664 268C620 238 590 220 556 218C510 214 470 190 440 162', 'none', 7, '#f2d6a0');
    s += pad('M448 176C424 184 392 172 384 152C380 134 402 122 424 130C448 138 462 160 448 176Z', '#f2d6a0', 3);
    s += pad('M300 160C350 146 420 176 440 214C454 250 440 286 396 296C340 306 288 288 276 244C268 206 272 172 300 160Z', '#b98352', 3) + pad('M364 276C388 268 430 272 440 286C430 306 392 312 366 300Z', '#3a2333', 3);
    s += pad('M392 136C350 118 300 124 262 150C226 160 204 182 214 206C226 226 262 216 268 190C274 166 300 150 330 146', 'none', 3) + ei(238, 188, 32, 24, '#f2d6a0', I);
    s += pad('M88 214C96 182 134 170 160 190C184 212 180 262 150 276C116 284 82 252 88 214Z', K.organ, 3) + reeks(9, i => rond(112 + (i % 3) * 22, 210 + Math.floor(i / 3) * 22, 7, '#fff', `stroke="${K.inkt}" stroke-width="1.5"`));
    s += ei(478, 214, 24, 13, '#cbd86a', `${I} transform="rotate(-20 478 214)"`);
    // harten en vaten
    s += pad('M262 278C300 270 420 300 470 262C520 240 560 262 640 262M262 278C230 250 200 240 176 236', 'none', 6, K.bloed) + pad('M220 326C214 346 220 350 236 352M238 340C260 330 268 300 262 284', 'none', 6, K.bloed);
    s += pad('M238 278C240 258 262 254 276 264C292 262 296 282 284 294C270 306 240 302 238 278Z', K.bloed, 3) + ei(220, 326, 20, 17, K.bloed, I);
    // kop: brein, oogkwab, oog
    s += pad('M534 190C546 168 596 170 604 196C612 224 600 252 570 256C540 256 526 222 534 190Z', '#e6eefc', 3, '#8a9ac0') + pad('M548 198C556 184 588 186 592 200C594 208 584 212 570 211C556 211 546 208 548 198ZM544 230C552 224 592 224 594 234C592 248 552 250 544 230Z', K.zenuw, 2.5) + ei(597, 172, 20, 15, K.zenuw, I);
    s += rond(630, 164, 32, '#fff', I) + rond(636, 164, 21, '#efc65a', `stroke="${K.inkt}" stroke-width="2"`) + vak(618, 159, 36, 11, K.inkt, 5);
    s += pad('M656 246C684 240 700 256 700 270C686 266 676 270 668 276C654 272 650 256 656 246ZM660 288C676 296 692 288 698 276C686 270 676 276 668 280Z', '#4a2c22', 2.5);
    // voorste armen, een opengesneden
    const V = A([[690, 236], [760, 244], [840, 268], [920, 250], [990, 276], [1004, 318]], 74), O = A([[676, 316], [716, 360], [780, 350], [838, 360], [872, 398], [842, 414]], 60);
    s += arm(O, 1) + arm(V, 1) + pad(midden(V, 0, .8), 'none', 16, '#fff') + pad(midden(V, 0, .82), 'none', 9, K.zenuw) + reeks(11, i => { const p = V[4 + i * 6]; return rond(p.x - Math.sin(p.h) * p.r * .42, p.y + Math.cos(p.h) * p.r * .42, Math.max(2.5, p.r * .14), K.zenuw); }) + pad(`M594 206C630 206 660 216 ${f1(V[0].x)} ${f1(V[0].y)}`, 'none', 7, K.zenuw);
    const m = Math.max(17, 14.5 / z);
    DELEN.forEach((d, i) => { let [x, y] = d[3]; const naar = d[2].slice(); if (smal && i === 15) { x = 744; y = 176; naar[0] = 750; naar[1] = 243; } const nr = i + 1; s += bordje({ x: Math.max(m + 6, x), y: Math.max(m + 4, y), n: nr, naam: smal ? '' : d[0], naar, maat: m, aan: nr === aan, links: false }); });
    svg.innerHTML = s; window.Teken.leg(svg);
  }
  plaat('d-svg', 'd-lijst', 'd-tekst', DELEN, lijf);

  /* drie harten: rust, kruipen, stralen */
  const DOEN = { rust: { slag: 45, zet: .10, druk: 40, t: 'In rust slaan de harten ongeveer 45 keer per minuut. De twee kieuwharten duwen het bloed door de kieuwen, het lichaamshart duwt het daarna de rest van het lijf door.' }, kruip: { slag: 52, zet: .2, druk: 90, t: 'Bij het kruipen gaat de hartslag maar een beetje omhoog. Elke slag wordt vooral krachtiger: de druk kan ruim verdubbelen.' }, straal: { slag: 0, zet: 0, druk: 0, t: 'Om weg te schieten knijpt een octopus zijn mantel samen en perst hij een straal water door de sifon. De druk daarbinnen houdt het bloed tegen dat naar de harten terug moet. De harten staan stil zolang de straal duurt. Daarom kruipt een octopus liever: zwemmen houdt hij maar kort vol.' } };
  let doe = 'rust', fase = 0, vorig = 0, loopt = false;
  function harten() {
    const W = maat($('h-svg'), 330); if (!W) return; const D = DOEN[doe], c = Math.min(W / 2, 300), k = 1 + D.zet * Math.max(0, Math.sin(fase * 6.283)), kk = 1 + D.zet * Math.max(0, Math.sin(fase * 6.283 + 2)), dx = Math.min(150, W * .33), x = W / 2, knijp = doe === 'straal' ? 14 : 0;
    let s = vak(0, 0, W, 330, K.water) + pad(`M${x - dx - 50 + knijp} 40Q${x} ${-6 + knijp} ${x + dx + 50 - knijp} 40Q${x + dx + 72 - knijp * 1.6} 170 ${x + dx * .7 - knijp} 300H${x - dx * .7 + knijp}Q${x - dx - 72 + knijp * 1.6} 170 ${x - dx - 50 + knijp} 40Z`, '#ffe9de', 5, K.huidDof);
    const buis = [`M${x} 176V96`, `M${x} 96C${x - 60} 52 ${x - dx - 24} 60 ${x - dx} 120`, `M${x} 96C${x + 60} 52 ${x + dx + 24} 60 ${x + dx} 120`, `M${x - dx} 236C${x - dx} 290 ${x - 60} 270 ${x - 24} 216`, `M${x + dx} 236C${x + dx} 290 ${x + 60} 270 ${x + 24} 216`];
    s += buis.map(b => pad(b, 'none', 13, K.bloed) + pad(b, 'none', 7, K.bloedLicht, D.slag ? `stroke-dasharray="4 16" stroke-dashoffset="${f1(-fase * 20 % 20)}"` : 'stroke-dasharray="4 16"')).join('');
    s += [-1, 1].map(q => pad(`M${x + q * dx - 17} 170h34l-6 68h-22Z`, '#7fd3cb', 3) + reeks(5, i => pad(`M${x + q * dx - 11} ${182 + i * 11}h22`, 'none', 2.5, K.bloed)) + ei(x + q * dx, 142, 24 * kk, 22 * kk, K.bloed, I)).join('') + pad(`M${x - 34 * k} ${190 - 6 * k}C${x - 30 * k} ${190 - 36 * k} ${x + 30 * k} ${190 - 36 * k} ${x + 34 * k} ${190 - 6 * k}C${x + 30 * k} ${190 + 34 * k} ${x - 30 * k} ${190 + 34 * k} ${x - 34 * k} ${190 - 6 * k}Z`, K.bloed, 3);
    if (doe === 'straal') s += pad(`M${x} 304V326M${x - 16} 304l-7 20M${x + 16} 304l7 20`, 'none', 5, '#4c9fc4');
    const wk = 'text-anchor="middle" class="vet"', mm = 15; const naam = (a, b, t) => { const l = window.Teken.wijd(t, 600) * mm + 16; return vak(a - l / 2, b - 17, l, 24, '#fff', 12) + woord(a, b, t, mm, wk); }; s += naam(x, 246, 'lichaamshart') + [-1, 1].map(q => naam(x + q * dx, 262, 'kieuw') + naam(x + q * dx, 106, W < 420 ? 'hart' : 'kieuwhart')).join('') + naam(x, 74, 'naar het lijf');
    $('h-svg').innerHTML = s; $('h-tekst').textContent = D.t;
  }
  function klop(t) { if (!loopt) return; const dt = Math.min(60, t - (vorig || t)); vorig = t; fase += dt / 60000 * DOEN[doe].slag; harten(); requestAnimationFrame(klop); }
  keuzes('h-doe', [['rust', 'Rust'], ['kruip', 'Kruipen'], ['straal', 'Wegschieten']], doe, k => { doe = k; harten(); });
  bij(harten);
  new IntersectionObserver(e => { const z = e[0].isIntersecting && !stil.matches; if (z && !loopt) { loopt = true; vorig = 0; requestAnimationFrame(klop); } else if (!z) loopt = false; }).observe($('h-svg'));

  /* hoeveel breinen: het antwoord hangt af van wat je een brein noemt */
  const DEF = {
    cellen: { knop: 'Een grote groep zenuwcellen', n: 9, licht: [1, 1, 1], t: 'Dan tel je het brein in de kop, met de oogkwabben erbij, en de strengen in de acht armen. Hier komt het getal negen vandaan. Met deze maat heeft ook een mens er meer dan één: in onze darmwand zitten naar schatting ook meer dan honderd miljoen zenuwcellen.' },
    los: { knop: 'Iets dat zelf kan reageren', n: 9, licht: [1, 1, 1], t: 'Weer negen, want een losse arm trekt zich terug en grijpt. Maar dan is je ruggenmerg ook een brein: dat laat je hand terugschieten zonder je hoofd erbij te vragen.' },
    leer: { knop: 'De plek die leert en kiest', n: 1, licht: [1, 1, 0], t: 'Dan is het er één. Wat een octopus leert, zit in de kop en is beschikbaar voor elke arm. De onderzoeker achter de doolhofproef, Tamar Gutnick, noemt het één brein en acht heel slimme armen.' }
  };
  let def = 'cellen';
  function breinen() {
    const W = maat($('n-svg'), b => b < 560 ? 480 : 330); if (!W) return; const H = W < 560 ? 480 : 330, C = M.CELLEN, L = DEF[def].licht, smal = W < 560; let s = '', i = 0;
    const per = smal ? 2.5 : 1, r = smal ? 3.3 : 3.5;
    const wolk = (x, y, n, licht, kl) => { let o = ''; for (let k = 0; k < Math.round(n / per); k++) { const a = k * 2.39996, d = (r * 1.75) * Math.sqrt(k + .5); o += rond(x + Math.cos(a) * d, y + Math.sin(a) * d, r, licht ? kl : '#d9d2d7'); } return o; };
    const cx = W / 2, cy = smal ? 210 : 150, R = [smal ? W * .38 : W * .4, smal ? 158 : 104];
    if (smal) for (let a = 0; a < 8; a++) { const h = a / 8 * 6.283 + .39, x = cx + Math.cos(h) * R[0], y = cy + Math.sin(h) * R[1]; s += pad(`M${f1(cx)} ${f1(cy)}L${f1(x)} ${f1(y)}`, 'none', 2, '#d9d2d7') + wolk(x, y, C.armen / 8, L[2], K.huid); }
    else for (let a = 0; a < 8; a++) { const x = cx + (a < 4 ? -1 : 1) * (150 + (a % 4) * (W / 2 - 205) / 3), y = cy + ((a % 4) % 2 ? 62 : -62); s += pad(`M${f1(cx)} ${f1(cy)}Q${f1((cx + x) / 2)} ${f1(cy)} ${f1(x)} ${f1(y)}`, 'none', 2, '#d9d2d7') + wolk(x, y, C.armen / 8, L[2], K.huid); }
    const dx = smal ? 44 : 88; s += ei(cx, cy, smal ? 72 : 138, smal ? 40 : 62, '#fff') + wolk(cx - dx, cy, C.ogen / 2, L[1], '#7d97f2') + wolk(cx + dx, cy, C.ogen / 2, L[1], '#7d97f2') + wolk(cx, cy, C.midden, L[0], K.zenuw);
    const ly = H - (smal ? 58 : 18), lab = [['centrale brein, 45', K.zenuw], ['oogkwabben, 150', '#7d97f2'], ['acht armen, 350', K.huid]]; let lx = 14;
    lab.forEach(([t, c], j) => { const x = smal ? 14 : lx, y = smal ? ly + j * 22 : ly; s += rond(x + 6, y - 5, 6, c) + woord(x + 18, y, t, 15); lx += t.length * 7.6 + 46; });
    $('n-svg').innerHTML = s; $('n-getal').textContent = DEF[def].n; $('n-woord').textContent = DEF[def].n === 1 ? 'brein' : 'breinen'; $('n-tekst').textContent = DEF[def].t;
  }
  keuzes('n-def', Object.entries(DEF).map(([k, d]) => [k, d.knop]), def, k => { def = k; breinen(); }); bij(breinen);

  /* het gat: drie of vier stappen, gemeten; kleiner is een verhaal */
  let g = 0; const HOOFD = 25;
  const STAP = { drie: [['Voelen', 'Eén of twee armen gaan door het gat en tasten de andere kant af.'], ['Armen erdoor', 'Drie tot vijf andere armen volgen en zuigen zich vast.'], ['Trekken', 'De armen trekken de rest in één beweging naar de overkant.']], vier: [['Voelen', 'Eén of twee armen gaan door het gat en tasten de andere kant af.'], ['Armen erdoor', 'Drie tot vijf andere armen volgen en zuigen zich vast.'], ['Alle acht', 'Het gat is te krap voor alles tegelijk. Eerst gaan ook de laatste armen erdoor.'], ['Kop, dan mantel', 'Daarna wringt de kop zich erdoor, en als laatste de mantel.']], onbekend: [['Voelen', 'De proef ging tot 5 millimeter smaller dan de afstand tussen de ogen. Smallere gaten zijn niet onderzocht. Dat een octopus door elk gat past waar zijn snavel doorheen kan, wordt vaak gezegd, maar deze proef heeft het niet laten zien.']] };
  function gat() {
    const d = w('g-gat'), soort = M.gat(d, HOOFD), S = STAP[soort], svg = $('g-svg'), W = maat(svg, 280); g = Math.min(g, S.length); $('o-g-gat').textContent = d + ' mm';
    if (W) {
      const z = 2.1, x = W / 2, y = 148, o = d * z / 2, dik = 16, N = S.length, deel = g / N, armen = g === 0 ? 0 : g === 1 ? 2 : g === 2 ? 5 : 8, over = g === N && soort !== 'onbekend', kop = over;
      let s = vak(0, 0, W, 280, K.water); const lx = over ? x + Math.min(120, W * .3) : x - Math.min(96, W * .25);
      for (let a = 0; a < 8; a++) {
        const door = over ? 0 : a < armen, v = (a - 3.5) / 3.5, t = o * .55 * v;
        const pts = over ? [[lx - 6, y + v * 14], [lx + 34, y + v * 40], [Math.min(W - 16, lx + 74 + ruis(a) * 26), y + v * 84], [Math.min(W - 8, lx + 96), y + v * 104 + 10]] : door ? [[lx + 14, y + v * 18], [x - 26, y + t * 1.4], [x, y + t], [x + 40, y + v * 40], [Math.min(W - 14, x + 88 + ruis(a) * 30), y + v * 92]] : [[lx + 6, y + v * 20], [lx + 26, y + v * 70], [lx - 6 - ruis(a) * 20, y + v * 104], [lx - 40, y + v * 106 + 8]];
        s += arm(langs(pts, Math.min(24, over ? 24 : door ? Math.max(9, d * z / Math.max(3, armen * .7)) : 24), 50), v > 0 ? -1 : 1);
      }
      s += ei(lx - (W < 480 ? 34 : 52), y - 6, W < 480 ? 44 : 62, 48, K.huid, I) + ei(lx + 2, y, HOOFD * .9, HOOFD * z / 2 + 2, K.huid, I) + rond(lx + 6, y - HOOFD * z / 2 + 9, 9, '#efc65a', `stroke="${K.inkt}" stroke-width="2.5"`) + rond(lx + 6, y + HOOFD * z / 2 - 9, 9, '#efc65a', `stroke="${K.inkt}" stroke-width="2.5"`);
      const wand = vak(x - dik / 2, 0, dik, y - o, '#8f7f8a', 0, `stroke="${K.inkt}" stroke-width="2.5"`) + vak(x - dik / 2, y + o, dik, 280 - y - o, '#8f7f8a', 0, `stroke="${K.inkt}" stroke-width="2.5"`);
      s += wand; s += vak(12, 10, W < 480 ? 110 : 190, 28, '#fff', 14) + woord(24, 30, W < 480 ? `ogen ${HOOFD} mm` : `ogen ${HOOFD} mm uit elkaar`, 15);
      svg.innerHTML = s;
    }
    $('g-knop').textContent = g >= S.length ? 'Opnieuw' : g === 0 ? 'Laat hem proberen' : 'Volgende stap'; $('g-tekst').innerHTML = g === 0 ? (soort === 'drie' ? 'Het gat is minstens zo breed als de afstand tussen zijn ogen.' : soort === 'vier' ? 'Het gat is smaller dan de afstand tussen zijn ogen. Toch kwamen gewone octopussen er in het laboratorium doorheen.' : 'Zo krap is het in deze proef niet geprobeerd.') : soort === 'onbekend' ? `<b>Niet onderzocht.</b> ${S[0][1]}` : `<b>Stap ${g} van ${S.length}: ${S[g - 1][0].toLowerCase()}.</b> ${S[g - 1][1]}`;
  }
  $('g-gat').addEventListener('input', () => { g = 0; gat(); }); $('g-knop').addEventListener('click', () => { const n = STAP[M.gat(w('g-gat'), HOOFD)].length; g = g >= n ? 0 : g + 1; gat(); }); bij(gat);
})();
