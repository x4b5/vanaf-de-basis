/* Het hoofd in doorsnede met de seconden rond kippenvel, en de tijdlijn van een halve seconde. De sterkte van caudatus en accumbens is een schets naar Salimpoor e.a. (2011). */
(function () {
  'use strict';
  const T = window.Teken, M = window.Meten, K = window.Klank, H = window.Helder, { $, f, INK } = T;
  // [naam, uitleg, plek, label, kleur, vorm]
  const DELEN = [
    ['Gehoorschors', 'Bovenop de slaapkwab, links en rechts. Hier worden toonhoogte, klankkleur en melodie uit elkaar gehaald. Deze plek doet het hele stuk mee.', [552, 246], [726, 160], '#178fa6'],
    ['Voorhoofdskwab', 'Het onderste deel houdt bij wat er volgens de regels zou moeten komen. Een onverwacht akkoord valt hier op, net als een zin die krom loopt.', [300, 212], [120, 168], '#3f9b46'],
    ['Bewegingsschors', 'Regelt je bewegingen en luistert mee naar de maat, ook als je stilzit.', [476, 88], [640, 40], '#3a5fc4'],
    ['Nucleus caudatus', 'Hoort bij verwachten en willen hebben. In het onderzoek was deze plek vooral actief in de seconden vóór het kippenvel.', [420, 168], [250, 56], '#e8a51d'],
    ['Nucleus accumbens', 'Hoort bij genieten. Op het moment van het kippenvel nam deze plek het over.', [374, 252], [110, 262], '#d6402b'],
    ['Amygdala', 'Kijkt of iets ertoe doet voor je gevoel, prettig of dreigend. Reageert op verrassende akkoorden.', [428, 300], [120, 346], '#b0357a'],
    ['Hippocampus', 'Koppelt muziek aan herinneringen: waar je was, en met wie, toen je dit nummer leerde kennen.', [520, 306], [742, 262], '#7c3fc8']
  ];
  let deel = 0, nu = -15;
  const caud = t => t < 0.5 ? 0.15 + 0.85 * Math.exp(-(((t + 3) / 5) ** 2)) : Math.max(0.15, (0.15 + 0.85 * Math.exp(-(((0.5 + 3) / 5) ** 2))) * Math.exp(-(t - 0.5) / 1.2)), acc = t => 0.12 + 0.88 * Math.exp(-(((t - 1) / (t < 1 ? 1.5 : 2.6)) ** 2));
  function brein() {
    const el = $('p-brein'), bb = el.getBoundingClientRect().width || 900, klein = bb < 640; el.setAttribute('viewBox', klein ? '170 24 560 586' : '0 0 880 610'); const maat = Math.max(16, 14.5 / (bb / (klein ? 560 : 880))), aan = i => deel === i + 1, w = i => aan(i) ? 5 : 2;
    const c = caud(nu), a = acc(nu), kl = (i, st) => `color-mix(in srgb, ${DELEN[i][4]} ${Math.round(12 + 88 * st)}%, #fff)`, r = (i, st = 1) => `fill="${kl(i, st)}" stroke="${INK}" stroke-width="${w(i)}" data-deel="${i + 1}" style="cursor:pointer"`;
    let s = T.vlak('M470 26C330 20 232 82 218 184C214 214 204 232 188 262C184 276 206 280 208 290C210 304 200 310 206 320C212 328 206 338 210 350C216 380 262 382 306 380C330 384 336 420 330 466H610C604 420 640 380 682 330C742 250 726 130 640 72C590 38 530 28 470 26Z', '#fbe9dd');
    s += T.vlak('M462 52C360 46 262 96 252 186C246 240 284 274 340 272C356 316 400 340 470 330C530 344 590 336 640 306C700 262 712 176 664 118C620 70 540 54 462 52Z', '#f6d3cf', INK, 2);
    // windingen, bleek
    s += T.lijn('M290 130C318 146 306 176 280 184M340 92C356 122 340 140 330 150M400 70C404 100 392 116 380 122M540 72C536 100 556 116 550 140M600 96C586 124 606 140 600 168M650 140C626 150 640 180 620 196M676 200C646 200 646 226 622 236M660 262C636 254 620 270 600 262M262 226C290 220 300 240 326 236M460 324C470 316 486 322 498 316', '#dfa9a6', 4);
    s += T.lijn('M344 272C370 250 420 240 470 226C520 212 560 208 596 200', '#c98885', 5);
    // kleine hersenen en stam
    s += T.vlak('M560 338C590 322 650 312 662 336C672 368 630 396 590 390C560 384 546 356 560 338Z', '#f0dcc4', INK, 2) + T.lijn('M574 344C604 334 636 332 654 340M570 358C604 350 640 350 656 354M578 374C604 368 628 368 644 368', '#cfae86', 3) + T.vlak('M478 326C500 340 520 338 548 334C552 366 546 400 552 466H494C496 410 488 366 478 326Z', '#f3e4cd', INK, 2);
    // de gebieden
    s += `<path d="M452 53C470 52 492 53 508 56C506 86 500 108 486 130C470 136 454 130 448 120C458 98 456 74 452 53Z" ${r(2, 0.75)}/>` + `<path d="M262 196C280 184 318 184 334 200C344 220 330 240 306 242C280 242 258 222 262 196Z" ${r(1, 0.75)}/>`;
    s += `<path d="M508 246C530 226 580 218 604 226C612 240 596 258 566 264C540 270 510 268 508 246Z" ${r(0, 0.85)}/>`;
    if (c > 0.35) s += T.lijn('M366 226C356 172 408 146 456 158C500 170 512 206 504 226', '#ffe9a8', 26 + 22 * c, `opacity="${f(c * 0.9)}"`);
    s += `<path d="M350 226C338 160 402 126 462 142C512 156 528 200 510 234C504 240 496 236 498 226C506 200 490 176 456 170C424 164 396 178 394 206C394 232 384 242 370 240C358 240 352 236 350 226Z" ${r(3, c)}/>`;
    if (a > 0.35) s += T.stip(374, 256, 22 + 26 * a, '#ffc2b4', 'none', 0, `opacity="${f(a * 0.9)}"`);
    s += `<ellipse cx="374" cy="256" rx="24" ry="17" ${r(4, a)}/>` + `<ellipse cx="428" cy="300" rx="20" ry="16" ${r(5, 0.75)}/>` + `<path d="M452 306C450 290 474 284 500 288C540 292 566 284 580 270C592 268 594 280 586 290C566 314 520 322 480 318C464 318 454 316 452 306Z" ${r(6, 0.75)}/>`;
    s += DELEN.map(([naam, , naar, bij], i) => H.bordje({ x: klein ? naar[0] : bij[0], y: klein ? naar[1] : bij[1], n: i + 1, naam: klein ? '' : naam, naar: klein ? undefined : naar, maat, aan: aan(i) })).join('');
    // de twee krommen
    const x0 = klein ? 186 : 130, x1 = klein ? 714 : 760, y = 584, X = t => x0 + (t + 15) / 20 * (x1 - x0), lijn = fn => { const p = []; for (let t = -15; t <= 5; t += 0.2) p.push([X(t), y - 62 * fn(t)]); return p; };
    s += T.balk(x0 - 14, 482, x1 - x0 + 28, 126, '#fff', 8) + T.lijn(`M${x0} ${y}H${x1}`, INK, 1.5) + T.lijn(`M${f(X(0))} 490V${y}`, INK, 1.5, 'stroke-dasharray="3 6"') + T.lijn(T.kromme(lijn(caud)), DELEN[3][4], 5) + T.lijn(T.kromme(lijn(acc)), DELEN[4][4], 5, 'stroke-dasharray="12 8"') + T.stip(X(nu), y - 62 * c, 9, DELEN[3][4], INK, 2.5) + T.stip(X(nu), y - 62 * a, 9, DELEN[4][4], INK, 2.5) + T.zeg(klein ? 'caudatus' : 'caudatus, verwachten', X(-14.8), 504, { maat, vet: 1 }) + T.zeg(klein ? 'accumbens' : 'accumbens, genieten', X(5), 504, { maat, vet: 1, anker: 'end' });
    el.innerHTML = s; const n = Math.abs(nu); $('o-seconde').textContent = nu < -0.05 ? `nog ${T.getal(n, 0)} ${Math.round(n) === 1 ? 'seconde' : 'seconden'}` : nu < 0.4 ? 'nu' : `${T.getal(n, 0)} ${Math.round(n) === 1 ? 'seconde' : 'seconden'} erna`;
    if (!deel) $('brein-tekst').textContent = nu < -9 ? 'Het stuk begint. Je gehoorschors volgt de tonen. Klik op een cijfer voor uitleg.' : nu < -0.3 ? 'De spanning loopt op. De caudatus wordt actief: je weet dat er iets komt.' : nu < 2.5 ? 'Het moment zelf. De accumbens neemt het over.' : 'Het kippenvel is voorbij en de activiteit in beide gebieden neemt weer af.';
  }
  const lijst = $('brein-lijst'); lijst.innerHTML = DELEN.map(([naam], i) => `<button type="button" data-cijfer="${i + 1}" aria-pressed="false"><b>${i + 1}</b>${naam}</button>`).join('');
  function kies(n) { deel = n; [...lijst.children].forEach((k, i) => k.setAttribute('aria-pressed', i + 1 === n)); if (n) $('brein-tekst').textContent = `${DELEN[n - 1][0]}. ${DELEN[n - 1][1]}`; brein(); }
  const klik = e => { const k = e.target.closest('[data-cijfer],[data-deel]'); if (k) { const n = +(k.dataset.cijfer || k.dataset.deel); kies(n === deel ? 0 : n); } }; lijst.addEventListener('click', klik); $('p-brein').addEventListener('click', klik);
  $('seconde').addEventListener('input', () => { nu = $('seconde').value / 10; kies(0); }); T.opnieuw(brein);

  // een stukje van 24 tellen opbouw, een tel stilte en dan de ontlading
  const AK = [[45, 60, 64, 69], [41, 60, 65, 69], [38, 62, 65, 69], [40, 60, 64, 67], [41, 60, 65, 72], [43, 60, 65, 74]], TOP = [76, 77, 77, 79, 81, 83];
  K.knop($('hoor-brein'), () => { kies(0); const s = 0.625; return { duur: 20, zet(nul, bus) { const slag = (soort, tel, v) => K.trom({ soort, t: nul + tel * s, v, naar: bus });
    AK.forEach((a, i) => { const v = 0.3 + i * 0.09, d = i === 5 ? 3 : 4; a.forEach(m => K.toon({ m, t: nul + i * 4 * s, d: d * s, v, staat: true, boven: [1, 0.4, 0.2, 0.1], naar: bus })); for (let k = 0; k < d * 2; k++) K.toon({ m: a[1 + [0, 1, 2, 1][k % 4]] + 12, t: nul + (i * 4 + k / 2) * s, d: s * 0.5, v: v * 0.8, naar: bus }); if (i > 1) K.toon({ m: TOP[i], t: nul + i * 4 * s, d: d * s, v: v * 0.9, naar: bus }); if (i > 2) for (let k = 0; k < d; k++) slag('bas', i * 4 + k, 0.35 + i * 0.07); });
    for (let k = 0; k < 12; k++) slag('klap', 20 + k / 4, 0.08 + k * 0.03);
    [[0, [36, 48, 60, 64, 67, 72, 76, 84]], [4, [41, 53, 60, 65, 69, 72, 81]]].forEach(([t, a]) => a.forEach(m => K.toon({ m, t: nul + (24 + t) * s, d: 3.9 * s, v: 0.42, naar: bus }))); for (let k = 0; k < 7; k++) { slag(k % 2 ? 'klap' : 'bas', 24 + k, 0.7); slag('hat', 24 + k, 1); slag('hat', 24.5 + k, 1); } },
    bij(t) { nu = M.klem(t - 15, -15, 5); $('seconde').value = nu * 10; brein(); } }; });

  // --- een halve seconde ---
  const STAP = [[0, 'Trommelvlies', 'De lucht duwt tegen je trommelvlies.', '#d9693f'], [2, 'Gehoorzenuw', 'Het slakkenhuis heeft de klank op toonhoogte gesorteerd. De eerste stroomstootjes lopen door de gehoorzenuw.', '#d97a0c'], [6, 'Hersenstam', 'De signalen van links en rechts komen samen. Je hersenstam vergelijkt ze en weet waar het geluid vandaan komt.', '#a88312'], [30, 'Gehoorschors', 'Het signaal bereikt de hersenschors. Er is nog geen melodie, wel een begin van een toon.', '#3f9b46'], [100, 'Eén toon', 'Je brein heeft de boventonen samengevoegd tot één toon met een hoogte en een klankkleur. Ook heeft het bepaald bij welke melodie of welk instrument die toon hoort.', '#178fa6'], [180, 'Klopt het?', 'De toon wordt vergeleken met wat je verwachtte. Was het een verrassing, dan is dat nu te meten op je hoofdhuid.', '#3a5fc4'], [350, 'Wat betekent het?', 'Geheugen en gevoel doen mee. Je herkent het liedje, je voelt een klein beetje spanning of opluchting. Ondertussen is de volgende noot al onderweg.', '#7c3fc8']];
  function halve() { const el = $('p-halve'), ms = 500 * ($('ms').value / 100) ** 2, b = T.svg(el, 150), X = t => 14 + Math.sqrt(t / 500) * (b - 28), smal = b < 620; let i = STAP.length - 1; while (STAP[i][0] > ms + 0.01) i--; let s = T.lijn(`M14 78H${b - 14}`, '#e3dbe4', 10) + T.lijn(`M14 78H${f(X(ms))}`, STAP[i][3], 10);
    STAP.forEach(([t, naam, , k], j) => { const x = X(t), op = j === i; s += T.stip(x, 78, op ? 15 : 9, j <= i ? k : '#fff', INK, op ? 3 : 2); if (!smal) s += T.zeg(naam, j === 0 ? 0 : x, j === 2 ? 18 : j % 2 ? 122 : 46, { anker: j === 0 ? 'start' : 'middle', vet: op, maat: 14.5 }); }); if (!smal) s = T.lijn(`M${f(X(6))} 26V62`, '#b9a9b9', 1.5) + s; if (smal) s += T.zeg(STAP[i][1], M.klem(X(STAP[i][0]), 0, b - 150), 44, { vet: 1 }); s += T.zeg('500 ms', b, smal ? 116 : 146, { anker: 'end', maat: 14.5 }); el.innerHTML = s;
    $('o-ms').textContent = `${T.getal(ms, ms < 10 ? 1 : 0)} milliseconden`; $('ms-tekst').textContent = STAP[i][2]; }
  $('ms').addEventListener('input', halve); T.opnieuw(halve);
})();
