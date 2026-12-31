/* Al het geluid van deze pagina wordt hier berekend: het liedje (vijf sporen), de bewerkingen en de meters. Geen opnames, geen bestanden.
   Alles werkt op Float32Array's van 48.000 getallen per seconde, zonder geluidskaart, zodat het ook in Node te controleren is.
   Het lied: 100 tellen per minuut, 8 maten van vier tellen, dus 19,2 seconden. Akkoorden: Am F C G, Am F G C. */
(function (wereld) {
  'use strict';
  const SR = 48000, TEL = 28800, MAAT = 4 * TEL, LANG = 8 * MAAT, PI2 = Math.PI * 2;
  const hz = midi => 440 * 2 ** ((midi - 69) / 12), db = x => 20 * Math.log10(Math.max(1e-9, x)), lin = d => 10 ** (d / 20), klem = (x, a, b) => Math.min(b, Math.max(a, x));
  // toeval dat elke keer hetzelfde uitvalt
  const dobbel = z => () => { z = (z + 0x6d2b79f5) | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 2147483648 - 1; };
  const erbij = (doel, bron, plek, sterk = 1) => { plek = Math.round(plek); for (let i = Math.max(0, -plek); i < bron.length && plek + i < doel.length; i++) doel[plek + i] += bron[i] * sterk; };

  /* ---- filters ---- */
  // tweede-ordefilter volgens het kookboek van Robert Bristow-Johnson; geeft [b0 b1 b2 a1 a2]
  function filter(soort, f, { q = 0.7071, g = 0, sr = SR } = {}) {
    const w = PI2 * f / sr, c = Math.cos(w), s = Math.sin(w), A = 10 ** (g / 40), al = s / (2 * q); let b0, b1, b2, a0, a1, a2;
    if (soort === 'hoog') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (soort === 'laag') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (soort === 'band') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (soort === 'bult') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
    else { const p = soort === 'plank-laag' ? 1 : -1, sq = 2 * Math.sqrt(A) * (s / 2 * Math.SQRT2);
      b0 = A * ((A + 1) - p * (A - 1) * c + sq); b1 = p * 2 * A * ((A - 1) - p * (A + 1) * c); b2 = A * ((A + 1) - p * (A - 1) * c - sq);
      a0 = (A + 1) + p * (A - 1) * c + sq; a1 = -p * 2 * ((A - 1) + p * (A + 1) * c); a2 = (A + 1) + p * (A - 1) * c - sq; }
    return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
  }
  function zeef(x, [b0, b1, b2, a1, a2]) { const y = new Float32Array(x.length); let p = 0, q = 0; for (let i = 0; i < x.length; i++) { const v = x[i], u = b0 * v + p; p = b1 * v - a1 * u + q; q = b2 * v - a2 * u; y[i] = u; } return y; }
  // hoeveel decibel een filter bij frequentie f optelt of weghaalt
  function reactie([b0, b1, b2, a1, a2], f, sr = SR) { const w = PI2 * f / sr, c = Math.cos(w), s = Math.sin(w), c2 = Math.cos(2 * w), s2 = Math.sin(2 * w), h = (x, y) => x * x + y * y; return 10 * Math.log10(h(b0 + b1 * c + b2 * c2, b1 * s + b2 * s2) / h(1 + a1 * c + a2 * c2, a1 * s + a2 * s2)); }

  /* ---- de instrumenten ---- */
  const tik = {};
  function slag(soort) {
    if (tik[soort]) return tik[soort];
    const n = Math.round(SR * { kick: 0.36, snare: 0.26, hat: 0.07, open: 0.3, clap: 0.24 }[soort]), uit = new Float32Array(n), r = dobbel(soort.length * 71 + soort.charCodeAt(0)); let fase = 0;
    if (soort === 'kick') for (let i = 0; i < n; i++) { const t = i / SR; fase += PI2 * (48 + 130 * Math.exp(-t * 38)) / SR; uit[i] = Math.sin(fase) * Math.exp(-t * 9.5) * Math.min(1, (n - i) / 900) * 0.95 + r() * Math.exp(-t * 420) * 0.35; }
    else {
      const ruis = new Float32Array(n).map(r);
      if (soort === 'snare') { const a = zeef(zeef(ruis, filter('hoog', 900)), filter('laag', 9000)); for (let i = 0; i < n; i++) { const t = i / SR; uit[i] = a[i] * Math.exp(-t * 19) * 0.62 + (Math.sin(PI2 * 186 * t) + 0.5 * Math.sin(PI2 * 331 * t)) * Math.exp(-t * 26) * 0.42; } }
      else if (soort === 'clap') { const a = zeef(ruis, filter('band', 1500, { q: 1.1 })); for (let i = 0; i < n; i++) { const t = i / SR; let e = Math.exp(-Math.max(0, t - 0.03) * 26); if (t < 0.03) e = Math.exp(-(t % 0.01) * 220); uit[i] = a[i] * e * 1.3; } }
      else { const a = zeef(zeef(ruis, filter('hoog', 7200)), filter('hoog', 6500)), v = soort === 'open' ? 11 : 62; for (let i = 0; i < n; i++) uit[i] = a[i] * Math.exp(-i / SR * v) * 0.6; }
      for (let i = 0; i < 300; i++) uit[n - 1 - i] *= i / 300;
    }
    return tik[soort] = uit;
  }
  // slagen: [tel, soort, sterkte, hoeveel milliseconde ernaast]
  function drums(slagen, lang, strak = 1) { const uit = new Float32Array(lang); for (const [t, s, v = 1, ms = 0] of slagen) erbij(uit, slag(s), t * TEL + ms * (1 - strak) * SR / 1000, v * 0.5); return uit; }

  // noten: [tel, lengte in tellen, midi, sterkte, ms]
  function bas(noten, lang, strak = 1) {
    const uit = new Float32Array(lang);
    for (const [t, d, m, v = 1, ms = 0] of noten) {
      const n = Math.round(d * TEL * 0.94), a = new Float32Array(n), f = hz(m); let l1 = 0, l2 = 0;
      for (let i = 0; i < n; i++) { const s = i / SR, p = f * s % 1; let z = 0; for (let k = 1; k <= 9; k++) z += Math.sin(PI2 * k * p) / k * (k % 2 ? 1 : 0.6);
        const kn = 0.035 + 0.13 * Math.exp(-s * 9); l1 += kn * (z - l1); l2 += kn * (l1 - l2); a[i] = l2 * Math.min(1, i / 260) * Math.min(1, (n - i) / 900) * Math.exp(-s * 0.9) * 0.186; }
      erbij(uit, a, t * TEL + ms * (1 - strak) * SR / 1000, v);
    }
    return uit;
  }

  // een getokkelde snaar volgens Karplus en Strong: een plukje ruis dat rondloopt en elke ronde iets doffer wordt
  const snaren = {};
  function snaar(m, duur) {
    const sleutel = m + '/' + duur; if (snaren[sleutel]) return snaren[sleutel];
    const n = Math.round(duur * SR), uit = new Float32Array(n), T = SR / hz(m) - 0.5, N = Math.floor(T), fr = T - N, C = (1 - fr) / (1 + fr), buf = new Float32Array(N), r = dobbel(m * 13); let l = 0, vx = 0, vy = 0;
    for (let i = 0; i < N; i++) { l += 0.42 * (r() - l); buf[i] = l; }
    let j = 0, vorig = 0; for (let i = 0; i < n; i++) { const x = buf[j]; uit[i] = x * Math.min(1, (n - i) / 700); const g = 0.996 * 0.5 * (x + vorig); vorig = x; const y = C * g + vx - C * vy; vx = g; vy = y; buf[j] = y; j = (j + 1) % N; }
    return snaren[sleutel] = uit;
  }
  // aanslagen: [tel, lengte, [midi's], sterkte, ms, op of neer]
  function gitaar(aanslagen, lang, strak = 1) {
    const uit = new Float32Array(lang);
    for (const [t, d, ak, v = 1, ms = 0, op] of aanslagen) (op ? [...ak].reverse() : ak).forEach((m, k) => erbij(uit, snaar(m, d * 0.6), t * TEL + k * 420 + ms * (1 - strak) * SR / 1000, v * 0.23));
    return zeef(uit, filter('bult', 190, { q: 0.8, g: 5 }));
  }

  // een elektrische piano: een toon die een andere toon laat trillen
  function toetsen(akkoorden, lang) {
    const uit = new Float32Array(lang);
    for (const [t, d, ak, v = 1] of akkoorden) for (const m of ak) {
      const n = Math.round(d * TEL * 0.98), f = hz(m), a = new Float32Array(n);
      for (let i = 0; i < n; i++) { const s = i / SR; a[i] = Math.sin(PI2 * f * s + (0.5 + 1.5 * Math.exp(-s * 5)) * Math.sin(PI2 * f * s * 2.001) * 0.5) * Math.exp(-s * 0.85) * (1 + 0.13 * Math.sin(PI2 * 4.6 * s)) * Math.min(1, i / 400) * Math.min(1, (n - i) / 2400) * 0.09; }
      erbij(uit, a, t * TEL, v);
    }
    return uit;
  }

  /* Een nagemaakte zangstem. Een zaagtand doet de stembanden na, vijf resonanties de mond- en keelholte (de formanten).
     noten: [tel, lengte, midi, klinker, begin]. fout: { cents, ms, hard } per noot. toon: 0 = zoals gezongen, 0,7 = alle noten raak, 1 = ook geen glijden en trillen meer. */
  const KLANK = { a: [820, 1250, 2750], o: [510, 930, 2650], e: [540, 1850, 2550], i: [330, 2500, 3200], u: [380, 860, 2550] }, BREED = [85, 95, 130, 220, 320];
  function zang(noten, lang, { cents = [], ms = [], hard = [], toon = 0, adem = 1, zaad = 5 } = {}) {
    const uit = new Float32Array(lang), r = dobbel(zaad), raak = 1 - Math.min(1, toon / 0.7), los = 1 - Math.max(0, (toon - 0.7) / 0.3), nn = noten.map(([t, d, m, k, b], i) => ({ s: t * TEL + (ms[i] || 0) * SR / 1000, n: d * TEL, m: m + (cents[i] || 0) / 100 * raak, k: KLANK[k], b, v: hard[i] ?? 1 }));
    let fase = 0, hoogte = nn[0].m, amp = 0, zacht = 0, drift = 0, ruisHoog = 0, vorigRuis = 0; const y1 = new Float64Array(5), y2 = new Float64Array(5), vorm = [...nn[0].k, 3900, 4900], B = new Float64Array(5), C = new Float64Array(5), A = new Float64Array(5); let j = -1;
    for (let i = 0; i < lang; i++) {
      while (j + 1 < nn.length && i >= nn[j + 1].s) j++;
      const nt = nn[Math.max(0, j)], sinds = (i - nt.s) / SR, over = (nt.s + nt.n - i) / SR, aan = j >= 0 && over > 0;
      // glijden naar de noot, trillen als de noot langer duurt
      hoogte += (nt.m - hoogte) * (1 - Math.exp(-1 / (SR * (0.002 + 0.026 * los)))); if (i % 64 === 0) drift = drift * 0.985 + r() * 0.02;
      const tril = klem((sinds - 0.28) * 3, 0, 1) * 0.3 * Math.sin(PI2 * 5.4 * i / SR) * los, f0 = hz(hoogte + tril + drift * los);
      const mede = nt.b === 's' ? 0.09 : nt.b ? 0.06 : 0, doel = aan ? nt.v * (nt.b && sinds < mede ? (nt.b === 's' ? 0 : 0.3) : 1) * klem(over / 0.09, 0, 1) : 0;
      amp += (doel - amp) * (doel > amp ? 0.0012 : 0.0008);
      if (i % 32 === 0) { const mond = nt.b && sinds < mede ? [300, nt.b === 'l' ? 1100 : 1600, 2500] : nt.k; for (let k = 0; k < 5; k++) { const d = k < 3 ? mond[k] : [0, 0, 0, 3900, 4900][k]; vorm[k] += (d - vorm[k]) * 0.035; const f = k === 0 ? Math.max(vorm[0], f0 * 1.04) : vorm[k]; C[k] = -Math.exp(-PI2 * BREED[k] / SR); B[k] = 2 * Math.exp(-Math.PI * BREED[k] / SR) * Math.cos(PI2 * f / SR); A[k] = 1 - B[k] - C[k]; } }
      const dt = f0 / SR; fase += dt; if (fase >= 1) fase -= 1;
      let z = 2 * fase - 1; if (fase < dt) { const q = fase / dt; z -= q + q - q * q - 1; } else if (fase > 1 - dt) { const q = (fase - 1) / dt; z -= q * q + q + q + 1; }
      const ruis = r(); zacht += 0.35 * (-z - zacht); let x = (zacht + ruis * 0.05 * adem) * amp;
      for (let k = 0; k < 5; k++) { const y = A[k] * x + B[k] * y1[k] + C[k] * y2[k]; y2[k] = y1[k]; y1[k] = y; x = y; }
      ruisHoog = ruis - vorigRuis; vorigRuis = ruis;
      uit[i] = x * 0.034 + (aan && nt.b === 's' && sinds < 0.09 ? ruisHoog * 0.025 * Math.sin(Math.PI * sinds / 0.09) * nt.v : 0);
    }
    return uit;
  }

  /* ---- het liedje ---- */
  const AK = { Am: [45, 52, 57, 60, 64], F: [41, 48, 53, 57, 60], C: [48, 52, 55, 60, 64], G: [43, 50, 55, 59, 62] }, LIED = ['Am', 'F', 'C', 'G', 'Am', 'F', 'G', 'C'], GROND = { Am: 33, F: 29, C: 36, G: 31 }, HAND = { Am: [57, 60, 64, 67], F: [57, 60, 65, 69], C: [55, 60, 64, 67], G: [55, 59, 62, 67] };
  const r1 = dobbel(42), scheef = (m, s) => Math.round(m + r1() * s);
  const SLAGEN = [], BAS = [], GIT = [], TOETS = [];
  LIED.forEach((ak, m) => {
    const t = m * 4;
    [[0, 1], [1.5, 0.7], [2, 0.95], ...(m % 2 ? [[3.5, 0.6]] : [])].forEach(([p, v]) => SLAGEN.push([t + p, 'kick', v, p ? scheef(-8, 34) : scheef(0, 14)]));
    [1, 3].forEach(p => SLAGEN.push([t + p, 'snare', 0.85 + r1() * 0.1, scheef(38, 24)]));
    for (let k = 0; k < 8; k++) SLAGEN.push([t + k / 2, k === 7 && m % 4 === 3 ? 'open' : 'hat', k % 2 ? 0.42 : 0.7, scheef(6, 32)]);
    if (m === 7) [3.25, 3.5, 3.75].forEach((p, i) => SLAGEN.push([t + p, 'snare', 0.4 + i * 0.15, scheef(20, 26)]));
    [[0, 1.4], [1.5, 0.5], [2, 0.9], [3, 0.5], [3.5, 0.5, 7]].forEach(([p, d, op = 0]) => BAS.push([t + p, d, GROND[ak] + op, 1 - r1() * 0.12, scheef(22, 30)]));
    [[0, 1, 1], [1, 0.5, 0.55], [1.5, 0.75, 0.8, 1], [2.5, 0.5, 0.7, 1], [3, 0.5, 0.75], [3.5, 0.5, 0.5, 1]].forEach(([p, d, v, op]) => GIT.push([t + p, d, AK[ak], v, scheef(-14, 28), op]));
    TOETS.push([t, 3.9, HAND[ak], 1]);
  });
  const ZIN = [
    [[0, 1, 72, 'a', 'd'], [1, 0.5, 71, 'o', 'l'], [1.5, 1, 69, 'e', 'n'], [2.5, 1, 67, 'o', 'd'], [4, 1.5, 69, 'a', 'l'], [5.5, 0.5, 67, 'e', 'd'], [6, 1.5, 65, 'o', 'n']],
    [[0, 1, 64, 'o', 'd'], [1, 0.5, 67, 'e', 'l'], [1.5, 1.5, 67, 'a', 'n'], [3, 0.5, 69, 'i', 's'], [3.5, 0.5, 67, 'e', 'd'], [4, 2.5, 62, 'u', 'l']],
    [[0, 1, 72, 'a', 'd'], [1, 0.5, 74, 'o', 'l'], [1.5, 1, 76, 'a', 'n'], [2.5, 1, 74, 'e', 'd'], [4, 1.5, 72, 'a', 'l'], [5.5, 0.5, 69, 'e', 's'], [6, 1.5, 69, 'o', 'n']],
    [[0, 1, 71, 'a', 'd'], [1, 0.5, 69, 'o', 'l'], [1.5, 1.5, 67, 'e', 'n'], [3, 0.5, 69, 'i', 's'], [3.5, 0.5, 71, 'e', 'd'], [4, 3, 72, 'a', 'l']],
  ];
  /* Drie takes van vier zinnen. Elke take heeft zwakke en sterke zinnen; geen enkele is van begin tot eind goed.
     oordeel: 2 = goed, 1 = te redden, 0 = niet te gebruiken */
  const TAKES = [
    [{ cents: [6, -8, 5, -10, 4, 8, -6], hard: [1, 0.9, 1, 0.75, 1, 0.8, 0.9], oordeel: 2, zin: 'Zuiver en rustig. Bruikbaar.' },
      { cents: [-55, -60, -72, -50, -62, -80], hard: [1, 0.8, 0.9, 0.7, 0.7, 0.8], oordeel: 1, zin: 'Alles een stukje te laag. Te corrigeren, maar het klinkt mat.' },
      { cents: [0, -20, -95, -60, 10, 0, -15], hard: [1, 1, 1.25, 1, 0.9, 0.7, 0.9], breuk: 2, oordeel: 0, zin: 'Op de hoogste noot slaat de stem over.' },
      { cents: [10, -14, 8, 0, -9, 6], hard: [0.55, 0.5, 0.6, 0.45, 0.5, 0.6], ms: [120, 150, 170, 140, 160, 90], oordeel: 1, zin: 'Zuiver, maar te laat en te zacht. Op weg naar het eind is de energie weg.' }],
    [{ cents: [-30, 40, -45, 35, -50, 30, -40], hard: [1, 0.7, 1, 0.6, 1.1, 0.8, 0.7], oordeel: 1, zin: 'Zwalkt om de noten heen.' },
      { cents: [8, -6, 10, 12, -8, 5], hard: [1, 0.85, 1.1, 0.85, 0.8, 1], oordeel: 2, zin: 'Raak, en de lange laatste noot blijft staan.' },
      { cents: [12, -10, 15, 10, -8, 6, 5], hard: [1, 0.9, 1.05, 0.9, 1, 0.8, 0.9], bons: 3.1, oordeel: 0, zin: 'Mooi gezongen, maar iemand stoot tegen de microfoonstandaard en dat hoor je.' },
      { cents: [-18, 25, -30, 40, 35, -28], hard: [1, 0.8, 1, 0.8, 0.8, 1.05], oordeel: 1, zin: 'Vol overtuiging, een paar noten naast de toon. Dat is te corrigeren.' }],
    [{ cents: [5, 9, -4, 8, -7, 5, 9], hard: [0.6, 0.5, 0.65, 0.5, 0.6, 0.5, 0.5], ms: [-90, -70, -80, -60, -85, -60, -70], oordeel: 1, zin: 'Zuiver, maar steeds te vroeg.' },
      { cents: [15, -20, 25, 0, 10, -60], hard: [1.1, 1, 1.1, 0.8, 0.9, 0.7], bons: 5.2, oordeel: 0, zin: 'Goed op weg, tot de bons halverwege de laatste noot.' },
      { cents: [18, -12, 22, 14, -10, 12, -8], hard: [1.05, 0.95, 1.2, 1, 1, 0.8, 0.95], oordeel: 2, zin: 'De hoogste noot komt er zuiver en krachtig uit. Dit is de beste van de drie.' },
      { cents: [4, -5, 6, 8, -4, 3], hard: [0.95, 0.8, 1, 0.8, 0.9, 1.05], oordeel: 2, zin: 'Zuiver, op tijd, en het eind blijft staan.' }],
  ];
  const zinnen = {};
  function zin(take, z, toon = 0) {
    toon = Math.round(toon * 20) / 20; const sleutel = [take, z, toon].join(); if (zinnen[sleutel]) return zinnen[sleutel];
    const T = TAKES[take][z], c = [...T.cents], u = zang(ZIN[z], 2 * MAAT, { cents: c, ms: T.ms, hard: T.hard, toon, zaad: take * 10 + z + 1 });
    if (T.breuk !== undefined) { const [t, d] = ZIN[z][T.breuk], a = Math.round((t + 0.25) * TEL), n = Math.round(d * TEL * 0.45); for (let i = 0; i < n; i++) u[a + i] *= 0.35 + 0.65 * Math.abs(Math.sin(i / 210 + Math.sin(i / 900) * 3)); }
    if (T.bons !== undefined) { const a = Math.round(T.bons * TEL); for (let i = 0; i < 9000; i++) u[a + i] += Math.sin(PI2 * (62 + 40 * Math.exp(-i / 900)) * i / SR) * Math.exp(-i / 2200) * 0.4; }
    if (Object.keys(zinnen).length > 60) for (const k in zinnen) delete zinnen[k];
    return zinnen[sleutel] = u;
  }
  function zangspoor(keuze, toon) { const uit = new Float32Array(LANG); keuze.forEach((t, z) => erbij(uit, zin(t, z, toon), z * 2 * MAAT)); const r = dobbel(9); for (let i = 0; i < LANG; i++) uit[i] = uit[i] * 1.1 + r() * 0.0008; return uit; }
  const SPOREN = { drums: ['Drums', '#ff8a3d'], bas: ['Bas', '#4a86ff'], gitaar: ['Gitaar', '#ffc62e'], toetsen: ['Toetsen', '#a06bf2'], zang: ['Zang', '#f4518a'], eigen: ['Jouw spoor', '#17b8a6'] };
  const maak = { drums: s => drums(SLAGEN, LANG, s), bas: s => bas(BAS, LANG, s), gitaar: s => gitaar(GIT, LANG, s), toetsen: () => toetsen(TOETS, LANG) };

  /* ---- bewerken ---- */
  // Compressor: boven de drempel telt elke decibel nog maar voor 1/ratio mee. winst = wat er na afloop weer bij komt.
  const kromme = (L, drempel, ratio, knie = 6) => { const o = L - drempel; return 2 * o < -knie ? L : 2 * Math.abs(o) <= knie ? L + (1 / ratio - 1) * (o + knie / 2) ** 2 / (2 * knie) : drempel + o / ratio; };
  function compressor(x, { drempel = -20, ratio = 4, aan = 8, uit = 120, winst = 0 } = {}) {
    const y = new Float32Array(x.length), a = Math.exp(-1 / (aan * SR / 1000)), b = Math.exp(-1 / (uit * SR / 1000)); let g = 0, meest = 0, top = 0;
    for (let i = 0; i < x.length; i++) { top = Math.max(Math.abs(x[i]), top * 0.9993); if (i % 8 === 0) { const L = db(top), d = kromme(L, drempel, ratio) - L, k = d < g ? a ** 8 : b ** 8; g = k * g + (1 - k) * d; if (g < meest) meest = g; } y[i] = x[i] * lin(g + winst); }
    y.meest = meest; return y;
  }
  // Limiter: kijkt 5 ms vooruit en duwt elke piek onder het plafond. Werkt op links en rechts tegelijk.
  function limiter(L, R, winst, plafond = -1) {
    const n = L.length, W = 240, P = lin(plafond), G = lin(winst), nodig = new Float32Array(n + W), l = new Float32Array(n), r = new Float32Array(n), rem = Math.exp(-1 / (0.07 * SR));
    for (let i = 0; i < n; i++) nodig[i] = Math.min(1, P / Math.max(1e-9, Math.max(Math.abs(L[i]), Math.abs(R[i])) * G)); nodig.fill(1, n);
    // laagste waarde in het venster vooruit (rij met alleen dalende kandidaten), dan loslaten, dan gemiddeld over hetzelfde venster
    const rij = new Int32Array(n + W); let kop = 0, staart = 0, g = 1, som = W, diepst = 1; const vorig = new Float32Array(W).fill(1);
    for (let i = 0; i < n + W; i++) {
      while (staart > kop && nodig[rij[staart - 1]] >= nodig[i]) staart--; rij[staart++] = i; const u = i - W; if (u < 0) continue; while (rij[kop] < u) kop++;
      const m = nodig[rij[kop]]; g = m < g ? m : 1 - (1 - g) * rem; if (g > m) g = m; som += g - vorig[u % W]; vorig[u % W] = g; const v = Math.min(som / W, nodig[u]); if (v < diepst) diepst = v; l[u] = L[u] * G * v; r[u] = R[u] * G * v;
    }
    return { l, r, meest: db(diepst) };
  }
  // tijd rekken zonder de toonhoogte te veranderen (WSOLA): stukjes van 40 ms, telkens zo geschoven dat de golven op elkaar aansluiten
  function rek(x, factor, lang = Math.round(x.length * factor)) {
    const N = 1920, H = N / 2, Z = 480, y = new Float32Array(lang + N), n = x.length, w = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(PI2 * i / N)), lees = i => x[((i % n) + n) % n]; let vorig = 0;
    for (let k = 0; k * H < lang; k++) { const doel = Math.round(k * H / factor); let beste = doel;
      if (k) { let top = -Infinity; for (let s = -Z; s <= Z; s += 8) { let c = 0; for (let i = 0; i < H; i += 8) c += lees(vorig + H + i) * lees(doel + s + i); if (c > top) { top = c; beste = doel + s; } } let b2 = beste; top = -Infinity; for (let s = -7; s <= 7; s++) { let c = 0; for (let i = 0; i < H; i += 4) c += lees(vorig + H + i) * lees(beste + s + i); if (c > top) { top = c; b2 = beste + s; } } beste = b2; }
      for (let i = 0; i < N; i++) y[k * H + i] += lees(beste + i) * (k === 0 && i < H ? 1 : w[i]); vorig = beste; }
    return y.slice(0, lang);
  }
  // een ruimte: ruis die in `tijd` seconden 60 decibel wegsterft, links en rechts verschillend
  function ruimte(tijd, zaad = 3, vooraf = 0.012) { const n = Math.round(SR * Math.min(4, tijd * 1.1 + vooraf)), a = Math.round(vooraf * SR); return [0, 1].map(k => { const r = dobbel(zaad + k * 100), u = new Float32Array(n); let l = 0, e = 0; for (let i = a; i < n; i++) { const t = (i - a) / SR; l += (0.75 - 0.5 * Math.min(1, t / tijd)) * (r() - l); u[i] = l * 10 ** (-3 * t / tijd); e += u[i] * u[i]; } const s = 1 / Math.sqrt(e); return u.map(v => v * s); }); }

  /* ---- meten ---- */
  const K1 = [1.53512485958697, -2.69169619, 1.19839281085285, -1.69065929318241, 0.73248077421585], K2 = [1, -2, 1, -1.99004745483398, 0.99007225036621];
  // luidheid volgens ITU-R BS.1770: filter dat het oor nadoet, blokken van 0,4 s, stille stukken tellen niet mee
  function luidheid(kanalen) {
    const n = kanalen[0].length, H = SR / 10, stuk = new Float64Array(Math.floor(n / H)); for (const k of kanalen) { const y = zeef(zeef(k, K1), K2); for (let b = 0; b < stuk.length; b++) { let s = 0; for (let i = b * H; i < (b + 1) * H; i++) s += y[i] * y[i]; stuk[b] += s / H; } }
    const blok = []; for (let b = 0; b + 4 <= stuk.length; b++) blok.push((stuk[b] + stuk[b + 1] + stuk[b + 2] + stuk[b + 3]) / 4);
    const L = z => -0.691 + 10 * Math.log10(z), gem = a => a.reduce((s, v) => s + v, 0) / a.length, een = blok.filter(z => z > 0 && L(z) > -70); if (!een.length) return -Infinity; const grens = L(gem(een)) - 10; return L(gem(een.filter(z => L(z) > grens)));
  }
  const piek = kanalen => { let p = 0; for (const k of kanalen) for (let i = 0; i < k.length; i++) { const a = Math.abs(k[i]); if (a > p) p = a; } return db(p); };
  // de echte piek ligt soms tussen twee meetpunten in: reken er drie tussenpunten bij uit
  const SINC = [0.25, 0.5, 0.75].map(d => Array.from({ length: 24 }, (_, k) => { const t = k - 11 - d; return Math.sin(Math.PI * t) / (Math.PI * t) * (0.5 + 0.5 * Math.cos(Math.PI * t / 12.5)); }));
  function echtePiek(kanalen) { let p = 0; for (const k of kanalen) { let top = 0; for (let i = 0; i < k.length; i++) top = Math.max(top, Math.abs(k[i])); p = Math.max(p, top); for (let i = 11; i < k.length - 13; i++) if (Math.abs(k[i]) > top * 0.6) for (const s of SINC) { let v = 0; for (let j = 0; j < 24; j++) v += k[i - 11 + j] * s[j]; if (Math.abs(v) > p) p = Math.abs(v); } } return db(p); }
  function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let l = 2; l <= n; l <<= 1) { const h = l / 2, w = -PI2 / l; for (let k = 0; k < h; k++) { const c = Math.cos(w * k), s = Math.sin(w * k); for (let i = k; i < n; i += l) { const a = re[i + h] * c - im[i + h] * s, b = re[i + h] * s + im[i + h] * c; re[i + h] = re[i] - a; im[i + h] = im[i] - b; re[i] += a; im[i] += b; } } } }
  // energie per derde octaaf, van 40 Hz tot 16 kHz, in decibel
  const BANDEN = Array.from({ length: 27 }, (_, i) => 40 * 2 ** (i / 3));
  function spectrum(x) { const N = 8192, som = new Float64Array(N / 2); let m = 0; for (let a = 0; a + N <= x.length; a += N * 2) { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = x[a + i] * (0.5 - 0.5 * Math.cos(PI2 * i / N)); fft(re, im); for (let i = 0; i < N / 2; i++) som[i] += re[i] * re[i] + im[i] * im[i]; m++; }
    return BANDEN.map(f => { const a = Math.max(1, Math.floor(f * 2 ** (-1 / 6) * N / SR)), b = Math.max(a + 1, Math.ceil(f * 2 ** (1 / 6) * N / SR)); let s = 0; for (let i = a; i < b; i++) s += som[i]; return 10 * Math.log10(s / m / (N * N / 8) / 2 + 1e-12); }); }
  // toonhoogte met autocorrelatie: bij welke verschuiving lijkt de golf het meest op zichzelf
  function toonhoogte(x, a, W = 2048) { const uit = []; let e0 = 0; for (let i = 0; i < W; i++) e0 += x[a + i] ** 2; for (let t = 60; t <= 600; t++) { let c = 0, e = 0; for (let i = 0; i < W; i++) { c += x[a + i] * x[a + i + t]; e += x[a + i + t] ** 2; } uit.push(c / Math.sqrt(e0 * e + 1e-12)); }
    const top = Math.max(...uit); let k = uit.findIndex((v, i) => i > 0 && v > top * 0.9 && v >= uit[i - 1] && v >= (uit[i + 1] ?? -1)); if (k < 1) k = 1; const [p, q, s] = [uit[k - 1], uit[k], uit[k + 1] ?? uit[k]], d = (p - s) / (2 * (p - 2 * q + s) || 1); return { reeks: uit, tau: 60 + k + d, f: SR / (60 + k + d) }; }
  // hoogste uitslag per kolom, voor een golfvorm in beeld
  const golf = (x, kolommen, a = 0, b = x.length) => Float32Array.from({ length: kolommen }, (_, k) => { let p = 0; const s = Math.floor(a + (b - a) * k / kolommen), e = Math.floor(a + (b - a) * (k + 1) / kolommen); for (let i = s; i < e; i += 3) { const v = Math.abs(x[i] || 0); if (v > p) p = v; } return p; });

  const Klank = { SR, TEL, MAAT, LANG, SPOREN, AK, HAND, GROND, LIED, SLAGEN, BAS, GIT, TOETS, ZIN, TAKES, BANDEN, hz, db, lin, klem, dobbel, erbij, filter, zeef, reactie, slag, drums, bas, gitaar, snaar, toetsen, zang, zin, zangspoor, maak, kromme, compressor, limiter, rek, ruimte, luidheid, piek, echtePiek, spectrum, toonhoogte, golf };
  if (typeof module !== 'undefined') module.exports = Klank; else wereld.Klank = Klank;
})(this);
