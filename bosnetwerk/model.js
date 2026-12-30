/* Alle rekenmodellen van deze pagina, zonder browser, dus ook in Node na te rekenen. */
(function (root) {
  'use strict';
  const som = a => a.reduce((x, y) => x + y, 0), klem = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---- Het bos. maat = hoeveel blad (grote beuk is 100), licht = deel van het volle zonlicht, bodem = voeding rond de wortels per maat ----
     kring: ecto (beuk, eik, berk, den) of arb (esdoorn). Die twee soorten schimmel kunnen niet met elkaar verbinden. */
  const BOMEN = [
    { id: 'beuk', naam: 'Oude beuk', maat: 100, licht: 1, bodem: .8, kring: 'ecto' },
    { id: 'zaai1', naam: 'Zaailing in de schaduw', maat: 2, licht: .16, bodem: .9, kring: 'ecto' },
    { id: 'berk', naam: 'Berk', maat: 45, licht: .9, bodem: 1.25, kring: 'ecto' },
    { id: 'zaai2', naam: 'Zaailing op een open plek', maat: 2, licht: .7, bodem: .45, kring: 'ecto' },
    { id: 'den', naam: 'Grove den', maat: 70, licht: .95, bodem: .5, kring: 'ecto' },
    { id: 'esdoorn', naam: 'Esdoorn', maat: 30, licht: .8, bodem: 1, kring: 'arb' },
    { id: 'eik', naam: 'Eik', maat: 80, licht: .95, bodem: 1, kring: 'ecto' }
  ];
  const LOON = .15, LEEF = .08, HOUDT = .3; // deel van de suiker voor de schimmel (10 tot 20 procent), eigen verbruik, deel van de voeding dat de schimmel houdt

  function groepen(n, lijnen) {
    const g = Array.from({ length: n }, (_, i) => i), top = i => { while (g[i] !== i) i = g[i]; return i; };
    lijnen.forEach(([a, b]) => { g[top(a)] = top(b); });
    const uit = {}; for (let i = 0; i < n; i++) (uit[top(i)] ||= []).push(i);
    return Object.values(uit);
  }

  /* deel: welk deel van zijn suiker de schimmel aan bomen doorgeeft (0 tot 0,2).
     loon: 0 = voeding naar grootte verdeeld, 1 = vooral naar wie veel suiker per blad betaalt. */
  function bos(lijnen, { deel = 0, loon = .5 } = {}, bomen = BOMEN) {
    const uit = bomen.map(() => null);
    groepen(bomen.length, lijnen).forEach(g => {
      const B = g.map(i => bomen[i]), suiker = B.map(b => b.maat * b.licht), pot = som(suiker) * LOON;
      const vondst = som(B.map(b => b.bodem * b.maat)) * (1 - HOUDT);
      const gem = som(suiker) / som(B.map(b => b.maat)), wv = B.map((b, k) => b.maat * (b.licht / gem) ** (2 * loon)), sv = som(wv);
      const nood = B.map(b => b.maat * Math.max(0, gem - b.licht)), sn = som(nood);
      B.forEach((b, k) => {
        const gift = sn > 0 && g.length > 1 ? pot * deel * nood[k] / sn : 0;
        const a = Math.max(0, b.licht * (1 - LOON) - LEEF + gift / b.maat), n = vondst * wv[k] / sv / b.maat;
        uit[g[k]] = { suiker: a, voeding: n, gift: gift / b.maat, groei: a + n > 0 ? 2 * a * n / (a + n) : 0, groep: g.length };
      });
    });
    return uit;
  }
  /* groei met netwerk gedeeld door groei zonder, per boom */
  function winst(lijnen, regels, bomen = BOMEN) {
    const los = bos([], regels, bomen), net = bos(lijnen, regels, bomen);
    return net.map((x, i) => x.groei / los[i].groei - 1);
  }

  /* ---- De handel tussen boom en schimmel, naar het marktmodel van Franklin en anderen (2014), sterk vereenvoudigd ----
     c = deel van de suiker dat jij betaalt, buur = wat de negen buren betalen, rijk = voeding in de bodem. */
  function handel(c, buur, rijk) {
    const tot = c + 9 * buur, gevonden = 8 * rijk * tot / (tot + .5), eigen = Math.min(gevonden * .85, 3 * tot);
    const krijg = tot > 0 ? (gevonden - eigen) * c / tot : 0, a = 1 - c, n = 4 * (krijg + .02 * rijk);
    return { krijg, houdt: gevonden ? eigen / gevonden : 0, groei: 2 * a * n / (a + n) };
  }
  const besteBetaling = (buur, rijk) => { let b = [0, 0]; for (let c = 0; c <= .6; c += .01) { const g = handel(c, buur < 0 ? c : buur, rijk).groei; if (g > b[1]) b = [c, g]; } return b[0]; };

  /* ---- Lengte van een draad uit 1 cm3 materiaal, dikte d in millimeter ---- */
  const draad = d => { const r = d / 2000; return { lengte: 1e-6 / (Math.PI * r * r), vlak: 2e-6 / r }; };

  /* ---- Het proefvlak van Beiler e.a. (2010), nagemaakt: 67 bomen op 30 x 30 m, twee soorten schimmel met elk 13 of 14 kolonies ---- */
  function gooi(zaad) { let a = zaad >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function vak(zaad) {
    const r = gooi(zaad), bomen = [];
    while (bomen.length < 67) {
      const oud = bomen.length < 9, x = .8 + r() * 28.4, y = .8 + r() * 28.4, m = oud ? .75 + r() * .25 : .12 + r() ** 2 * .45, af = oud ? 6 : 1.7;
      if (bomen.every(b => Math.hypot(b.x - x, b.y - y) > (b.m > .7 && oud ? af : 1.7))) bomen.push({ x, y, m });
    }
    const kolonies = [];
    for (let k = 0; k < 27; k++) {
      const wijd = k < 14 ? 4 + r() * 6.4 : 3 + r() * 5, x = 3 + r() * 24, y = 3 + r() * 24, leden = [];
      bomen.forEach((b, i) => { const d = Math.hypot(b.x - x, b.y - y); if (d < wijd && r() < .38 + .75 * b.m) leden.push([i, r(), d]); });
      leden.sort((a, b) => a[2] - b[2]); kolonies.push({ x, y, soort: k < 14 ? 0 : 1, leden: leden.slice(0, 19) });
    }
    return { bomen, kolonies };
  }
  /* heel: deel van de aansluitingen dat nog werkt. weg: gevelde bomen. */
  function toestand(p, heel = 1, weg = new Set()) {
    const leden = p.kolonies.map(k => k.leden.filter(([i, kans]) => kans < heel && !weg.has(i)).map(l => l[0])), lijnen = [];
    leden.forEach(l => { for (let i = 1; i < l.length; i++) lijnen.push([l[0], l[i]]); });
    const buren = p.bomen.map(() => new Set()); leden.forEach(l => l.forEach(a => l.forEach(b => { if (a !== b) buren[a].add(b); })));
    const g = groepen(p.bomen.length, lijnen).filter(q => !(q.length === 1 && weg.has(q[0]))).sort((a, b) => b.length - a.length);
    return { leden, buren: buren.map(b => b.size), wie: buren, grootste: g[0], alleen: g.filter(q => q.length === 1).length, over: p.bomen.length - weg.size };
  }

  root.Bosmodel = { BOMEN, bos, winst, groepen, handel, besteBetaling, draad, vak, toestand, LOON };
})(typeof window === 'undefined' ? globalThis : window);
