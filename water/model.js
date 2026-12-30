/* De rekenmodellen van water/, zonder browser. `node water/model.js` legt ze naast gepubliceerde getallen.
   Hoogtes zijn in meters ten opzichte van NAP, debieten in kubieke meter per seconde tenzij anders vermeld. */
(function (doel) {
  'use strict';
  const g = 9.81;

  /* ---- Veen: daling in mm per jaar bij een slootpeil in meter onder het maaiveld (STOWA, veen zonder kleidek) ---- */
  const daling = sloot => sloot <= 0 ? 0 : 15.455 * sloot + 2.75;
  // volgt: het waterschap verlaagt het peil mee. Anders blijft de sloot staan en komt het land ernaartoe.
  function veen(sloot, volgt, jaren, begin = -1.5, dikte = 5) {
    const rij = [[0, begin, begin - sloot]]; let land = begin, peil = begin - sloot;
    for (let j = 1; j <= jaren; j++) {
      const over = dikte - (begin - land), d = over > 0 ? Math.min(over, daling(land - peil) / 1000) : 0;
      land -= d; if (volgt) peil -= d; rij.push([j, land, peil]);
    }
    return rij;
  }

  /* ---- Polder zonder gemaal: eerst vult het water de sloten, daarna het land ---- */
  const DROOG = 1, SLOOT = .06;
  const polder = (dagen, mm) => { const m = dagen * mm / 1000, berging = DROOG * SLOOT; return m <= berging ? m / SLOOT - DROOG : m - berging; };

  /* ---- Storm: getij plus opzet. De opzet groeit met het kwadraat van de wind en is geijkt op 1953 in Hoek van Holland (27 m/s, 3,04 m) ---- */
  const T = 12.42, OPZET = 3.04, WIND = 27;
  const opzet = wind => OPZET * (wind / WIND) ** 2;
  const getij = (t, hoog) => hoog * Math.cos(2 * Math.PI * t / T);
  const stormstand = (t, s) => getij(t, s.getij) + opzet(s.wind) * Math.exp(-(((t - s.later) / 9) ** 2)) + (s.zee || 0);
  function top(s) { let m = [-99, 0]; for (let t = -24; t <= 24; t += .1) { const h = stormstand(t, s); if (h > m[0]) m = [h, t]; } return m; }

  /* Hoe vaak: rechte lijn op logpapier door 4 m = 1/300 (1940) en 5 m = 1/10.000 (Deltacommissie), Hoek van Holland */
  const DECIMEER = 1 / Math.log10(10000 / 300);
  const herhaling = h => 300 * 10 ** ((h - 4) / DECIMEER);

  /* ---- Golven over een dijk (EurOtop 2007, ontwerpwaarden 4,3 en 2,3), uitkomst in liter per seconde per strekkende meter ---- */
  const golf = (h, voet = 0) => Math.max(.05, .4 * (h - voet));
  const periode = H => Math.sqrt(2 * Math.PI * H / (g * .04));
  function overslag(h, kruin, helling, H = golf(h)) {
    const R = kruin - h;
    if (R <= 0) return 1000 * (.6 * Math.sqrt(g * (-R) ** 3) + .2 * Math.sqrt(g * H ** 3));
    const tan = 1 / helling, xi = tan / Math.sqrt(.04), w = Math.sqrt(g * H ** 3);
    const breek = .067 / Math.sqrt(tan) * xi * Math.exp(-4.3 * R / H / xi), glad = .2 * Math.exp(-2.3 * R / H);
    return 1000 * w * Math.min(breek, glad);
  }
  /* Wat het binnentalud verdraagt: goede grasmat 5 l/s/m, slechte 0,1. Een steil talud verdraagt minder; die korting is een eigen vuistregel. */
  const verdraagt = d => (d.gras ? 5 : .1) * Math.min(1, Math.max(.05, (d.binnen - 1.2) / 1.8) ** 2);
  const BUITEN = 1.2; // golfhoogte die gras zonder steen aan de zeekant een storm lang volhoudt, grove vuistregel
  function houdt(d, s) {
    const rij = []; let achter = 0, voor = 0, bres = null, oorzaak = '', q1 = 0;
    for (let t = -18; t <= 18.001; t += .25) {
      const h = stormstand(t, s), q = overslag(h, d.kruin, d.buiten); q1 = Math.max(q1, q);
      if (bres === null) {
        achter += .25 * Math.min(40, Math.max(0, q / verdraagt(d) - 1));
        if (!d.steen) voor += .25 * Math.max(0, (golf(h) / BUITEN) ** 3 - 1);
        if (h > d.kruin + .1) { bres = t; oorzaak = 'overloop'; } else if (achter > 6) { bres = t; oorzaak = 'achter'; } else if (voor > 5) { bres = t; oorzaak = 'voor'; }
      }
      rij.push({ t, h, q, schade: Math.min(1, Math.max(achter / 6, voor / 5)) });
    }
    return { rij, bres, oorzaak, q: q1 };
  }
  const KRUIN = 3, LAND = -1;
  const breedte = d => KRUIN + d.kruin * d.buiten + (d.kruin - LAND) * d.binnen;
  const grond = d => KRUIN * (d.kruin - LAND / 2) + d.buiten * d.kruin ** 2 / 2 + d.binnen * (d.kruin - LAND) ** 2 / 2;

  /* ---- Hoe hoog is hoog genoeg: Van Dantzig 1956, miljoenen gulden van toen ---- */
  const VD = { a: 2.6, p0: .0038, V: 20000, I: 42, rente: .04, basis: 4.25 };
  const dijkkosten = h => VD.I * (h - VD.basis), risico = h => VD.p0 * Math.exp(-VD.a * (h - VD.basis)) * VD.V / VD.rente;
  const best = (V = VD.V) => VD.basis + Math.log(VD.a * VD.p0 * V / (VD.rente * VD.I)) / VD.a;

  /* ---- Rivier: Manning in een geul met uiterwaard. h is de waterhoogte boven de uiterwaard ---- */
  const HELLING = 1.1e-4, deel = (b, d, n) => d <= 0 ? 0 : b * d ** (5 / 3) * Math.sqrt(HELLING) / n;
  const voer = (h, o = {}) => deel(280, h + 8, .028) + deel(700 + (o.dijk ? 350 : 0) - (o.geul ? 150 : 0), h + (o.laag ? 1 : 0), .045) + (o.geul ? deel(150, h + 5, .03) : 0);
  function peil(Q, o) { let a = -8, b = 14; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; voer(m, o) < Q ? a = m : b = m; } return (a + b) / 2; }
  /* Piping volgens Bligh, met 0,3 keer de dikte van de kleilaag als aftrek */
  const piping = (verval, weg, C = 15, d = 3) => ({ nodig: Math.max(0, verval - .3 * d) * C, weg });

  /* ---- Maeslantkering: sluitingen per jaar bij zeespiegelstijging in meter (Deltares, tabel A.1) ---- */
  const SLUIT = [[.15, .11], [.28, .18], [.38, .28], [.44, .35], [.6, .67], [.82, 1.62], [.9, 2.21], [1.24, 8.83]];
  function sluitingen(z) {
    if (z < .15) z = .15; if (z > 1.24) return null;
    let i = 1; while (SLUIT[i][0] < z) i++; const [a, x] = SLUIT[i - 1], [b, y] = SLUIT[i];
    return x * (y / x) ** ((z - a) / (b - a));
  }

  const Water = { daling, veen, polder, opzet, getij, stormstand, top, herhaling, DECIMEER, golf, periode, overslag, verdraagt, houdt, breedte, grond, KRUIN, LAND, VD, dijkkosten, risico, best, voer, peil, piping, sluitingen };
  doel.Water = Water;

  if (typeof module !== 'undefined' && typeof process !== 'undefined' && process.argv[1] && process.argv[1].endsWith('model.js')) {
    const r = (n, d = 2) => n.toFixed(d), s53 = { wind: 27, getij: .81, later: 0 };
    console.log('Hoek van Holland 1953:', r(top(s53)[0]), 'gemeten 3,85');
    console.log('Van Dantzig, beste hoogte:', r(best()), 'gepubliceerd ongeveer 6,00');
    console.log('4 m en 5 m:', r(herhaling(4), 0), r(herhaling(5), 0), ' 1953:', r(herhaling(3.85), 0), ' decimeren per', r(DECIMEER), 'm');
    console.log('Veen, sloot 0,6 m:', r(daling(.6), 1), 'mm per jaar');
    console.log('Polder, 3 mm per dag:', [10, 20, 100, 365].map(d => d + 'd ' + r(polder(d, 3))).join('  '));
    const oud = { kruin: 4.6, buiten: 2.5, binnen: 1.5, gras: false, steen: true }, delta = { kruin: 8.5, buiten: 4, binnen: 3, gras: true, steen: true };
    const zwaar = { wind: 30, getij: 1.25, later: 0 };
    [['oude dijk, 1953', oud, s53], ['deltadijk, 1953', delta, s53], ['deltadijk, zwaar', delta, zwaar], ['deltadijk, zwaar +1 m', delta, { ...zwaar, zee: 1 }], ['zonder steen, zwaar', { ...delta, steen: false }, zwaar], ['zonder steen 1953', { ...delta, steen: false }, s53]].forEach(([n, d, s]) => { const u = houdt(d, s); console.log(n + ':', 'top', r(top(s)[0]), 'overslag', u.q.toPrecision(3), 'bres', u.bres, u.oorzaak, 'grond', r(grond(d), 0), 'breed', r(breedte(d), 0)); });
    for (const o of [{}, { geul: 1 }, { laag: 1 }, { dijk: 1 }, { geul: 1, dijk: 1 }]) console.log('rivier', JSON.stringify(o), [6000, 12000, 16000, 18000].map(q => r(peil(q * 2 / 3, o))).join(' '));
    console.log('sluitingen', [.1, .44, .6, .82, 1, 1.24].map(z => r(sluitingen(z))).join(' '));
  }
  if (typeof module !== 'undefined') module.exports = Water;
})(typeof window !== 'undefined' ? window : globalThis);
