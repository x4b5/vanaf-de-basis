/* De grafieken en schuiven in de ingeklapte verdieping. Elke grafiek tekent zichzelf opnieuw bij resize, dus ook na het openen van een blok.
   Het rekenwerk van het huis staat in model.js, de assen en lijnen in ../energie/grafiek.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), B = window.Batterij, teken = window.tekenGrafiek;
  const getal = (x, n = 0) => x.toLocaleString('nl-NL', { minimumFractionDigits: n, maximumFractionDigits: n });
  const euro = x => (Math.round(x) < 0 ? '−' : '') + '€\u00a0' + getal(Math.abs(Math.round(x)));
  const GROEN = '#12a37f', GEEL = '#f5a800', ROOD = '#e8503a', BLAUW = '#2f74d8';
  const HUIS = { opwek: 3500, verbruik: 3000 };
  const procent = r => r.map(v => [v, v * 100 + '%']);

  /* ---- 8 uur: de spanning van een cel. De vorm van de krommen komt uit de literatuur, de getallen zijn afgerond. ---- */
  const rand = z => Math.log(z / (1 - z));
  const lfp = z => 3.3 + 0.04 * (z - 0.5) + 0.022 * rand(z) - 0.35 * Math.exp(-z / 0.025), nmc = z => 3.42 + 0.72 * z + 0.012 * rand(z) - 0.35 * Math.exp(-z / 0.03);
  const binnen = z => Math.min(0.985, Math.max(0.015, z));
  function cel() {
    const z = Number($('lading').value) / 100, a = lfp(binnen(z)), b = lfp(0.3), c = lfp(0.7);
    teken($('g-cel'), { x: [0, 1], y: [2.8, 4.4], xas: procent([0, 0.25, 0.5, 0.75, 1]), yas: [3, 3.5, 4].map(v => [v, getal(v, 1)]), xnaam: 'lading van de cel', ynaam: 'spanning in volt',
      lijnen: [{ f: v => nmc(binnen(v)), kleur: BLAUW, naam: 'NMC', bij: [0.52, 3.98], kant: 'end' }, { f: v => lfp(binnen(v)), kleur: GROEN, naam: 'ijzerfosfaat (LFP)', bij: [0.98, 3.05], kant: 'end' }], punten: [{ x: z, y: a, kleur: '#ffce2e' }] });
    $('g-cel-tekst').textContent = `Bij ${getal(z * 100)}% lading is de spanning ongeveer ${getal(a, 2)} volt. Tussen 30 en 70% verandert hij maar ${getal((c - b) * 1000)} millivolt. De stip volgt de schuif onder de cel.`;
  }

  /* ---- 8 uur: rendement bij kleine vermogens, met het vaste verlies uit de metingen van de HTW Berlijn ---- */
  const ZUINIG = 17, MATIG = 82, eta = (p, p0) => p / (p + p0);
  function omzet() {
    const p = Number($('diep-last').value), a = eta(p, ZUINIG), b = eta(p, MATIG);
    $('o-diep-last').textContent = p + ' watt';
    teken($('g-omzet'), { x: [0, 1500], y: [0, 1], xas: [0, 500, 1000, 1500].map(v => [v, getal(v)]), yas: procent([0, 0.25, 0.5, 0.75, 1]), xnaam: 'gevraagd vermogen in watt', ynaam: 'rendement van het ontladen', stappen: 300, vlakken: [{ van: 50, tot: 300, kleur: '#e8edfb', naam: 'nacht' }],
      lijnen: [{ f: v => eta(v, ZUINIG), kleur: GROEN, naam: 'zuinigste in de test', bij: [1480, 0.86], kant: 'end' }, { f: v => eta(v, MATIG), kleur: ROOD, naam: 'minst zuinige', bij: [620, 0.68] }], punten: [{ x: p, y: a, kleur: GROEN }, { x: p, y: b, kleur: ROOD }] });
    $('g-omzet-tekst').textContent = `Bij ${p} watt haalt de zuinigste omvormer ${getal(a * 100)}% en de minst zuinige ${getal(b * 100)}%. Over een nacht van tien uur kost dat ${getal(ZUINIG / 100, 1)} tegenover ${getal(MATIG / 100, 1)} kWh.`;
  }

  /* ---- 11 uur: twee maten tegen de grootte. Het jaar wordt één keer doorgerekend. ---- */
  let maten;
  function toonMaten() {
    if (!$('g-maten').clientWidth) return;
    maten ??= Array.from({ length: 31 }, (_, i) => { const g = i / 2, j = B.loopJaar({ ...HUIS, grootte: g }); return { g, s: (j.direct + j.erin) / HUIS.opwek, a: (j.direct + j.eruit) / HUIS.verbruik }; });
    const nu = maten[Number($('ton-grootte').value) * 2];
    teken($('g-maten'), { x: [0, 15], y: [0, 1], xas: [0, 5, 10, 15].map(v => [v, v]), yas: procent([0, 0.25, 0.5, 0.75, 1]), xnaam: 'grootte in kWh', ynaam: 'aandeel over een jaar',
      lijnen: [{ pt: maten.map(m => [m.g, m.a]), kleur: GROEN, naam: 'zelfvoorziening', bij: [14.8, 0.81], kant: 'end' }, { pt: maten.map(m => [m.g, m.s]), kleur: GEEL, naam: 'eigen verbruik', bij: [14.8, 0.57], kant: 'end' }], punten: [{ x: nu.g, y: nu.a, kleur: GROEN }, { x: nu.g, y: nu.s, kleur: GEEL }] });
    $('g-maten-tekst').textContent = `Bij ${nu.g} kWh blijft ${getal(nu.s * 100)}% van de opwek in huis en komt ${getal(nu.a * 100)}% van het verbruik van het eigen dak.`;
  }

  /* ---- 1 uur: de piek naar het net, met en zonder voorspelling ---- */
  function piek() {
    if (!$('g-piek').clientWidth) return;
    const g = Number($('ton-grootte').value), zon = B.zonDag(HUIS.opwek, 5, 1.7), huis = B.gebruikDag(HUIS.verbruik, 5), over = zon.map((z, u) => Math.max(0, z - huis[u]));
    let uren, vol = 0;
    for (let i = 0; i < 4; i++) { uren = B.loopDag(zon, huis, g, vol); vol = uren[23].vol; }
    const E = uren.reduce((t, u) => t + u.erin, 0), top = Math.max(...over), boven = d => over.reduce((t, o) => t + Math.min(g / 2, Math.max(0, o - d)), 0);
    let laag = 0, hoog = top; // de drempel zoeken door het interval steeds te halveren
    for (let i = 0; i < 40; i++) { const d = (laag + hoog) / 2; if (boven(d) > E) laag = d; else hoog = d; }
    const slim = over.map(o => o - Math.min(g / 2, Math.max(0, o - hoog))), meteen = uren.map(u => u.naarNet), pt = r => r.map((v, u) => [u + 0.5, v]);
    teken($('g-piek'), { x: [5, 22], y: [0, 3], xas: [6, 9, 12, 15, 18, 21].map(v => [v, v]), yas: [0, 1, 2, 3].map(v => [v, v]), xnaam: 'uur van de dag', ynaam: 'naar het net, kW',
      lijnen: [{ pt: pt(over), kleur: '#9db4be', stippel: true, naam: 'zonder batterij', bij: [6.2, 1.45] }, { pt: pt(meteen), kleur: ROOD, naam: 'laadt meteen', bij: [21.9, 2.35], kant: 'end' }, { pt: pt(slim), kleur: GROEN, naam: 'wacht op de piek', bij: [13.6, 1.45], kant: 'middle' }] });
    $('g-piek-tekst').textContent = !g ? 'Kies hierboven een batterij om het verschil te zien.'
      : `Deze grafiek toont altijd de zonnige dag in juni. Zonder batterij is de hoogste teruglevering dan ${getal(top, 1)} kW. Met een batterij van ${g} kWh die meteen laadt, is dat ${getal(Math.max(...meteen), 1)} kW. Wacht hij op de piek, dan wordt het ${getal(Math.max(...slim), 1)} kW. In beide gevallen slaat hij ${getal(E, 1)} kWh op.`;
  }

  /* ---- 9 uur: rente en slijtage. De offerte zelf komt uit de schuiven van rekenhulp.js. ---- */
  function waarde() {
    const lees = id => Number($(id).value), r = lees('d-rente') / 100, s = lees('d-slijt') / 100, N = lees('d-jaren');
    $('o-d-rente').textContent = getal(r * 100, 1) + '%'; $('o-d-slijt').textContent = getal(s * 100, 1) + '%'; $('o-d-jaren').textContent = N + ' jaar';
    if (!$('g-ncw').clientWidth) return;
    const uit = B.bespaar({ opwek: lees('opwek'), verbruik: lees('verbruik'), grootte: lees('grootte'), koop: lees('koop'), verkoop: lees('verkoop') }), I = lees('grootte') * lees('perkwh');
    const kaal = [[0, -I]], echt = [[0, -I]]; let energie = 0;
    for (let t = 1; t <= N; t++) {
      const f = (1 - s) ** (t - 1) / (1 + r) ** t;
      kaal.push([t, uit.euro * t - I]); echt.push([t, echt[t - 1][1] + uit.euro * f]); energie += uit.minderKopen * f;
    }
    const ncw = echt[N][1], ruw = Math.max(kaal[N][1], ncw), stap = [500, 1000, 2000, 5000, 10000].find(q => (Math.max(0, ruw) + I) / q <= 6) || 20000, hoog = Math.ceil(Math.max(stap / 2, ruw) / stap) * stap, laag = Math.floor(Math.min(-I, ncw) / stap) * stap;
    const yas = []; for (let v = laag; v <= hoog; v += stap) yas.push([v, getal(v).replace('-', '−')]);
    teken($('g-ncw'), { x: [0, N], y: [laag, hoog], xas: [0, 5, 10, 15, 20, 25].filter(j => j <= N).map(j => [j, j]), yas, xnaam: 'jaar', ynaam: 'opgeteld resultaat in euro',
      lijnen: [{ pt: kaal, kleur: '#9db4be', stippel: true, naam: 'zonder rente en slijtage', bij: [N * 0.02, hoog - (hoog - laag) * 0.05] }, { pt: echt, kleur: GROEN, naam: 'met rente en slijtage', bij: [N * 0.98, laag + (hoog - laag) * 0.08], kant: 'end' }], punten: [{ x: N, y: ncw, kleur: GROEN }] });
    $('g-ncw-tekst').textContent = `Eenvoudig opgeteld is het resultaat na ${N} jaar ${euro(kaal[N][1])}. Met rente en slijtage is de netto contante waarde ${euro(ncw)}. ` + (energie > 0 ? `Een kWh uit deze batterij kost dan gemiddeld ${getal(I / energie * 100)} cent aan opslag.` : 'Deze batterij levert geen stroom.');
  }

  $('lading').addEventListener('input', cel);
  $('diep-last').addEventListener('input', omzet);
  $('ton-grootte').addEventListener('input', () => { toonMaten(); piek(); });
  for (const id of ['d-rente', 'd-slijt', 'd-jaren']) $(id).addEventListener('input', waarde);
  $('lab').addEventListener('input', waarde);
  $('proef-knop').addEventListener('click', () => setTimeout(waarde)); // rekenhulp.js zet eerst de schuiven goed
  const alles = () => { cel(); omzet(); toonMaten(); piek(); waarde(); };
  addEventListener('resize', alles);
  alles();
})();
