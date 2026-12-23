/* Stuurt het huis, de daggrafiek en de rekenhulp aan. Het rekenwerk zelf staat in model.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const B = window.Batterij;
  const getal = (x, n = 0) => x.toLocaleString('nl-NL', { minimumFractionDigits: n, maximumFractionDigits: n });
  const euro = x => (Math.round(x) < 0 ? '−' : '') + '€\u00a0' + getal(Math.abs(Math.round(x)));
  const prijs = x => (x < 0 ? '−' : '') + '€\u00a0' + getal(Math.abs(x), 2);
  const kwh = x => getal(x, 1) + '\u00a0kWh';

  /* ---- 1. Eén dag, in het opengewerkte huis ---- */
  const HUIS = { opwek: 3500, verbruik: 3000 };
  const DAGEN = { juni: [5, 1.7], grijs: [5, 0.35], maart: [2, 1.4], december: [11, 1] };
  let dag = 'juni', cijfer = 4;
  // De verklaring van de cijfers in de plaat
  const ONDERDELEN = [
    ['Zonnepanelen', 'Ze maken stroom zodra er licht op valt. Het getal erbij is wat ze dit uur leveren.'],
    ['Omvormer', 'Panelen geven gelijkstroom, je stopcontacten werken op wisselstroom. De omvormer vertaalt.'],
    ['Meterkast', 'Hier komen de zon, de batterij en het stroomnet samen. De meter telt wat je koopt en wat je teruggeeft.'],
    ['Batterij', 'Hij bewaart wat je over hebt. Het getal is hoeveel er nu in zit, en hoeveel erin past.'],
    ['Stroomnet', 'Het neemt op wat jij niet kwijt kunt en levert wat je tekortkomt. Het getal is wat er dit uur over de kabel gaat.'],
    ['Apparaten', 'De wasmachine, de lampen en alles wat verder aanstaat. Het getal is wat ze samen dit uur gebruiken.']
  ];

  function dagUren(grootte) {
    const zon = B.zonDag(HUIS.opwek, ...DAGEN[dag]), gebruik = B.gebruikDag(HUIS.verbruik, DAGEN[dag][0]);
    let uren, vol = 0;
    for (let i = 0; i < 4; i++) { uren = B.loopDag(zon, gebruik, grootte, vol); vol = uren[23].vol; } // een paar dezelfde dagen achter elkaar, zodat de batterij niet leeg begint
    return uren;
  }

  function tekenDag(uren, uur) {
    const w = $('dag').clientWidth, h = $('dag').clientHeight, l = 8, r = w - 8, boven = 34, onder = h - 28, top = 3.1;
    const x = u => l + u / 24 * (r - l), y = v => onder - v / top * (onder - boven);
    const lijn = k => uren.map((q, u) => `${x(u + 0.5).toFixed(1)} ${y(q[k]).toFixed(1)}`).join(' L');
    $('dag').setAttribute('viewBox', `0 0 ${w} ${h}`);
    $('dag').innerHTML =
      `<path class="zon" d="M${x(0)} ${onder} L${lijn('zon')} L${x(24)} ${onder} Z"/>` +
      `<path class="gebruik" d="M${lijn('gebruik')}"/>` +
      `<path class="as" d="M${l} ${onder}H${r}"/>` +
      `<path class="nu" d="M${x(uur + 0.5)} ${boven - 8}V${onder}"/>` +
      `<rect x="${l}" y="4" width="22" height="15" class="zon"/><text x="${l + 29}" y="17">zonnestroom</text>` +
      `<path class="gebruik" d="M${l + 150} 12h22"/><text x="${l + 179}" y="17">verbruik van het huis</text>` +
      [0, 6, 12, 18, 24].map(u => `<text x="${x(u)}" y="${h - 8}" text-anchor="${u === 0 ? 'start' : u === 24 ? 'end' : 'middle'}">${u} uur</text>`).join('');
  }

  function toonDag() {
    const grootte = Number($('ton-grootte').value), uur = Number($('uur').value);
    const uren = dagUren(grootte), q = uren[uur], som = k => uren.reduce((t, v) => t + v[k], 0);
    $('o-ton').textContent = grootte + ' kWh';
    $('o-uur').textContent = uur + ':00 – ' + (uur + 1) + ':00';
    tekenDag(uren, uur);
    const [maand, weer] = DAGEN[dag];
    window.tekenHuis($('huis'), { q, uur, grootte, op: B.ZON_OP[maand], onder: B.ZON_ONDER[maand], grijs: weer < 1.2, winter: maand > 10 || maand < 3, gekozen: cijfer });
    const zinnen = [`De panelen maken dit uur ${kwh(q.zon)}, het huis gebruikt ${kwh(q.gebruik)}.`];
    if (q.erin >= 0.05) zinnen.push(`Wat over is, gaat de batterij in: ${kwh(q.erin)}.`);
    if (q.naarNet >= 0.05) zinnen.push(`${grootte && q.vol / grootte > 0.98 ? 'De batterij is vol. ' : ''}Naar het stroomnet gaat ${kwh(q.naarNet)}.`);
    if (q.eruit >= 0.05) zinnen.push(`De batterij geeft ${kwh(q.eruit)}.`);
    if (q.vanNet >= 0.05) zinnen.push(`Uit het stroomnet komt ${kwh(q.vanNet)}.`);
    $('lees-uur').textContent = zinnen.join(' ');
    $('lees-dag').textContent = `De hele dag: ${getal((1 - som('vanNet') / som('gebruik')) * 100)}% van je verbruik komt van je eigen dak, en ${kwh(som('naarNet'))} zonnestroom gaat naar het net.`;
  }

  document.querySelectorAll('[data-dag]').forEach(knop => knop.addEventListener('click', () => {
    dag = knop.dataset.dag;
    document.querySelectorAll('[data-dag]').forEach(k => k.setAttribute('aria-pressed', k === knop));
    toonDag();
  }));
  function kiesCijfer(n) {
    cijfer = n;
    document.querySelectorAll('#verklaring button').forEach((k, i) => k.setAttribute('aria-pressed', i + 1 === n));
    $('cijfer-tekst').textContent = ONDERDELEN[n - 1][1];
    toonDag();
  }
  $('verklaring').innerHTML = ONDERDELEN.map((o, i) => `<button type="button" data-n="${i + 1}"><b>${i + 1}</b>${o[0]}</button>`).join('');
  $('verklaring').addEventListener('click', e => { const k = e.target.closest('button'); if (k) kiesCijfer(Number(k.dataset.n)); });
  $('huis').addEventListener('click', e => { const g = e.target.closest('[data-cijfer]'); if (g) kiesCijfer(Number(g.dataset.cijfer)); });
  let klok = null;
  function speel(aan) {
    clearInterval(klok); klok = null;
    $('speel').textContent = aan ? 'Stop' : 'Speel de dag af';
    if (aan) klok = setInterval(() => { $('uur').value = (Number($('uur').value) + 1) % 24; toonDag(); }, 700);
  }
  $('speel').addEventListener('click', () => speel(!klok));
  $('uur').addEventListener('input', () => { speel(false); toonDag(); });
  $('ton-grootte').addEventListener('input', toonDag);
  function wijs(e) {
    if (e.type === 'pointermove' && !e.buttons) return;
    speel(false);
    const vak = $('dag').getBoundingClientRect();
    $('uur').value = Math.floor((e.clientX - vak.left) / vak.width * 24);
    toonDag();
  }
  $('dag').addEventListener('pointerdown', wijs);
  $('dag').addEventListener('pointermove', wijs);

  /* ---- 2. Verdient hij zich terug? ---- */
  const VELDEN = ['opwek', 'verbruik', 'grootte', 'perkwh', 'koop', 'verkoop'];
  const PROEF = { opwek: 4000, verbruik: 3600, grootte: 5, perkwh: 700, koop: 0.31, verkoop: 0 };
  const LEEFTIJD = [10, 15], EIND = 25;

  function tekenJaren(aanschaf, perJaar) {
    const w = $('jaren').clientWidth, h = $('jaren').clientHeight, l = 8, r = w - 8, boven = 30, onder = h - 28;
    const hoog = Math.max(aanschaf * 0.6, perJaar * EIND - aanschaf), laag = -aanschaf + Math.min(0, perJaar * EIND);
    const x = j => l + j / EIND * (r - l), y = v => boven + (hoog - v) / (hoog - laag) * (onder - boven);
    const terug = perJaar > 0 ? aanschaf / perJaar : Infinity;
    $('jaren').setAttribute('viewBox', `0 0 ${w} ${h}`);
    $('jaren').innerHTML =
      `<rect class="leeftijd" x="${x(LEEFTIJD[0])}" y="${boven}" width="${x(LEEFTIJD[1]) - x(LEEFTIJD[0])}" height="${onder - boven}"/>` +
      `<text x="${x(12.5)}" y="20" text-anchor="middle">batterij is op</text>` +
      `<path class="nul" d="M${l} ${y(0)}H${r}"/><text class="vet" x="${l}" y="${y(0) - 8}">terugverdiend</text>` +
      `<path class="stand" d="M${x(0)} ${y(-aanschaf)}L${x(EIND)} ${y(perJaar * EIND - aanschaf)}"/>` +
      (terug <= EIND ? `<circle class="punt" cx="${x(terug)}" cy="${y(0)}" r="7"/>` : '') +
      [0, 5, 10, 15, 20, 25].map(j => `<text x="${x(j)}" y="${h - 8}" text-anchor="${j === 0 ? 'start' : j === EIND ? 'end' : 'middle'}">${j === 0 ? 'nu' : w < 500 && j < EIND ? j : j + ' jaar'}</text>`).join('');
  }

  function toonSom() {
    const i = Object.fromEntries(VELDEN.map(id => [id, Number($(id).value)]));
    const uit = B.bespaar(i), aanschaf = i.grootte * i.perkwh, terug = uit.euro > 0 ? aanschaf / uit.euro : Infinity;
    $('o-opwek').textContent = getal(i.opwek) + ' kWh';
    $('o-verbruik').textContent = getal(i.verbruik) + ' kWh';
    $('o-grootte').textContent = i.grootte + ' kWh';
    $('o-perkwh').textContent = euro(i.perkwh);
    $('o-koop').textContent = prijs(i.koop);
    $('o-verkoop').textContent = prijs(i.verkoop);
    $('aanschaf').textContent = euro(aanschaf);
    $('zelf').textContent = `${getal(uit.zelfZonder * 100)}% → ${getal(uit.zelfMet * 100)}%`;
    $('perjaar').textContent = euro(uit.euro);
    $('terug').textContent = uit.euro <= 0 ? 'nooit' : terug > 50 ? 'meer dan 50 jaar' : getal(terug) + ' jaar';
    $('oordeel').textContent = terug < LEEFTIJD[0] ? 'Met deze getallen heb je hem terugverdiend voordat hij op is.'
      : terug <= LEEFTIJD[1] ? 'Met deze getallen is het kantje boord: terugverdiend rond de tijd dat hij op is.'
      : 'Met deze getallen is hij eerder op dan terugverdiend.';
    tekenJaren(aanschaf, uit.euro);
  }

  $('lab').addEventListener('input', toonSom);
  $('lab').addEventListener('submit', e => e.preventDefault());
  $('proef-knop').addEventListener('click', () => { VELDEN.forEach(id => { $(id).value = PROEF[id]; }); toonSom(); });

  function alles() { kiesCijfer(cijfer); toonSom(); }
  window.addEventListener('resize', alles);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', toonDag);
  new MutationObserver(toonDag).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  alles();
})();
