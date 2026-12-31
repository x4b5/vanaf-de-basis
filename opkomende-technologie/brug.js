/* De zeven bruggen bovenaan en de nieuwskoppen onderaan. Hoe ver een brug is (af: aantal stukken) is een eigen inschatting, stand december 2026. */
(function () {
  'use strict';
  const { K, $, f1, tekst, lijn, vak, rond, zet, raak, klik, zeg } = Teken;
  const STUK = ['Lukt in het laboratorium', 'Lukt een paar keer in het echt', 'Proef met meer mensen of op ware grootte', 'Op een paar plekken gewoon in gebruik', 'Gewoon, ook bij jou'];
  const KORT = ['Lab', 'Paar keer', 'Grote proef', 'Hier en daar', 'Bij jou'];
  const B = [
    { id: 'nier', naam: 'Nier van een varken', af: 2, gat: 'afweer', vraag: 'Wat maakt het zo moeilijk om een varkensnier jaren te laten werken in een mens?', goed: 'Het lichaam blijft de nier aanvallen', fout: ['Een varkensnier is te klein', 'Er zijn te weinig varkens'], uit: 'De afweer ziet de nier als vreemd. Medicijnen remmen dat, maar te veel remming maakt een gewone infectie gevaarlijk. De maat is geen groot probleem, en varkens zijn te fokken.' },
    { id: 'brein', naam: 'Implantaat in de hersenen', af: 2, gat: 'signaal', vraag: 'Wat is het lastigste aan een implantaat waarmee verlamde mensen een computer besturen?', goed: 'Het signaal jarenlang sterk houden', fout: ['Computers zijn te traag om hersensignalen te verwerken', 'Hersenen geven te weinig stroom om te meten'], uit: 'De dunne meetdraadjes in de hersenen kunnen verschuiven, er kan littekenweefsel ontstaan, of de ziekte tast de hersencellen aan. Meten en rekenen lukt al goed genoeg om een muis te besturen.' },
    { id: 'zonnepaneel', naam: 'Dubbele zonnecel', af: 3, gat: 'slijtage', vraag: 'Een dubbele zonnecel haalt in het lab veel meer stroom uit licht. Waarom ligt hij nog niet op elk dak?', goed: 'Hij slijt buiten nog te snel', fout: ['Hij werkt alleen in de volle zomerzon', 'Het materiaal is te zeldzaam'], uit: 'De extra laag kan slecht tegen vocht en hitte. Een dakpaneel moet twintig tot dertig jaar meegaan. De grondstoffen zijn niet zeldzaam, en de cel werkt ook in ander licht.' },
    { id: 'taxi', naam: 'Taxi zonder bestuurder', af: 4, gat: 'veiligheid', vraag: 'In Amerikaanse steden rijden al duizenden taxi’s zonder bestuurder. Waarom rijden ze nog niet overal?', goed: 'Zeldzame situaties, en bewijzen dat het veilig is', fout: ['Ze kunnen nog niet zelf sturen en remmen', 'Niemand durft erin te stappen'], uit: 'Gewoon verkeer gaat goed, en er zijn 925.000 ritten per week. Het gaat mis in situaties die zelden voorkomen: auto’s reden langs een stilstaande schoolbus en een ondergelopen weg in. Ernstige ongelukken zijn bovendien zo zeldzaam dat je pas na heel veel kilometers weet of de auto veiliger is dan een mens.' },
    { id: 'robot', naam: 'Robot in mensvorm', af: 2, gat: 'te vaak een fout', vraag: 'Robots dansen en vouwen was in filmpjes. Waarom staan ze nog bijna nergens in huis?', goed: 'Kleine fouten stapelen zich op', fout: ['Ze kunnen niet op twee benen lopen', 'Ze zijn verboden in woningen'], uit: 'Eén handeling lukt meestal. Maar een klus bestaat uit tientallen handelingen, en één fout kan de hele klus bederven. Lopen kunnen ze inmiddels wel.' },
    { id: 'aardwarmte', naam: 'Stroom uit diepe hete rots', af: 3, gat: 'boorkosten', vraag: 'Diep in de aarde is het overal heet. Waarom maken we daar niet overal stroom van?', goed: 'Zo diep boren is duur', fout: ['De warmte raakt snel op', 'Er bestaan geen turbines die op warmte draaien'], uit: 'Het meeste geld gaat in de putten zitten. Hoe meer je er boort, hoe goedkoper het wordt. Turbines op warmte bestaan al lang, en de aarde heeft meer warmte dan we ooit kunnen gebruiken. Een put zelf kan wel afkoelen.' },
    { id: 'co2', naam: 'CO₂ uit de lucht halen', af: 2, gat: 'energie en geld', vraag: 'Machines kunnen CO₂ uit de lucht halen. Waarom lost dat de opwarming nu niet op?', goed: 'Er zit zo weinig in de lucht dat het veel energie en geld kost', fout: ['Je kunt CO₂ nergens opslaan', 'De machines stoten altijd meer uit dan ze weghalen'], uit: 'Van elke 2.400 deeltjes lucht is er ongeveer één CO₂. Opslaan kan diep onder de grond. De grootste fabriek die nu draait, op IJsland, haalt meer CO₂ weg dan ze uitstoot, maar het gaat om heel weinig.' }
  ];
  let nu = 0; const antw = {};
  const teken = zet('p-brug', b => {
    const smal = b < 560, kop = smal ? 34 : 38, rh = smal ? 74 : 70, x0 = 14, w = (b - 28) / 5; let s = '';
    KORT.forEach((k, i) => { s += tekst(x0 + (i + .5) * w, 23, smal ? String(i + 1) : `${i + 1} ${k}`, { anker: 'middle', maat: smal ? 15 : 14.5, vet: 1 }); });
    B.forEach((t, r) => {
      const y = kop + r * rh, d = y + 36; let g = `<rect class="vlak" x="3" y="${y}" width="${b - 6}" height="${rh - 4}" rx="8"/>`;
      g += tekst(x0, y + 21, `${r + 1}. ${t.naam}`, { vet: 1, maat: 15 }) + vak(x0, d + 20, b - 28, 7, K.water, 3.5);
      for (let i = 0; i <= 5; i++) if (i <= t.af + 1) g += lijn(x0 + i * w + (i === 0 ? 3 : i === 5 ? -3 : 0), d + 9, x0 + i * w + (i === 0 ? 3 : i === 5 ? -3 : 0), d + 22, K.inkt, 4);
      for (let i = 0; i < 5; i++) {
        const x = x0 + i * w;
        if (i < t.af) g += vak(x, d, w, 10, K.groen, 0, K.inkt, 2);
        else if (i === t.af) { g += vak(x, d, w, 10, K.oranje, 0, K.inkt, 2); for (let q = 8; q < w - 6; q += 11) g += lijn(x + q, d + 9, x + q + 5, d + 1, K.inkt, 1.4); }
        else g += vak(x, d, w, 10, '#fff', 0, K.grijs, 2, 'stroke-dasharray="5 5"');
      }
      if (antw[t.id] !== undefined) { const m = 14.5, br = Helder.wijd(t.gat, 600) * m + 18, x = Math.min(b - 10 - br, smal ? b - 10 - br : x0 + t.af * w); g += vak(x, y + 6, br, 22, '#fff', 11, K.rood, 2) + tekst(x + 9, y + 22, t.gat, { maat: m, vet: 1, kleur: '#a81f14' }); }
      s += `<g class="brug${r === nu ? ' nu' : ''}" ${raak('brug', r, `Brug ${r + 1}, ${t.naam}: ${t.af} van de 5 stukken af`)}>${g}</g>`;
    });
    return { h: kop + 7 * rh, s };
  });
  $('brug-stukken').innerHTML = STUK.map(s => `<li>${s}</li>`).join('');
  // vaste, maar per vraag verschillende volgorde
  const volgorde = (t, r) => { const a = [t.goed, ...t.fout]; return [[1, 0, 2], [0, 2, 1], [2, 1, 0]][r % 3].map(i => a[i]); };
  function toon(focus) {
    const t = B[nu], a = antw[t.id], al = a !== undefined, k = $('brug-vraag');
    k.innerHTML = `<p class="nummer">Brug ${nu + 1} van 7: ${t.naam}</p><h2 tabindex="-1">${t.vraag}</h2><div class="antwoorden">${volgorde(t, nu).map(o => `<button type="button" data-a="${o === t.goed ? 1 : 0}"${al ? ' disabled' : ''} class="${al && o === t.goed ? 'goed' : al && a === o ? 'mis' : ''}">${o}</button>`).join('')}</div>` +
      (al ? `<p>${a === true ? '<b>Goed gezien.</b>' : `<b>Het antwoord is: ${t.goed.charAt(0).toLowerCase() + t.goed.slice(1)}.</b>`} ${t.uit}</p><div class="knoppen">${nu < 6 || Object.keys(antw).length < 7 ? '<button type="button" class="groot" data-verder>Volgende brug</button>' : ''}<a class="lees" href="#${t.id}">Lees hoe het werkt</a></div>` : '');
    if (focus) k.querySelector(focus)?.focus({ preventScroll: true });
    const n = Object.keys(antw).length, g = Object.values(antw).filter(x => x === true).length;
    zeg('brug-stand', n ? `${n} van de 7 bruggen bekeken, ${g} keer goed geraden.` : '');
    teken();
  }
  $('brug-vraag').addEventListener('click', e => {
    const o = e.target.closest('[data-a]'); if (o) { antw[B[nu].id] = o.dataset.a === '1' ? true : o.textContent; toon('[data-verder], .lees'); return; }
    if (e.target.closest('[data-verder]')) { for (let i = 1; i < 8; i++) { const j = (nu + i) % 7; if (antw[B[j].id] === undefined) { nu = j; break; } } toon('h2'); }
  });
  klik('p-brug', 'brug', i => { nu = +i; toon(); }); toon();

  const V = ['Hoelang werkt het al?', 'Hoeveel is dat in totaal?', 'Hoe vaak ging het mis?', 'Wie heeft het gemeten?', 'Voor wie en waar geldt het?'];
  const KOP = [
    ['Zonnecel haalt record van 35,5 procent', 0, 'Het record zegt hoe goed de cel is op de dag van de meting. Een paneel moet twintig jaar of langer op een dak liggen.', { 3: 'Dit is altijd goed om te vragen. Hier deed een onafhankelijk Europees testlab de meting, dus dat zit goed. De grote onbekende is hoelang de cel dit volhoudt. Een paneel moet twintig jaar of langer op een dak liggen.' }],
    ['Fabriek haalt bijna zes keer zoveel CO₂ uit de lucht als een jaar eerder', 1, 'Een klein getal keer zes blijft klein. De fabriek op IJsland haalde 675 ton weg in een half jaar, terwijl hij is ontworpen voor 36.000 ton per jaar.', { 3: 'Dit is goed om te vragen, want het bedrijf meldde het zelf. Maar ook als het precies klopt, weet je zonder totaal nog niet of het veel is. Het ging om 675 ton in een half jaar, terwijl de fabriek is ontworpen voor 36.000 ton per jaar.' }],
    ['Robot werkt 1.250 uur mee in autofabriek', 2, 'Het gaat om een robot van het bedrijf Figure in een fabriek van BMW. Je wilt weten hoe vaak een mens moest ingrijpen. Dat maken bedrijven zelden bekend. Zonder dat getal weet je niet of de robot werk bespaart.', { 0: 'Het aantal uren staat al in de kop: 1.250. Dat was verspreid over elf maanden. Wat ontbreekt, is hoe vaak een mens moest ingrijpen. Zonder dat getal weet je niet of de robot werk bespaart.', 3: 'Dit is goed om te vragen, want het getal komt van de maker. Maar ook een eerlijk geteld aantal uren zegt niets over de fouten onderweg. Je wilt weten hoe vaak een mens moest ingrijpen.' }],
    ['Taxi’s zonder bestuurder: 84 procent minder ongelukken met gewonden', 3, 'Het taxibedrijf Waymo berekende dit zelf, met eigen kilometers. Dat maakt het niet onwaar. Een onderzoeksinstituut van verzekeraars vond ook een grote daling, maar had daarvoor cijfers van Waymo nodig.', { 4: 'Dit is ook een sterke vraag. Het cijfer geldt voor elf van de vijftien Amerikaanse steden waar Waymo rijdt, dus niet voor sneeuw of voor Nederland. Vraag daarnaast wie het heeft gemeten. Dat was Waymo zelf.', 2: 'Dit is ook een goede vraag, want de kop geeft een verhouding en geen aantal. Maar vraag eerst wie dit heeft berekend. Dat was Waymo zelf, met eigen kilometers.' }],
    ['Hersenimplantaat waarmee je een apparaat bestuurt, mag voor het eerst worden verkocht', 4, 'De goedkeuring geldt in China, voor mensen met een gedeeltelijke dwarslaesie die hun bovenarm nog wat kunnen bewegen. Het bestuurt een handschoen. In Europa en de Verenigde Staten zit zo’n implantaat nog in de onderzoeksfase.', { 0: 'Dit is belangrijk voor de patiënt. Maar eerst wil je weten over welk land en welke patiënten het gaat: China, en mensen met een gedeeltelijke dwarslaesie die hun bovenarm nog wat kunnen bewegen.' }]
  ];
  let k = 0, goedN = 0;
  function kop() {
    zeg('kop-tekst', KOP[k][0]); $('kop-keus').innerHTML = V.map((v, i) => `<button type="button" data-v="${i}">${v}</button>`).join(''); zeg('kop-uit', `Kop ${k + 1} van ${KOP.length}.`); $('kop-verder').hidden = true;
  }
  $('kop-keus').addEventListener('click', e => {
    const o = e.target.closest('[data-v]'); if (!o) return; const v = +o.dataset.v, [, g, uit, ook] = KOP[k]; if (v === g) goedN++;
    $('kop-keus').querySelectorAll('button').forEach((x, i) => { x.disabled = true; if (i === g) x.className = 'goed'; else if (i === v) x.className = 'mis'; });
    zeg('kop-uit', v === g ? `<b>Dat is de vraag die hier het meest oplevert.</b> ${uit}` : ook[v] ? `<b>Je koos ‘${V[v]}’</b> ${ook[v]} <b>Het meest levert hier op: ‘${V[g]}’</b>` : `<b>De vraag die hier het meest oplevert, is ‘${V[g]}’</b> ${uit}`);
    const kn = $('kop-verder'); kn.textContent = k < KOP.length - 1 ? 'Volgende kop' : 'Begin opnieuw'; kn.hidden = false; kn.focus({ preventScroll: true });
    if (k === KOP.length - 1) $('kop-uit').innerHTML += ` <b>Je koos ${goedN} van de ${KOP.length} keer de vraag die het meest oplevert.</b>`;
  });
  $('kop-verder').addEventListener('click', () => { k = (k + 1) % KOP.length; if (!k) goedN = 0; kop(); $('kop-keus').querySelector('button').focus({ preventScroll: true }); });
  kop();
})();
