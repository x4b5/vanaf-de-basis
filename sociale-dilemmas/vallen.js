/* De meent, de belastingrace, de honderd werelden en het raadspel met gevallen. */
(function () {
  'use strict';
  const { K, $, f1, nl, pad, streep, rond, vak, tekst, doek, pion, schuif, opnieuw, verf, schaduw, bol, vouw, staaf, gleuf, zuil } = T;

  /* ---------- een koe erbij ---------- */
  /* een koe van klei, met de licht- en schaduwkant van een beeldje */
  const koe = (x, y, s) => { const W = '#fbf3e6', V = '#5b3a66', w = verf('g', W), p = verf('r', '#eadcc8'); return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})">${schaduw(3, 5, 34, 5)}${vak(-18, -10, 6, 15, verf('r', '#c9b59c'), 2)}${vak(7, -10, 6, 15, verf('r', '#c9b59c'), 2)}${vak(-22, -26, 38, 20, w, 9)}${pad('M-16 -25.5Q-6 -28 -4 -20Q-6 -12 -13 -14Q-21 -17 -16 -25.5ZM3 -26Q12 -27 14 -20Q10 -15 5 -18Z', V)}${pad('M-5 -7q4 6 9 0z', '#f0a7a0')}${vak(-22, -9, 6, 14, p, 2)}${vak(3, -9, 6, 14, p, 2)}${pad('M-21 -20q-8 2 -6 15', 'none', 2.4, '#d8c6ac')}${rond(-27, -5, 2.2, V)}${pad('M11 -27C13 -37 24 -37 28 -30Q32 -23 27 -19Q18 -16 13 -20Z', w)}${pad('M16 -34q-5 -3 -4 -8M24 -35q4 -3 3 -8', 'none', 2.6, '#e0b36a')}${pad('M13 -31q-7 -1 -8 4q5 2 9 -1z', V)}${`<ellipse cx="28" cy="-22.5" rx="4.2" ry="3.6" fill="#f0a7a0"/>`}${rond(22, -28, 1.5, K.inkt)}</g>`; };
  const Pk = $('p-koe'), sN = schuif('boeren', v => v === 1 ? 'alleen jij' : `jij en ${v - 1} anderen`, () => tekenK());
  function tekenK() {
    const n = sN.v, b = doek(Pk, 236), net = M.koe(n), sch = 2 / n, m = (b - 4) / 2.2; let u = vak(0, 0, b, 76, 'url(#v-wand)', 4) + pad(`M0 58Q${b * 0.25} 46 ${b * 0.5} 54T${b} 50V76H0Z`, '#a9d27e') + pad(`M0 66Q${b * 0.3} 56 ${b * 0.6} 63T${b} 60V76H0Z`, K.groen) + koe(b / 2, 62, 1.22);
    [['Extra melk voor jou', 1, K.geel, ''], ['Minder gras voor jou', sch, K.rood, ''], ['Minder gras voor de anderen samen', 2 - sch, '#f3b1a7', '']].forEach(([t, v, k], i) => { const y = 108 + i * 48; u += tekst(2, y - 6, `${t}: ${nl(v * 100)} euro`, { aan: 'start', maat: 15 }) + staaf(2, y, m * v, 20, k); });
    Pk.innerHTML = u;
    $('koe-tekst').textContent = n === 1 ? 'De weide is van jou alleen. De koe levert jou 100 euro op en kost jou 200 euro aan gras. Je zet haar er dus niet bij.' : n === 2 ? 'Met z’n tweeën draag je zelf de helft van de schade, 100 euro. Dat is precies wat de koe je oplevert, dus voor jou maakt het niets uit. Samen gaan jullie er wel 100 euro op achteruit.' : `Jij houdt er ${nl(net * 100)} euro aan over, terwijl jullie er samen 100 euro op achteruitgaan. Wie alleen naar zijn eigen voordeel kijkt, zet de koe er dus bij. Doen alle boeren dat, dan raakt de weide kaal.`;
  }
  opnieuw(tekenK);

  /* ---------- het proefschema van Ostrom ---------- */
  const O = [['niets', 'Niets regelen', 21, 21], ['een', 'Eén keer overleggen', 55, 55], ['elk', 'Steeds opnieuw overleggen', 73, 73], ['straf', 'Boetes, zonder te praten', 37, 9], ['zelf', 'Praten en zelf boetes instellen', 93, 90]];
  const Po = $('p-ostrom'); let gok = null;
  $('ostrom').innerHTML = O.map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="false">${n}</button>`).join('');
  $('ostrom').addEventListener('click', e => { const g = e.target.closest('[data-k]'); if (!g) return; gok = g.dataset.k; [...$('ostrom').children].forEach(x => x.setAttribute('aria-pressed', x === g)); tekenO(); $('ostrom-tekst').textContent = `${gok === 'zelf' ? 'Dat klopt.' : `Jij koos ‘${O.find(o => o[0] === gok)[1].toLowerCase()}’.`} Groepen die eerst praatten en daarna zelf voor boetes kozen, verdienden samen 90% van het hoogst haalbare. Boetes zonder overleg werkten het slechtst: het straffen kostte meer geld dan het opleverde.`; });
  function tekenO() {
    const b = doek(Po, 5 * 54 + 6); let u = '';
    O.forEach(([k, n, , v], i) => { const y = 22 + i * 54; u += tekst(2, y - 5, n, { aan: 'start', maat: 15, vet: k === gok ? 600 : 400 }) + gleuf(2, y, b - 4, 24); if (gok) u += staaf(2, y, (b - 4) * v / 100, 24, k === gok ? '#2f7d14' : K.groen) + tekst(Math.max(12, (b - 4) * v / 100 + 10) + (v > 80 ? -52 : 0), y + 18, `${v}%`, { aan: 'start', vet: 600, maat: 15, kleur: v > 80 ? '#fff' : '' }); else u += tekst(b / 2, y + 18, '?', { vet: 600 }); });
    Po.innerHTML = u;
  }
  opnieuw(tekenO);

  /* ---------- de belastingrace ---------- */
  const Pr = $('p-race'), LAND = ['Jij', 'Buur 1', 'Buur 2', 'Buur 3', 'Buur 4', 'Buur 5'], R = M.RACE; let t, jaar, som, hist;
  const sB = schuif('bodem', v => v ? `${v}%` : 'geen', () => { opnieuwR(); }), sT = schuif('tarief', v => `${v}%`, () => { const v = Math.max(sB.v, sT.v); if (v !== sT.v) sT.zet(v); t[0] = v; tekenR(); });
  function opnieuwR() { t = Array(R.n).fill(R.begin); jaar = 0; som = 0; hist = []; sT.zet(R.begin); tekenR(); }
  function tekenR() {
    const smal = Pr.clientWidth < 520, H = 330, b = doek(Pr, H), d = M.deel(t), o = M.opbrengst(t), st = b / R.n, y0 = 176, w = Math.min(64, st * 0.72); let u = tekst(0, 16, 'Belasting op winst', { aan: 'start', vet: 600, maat: 15 }) + tekst(0, 222, 'Wat de schatkist nu per jaar krijgt', { aan: 'start', vet: 600, maat: 15 });
    t.forEach((x, i) => { const cx = st * (i + 0.5), h = x * 3.4, h2 = o[i] * 1.4; u += zuil(cx - w / 2, y0, w, h, i ? '#b08cc0' : K.geel, 7) + tekst(cx + 2, y0 - h - 11, `${nl(x, 1)}%`, { vet: 600, maat: smal ? 14 : 16 }) + tekst(cx, y0 + 19, smal && i ? i + 1 : LAND[i], { maat: 14, vet: i ? 400 : 600 }) + zuil(cx - w / 2, 316, w, h2, K.groen, 7) + tekst(cx + 2, 305 - h2, nl(o[i], 0), { vet: 600, maat: 14 }); });
    u += streep(0, y0, b, y0, 2) + streep(0, 316, b, 316, 2) + streep(0, y0 - R.begin * 3.4, b, y0 - R.begin * 3.4, 1.5, K.inkt, 'stroke-dasharray="2 7"'); if (sB.v) u += streep(0, y0 - sB.v * 3.4, b, y0 - sB.v * 3.4, 3, K.blauw);
    Pr.innerHTML = u; const af = jaar >= R.rondes, best = M.beste(t, 0, sB.v);
    $('race-verder').disabled = af; $('race-verder').textContent = af ? 'Afgelopen' : `Leg jaar ${jaar + 1} vast`;
    const samen = R.rondes * 30;
    $('race-tekst').textContent = af ? `In acht jaar heb jij in totaal ${nl(som)} miljard opgehaald. Was iedereen op 30% gebleven, dan had elk land ${samen} miljard opgehaald. ${sB.v && sB.v <= 10 && t[0] <= sB.v + 6 ? 'Deze bodem was te laag om iets uit te maken: ook zonder bodem stoppen de landen in dit spel rond de 10%.' : sB.v === R.begin && t[0] > R.begin + 2 ? 'De buren bleven op 30%, want lager mocht niet. Jij ging erboven zitten, en dat kostte je bedrijven.' : sB.v > 10 && t[0] > sB.v + 2 ? `De buren zakten tot de bodem van ${sB.v}%. Jij bleef erboven, en dat kostte je bedrijven.` : sB.v >= 25 ? 'Door de hoge bodem konden de landen hun tarief nauwelijks verlagen, en bleef de opbrengst bijna gelijk.' : sB.v > 10 ? `De race stopte bij de bodem van ${sB.v}%. Zonder bodem was zij doorgegaan.` : som < 110 && t[0] > 20 ? 'Jij hield je tarief hoog terwijl de buren zakten, en daardoor vertrokken de bedrijven. Wie als enige niet meedoet aan de race, haalt het minst op.' : t[0] < 5 ? 'Met zo’n laag tarief kwamen er veel bedrijven, maar die betaalden bijna niets.' : 'Een lager tarief trok maar even extra bedrijven aan, want de buren verlaagden het hunne ook. Nu haalt elk land per jaar veel minder op dan de 30 miljard van het begin.'}`
      : !jaar && t[0] === R.begin ? 'Alle zes de landen heffen 30% en krijgen evenveel: 30 miljard per jaar. Schuif je tarief iets omlaag en kijk wat er met je schatkist gebeurt.'
      : !jaar && t[0] < R.begin ? `Met ${nl(t[0])}% trek je bedrijven bij de buren weg. Je haalt nu ${nl(o[0])} miljard op in plaats van 30. Leg het jaar vast en kijk wat de buren doen.` : `${jaar ? `Jaar ${jaar} is voorbij${sB.v < R.begin ? ' en de buren hebben hun tarief aangepast' : ''}.` : 'Met een hoger tarief vertrekken er bedrijven naar de buren.'} Jij haalt nu ${nl(o[0])} miljard per jaar op. Op dit moment zou een tarief van ${nl(best, 1)}% jou het meeste opleveren.`;
  }
  $('race-verder').addEventListener('click', () => { if (jaar >= R.rondes) return; som += M.opbrengst(t)[0]; t = M.volgendeRonde(t, sB.v); jaar++; tekenR(); });
  $('race-weer').addEventListener('click', opnieuwR); opnieuwR(); addEventListener('resize', tekenR);

  /* ---------- honderd werelden ---------- */
  const Pw = $('p-werelden'), sP = schuif('partijen', v => v, () => tekenW()), sW = schuif('woord', v => `${v}%`, () => tekenW());
  function tekenW() {
    const n = sP.v, p = sW.v / 100, goed = Math.round(M.allen(n, p) * 100), b = doek(Pw, 10), kol = b < 460 ? 10 : 20, rijen = 100 / kol, c = Math.min(b / kol, 34), H = rijen * c + 16, x0 = (b - kol * c) / 2; doek(Pw, H); let u = vak(x0 - 2, 0, kol * c + 4, H, '#c98d50', 8) + vak(x0 + 4, 6, kol * c - 8, H - 12, '#f6ead6', 5) + pad(`M${x0 + 8} 9H${x0 + kol * c - 8}`, 'none', 5, '#dfc9a6');
    /* de goede werelden liggen verspreid, op een vaste volgorde */
    const orde = Array.from({ length: 100 }, (_, i) => (i * 37 + 11) % 100), aan = new Set(orde.slice(0, goed));
    for (let i = 0; i < 100; i++) { const x = x0 + (i % kol + 0.5) * c, y = (Math.floor(i / kol) + 0.5) * c + 8; u += schaduw(x + c * 0.09, y + c * 0.29, c * 0.4, c * 0.15) + (aan.has(i) ? bol(x, y, c * 0.34, K.blauw) : vouw([x, y - c * 0.4], [x - c * 0.36, y + c * 0.24], [x + c * 0.08, y + c * 0.36], [x + c * 0.37, y + c * 0.22], K.rood)); }
    Pw.innerHTML = u;
    $('werelden-tekst').textContent = `In ${goed} van de 100 werelden houdt iedereen zich aan de afspraak. In ${100 - goed} werelden breekt minstens één partij de afspraak.` + (n > 10 && sW.v >= 90 && goed < 50 ? ' Elke partij apart is bijna altijd te vertrouwen, maar bij zoveel partijen breekt er meestal toch één de afspraak.' : n === 2 && goed >= 80 ? ' Met maar twee partijen gaat het meestal goed.' : '');
  }
  opnieuw(tekenW);

  /* ---------- welke val is dit ---------- */
  const NAAM = { pd: 'Prisoner’s dilemma', meent: 'Tragedie van de meent', race: 'Race to the bottom', multi: 'Multipolar trap', vrij: 'Meeliften', hert: 'Hertenjacht', geen: 'Geen val' };
  const Q = [
    ['Tientallen boeren pompen water op uit dezelfde laag onder de grond. De laag vult zich maar langzaam aan.', ['meent'], 'Iets gedeelds raakt op, omdat iedereen er los van elkaar uit neemt. Dat is de meent, ook al is er geen gras te zien.'],
    ['Twee frisdrankmerken geven elk miljoenen uit aan reclame. Stopt er één, dan verliest die klanten. Stoppen ze samen, dan houden ze allebei geld over.', ['pd'], 'Twee partijen, dezelfde verleiding aan beide kanten. Dit is een prisoner’s dilemma in zuivere vorm.'],
    ['Een buurt spaart voor een speeltuin. Iedereen mag er straks spelen, ook wie niets gaf.', ['vrij'], 'Hier raakt niets op, er komt iets niet tot stand. Dat heet meeliften, of in het Engels free riding. De rekensom is dezelfde als bij de meent, maar dan voor geven in plaats van nemen.'],
    ['Gemeenten willen allemaal hetzelfde distributiecentrum. De ene biedt goedkope grond, de volgende nog goedkopere, met minder eisen.', ['race'], 'Stap voor stap onder elkaar door duiken om iets aan te trekken: een race to the bottom. De gemeente die wint, heeft zoveel weggegeven dat het centrum haar weinig oplevert.'],
    ['Een peloton van 150 renners. Wie geen doping neemt, rijdt achteraan en krijgt volgend jaar geen contract.', ['multi', 'race'], 'Veel spelers, en wie netjes blijft verdwijnt uit het spel. Dat is een multipolar trap. Je kunt het ook een race to the bottom noemen: in de praktijk lopen die twee in elkaar over.'],
    ['Twee vrienden willen om zes uur ’s ochtends gaan hardlopen. Alleen gaan is niks. Samen gaan vinden ze allebei het leukst.', ['hert'], 'Niemand komt in de verleiding om de ander te laten staan. Je wilt alleen zeker weten dat de ander komt. Dat is een hertenjacht, en één berichtje lost het op.'],
    ['Twee bakkers in dezelfde straat verlagen om de beurt hun broodprijs.', ['pd', 'race', 'geen'], 'Voor de bakkers is het een prisoner’s dilemma, of een race to the bottom, omdat ze steeds minder verdienen. Voor wie brood koopt, is het geen val maar een voordeel. Daarover gaat het slot van deze pagina.'],
  ];
  let q = 0, raak = 0, open = true;
  $('q-knoppen').innerHTML = Object.entries(NAAM).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
  function vraag() { open = true; $('q-nr').textContent = `Geval ${q + 1} van ${Q.length}`; $('q-wat').textContent = Q[q][0]; $('q-tekst').textContent = 'Welke naam past het best?'; $('q-verder').hidden = true; [...$('q-knoppen').children].forEach(x => { x.className = ''; x.setAttribute('aria-pressed', 'false'); }); }
  $('q-knoppen').addEventListener('click', e => { const g = e.target.closest('[data-k]'); if (!g || !open) return; open = false; const ok = Q[q][1].includes(g.dataset.k); raak += ok; g.setAttribute('aria-pressed', 'true'); [...$('q-knoppen').children].forEach(x => { if (Q[q][1].includes(x.dataset.k)) x.className = 'juist'; }); $('q-tekst').textContent = `${ok ? 'Ja.' : `Hier past ‘${NAAM[Q[q][1][0]]}’ beter.`} ${Q[q][2]}`; $('q-verder').hidden = false; $('q-verder').textContent = q < Q.length - 1 ? 'Volgend geval' : 'Bekijk je score'; });
  $('q-verder').addEventListener('click', () => { if (q < Q.length - 1) { q++; vraag(); } else if ($('q-verder').textContent === 'Opnieuw') { q = raak = 0; vraag(); } else { $('q-nr').textContent = 'Klaar'; $('q-wat').textContent = `Je had er ${raak} van de ${Q.length} goed.`; $('q-tekst').textContent = 'De namen overlappen, dus een ander antwoord is niet altijd fout. Belangrijker is dat je de val herkent: ieder kiest wat voor hemzelf het beste is, en samen is iedereen slechter af.'; $('q-verder').textContent = 'Opnieuw'; } });
  vraag();
})();
