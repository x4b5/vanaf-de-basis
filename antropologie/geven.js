/* Geven: de kula-ring (naar Malinowski, 1922) en het ultimatumspel in vijftien samenlevingen (Henrich e.a., 2004, tabel 2.2). */
(function () {
  'use strict';
  const { ROOD, GIFT, GEEL, INKT, BLEEK, WIT, $, nl, tekst, lijn, pad, rond, vak, mens, zet } = T;
  // ligging bij benadering: lengte- en breedtegraad
  const EILAND = [['Kiriwina', 151.08, 8.55, 'l', 17], ['Kitava', 151.36, 8.62, 'b', 7], ['Iwa', 151.68, 8.71, 'o', 5], ['Gawa', 151.98, 8.96, 'b', 7], ['Muyuw', 152.77, 9.1, 'b', 15], ['Misima', 152.72, 10.67, 'o', 12], ['Tubetube', 151.19, 10.58, 'o', 6], ['Dobu', 150.87, 9.76, 'l', 9], ['Amphlett', 150.8, 9.25, 'l', 6]];
  const N = EILAND.length, JIJ = 0;
  let ketting = [6, 2], band = [5, 1], rondes = 0, houd = false, reis = [[], []], vast = false, stuk = 0;
  const tKula = zet('kulaplaat', b => {
    const smal = b < 640, h = smal ? 400 : 440, L = smal ? 104 : b * 0.2, R = smal ? b - 40 : b * 0.8, X = lo => L + (lo - 150.8) / (152.77 - 150.8) * (R - L), Y = la => 64 + (la - 8.55) / (10.67 - 8.55) * (h - 128);
    const P = EILAND.map(e => [X(e[1]), Y(e[2])]); let s = vak(0, 0, b, h, '#dcecf3', 14);
    // de ring
    for (let i = 0; i < N; i++) { const a = P[i], c = P[(i + 1) % N]; s += lijn(a[0], a[1], c[0], c[1], '#8fb7c9', 2.5, '1 8'); }
    EILAND.forEach((e, i) => {
      const [x, y] = P[i], r = e[4]; s += pad(`M${x - r} ${y}Q${x - r * 0.9} ${y - r * 1.2} ${x + r * 0.2} ${y - r}T${x + r} ${y + r * 0.3}Q${x + r * 0.4} ${y + r * 1.2} ${x - r * 0.4} ${y + r * 0.9}Z`, i === JIJ ? GEEL : '#efe0b4', i === JIJ ? INKT : '#b59a5a', 2);
      const o = { maat: smal ? 13 : 15, vet: 1 }; s += e[3] === 'l' ? tekst(x - r - 24, y + 5, i === JIJ ? 'Jij, op ' + e[0] : e[0], { ...o, anker: 'end' }) : smal && e[0] === 'Gawa' ? tekst(x + r + 20, y + 5, e[0], o) : tekst(x, e[3] === 'b' ? y - r - 24 : y + r + 34, e[0], { ...o, anker: 'middle' });
      if (i === JIJ && smal) s = s.replace('Jij, op Kiriwina', 'Jij');
    });
    // kettingen (rood, met de klok mee) en armbanden (wit, tegen de klok in)
    ketting.forEach((p, i) => { const [x, y] = P[p], q = x + 4 + i * 5, w = y - 4; s += Array.from({ length: 9 }, (_, k) => { const a = -0.35 * Math.PI + k / 8 * 1.7 * Math.PI; return rond(q + Math.sin(a) * 12, w + Math.cos(a) * 12, 3.4, ROOD, '#7c1a10', 1); }).join(''); });
    band.forEach((p, i) => { const [x, y] = P[p]; s += rond(x - 8 - i * 4, y + 10, 8.5, 'none', INKT, 8) + rond(x - 8 - i * 4, y + 10, 8.5, 'none', WIT, 4.5); });
    if (!smal) { s += rond(24, h - 52, 7, ROOD, '#7c1a10', 1) + tekst(40, h - 47, 'halskettingen, met de klok mee', { maat: 14 }) + rond(24, h - 24, 6, 'none', INKT, 6) + rond(24, h - 24, 6, 'none', WIT, 3) + tekst(40, h - 19, 'armbanden, ertegenin', { maat: 14 }); }
    return { h, s };
  });
  const naam = i => EILAND[i][0];
  function zeg(t) { $('kula-tekst').textContent = t; $('houd').setAttribute('aria-pressed', houd); }
  $('vaar').addEventListener('click', () => {
    rondes++;
    // elk stuk schuift één eiland op; wat jij vasthoudt blijft liggen
    const hadK = ketting.includes(JIJ), hadB = band.includes(JIJ);
    const over = houd && (hadK || hadB) && stuk >= 1, naar = (p, r) => { const q = (p + r + N) % N; return over && q === JIJ ? (q + r + N) % N : q; }; // wie blijft houden, wordt overgeslagen
    ketting = ketting.map(p => houd && p === JIJ ? p : naar(p, 1)); band = band.map(p => houd && p === JIJ ? p : naar(p, -1));
    const heb = ketting.includes(JIJ) || band.includes(JIJ);
    tKula();
    if (houd && (hadK || hadB)) { stuk++; zeg(stuk < 2 ? 'Je hebt het stuk gehouden. Het ligt mooi bij je thuis, en je partner op het volgende eiland krijgt niets. Daar wordt over je gepraat.' : stuk < 4 ? 'Je houdt nog steeds vast. Anderen gaan je nu overslaan: waarom zouden ze jou iets moois geven als het bij jou stopt?' : 'Je bezit nu een kostbaar stuk en hebt geen partners meer. In de kula is bezit waarde die stilstaat.'); return; }
    if (!houd) stuk = 0;
    const kwam = ketting.includes(JIJ) ? `Een ketting uit ${naam(N - 1)}` : band.includes(JIJ) ? `Een armband uit ${naam(1)}` : '';
    zeg(kwam ? kwam + ' ligt bij jou. Hij heeft een naam, en iedereen die hem ooit bezat hoort bij zijn verhaal. Nu jij ook.' : hadK ? `Je gaf de ketting aan je partner op ${naam(1)}. Er komt iets terug, maar wanneer en hoe mooi, beslist de ander.` : hadB ? `Je gaf de armband aan je partner op ${naam(N - 1)}. Afdingen is ongepast; een schrale tegengift onthoudt men wel.` : `Reis ${rondes}. De stukken zijn onderweg. Je kunt alleen wachten en je partners te vriend houden.`);
  });
  $('houd').addEventListener('click', () => { houd = !houd; if (!houd) stuk = 0; zeg(houd ? 'Je hebt besloten voortaan alles te houden wat bij je aankomt. Vaar verder en kijk wat er gebeurt.' : 'Je geeft weer door. Vaar verder.'); });

  // --- het bod
  const VOLK = [['Lamalera', 'Indonesië', 57, 'Walvisjagers. Een walvis vang je met een hele bemanning en wordt daarna volgens vaste regels verdeeld. Het spel leek mogelijk op die verdeling.'], ['Aché', 'Paraguay', 48, 'Jagers die hun vangst delen met het hele kamp. Geen enkel bod werd geweigerd.'], ['Shona', 'Zimbabwe', 44, 'Boeren. De helft was het gewoonste bod.'], ['Orma', 'Kenia', 44, 'Veehouders. In een verwant spel herkenden zij meteen hun harambee, een inzameling voor een school of een put.'], ['Au', 'Papoea-Nieuw-Guinea', 43, 'Hier werden ook biedingen boven de helft geweigerd. Een te groot cadeau aannemen maakt je iets schuldig.'], ['Achuar', 'Ecuador', 43, 'Tuinbouwers en jagers in het Amazonegebied. 2 van de 15 biedingen geweigerd.'], ['Sangu', 'Tanzania', 41, 'Boeren en veehouders. 6 van de 40 geweigerd.'], ['Gnau', 'Papoea-Nieuw-Guinea', 38, '10 van de 25 biedingen geweigerd, ook hoge. Net als bij de Au schept een gift een plicht.'], ['Tsimane', 'Bolivia', 37, 'Geen enkel bod werd geweigerd, ook lage niet.'], ['Kazachen', 'Mongolië', 36, 'Een kleine groep van tien spelers. Niemand weigerde.'], ['Torguud', 'Mongolië', 35, 'Een kleine groep van tien spelers. Eén bod werd geweigerd.'], ['Mapuche', 'Chili', 34, 'Kleine boeren. 2 van de 31 geweigerd.'], ['Hadza', 'Tanzania', 33, 'Jagers en verzamelaars. Ze delen veel, vaak onder druk van het kamp. 13 van de 55 geweigerd.'], ['Machiguenga', 'Peru', 26, 'Families die vrij los van elkaar leven. Een laag bod gold niet als belediging: 1 weigering op 21.'], ['Quichua', 'Ecuador', 25, 'Vijftien spelers, geen weigeringen.']];
  let gekozen = 0, klaar = false;
  const s = T.schuif('bod', v => '€\u00a0' + v + ' voor de ander', () => { if (klaar) { tBod(); bodTekst(); } });
  const tBod = zet('bodplaat', b => {
    const smal = b < 560, x0 = smal ? 108 : 210, x1 = b - 26, X = p => x0 + p / 70 * (x1 - x0), r = 30, y0 = 46; let u = '';
    [0, 25, 50].forEach(p => { u += lijn(X(p), y0 - 14, X(p), y0 + VOLK.length * r, BLEEK, 2) + tekst(X(p), y0 - 22, p === 50 ? 'de helft' : '€ ' + p, { anker: 'middle', maat: 14 }); });
    const h = y0 + VOLK.length * r + 30, jx = X(Math.min(70, s.v)); u += lijn(jx, y0 - 8, jx, h - 28, INKT, 6) + lijn(jx, y0 - 8, jx, h - 28, GEEL, 3);
    VOLK.forEach(([n, land, p], i) => { const y = y0 + i * r + 8, aan = i === gekozen; u += `<g ${T.raak('g', i, `${n}, ${land}: gemiddeld ${p} van de 100`)}>` + vak(4, y - 14, b - 8, 28, aan ? '#fff3c2' : 'transparent', 8, 'none', 0) + (aan ? lijn(jx, y - 14, jx, y + 14, INKT, 6) + lijn(jx, y - 14, jx, y + 14, GEEL, 3) : '') + tekst(14, y + 5, smal ? n : `${n} <tspan style="font-weight:400">${land.replace('Papoea-Nieuw-Guinea', 'Papoea-N-Guinea')}</tspan>`, { vet: 1, maat: smal ? 13.5 : 14.5 }) + lijn(x0, y, X(p), y, GIFT, 3) + rond(X(p), y, 8.5, GIFT, INKT, 1.8) + vak(X(p) + 11, y - 9, 22, 18, aan ? '#fff3c2' : T.VLAK, 4) + tekst(X(p) + 14, y + 5, p, { vet: 1, maat: 14 }) + '</g>'; });
    u += tekst(Math.max(26, Math.min(b - 26, jx)), h - 9, s.v > 70 ? 'jij, hoger' : 'jij', { anker: 'middle', vet: 1 });
    return { h, s: u };
  });
  function bodTekst() { const [n, land, p, t] = VOLK[gekozen]; const dicht = VOLK.reduce((a, v) => Math.abs(v[2] - s.v) < Math.abs(a[2] - s.v) ? v : a); $('bod-tekst').textContent = `Jouw bod ligt het dichtst bij het gemiddelde van de ${dicht[0]}. Over de ${n} (${land}, gemiddeld ${p}): ${t}`; }
  $('bied').addEventListener('click', () => { klaar = true; $('bod-na').hidden = false; tBod(); bodTekst(); $('bied').hidden = true; });
  T.klik('bodplaat', 'g', k => { gekozen = +k; tBod(); bodTekst(); });
})();
