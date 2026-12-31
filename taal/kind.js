/* Hoe een kind leert praten: woordenschat per maand, verkleinwoorden van onzinwoorden, en het debat. */
(function () {
  'use strict';
  const { KLEI, KLEIDONKER, BLAUW, GROEN, ROOD, GEKOZEN, INKT, GRIJS, $, nl, tekst, lijn, pad, rond, vak, zet, schuif, rij } = T;
  // mediaan van gesproken woorden, 4.867 Amerikaanse kinderen (Wordbank, via LibreTexts)
  const MED = [[16, 35], [18, 76], [20, 139], [22, 223], [24, 316], [26, 402], [28, 481], [30, 553]], SPREIDING = [[16, 2, 150], [24, 50, 500]];
  const med = m => { if (m <= 16) return m < 12 ? 0 : 35 * ((m - 11) / 5) ** 2; for (let i = 1; i < MED.length; i++) if (m <= MED[i][0]) { const [a, p] = MED[i - 1], [b, q] = MED[i]; return p + (q - p) * (m - a) / (b - a); } return 553; };
  const FASE = [
    [0, 'Net geboren', 'Een pasgeborene luistert al liever naar de taal van de moeder dan naar een vreemde. De melodie ervan klonk maandenlang door de buikwand.'],
    [4, 'Vier maanden', 'Het kind speelt met geluid: kirren, gillen, blazen. Ook dove baby’s doen dat.'],
    [7, 'Zeven maanden', 'Nu komt het brabbelen: ba-ba-ba. Dove baby’s die gebarentaal zien, brabbelen met hun handen. Het kind hoort nog klankverschillen die volwassenen in zijn omgeving niet meer horen.'],
    [8, 'Acht maanden', 'De leeftijd uit de proef hierboven. Het kind knipt woorden uit de stroom, zonder te weten wat ze betekenen.'],
    [11, 'Elf maanden', 'De oren stellen zich in. Klankverschillen die in de eigen taal niets uitmaken, worden moeilijker te horen. Verschillen die wel tellen, juist makkelijker.'],
    [12, 'Een jaar', 'Rond deze tijd komt het eerste woord. Verstaan loopt ver voor: de helft van de kinderen begrijpt er al zo’n twintig.'],
    [16, 'Zestien maanden', 'Zet honderd kinderen van zestien maanden op volgorde, en de middelste zegt 35 woorden. De tien die het minst zeggen, komen tot hooguit twee. De tien die het meest zeggen, komen tot 150 of meer.'],
    [20, 'Twintig maanden', 'Twee woorden achter elkaar: ‘papa weg’, ‘nog koek’. De volgorde klopt meestal al.'],
    [24, 'Twee jaar', 'Op de tweede verjaardag zegt het middelste kind ruim 300 woorden. Alles tussen ongeveer 50 en 500 komt vaak voor.'],
    [28, 'Ruim twee jaar', 'Nu gaat er iets fout dat eerst goed ging. Een kind dat ‘liep’ zei, zegt opeens ‘loopte’. Het heeft een regel ontdekt.']];
  const M = schuif('maand', v => v === 1 ? '1 maand' : v + ' maanden', () => bijMaand());
  const tM = zet('maandplaat', b => {
    const h = 300, l = 46, r = b - 14, o = 252, t = 26, X = m => l + (r - l) * m / 30, Y = w => o - (o - t) * w / 600, m = M.v; let s = '';
    [0, 200, 400, 600].forEach(w => { s += lijn(l, Y(w), r, Y(w), '#e3d3bd', 1.5) + tekst(l - 8, Y(w) + 5, w, { anker: 'end', maat: 14 }); });
    [0, 6, 12, 18, 24, 30].forEach(k => { s += tekst(X(k), o + 24, k, { anker: 'middle', maat: 14 }); }); s += tekst(l + 8, 20, 'woorden die een kind zegt', { maat: 14, vet: 1 }) + tekst(r, h - 6, 'leeftijd in maanden', { anker: 'end', maat: 14 });
    SPREIDING.forEach(([k, a, z]) => { s += lijn(X(k), Y(a), X(k), Y(z), '#a8d3b4', 16); });
    const lijnpad = (tot, van = 16) => { let d = ''; for (let k = van; k <= tot + 0.01; k += 0.5) d += (d ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(med(k)).toFixed(1); return d; };
    s += pad(lijnpad(30), 'none', '#cfe4d5', 5) + (m >= 16 ? pad(lijnpad(m), 'none', GROEN, 5) : '');
    s += lijn(X(m), t + 6, X(m), o, INKT, 2, '3 6') + rond(X(m), Y(med(m)), 9, GEKOZEN, INKT, 2.5);
    if (m >= 16) { const links = X(m) > b * 0.6; s += tekst(X(m) + (links ? -16 : 16), Y(med(m)) - 14, nl(Math.round(med(m))) + ' woorden', { vet: 1, maat: 17, anker: links ? 'end' : '' }); }
    return { h, s };
  });
  function bijMaand() { tM(); const f = FASE.filter(f => f[0] <= M.v).pop(); $('maand-tekst').innerHTML = `<b>${f[1]}</b>${f[2]}`; } bijMaand();

  // --- verkleinwoorden van woorden die niet bestaan
  const UIT = ['je', 'tje', 'etje', 'pje', 'kje'];
  const ONZIN = [['een snaar… nee, een <i>flaar</i>', 'flaar', 'tje', 'Na een lange klank met r, l of n komt -tje, zoals bij schaartje.'], ['een <i>fnoom</i>', 'fnoom', 'pje', 'Na een lange klank met m komt -pje, zoals bij boompje. De p maak je met dezelfde lippen als de m.'], ['een <i>blem</i>', 'blemm', 'etje', 'Na een korte klank met m, n, l of r komt -etje, zoals bij kammetje.'], ['een <i>wuk</i>', 'wuk', 'je', 'Na k, t, p, s of f is -je genoeg, zoals bij hokje.'], ['een <i>fro</i>', 'froo', 'tje', 'Na een lange klinker komt -tje, en je schreef er in gedachten een o bij: zoals bij autootje.']];
  ONZIN[0][0] = 'een <i>flaar</i>'; let q = 0, ok = 0, klaar = false;
  function toonOnzin(na) { const [n, stam] = ONZIN[q]; $('klein-vraag').innerHTML = `Dit is ${n}. Hier is een kleine. Dat is een…`; $('klein-knoppen').innerHTML = UIT.map(u => `<button type="button" data-u="${u}">${u[0] === 'e' ? stam : stam.replace(/mm$/, 'm')}${u}</button>`).join(''); if (!na) $('klein-tekst').textContent = 'Kies wat je zelf zou zeggen.'; }
  $('klein-knoppen').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.nog) { q = ok = 0; klaar = false; toonOnzin(); return; }
    const [, stam, u, uitleg] = ONZIN[q], g = b.dataset.u === u; if (g) ok++; const zeg = (g ? `Goed, ${stam}${u} zeggen de meeste mensen. ` : `De meeste mensen zeggen ${stam}${u}. `) + uitleg;
    if (++q < ONZIN.length) { toonOnzin(1); $('klein-tekst').textContent = zeg; } else { klaar = true; $('klein-vraag').textContent = `${ok} van de 5 volgens de regel. Kende je die regel ook?`; $('klein-tekst').textContent = zeg + ' Je hebt deze woorden nooit eerder gehoord, dus je kunt ze niet uit je geheugen hebben gehaald.'; $('klein-knoppen').innerHTML = '<button type="button" data-nog="1">Nog een keer</button>'; }
  }); toonOnzin();

  // --- het debat
  const BEWIJS = {
    fout: ['Kinderen worden zelden verbeterd', 'Ouders reageren op wat een kind bedoelt en veel minder op hoe het dat zegt. Toch valt ‘loopte’ na een paar jaar vanzelf weg.', 'Kinderen horen te weinig om de regels uit af te leiden. Er moet dus al iets klaarliggen dat de mogelijkheden beperkt.', 'Een kind doet steeds voorspellingen en merkt dat anderen steeds ‘liep’ zeggen waar het ‘loopte’ verwacht. Zo kan het de fout zelf verbeteren.'],
    nica: ['Dove kinderen in Nicaragua maakten een taal', 'Vanaf 1977 kwamen in Managua dove kinderen samen op school. Ze hadden thuis losse gebaren en kregen geen gebarentaal aangeboden. Op het schoolplein ontstond er een, en jongere kinderen maakten haar preciezer.', 'Kinderen voegen structuur toe die niemand hun voordeed. Dat kan alleen als ze die zelf meebrengen.', 'Er waren tientallen, later honderden kinderen en jaren van gesprekken nodig. De structuur ontstaat door het gebruik, van lichting op lichting.'],
    ai: ['Taalmodellen leren grammatica uit tekst', 'Een programma als Claude heeft vooraf geen grammaticaregels gekregen en maakt toch goede zinnen.', 'Zo’n model leest vele malen meer dan een kind ooit hoort. Dat het zo kan, zegt weinig over hoe een kind het doet.', 'Wie zegt dat grammatica zonder ingebouwde regels niet te leren is, heeft het hiermee in elk geval moeilijker.'],
    leeftijd: ['Later leren lukt minder goed', 'In een grote internetproef met bijna 670.000 mensen bleef het vermogen om grammatica te leren sterk tot ongeveer 17 jaar. Daarna daalde het.', 'Een venster dat sluit, past bij een biologisch programma, net als bij leren zien.', 'Volwassenen hebben een baan, een eerste taal die in de weg zit en minder uren. Ook is omstreden of het vermogen rond 17 jaar plotseling daalt. Andere onderzoekers vonden in 2021 een geleidelijke daling, en de eerste auteurs spraken dat in 2024 weer tegen.']
  };
  const toon = k => { const [n, feit, a, g] = BEWIJS[k]; $('debat').innerHTML = `<p class="feit"><b>${n}</b>${feit}</p><div class="stemmen"><p class="stem a"><b>‘Er is iets aangeboren’</b>${a}</p><p class="stem g"><b>‘Het wordt geleerd’</b>${g}</p></div>`; };
  rij('debat-kies', [['fout', 'Verbeteren'], ['nica', 'Nicaragua'], ['ai', 'Taalmodellen'], ['leeftijd', 'Leeftijd']], toon, 'nica'); toon('nica');

  // --- r en l (verdieping)
  zet('rlplaat', b => {
    const h = 230, l = 44, r = b - 20, o = 180, Y = p => o - (p - 50) * 4.6, A = l + (r - l) * 0.18, B = l + (r - l) * 0.72; let s = '';
    [50, 60, 70, 80].forEach(p => { s += lijn(l, Y(p), r, Y(p), '#e3d3bd', 1.5) + tekst(l - 6, Y(p) + 5, p + '%', { anker: 'end', maat: 14 }); });
    [[63.7, 73.8, BLAUW, 'Amerikaans', -14], [64.7, 59.9, ROOD, 'Japans', 24]].forEach(([p, q2, k, n, d]) => { s += lijn(A, Y(p), B, Y(q2), k, 4) + rond(A, Y(p), 6, k) + rond(B, Y(q2), 6, k) + tekst(B, Y(q2) + d, `${n}: ${nl(q2, 1)}%`, { anker: 'middle', vet: 1 }); });
    s += tekst(A, o + 26, '6 tot 8 maanden', { anker: 'middle', maat: 14 }) + tekst(B, o + 26, '10 tot 12 maanden', { anker: 'middle', maat: 14 }) + tekst(l, h - 4, '50% is gokken', { maat: 14 }); return { h, s };
  });
})();
