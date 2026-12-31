/* De afdaling bovenaan. Eén schuif is de diepte; het water, de meters en wie je tegenkomt volgen daaruit.
   De strook die bovenin blijft staan (de dieptemeter) loopt mee met hoe ver je leest. */
(function () {
  'use strict';
  const { $, K, nl, meter, water, vak, rond, ei, pad, woord, zet, maat, bij, w, stil, ruis, reeks, f1 } = window.Teken, M = window.Model, { dier } = window.Dieren;
  const STOPS = [
    [0, 'Zee', 'zwemmer', 'Aan de oppervlakte', 'Boven je drukt alleen de lucht. Dat is al ongeveer 1 kilo op elke vierkante centimeter van je huid. Je merkt het niet, omdat je lichaam even hard terugduwt.'],
    [40, 'Duiker', 'duiker', 'Een duiker met een fles', 'Veertig meter is de grens voor sportduikers. De stikstof in samengeperste lucht maakt hier al wat dronken.'],
    [253, 'Record', 'vrijduiker', 'Op één adem', 'Herbert Nitsch liet zich in 2012 aan een gewicht naar 253,2 meter trekken. De lucht in zijn longen was daar samengeperst tot minder dan een vijfentwintigste van de ruimte die ze boven innam.'],
    [500, 'Pinguïn', 'pinguin', 'De keizerspinguïn', 'Geen vogel duikt dieper: meer dan 500 meter. Rond deze diepte hangen overdag ook miljarden kleine vissen, die \'s nachts naar boven trekken.'],
    [700, 'Bijlvis', 'bijlvis', 'De bijlvis', 'Zijn ogen staan omhoog, waar nog een restje daglicht vandaan komt. Zijn buik geeft zelf licht, zodat hij van onderaf geen schaduw is.'],
    [923, 'Bol', 'bol', 'De bathysfeer', 'William Beebe en Otis Barton hingen hier in 1934 in een stalen bol aan een kabel. Zij waren de eersten die dieren in de diepzee levend zagen. Rond 900 meter ziet een mens geen spoor daglicht meer.'],
    [1500, 'Zeeduivel', 'zeeduivel', 'De diepzeehengelvis', 'Eten is hier zo schaars dat jagen te veel kost. Dit vrouwtje wacht en laat een lampje het werk doen. Het licht komt van bacteriën in de hengel.'],
    [2500, 'Bron', 'kokerwormen', 'Kokerwormen bij een hete bron', 'Ze hebben geen mond en geen darmen. Bacteriën in hun lijf maken voedsel uit giftig gas dat uit de bodem komt.'],
    [2992, 'Dolfijn', 'spitssnuit', 'De dolfijn van Cuvier', 'Het diepste zoogdier dat ooit is gemeten: 2.992 meter, op één adem. Zijn ribben vouwen in en zijn longen klappen dicht. Dat kan, want zijn voorraad zuurstof zit in zijn bloed en spieren.'],
    [4000, 'Vlakte', 'dumbo', 'De dumbo-octopus', 'Hij zweeft boven de diepzeevlakte en slaat met twee vinnen. De gemiddelde diepte van de oceaan is ongeveer 3.700 meter. Zulk donker, koud water is dus de gewoonste plek op aarde.'],
    [8336, 'Diepste vis', 'slakdolf', 'De slakdolf', 'De diepste vis die ooit is gefilmd, in 2022 bij Japan. Geen harde schubben, geen zwemblaas, een lijf als gelei. Een paar honderd meter dieper kan een vis waarschijnlijk niet leven.'],
    [10935, 'Bodem', 'trieste', 'Challenger Deep', 'Het diepste punt van de oceaan. De duikboot Trieste bracht hier in 1960 de eerste mensen: Jacques Piccard en Don Walsh. Er leven vlokreeftjes, zeekomkommers en heel veel bacteriën.'],
  ];
  const svg = $('duik'), schuif = $('diepte'); let lamp = true, loopt = 0, sneeuw = [];
  for (let i = 0; i < 90; i++) sneeuw.push([ruis(i), ruis(i + 500), .8 + (i * 29 % 10) / 6]);
  const dichtst = d => STOPS.reduce((a, s) => Math.abs(s[0] - d) < Math.abs(a[0] - d) ? s : a);
  $('stops').innerHTML = STOPS.map(s => `<button type="button" data-d="${s[0]}"><b>${nl(s[0])}</b><span>${s[1]}</span></button>`).join('');
  function teken() {
    const d = w('diepte'), W = maat(svg, b => b < 640 ? 400 : 500); if (!W) return;
    const H = W < 640 ? 400 : 500, smal = W < 640, dag = Math.max(0, Math.min(1, 1 + Math.log10(M.licht(d)) / 9.5)), zicht = Math.max(dag ** 1.6, 0);
    const bx = smal ? 62 : W * .2, by = H * .5, sb = smal ? .55 : 1;
    const dx = smal ? W * .64 : W * .62, bereik = 30 + d * .11;
    let s = `<defs><linearGradient id="g-zee" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${water(d * .72)}"/><stop offset="1" stop-color="${water(d * 1.3 + 30)}"/></linearGradient><linearGradient id="g-lamp"><stop offset="0" stop-color="${K.lamp}" stop-opacity=".75"/><stop offset="1" stop-color="${K.lamp}" stop-opacity=".07"/></linearGradient></defs>`;
    s += vak(0, 0, W, H, 'url(#g-zee)');
    const top = H * .36 - d * 6;
    if (top > -20) s += vak(0, 0, W, top, '#e9f7fd') + pad(`M0 ${top}` + reeks(Math.ceil(W / 60) + 1, i => `q15 12 30 0t30 0`) + `V${top - 14}H0Z`, '#e9f7fd') + (top > 60 ? rond(W * .88, top * .4, 26, '#ffcf3d') : '');
    if (d < 260) s += reeks(5, i => pad(`M${W * (.1 + i * .2)} ${Math.max(top, 0)}l${-W * .05} ${H}h${W * .09}Z`, '#fff', 0, '', `opacity="${f1((1 - d / 260) * 1.4) / 10}"`));
    if (d > 60) s += sneeuw.map(([x, y, r]) => { const yy = ((y * H - d * 1.7) % H + H) % H; return rond(x * W, yy, r, '#fff', `opacity="${f1(5 * Math.min(1, (d - 60) / 200) * (lamp || dag > .3 ? 1 : .25)) / 10}"`); }).join('');
    const aan = lamp && d > 60;
    if (aan) s += pad(`M${bx + 40 * sb} ${by + 40 * sb}L${W} ${by - H * .42}V${by + H * .5}Z`, 'url(#g-lamp)');
    const grond = H - 70 + (M.BODEM - d) * 1.2;
    if (grond < H) s += pad(`M0 ${grond + 16}Q${W * .3} ${grond - 14} ${W * .55} ${grond + 8}T${W} ${grond}V${H}H0Z`, K.bodem) + zet(W * .36, grond + 6, .28, dier('komkommer', aan ? 1 : 0)) + zet(W * .9, grond + 14, .26, dier('vlokreeft', aan ? 1 : 0)) + zet(W * .47, grond + 26, .2, dier('vlokreeft', aan ? 1 : 0));
    STOPS.forEach(t => { const v = (t[0] - d) / bereik; if (Math.abs(v) < 1.6) { const y = t[0] === 0 ? Math.max(top + 14, -99) - d * 2 : t[2] === 'trieste' && grond < H ? grond - 66 * (smal ? .8 : 1.2) + v * 200 : by + v * H * .55; s += zet(dx, y, smal ? .8 : 1.45, dier(t[2], aan ? 1 : zicht)); } });
    s += zet(bx, by, sb, dier('duikboot', 1));
    svg.innerHTML = s; svg.setAttribute('aria-label', `Uitzicht op ${meter(d)} diepte: ${dichtst(d)[3]}.`);
    const t = dichtst(d), L = M.licht(d), mens = Math.log10(L);
    $('m-diepte').textContent = meter(d); $('m-druk').textContent = nl(M.totaal(d), M.totaal(d) < 10 ? 1 : 0) + ' kilo per cm²'; $('m-temp').textContent = nl(M.temp(d), 1) + ' °C';
    $('m-licht').textContent = L > .995 ? 'vol daglicht' : L > .01 ? nl(L * 100, L < .1 ? 1 : 0) + ' procent' : mens > -6 ? '1 op ' + nl(Number((1 / L).toPrecision(1))) : d < 900 ? 'minder dan een miljoenste' : d < 1000 ? 'alleen nog voor vissenogen' : 'geen';
    $('duik-kop').textContent = Math.abs(t[0] - d) < bereik ? t[3] : 'Onderweg'; $('duik-tekst').textContent = Math.abs(t[0] - d) < bereik ? t[4] : `Hier is vooral veel water. De volgende halte ligt op ${meter((STOPS.find(x => x[0] > d) || t)[0])}: ‘${(STOPS.find(x => x[0] > d) || t)[3]}’.`;
    [...$('stops').children].forEach(k => k.setAttribute('aria-pressed', Number(k.dataset.d) === t[0] && Math.abs(t[0] - d) < bereik));
    schuif.setAttribute('aria-valuetext', meter(d));
  }
  const stop = () => { cancelAnimationFrame(loopt); loopt = 0; $('daal').textContent = w('diepte') >= M.BODEM ? 'Ga terug naar boven' : 'Daal af'; };
  function naar(doel, duur, klaar) {
    cancelAnimationFrame(loopt); const van = w('diepte');
    if (stil.matches) { schuif.value = doel; teken(); loopt = 0; if (klaar) klaar(); else stop(); return; }
    let t0; const stap = t => { t0 = t0 || t; const q = Math.min(1, (t - t0) / duur), e = q < .5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2; schuif.value = van + (doel - van) * e; teken(); if (q < 1) loopt = requestAnimationFrame(stap); else if (klaar) klaar(); else stop(); };
    loopt = requestAnimationFrame(stap);
  }
  // rustig langs alle haltes, met bij elke halte even tijd om te lezen
  function tocht() {
    const d = w('diepte'), v = STOPS.find(s => s[0] > d + 1); if (!v) return stop();
    if (stil.matches) { naar(v[0], 0); return stop(); }
    naar(v[0], 1900, () => { let t0; const rust = t => { t0 = t0 || t; if (t - t0 < 4200) loopt = requestAnimationFrame(rust); else tocht(); }; loopt = requestAnimationFrame(rust); });
  }
  $('daal').addEventListener('click', () => { if (loopt) return stop(); if (w('diepte') >= M.BODEM) return naar(0, 3500); $('daal').textContent = 'Wacht hier'; tocht(); });
  $('lamp').addEventListener('click', e => { lamp = !lamp; e.currentTarget.setAttribute('aria-pressed', lamp); e.currentTarget.textContent = lamp ? 'Lamp aan' : 'Lamp uit'; teken(); });
  $('stops').addEventListener('click', e => { const k = e.target.closest('button'); if (k) { $('daal').textContent = 'Daal af'; naar(Number(k.dataset.d), 1100); } });
  schuif.addEventListener('input', () => { stop(); teken(); }); bij(teken);

  // dieptemeter: elk hoofdstuk heeft een eigen diepte, ertussen loopt de meter mee
  const strook = $('meter'), delen = [...document.querySelectorAll('main > section[data-diep]')]; let bezig = 0;
  function meet() {
    bezig = 0; const lees = innerHeight * .35, p = delen.map(x => [x.getBoundingClientRect().top - lees, Number(x.dataset.diep)]).map(([a, b]) => [-a, b]);
    // p[i][0] is hoeveel pixels voorbij het begin van hoofdstuk i
    let i = p.length - 1; while (i > 0 && p[i][0] < 0) i--; let d = p[i][1];
    if (p[0][0] < 0) d = 0; else if (p[i + 1]) { const rest = -p[i + 1][0]; if (rest < 260) d = p[i + 1][1] + (d - p[i + 1][1]) * rest / 260; }
    strook.style.background = water(d + 130); $('s-diepte').textContent = meter(d); $('s-druk').textContent = nl(M.totaal(d), M.totaal(d) < 10 ? 1 : 0) + ' kilo per cm²'; $('s-temp').textContent = nl(M.temp(d), 1) + ' °C'; $('s-lijn').style.width = f1(d / M.BODEM * 100) + '%';
  }
  addEventListener('scroll', () => { bezig = bezig || requestAnimationFrame(meet); }, { passive: true }); bij(meet);
})();
