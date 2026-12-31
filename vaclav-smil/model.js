/* Alle cijfers en sommen van de pagina over Vaclav Smil. Draait ook in Node: node -e "require('./model.js')".
   Bij elk cijfer staat van wie het komt. SMIL = uit zijn eigen werk, NIEUW = latere bron. */
(function (wereld) {
  'use strict';
  const MJ_PER_LITER = 36, KWH = 3.6, JAAR = 365 * 24 * 3600;

  /* SMIL, How the World Really Works (2022), hoofdstuk 2: milliliter diesel per kilo eten, laag en hoog. Tomaat van het veld: IEEE Spectrum, 2021 (0,8 MJ/kg). */
  const ETEN = {
    brood: { naam: 'Brood', stuk: 'twee boterhammen', gram: 70, laag: 250, hoog: 600, kleur: 'graan', waarom: 'De minste energie kost brood waarvan het graan dichtbij is gemalen en gebakken. De meeste energie kost brood uit een fabriek dat ver is vervoerd.' },
    kip: { naam: 'Kip', stuk: 'een kipfilet', gram: 150, laag: 200, hoog: 1000, kleur: 'vlees', waarom: 'Bijna alles zit in het voer: mais en soja, gemest, geoogst en verscheept. Daarbij komt een verwarmde stal.' },
    kas: { naam: 'Tomaat uit een Spaanse kas', stuk: 'één tomaat', gram: 125, laag: 500, hoog: 650, kleur: 'rood', waarom: 'De energie zit in plastic, kunstmest en water. Bij ‘Meeste energie’ komt de rit met de vrachtwagen naar Scandinavië erbij.' },
    veld: { naam: 'Tomaat van het veld', stuk: 'één tomaat', gram: 125, laag: 22, hoog: 22, kleur: 'rood', waarom: 'Deze tomaat heeft geen kas nodig. Dit is het zuinigste geval dat Smil noemt. Het vervoer vanaf de boer is niet meegeteld.' },
    sardine: { naam: 'Sardines', stuk: 'een portie', gram: 100, laag: 100, hoog: 100, kleur: 'vis', waarom: 'Ze zwemmen in dichte scholen vlak onder de oppervlakte. Een net is dus snel vol, en dat kost weinig brandstof per kilo vis.' },
    garnaal: { naam: 'Wilde garnalen', stuk: 'een portie', gram: 100, laag: 10000, hoog: 10000, kleur: 'vis', waarom: 'Een schip sleept urenlang een net over de bodem voor een kleine vangst. Smil noemt dit als uitschieter, niet elke garnaal kost zoveel.' }
  };
  const diesel = (soort, aantal, hoog) => ETEN[soort].gram / 1000 * ETEN[soort][hoog ? 'hoog' : 'laag'] * aantal;   // ml
  const telDiesel = (bord, hoog) => Object.entries(bord).reduce((s, [k, n]) => s + diesel(k, n, hoog), 0);

  /* megaton per jaar. SMIL: Time, 12 mei 2022. NIEUW: USGS 2026 (cement 2025; ammoniak 160 Mt stikstof 2025, maal 17/14), worldsteel (2025), Plastics Europe (2024). */
  const MENSEN = 8.2e9;
  const PIJLERS = {
    cement: { smil: 4500, nieuw: 3800, jaar: 2025 }, staal: { smil: 1800, nieuw: 1849, jaar: 2025 },
    kunststof: { smil: 400, nieuw: 431, jaar: 2024 }, ammoniak: { smil: 180, nieuw: Math.round(160 * 17 / 14), jaar: 2025 }
  };
  const perMens = mt => mt * 1e9 / MENSEN;   // kg per jaar
  /* NIEUW: Erisman e.a. 2008, 48%, door Our World in Data doorgetrokken naar 2023 */
  const DEEL_KUNSTMEST = 0.48, gevoed = deel => MENSEN * (1 - DEEL_KUNSTMEST * (1 - deel));

  /* watt per vierkante meter. SMIL: Power Density Primer, 2010. NIEUW: van Zalk en Behrens 2018, mediaan. */
  const DICHT = {
    gas: { naam: 'Aardgas', laag: 200, hoog: 2000, nieuw: 482.1 }, kolen: { naam: 'Steenkool', laag: 100, hoog: 1000, nieuw: 135.1 },
    zon: { naam: 'Zonnepanelen', laag: 4, hoog: 9, nieuw: 6.63 }, wind: { naam: 'Wind', laag: 0.5, hoog: 1.5, nieuw: 1.84 }, hout: { naam: 'Hout', laag: 0.5, hoog: 0.6, nieuw: 0.08 }
  };
  const NL_STROOM = 132, NL_LAND = 33500, NL_ENERGIE = 2592;   // TWh en PJ in 2025 (CBS, voorlopig), km² land
  const gemiddeldGW = twh => twh * 1e12 * 3600 / JAAR / 1e9;
  const oppervlak = (twh, wm2) => gemiddeldGW(twh) * 1e9 / wm2 / 1e6;   // km²
  const NL_DICHT = NL_ENERGIE * 1e15 / JAAR / (NL_LAND * 1e6);

  /* SMIL, Scientific American, januari 2014: jaren nadat een brandstof 5% haalde, en het aandeel. Olie en gas zijn in het artikel als tussenpozen gegeven. */
  const OVERGANG = {
    kolen: { naam: 'Kolen', begin: 1840, p: [[0, 5], [15, 10], [25, 15], [30, 20], [35, 25], [45, 33], [55, 40], [60, 50]] },
    olie: { naam: 'Olie', begin: 1915, p: [[0, 5], [15, 10], [25, 15], [30, 20], [35, 25], [45, 33], [55, 40]] },
    gas: { naam: 'Gas', begin: 1930, p: [[0, 5], [20, 10], [30, 15], [40, 20], [55, 25]] },
    /* NIEUW: Ember via Pew, juli 2026. Alleen elektriciteit: 4,53% in 2015, 9,15% in 2020, 17,31% in 2025. 5% is in 2015/2016 gepasseerd. */
    zonwind: { naam: 'Zon en wind, alleen in stroom', begin: 2015.5, p: [[0, 5], [4.5, 9.15], [9.5, 17.31]] }
  };
  function tussen(p, x) { for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const [a, b] = p[i - 1], [c, d] = p[i]; return b + (d - b) * (x - a) / (c - a); } return null; }

  /* NIEUW: ITU en Wereldbank via FRED, abonnementen per 100 mensen. 2000 tot en met 2004 ontbreken in de reeks. */
  const MOBIEL = [[1985, .016], [1986, .030], [1987, .051], [1988, .085], [1989, .142], [1990, .212], [1991, .302], [1992, .428], [1993, .619], [1994, .991], [1995, 1.586], [1996, 2.5], [1997, 3.655], [1998, 5.334], [1999, 8.123], [2005, 33.9], [2006, 41.7], [2007, 50.6], [2008, 59.7], [2009, 68], [2010, 76.6], [2011, 84.2], [2012, 88.5], [2013, 93.1], [2014, 96.7], [2015, 96.1], [2016, 99.3], [2017, 101.4], [2018, 103.1], [2019, 105.9], [2020, 104.8], [2021, 106.7], [2022, 108], [2023, 109.8], [2024, 110.4], [2025, 111.5]];
  function lijn(xy) { const n = xy.length, mx = xy.reduce((s, p) => s + p[0], 0) / n, my = xy.reduce((s, p) => s + p[1], 0) / n; const b = xy.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / xy.reduce((s, p) => s + (p[0] - mx) ** 2, 0); return { a: my - b * mx, b }; }
  /* laatste tien metingen tot en met het gekozen jaar; rechte lijn door de logaritme */
  function verdubbel(tot) { const d = MOBIEL.filter(p => p[0] <= tot).slice(-10), l = lijn(d.map(([x, y]) => [x, Math.log(y)])); return x => Math.exp(l.a + l.b * x); }
  /* S-krommen: bij elk plafond de beste lijn door de logit. Bewaar alle plafonds waarvan de fout hooguit anderhalf keer de kleinste is. */
  function essen(tot) {
    const d = MOBIEL.filter(p => p[0] <= tot).slice(-10), top = Math.max(...d.map(p => p[1])), uit = [];
    for (let k = top * 1.02; k < 2000; k *= 1.03) {
      const l = lijn(d.map(([x, y]) => [x, Math.log(y / (k - y))])), f = x => k / (1 + Math.exp(-l.a - l.b * x));
      uit.push({ k, f, fout: Math.sqrt(d.reduce((s, [x, y]) => s + (Math.log(f(x)) - Math.log(y)) ** 2, 0) / d.length) });
    }
    const best = uit.reduce((a, b) => b.fout < a.fout ? b : a), goed = uit.filter(u => u.fout <= best.fout * 1.5);
    return { best, goed, laag: goed[0].k, hoog: goed[goed.length - 1].k, open: goed[goed.length - 1] === uit[uit.length - 1] };
  }

  /* SMIL, IEEE Spectrum, maart 2015: warmteverlies door glas in watt per m² per graad, midden van zijn bereik */
  const GLAS = { enkel: { naam: 'Enkel glas', u: 5.85, tekst: '5,7 tot 6' }, dubbel: { naam: 'Oud dubbel glas', u: 3.3, tekst: '3,3' }, hr: { naam: 'Dubbel met coating en argon', u: 1.1, tekst: '1,1' }, triple: { naam: 'Drievoudig glas', u: 0.65, tekst: '0,6 tot 0,7' } };
  const verlies = (soort, m2, buiten, binnen = 20) => GLAS[soort].u * m2 * Math.max(0, binnen - buiten);

  /* NIEUW: Energy Institute 2026 (600,31 EJ; warmtecentrale 41%), Ember 2026 (zon 2778 TWh). Wind uit de verhouding van de aandelen bij Pew: 8,55 / 8,76. */
  const TOTAAL = 600.31, ZONWIND_TWH = 2778 * (1 + 8.55 / 8.76), CENTRALE = 0.41;
  function telwijze(brandstof) { const direct = ZONWIND_TWH * KWH / 1000, ej = brandstof ? direct / CENTRALE : direct; return { ej, deel: ej / (TOTAAL - direct + ej) }; }

  wereld.Smil = { MJ_PER_LITER, ETEN, diesel, telDiesel, MENSEN, PIJLERS, perMens, DEEL_KUNSTMEST, gevoed, DICHT, NL_STROOM, NL_LAND, NL_DICHT, gemiddeldGW, oppervlak, OVERGANG, tussen, MOBIEL, verdubbel, essen, GLAS, verlies, telwijze, ZONWIND_TWH, TOTAAL };
  if (typeof module !== 'undefined') module.exports = wereld.Smil;
})(typeof window !== 'undefined' ? window : globalThis);
