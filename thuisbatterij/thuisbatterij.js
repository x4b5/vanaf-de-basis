/* Eén etmaal in huis: de klok loopt van 6 uur 's ochtends tot 6 uur de volgende ochtend. Bij elk moment hoort een stuk uitleg.
   Een nieuw moment toevoegen: een <article class="moment" data-t="uren na 6 uur"> in index.html, en een zin in NU. Het rekenwerk staat in model.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const B = window.Batterij, BEGIN = 6;
  const getal = (x, n = 0) => x.toLocaleString('nl-NL', { minimumFractionDigits: n, maximumFractionDigits: n });
  const kwh = x => getal(x, 1) + '\u00a0kWh';
  const cent = x => x < 1 ? getal(x * 100) + '\u00a0cent' : '€\u00a0' + getal(x, 2);

  const HUIS = { opwek: 3500, verbruik: 3000 }, KOOP = 0.3, VERKOOP = 0.03, WAS = 1;
  // maand, hoe zonnig, en de naam in een zin
  const DAGEN = { juni: [5, 1.7, 'een zonnige dag in juni'], grijs: [5, 0.35, 'een grijze dag in juni'], maart: [2, 1.4, 'een zonnige dag in maart'], december: [11, 1, 'een dag in december'] };
  let dag = 'juni', cijfer = 4, open = null, storing = false;

  const ONDERDELEN = [
    ['Zonnepanelen', 'Ze maken stroom zodra er licht op valt. Het getal erbij is wat ze dit uur leveren, in kWh.'],
    ['Omvormer', 'Panelen geven gelijkstroom, je stopcontacten werken op wisselstroom. De omvormer vertaalt.'],
    ['Meterkast', 'Hier komen de zon, de batterij en het stroomnet samen. De meter telt wat je koopt en wat je teruggeeft.'],
    ['Batterij', 'Hij bewaart wat je over hebt. Het getal is hoeveel kWh er nu in zit, en hoeveel erin past.'],
    ['Stroomnet', 'Het neemt op wat jij niet kwijt kunt en levert wat je tekortkomt. Het getal is wat er dit uur over de kabel gaat.'],
    ['Apparaten', 'De wasmachine, de lampen en alles wat verder aanstaat. Het getal is wat ze samen dit uur gebruiken.']
  ];

  /* ---- Eén dag doorrekenen ---- */
  function dagUren(naam, grootte, was) {
    const [maand, weer] = DAGEN[naam], zon = B.zonDag(HUIS.opwek, maand, weer), gebruik = B.gebruikDag(HUIS.verbruik, maand);
    if (was) { // één was van de avond naar de middag
      for (const u of [18, 19, 20, 21]) gebruik[u] -= WAS / 4;
      for (const u of [13, 14]) gebruik[u] += WAS / 2;
    }
    let uren, vol = 0;
    for (let i = 0; i < 4; i++) { uren = B.loopDag(zon, gebruik, grootte, vol); vol = uren[23].vol; } // een paar dezelfde dagen achter elkaar, zodat de batterij niet leeg begint
    return uren;
  }
  const som = (uren, k) => uren.reduce((t, u) => t + u[k], 0);
  const klok = t => (BEGIN + t) % 24;
  const uurzin = u => `${u} uur`;

  /* ---- Wat er op dit moment aan de hand is, voor de dag en de batterij die je koos ---- */
  const NU = {
    zonsopgang: c => `Je kijkt naar ${c.naam}. De zon komt op rond ${uurzin(Math.round(B.ZON_OP[c.maand]))}. ` + (!c.grootte ? 'Er hangt nog geen batterij.' : c.uren[5].vol < 0.1 ? 'De batterij is leeg.' : `In de batterij zit nog ${kwh(c.uren[5].vol)} van gisteren.`),
    binnenkant: c => !c.grootte ? 'Er hangt nu geen batterij. Zet hem bovenaan op 5 kWh en kijk wat er gebeurt.' : c.eersteErin === undefined ? 'Vandaag gebeurt er niets: het huis gebruikt alle zonnestroom meteen.' : `Vandaag gaat er vanaf ${uurzin(c.eersteErin)} stroom de batterij in. Voor dat uur gebruikt het huis alles zelf.`,
    vol: c => !c.grootte ? 'Zonder batterij gaat alles wat je over hebt meteen naar het net.' : c.eersteVol !== undefined ? `Vandaag is hij rond ${uurzin(c.eersteVol + 1)} al vol. De rest van de zon gaat eraan voorbij.` : `Vandaag raakt hij niet vol. Hij komt tot ${kwh(Math.max(...c.uren.map(u => u.vol)))} van de ${c.grootte}.`,
    overschot: c => c.weg < 0.1 ? 'Vandaag is er niets over. Kies bovenaan een zonnige dag om te zien waar dit over gaat.' : `Vandaag loopt er ${kwh(c.weg)} het stroomnet op, de straat in.`,
    verkoper: c => c.weg < 0.1 ? 'Op een dag als vandaag valt er weinig op te slaan. Dat zegt hij er niet bij.' : 'Hij wijst naar je dak en zegt dat je geld weggooit.',
    avond: c => !c.grootte ? 'Zonder batterij komt alles nu van het net.' : som(c.uren, 'eruit') < 0.1 ? 'Vandaag heeft de batterij niets te geven. Alles komt van het net.' : `Vandaag geeft de batterij in totaal ${kwh(som(c.uren, 'eruit'))}. ` + (c.leeg !== undefined ? `Rond ${uurzin((c.leeg + 1) % 24)} is hij leeg.` : 'Hij haalt de ochtend zonder leeg te raken.'),
    rekenhulp: () => 'De verkoper is weg en heeft een prijs achtergelaten.',
    storing: c => !c.grootte ? 'Je hebt geen batterij, dus dan zit je in het donker.' : c.uren[23].vol < 0.1 ? 'De batterij is nu leeg, dus je hebt er niets aan.' : `Er zit nog ${kwh(c.uren[23].vol)} in de batterij. Blijft het licht aan?`,
    handelen: c => !c.grootte ? 'Zonder batterij kun je alleen kopen op het uur dat je stroom nodig hebt.' : c.uren[3].vol < 0.1 ? 'De batterij is leeg en de zon laat nog uren op zich wachten.' : `Er zit nog ${kwh(c.uren[3].vol)} in de batterij. Genoeg voor de rest van de nacht?`,
    ochtend: c => `Dit was ${c.naam}. ` + (c.grootte ? `De batterij scheelde ${cent(Math.max(0, som(c.uren, 'eruit') * KOOP - som(c.uren, 'erin') * VERKOOP))}. ` : '') + `${getal((1 - som(c.uren, 'vanNet') / som(c.uren, 'gebruik')) * 100)}% van wat je gebruikte, kwam van je eigen dak.`
  };

  /* ---- De momenten ---- */
  const MOMENTEN = [...document.querySelectorAll('.moment')].map(el => ({ el, id: el.id, t: Number(el.dataset.t), kop: el.querySelector('h2').textContent }));
  const tijd = m => klok(m.t) + ' uur';
  $('momenten').innerHTML = MOMENTEN.map((m, i) => `<button type="button" data-i="${i}" style="--t:${m.t / 24}" aria-label="${m.el.querySelector('.tijd').textContent}: ${m.kop}">${tijd(m)}</button>`).join('');
  function zetOp(t) { $('uur').value = t; toon(); }
  function gaNaar(i, focus) {
    zetOp(MOMENTEN[i].t);
    if (!focus) return;
    $('toneel').scrollIntoView();
    MOMENTEN[i].el.querySelector('h2').focus({ preventScroll: true });
  }
  $('momenten').addEventListener('click', e => { const k = e.target.closest('button'); if (k) gaNaar(Number(k.dataset.i)); });
  $('vorige').addEventListener('click', () => gaNaar(open - 1, true));
  $('volgende').addEventListener('click', () => gaNaar(open === MOMENTEN.length - 1 ? 0 : open + 1, true));
  function volgAdres() {
    const i = MOMENTEN.findIndex(m => '#' + m.id === location.hash);
    if (i >= 0) { zetOp(MOMENTEN[i].t); MOMENTEN[i].el.scrollIntoView(); }
  }

  /* ---- De tekening, de grafiek en de tekst ---- */
  function tekenDag(uren, t) {
    const w = $('dag').clientWidth, h = $('dag').clientHeight, boven = 30, onder = h - 4, top = 2.6;
    const x = i => i / 24 * w, y = v => onder - v / top * (onder - boven), [maand] = DAGEN[dag];
    const rij = Array.from({ length: 25 }, (_, i) => uren[klok(i)]);
    const lijn = k => rij.map((q, i) => `${x(i).toFixed(1)} ${y(q[k]).toFixed(1)}`).join('L');
    $('dag').setAttribute('viewBox', `0 0 ${w} ${h}`);
    $('dag').innerHTML = `<rect class="nacht" x="${x(B.ZON_ONDER[maand] - BEGIN)}" y="0" width="${w}" height="${h}"/>` + (B.ZON_OP[maand] > BEGIN ? `<rect class="nacht" x="0" y="0" width="${x(B.ZON_OP[maand] - BEGIN)}" height="${h}"/>` : '') +
      `<path class="zon" d="M0 ${onder}L${lijn('zon')}L${w} ${onder}Z"/><path class="gebruik" d="M${lijn('gebruik')}"/><path class="as" d="M0 ${onder}H${w}"/>` +
      `<path class="nu" d="M${Math.min(w - 2, Math.max(2, x(t)))} 0V${onder}"/>` +
      `<rect x="10" y="8" width="20" height="13" class="zon"/><text x="37" y="20">zon</text><path class="gebruik" d="M78 14h22"/><text x="107" y="20">verbruik</text>`;
  }

  function toon() {
    const grootte = Number($('ton-grootte').value), t = Number($('uur').value), uur = klok(t), was = $('was').checked;
    const uren = dagUren(dag, grootte, was), [maand, weer, naam] = DAGEN[dag];
    const i = MOMENTEN.findLastIndex(m => m.t <= t), moment = MOMENTEN[i].id;
    if (moment !== 'storing') storing = false;
    const q = storing ? { zon: 0, gebruik: 0, erin: 0, eruit: 0, naarNet: 0, vanNet: 0, vol: uren[uur].vol } : uren[uur];

    $('o-ton').textContent = $('o-vier').textContent = grootte ? grootte + ' kWh' : 'er niet';
    $('ton-vier').value = grootte;
    $('o-uur').textContent = $('klok').textContent = uur + ':00';
    tekenDag(uren, t);
    window.tekenHuis($('huis'), { q, uur, grootte, op: B.ZON_OP[maand], onder: B.ZON_ONDER[maand], grijs: weer < 1.2, winter: maand > 10 || maand < 3, gekozen: $('verklaring').parentNode.open ? cijfer : 0, storing, bezoek: moment === 'verkoper' });

    const zinnen = [`De panelen maken dit uur ${kwh(q.zon)}, het huis gebruikt ${kwh(q.gebruik)}.`];
    if (q.erin >= 0.05) zinnen.push(`${kwh(q.erin)} gaat de batterij in.`);
    if (q.naarNet >= 0.05) zinnen.push(`${grootte && q.vol / grootte > 0.98 ? 'De batterij is vol. ' : ''}${kwh(q.naarNet)} gaat naar het stroomnet.`);
    if (q.eruit >= 0.05) zinnen.push(`De batterij geeft ${kwh(q.eruit)}.`);
    if (q.vanNet >= 0.05) zinnen.push(`${kwh(q.vanNet)} komt van het stroomnet.`);
    $('lees-uur').textContent = storing ? 'De stroom is uitgevallen. Er loopt nergens meer iets.' : zinnen.join(' ');

    // het etmaal loopt van 6 tot 6, dus zoeken we in die volgorde
    const volgorde = Array.from({ length: 24 }, (_, k) => klok(k)), eersteVol = grootte ? volgorde.find(u => uren[u].vol / grootte > 0.98) : undefined;
    const naVol = volgorde.slice(10); // vanaf 4 uur 's middags
    const c = { uren, naam, maand, grootte, eersteVol, eersteErin: volgorde.find(u => uren[u].erin >= 0.05), leeg: naVol.find(u => uren[u].vol < 0.05), weg: som(uren, 'naarNet') };
    MOMENTEN[i].el.querySelector('.nu').textContent = NU[moment](c);
    if (open !== i) opent(i, c);
    toonVier(grootte);
    const zonder = dagUren(dag, grootte, false);
    const duur = r => som(r, 'vanNet') * KOOP - som(r, 'naarNet') * VERKOOP, scheelt = duur(zonder) - duur(dagUren(dag, grootte, true));
    $('was-tekst').textContent = !was ? 'Eén was is ongeveer 1 kWh. Kijk wat er in de grafiek verandert.'
      : scheelt > 0.02 ? `Dat scheelt vandaag ${cent(scheelt)}, en je hebt er niets voor hoeven kopen.`
      : 'Vandaag scheelt het bijna niets. ' + (c.weg < 0.1 ? 'Er is geen zon over.' : 'De batterij had vanavond genoeg gehad.');
    $('storing-knop').setAttribute('aria-pressed', storing);
    $('storing-knop').textContent = storing ? 'Zet de stroom weer aan' : 'Laat de stroom uitvallen';
    $('storing-tekst').textContent = !storing ? 'Denk eerst zelf na, en klik dan.' : grootte ? 'Alles is uit, ook met stroom in de batterij. De meeste thuisbatterijen schakelen zichzelf uit als het net wegvalt. Zo zet hij geen spanning op een kabel waar een monteur aan werkt.' : 'Alles is uit. Zonder batterij is dat logisch.';
  }

  function opent(i, c) {
    open = i;
    MOMENTEN.forEach((m, k) => { m.el.hidden = k !== i; });
    [...$('momenten').children].forEach((k, n) => k.setAttribute('aria-pressed', n === i));
    $('vorige').hidden = i === 0;
    if (i) $('vorige').textContent = `← ${tijd(MOMENTEN[i - 1])}`;
    const v = MOMENTEN[i + 1];
    $('volgende').innerHTML = v ? `<b>${tijd(v)}</b> ${v.kop} →` : 'Begin de dag opnieuw';
    if (MOMENTEN[i].id === 'binnenkant' && c.grootte) { $('lading').value = Math.round(c.uren[8].vol / c.grootte * 20) * 5; $('lading').dispatchEvent(new Event('input')); }
    window.dispatchEvent(new Event('resize')); // tekeningen in een dicht moment hebben nog geen breedte
  }

  /* ---- Vier dagen naast elkaar ---- */
  function toonVier(grootte) {
    const rij = Object.keys(DAGEN).map(d => { const u = dagUren(d, grootte, false); return { d, direct: som(u, 'direct'), erin: som(u, 'erin'), weg: som(u, 'naarNet'), zon: som(u, 'zon') }; });
    const top = Math.max(...rij.map(r => r.zon));
    const kop = { juni: 'Zonnig in juni', grijs: 'Grijs in juni', maart: 'Zonnig in maart', december: 'December' };
    $('vier').innerHTML = rij.map(r => `<div><dt>${kop[r.d]}</dt><dd>` + ['direct', 'erin', 'weg'].map(k => `<i class="${k}" style="width:${r[k] / top * 100}%"></i>`).join('') + `</dd><dd class="cijfers">${kwh(r.erin)} bewaard, ${kwh(r.weg)} weg</dd></div>`).join('');
    const j = rij[0], w = rij[3];
    $('vier-tekst').textContent = !grootte ? 'Zonder batterij loopt alles weg wat je niet meteen gebruikt.'
      : `Op de zonnige dag in juni bewaar je ${kwh(j.erin)}, en ${j.weg < 0.1 ? 'loopt er niets meer weg' : `loopt er nog ${kwh(j.weg)} weg`}. In december bewaar je ${w.erin < 0.1 ? 'niets, hoe groot je hem ook maakt' : kwh(w.erin)}.`
      + (grootte > 5 && j.erin < grootte * 0.9 ? ' Meer gaat er in juni niet in, want \'s nachts gebruikt het huis te weinig om hem leeg te maken.' : '');
  }

  /* ---- De verkoper ---- */
  const ZINNEN = [
    ['‘Binnen vijf jaar terugverdiend!’', 'Mag ik de som zien?', 'Met welke stroomprijs, welke vergoeding en hoeveel volle dagen per jaar is er gerekend? En hoeveel van de winst komt uit handelen, dat onzeker is? Zo’n belofte klopt volgens toezichthouder ACM vaak niet.'],
    ['‘Voor maar € 3.300!’', 'Is dat met btw en installatie?', 'Verkopers adverteren vaak zonder btw. Die kun je soms terugvragen, maar alleen onder strenge voorwaarden.'],
    ['‘Er is subsidie, wij regelen het.’', 'Van wie dan?', 'Rijkssubsidie voor een thuisbatterij is er niet.'],
    ['‘Neem de grote, dan zit u goed.’', 'Hoeveel stroom gebruik ik ’s nachts?', 'Meer dan dat krijg je er niet leeg. Een te grote ton staat meestal halfvol, maar je hebt hem wel helemaal betaald. Bij 11 uur kon je het zelf proberen.'],
    ['‘De actie geldt alleen vandaag.’', 'Dan niet.', 'Laat je niet opjagen. Zeg nee tegen verkoop aan de deur of telefoon, en vraag thuis op je gemak een paar prijzen op.']
  ];
  const gevraagd = new Set();
  $('zinnen').innerHTML = ZINNEN.map((z, i) => `<button type="button" data-i="${i}" aria-pressed="false">${z[0]}</button>`).join('');
  function vraag(i) {
    if (i !== null) gevraagd.add(i);
    [...$('zinnen').children].forEach((k, n) => { k.setAttribute('aria-pressed', n === i); k.classList.toggle('gehad', gevraagd.has(n)); });
    $('antwoord-kop').textContent = i === null ? 'Wat zeg jij terug?' : 'Jij: ‘' + ZINNEN[i][1] + '’';
    $('antwoord-tekst').textContent = i === null ? 'Bedenk het eerst zelf. Klik daarna op de zin.' : ZINNEN[i][2];
    $('antwoord-stand').textContent = gevraagd.size === ZINNEN.length ? 'Je hebt alles gevraagd. Hij laat een offerte achter en gaat weg.' : `${gevraagd.size} van de ${ZINNEN.length} zinnen bekeken`;
  }
  $('zinnen').addEventListener('click', e => { const k = e.target.closest('button'); if (k) vraag(Number(k.dataset.i)); });

  /* ---- 's Avonds: verkopen of bewaren ---- */
  function toonKwh() {
    const n = Number($('kwh-in').value), weg = n * VERKOOP, houd = n * B.RENDEMENT * KOOP;
    $('o-kwh-in').textContent = n + ' kWh';
    $('k-weg').textContent = cent(weg); $('k-houd').textContent = cent(houd); $('k-meer').textContent = cent(houd - weg);
  }

  /* ---- De volgende ochtend: twaalf maanden ---- */
  function toonJaar() {
    const svg = $('maanden'), grootte = Number($('ton-jaar').value), w = svg.clientWidth, h = svg.clientHeight;
    const e = B.bespaarMaanden({ ...HUIS, grootte, koop: KOOP, verkoop: VERKOOP }), top = 42, stap = w / 12, hoog = e.reduce((a, b) => a + b);
    $('o-ton-jaar').textContent = grootte + ' kWh';
    $('jaar-tekst').textContent = `Samen ongeveer € ${getal(hoog)} per jaar. In juni scheelt hij € ${getal(e[5])}, in december € ${getal(Math.max(0, e[11]))}.`;
    if (!w) return;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = e.map((v, m) => { const b = Math.max(2, Math.max(0, v) / top * (h - 60)); return `<rect class="accu-staaf" x="${m * stap + stap * 0.12}" y="${h - 30 - b}" width="${stap * 0.76}" height="${b}" rx="4"/><text x="${(m + 0.5) * stap}" y="${h - 38 - b}" text-anchor="middle">${getal(Math.max(0, v))}</text><text x="${(m + 0.5) * stap}" y="${h - 8}" text-anchor="middle">${'jfmamjjasond'[m]}</text>`; }).join('') + `<path class="as" d="M0 ${h - 30}H${w}"/><text x="0" y="16">euro per maand</text>`;
  }

  /* ---- Knoppen ---- */
  document.querySelectorAll('[data-dag]').forEach(knop => knop.addEventListener('click', () => {
    dag = knop.dataset.dag;
    document.querySelectorAll('.boven [data-dag]').forEach(k => k.setAttribute('aria-pressed', k.dataset.dag === dag));
    if (knop.closest('#nog-een')) gaNaar(0, true); else toon();
  }));
  function kiesCijfer(n) {
    cijfer = n;
    $('verklaring').parentNode.open = true;
    [...$('verklaring').children].forEach((k, i) => k.setAttribute('aria-pressed', i + 1 === n));
    $('cijfer-tekst').textContent = ONDERDELEN[n - 1][1];
    toon();
  }
  $('verklaring').innerHTML = ONDERDELEN.map((o, i) => `<button type="button" data-n="${i + 1}" aria-pressed="${i + 1 === cijfer}"><b>${i + 1}</b>${o[0]}</button>`).join('');
  $('cijfer-tekst').textContent = ONDERDELEN[cijfer - 1][1];
  $('verklaring').parentNode.addEventListener('toggle', toon);
  $('verklaring').addEventListener('click', e => { const k = e.target.closest('button'); if (k) kiesCijfer(Number(k.dataset.n)); });
  $('huis').addEventListener('click', e => { const g = e.target.closest('[data-cijfer]'); if (g) kiesCijfer(Number(g.dataset.cijfer)); });
  $('uur').addEventListener('input', toon);
  $('was').addEventListener('change', toon);
  $('ton-grootte').addEventListener('input', toon);
  $('ton-vier').addEventListener('input', () => { $('ton-grootte').value = $('ton-vier').value; toon(); });
  $('storing-knop').addEventListener('click', () => { storing = !storing; toon(); });
  $('kwh-in').addEventListener('input', toonKwh);
  $('ton-jaar').addEventListener('input', toonJaar);
  function wijs(e) {
    if (e.type === 'pointermove' && !e.buttons) return;
    const vlak = $('dag').getBoundingClientRect();
    zetOp(Math.round((e.clientX - vlak.left) / vlak.width * 24));
  }
  $('dag').addEventListener('pointerdown', wijs);
  $('dag').addEventListener('pointermove', wijs);

  window.addEventListener('resize', () => { toon(); toonJaar(); });
  window.addEventListener('load', () => window.dispatchEvent(new Event('resize')));
  window.addEventListener('hashchange', volgAdres);
  vraag(null); toonKwh(); toonJaar(); toon(); volgAdres();
})();
