/* Het rekenwerk van de klimaatpagina, zonder browser, dus ook in Node na te rekenen (node klimaat/model.js toetst alles).
   Eenheden: temperatuur in °C, stralingsforcering in W/m², uitstoot in miljard ton CO₂ per jaar, concentratie in ppm. */
(function () {
  'use strict';
  const SIGMA = 5.670374e-8, ZON = 1361, KELVIN = 273.15;

  /* HadCRUT5.2, wereldgemiddelde per jaar vanaf 1850, afwijking van 1961-1990 (Climatic Research Unit en Met Office). */
  const RUW = [-0.427,-0.258,-0.224,-0.264,-0.296,-0.294,-0.332,-0.483,-0.409,-0.296,-0.412,-0.468,-0.558,-0.385,-0.496,-0.395,-0.403,-0.400,-0.363,-0.320,-0.330,-0.376,-0.311,-0.323,-0.367,-0.368,-0.413,-0.084,0.008,-0.292,-0.305,-0.213,-0.273,-0.329,-0.475,-0.459,-0.410,-0.490,-0.375,-0.254,-0.503,-0.399,-0.508,-0.496,-0.479,-0.442,-0.279,-0.255,-0.474,-0.344,-0.230,-0.287,-0.437,-0.535,-0.597,-0.406,-0.315,-0.500,-0.508,-0.534,-0.524,-0.542,-0.478,-0.465,-0.261,-0.192,-0.422,-0.546,-0.428,-0.335,-0.307,-0.244,-0.340,-0.317,-0.311,-0.281,-0.122,-0.228,-0.211,-0.393,-0.172,-0.103,-0.147,-0.275,-0.126,-0.160,-0.124,0.029,0.031,0.021,0.147,0.032,-0.033,-0.032,0.099,-0.002,-0.136,-0.107,-0.142,-0.169,-0.255,-0.087,-0.003,0.064,-0.133,-0.216,-0.284,-0.055,-0.037,-0.065,-0.131,-0.026,-0.070,-0.039,-0.309,-0.208,-0.150,-0.123,-0.169,-0.032,-0.089,-0.207,-0.092,0.051,-0.168,-0.105,-0.209,0.108,0.008,0.092,0.196,0.251,0.034,0.224,0.050,0.052,0.098,0.244,0.284,0.182,0.363,0.343,0.129,0.170,0.237,0.380,0.281,0.425,0.582,0.328,0.336,0.493,0.547,0.548,0.472,0.611,0.577,0.596,0.470,0.600,0.685,0.542,0.582,0.629,0.678,0.829,0.936,0.848,0.764,0.899,0.927,0.778,0.812,1.119,1.187,1.073];
  const EERST = 1850, LAATST = EERST + RUW.length - 1, gem = r => r.reduce((a, b) => a + b, 0) / r.length;
  const nulpunt = gem(RUW.slice(0, 51)), GEMETEN = RUW.map(v => v - nulpunt);

  /* Stralingsforcering ten opzichte van 1750. Tot en met 2019: IPCC AR6, bijlage III, tabel AIII.3. 2025: Forster e.a. 2026.
     Kolommen: jaar, CO2, CH4, N2O, halogeen, O3, stratosferisch water, aerosol-straling, aerosol-wolken, landgebruik, totaal menselijk, zon.
     Wat het totaal meer is dan de som (roet op sneeuw, vliegtuigstrepen) telt bij de andere gassen mee. */
  const TABEL = [[1750,0,0,0,0,0,0,0,0,0,0,0.10],[1850,.14,.05,.01,0,.03,0,-.01,-.07,-.03,.13,.01],[1900,.35,.12,.03,0,.08,.01,-.06,-.29,-.08,.18,-.04],[1910,.41,.15,.04,0,.09,.01,-.10,-.42,-.10,.12,-.02],[1920,.50,.17,.05,0,.10,.02,-.10,-.43,-.11,.23,.01],[1930,.54,.20,.06,0,.12,.02,-.11,-.46,-.13,.26,.02],[1940,.62,.22,.06,0,.14,.02,-.15,-.52,-.14,.29,.04],[1950,.65,.24,.07,.01,.17,.02,-.15,-.55,-.14,.35,.06],[1960,.71,.29,.08,.03,.22,.03,-.25,-.73,-.17,.26,.09],[1970,.85,.36,.09,.08,.28,.03,-.38,-.92,-.18,.29,.08],[1980,1.09,.43,.11,.20,.33,.04,-.41,-1.04,-.18,.66,.11],[1990,1.33,.49,.13,.33,.36,.04,-.38,-1.05,-.19,1.17,.11],[2000,1.56,.51,.16,.37,.40,.05,-.30,-.92,-.19,1.74,.11],[2010,1.85,.52,.18,.39,.44,.05,-.27,-.99,-.20,2.10,-.01],[2015,2.01,.53,.20,.40,.47,.05,-.23,-.89,-.20,2.47,.03],[2019,2.16,.54,.21,.41,.47,.05,-.22,-.84,-.20,2.72,-.02],[2025,2.37,.57,.23,.41,.48,.05,-.20,-.76,-.19,3.10,.01]];
  /* Vijf grote uitbarstingen, jaargemiddelde forcering. Eigen, afgeronde benadering: de tabel hierboven slaat deze jaren over. */
  const VULKAAN = { 1883: -.8, 1884: -3.3, 1885: -1.5, 1886: -.7, 1902: -.5, 1903: -1.5, 1904: -.5, 1963: -.7, 1964: -1.8, 1965: -1.1, 1966: -.4, 1982: -1.2, 1983: -1.8, 1984: -.6, 1991: -1.4, 1992: -2.9, 1993: -1.3, 1994: -.4 };
  const tussen = (punten, x) => { // rechte lijn tussen punten [x, y]
    if (x <= punten[0][0]) return punten[0][1];
    for (let i = 1; i < punten.length; i++) if (x <= punten[i][0]) { const [a, p] = punten[i - 1], [b, q] = punten[i]; return p + (q - p) * (x - a) / (b - a); }
    return punten[punten.length - 1][1];
  };
  const kolom = f => TABEL.map(r => [r[0], f(r)]);
  const KOL = {
    co2: kolom(r => r[1]), aerosol: kolom(r => r[7] + r[8] + r[9]), zon: kolom(r => r[11] - .10),
    gassen: kolom(r => r[10] - r[1] - r[7] - r[8] - r[9]),
  };
  const OORZAKEN = ['co2', 'gassen', 'aerosol', 'zon', 'vulkaan'];
  const forcering = (naam, jaar) => naam === 'vulkaan' ? (VULKAAN[jaar] || 0) : tussen(KOL[naam], jaar);

  /* Twee lagen: de bovenste zeelaag met land en lucht (C) en de diepe oceaan (D). Waarden: IPCC AR6, hoofdstuk 7, supplement. */
  const F2 = 3.93, LAAG = { C: 8.1, D: 110, g: .62, e: 1.34 };
  function tweeLagen(F, ecs = 3, begin = [0, 0]) { // F: forcering per jaar; geeft per jaar de oppervlaktetemperatuur
    const l = F2 / ecs, n = 10; let [T, D] = begin, N = 0;
    const uit = [], staat = [];
    F.forEach(f => {
      let som = 0;
      for (let i = 0; i < n; i++) { const q = LAAG.g * (T - D); T += (f - l * T - LAAG.e * q) / LAAG.C / n; D += q / LAAG.D / n; som += T; }
      N = f - l * T - (LAAG.e - 1) * LAAG.g * (T - D);
      uit.push(som / n); staat.push([T, D, N]);
    });
    return { T: uit, staat };
  }
  const ALLES = { co2: 1, gassen: 1, aerosol: 1, zon: 1, vulkaan: 1 };
  function verleden(aan, ecs = 3) { // aan: { co2: true, ... }
    const J = []; for (let j = 1750; j <= LAATST; j++) J.push(j);
    const r = tweeLagen(J.map(j => OORZAKEN.reduce((s, o) => s + (aan[o] ? forcering(o, j) : 0), 0)), ecs);
    const T = r.T.slice(100), nul = gem(T.slice(0, 51));
    return { T: T.map(t => t - nul), nul, eind: r.staat[r.staat.length - 1] };
  }

  /* Koolstof: vier vaten naar Joos e.a. (2013). Zoals in het model FaIR (Smith e.a. 2018) lopen ze trager leeg naarmate zee en land
     meer hebben opgenomen en de aarde warmer is. Uitstoot 1850-2025 in GtC per jaar, zo gekozen dat de som klopt met het
     Global Carbon Budget 2026: 510 GtC fossiel en 245 GtC landgebruik. */
  const IRF = [[.2173, 1e6], [.2240, 394.4], [.2824, 36.54], [.2763, 4.304]], PPM = 2.124, CO2_0 = 278, GTC = 3.664, R = { r0: 31, rc: .0188, rt: 2.67 };
  const FOSSIEL = [[1850, .05], [1870, .15], [1900, .53], [1913, .94], [1920, .95], [1930, 1.05], [1940, 1.3], [1950, 1.6], [1960, 2.55], [1970, 4.0], [1980, 5.3], [1990, 6.2], [2000, 6.9], [2010, 9.1], [2019, 10.0], [2025, 10.45]];
  const LAND = [[1850, .75], [1900, 1.1], [1950, 1.8], [1960, 1.85], [1999, 1.75], [2010, 1.5], [2025, 1.25]];
  const uitstootVroeger = j => tussen(FOSSIEL, j) + tussen(LAND, j);
  const iirf = x => IRF.reduce((s, [a, t]) => s + a * x * t * (1 - Math.exp(-100 / (x * t))), 0);
  const rek = doel => { let l = .01, h = 60; for (let i = 0; i < 26; i++) { const m = Math.sqrt(l * h); if (iirf(m) < doel) l = m; else h = m; } return Math.sqrt(l * h); };
  // één jaar verder; staat: { vaten: GtC in de lucht, som: GtC uitgestoten }
  function koolstofJaar(st, e, T) {
    const lucht = st.vaten.reduce((x, y) => x + y, 0), x = rek(Math.min(97, R.r0 + R.rc * (st.som - lucht) + R.rt * T));
    return { som: st.som + e, vaten: st.vaten.map((v, i) => { const t = IRF[i][1] * x, d = Math.exp(-1 / t); return v * d + IRF[i][0] * e * t * (1 - d); }) };
  }
  const ppmVan = st => CO2_0 + st.vaten.reduce((x, y) => x + y, 0) / PPM;
  const forceringCO2 = ppm => F2 * Math.log2(ppm / CO2_0);

  /* De toekomst. pad: { begin, tempo (procent per jaar vanaf begin), methaan (procent minder in 2050), ecs }. Tot het begin blijft de uitstoot gelijk.
     Bij een daling telt een rechte lijn: tempo procent van de uitstoot van nu per jaar, tot nul. */
  const NU = 2026, E_NU = 43.3, EIND = 2100;
  function uitstoot(pad, j) {
    const n = Math.max(0, j - pad.begin), v = 1 + pad.tempo / 100 * n;
    return E_NU * Math.max(0, v);
  }
  let start;
  const vroeger = () => {
    if (start) return start;
    let st = { som: 0, vaten: [0, 0, 0, 0] }; const T = verleden(ALLES).T, ppm = T.map((t, i) => { st = koolstofJaar(st, uitstootVroeger(EERST + i), Math.max(0, t)); return ppmVan(st); });
    return (start = { st, ppm });
  };
  function toekomst(pad) {
    const ecs = pad.ecs || 3, v = vroeger(), J = [], E = [], ppm = [], F = [], T = [], h = verleden(ALLES, ecs), versch = 1.37 - h.T[h.T.length - 1]; // begin op 1,37 °C door de mens in 2025 (Forster e.a. 2026)
    const laatste = TABEL[TABEL.length - 1]; let ch4 = laatste[2] + .2, hal = laatste[4], st = v.st, laag = h.eind.slice(0, 2), t = 1.37, schuif = 1;
    const rest = laatste[10] - laatste[1] - laatste[2] - .2 - laatste[4] - laatste[7] - laatste[8];
    for (let j = NU; j <= EIND; j++) {
      const e = uitstoot(pad, j), m = 1 - (pad.methaan || 0) / 100 * Math.min(1, Math.max(0, (j - NU) / 24));
      st = koolstofJaar(st, e / GTC, t); if (j === NU) schuif = (427.7 - CO2_0) / (ppmVan(st) - CO2_0); // laat 2026 precies kloppen
      const p = CO2_0 + (ppmVan(st) - CO2_0) * schuif;
      ch4 += (m * .77 - ch4) / 11.8; hal *= .99;
      const f = forceringCO2(p) + (2.37 - forceringCO2(425.6)) + ch4 + hal + rest + (laatste[7] + laatste[8]) * (.2 + .8 * e / E_NU) + .01 - .10, r = tweeLagen([f], ecs, laag);
      laag = r.staat[0].slice(0, 2); t = r.T[0] - h.nul + versch;
      J.push(j); E.push(e); ppm.push(p); F.push(f); T.push(t);
    }
    let som = 0; return { J, E, ppm, F, T, totaal: E.map(e => som += e), schuif };
  }

  /* Een planeet zonder dwarsafmetingen: zon, weerkaatsing en broeikasgassen. */
  const evenwicht = (zon, alb, doorlaat = 1) => Math.pow(zon * (1 - alb) / 4 / SIGMA / doorlaat, .25) - KELVIN;
  const DOORLAAT = ZON * .71 / 4 / SIGMA / Math.pow(288.15, 4);
  /* IJs en weerkaatsing (naar Budyko en Sellers, 1969, zonder breedtegraden): 0,29 als er weinig ijs is, 0,62 als alles wit is. */
  const albedo = T => { const x = Math.min(1, Math.max(0, (T + 10) / 22)); return .62 - .33 * (1 - (1 - x) ** 2); };
  function ijsbal(zon, T) { for (let i = 0; i < 4000; i++) { const netto = ZON * zon * (1 - albedo(T)) / 4 - DOORLAAT * SIGMA * Math.pow(T + KELVIN, 4); T += netto * .05; if (Math.abs(netto) < 1e-4) break; } return T; }

  const uit = { SIGMA, ZON, F2, LAAG, EERST, LAATST, GEMETEN, OORZAKEN, forcering, tweeLagen, verleden, ALLES, forceringCO2, toekomst, uitstoot, evenwicht, DOORLAAT, albedo, ijsbal, NU, E_NU, EIND, CO2_0, vroeger, uitstootVroeger, gem };
  if (typeof window !== 'undefined') window.Klimaat = uit; else module.exports = uit;

  if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) {
    const nl = (n, d = 2) => n.toFixed(d), alles = ALLES;
    console.log('gemeten 2024, 2025 (WMO: 1,55 en 1,43; CRU 2025: 1,41):', nl(GEMETEN[174]), nl(GEMETEN[175]));
    const v = verleden(alles); console.log('model 2025 (Forster 1,37):', nl(v.T[175]), ' 2016-2025 (1,24):', nl(gem(v.T.slice(166))), ' onbalans (1,12):', nl(v.eind[2]));
    console.log('restfout alles', nl(Math.sqrt(gem(v.T.map((t, i) => (t - GEMETEN[i]) ** 2))), 3));
    OORZAKEN.forEach(o => { const w = verleden({ ...alles, [o]: 0 }); console.log('zonder', o, nl(w.T[175])); });
    console.log('alleen zon en vulkaan', nl(verleden({ zon: 1, vulkaan: 1 }).T[175]));
    const tcr = tweeLagen(Array.from({ length: 140 }, (_, i) => F2 * (i + .5) / 70)).T; console.log('TCR (1,8):', nl(gem(tcr.slice(60, 80))));
    let s = 0, l = 0; for (let j = 1850; j <= 2025; j++) { s += tussen(FOSSIEL, j); l += tussen(LAND, j); } console.log('som fossiel (510), land (245):', nl(s, 0), nl(l, 0));
    const p = vroeger().ppm; console.log('ppm 1960 (316,9), 1990 (354,5), 2025 (425,6):', nl(p[110], 1), nl(p[140], 1), nl(p[175], 1));
    [['gelijk', { begin: 2100, tempo: 0 }], ['+1%', { begin: 2026, tempo: 1 }], ['-1%', { begin: 2027, tempo: -1 }], ['nul in 2070', { begin: 2027, tempo: -100 / 43 }], ['nul in 2050', { begin: 2027, tempo: -100 / 23 }], ['idem, methaan half', { begin: 2027, tempo: -100 / 23, methaan: 50 }], ['meteen nul', { begin: 2026, tempo: -100 }]].forEach(([n, q]) => { const t = toekomst(q); console.log(n, '2050', nl(t.T[24]), '2100', nl(t.T[74]), 'top', nl(Math.max(...t.T)), 'ppm', nl(t.ppm[74], 0), 'som', nl(t.totaal[74], 0), 'F', nl(t.F[0]), nl(t.F[74])); });
    console.log('kaal, met weerkaatsing, met lucht:', nl(evenwicht(ZON, 0), 1), nl(evenwicht(ZON, .29), 1), nl(evenwicht(ZON, .29, DOORLAAT), 1));
    let T = 15; const r = []; for (let z = 1; z >= .8; z -= .01) { T = ijsbal(z, T); r.push(nl(z) + ':' + nl(T, 0)); } for (let z = .8; z <= 1.6; z += .02) { T = ijsbal(z, T); r.push(nl(z) + ':' + nl(T, 0)); } console.log(r.join(' '));
  }
})();
