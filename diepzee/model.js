/* Alle natuurkunde van de pagina, zonder browser, dus ook in Node na te rekenen: node -e "require('./model.js')". */
(function (wereld) {
  'use strict';
  const BODEM = 10935;
  // waterdruk in bar bovenop de luchtdruk. De tweede term is water dat door zijn eigen gewicht dichter wordt (1.126,8 bar gemeten op 10.928 m)
  const druk = d => 0.10085 * d * (1 + 2.05e-6 * d);
  const totaal = d => 1.013 + druk(d);
  const lijn = (tabel, x) => {
    if (x <= tabel[0][0]) return tabel[0][1];
    for (let i = 1; i < tabel.length; i++) if (x <= tabel[i][0]) { const [a, p] = tabel[i - 1], [b, q] = tabel[i]; return p + (q - p) * (x - a) / (b - a); }
    return tabel[tabel.length - 1][1];
  };
  // temperatuur boven de Challenger Deep. Onder 4.700 m wordt het weer iets warmer doordat het water wordt samengeperst
  const TEMP = [[0, 28.5], [60, 28], [120, 26], [200, 18], [300, 12], [500, 8], [700, 6], [1000, 4.3], [1500, 2.9], [2000, 2.2], [3000, 1.6], [4000, 1.47], [4700, 1.45], [6000, 1.6], [8390, 1.98], [8727, 2.04], [10935, 2.5]];
  const temp = d => lijn(TEMP, d);
  const licht = d => 10 ** (-d / 75);                       // helder zeewater: elke 75 meter tien keer zo weinig
  const gas = (v, van, naar) => v * totaal(van) / totaal(naar);   // Boyle
  // verzwakking per meter in het helderste oceaanwater (Jerlov, type I)
  const KLEUREN = [['violet', 425, .022, '#7a4be0'], ['blauw', 475, .018, '#2f7fe8'], ['groen', 525, .043, '#26b46a'], ['geel', 575, .089, '#f2c41c'], ['oranje', 600, .235, '#f58a2b'], ['rood', 650, .36, '#e23a2e']];
  const over = (k, d) => Math.exp(-k * d);
  const sneeuw = (d, b = .858) => d <= 100 ? 1 : (d / 100) ** -b;   // Martin, 1987
  // vis: opgeloste stoffen in het lichaam, in milliosmol per kilo. 350 aan de oppervlakte, 991 gemeten op 7.000 m, zee 1.100
  const ZEE = 1100, ZOUT = 305;
  const nodig = d => 45 + (991 - 350) / 7000 * d;
  const visgrens = (ZEE - ZOUT - 45) / ((991 - 350) / 7000);
  function vis(d, stof) {
    const binnen = ZOUT + stof;
    return { binnen, kort: stof < nodig(d) - 25, stijf: stof > nodig(d) + 130, vol: binnen > ZEE + 5, nodig: nodig(d) };
  }
  // kookpunt van zuiver water in graden bij een druk in bar (Wagner, IAPWS); boven 220,64 bar kookt water niet meer
  const verzadigd = t => { const T = t + 273.15, q = 1 - T / 647.096; return 220.64 * Math.exp(647.096 / T * (-7.85951783 * q + 1.84408259 * q ** 1.5 - 11.7866497 * q ** 3 + 22.6807411 * q ** 3.5 - 15.9618719 * q ** 4 + 1.80122502 * q ** 7.5)); };
  function kookpunt(bar) { if (bar >= 220.64) return Infinity; let a = 0, b = 373.94; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (verzadigd(m) < bar) a = m; else b = m; } return (a + b) / 2; }
  // holle bol onder druk van buiten, maten in mm, sterkte en stijfheid in MPa
  const STOF = { giet: { naam: 'Gietstaal', sterk: 250, stijf: 200000, dicht: 7850 }, staal: { naam: 'Gesmeed staal', sterk: 700, stijf: 205000, dicht: 7850 }, titaan: { naam: 'Titanium', sterk: 830, stijf: 114000, dicht: 4430 } };
  const diepteBij = bar => { let a = 0, b = 60000; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (druk(m) < bar) a = m; else b = m; } return (a + b) / 2; };
  function bol(binnen, wand, stof) {
    const s = STOF[stof], r = binnen / 2, R = r + wand, plet = 2 * s.sterk * Math.log(R / r), knik = .3 * 1.21 * s.stijf * (wand / (r + wand / 2)) ** 2;
    const massa = 4 / 3 * Math.PI * (R ** 3 - r ** 3) / 1e9 * s.dicht, water = 4 / 3 * Math.PI * R ** 3 / 1e9 * 1028;
    return { diepte: diepteBij(Math.min(plet, knik) * 10), hoe: plet < knik ? 'plet' : 'knik', plet, knik, massa, water };
  }
  // waar de laag met dieren hangt, per uur van de dag
  const zon = u => { const s = x => 1 / (1 + Math.exp(-x)); return s((u - 6) * 2.6) * s((18.5 - u) * 2.6); };
  const laag = u => 60 + 390 * zon(u);
  const M = { BODEM, druk, totaal, temp, licht, gas, KLEUREN, over, sneeuw, ZEE, ZOUT, nodig, visgrens, vis, kookpunt, STOF, bol, zon, laag, lijn };
  if (typeof module !== 'undefined') module.exports = M; else wereld.Model = M;
})(typeof window === 'undefined' ? globalThis : window);
