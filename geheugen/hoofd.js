/* Het hoofd van opzij met zes onderdelen, en de proef met spiegeltekenen die liet zien dat er meer dan één geheugen is. */
(function () {
  'use strict';
  const T = window.Teken, B = window.Bewaar, { $ } = T, { bordje, f1 } = window.Helder;
  const DEEL = [
    { id: 'voor', n: 1, naam: 'Prefrontale schors', bij: [92, 40], klein: [92, 44], spot: [196, 168], kleur: '#ffb45c', tekst: 'Houdt vast waar je nu mee bezig bent, zoals het telefoonnummer dat je aan het intypen bent, en stuurt het zoeken in oude herinneringen. Is dit deel beschadigd, dan vergeten mensen vaak halverwege waar ze mee bezig waren.' },
    { id: 'hippo', n: 2, naam: 'Hippocampus', bij: [104, 556], klein: [104, 556], spot: [352, 276], kleur: '#d42a48', tekst: 'Knoopt beeld, geluid, geur, plek en tijd van één moment aan elkaar. Je hebt er twee, links en rechts. Zonder hippocampus kun je geen nieuwe gebeurtenissen meer onthouden, maar houd je veel oude herinneringen. De rode draden in de tekening lopen naar de plekken waar beeld, geluid en de rest liggen opgeslagen.' },
    { id: 'amyg', n: 3, naam: 'Amygdala', bij: [60, 500], klein: [60, 500], spot: [294, 280], kleur: '#8a4bc9', tekst: 'Merkt op dat iets eng of belangrijk is en zorgt dat de hippocampus het beter vastlegt. Daarom weet je nog waar je was toen je groot nieuws hoorde, al kloppen de details lang niet altijd.' },
    { id: 'schors', n: 4, naam: 'Hersenschors', bij: [574, 110], klein: [574, 110], links: true, spot: [452, 170], kleur: '#7fcdbb', tekst: 'Hier liggen de onderdelen van een herinnering opgeslagen: beeld achterin, geluid opzij, beweging bovenop. Met de tijd raken die stukken ook onderling verbonden en is de hippocampus minder nodig.' },
    { id: 'stria', n: 5, naam: 'Striatum', bij: [412, 24], klein: [412, 24], spot: [326, 214], kleur: '#3568d4', tekst: 'Leert gewoontes en vaste volgordes, met kleine beetjes tegelijk: de route naar je werk, de handelingen om koffie te zetten. Je kunt er niet over vertellen, je doet het.' },
    { id: 'klein', n: 6, naam: 'Kleine hersenen', bij: [586, 556], klein: [586, 556], links: true, spot: [424, 362], kleur: '#2f9e6b', tekst: 'Stelt bewegingen bij tot ze soepel en op tijd zijn. Die heb je nodig om te leren fietsen, typen en inparkeren.' }];
  const el = $('p-hoofd'), uit = $('hoofd-tekst'), lijst = $('hoofd-lijst'); let kies = 'hippo';
  function teken() {
    const b = el.getBoundingClientRect().width || 640, smal = b < 560; el.setAttribute('viewBox', '0 0 640 596'); el.style.aspectRatio = '640 / 596'; el.style.maxHeight = '620px';
    const K = id => DEEL.find(d => d.id === id).kleur, op = id => kies === id ? 1 : 0.55, deel = (id, s) => `<g data-deel="${id}" opacity="${op(id)}">${s}</g>`, v = T.vlak;
    let t = v('M300 24C186 24 112 88 104 170C102 196 106 208 98 230C94 246 88 254 78 276C70 294 56 306 57 318C58 330 76 331 87 334C90 344 80 350 80 361C80 370 90 373 90 380C86 387 85 396 90 406C93 417 87 426 92 442C99 464 126 470 162 465C192 461 212 456 226 451C236 492 236 540 222 596H462C444 550 446 490 474 430C522 370 544 300 534 220C520 98 418 24 300 24Z', '#f3e6dc');
    t += v('M132 206C126 110 206 50 312 50C430 50 512 122 512 224C512 290 500 356 462 398C430 420 396 408 376 412L330 402C326 366 296 344 246 340C190 340 136 290 132 206Z', '#fff');
    t += v('M316 302C308 330 314 350 324 372C332 394 338 414 338 470V596H370V470C370 412 376 384 376 352C376 326 372 310 362 300Z', '#dfe3ea');
    t += deel('schors', v('M152 196C150 112 222 68 312 68C422 68 494 134 494 222C494 270 470 300 436 308C402 314 372 300 342 302C304 306 282 330 242 322C208 314 204 288 182 272C158 254 152 226 152 196Z', K('schors'), T.INK, 2.5));
    t += deel('voor', v('M152 196C151 132 193 91 250 75C244 110 232 140 236 176C238 204 224 226 196 244Q188 262 182 272C158 254 152 226 152 196Z', K('voor'), T.INK, 2.5));
    t += T.lijn('M188 160q18 -10 30 12M272 84q-8 26 18 36M322 82q18 16 4 36t16 30M384 92q-14 22 8 36M438 128q-26 8 -20 30M472 190q-26 -8 -34 14M470 250q-22 -14 -36 2M196 262q14 -14 36 -6', '#1b2240', 2.5, 'opacity=".35"');
    t += v('M256 206C262 168 316 152 362 166C408 182 424 214 404 236C394 214 368 196 336 196C308 196 296 210 284 222C272 230 252 226 256 206Z', '#f6fbfa', '#8fb8b0', 2);
    // draden van de hippocampus naar de stukken in de schors
    if (kies === 'hippo' || kies === 'schors') t += [[448, 150], [474, 226], [376, 118], [292, 130], [204, 206]].map(([x, y]) => T.wol(`M372 268Q${(x + 372) / 2 + 14} ${(y + 268) / 2 - 24} ${x} ${y}`, 5) + T.stip(x, y, 7, T.INK)).join('');
    t += deel('stria', v('M292 226C296 204 324 200 346 210C364 220 362 240 342 242C322 244 300 246 292 226Z', K('stria'), T.INK, 2.5));
    t += deel('hippo', v('M314 282C318 268 342 264 364 268C392 272 408 262 404 246C402 236 390 240 388 230C402 220 422 232 420 252C418 282 388 294 360 290C346 288 334 298 322 296C314 294 312 288 314 282Z', K('hippo'), T.INK, 2.5));
    t += deel('amyg', v('M282 282C280 268 298 262 306 272C314 284 306 296 296 296C288 296 283 290 282 282Z', K('amyg'), T.INK, 2.5));
    t += deel('klein', v('M372 340C376 312 420 306 452 318C484 330 484 372 460 390C432 408 388 398 376 376Z', K('klein'), T.INK, 2.5) + T.lijn('M382 346q40 -18 92 0M378 362q46 -10 100 0M386 380q36 0 80 -2', '#1b2240', 2, 'opacity=".4"'));
    t += v('M113 217q-9 13 0 27q8 -13 0 -27Z', '#8fb8b0') + T.lijn('M94 194q16 -12 36 -6', '#c9ac98', 6);
    const maat = Math.max(16, 14.5 / (b / 640)); t += DEEL.map(d => `<g role="button" tabindex="0" data-deel="${d.id}" aria-label="${d.naam}" aria-pressed="${kies === d.id}">${bordje({ x: d.bij[0], y: d.bij[1], n: d.n, naam: smal ? '' : d.naam, naar: d.spot, maat, aan: kies === d.id, links: d.links })}</g>`).join('');
    el.innerHTML = t; const d = DEEL.find(x => x.id === kies); uit.innerHTML = `<b>${d.naam}.</b> ${d.tekst}`; [...lijst.children].forEach((k, i) => k.setAttribute('aria-pressed', DEEL[i].id === kies));
  }
  lijst.innerHTML = DEEL.map(d => `<button type="button" data-deel="${d.id}"><b>${d.n}</b>${d.naam}</button>`).join('');
  const klik = e => { const g = e.target.closest('[data-deel]'); if (!g) return; if (e.type === 'keydown') { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); } kies = g.dataset.deel; teken(); if (e.type === 'keydown') el.querySelector(`[role=button][data-deel=${kies}]`)?.focus(); };
  el.addEventListener('click', klik); el.addEventListener('keydown', klik); lijst.addEventListener('click', klik); T.opnieuw(teken);

  /* ---- spiegeltekenen: je vinger of muis stuurt de pen, maar omhoog is omlaag ---- */
  const S = $('p-spiegel'), vlak = $('spiegel-vlak'), st = $('spiegel-tekst'), W = 360, H = 330, C = [180, 172], RUIM = 15;
  const punt = i => { const r = i % 2 ? 62 : 138, h = -Math.PI / 2 + i * Math.PI / 5; return [C[0] + Math.cos(h) * r, C[1] + Math.sin(h) * r]; };
  const baan = []; for (let i = 0; i < 10; i++) { const a = punt(i), c = punt((i + 1) % 10); for (let k = 0; k < 24; k++) baan.push([a[0] + (c[0] - a[0]) * k / 24, a[1] + (c[1] - a[1]) * k / 24]); } baan.push(baan[0]);
  let pen, ver, sporen, fouten, buiten, t0, rondes = [], bezig = false, vorig = null;
  const af = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const begin = () => { pen = [...baan[0]]; ver = 0; sporen = [[...pen]]; fouten = 0; buiten = false; t0 = 0; bezig = true; vorig = null; };
  function tekenS() {
    S.setAttribute('viewBox', `0 0 ${W} ${H}`); S.style.aspectRatio = `${W} / ${H}`; const d = T.kromme(baan) + 'Z';
    S.innerHTML = T.balk(0, 0, W, H, '#edf6f3', 12) + T.lijn(d, T.INK, RUIM * 2 + 5) + T.lijn(d, '#fff', RUIM * 2) + (ver ? T.lijn(T.kromme(baan.slice(0, ver + 1)), '#ffe39a', RUIM * 2 - 4) : '') + T.lijn(T.kromme(sporen), buiten ? T.BLAUW : T.ROOD, 3.5) + T.knoop(...baan[0], 8) + T.stip(...pen, 7, T.GEEL, T.INK, 2.5) + (ver === 0 && !t0 ? T.zeg('begin bij', C[0], 164, { anker: 'middle', maat: 13 }) + T.zeg('de stip, ga', C[0], 180, { anker: 'middle', maat: 13 }) + T.zeg('rechtsom', C[0], 196, { anker: 'middle', maat: 13 }) : '');
  }
  function schuif(dx, dy) {
    if (!bezig) return; if (!t0) t0 = performance.now();
    pen = [Math.min(W - 4, Math.max(4, pen[0] + dx)), Math.min(H - 4, Math.max(4, pen[1] - dy))]; sporen.push([...pen]); // hier zit de spiegel: min in plaats van plus
    for (let k = Math.min(baan.length - 1, ver + 16); k > ver; k--) if (af(pen, baan[k]) < RUIM) { ver = k; break; }
    const nu = baan.reduce((m, q) => Math.min(m, af(pen, q)), 999) > RUIM; if (nu && !buiten) fouten++; buiten = nu;
    if (ver >= baan.length - 2) { bezig = false; rondes.push({ s: (performance.now() - t0) / 1000, fouten }); klaar(); }
    tekenS();
  }
  function klaar() {
    const r = rondes.at(-1), n = rondes.length; let t = `Ronde ${n}: ${T.getal(r.s, 0)} seconden en ${r.fouten} keer buiten de baan. `;
    if (n < 3) t += 'Doe hem nog eens, het liefst drie keer.'; else { const a = rondes[0], beter = r.s < a.s || r.fouten < a.fouten; t += beter ? `In ronde 1 had je ${T.getal(a.s, 0)} seconden nodig en ging je ${a.fouten} keer buiten de baan. Je hand is beter geworden, terwijl je waarschijnlijk niet kunt uitleggen wat je precies anders doet.` : `In ronde 1 had je ${T.getal(a.s, 0)} seconden nodig en ging je ${a.fouten} keer buiten de baan. Je bent dus nog niet beter geworden. Meestal komt dat na een paar rondes meer.`; B.zet('spiegel', [a, r]); }
    st.textContent = t; $('spiegel-weer').textContent = 'Volgende ronde';
    $('p-ronden').removeAttribute('hidden'); const b = T.svg($('p-ronden'), 24 + Math.min(n, 6) * 26), l = rondes.slice(-6), max = Math.max(...l.map(x => x.s)); $('p-ronden').innerHTML = l.map((x, i) => T.zeg(`Ronde ${n - l.length + i + 1}`, 0, 24 + i * 26) + T.balk(84, 11 + i * 26, x.s / max * (b - 260), 16, T.ROOD, 8) + T.zeg(`${T.getal(x.s, 0)} s, ${x.fouten} fout`, 94 + x.s / max * (b - 260), 24 + i * 26)).join('');
  }
  vlak.addEventListener('pointerdown', e => { vlak.setPointerCapture(e.pointerId); vorig = [e.clientX, e.clientY]; });
  vlak.addEventListener('pointermove', e => { if (!vorig) return; const s = W / (S.getBoundingClientRect().width || W); schuif((e.clientX - vorig[0]) * s, (e.clientY - vorig[1]) * s); vorig = [e.clientX, e.clientY]; });
  ['pointerup', 'pointercancel'].forEach(n => vlak.addEventListener(n, () => { vorig = null; }));
  vlak.addEventListener('keydown', e => { const k = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key]; if (k) { e.preventDefault(); schuif(...k); } });
  $('spiegel-weer').addEventListener('click', () => { begin(); tekenS(); st.textContent = 'De ster staat klaar. De klok loopt zodra je beweegt.'; });
  begin(); tekenS(); void f1;
})();
