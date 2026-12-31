/* Tellen, het rooster van Ventris en de schriften die dicht blijven. */
(function () {
  'use strict';
  const { KLEI, KLEIDONKER, BLAUW, GROEN, ROOD, GEKOZEN, INKT, GRIJS, $, nl, tekst, lijn, rond, vak, teken, zet, schuif, rij } = T;
  // --- hoeveel tekens heeft een schrift?
  const LOG = [[26, 'ons alfabet', 0], [36, 'Oudperzisch', 1], [87, 'Lineair B', 0], [90, 'Lineair A', 1], [419, 'Indusschrift', 0]];
  const A = schuif('aantal', v => nl(waarde(v)) + ' tekens', () => bijA()); function waarde(v) { const w = 10 ** (1 + v / 100 * 2.7); return w < 100 ? Math.round(w) : Math.round(w / 10) * 10; }
  const tA = zet('telplaat', b => {
    const h = 196, l = 16, r = b - 16, X = n => l + (r - l) * (Math.log10(n) - 1) / 2.7, y = 96, sm = b < 560; let s = '';
    [[10, 42, '#bcd0ff', sm ? 'letters' : 'één teken per klank'], [42, 200, KLEI, sm ? 'lettergrepen' : 'één per lettergreep'], [200, 5012, '#bfe3c6', sm ? 'woorden' : 'ook tekens voor hele woorden']].forEach(([a, z, k, n]) => { s += vak(X(a), y - 26, X(z) - X(a) - 3, 52, k, 6) + tekst((X(a) + X(z)) / 2, y + 6, n, { anker: 'middle', vet: 1, maat: sm ? 13 : 15 }); });
    LOG.forEach(([n, t, o], i) => { const boven = !(i % 2), diep = sm && (i === 2 || i === 3) ? 17 : 0, yy = boven ? 34 - diep : 160 + diep; s += lijn(X(n), boven ? 42 - diep : y + 28, X(n), boven ? y - 28 : 145 + diep, INKT, 1.5) + tekst(X(n), yy, t, { anker: 'middle', maat: sm ? 12.5 : 14 }); });
    s += lijn(X(waarde(A.v)), y - 34, X(waarde(A.v)), y + 34, INKT, 7) + lijn(X(waarde(A.v)), y - 32, X(waarde(A.v)), y + 32, GEKOZEN, 4); return { h, s };
  });
  function bijA() { tA(); const w = waarde(A.v); $('tel-tekst').textContent = w < 43 ? 'Waarschijnlijk staat elk teken voor één klank. Meer dan een paar tientallen klanken gebruikt een taal zelden.' : w < 200 ? 'Te veel voor losse klanken, te weinig voor woorden. Waarschijnlijk staat elk teken voor een lettergreep, zoals ‘ko’ of ‘no’.' : w < 1000 ? 'Dit moeten deels woordtekens zijn, vaak gemengd met klanktekens. Egyptische hiërogliefen werken zo.' : 'Zoveel tekens heb je alleen nodig als ze voor woorden of woorddelen staan. Voor een Chinese krant heb je er zo’n drieduizend nodig.'; } bijA();

  // --- het rooster: rij = zelfde medeklinker, kolom = zelfde klinker
  const WOORD = [['a', 'mi', 'ni', 'so'], ['ko', 'no', 'so'], ['tu', 'ri', 'so']], NAAM = ['Amnisos', 'Knossos', 'Tylissos'], GELUID = ['a-mi-ni-so', 'ko-no-so', 'tu-ri-so'];
  let r = 0, ken = { a: 1 };
  const T2 = [
    'Kreta had een haven, Amnisos, die ook bij de Griekse dichter Homerus voorkomt. Het eerste teken staat vaak vooraan in woorden en is dus waarschijnlijk een losse klinker, a. Probeer het eerste woord.',
    'Drie tekens gewonnen: mi, ni en so. Er staat dus a-mi-ni-so, want de s aan het eind werd niet geschreven. Kijk nu naar het rooster. Het middelste teken van het tweede woord staat in de rij van ni en in de kolom van so. Dan moet het no zijn. Je hebt dus …-no-so, en het eerste teken deelt de klinker o. Welke stad is dat?',
    'Ko-no-so: Knossos, de stad van het paleis zelf. Nu het derde woord. Het tweede teken deelt zijn klinker met mi en ni, het laatste is so. Dus …-?i-so.',
    'Tu-ri-so, Tylissos. (Het schrift maakt geen verschil tussen l en r.) Drie plaatsnamen, en het rooster geeft steeds meer klanken cadeau.'];
  function toonR() {
    $('rooster-woorden').innerHTML = WOORD.map((w, i) => `<span class="woord${i < r ? ' koning' : i === r ? ' nu' : ''}">${w.map(k => `<span class="tegel${ken[k] ? ' bekend' : ''}">${teken('lineair', k, 40)}<span>${ken[k] ? k : k === 'no' && r === 1 ? '?' : '·'}</span></span>`).join('')}<em>${i < r ? NAAM[i] : '&nbsp;'}</em></span>`).join('');
    const kol = ['a', 'i', 'o', 'u'], med = ['–', 'm', 'n', 's', 'k', 't', 'r'], plek = { a: [0, 0], mi: [1, 1], ni: [2, 1], no: [2, 2], so: [3, 2], ko: [4, 2], tu: [5, 3], ri: [6, 1] };
    const kk = { a: ken.a, i: ken.mi, o: ken.so, u: ken.tu }, mk = { '–': 1, m: ken.mi, n: ken.ni, s: ken.so, k: ken.ko, t: ken.tu, r: ken.ri };
    $('rooster').innerHTML = '<thead><tr><td></td>' + kol.map(k => `<th scope="col">${kk[k] ? k : '?'}</th>`).join('') + '</tr></thead><tbody>' + med.map((m, i) => `<tr><th scope="row">${mk[m] ? m : '?'}</th>` + kol.map((_, j) => { const k = Object.keys(plek).find(k => plek[k][0] === i && plek[k][1] === j); return `<td class="${k ? 'vol' + (ken[k] ? ' bekend' : '') : ''}">${k ? teken('lineair', k, 34) : ''}</td>`; }).join('') + '</tr>').join('') + '</tbody>';
    $('rooster-tekst').textContent = T2[r]; $('rooster-knop').innerHTML = r < 3 ? NAAM.filter((_, i) => i >= r).concat(r ? ['Phaistos'] : []).sort().map(n => `<button type="button" data-n="${n}">${n}</button>`).join('') : '<button type="button" data-n="weer">Begin opnieuw</button>';
  }
  $('rooster-knop').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const n = b.dataset.n; if (n === 'weer') { r = 0; ken = { a: 1 }; toonR(); return; }
    if (n === NAAM[r]) { WOORD[r].forEach(k => { ken[k] = 1; }); r++; toonR(); } else $('rooster-tekst').textContent = `${n} past niet. ` + (r === 0 ? 'Het woord begint met a en heeft vier tekens.' : r === 1 ? 'De laatste twee tekens zijn no en so.' : 'Het laatste teken is so. De naam moet dus eindigen op -so met een weggelaten s, en vlak daarvoor klinkt een i.');
  }); toonR();

  // --- wat nog dicht zit
  const DICHT = {
    a: ['Lineair A', 'Kreta, ongeveer 1800 tot 1450 v.Chr.', [['Genoeg tekst', 0, 'ongeveer 1.400 teksten, de meeste heel kort'], ['Klanken bekend', 1, 'grotendeels, geleend van Lineair B'], ['Taal bekend', 0, 'nee, en ze lijkt op geen enkele andere'], ['Tweetalige tekst', 0, 'nog nooit gevonden']], 'Je kunt het hardop voorlezen, maar je begrijpt er bijna niets van. Een uitzondering is ‘ku-ro’. Dat staat onder rijtjes getallen en betekent dus waarschijnlijk ‘totaal’.'],
    i: ['Indusschrift', 'Pakistan en India, ongeveer 2600 tot 1900 v.Chr.', [['Genoeg tekst', 0, 'duizenden zegels, gemiddeld vijf tekens lang'], ['Klanken bekend', 0, 'nee'], ['Taal bekend', 0, 'nee, vaak denkt men aan een Dravidische taal'], ['Tweetalige tekst', 0, 'nee']], 'Drie onderzoekers stelden in 2004 dat het helemaal geen schrift is, maar een verzameling symbolen, zoals familiewapens en logo’s. Anderen vinden in de volgorde juist de regelmaat van taal. De deelstaat Tamil Nadu loofde in 2025 een miljoen dollar uit voor een oplossing.'],
    r: ['Rongorongo', 'Paaseiland in de Stille Oceaan, in elk geval vóór 1864', [['Genoeg tekst', 0, '26 voorwerpen, ongeveer de helft gaaf en zeker echt'], ['Klanken bekend', 0, 'nee'], ['Taal bekend', 1, 'vermoedelijk een oude vorm van het Rapanui, de taal van het eiland'], ['Tweetalige tekst', 0, 'nee']], 'Het hout van één tablet is in 2024 gedateerd op de vijftiende eeuw, van vóór het eerste Europese bezoek. Dan zouden de eilandbewoners het schrift zelf hebben uitgevonden, en niet van Europeanen hebben afgekeken. Maar het hout kan ouder zijn dan de inscriptie, en misschien was het een geheugensteun in plaats van volledig schrift.'],
    e: ['Lineair Elamitisch', 'Iran, ongeveer 2300 tot 1850 v.Chr.', [['Genoeg tekst', 0, 'ruim vijftig teksten'], ['Klanken bekend', 1, 'volgens een voorstel uit 2022 bijna allemaal'], ['Taal bekend', 1, 'Elamitisch, maar dat begrijpen we zelf maar half'], ['Tweetalige tekst', 1, 'min of meer: dezelfde koningsnamen op andere vazen']], 'De ploeg van François Desset gebruikte het recept van Grotefend: namen van koningen in vaste formules. Een deel van de vakgenoten is overtuigd, anderen vinden dat te veel tekens nog een woord kunnen zijn in plaats van een klank.'],
    t: ['Etruskisch', 'Italië, ongeveer 700 v.Chr. tot het begin van de jaartelling', [['Genoeg tekst', 1, 'meer dan tienduizend, vaak grafschriften'], ['Klanken bekend', 1, 'ja, het is een vorm van het Griekse alfabet'], ['Taal bekend', 0, 'nauwelijks verwant aan iets anders'], ['Tweetalige tekst', 1, 'een paar, met Latijn of Fenicisch']], 'Een schrift kunnen lezen en een taal begrijpen zijn twee dingen. Namen, familie en getallen lukken. Een lang verhaal zou niemand kunnen vertalen.']
  };
  const toonD = k => { const [n, w, l, t] = DICHT[k]; $('dicht').innerHTML = `<b>${n}</b><p class="bij">${w}</p><ul class="heeft">${l.map(([a, ja, u]) => `<li class="${ja ? 'ja' : 'nee'}"><b>${ja ? '✓' : '✗'} ${a}</b> ${u}</li>`).join('')}</ul><p>${t}</p>`; };
  rij('dicht-kies', Object.keys(DICHT).map(k => [k, DICHT[k][0]]), toonD, 'a'); toonD('a');
})();
