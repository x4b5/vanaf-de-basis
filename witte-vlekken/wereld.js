/* Vier proeven over wat langzaam gaat of uit het zicht ligt: kindersterfte, lood in de keuken, kabels op de zeebodem en een zonnestorm. */
(function () {
  'use strict';
  const { K, $, f1, klem, nl, tekst, lijn, pad, rond, vak, regels, zet, raak, klik, schuif, rij, zeg } = Teken;

  // kindersterfte: duizend bolletjes; cijfers van UN IGME, rapport over 2024
  const J = { 1990: [93.5, '13,0'], 2000: [76.7, '10,1'], 2024: [37.4, '4,9'] }; let j = '1990';
  const orde = (() => { let z = 41; const r = () => (z = z * 48271 % 2147483647) / 2147483647, a = Array.from({ length: 1000 }, (_, i) => i); for (let i = 999; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } const p = []; a.forEach((v, i) => { p[v] = i; }); return p; })();
  const veld = zet('p-kind', b => { const per = b < 560 ? 25 : 50, c = (b - 16) / per, n = Math.round(J[j][0]); let s = ''; for (let i = 0; i < 1000; i++) { const x = 8 + (i % per + .5) * c, y = 8 + (Math.floor(i / per) + .5) * c; s += orde[i] < n ? rond(x, y, c * .34, '#fff', K.rood, 2.4) : rond(x, y, c * .36, '#7cc9a5'); } return { h: 16 + 1000 / per * c, s }; });
  const kind = () => { veld(); zeg('kind-tekst', `<b>${j}:</b> van elke duizend baby’s haalden er <b>${Math.round(J[j][0])}</b> hun vijfde verjaardag niet. Dat waren ${J[j][1]} miljoen kinderen in dat jaar.${j === '2024' ? ' Het aandeel is sinds 1990 met 60 procent gedaald. De meeste van deze sterfgevallen zijn nog altijd te voorkomen.' : ''}`); };
  rij('kind-jaar', [['1990', '1990'], ['2000', '2000'], ['2024', '2024']], '1990', k => { j = k; kind(); }); kind();

  // lood in de keuken
  const L = [
    ['Verf', 'Met lood wordt verf feller van kleur en droogt ze sneller. Minder dan de helft van de landen heeft wettelijke grenzen voor lood in verf. Kinderen krijgen het binnen via stof en schilfers.'],
    ['Specerijen', 'In Bangladesh maakten handelaren kurkuma geler met loodchromaat, een gele verfstof. In 2019 zat er in bijna de helft van de onderzochte potjes op de markt lood.'],
    ['Pannen', 'In arme landen worden pannen gegoten van omgesmolten schroot, zoals oude motoren. Zit daar lood in, dan komt het bij het koken in het eten.'],
    ['Waterleiding', 'Nederland legde tot ongeveer 1960 loden waterleidingen aan. Naar schatting liggen ze nog in 100.000 tot 200.000 woningen.'],
    ['Oude accu’s', 'In een autoaccu zitten kilo’s lood. Wie accu’s zonder bescherming openbreekt om het lood te verkopen, verspreidt het in de buurt, in grond en stof.']
  ]; let l = 0;
  const keuken = zet('p-lood', b => {
    const h = 300, w = Math.min(b, 760), x = (b - w) / 2, u = v => x + v * w; let s = vak(0, 0, b, h, '#fdf3dc') + vak(0, 238, b, 62, '#d9c6a5');
    const P = [[u(.13), 78], [u(.36), 60], [u(.6), 150], [u(.83), 96], [u(.16), 206]];
    s += vak(u(.02), 0, w * .2, 158, '#f2c14e', 0) + pad(`M${f1(u(.05))} 100l10 8l-6 12l12 6l-4 14l-16 -4l-6 -18Z`, '#fdf3dc', '#b98b1c', 1.5);
    s += vak(u(.27), 88, w * .2, 9, '#a9764a', 2, K.inkt, 1.5) + [0, 1, 2].map(i => vak(u(.285) + i * w * .06, 58, w * .046, 30, ['#e8a21a', '#c8512f', '#e8a21a'][i], 4, K.inkt, 1.8)).join('');
    s += vak(u(.3), 196, w * .66, 14, '#c7ccd8', 3, K.inkt, 2) + vak(u(.32), 210, w * .62, 60, '#fff', 0, K.inkt, 2) + vak(u(.53), 168, w * .14, 28, '#9aa3b5', 5, K.inkt, 2) + lijn(u(.67), 176, u(.73), 176, K.inkt, 6);
    s += lijn(u(.93), 0, u(.93), 120, '#7d8596', 9) + pad(`M${f1(u(.93))} 120H${f1(u(.84))}V140`, 'none', '#7d8596', 9) + pad(`M${f1(u(.84))} 150v30`, 'none', K.blauw, 4) + vak(u(.79), 188, w * .11, 9, '#e9edf5', 3, K.inkt, 1.8);
    s += vak(u(.07), 226, w * .17, 48, '#39435f', 5, K.inkt, 2) + vak(u(.09), 218, 14, 8, K.rood, 2, K.inkt, 1.5) + vak(u(.2), 218, 14, 8, K.blauw, 2, K.inkt, 1.5);
    P.forEach(([p, q], i) => { const y = [40, 34, 148, 60, 196][i]; s += `<g class="plek${l === i ? ' gekozen' : ''}" ${raak('lood', i, L[i][0])}><rect x="${f1(p - 30)}" y="${y - 30}" width="60" height="60" fill="#fff" fill-opacity="0"/><circle class="rand" cx="${f1(p)}" cy="${y}" r="16" fill="${l === i ? K.geel : K.inkt}" stroke="${K.inkt}" stroke-width="2"/><text x="${f1(p)}" y="${y}" dy=".36em" text-anchor="middle" style="font-size:15px;font-weight:600;fill:${l === i ? K.inkt : '#fff'}">${i + 1}</text></g>`; });
    return { h, s };
  });
  const lood = i => { l = +i; keuken(); zeg('lood-tekst', `<b>${L[l][0]}.</b> ${L[l][1]}`); $('lood-lijst').querySelectorAll('button').forEach((q, k) => q.setAttribute('aria-pressed', k === l)); };
  $('lood-lijst').innerHTML = L.map((q, i) => `<button type="button" aria-pressed="false" data-i="${i}"><b>${i + 1}</b>${q[0]}</button>`).join(''); $('lood-lijst').addEventListener('click', e => { const q = e.target.closest('button'); if (q) lood(q.dataset.i); }); klik('p-lood', 'lood', lood); lood(0);

  // kabels: echte routes, sterk vereenvoudigd. land: loopt over land en kan hier niet kapot
  const N = { nl: ['Nederland', .6, .2, .52, .19], en: ['Engeland', .46, .13, .13, .28], dk: ['Denemarken', .75, .1, .84, .19], fr: ['Frankrijk', .57, .42, .5, .36], us: ['New York', .2, .3, .16, .47], ca: ['Californië', .08, .5, .2, .62], au: ['Sydney', .86, .84, .84, .8], fj: ['Fiji', .5, .74, .56, .73], to: ['Tonga', .3, .88, .27, .9] };
  const E = [['nl', 'en'], ['nl', 'dk'], ['en', 'us'], ['dk', 'us'], ['fr', 'us'], ['ca', 'fj'], ['ca', 'au'], ['au', 'fj'], ['fj', 'to'], ['nl', 'fr', 1], ['us', 'ca', 1]]; let stuk = new Set(), doel = 'us';
  function weg() { const van = { nl: null }, q = ['nl']; while (q.length) { const n = q.shift(); if (n === doel) break; E.forEach(([a, c], i) => { if (stuk.has(i)) return; const o = a === n ? c : c === n ? a : null; if (o && !(o in van)) { van[o] = [n, i]; q.push(o); } }); } if (!(doel in van)) return null; const uit = []; let n = doel; while (van[n]) { uit.push(van[n][1]); n = van[n][0]; } return uit; }
  const zee = zet('p-kabels', b => {
    const smal = b < 560, h = smal ? 500 : 400, p = k => [N[k][smal ? 3 : 1] * b, N[k][smal ? 4 : 2] * h], W = weg() || [], m = smal ? 13.5 : 15; let s = vak(0, 0, b, h, '#cfe6fa');
    E.forEach(([a, c, land], i) => { const [x1, y1] = p(a), [x2, y2] = p(c), bocht = (a === 'dk' && c === 'us') ? -h * (smal ? .26 : .16) : (a === 'ca' && c === 'au') ? h * .05 : (a === 'fr' && c === 'us') ? h * .07 : 0, cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + bocht * 2, d = `M${f1(x1)} ${f1(y1)}Q${f1(cx)} ${f1(cy)} ${f1(x2)} ${f1(y2)}`, k = stuk.has(i), op = W.includes(i), mx = (x1 + 2 * cx + x2) / 4, my = (y1 + 2 * cy + y2) / 4;
      if (land) s += pad(d, 'none', '#8a9a72', 12) + pad(d, 'none', op ? K.geel : '#fff', 4); else s += `<g class="plek" ${raak('kabel', i, `Kabel ${N[a][0]} naar ${N[c][0]}${k ? ', kapot' : ''}`)}><path d="${d}" fill="none" stroke="#fff" stroke-opacity="0" stroke-width="30"/><path d="${d}" fill="none" stroke="${K.inkt}" stroke-width="${op ? 10 : 5}" ${k ? 'stroke-dasharray="3 12" opacity=".55"' : ''}/>${op ? `<path d="${d}" fill="none" stroke="${K.geel}" stroke-width="5"/>` : ''}<circle class="rand" cx="${f1(mx)}" cy="${f1(my)}" r="${k ? 13 : 7}" fill="${k ? K.rood : '#fff'}" stroke="${K.inkt}" stroke-width="2"/>${k ? lijn(mx - 5, my - 5, mx + 5, my + 5, '#fff', 3) + lijn(mx + 5, my - 5, mx - 5, my + 5, '#fff', 3) : ''}</g>`; });
    Object.keys(N).forEach(k => { const [x, y] = p(k), begin = k === 'nl' || k === doel, br = Helder.wijd(N[k][0], 600) * m + 18; const xx = klem(x, br / 2 + 4, b - br / 2 - 4); s += vak(xx - br / 2, y - 14, br, 28, begin ? K.geel : '#fff', 14, K.inkt, 2) + tekst(xx, y + 5, N[k][0], { anker: 'middle', maat: m, vet: 1 }); });
    return { h, s };
  });
  const anders = w => { const s = stuk; stuk = new Set(); const g = weg(); stuk = s; return String(g) !== String(w); };
  const kabel = () => { zee(); const w = weg(), naam = N[doel][0]; zeg('kabel-tekst', w ? `<b>Verbonden met ${naam}</b>${stuk.size ? `, met ${stuk.size} ${stuk.size === 1 ? 'kabel' : 'kabels'} kapot. ${anders(w) ? 'Het verkeer neemt een andere weg. Jij merkt hooguit dat het trager is.' : 'De gewone route is nog heel, dus voor jouw bericht verandert er niets.'}` : '. De gele lijn is de route van je bericht.'}` : `<b>Geen verbinding met ${naam}.</b> ${doel === 'to' && stuk.has(8) ? 'Eén kapotte kabel is genoeg, want naar Tonga loopt er maar één.' : 'Alle routes erheen zijn nu afgesloten.'} Alleen satellieten blijven over, en die kunnen maar een klein deel van het verkeer aan.`); };
  klik('p-kabels', 'kabel', i => { i = +i; if (stuk.has(i)) stuk.delete(i); else stuk.add(i); kabel(); }); $('kabel-heel').addEventListener('click', () => { stuk = new Set(); kabel(); });
  rij('kabel-doel', [['us', 'Bericht naar New York'], ['to', 'Bericht naar Tonga']], 'us', k => { doel = k; kabel(); }); kabel();

  // zonnestorm: tijden van de storm van 1859
  const uur = schuif('zon-uur', v => v === 0 ? 'uitbarsting' : v < 1 ? `${Math.round(v * 60)} minuten later` : `${nl(v, v % 1 ? 1 : 0)} uur later`, () => { zon(); zonTekst(); });
  const zon = zet('p-zon', b => {
    const h = 250, zy = 118, x0 = 58, x1 = b - (b < 560 ? 42 : 70), v = uur.v, d = klem(v / 17.6, 0, 1), licht = klem(v / .14, 0, 1), deel = klem(v / 1, 0, 1), m = b < 560 ? 13.5 : 15, px = f => x0 + f * (x1 - x0); let s = vak(0, 0, b, h, '#dfe6f7');
    s += rond(0, zy, 62, '#ffc53d', K.inkt, 2.5) + rond(26, zy - 14, 7, '#a8541a') + rond(36, zy + 6, 5, '#a8541a');
    if (v > 0 && d < 1) { const x = px(d), g = 22 + d * 46; s += pad(`M${f1(x)} ${f1(zy - g)}Q${f1(x + 26)} ${zy} ${f1(x)} ${f1(zy + g)}Q${f1(x - 26)} ${zy} ${f1(x)} ${f1(zy - g)}Z`, K.oranje, K.inkt, 2) + tekst(klem(x, 60, b - 60), zy + g + 20, 'wolk', { anker: 'middle', maat: m, vet: 1 }); }
    if (d >= 1) s += [40, 52].map(r => rond(x1, zy, r, 'none', K.groen, 4)).join('');
    if (v > 0) s += lijn(66, zy - 78, x0 + licht * (x1 - x0), zy - 78, '#e0a800', 5) + tekst(66, zy - 90, licht < 1 ? 'licht: onderweg' : 'licht: aangekomen', { maat: m }) + lijn(66, zy + 100, x0 + deel * (x1 - x0), zy + 100, K.rood, 4, '2 9') + tekst(66, zy + 122, deel < 1 ? 'snelle deeltjes: onderweg' : 'snelle deeltjes: aangekomen', { maat: m });
    s += rond(x1, zy, 22, K.blauw, K.inkt, 2.5) + pad(`M${f1(x1 - 12)} ${zy - 9}q8 -7 14 1q-2 10 -9 8Z`, '#7cc9a5', 'none', 0) + pad(`M${f1(x1 - 2)} ${zy + 5}q9 -4 12 4q-4 8 -9 6Z`, '#7cc9a5', 'none', 0) + tekst(x1, zy + 42, 'aarde', { anker: 'middle', maat: m, vet: 1, rand: 1 });
    return { h, s };
  });
  function zonTekst() { const v = uur.v; zeg('zon-tekst', v === 0 ? '<b>Op de zon schiet een uitbarsting de ruimte in.</b> Op aarde weet nog niemand het.' : v < .14 ? '<b>Het licht is nog onderweg.</b> Het doet er ruim 8 minuten over. Tot dan weet op aarde niemand ervan.' : v < 1 ? '<b>Na ruim 8 minuten komt het licht aan.</b> Sterrenkundigen zien de uitbarsting, en op dat moment valt aan de dagkant al radioverkeer uit. Daar is nooit een waarschuwing voor mogelijk.' : v < 17 ? '<b>Snelle deeltjes zijn er na ongeveer een uur.</b> Ze kunnen satellieten beschadigen. De grote wolk is nog onderweg. Netbeheerders weten dat hij komt, maar nog niet hoe hard hij aankomt.' : v < 17.6 ? '<b>Het laatste halfuur.</b> De wolk raakt satellieten die vóór de aarde staan. Pas nu meten die hoe sterk hij is.' : '<b>De wolk is er, na 17,6 uur.</b> Het magnetisch veld van de aarde schudt. Dat wekt stroom op in alles wat lang is en geleidt, zoals hoogspanningslijnen. Meestal doet een wolk er langer over: 18 tot 96 uur.'); }
  zonTekst();
})();
