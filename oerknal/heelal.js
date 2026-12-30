/* Het rekenmodel van deze map: de uitdijing van het heelal volgens de vergelijking van Friedmann, zonder browser te gebruiken.
   Maten: Planck 2018 met BAO (arXiv 1807.06209). In te lezen in Node: require('./heelal.js'). */
(function () {
  'use strict';
  const C = 299792458, G = 6.6743e-11, KB = 1.380649e-23, HB = 1.054571817e-34, H = 6.62607015e-34, EV = 1.602176634e-19, MP = 1.67262192e-27, ME = 9.1093837e-31;
  const JAAR = 31557600, LJ = C * JAAR, MPC = 3.0856776e22, MEV = 1e6 * EV / KB; // MEV: temperatuur in kelvin die bij 1 MeV hoort
  const H0 = 67.66, OM = 0.3111, OB = 0.0490, T0 = 2.7255, STRAAL = 46.3e9; // straal van wat wij nu kunnen zien, in lichtjaar
  const h0 = H0 * 1000 / MPC, RHOC = 3 * h0 * h0 / (8 * Math.PI * G);

  /* Hoeveel soorten deeltjes meedoen in de hitte (g*), afgerond uit de gebruikelijke tabel. Tweede getal: energie, derde: entropie. */
  const SOORTEN = [[1e30, 106.75, 106.75], [3e5, 106.75, 106.75], [1e5, 97, 97], [1e4, 86.25, 86.25], [1e3, 74, 74], [300, 55, 55], [170, 32, 32], [130, 20, 20], [50, 13, 13], [10, 10.75, 10.75], [1, 10.6, 10.6], [0.3, 8.1, 8.2], [0.1, 4.4, 5], [0.03, 3.363, 3.909], [0, 3.363, 3.909]];
  function soorten(T, k) { const m = T / MEV; for (let i = 1; i < SOORTEN.length; i++) { const [m1, ...g1] = SOORTEN[i], [m0, ...g0] = SOORTEN[i - 1]; if (m >= m1) { if (!m1) return g1[k]; const f = Math.log(m / m1) / Math.log(m0 / m1); return g1[k] + f * (g0[k] - g1[k]); } } }
  const straling = T => soorten(T, 0) * Math.PI ** 2 / 30 * (KB * T) ** 4 / (HB ** 3 * C ** 5); // kilo per kubieke meter
  const schaal = T => Math.cbrt(3.909 / soorten(T, 1)) * T0 / T;                              // 1 is nu
  const RHOR = straling(T0), OL = 1 - OM - RHOR / RHOC;
  const tempo = T => { const a = schaal(T); return Math.sqrt(8 * Math.PI * G / 3 * (straling(T) + RHOC * (OM / a ** 3 + OL))); }; // H, per seconde

  /* tabel van heet naar koud: ln T, ln a, ln t */
  const TOP = 1e29, N = 6000, tab = []; let t = 0.5 / tempo(TOP);
  for (let i = 0; i <= N; i++) { const T = TOP * (T0 / TOP) ** (i / N), a = schaal(T); if (i) { const v = tab[i - 1]; t += (Math.log(a) - v.la) * (1 / v.H + 1 / tempo(T)) / 2; } tab.push({ lT: Math.log(T), la: Math.log(a), lt: Math.log(t), H: tempo(T) }); }
  const zoek = (sleutel, x) => { let l = 0, r = N; const op = tab[N][sleutel] > tab[0][sleutel]; while (r - l > 1) { const m = (l + r) >> 1; if (tab[m][sleutel] < x === op) l = m; else r = m; } const f = Math.max(0, Math.min(1, (x - tab[l][sleutel]) / (tab[r][sleutel] - tab[l][sleutel]))); return k => tab[l][k] + f * (tab[r][k] - tab[l][k]); };
  const bijTijd = s => { const f = zoek('lt', Math.log(s)); return { t: s, T: Math.exp(f('lT')), a: Math.exp(f('la')) }; };
  const bijWarmte = T => { const f = zoek('lT', Math.log(T)); return { t: Math.exp(f('lt')), T, a: Math.exp(f('la')) }; };

  /* welk deel van de elektronen vrij is, volgens de vergelijking van Saha voor waterstof */
  const ETA = 6.12e-10;
  function vrij(T, eta = ETA) { const ng = 2 * 1.2020569 / Math.PI ** 2 * (KB * T / (HB * C)) ** 3, S = (ME * KB * T / (2 * Math.PI * HB * HB)) ** 1.5 * Math.exp(-13.605693 * EV / (KB * T)) / (eta * 0.76 * ng); return S > 1e8 ? 1 : (-S + Math.sqrt(S * S + 4 * S)) / 2; }

  /* helium: neutronen vervallen tot de fusie begint. 0,158 is het deel dat na het bevriezen overblijft (Mukhanov) */
  const neutronen = s => 0.158 * Math.exp(-s / 878.4);

  /* straling van een lichaam met temperatuur T, in MJy/sr, bij golfgetal per cm */
  const gloed = (cm, T) => { const n = cm * 100 * C; return 2 * H * n ** 3 / C ** 2 / Math.expm1(H * n / (KB * T)) * 1e20; };

  /* een heelal met eigen maten: tijd t(a) in miljard jaar, vanaf a = 1 terug en vooruit */
  function eigen(om, ol, h = H0) {
    const u = 977.79 / h, or = 9.1e-5, ok = 1 - om - ol - or, E2 = a => or / a ** 4 + om / a ** 3 + ok / a ** 2 + ol;
    const stuk = (a0, a1, n) => { let s = 0; const d = (a1 - a0) / n; for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5) * d; s += d / (a * Math.sqrt(E2(a))); } return s * u; };
    const terug = []; let tt = 0, leeftijd = 0, stuit = false; for (let i = 0; i < 200; i++) { const a = (i + 1) / 200; if (E2(a) <= 0) stuit = true; }
    if (stuit) return { stuit };
    terug.push([0, 0]); for (let i = 0; i < 200; i++) { leeftijd += stuk(i / 200 + (i ? 0 : 1e-7), (i + 1) / 200, i ? 6 : 400); terug.push([leeftijd, (i + 1) / 200]); }
    const voor = []; let a = 1, keer = 0; tt = leeftijd;
    while (tt < leeftijd + 60 && a < 6) { const na = a * 1.004; if (E2(na) <= 0) { keer = tt; break; } tt += stuk(a, na, 2); a = na; voor.push([tt, a]); }
    if (keer) for (const [s, b] of [...voor].reverse().concat([...terug].reverse())) voor.push([2 * keer - s, b]);
    return { leeftijd, punten: terug.concat(voor), keer, eind: keer ? 2 * keer : 0 };
  }
  /* groei van klonten, 1 is nu */
  const groei = (() => { const E = a => Math.sqrt(OM / a ** 3 + OL), D = a => { let s = 0; const n = 400; for (let i = 0; i < n; i++) { const b = (i + 0.5) / n * a; s += a / n / (b * E(b)) ** 3; } return E(a) * s; }, d1 = D(1); return a => D(a) / d1; })();

  const uit = { C, G, KB, HB, EV, MP, JAAR, LJ, MPC, MEV, H0, OM, OB, OL, T0, STRAAL, ETA, bijTijd, bijWarmte, vrij, neutronen, gloed, eigen, groei, tempo };
  if (typeof module === 'object') module.exports = uit; else window.Heelal = uit;
})();
