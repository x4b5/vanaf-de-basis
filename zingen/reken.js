/* Alles wat uitgerekend wordt, zonder browser. In Node: require('./reken.js').
   plooien(): het twee-massamodel van Steinecke en Herzel (J. Acoust. Soc. Am. 97, 1995). Eenheden daar: cm, gram, milliseconde; druk 0,001 = 1 hPa (vrijwel 1 cm water).
   keel(): keel en mond als rij resonanties. snaar(): toonhoogte uit lengte en rek. boon(): toonhoogte zoeken in een opname. */
(function () {
  'use strict';
  const klem = (x, a, b) => Math.min(b, Math.max(a, x));

  // --- de stemplooien ---
  const M = { m1: 0.125, m2: 0.025, k1: 0.08, k2: 0.008, kc: 0.025, r: 0.02, d1: 0.25, l: 1.4, rho: 0.00113 };
  /* druk in hPa, kier = rustopening in cm2, q = spanning van de rechterplooi ten opzichte van de linker. Geeft per monster de vier uitwijkingen, de opening en de stroom. */
  function plooien({ druk = 8, kier = 0.05, q = 1, ms = 400, sr = 44100, span = 1 }) {
    const n = Math.round(ms * sr / 1000), dt = 1000 / sr, Ps = druk / 1000, l = M.l, a0 = kier / 2;
    const kanten = [1, q].map(f => ({ m1: M.m1 / f / span, m2: M.m2 / f / span, k1: M.k1 * f * span, k2: M.k2 * f * span, kc: M.kc * f * span, c1: 3 * M.k1 * f * span, c2: 3 * M.k2 * f * span }));
    let s = [0.01, 0, 0.012, 0, 0.01, 0, 0.012, 0]; // x1, v1, x2, v2 links en rechts
    function af(s) {
      const a1 = kier + l * (s[0] + s[4]), a2 = kier + l * (s[2] + s[6]);
      const am = Math.min(a0 + l * s[0], a0 + l * s[2]) + Math.min(a0 + l * s[4], a0 + l * s[6]);
      const P1 = a1 <= 0 ? 0 : am <= 0 ? Ps : Ps * (1 - Math.min(1, (am / a1) ** 2)), uit = new Array(8);
      for (let i = 0; i < 2; i++) { const p = kanten[i], o = i * 4, [x1, v1, x2, v2] = [s[o], s[o + 1], s[o + 2], s[o + 3]];
        uit[o] = v1; uit[o + 1] = (P1 * l * M.d1 - M.r * v1 - p.k1 * x1 - (a1 < 0 ? p.c1 * a1 / (2 * l) : 0) - p.kc * (x1 - x2)) / p.m1;
        uit[o + 2] = v2; uit[o + 3] = (-M.r * v2 - p.k2 * x2 - (a2 < 0 ? p.c2 * a2 / (2 * l) : 0) - p.kc * (x2 - x1)) / p.m2; }
      return uit;
    }
    const X = [0, 2, 4, 6].map(() => new Float32Array(n)), opening = new Float32Array(n), stroom = new Float32Array(n), wv = Math.sqrt(2 * Ps / M.rho);
    for (let i = 0; i < n; i++) {
      const k1 = af(s), k2 = af(s.map((v, j) => v + dt / 2 * k1[j])), k3 = af(s.map((v, j) => v + dt / 2 * k2[j])), k4 = af(s.map((v, j) => v + dt * k3[j]));
      s = s.map((v, j) => v + dt / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
      X[0][i] = s[0]; X[1][i] = s[2]; X[2][i] = s[4]; X[3][i] = s[6];
      const am = Math.max(0, Math.min(a0 + l * s[0], a0 + l * s[2]) + Math.min(a0 + l * s[4], a0 + l * s[6])); opening[i] = am; stroom[i] = am * wv * 1000; // cm3 per seconde
    }
    return { X, opening, stroom, sr, a0, l };
  }
  // uit het laatste deel: trilt het, hoe snel, welk deel van de tijd open, en herhaalt elke slag zich
  function meetPlooien(g) {
    const n = g.opening.length, van = Math.floor(n * 0.6), x = g.opening.subarray(van); let hi = -1, lo = 1e9, open = 0; for (const v of x) { hi = Math.max(hi, v); lo = Math.min(lo, v); if (v > 1e-5) open++; }
    const uitslag = hi - lo; if (uitslag < 0.004) return { trilt: false, uitslag };
    const links = g.X[0].subarray(van), gem = links.reduce((a, b) => a + b, 0) / links.length, op = []; for (let i = 1; i < links.length; i++) if (links[i - 1] < gem && links[i] >= gem) op.push(i);
    const toppen = []; for (let j = 1; j < op.length; j++) { let t = 0; for (let i = op[j - 1]; i < op[j]; i++) t = Math.max(t, x[i]); toppen.push(t); }
    const f0 = (op.length - 1) * g.sr / (op[op.length - 1] - op[0]); let om = 0; for (let j = 1; j < toppen.length; j++) om += Math.abs(toppen[j] - toppen[j - 1]); om /= Math.max(1, toppen.length - 1) * hi;
    return { trilt: true, uitslag, f0, open: open / x.length, sluit: lo <= 1e-5, ongelijk: om };
  }

  // --- keel en mond: elke formant F met breedte B dempt en versterkt zoals een resonantie. Geeft de versterking bij f ---
  function keel(f, F, B) { let p = 1; F.forEach((Fi, i) => { const a = B[i] / 2; p *= (Fi * Fi + a * a) / Math.sqrt(((f - Fi) ** 2 + a * a) * ((f + Fi) ** 2 + a * a)); }); return p; }
  const dB = x => 20 * Math.log10(Math.max(1e-6, x));
  // sterkte van boventoon n uit de stemplooien, na uitstraling door de mond. steil 1: volle stem, 2: kopstem
  const bron = (n, steil) => n ** -steil;

  // --- toonhoogte als snaar: rek 0 tot 0,5. De spanning in rust is zo gekozen dat 16 mm op 110 Hz uitkomt; de kromme is zelf geijkt ---
  const RHO = 1040, S0 = RHO * (2 * 0.016 * 110) ** 2, KROM = 7.2;
  function snaar(mm, rek) { const L = mm / 1000 * (1 + rek), s = S0 * Math.exp(KROM * rek); return { hz: Math.sqrt(s / RHO) / (2 * L), kPa: s / 1000, mm: mm * (1 + rek) }; }

  // --- toonhoogte in een opname: genormeerd verschil (YIN, De Cheveigné en Kawahara, 2002). x: monsters, geeft { hz, zeker } ---
  function boon(x, sr, laag = 60, hoog = 1300) {
    const T = Math.min(Math.floor(sr / laag), x.length >> 1), W = x.length - T, d = new Float32Array(T + 1); let e = 0; for (const v of x) e += v * v; e = Math.sqrt(e / x.length); if (e < 0.006) return { hz: 0, zeker: 0, e };
    let som = 0, best = 0; const t0 = Math.floor(sr / hoog); d[0] = 1;
    for (let t = 1; t <= T; t++) { let s = 0; for (let i = 0; i < W; i += 2) { const v = x[i] - x[i + t]; s += v * v; } som += s; d[t] = som ? s * t / som : 1; }
    for (let t = t0; t < T; t++) if (d[t] < 0.15) { while (t + 1 < T && d[t + 1] < d[t]) t++; best = t; break; }
    if (!best) return { hz: 0, zeker: 0, e };
    const a = d[best - 1], b = d[best], c = d[best + 1], schuif = a + c - 2 * b ? (a - c) / (2 * (a + c - 2 * b)) : 0; return { hz: sr / (best + klem(schuif, -1, 1)), zeker: 1 - b, e };
  }

  const midi = hz => 69 + 12 * Math.log2(hz / 440), hz = m => 440 * 2 ** ((m - 69) / 12);
  const NAAM = ['c', 'cis', 'd', 'es', 'e', 'f', 'fis', 'g', 'gis', 'a', 'bes', 'b']; const noot = f => NAAM[((Math.round(midi(f)) % 12) + 12) % 12];

  /* Klinkers van mannen in Noord-Nederland: de eerste twee formanten in hertz, Adank, Van Hout en Smits (2004). */
  const KLINKER = { ie: [278, 2162], ee: [400, 1995], e: [475, 1739], aa: [670, 1425], a: [578, 1172], oo: [412, 929], oe: [259, 805] };
  const api = { plooien, meetPlooien, keel, dB, bron, snaar, boon, midi, hz, noot, klem, KLINKER };
  if (typeof module !== 'undefined') module.exports = api; else window.Reken = api;
})();
