/* De proefjes van de hoofdlijn: volgorde gokken, stoppen met roken, de trap van stappen, wie telt als niet-drinker, pijlen, ziektelast,
   inkomen en de kaart. De getallen komen uit model.js. */
(function () {
  'use strict';
  const { C, $, nl, vak, rond, vlek, streek, tekst, mens, zet, schuif, keuze, reeks, f1 } = T, M = window.Model;

  /* ---------- eerst zelf ordenen ---------- */
  const SOORT = { roken: ['Roken', C.roken], bloeddruk: ['Hoge bloeddruk', C.bloeddruk], lucht: ['Vuile lucht', C.lucht], alcohol: ['Alcohol', C.alcohol], voeding: ['Ongezond eten', C.voeding], bewegen: ['Weinig bewegen', C.bewegen] };
  let rij = [], klaar = false;
  const tekenLast = zet('lastplaat', b => {
    const smal = b < 620, orde = Object.keys(M.LAST).sort((p, q) => M.LAST[q] - M.LAST[p]), hoog = smal ? 74 : 58, x0 = smal ? 14 : 190, h = smal ? 26 : 34, stap = Math.min((b - x0 - (smal ? 70 : 90)) / 15.2, h * 0.62);
    // elk poppetje is een half procent van de ziektelast
    const s = orde.map((n, i) => { const y = 16 + i * hoog, halve = Math.round(M.LAST[n] * 2), plek = rij.indexOf(n) + 1, yv = smal ? y + 52 : y + 40; return tekst(smal ? 14 : 18, y + (smal ? 17 : 25), SOORT[n][0], { vet: true, maat: 16 }) + (smal ? tekst(b - 14, y + 17, `jouw plek: ${plek || 'nog niet gekozen'}`, { anker: 'end', maat: 14.5 }) : tekst(18, y + 43, `jouw plek: ${plek || 'nog niet gekozen'}`, { maat: 14.5 })) + reeks(halve, j => mens(x0 + stap * (j + 0.5), yv, h, SOORT[n][1])) + tekst(x0 + stap * halve + 8, yv - 8, nl(M.LAST[n], 1) + '%', { vet: true, maat: 16 }); }).join('');
    return { h: 16 + orde.length * hoog + 6, s };
  });
  function bijGok() {
    document.querySelectorAll('[data-orde]').forEach(k => { const p = rij.indexOf(k.dataset.orde); k.setAttribute('aria-pressed', p >= 0); k.querySelector('b').textContent = p >= 0 ? p + 1 : ''; });
    $('gok-kijk').disabled = rij.length < 6; $('gok-stand').textContent = rij.length === 6 ? 'Alle zes staan op volgorde.' : `Nog ${6 - rij.length} te gaan.`;
    if (klaar) { toonGok(); }
  }
  function toonGok() {
    const orde = Object.keys(M.LAST).sort((p, q) => M.LAST[q] - M.LAST[p]), goed = orde.filter((n, i) => rij[i] === n).length;
    $('gok-zin').textContent = rij.length < 6 ? 'Zet alle zes weer op volgorde om te vergelijken.' : `${goed === 0 ? 'Geen enkele stond' : goed === 1 ? 'Eén stond' : goed === 6 ? 'Alle zes stonden' : goed + ' stonden'} op de goede plek. ${rij[0] === 'roken' ? 'Roken had je terecht bovenaan.' : `Jij zette ${SOORT[rij[0]][0].toLowerCase()} bovenaan, maar roken weegt het zwaarst.`} Hoge bloeddruk staat tweede, en die voel je meestal niet.`; tekenLast();
  }
  document.querySelectorAll('[data-orde]').forEach(k => k.addEventListener('click', () => { const n = k.dataset.orde, p = rij.indexOf(n); if (p >= 0) rij.splice(p, 1); else rij.push(n); bijGok(); }));
  $('gok-kijk').addEventListener('click', () => { klaar = true; $('gok-na').hidden = false; toonGok(); $('gok-zin').focus({ preventScroll: true }); $('gok-na').scrollIntoView({ block: 'nearest' }); });
  $('gok-wis').addEventListener('click', () => { rij = []; klaar = false; $('gok-na').hidden = true; bijGok(); });

  /* ---------- roken ---------- */
  let tekenRook = () => {};
  const stop = schuif('stop', v => `${v} jaar`, () => tekenRook()), kijk = schuif('kijk', v => `${v} jaar`, () => tekenRook());
  tekenRook = zet('rookplaat', b => {
    const smal = b < 620, per = smal ? 25 : 50, breed = b - 28, stap = breed / per, h = Math.min(smal ? 32 : 44, stap * 2.2), rijen = 100 / per, blok = 32 + rijen * (h + 6) + 14, a = kijk.v, q = stop.v;
    const G = [['Nooit gerookt', C.rust, () => 1], [`Gestopt op je ${q}ste`, C.bewegen, M.naStoppen(q)], ['Blijven roken', C.roken, () => M.ROKER]];
    const s = G.map(([naam, kleur, hr], g) => { const n = Math.round(100 * M.overleving(40, a, hr)), y = 10 + g * blok; return tekst(14, y + 18, naam, { vet: true, maat: 16 }) + tekst(b - 14, y + 18, `${n} van de 100`, { vet: true, anker: 'end', maat: 16 }) + reeks(100, i => mens(14 + stap * (i % per + 0.5), y + 32 + (Math.floor(i / per) + 1) * (h + 6) - 6, h, kleur, i < n ? '' : 'weg')); }).join('');
    const w = M.winstStoppen(q), nq = Math.round(100 * M.overleving(40, a, M.naStoppen(q))), nr = Math.round(100 * M.overleving(40, a, () => M.ROKER));
    $('rook-zin').textContent = a <= q ? `Op ${a} jaar is er nog niemand gestopt. Beide groepen rokers zijn dan nog gelijk. Schuif de leeftijd waarop je kijkt verder door.` : `Op ${a} jaar leven er van elke 100 stoppers nog ${nq}, tegen ${nr} van de 100 die bleven roken. Over het hele leven scheelt stoppen op je ${q}ste gemiddeld ongeveer ${nl(w, 0)} jaar.`;
    return { h: 10 + 3 * blok, s };
  });

  /* ---------- stappen ---------- */
  let tekenStap = () => {};
  const stap = schuif('stappen', v => nl(v), () => tekenStap());
  tekenStap = zet('stapplaat', b => {
    const smal = b < 620, x0 = 14, w = (b - 28) / 11, H = smal ? 220 : 270, top = smal ? 62 : 78, y = p => top + (1 - p) * H, bodem = top + H, k = stap.v / 1000;
    let s = '';
    for (let i = 2; i <= 12; i++) { const p = M.STAPPEN[i * 1000], x = x0 + (i - 2) * w, aan = i === k; s += vak(x, y(p), w - 2, bodem - y(p), aan ? C.bewegen : '#a9cfb6', 2) + tekst(x + w / 2 - 1, y(p) + (smal ? 18 : 24), Math.round(p * 100), { anker: 'middle', maat: smal ? 14.5 : 17, vet: aan, licht: aan }) + (smal && i % 2 ? '' : tekst(x + w / 2 - 1, bodem + 22, smal ? i : `${i}.000`, { anker: 'middle', maat: smal ? 14.5 : 15, vet: aan })); if (aan) s += mens(x + w / 2 - 1, y(p), smal ? 44 : 60, C.bewegen); }
    s += tekst(14, bodem + 44, smal ? 'duizend stappen per dag' : 'stappen per dag', { maat: 15 });
    const p = M.STAPPEN[stap.v], v = stap.v > 2000 ? M.STAPPEN[stap.v - 1000] - p : 0;
    $('stap-zin').textContent = stap.v === 2000 ? 'Dit is de groep waar alle andere mee vergeleken worden: 2.000 stappen per dag, dat is ongeveer wat je thuis en naar de auto loopt.' : `Bij ${nl(stap.v)} stappen per dag staan er ${Math.round(p * 100)} sterfgevallen tegenover elke 100 bij 2.000 stappen. ${stap.v > 10000 ? 'Boven de 10.000 daalt het nog iets, maar dat verschil is onzeker.' : v >= 0.1 ? 'De laatste duizend stappen maakten nog een flink verschil.' : v >= 0.025 ? 'De laatste duizend stappen telden nog mee, maar minder.' : 'De laatste duizend stappen maakten in deze cijfers weinig of geen verschil meer.'}`;
    return { h: bodem + 56, s };
  });

  /* ---------- alcohol ---------- */
  let tekenGlas = () => {};
  const gestopt = schuif('gestopt', v => `${v} van de 50`, () => tekenGlas());
  tekenGlas = zet('glasplaat', b => {
    const smal = b < 620, kol = smal ? 10 : 14, f = gestopt.v / 50, half = b / 2, stapx = Math.min(38, (half - 30) / kol), h = smal ? 34 : 50, y0 = 60, r = Math.ceil(50 / kol);
    const groep = (x, titel, soort) => tekst(x, 26, titel, { vet: true, maat: 16 }) + reeks(50, i => mens(x + stapx * (i % kol + 0.5), y0 + (Math.floor(i / kol) + 1) * (h + 6) - 14, h, soort(i), soort(i) === C.lijn ? 'gestopt' : ''));
    const na = y0 + r * (h + 6) + 14, niet = 100 * (1 + f * (M.GESTOPT - 1)), max = 130, bw = half - 30;
    let s = groep(14, 'Drinkt niet', i => i < gestopt.v ? C.lijn : C.rust) + groep(half + 8, 'Drinkt weinig', () => C.alcohol);
    s += tekst(14, na + 12, smal ? 'Sterfgevallen' : 'Sterfgevallen in tien jaar, per 1.000 mensen', { maat: 15 }) + vak(14, na + 24, bw * niet / max, 34, C.rust, 3) + tekst(24, na + 47, nl(niet, 0), { licht: true, vet: true, maat: 17 }) + vak(half + 8, na + 24, bw * 100 / max, 34, C.alcohol, 3) + tekst(half + 18, na + 47, '100', { licht: true, vet: true, maat: 17 });
    const sch = Math.round((1 - M.schijn(f)) * 100);
    $('glas-zin').textContent = gestopt.v === 0 ? 'Nu zitten er links alleen mensen die nooit dronken. Het voordeel van matig drinken is weg: beide groepen sterven even vaak.' : `Van de 50 niet-drinkers ${gestopt.v === 1 ? 'is er 1' : `zijn er ${gestopt.v}`} vroeger gestopt, vaak omdat ze ziek werden. Daardoor lijkt weinig drinken ${sch < 1 ? 'nauwelijks' : `${sch} procent`} gezonder, terwijl alcohol in dit model helemaal niets doet.`;
    return { h: na + 72, s };
  });

  /* ---------- drie pijlen ---------- */
  const PIJL = {
    heen: 'Zo lees je het meestal. Er zijn goede redenen voor: wie mensen om zich heen heeft, krijgt eerder te horen dat hij naar de dokter moet, eet vaker een warme maaltijd en heeft minder langdurige spanning.',
    terug: 'Ook waar. Wie slecht ter been is of veel pijn heeft, komt minder buiten. Onderzoekers proberen dit te vangen door mensen die bij de start al ziek zijn, buiten beschouwing te laten.',
    derde: 'Geldzorgen, een kleine woning of een verlies maken mensen eenzamer én zieker. Dan hangen de twee samen zonder dat de een de ander veroorzaakt.'
  };
  let pijl = 'heen';
  const tekenPijl = zet('pijlplaat', b => {
    const smal = b < 620, H = smal ? 250 : 280, xa = smal ? 74 : b * 0.2, xb = b - xa, y = H - 54, mid = b / 2;
    const pijlje = (x1, y1, x2, y2, kleur) => { const a = Math.atan2(y2 - y1, x2 - x1), k = 20, px = x2 - Math.cos(a) * k * 0.8, py = y2 - Math.sin(a) * k * 0.8; return streek(`M${f1(x1)} ${f1(y1)}L${f1(px)} ${f1(py)}`, kleur, 9) + vlek(`M${f1(x2)} ${f1(y2)}L${f1(x2 - k * Math.cos(a - 0.55))} ${f1(y2 - k * Math.sin(a - 0.55))}L${f1(x2 - k * Math.cos(a + 0.55))} ${f1(y2 - k * Math.sin(a + 0.55))}Z`, kleur, `stroke="${kleur}" stroke-width="4" stroke-linejoin="round"`); };
    let s = mens(xa, y, 74, C.rust) + tekst(xa, y + 26, 'weinig contact', { anker: 'middle', vet: true, maat: 16 }) + mens(xb, y, 74, C.inkt) + rond(xb + 25, y - 52, 13, C.bloeddruk) + vak(xb + 17, y - 54.5, 16, 5, C.wit) + vak(xb + 22.5, y - 60, 5, 16, C.wit) + tekst(xb, y + 26, 'slechtere gezondheid', { anker: smal ? 'end' : 'middle', vet: true, maat: 16 }).replace(`x="${f1(xb)}"`, `x="${f1(smal ? b - 10 : xb)}"`);
    if (pijl === 'heen') s += pijlje(xa + 40, y - 36, xb - 40, y - 36, C.rust);
    if (pijl === 'terug') s += pijlje(xb - 40, y - 36, xa + 40, y - 36, C.bloeddruk);
    s += `<g ${pijl === 'derde' ? '' : 'opacity=".28"'}>` + vlek(`M${mid - 38} 66V38L${mid} 12L${mid + 38} 38V66Z`, C.geld) + vak(mid - 9, 42, 18, 24, C.wit) + (pijl === 'derde' ? tekst(mid, 88, smal ? 'geldzorgen, verlies' : 'geldzorgen, verlies, slechte woning', { anker: 'middle', vet: true, maat: 16 }) + pijlje(mid - 44, 96, xa + 34, y - 58, C.geld) + pijlje(mid + 44, 96, xb - 34, y - 72, C.geld) : '') + '</g>';
    return { h: H, s };
  });
  keuze('data-pijl', w => { pijl = w; $('pijl-zin').textContent = PIJL[w]; tekenPijl(); })('heen');

  /* ---------- de pil ---------- */
  const PIL = { minder: 'Dat dachten de onderzoekers ook.', gelijk: 'Dat zou al een teleurstelling zijn geweest. Het was erger.', meer: 'Klopt, al had bijna niemand het toen verwacht.' };
  document.querySelectorAll('[data-pil]').forEach(k => k.addEventListener('click', () => { document.querySelectorAll('[data-pil]').forEach(q => q.setAttribute('aria-pressed', q === k)); $('pil-zin').textContent = PIL[k.dataset.pil] + ' De mannen met de pil kregen 18 procent vaker longkanker, en er stierven er 8 procent meer.'; $('pil-na').hidden = false; }));

  /* ---------- honderd blokjes ziekte ---------- */
  const VEROORZAKER = { gedrag: [14.0, C.rust, 'Gedrag', 'Gedrag, zoals roken, drinken, eten en bewegen, is goed voor 14,0 procent van de ziektelast. Het is de grootste van de vier groepen, en nog altijd maar een zevende van het geheel.'], lijf: [10.7, C.bloeddruk, 'Metingen aan je lichaam', 'Bloeddruk, bloedsuiker, cholesterol en gewicht vormen samen 10,7 procent. Deels volgen ze uit gedrag, deels uit aanleg en leeftijd. Daarom overlappen de groepen.'], werk: [4.1, C.geld, 'Werk', 'Stoffen, zwaar tillen en werkdruk: 4,1 procent. Daar kiest je baas vaak meer dan jij.'], omgeving: [4.5, C.lucht, 'Leefomgeving', 'Vooral vuile lucht: 4,5 procent. Daar kan één persoon weinig aan doen, een gemeente of een land wel.'], rest: [73.3, C.stil, 'Niet toegewezen', 'Alle bekende risicofactoren samen verklaren 26,7 procent. De rest is niet toe te wijzen aan iets op de lijst: leeftijd, aanleg, toeval, armoede, en oorzaken die nog niemand kent.'] };
  let groep = 'gedrag';
  const tekenDeel = zet('deelplaat', b => {
    const smal = b < 620, kol = smal ? 10 : 20, r = 100 / kol, st = Math.min((b - 28) / kol, 48), x0 = (b - st * kol) / 2, h = st * (smal ? 1.25 : 1.5), n = Math.round(VEROORZAKER[groep][0]);
    return { h: 16 + r * (h + 6) + 8, s: reeks(100, i => mens(x0 + st * (i % kol + 0.5), 16 + (Math.floor(i / kol) + 1) * (h + 6) - 6, h, i < n ? (groep === 'rest' ? C.lijn : VEROORZAKER[groep][1]) : C.bleek)) };
  });
  keuze('data-groep', w => { groep = w; $('deel-zin').textContent = VEROORZAKER[w][3]; tekenDeel(); })('gedrag');

  /* ---------- inkomen en opleiding ---------- */
  const JAREN = {
    inkomen: { zin: 'Verdeel alle huishoudens op inkomen in vijf even grote groepen. Mannen uit de laagste groep worden dan gemiddeld 73,8 jaar, mannen uit de hoogste groep 83,3. Dat verschil van 9,5 jaar is ongeveer even groot als het verschil tussen roken en niet roken.', r: [['Mannen, laagste inkomens', 73.8], ['Mannen, hoogste inkomens', 83.3], ['Vrouwen, laagste inkomens', 78.0], ['Vrouwen, hoogste inkomens', 85.5]] },
    opleiding: { zin: 'De lichte kleur zijn de jaren waarin mensen hun gezondheid zelf niet goed noemen. Vrouwen met alleen basisschool, vmbo of mbo1 leven gemiddeld 27 jaar met een gezondheid die ze zelf niet goed noemen. Bij vrouwen met hbo of wo is dat 16 jaar.', r: [['Mannen, tot en met vmbo', 76.5, 56.4], ['Mannen, hbo of wo', 82.9, 69.4], ['Vrouwen, tot en met vmbo', 80.6, 53.7], ['Vrouwen, hbo of wo', 85.4, 69.7]] }
  };
  let maatlat = 'inkomen';
  const tekenJaren = zet('jarenplaat', b => {
    const smal = b < 620, w = b - 28, x = j => 14 + w * j / 90, rh = 66; let s = '';
    JAREN[maatlat].r.forEach(([naam, tot, goed], i) => { const y = 14 + i * rh + (i > 1 ? 14 : 0); s += tekst(14, y + 14, naam, { vet: true, maat: 16 }) + vak(14, y + 22, w * tot / 90, 28, goed ? '#e2c49a' : C.geld, 3) + (goed ? vak(14, y + 22, w * goed / 90, 28, C.geld, 3) + tekst(x(goed) - 8, y + 42, nl(goed, 1), { anker: 'end', vet: true, licht: true, maat: 16 }) + tekst(x(tot) - 6, y + 42, nl(tot, 1), { anker: 'end', vet: true, maat: 16 }) : tekst(x(tot) - 8, y + 42, nl(tot, 1) + ' jaar', { anker: 'end', vet: true, licht: true, maat: 16 })); });
    return { h: 14 + 4 * rh + 18, s };
  });
  keuze('data-lat', w => { maatlat = w; $('jaren-zin').textContent = JAREN[w].zin; tekenJaren(); })('inkomen');

  /* ---------- de kaart: hoe groot en hoe zeker ---------- */
  const P = [
    { id: 'roken', n: 'Roken', k: C.roken, x: 180, z: 3, wat: 'Rokers sterven op elke leeftijd bijna drie keer zo vaak als mensen die nooit rookten.', zeker: 'Zeer zeker. Loten kan niet, maar zeventig jaar onderzoek in tientallen landen wijst dezelfde kant op, en stoppen helpt aantoonbaar.', stap: 'Stoppen lukt vaker met hulp dan alleen. De Stoplijn is gratis: <a href="tel:08001995">0800-1995</a>. Begeleiding zit in de basisverzekering, zonder eigen risico. Meer op <a href="https://www.ikstopnu.nl/" target="_blank" rel="noopener">ikstopnu.nl</a>.' },
    { id: 'stappen', n: 'Stappen', k: C.bewegen, x: 89, z: 2, wat: 'Bij 2.000 stappen per dag sterven bijna twee keer zoveel mensen als bij 7.000.', zeker: 'Dat bewegen helpt, is zeker. Hoeveel het scheelt, is minder zeker: dit getal is waarschijnlijk te hoog, omdat zieke mensen minder lopen. Daarom staat het punt bij redelijk zeker.', stap: 'Een extra wandeling van tien minuten is ongeveer duizend stappen. Van weinig naar iets levert het meeste op. Kun je niet lopen, dan telt elke andere beweging die je hart sneller laat kloppen.' },
    { id: 'zout', n: 'Zout', k: C.voeding, x: 14, z: 3, wat: 'Met gewoon zout stierven 14 procent meer mensen dan met zout waarin een kwart is vervangen door kalium.', zeker: 'Zeker voor de mensen in deze proef met loting: ouderen en mensen na een beroerte op het Chinese platteland. Voor jongere mensen in Nederland is het niet zo beproefd.', stap: 'Het meeste zout zit al in brood, kaas, saus en kant-en-klare maaltijden. Overleg met je huisarts voor je kaliumzout gebruikt als je nieren of je hart behandeld worden.' },
    { id: 'vezels', n: 'Vezels', k: C.voeding, x: 18, z: 2, wat: 'Bij weinig vezels sterven ongeveer 18 procent meer mensen dan bij veel vezels.', zeker: 'Redelijk zeker. Proeven met loting laten zien dat bloeddruk en cholesterol iets dalen, en dat past bij de cijfers van de grote groepen.', stap: 'Volkorenbrood in plaats van wit is de eenvoudigste ruil. Bouw het rustig op en drink erbij, dan krijgen je darmen de tijd.' },
    { id: 'noten', n: 'Noten', k: C.voeding, x: 28, z: 1, wat: 'Wie nooit noten eet, heeft een ongeveer 28 procent hogere sterfte dan wie dagelijks een handje eet.', zeker: 'Onzeker. Noteneters verschillen op veel meer punten van mensen die ze laten staan. Het echte effect is waarschijnlijk kleiner.', stap: 'Ongezouten, 15 tot 30 gram per dag. Pinda’s tellen mee. Ben je allergisch, dan mis je niets wat je niet ergens anders vandaan haalt.' },
    { id: 'alcohol', n: 'Veel alcohol', k: C.alcohol, x: 35, z: 2, wat: 'Bij meer dan zes glazen per dag ligt de sterfte 35 procent hoger dan bij mensen die nooit dronken.', zeker: 'Dat veel drinken schadelijk is, is zeker. Hoeveel de sterfte precies stijgt, is redelijk zeker. Voor één glas per dag is het verschil in sterfte te klein om te meten, maar de kans op zeven soorten kanker stijgt al bij kleine hoeveelheden.', stap: 'Minder is altijd beter dan evenveel. Drink je elke dag veel, stop dan niet in één keer zonder arts: ontwenning kan gevaarlijk zijn. Praten kan anoniem via <a href="https://www.alcoholinfo.nl/" target="_blank" rel="noopener">alcoholinfo.nl</a> of 085-0747006.' },
    { id: 'contact', n: 'Weinig contact', k: C.rust, x: 32, z: 1, wat: 'Mensen met weinig sociale contacten hebben een 32 procent hogere sterfte.', zeker: 'Onzeker hoeveel daarvan door het contact zelf komt. De pijl loopt ook terug: wie ziek is, ziet minder mensen.', stap: 'Een vaste afspraak werkt beter dan een voornemen: elke week hetzelfde tijdstip, dezelfde persoon. Ga je samen wandelen, dan beweeg je ook nog.' },
    { id: 'pil', n: 'Bètacaroteen', k: C.pil, x: 6, z: 2, omgekeerd: true, wat: 'Wie de pil slikte, stierf iets vaker: 6 procent. Longkanker kwam 20 procent vaker voor, vooral bij rokers.', zeker: 'Redelijk zeker, uit proeven met loting met samen ruim honderdduizend mensen.', stap: 'Laat deze liggen. Er zijn wel supplementen die voor bepaalde groepen worden aangeraden, zoals foliumzuur rond een zwangerschap, vitamine D voor jonge kinderen en ouderen, en B12 als je geen dierlijke producten eet.' },
    { id: 'druk', n: 'Bloeddruk', k: C.bloeddruk, x: 11, z: 3, ruit: true, wat: 'Vijf punten bovendruk minder geeft ongeveer 10 procent minder hartinfarcten en beroertes. Let op: dit punt gaat niet over sterfte.', zeker: 'Zeer zeker, uit 48 proeven met loting en bijna 345.000 mensen.', stap: 'Je voelt een hoge bloeddruk meestal niet. Laat hem een keer meten bij je huisarts of apotheek, of thuis. Lager wordt hij door bewegen, minder zout, minder alcohol en zo nodig pillen.' }
  ];
  let punt = 'roken';
  const tekenKaart = zet('kaartplaat', b => {
    const smal = b < 620, x0 = smal ? 14 : 130, x1 = b - (smal ? 26 : 60), H = smal ? 430 : 400, top = 20, rh = (H - top) / 3, x = v => x0 + (x1 - x0) * (Math.log(1 + v / 8) / Math.log(1 + 200 / 8)), y = z => top + (3 - z) * rh + rh / 2;
    let s = [3, 2, 1].map(z => vak(0, top + (3 - z) * rh, b, rh, z % 2 ? '#fbeec8' : C.grond) + tekst(14, top + (3 - z) * rh + (smal ? 20 : rh / 2 + 5), ['', 'Onzeker', 'Redelijk zeker', 'Zeker'][z], { vet: true, maat: 15.5 })).join('');
    s += (smal ? [5, 20, 50, 200] : [5, 10, 20, 50, 100, 200]).map(v => streek(`M${f1(x(v))} ${top}V${H}`, C.stil, 1) + tekst(x(v), H + 22, `+${v}%`, { anker: 'middle', maat: 14.5 })).join('') + tekst(smal ? 14 : x0, H + 46, smal ? 'hogere sterfte, ongunstige groep' : 'zoveel hoger ligt de sterfte in de ongunstige groep', { maat: 15 });
    const plek = smal ? { roken: [0, 0, -1], zout: [0, 22, 0], druk: [0, -26, 0], vezels: [0, -24, 0], alcohol: [0, 6, 0], stappen: [0, 40, 0], pil: [0, 40, 0], noten: [0, -10, 0], contact: [0, 34, 0] } : { zout: [0, 26, 0], druk: [0, -30, 0], vezels: [0, -24, 0], alcohol: [0, 24, 0], noten: [0, -26, 0], contact: [0, 26, 0] };
    P.forEach(p => { const [dx, dy] = plek[p.id] || [0, 0], px = x(p.x) + dx, py = y(p.z) + dy, aan = p.id === punt, r = aan ? 15 : 11, links = px > b - 150, mk = p.ruit ? `<rect x="${f1(px - r * 0.85)}" y="${f1(py - r * 0.85)}" width="${f1(r * 1.7)}" height="${f1(r * 1.7)}" transform="rotate(45 ${f1(px)} ${f1(py)})" fill="${p.k}" ${aan ? `stroke="${C.inkt}" stroke-width="3"` : ''}/>` : rond(px, py, r, p.k, aan ? `stroke="${C.inkt}" stroke-width="3"` : '');
      s += `<g data-punt="${p.id}" style="cursor:pointer">` + vak(links ? px - 130 : px - 16, py - 20, 146, 40, 'transparent') + mk + tekst(links ? px - r - 6 : px + r + 6, py + 5.5, p.n, { maat: smal ? 14.5 : 16, vet: aan, anker: links ? 'end' : '' }) + '</g>'; });
    return { h: H + 58, s };
  });
  const zetPunt = keuze('data-kies', w => { punt = w; const p = P.find(q => q.id === w); $('stapkaart').style.setProperty('--c', p.k); $('sk-naam').textContent = p.n; $('sk-groot').textContent = p.wat; $('sk-zeker').textContent = p.zeker; $('sk-stap').innerHTML = p.stap; tekenKaart(); });
  zetPunt('roken');
  $('kaartplaat').addEventListener('click', e => { const k = e.target.closest('[data-punt]'); if (k) zetPunt(k.dataset.punt); });
})();
