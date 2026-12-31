/* De strepen in de kop, de planeet die je opbouwt, de luchtlaag en de terugkoppelingen. */
(function () {
  'use strict';
  const { $, T, nl, graad, pad, vlek, vak, rond, woord, omrand, pijl, golf, warm, kleur, maat, bij, op, w, keuzes, f1, steken, kring, weef, garen, franje } = window.Teken, K = window.Klimaat;

  /* ---- Elk jaar een streep ---- */
  const G = K.GEMETEN, streepKleur = t => kleur(.06 + (t + .35) / 1.95 * .94);
  let gekozen = G.length - 1;
  bij(function strepen() {
    const svg = $('strepen'), b = svg.clientWidth, H = svg.clientHeight, F = 20, h = H - F; if (!b) return;
    svg.setAttribute('viewBox', `0 0 ${b} ${H}`); svg.dataset.franje = F;
    const s = b / G.length, Y = t => h - 34 - (t + .35) / 1.95 * (h - 64), t = G[gekozen], x = (gekozen + .5) * s;
    svg.innerHTML = franje(G.map(streepKleur), b, h, F) + G.map((v, i) => vak(i * s, 0, s + .6, h, streepKleur(v))).join('') +
      pad('M' + G.map((v, i) => f1((i + .5) * s) + ' ' + f1(Y(v))).join('L'), 'none', 5, T, 'opacity=".5"') + pad('M' + G.map((v, i) => f1((i + .5) * s) + ' ' + f1(Y(v))).join('L'), 'none', 3, '#fff') +
      pad(`M${f1(x)} 0V${h}`, 'none', 2, T, 'stroke-dasharray="3 6"') + rond(x, Y(t), 8, '#ffd23f', 3) +
      [1850, 1900, 1950, 2000].map(j => woord(Math.max(8, (j - 1850 + .5) * s), h - 10, j, 15, omrand + (j === 1850 ? '' : ' text-anchor="middle"') + ' class="vet"')).join('');
    weef(svg);
  });
  function jaar(i) {
    gekozen = Math.min(G.length - 1, Math.max(0, i)); const t = G[gekozen], j = 1850 + gekozen;
    $('jaar').value = j; $('o-jaar').textContent = j;
    $('jaar-tekst').innerHTML = `<b>${j}: ${t < 0 ? graad(Math.abs(t), 2) + ' kouder' : graad(t, 2) + ' warmer'}</b> dan gemiddeld tussen 1850 en 1900.` + ({ 1878: ' Er was een zeer sterke El Niño: een periode waarin de Stille Oceaan extra warmte aan de lucht afgeeft.', 1884: ' In 1883 barstte in Indonesië de vulkaan Krakatau uit. De fijne druppels hoog in de lucht hielden daarna zonlicht tegen.', 1992: ' Stof van de vulkaan Pinatubo, die in 1991 op de Filipijnen uitbarstte, hield zonlicht tegen.', 1998: ' Een sterke El Niño, toen het warmste jaar.', 2024: ' Het warmste jaar van de reeks.' }[j] || '');
    dispatchEvent(new Event('strepen'));
  }
  const teken = () => dispatchEvent(new Event('resize'));
  $('jaar').addEventListener('input', () => { jaar(w('jaar') - 1850); teken(); });
  const wijs = e => { const r = $('strepen').getBoundingClientRect(); jaar(Math.floor((e.clientX - r.left) / r.width * G.length)); teken(); };
  $('strepen').addEventListener('pointerdown', wijs); $('strepen').addEventListener('pointermove', wijs);
  jaar(gekozen); teken();

  /* ---- Bouw de planeet ---- */
  const STAP = {
    kaal: { alb: 0, lucht: false, tekst: 'Een donkere bol zonder lucht vangt al het zonlicht en wordt warmer, tot hij evenveel warmte uitstraalt als hij krijgt. Dat evenwicht ligt bij ruim 5 graden.' },
    wit: { alb: 29, lucht: false, tekst: 'Wolken, ijs, zand en zee kaatsen samen 29 procent van het zonlicht terug. Die energie warmt niets op. Het evenwicht zakt naar 18 graden onder nul, en de zee zou bevriezen.' },
    lucht: { alb: 29, lucht: true, tekst: 'Zonlicht komt nog steeds binnen, maar de lucht houdt een deel van de warmte op weg naar buiten tegen. De grond wordt daardoor 33 graden warmer. Dat is het broeikaseffect.' },
  };
  let stap = 'kaal'; const zet = keuzes($('stappen'), [{ id: 'kaal', naam: '1. Kale bol' }, { id: 'wit', naam: '2. Met wolken en ijs' }, { id: 'lucht', naam: '3. Met broeikasgassen' }], stap, id => { stap = id; $('alb').value = STAP[id].alb; planeet(); });
  function planeet() {
    const svg = $('planeet-svg'), alb = w('alb') / 100, lucht = STAP[stap].lucht, t = K.evenwicht(K.ZON, alb, lucht ? K.DOORLAAT : 1);
    $('o-alb').textContent = nl(alb * 100) + ' procent'; $('planeet-getal').textContent = graad(t, 0);
    $('planeet-tekst').textContent = Math.round(alb * 100) === STAP[stap].alb ? STAP[stap].tekst : `Bij ${nl(alb * 100)} procent weerkaatsing ligt het evenwicht op ${graad(t, 0)}. ` + (t < 0 ? 'Water bevriest.' : 'Water blijft vloeibaar.') + ` De planeet straalt dan ${nl(K.ZON / 4 * (1 - alb))} watt per vierkante meter uit, precies wat zij opneemt.`;
    const b = maat(svg, b => b < 560 ? 330 : 400); if (!b) return;
    const klein = b < 560, h = klein ? 330 : 400, R = klein ? 62 : 92, cx = b * (klein ? .53 : .52), cy = h / 2, schaal = (klein ? 34 : 52) / 340, land = warm(t, -45, 45);
    const thermo = b - (klein ? 34 : 60), ty = v => h - 46 - (v + 60) / 110 * (h - 80);
    let s = vak(0, 0, b, h, '#e4f1f7') + rond(-h * .62, cy, h * .82, '#ffe58a') + rond(-h * .62, cy, h * .775, '#ffdb5e') + rond(-h * .62, cy, h * .73, '#ffcb2e') + woord(12, cy + 5, 'zon', 16, 'class="vet"');
    s += pijl(h * .24, cy, cx - R - 6, cy, 340 * schaal, '#f5b700');
    if (alb > .005) s += pijl(cx - R * .62, cy - R * .82, h * .22, 26, 340 * alb * schaal, '#fbe08c');
    if (lucht) s += rond(cx, cy, R * 1.26, '#a7d3ea') + rond(cx, cy, R * 1.13, '#cfe7f3');
    s += rond(cx, cy, R, land, 2.5);
    if (alb > .005) { const n = Math.min(1, alb / .6), wolk = (x, y, m) => vlek(`M${f1(x - 20 * m)} ${f1(y)}a${f1(8 * m)} ${f1(8 * m)} 0 0 1 ${f1(7 * m)} ${f1(-8 * m)}a${f1(11 * m)} ${f1(11 * m)} 0 0 1 ${f1(21 * m)} ${f1(-1 * m)}a${f1(7 * m)} ${f1(7 * m)} 0 0 1 ${f1(9 * m)} ${f1(9 * m)}Z`, '#fff');
      s += `<clipPath id="bol"><path d="${steken(kring(cx, cy, R))}"/></clipPath><g clip-path="url(#bol)">` + vak(cx - R, cy - R, 2 * R, R * (.1 + .5 * n), '#fff') + vak(cx - R, cy + R * (.9 - .5 * n), 2 * R, R, '#fff') + '</g>' + wolk(cx - R * .3, cy - R * .12, R / 62 * (.5 + n * .6)) + wolk(cx + R * .32, cy + R * .24, R / 62 * (.5 + n * .6)); }
    const uit = 340 * (1 - alb) * schaal, u0 = cx + R * (lucht ? 1.32 : 1.05);
    s += pijl(u0, cy, Math.min(thermo - (klein ? 22 : 46), u0 + (klein ? 60 : 150)), cy, uit, '#e0402f');
    if (lucht) s += golf(cx + R * .55, cy - R * .88, cx + R * .86, cy - R * 1.2, '#e0402f', 3.5, 2) + golf(cx + R * 1.12, cy - R * .8, cx + R * .8, cy - R * .5, '#e0402f', 3.5, 2) + golf(cx + R * .55, cy + R * .88, cx + R * .86, cy + R * 1.2, '#e0402f', 3.5, 2) + golf(cx + R * 1.12, cy + R * .8, cx + R * .8, cy + R * .5, '#e0402f', 3.5, 2);
    s += vak(thermo - 9, ty(50), 18, ty(-60) - ty(50), '#fff', 2, 9) + vak(thermo - 5, ty(t), 10, ty(-60) - ty(t) + 6, land, 0, 4) + rond(thermo, ty(-60) + 8, 15, land, 2);
    s += [0, 15, -40].map(v => pad(`M${thermo - 14} ${f1(ty(v))}h28`, 'none', 1.5)).join('') + (klein ? [0, 15, -40].map(v => woord(thermo - 17, ty(v) + 5, nl(v), 14.5, 'text-anchor="end"')).join('') : woord(thermo - 17, ty(0) + 5, '0', 15, 'text-anchor="end"') + woord(thermo - 17, ty(15) + 5, '15', 15, 'text-anchor="end"') + woord(thermo - 17, ty(-40) + 5, '−40', 15, 'text-anchor="end"'));
    const m = 14.5, y = klein ? h - 12 : h - 16;
    if (!klein) s += woord(h * .3, cy + 340 * schaal / 2 + 34, `zonlicht: ${nl(340)}`, m, 'class="vet"') + (alb > .005 ? woord(h * .3, 24, `teruggekaatst: ${nl(340 * alb)}`, m, 'class="vet"') : '') + woord(u0 + 6, cy + uit / 2 + 34, `warmte: ${nl(340 * (1 - alb))}`, m, 'class="vet"');
    else s += woord(12, y, `in 340 · terug ${nl(340 * alb)} · uit ${nl(340 * (1 - alb))}`, m, 'class="vet"');
    svg.innerHTML = s;
  }
  op(['alb'], planeet);

  /* ---- De luchtlaag: van welke hoogte ontsnapt de warmte? ---- */
  op(['ppm'], () => {
    const svg = $('lucht-svg'), ppm = Math.round(140 * 2 ** w('ppm')), d = 1.2 * Math.log2(ppm / 280), grond = 14 + d, hoogte = (grond + 18) / 6.5, begin = 32 / 6.5;
    $('o-ppm').textContent = ppm + ' ppm';
    $('lucht-tekst').textContent = (ppm > 270 && ppm < 292 ? 'Zo was het voor de industrie, in 1750. ' : ppm >= 420 && ppm <= 436 ? 'Dit is de lucht van 2026. ' : ppm <= 185 && ppm > 172 ? 'Zo weinig CO₂ zat er in de lucht tijdens de laatste ijstijd. ' : '') + `De warmte ontsnapt gemiddeld van ${nl(hoogte, 2)} kilometer hoogte. ` + (Math.abs(d) < .05 ? '' : `Dat is ${nl(Math.abs(hoogte - begin) * 1000)} meter ${d > 0 ? 'hoger' : 'lager'} dan in 1750, en daardoor is het aan de grond ${graad(Math.abs(d))} ${d > 0 ? 'warmer' : 'kouder'}.`);
    const b = maat(svg, b => b < 560 ? 380 : 420); if (!b) return;
    const klein = b < 560, h = klein ? 380 : 420, Y = km => h - 44 - km / 11 * (h - 74), X = klein ? b * .66 : b * .7, lx = 48;
    let s = ''; for (let i = 0; i < 44; i++) { const km = i / 4; s += vak(lx, Y(km + .25), X - lx, Y(km) - Y(km + .25) + .8, warm(grond - 6.5 * km, -62, 34)); }
    const q = v => lx + v * (klein ? .55 : 1);
    s += vlek(`M${lx} ${Y(0)}L${lx} ${Y(1)}Q${q(40)} ${Y(1.6)} ${q(74)} ${Y(4.6)}L${q(92)} ${Y(4.1)}L${q(112)} ${Y(3)}L${q(128)} ${Y(3.3)}Q${q(170)} ${Y(.7)} ${X} ${Y(.15)}V${Y(0)}Z`, '#3d5a4c') + vlek(`M${q(74)} ${Y(4.6)}L${q(92)} ${Y(4.1)}L${q(104)} ${Y(3.4)}L${q(88)} ${Y(3.6)}L${q(78)} ${Y(3.2)}L${q(62)} ${Y(3.55)}Z`, '#fff') + vak(lx, Y(0), X - lx, 10, '#2c4438');
    const n = klein ? 3 : 5, x0 = lx + (klein ? 96 : 190), st = (X - x0 - 14) / n;
    for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * st, o = Y(hoogte); s += golf(x - 10, Y(.4), x - 10, Y(1.55), '#fff', 3) + golf(x + 10, Y(2.1), x + 10, Y(3.35), '#fff', 3) + golf(x, o - 6, x, Y(10.2), '#e0402f', 4); }
    s += pad(`M${lx} ${f1(Y(hoogte))}H${b - 8}`, 'none', 3, T) + pad(`M${lx} ${f1(Y(begin))}H${X}`, 'none', 2, '#fff', 'stroke-dasharray="6 6"');
    s += [0, 2, 4, 6, 8, 10].map(v => woord(lx - 8, Y(v) + 5, v, 14.5, 'text-anchor="end"')).join('') + woord(6, 18, 'km hoog', 14.5) + woord(lx + 10, Y(9.3), `${nl(grond - 6.5 * 9.3)}°`, 15, 'class="vet"' + omrand) + woord(lx + 10, Y(6.6), `${nl(grond - 6.5 * 6.6)}°`, 15, 'class="vet"' + omrand);
    // vergroting van de laag tussen 4 en 6 km
    const vx = X + (klein ? 10 : 34), vb = b - vx - 8, vy = 30, vh = h * .62, Z = km => vy + vh - (km - 3.9) / 2.1 * vh;
    s += pad(`M${X} ${f1(Y(6))}L${vx} ${vy}M${X} ${f1(Y(3.9))}L${vx} ${vy + vh}`, 'none', 1.5, '#8fa9b8');
    for (let i = 0; i < 30; i++) { const km = 3.9 + i * .07; s += vak(vx, Z(km + .07), vb, Z(km) - Z(km + .07) + .8, warm(grond - 6.5 * km, -62, 34)); }
    s += pad(`M${vx} ${f1(Z(begin))}h${vb}`, 'none', 2, '#fff', 'stroke-dasharray="6 6"') + pad(`M${vx} ${f1(Z(hoogte))}h${vb}`, 'none', 4) + vak(vx, vy, vb, vh, 'none', 2, 4);
    s += woord(vx + 8, Z(hoogte) + (d >= 0 ? -10 : 22), 'hier −18°', 15, 'class="vet" ' + omrand) + (Math.abs(d) > .3 ? woord(vx + 8, Z(begin) + (d >= 0 ? 20 : -9), '1750', 14.5, omrand) : '') + woord(vx, vy - 10, 'vergroot', 14.5);
    s += woord(b - 10, Y(0) - 2, `${nl(grond, 1)}°`, klein ? 24 : 32, 'text-anchor="end" class="vet"') + woord(b - 10, Y(0) + 20, 'aan de grond', 14.5, 'text-anchor="end"') + woord(lx, h - 10, klein ? 'warm onderaan, koud bovenin' : 'de lucht wordt 6,5 graden kouder per kilometer', 14.5);
    svg.innerHTML = s;
  });

  /* ---- Terugkoppelingen (IPCC AR6, tabel 7.10) ---- */
  const TERUG = { damp: 1.30, ijs: .35, wolk: .42 }, PLANCK = 3.22;
  const lijst = () => Object.keys(TERUG).filter(k => $('t-' + k).getAttribute('aria-pressed') === 'true');
  const doekje = { damp: () => vak(0, 90, 300, 50, '#2f86c1') + vlek('M0 92q25 -10 50 0t50 0t50 0t50 0t50 0t50 0V140H0Z', '#2f86c1') + [50, 120, 190, 255].map((x, i) => pad(`M${x} 80q-9 -10 0 -20t0 -20t0 -18`, 'none', 5, i % 2 ? '#f3a27f' : '#e2654d')).join(''), ijs: () => vak(0, 84, 300, 56, '#174a78') + vlek('M0 84L24 66H118L150 84L140 104H0Z', '#fff') + vlek('M178 84l12 -10h34l14 10l-8 10h-46Z', '#fff') + pijl(96, 6, 78, 60, 12, '#f5b700') + pijl(56, 58, 34, 14, 10, '#fbe08c') + pijl(262, 6, 256, 82, 12, '#f5b700'), wolk: () => vak(0, 116, 300, 24, '#6d9a7c') + vlek('M46 72a22 22 0 0 1 18 -26a34 34 0 0 1 64 -8a26 26 0 0 1 34 14a20 20 0 0 1 8 20Z', '#fff') + vlek('M200 44a14 14 0 0 1 14 -14a20 20 0 0 1 38 0a12 12 0 0 1 14 14Z', '#fff') + golf(110, 112, 110, 80, '#e0402f', 4, 2) + golf(232, 112, 232, 56, '#e0402f', 4, 3) };
  Object.keys(TERUG).forEach(k => { const e = $('t-' + k); e.querySelector('svg').innerHTML = doekje[k](); weef(e.querySelector('svg')); e.addEventListener('click', () => { e.setAttribute('aria-pressed', e.getAttribute('aria-pressed') !== 'true'); terug(); }); });
  function terug() {
    const aan = lijst(), l = PLANCK - aan.reduce((s, k) => s + TERUG[k], 0), dT = K.F2 / l, svg = $('terug-svg'), b = maat(svg, 120);
    $('terug-tekst').textContent = `Een verdubbeling van CO₂ geeft ${graad(dT)} opwarming. ` + (!aan.length ? 'Dat is alleen het gas zelf, zonder dat de aarde reageert.' : aan.length === 3 ? 'Met alles aan is dat bijna drie keer zoveel als het gas alleen. Het IPCC weegt ook metingen en het verre verleden mee, en komt op 3 graden, waarschijnlijk tussen 2,5 en 4.' : (aan.length === 1 ? 'De opwarming door het gas zelf (1,2 graad) wordt hierdoor versterkt.' : 'Zulke versterkingen heten terugkoppelingen. Ze versterken ook elkaar: twee samen doen meer dan de som van beide.'));
    if (!b) return; const X = t => 14 + t / 5 * (b - 40);
    svg.innerHTML = vak(X(2.5), 14, X(4) - X(2.5), 62, '#ffe9a8') + woord(X(3.25), 34, b < 500 ? 'IPCC' : 'waarschijnlijk volgens IPCC', 14.5, 'text-anchor="middle"') + vak(14, 42, X(dT) - 14, 30, warm(dT, -5, 5), 2, 4) + pad(`M${f1(X(1.22))} 42v30`, 'none', 2, T, 'stroke-dasharray="4 4"') + [0, 1, 2, 3, 4, 5].map(v => pad(`M${f1(X(v))} 78v7`) + woord(X(v), 104, v + '°', 15, 'text-anchor="middle"')).join('');
  }
  bij(terug);
})();
