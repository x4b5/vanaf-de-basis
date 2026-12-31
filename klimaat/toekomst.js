/* De knoppen van de toekomst, wat een graad betekent, de dijk en het kantelen. */
(function () {
  'use strict';
  const { $, T, nl, graad, pad, vlek, vak, rond, woord, omrand, pijl, warm, kleur, maat, bij, op, w, keuzes, f1, glad, steken, kring, garen } = window.Teken, K = window.Klimaat;

  /* ---- Uitstoot, CO₂ en temperatuur onder elkaar ---- */
  const PAD = { gelijk: [2027, 0, 0], traag: [2030, -2.5, 20], snel: [2027, -4.4, 50], stop: [2027, -100, 0] };
  const zet = keuzes($('paden'), [{ id: 'gelijk', naam: 'Uitstoot blijft gelijk' }, { id: 'traag', naam: 'Langzaam naar nul' }, { id: 'snel', naam: 'Nul in 2050' }, { id: 'stop', naam: 'Vanaf 2028 geen CO₂ meer' }], 'gelijk', id => { const [b, t, m] = PAD[id]; $('begin').value = b; $('tempo').value = Math.max(-10, t); $('methaan').value = m; stop = id === 'stop'; teken(); });
  let stop = false;
  ['begin', 'tempo', 'methaan'].forEach(i => $(i).addEventListener('input', () => { stop = false; zet(''); teken(); }));
  const VROEGER = Array.from({ length: 56 }, (_, i) => 1970 + i);
  function teken() {
    const pd = { begin: w('begin'), tempo: stop ? -100 : w('tempo'), methaan: w('methaan') }, r = K.toekomst(pd), eind = r.T[r.T.length - 1], top = Math.max(...r.T), jTop = r.J[r.T.indexOf(top)], over = d => { const i = r.T.findIndex(t => t >= d); return i < 0 ? 0 : r.J[i]; }, nulJaar = r.J[r.E.findIndex(e => e <= 0)];
    $('o-begin').textContent = pd.begin; $('o-tempo').textContent = stop ? 'in één keer' : (pd.tempo > 0 ? '+' : '') + nl(pd.tempo, 1) + ' procent per jaar'; $('o-methaan').textContent = pd.methaan ? nl(pd.methaan) + ' procent minder' : 'blijft gelijk';
    $('t2100').textContent = graad(eind); $('t2100').style.setProperty('border-color', warm(eind - 1.5, -3, 3));
    $('toekomst-tekst').textContent = (nulJaar ? `De uitstoot is nul in ${nulJaar}. ` + (top - eind > .04 ? `De temperatuur piekt rond ${jTop} op ${graad(top)}. ` : 'De temperatuur stopt dan met stijgen. ') + 'De CO₂ daalt daarna langzaam, omdat zee en planten blijven opnemen. ' + (top - eind > .15 ? 'Het wordt daarna iets kouder, vooral doordat er minder methaan in de lucht zit.' : 'Kouder wordt het nauwelijks.') : pd.tempo < 0 && r.ppm[74] > r.ppm[0] + 5 ? 'De uitstoot daalt, en toch stijgt de CO₂ verder. Er komt minder bij, maar er komt nog steeds meer bij dan zee en planten opnemen.' : pd.tempo > 0 ? 'Elk jaar komt er meer bij dan het jaar ervoor. De CO₂ stijgt steeds steiler.' : 'De uitstoot stijgt niet meer, en toch blijft het warmer worden. Zolang er CO₂ bijkomt, stijgt de temperatuur.') + (over(1.5) ? ` Als langjarig gemiddelde wordt de grens van 1,5 graad in ${over(1.5)} gepasseerd` + (over(2) ? `, die van 2 graden in ${over(2)}.` : ', die van 2 graden niet.') : '');
    const svg = $('toekomst-svg'), b = maat(svg, 560); if (!b) return;
    const l = 46, re = b - (b < 560 ? 12 : 20), X = j => l + (j - 1970) / 130 * (re - l), rij = [[38, 112, 0, 90, [0, 40, 80], 'uitstoot, miljard ton CO₂ per jaar'], [204, 112, 300, 800, [300, 500, 700], 'CO₂ in de lucht, ppm'], [370, 150, 0, 3.6, [0, 1, 2, 3], 'opwarming in graden']];
    const reeks = [VROEGER.map(j => K.uitstootVroeger(j) * 3.664).concat(r.E), K.vroeger().ppm.slice(120).concat(r.ppm), K.GEMETEN.slice(120).concat(r.T)];
    let s = vak(X(2026), 0, X(2100) - X(2026), 520, '#fffdf4');
    rij.forEach(([y, h, a, z, as, naam], n) => {
      const Y = v => y + h - (Math.min(z, Math.max(a, v)) - a) / (z - a) * h, P = reeks[n].map((v, i) => [X(1970 + i), Y(v), v]);
      if (n === 2) s += P.map(([x, q, v], i) => vak(x - 1, q, (re - l) / 130 + 1.6, y + h - q, warm(v - 1.5, -3, 3))).join('');
      else s += glad(`M${f1(P[0][0])} ${y + h}L${P.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}V${y + h}Z`, n ? '#c9d3da' : '#a9b6bf');
      if (n === 2) s += [1.5, 2].map(v => pad(`M${l} ${f1(Y(v))}H${re}`, 'none', 1.5, T, 'stroke-dasharray="5 5"') + woord(l + 6, Y(v) - 5, v === 2 ? '2 graden' : '1,5 graad', 14.5)).join('');
      s += pad('M' + P.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L'), 'none', 4) + garen('M' + P.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L'), 4) + pad(`M${l} ${y + h}H${re}`, 'none', 1.5) + as.map(v => woord(l - 7, Y(v) + 5, v, 14.5, 'text-anchor="end"')).join('') + woord(6, y - 14, naam, 15, 'class="vet"');
      const e = P[P.length - 1]; s += rond(e[0], e[1], 6, '#ffd23f', 2.5) + woord(re - 4, Math.max(y - 2, e[1] - 12), n === 2 ? nl(e[2], 1) : nl(e[2]), 15, `text-anchor="end" class="vet" ${omrand}`);
    });
    s += pad(`M${f1(X(2026))} 24V520`, 'none', 1.5, T, 'stroke-dasharray="3 6"') + [1980, 2026, 2060, 2100].map(j => woord(X(j), 544, j === 2026 ? 'nu' : j, 14.5, `text-anchor="${j === 2100 ? 'end' : 'middle'}"`)).join('');
    svg.innerHTML = s;
  }
  bij(teken);

  /* ---- Wat een graad betekent ---- */
  const HITTE = [[0, 1], [1, 2.8], [1.5, 4.1], [2, 5.6], [4, 9.4]], tussen = (p, x) => { for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const [a, q] = p[i - 1], [b, z] = p[i]; return q + (z - q) * (x - a) / (b - a); } return p[p.length - 1][1]; };
  // Drempels: Armstrong McKay e.a. (2022), koraal volgens Global Tipping Points Report 2025. [laag, midden, hoog]
  const KANTEL = [['Koraalriffen', 1, 1.2, 1.5, 'tientallen jaren'], ['IJskap van Groenland', .8, 1.5, 3, 'duizenden jaren'], ['IJskap van West-Antarctica', 1, 1.5, 3, 'honderden tot duizenden jaren'], ['Dooi van altijd bevroren grond (permafrost)', 1, 1.5, 2.3, 'honderden jaren'], ['Gletsjers in de bergen', 1.5, 2, 3, 'tientallen tot honderden jaren'], ['Amazonewoud, alleen door opwarming', 2, 3.5, 6, 'ongeveer een eeuw'], ['Oceaanstroming in de Atlantische Oceaan', 1.4, 4, 8, 'tientallen tot honderden jaren']];
  $('warmte2').addEventListener('input', () => { $('warmte').value = $('warmte2').value; $('warmte').dispatchEvent(new Event('input')); });
  op(['warmte'], () => {
    const g = w('warmte'), x = tussen(HITTE, g), n = Math.round(x); $('o-warmte').textContent = $('o-warmte2').textContent = graad(g); $('warmte2').value = g;
    const svg = $('hitte-svg'), b = maat(svg, b => b / 10 + 12);
    if (b) { const m = b / 10; svg.innerHTML = Array.from({ length: 10 }, (_, i) => { const d = Math.min(1, Math.max(0, x - i)); return vak(i * m + 3, 6, m - 6, m - 6, '#e6eff4', 0, 6) + (d > .02 ? `<svg x="${f1(i * m + 3)}" y="6" width="${f1((m - 6) * d)}" height="${f1(m - 6)}" style="width:auto">` + vak(0, 0, m - 6, m - 6, warm(g, -5, 4.6), 0, 6) + '</svg>' : ''); }).join(''); }
    $('hitte-tekst').innerHTML = `<b>Extreme hitte.</b> Een hete dag die vroeger eens in de tien jaar voorkwam, komt nu ${nl(x, 1)} keer in tien jaar voor. Hij is dan ook ${graad(tussen([[0, 0], [1, 1.2], [1.5, 1.9], [2, 2.6], [4, 5.1]], g))} heter.`.replace('komt nu', `komt bij ${graad(g)} opwarming`);
    $('regen-tekst').innerHTML = `<b>Zware regen.</b> Warme lucht kan per graad ongeveer 7 procent meer waterdamp bevatten. Bij ${graad(g)} is dat ${nl((1.07 ** g - 1) * 100)} procent. De zwaarste dagbuien nemen wereldwijd ongeveer even hard toe.`;
    $('koraal-tekst').innerHTML = `<b>Koraal.</b> ` + (g < 1.2 ? 'Hittegolven in zee tasten riffen aan, maar tussendoor herstellen ze.' : g < 1.5 ? 'Riffen verbleken zo vaak dat ze niet meer herstellen. Hier zijn we nu.' : g < 2 ? 'Van de tropische riffen verdwijnt naar verwachting 70 tot 90 procent.' : 'Meer dan 99 procent van de tropische riffen verdwijnt.');
    const k = $('kantel-svg'), ruim = k.clientWidth > 620, rh = ruim ? 58 : 78, kb = maat(k, KANTEL.length * rh + 40); if (!kb) return; const X = t => 10 + t / 8 * (kb - 24);
    k.innerHTML = [0, 2, 4, 6, 8].map(t => pad(`M${f1(X(t))} 22V${KANTEL.length * rh + 24}`, 'none', 1, '#dde8ee') + woord(X(t), 16, t + '°', 14.5, `text-anchor="${t ? t === 8 ? 'end' : 'middle' : 'start'}"`)).join('') +
      pad(`M${f1(X(g))} 22V${KANTEL.length * rh + 24}`, 'none', 2.5, '#d6322b') + KANTEL.map(([naam, a, m, z, tijd], i) => { const y = 34 + i * rh, st = g < a ? 0 : g < m ? 1 : 2; return woord(10, y + 12, naam, 15, 'class="vet" ' + omrand) + woord(ruim ? kb - 12 : 10, y + (ruim ? 12 : 31), tijd, 14.5, (ruim ? 'text-anchor="end" ' : '') + omrand) + vak(X(a), y + rh - 37, X(z) - X(a), 14, ['#d3dfe6', '#ffc46b', '#e0402f'][st], 0, 7) + pad(`M${f1(X(m))} ${y + rh - 41}v22`, 'none', 4); }).join('');
    const over = KANTEL.filter(q => g >= q[2]).length, mog = KANTEL.filter(q => g >= q[1] && g < q[2]).length;
    $('kantel-tekst').textContent = `Bij ${graad(g)} ${over === 1 ? 'is van 1 onderdeel de middelste schatting' : `is bij ${over || 'geen'} van de ${KANTEL.length} onderdelen de middelste schatting`} van de drempel gepasseerd (rood).` + (mog ? ` Bij ${mog} andere kan de drempel al bereikt zijn (oranje).` : '');
  });

  /* ---- De dijk in doorsnede. Zeespiegel: KNMI'23, ten opzichte van 1995-2014 ---- */
  const DIJK = { nu: [0, 0, 0, 'Vandaag', 'De zee ligt gemiddeld ongeveer op NAP, het Normaal Amsterdams Peil: het vaste nulpunt voor hoogtes in Nederland. Bij de stormvloed van 1953, toen in het zuidwesten van Nederland dijken braken en 1.836 mensen omkwamen, steeg het water bij Vlissingen tot 4,55 meter boven NAP. Zo\'n storm is hier als blauwe stippellijn getekend.'], m50: [.27, .19, .38, '2050', 'Rond 2050 staat de zee naar verwachting 24 tot 27 centimeter hoger, afhankelijk van de uitstoot. De marge loopt van 19 tot 38. Getekend is 27. Hoeveel we nu uitstoten maakt voor dat jaar nog weinig uit: de zee reageert traag.'], laag: [.44, .26, .73, '2100, lage uitstoot', 'Bij snel dalende uitstoot stijgt de zee tot 2100 met 44 centimeter, met een marge van 26 tot 73.'], hoog: [.82, .59, 1.24, '2100, hoge uitstoot', 'Bij hoge uitstoot wordt het 82 centimeter, met een marge van 59 tot 124. De zee stijgt dan 11 millimeter per jaar, bijna vier keer zo snel als nu.'], ijs: [2.5, 0, 0, '2100, als ijskappen instabiel worden', 'Het KNMI kan niet uitsluiten dat het ijs van Antarctica veel sneller afbreekt. Dan kan het 2,5 meter worden. Niemand kan die kans goed inschatten.'], lang: [6, 2, 6, 'over 2.000 jaar, bij 2 graden', 'Blijft het 2 graden warmer, dan stijgt de zee in 2.000 jaar met 2 tot 6 meter. Getekend is 6 meter. Een storm als in 1953 komt dan anderhalve meter boven deze dijk uit. IJskappen smelten langzaam, maar ze stoppen niet in 2100.'] };
  let dk = 'nu'; keuzes($('dijk-knoppen'), [['nu', 'Nu'], ['m50', '2050'], ['laag', '2100, lage uitstoot'], ['hoog', '2100, hoge uitstoot'], ['ijs', '2100, slechtste geval'], ['lang', 'Over 2.000 jaar']].map(([id, naam]) => ({ id, naam })), dk, id => { dk = id; dijk(); });
  function dijk() {
    const [z, a, h1, , tekst] = DIJK[dk]; $('dijk-tekst').textContent = tekst;
    const svg = $('dijk-svg'), b = maat(svg, b => b < 560 ? 330 : 400); if (!b) return;
    const h = b < 560 ? 330 : 400, Y = m => 26 + (12.5 - m) / 17.5 * (h - 40), kr = b * (b < 560 ? .6 : .5), d0 = b * (b < 560 ? .5 : .4), s4 = Y(0) - Y(4.55), top = 9, hel = (b < 560 ? 9 : 24);
    let s = vak(0, 0, b, h, '#eaf5fa');
    s += glad(`M0 ${Y(-4)}Q${b * .2} ${Y(-3.6)} ${d0 - hel * 4} ${Y(-1.5)}L${kr - 14} ${Y(top)}H${kr + 14}L${kr + 14 + hel * 5} ${Y(-1.5)}H${b}V${h}H0Z`, '#b98d5b');
    const zeeRand = m => { const x0 = d0 - hel * 4, x1 = kr - 14, q = (m + 1.5) / (top + 1.5); return x0 + (x1 - x0) * Math.min(1, q); };
    const storm = 4.55 + z, x2 = zeeRand(storm);
    s += glad(`M0 ${Y(z)}H${f1(zeeRand(z))}L${d0 - hel * 4} ${Y(-1.5)}Q${b * .2} ${Y(-3.6)} 0 ${Y(-4)}Z`, '#2f86c1');
    // ingeweven golfjes in de zee en grondlagen in de dijk
    const zy = Math.max(Y(z), z ? Y(0) : 0);
    for (let r = 0; r < 4; r++) for (let x = 14 + r % 2 * 17; x < zeeRand(-1.4) - 26; x += 34) if (zy + 32 + r * 15 < Y(-4 + (x + 30) / (d0 - hel * 4) * 2.5) - 6) s += pad(`M${x} ${f1(zy + 34 + r * 15)}l7 -5l7 5l7 -5`, 'none', 2.2, '#8cc4e6');
    for (let r = 0; r < 5; r++) { const m = 7 - r * 2.1, u = (top - m) / (top + 1.5); s += pad(`M${f1(kr - 14 - (kr - 14 - d0 + hel * 4) * u + 12)} ${f1(Y(m))}H${f1(kr + 14 + hel * 5 * u - 12)}`, 'none', 3, r % 2 ? '#d3ab78' : '#94683a', 'stroke-dasharray="10 7"'); }
    s += pad(`M0 ${Y(storm)}H${f1(storm > top ? b : x2)}`, 'none', 3, '#174a78', 'stroke-dasharray="8 7"');
    s += pad(`M${d0 - hel * 4} ${Y(-1.5)}L${kr - 14} ${Y(top)}H${kr + 14}L${kr + 14 + hel * 5} ${Y(-1.5)}H${b}`, 'none', 6, '#5f9c4f');
    if (z) s += pad(`M0 ${Y(0)}H${f1(zeeRand(0))}`, 'none', 2, '#fff', 'stroke-dasharray="5 6"');
    if (h1) s += vak(8, Y(h1), 9, Y(a) - Y(h1), '#ffd23f', 1.5, 3);
    // huis in de polder: 7 meter hoog
    const hx = b - (b < 560 ? 66 : 150), hb = b < 560 ? 46 : 74, v = Y(-1.5);
    s += vak(hx, Y(2.5), hb, v - Y(2.5), '#fff', 2.5) + glad(`M${hx - 7} ${Y(2.5)}L${hx + hb / 2} ${Y(5.5)}L${hx + hb + 7} ${Y(2.5)}Z`, '#8fa3b0') + vak(hx + hb * .15, Y(1.4), hb * .25, Y(.1) - Y(1.4), '#cfe7f3', 2) + vak(hx + hb * .6, Y(.7), hb * .25, v - Y(.7), '#ffd23f', 2);
    [0, 5, 10].forEach(m => { s += pad(`M${b - 8} ${Y(m)}h8`, 'none', 2) + woord(b - 12, Y(m) + 5, m === 10 ? '10 m' : m, 14.5, `text-anchor="end" ${omrand}`); });
    s += woord(24, Y(storm) - 8, b < 560 ? `storm: ${nl(storm, 2)} m` : `storm als in 1953: ${nl(storm, 2)} m`, 14.5, 'class="vet" ' + omrand) + woord(24, Math.max(Y(z), z ? Y(0) : 0) + 20, z ? `zee: +${nl(z * 100)} cm` : 'zeeniveau', 14.5, 'class="vet wit"') + woord(kr, Y(top) - 10, 'dijk, 9 m', 14.5, 'text-anchor="middle" class="vet"');
    if (b > 560) s += woord(hx + hb / 2, Y(-1.5) + 24, 'polder, 1,5 m onder NAP', 14.5, 'text-anchor="middle"');
    svg.innerHTML = s;
  }
  bij(dijk);

  /* ---- De sneeuwbal: kantelen en niet terugkantelen ---- */
  let Tp = K.ijsbal(1, 15), spoor = [[1, Tp]];
  const heen = [], terug = []; { let t = 15; for (let z = 1.45; z >= .8; z -= .005) { t = K.ijsbal(z, z > 1.44 ? 40 : t); heen.push([z * 100, t]); } for (let z = .8; z <= 1.45; z += .005) { t = K.ijsbal(z, t); terug.push([z * 100, t]); } }
  function sneeuw() {
    const z = w('zonkracht') / 100, oud = Tp; Tp = K.ijsbal(z, Tp); spoor.push([z, Tp]); $('o-zonkracht').textContent = nl(z * 100) + ' procent';
    const ijs = Math.min(1, Math.max(0, (K.albedo(Tp) - .29) / .33)), wit = Tp < -5;
    $('sneeuw-tekst').textContent = wit ? `De aarde is een sneeuwbal van ${graad(Tp, 0)}. Al dat wit kaatst het zonlicht terug` + (z > .925 ? '. De zon is weer minstens even sterk als toen het nog warm was, en toch blijft alles bevroren.' : ', en daardoor blijft het koud. Probeer de zon weer op 100 procent te zetten.') : oud < -5 ? `Het ijs is verdwenen en de aarde schiet door naar ${graad(Tp, 0)}.` : z < 1 ? `Iets minder zon, en het wordt ${graad(Tp, 0)}. Het ijs groeit, maar de planeet houdt stand.` : `Het is gemiddeld ${graad(Tp, 0)}. Draai de zon langzaam zachter.`;
    const svg = $('sneeuw-svg'), b = maat(svg, 300);
    if (b) { const R = 104, cx = b / 2, cy = 150, r = Math.max(0, .12 + ijs * .95);
      svg.innerHTML = vak(0, 0, b, 300, '#e4f1f7') + rond(-60, 40, 76 + 90 * z, '#ffe58a') + rond(-60, 40, 60 + 90 * z, '#ffcb2e') + rond(cx, cy, R + 4, T) + `<clipPath id="sn"><path d="${steken(kring(cx, cy, R))}"/></clipPath><g clip-path="url(#sn)">` + rond(cx, cy, R, '#2f86c1') + vlek(`M${cx - 70} ${cy - 40}q40 -34 78 -6q10 34 -24 40q-6 26 -34 14q-34 -10 -20 -48ZM${cx + 26} ${cy + 8}q40 -14 58 14q-6 40 -36 46q-34 -20 -22 -60Z`, '#6d9a5c') + vak(cx - R, cy - R, 2 * R, R * r, '#fff') + vak(cx - R, cy + R * (1 - r), 2 * R, R * r + 2, '#fff') + '</g>' + rond(cx, cy, R, 'none', 2.5) + woord(cx, cy + 9, graad(Tp, 0), 26, 'text-anchor="middle" class="vet" ' + omrand); }
    window.tekenGrafiek($('g-sneeuw'), { x: [80, 145], y: [-50, 50], xas: [80, 100, 120, 140].map(v => [v, v]), yas: [-40, -20, 0, 20, 40].map(v => [v, nl(v)]), xnaam: 'zonkracht in procent', ynaam: 'gemiddelde temperatuur', lijnen: [{ pt: heen, kleur: '#d6322b', naam: 'van warm naar koud', bij: [81, 28] }, { pt: terug, kleur: '#1f6fae', stippel: true, naam: 'van koud naar warm', bij: [101, -40] }], punten: [{ x: z * 100, y: Tp, kleur: '#ffd23f' }] });
  }
  $('zonkracht').addEventListener('input', sneeuw); bij(sneeuw);
  $('sneeuw-terug').addEventListener('click', () => { $('zonkracht').value = 100; Tp = K.ijsbal(1, 15); sneeuw(); });

  /* ---- Verdieping: een puls CO₂ en de rest van het budget ---- */
  op(['budget'], () => {
    const g = w('budget'), rest = { 1.5: 150, 1.7: 510, 2: 1035 }, B = g <= 1.5 ? 150 : g <= 1.7 ? 150 + (g - 1.5) / .2 * 360 : 510 + (g - 1.7) / .3 * 525, vast = B / K.E_NU;
    $('o-budget').textContent = graad(g);
    $('budget-uit').textContent = `Vanaf 2027 resteert ongeveer ${nl(Math.round(B / 10) * 10)} miljard ton CO₂ als we met een kans van 50 procent onder ${graad(g)} willen blijven. Bij de uitstoot van 2026 is dat op in ${nl(vast, 1)} jaar. Wie in een rechte lijn afbouwt, heeft er het dubbele aan tijd voor: ${nl(2 * vast, 0)} jaar.` + (rest[g] ? '' : ' Deze waarde ligt tussen twee gepubliceerde budgetten in.');
  });
})();
