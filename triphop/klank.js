/* Alle klank van deze pagina, zonder opnames. Basis uit ../hiphop/klank.js, met zang, theremin, klavecimbel, tremologitaar, echo per laag en slijtage erbij. Klank.los maakt één geluid (een trommel, een akkoord, een lettergreep), Klank.lus mengt een hele beat
   tot een lus die naadloos rondloopt: wat aan het eind nog nagalmt, komt vooraan terug. Draait ook in Node, om na te meten. */
(function (wereld) {
  'use strict';
  const SR = 44100, TAU = 2 * Math.PI, hz = n => 440 * 2 ** ((n - 69) / 12), voorraad = new Map();
  let zaad = 7; const toeval = () => { zaad = (zaad * 1664525 + 1013904223) >>> 0; return zaad / 2147483648 - 1; };
  const vul = (sec, f) => { const n = Math.round(sec * SR), u = new Float32Array(n); for (let i = 0; i < n; i++) u[i] = f(i / SR, i); for (let i = 0; i < 200 && i < n; i++) u[n - 1 - i] *= i / 200; return u; };
  const topp = (u, top) => { let m = 0; for (const v of u) m = Math.max(m, Math.abs(v)); if (m) for (let i = 0; i < u.length; i++) u[i] *= top / m; return u; };
  /* tweedegraads filter; soort: laag, hoog, band */
  function zeef(u, f, q = 0.7, soort = 'laag') { const w = TAU * Math.min(f, SR * 0.45) / SR, c = Math.cos(w), a = Math.sin(w) / (2 * q), n = 1 + a, b = soort === 'laag' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : soort === 'hoog' ? [(1 + c) / 2, -1 - c, (1 + c) / 2] : [a, 0, -a], uit = new Float32Array(u.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < u.length; i++) { const x = u[i], y = (b[0] * x + b[1] * x1 + b[2] * x2 + 2 * c * y1 - (1 - a) * y2) / n; x2 = x1; x1 = x; y2 = y1; y1 = y; uit[i] = y; } return uit; }
  const plus = (...r) => { const u = new Float32Array(Math.max(...r.map(x => x.length))); r.forEach(x => { for (let i = 0; i < x.length; i++) u[i] += x[i]; }); return u; };
  const ruis = (sec, tau, f, q, soort) => zeef(vul(sec, t => toeval() * Math.exp(-t / tau)), f, q, soort);
  /* een beetje kamer om een droge klap */
  const kamer = (u, sec, sterk) => { const uit = new Float32Array(u.length + Math.round(sec * SR)); uit.set(u); [[0.011, .5], [0.017, .42], [0.023, .36], [0.031, .3], [0.043, .22], [0.059, .16], [0.071, .1]].forEach(([d, g]) => { const k = Math.round(d * SR); for (let i = 0; i < u.length && i + k < uit.length; i++) uit[i + k] += u[i] * g * sterk; }); return uit; };

  const TROM = {
    kick: {
      echt: () => { let p = 0; return topp(kamer(plus(vul(0.32, t => { p += (52 + 95 * Math.exp(-t * 48)) / SR; return Math.sin(TAU * p) * Math.exp(-t * 13); }), ruis(0.03, 0.006, 2600, 0.8, 'band')), 0.07, 0.5), 0.95); },
      stof: () => topp(zeef(TROM.kick.echt().map(v => Math.tanh(v * 2.2)), 1500), 0.95),
      dmx: () => { let p = 0; return topp(plus(vul(0.26, t => { p += (58 + 130 * Math.exp(-t * 40)) / SR; return Math.tanh(1.8 * Math.sin(TAU * p)) * Math.exp(-t * 15); }), ruis(0.02, 0.004, 3500, 0.7, 'band')), 0.95); },
      t808: () => { let p = 0; return topp(vul(0.75, t => { p += (49 + 110 * Math.exp(-t * 90)) / SR; return Math.sin(TAU * p) * Math.exp(-t * 5.2) * Math.min(1, t * 900); }), 0.95); },
      trap: () => { let p = 0; return topp(vul(0.2, t => { p += (55 + 170 * Math.exp(-t * 45)) / SR; return Math.tanh(2.6 * Math.sin(TAU * p)) * Math.exp(-t * 17); }), 0.9); }
    },
    snare: {
      echt: () => topp(kamer(plus(vul(0.2, t => (Math.sin(TAU * 188 * t) + 0.6 * Math.sin(TAU * 331 * t)) * Math.exp(-t * 26) * 0.8), ruis(0.26, 0.052, 3400, 0.5, 'band')), 0.09, 0.8), 0.85),
      stof: () => topp(zeef(TROM.snare.echt().map(v => Math.tanh(v * 2)), 3000), 0.8),
      dmx: () => topp(kamer(plus(vul(0.18, t => Math.sin(TAU * (175 + 60 * Math.exp(-t * 60)) * t) * Math.exp(-t * 22)), ruis(0.24, 0.07, 2400, 0.45, 'band')), 0.1, 1), 0.85),
      t808: () => topp(plus(vul(0.16, t => (Math.sin(TAU * 176 * t) + 0.7 * Math.sin(TAU * 331 * t)) * Math.exp(-t * 28) * 0.5), ruis(0.22, 0.05, 2500, 0.7, 'hoog')), 0.72),
      trap: () => topp(plus(TROM.klap.t808(), vul(0.1, t => Math.sin(TAU * 210 * t) * Math.exp(-t * 40) * 0.4)), 0.78)
    },
    klap: { t808: () => { const r = ruis(0.32, 9, 1150, 1.1, 'band'); return topp(r.map((v, i) => { const t = i / SR; return v * (t < 0.03 ? Math.exp(-(t % 0.01) * 230) : Math.exp(-(t - 0.03) * 19)); }), 0.75); } },
    hat: { stof: () => topp(zeef(TROM.hat.echt(), 6500), 0.26), echt: () => topp(ruis(0.09, 0.016, 7200, 0.7, 'hoog'), 0.34), t808: () => topp(metaal(0.07, 0.014), 0.3), trap: () => topp(metaal(0.055, 0.011), 0.34) },
    open: { echt: () => topp(ruis(0.42, 0.11, 6500, 0.7, 'hoog'), 0.34), t808: () => topp(metaal(0.45, 0.12), 0.3), trap: () => topp(metaal(0.35, 0.09), 0.3) },
    bel: { t808: () => topp(zeef(vul(0.4, t => (Math.sign(Math.sin(TAU * 540 * t)) + Math.sign(Math.sin(TAU * 800 * t))) * (0.55 * Math.exp(-t * 60) + 0.45 * Math.exp(-t * 11))), 1500, 1, 'band'), 0.4) },
    rand: { echt: () => topp(plus(vul(0.06, t => Math.sin(TAU * 1720 * t) * Math.exp(-t * 95) + Math.sin(TAU * 455 * t) * Math.exp(-t * 85))), 0.5) },
    conga: { echt: () => topp(vul(0.24, t => Math.sin(TAU * (228 + 30 * Math.exp(-t * 60)) * t) * Math.exp(-t * 19)), 0.5) },
    conglaag: { echt: () => topp(vul(0.3, t => Math.sin(TAU * (168 + 25 * Math.exp(-t * 60)) * t) * Math.exp(-t * 14)), 0.52) },
    tamb: { echt: () => topp(ruis(0.12, 0.028, 9000, 1.1, 'band'), 0.24) },
    tom: { echt: () => { let p = 0; return topp(vul(0.4, t => { p += (92 + 60 * Math.exp(-t * 25)) / SR; return Math.sin(TAU * p) * Math.exp(-t * 9); }), 0.7); } },
    kras: { echt: () => { let p = 0; return topp(zeef(vul(0.17, t => { const v = Math.sin(TAU * t / 0.17), f = 160 + 1100 * Math.abs(v); p += f / SR; return ((2 * (p % 1) - 1) * 0.5 + toeval() * 0.5) * Math.abs(v); }), 1500, 0.8, 'band'), 0.45); } }
  };
  function metaal(sec, tau) { const f = [205, 304, 369, 522, 800, 1140].map(x => x * 1.6); return zeef(vul(sec, t => f.reduce((s, x) => s + Math.sign(Math.sin(TAU * x * t)), 0) * Math.exp(-t / tau)), 7600, 0.8, 'hoog'); }

  /* toonhoogte per moment, met een glijbeweging als er een tweede noot is */
  const glij = (n, naar, duur) => t => naar === undefined ? hz(n) : hz(n + (naar - n) * Math.min(1, Math.max(0, (t - duur * 0.4) / 0.11)));
  const env = (t, duur, a, r) => Math.min(1, t / a) * (t < duur ? 1 : Math.exp(-(t - duur) / r));
  /* stapel boventonen: sterkte(k) en hoe snel elke boventoon uitsterft(k); sinus en uitsterven lopen via vermenigvuldigen, dat is veel sneller dan Math.sin */
  const harm = (duur, r, n, sterkte, uitsterven, a = 0.004) => { const f = hz(n), max = Math.floor(Math.min(20, 8000 / f)), len = Math.round((duur + r * 5) * SR), s = new Float32Array(len); for (let k = 1; k <= max; k++) { const w = TAU * f * k / SR, d = Math.exp(-uitsterven(k) / SR), c = Math.cos(w) * d, q = Math.sin(w) * d; let x = sterkte(k), y = 0; for (let i = 0; i < len; i++) { const x2 = x * c - y * q; y = x * q + y * c; x = x2; s[i] += y; } } return vul(duur + r * 5, (t, i) => s[i] * env(t, duur, a, r)); };
  const zagen = (duur, r, n, aantal, breed, a) => { const f = hz(n), ph = Array.from({ length: aantal }, (_, i) => i * 0.31 % 1), df = ph.map((_, i) => f * 2 ** ((aantal > 1 ? i / (aantal - 1) - 0.5 : 0) * breed / 1200) / SR); return vul(duur + r * 5, t => { let s = 0; for (let i = 0; i < aantal; i++) { ph[i] = (ph[i] + df[i]) % 1; const d = df[i], p = ph[i]; s += 2 * p - 1 - (p < d ? 2 * p / d - p * p / d / d - 1 : p > 1 - d ? ((p - 1) / d) ** 2 + 2 * (p - 1) / d + 1 : 0); } return s / aantal * env(t, duur, a, r); }); };
  /* formanten: elke klinker is een eigen paar versterkte gebieden boven dezelfde stemtoon */
  const KLINKER = { a: [690, 1150, 2500], aa: [790, 1400, 2650], e: [560, 1750, 2500], ee: [400, 2080, 2650], i: [400, 1950, 2550], ie: [290, 2250, 3000], o: [480, 850, 2500], oo: [420, 780, 2450], oe: [320, 760, 2300], u: [430, 1450, 2350], uu: [300, 1720, 2250], eu: [430, 1480, 2350], ij: [560, 1900, 2550], ui: [560, 1450, 2350], ou: [600, 1000, 2450], x: [480, 1450, 2400] };
  const LAAG = {
    /* diepe bas uit een sound system: bijna alleen grondtoon */
    sub: (n, d, naar) => { let p = 0; const f = glij(n, naar, d); return topp(vul(d + 0.12, t => { p += f(t) / SR; return Math.tanh(1.5 * (Math.sin(TAU * p) + 0.18 * Math.sin(TAU * 2 * p))) * env(t, d, 0.012, 0.03); }), 0.72); },
    /* zang zonder woorden: stembandpuls plus adem, door drie versterkte gebieden */
    zang: (n, d, naar, o = {}) => { const F = KLINKER[o.kl || 'oe'], f = glij(n, naar, d), ad = o.adem ?? 0.3; let p = 0; const bron = vul(d + 0.22, t => { p = (p + f(t) * (1 + 0.011 * Math.sin(TAU * 5.1 * t) * Math.min(1, Math.max(0, t - 0.25) * 2.5)) / SR) % 1; return ((p < 0.35 ? Math.sin(Math.PI * p / 0.35) ** 2 : 0) * (1 - ad * 0.6) + toeval() * 0.16 * ad) * env(t, d, 0.05, 0.05); }); return topp(plus(zeef(bron, hz(n) * 1.2, 0.8).map(v => v * 0.35), zeef(bron, F[0], 5, 'band'), zeef(bron, F[1], 7, 'band').map(v => v * 0.6), zeef(bron, F[2], 8, 'band').map(v => v * 0.35), zeef(bron, 5200, 0.8, 'band').map(v => v * 0.5 * ad)), 0.4); },
    /* fluisteren: alleen adem, geen toon */
    fluister: (n, d, naar, o = {}) => { const F = KLINKER[o.kl || 'a'], b = vul(d + 0.05, t => toeval() * env(t, d, 0.02, 0.02)); return topp(plus(zeef(b, F[0], 5, 'band'), zeef(b, F[1], 6, 'band'), zeef(b, F[2], 6, 'band').map(v => v * 0.8), zeef(b, 5000, 0.8, 'band').map(v => v * 0.4)), 0.3); },
    ther: (n, d, naar) => { let p = 0; const f = glij(n, naar, d); return topp(vul(d + 0.25, t => { p += f(t) * (1 + 0.017 * Math.sin(TAU * 5.8 * t) * Math.min(1, t * 3)) / SR; return (Math.sin(TAU * p) + 0.22 * Math.sin(TAU * 2 * p) + 0.08 * Math.sin(TAU * 3 * p)) * env(t, d, 0.07, 0.06); }), 0.24); },
    trem: (n, d) => topp(zeef(harm(d, 0.16, n, k => 1 / k ** 0.8, k => 0.8 + k * 0.5, 0.002).map((v, i) => v * (0.55 + 0.45 * Math.sin(TAU * 5.6 * i / SR))), 2600), 0.34),
    klav: (n, d) => topp(plus(harm(d, 0.04, n, k => 1 / k ** 0.45, k => 1.6 + k * 0.5, 0.001), harm(d, 0.04, n + 12, k => 0.5 / k ** 0.5, k => 2 + k * 0.6, 0.001)), 0.26),
    grom: (n, d, naar) => { let p = 0, q = 0; const f = glij(n, naar, d); return topp(zeef(vul(d + 0.1, t => { p = (p + f(t) / SR) % 1; q = (q + f(t) * 1.4983 / SR) % 1; return Math.tanh(4 * ((2 * p - 1) + (2 * q - 1) * 0.7)) * env(t, d, 0.01, 0.03); }), 1300, 0.9), 0.4); },
    dreun: (n, d) => topp(zeef(zagen(d, 0.2, n, 4, 22, 0.25), 700, 1.2), 0.32),
    bas: (n, d) => topp(zeef(harm(d, 0.03, n, k => k === 1 ? 1 : k === 2 ? 0.55 : 0.5 / k, k => 0.7 + k * 1.6), 900), 0.62),
    moog: (n, d, naar) => { let p = 0, q = 0; const f = glij(n, naar, d); return topp(zeef(vul(d + 0.12, t => { p = (p + f(t) / SR) % 1; q = (q + f(t) * 1.006 / SR) % 1; return ((2 * p - 1) + (2 * q - 1)) * env(t, d, 0.006, 0.03); }), 420, 1.3), 0.6); },
    acht: (n, d, naar, o = {}) => { let p = 0; const f = glij(n, naar, d), g = o.scheur ?? 1.6; return topp(vul(d + 0.1, t => { p += f(t) * (1 + 1.6 * Math.exp(-t * 70)) / SR; return Math.tanh(g * Math.sin(TAU * p)) * env(t, d, 0.003, 0.03) * Math.exp(-t * (o.sterf ?? 0.9)); }), 0.85); },
    ep: (n, d) => { const f = hz(n); return topp(vul(d + 0.35, t => (Math.sin(TAU * f * t + 1.5 * Math.exp(-t * 3.2) * Math.sin(TAU * f * t)) + 0.16 * Math.exp(-t * 9) * Math.sin(TAU * f * 14 * t)) * Math.exp(-t * 1.1) * env(t, d, 0.004, 0.09) * (1 + 0.14 * Math.sin(TAU * 5.2 * t))), 0.3); },
    piano: (n, d) => topp(harm(d, 0.09, n, k => 1 / k ** 1.15, k => 0.9 + k * 0.75, 0.002), 0.3),
    orgel: (n, d) => { const f = hz(n); return topp(vul(d + 0.05, t => [[1, .8], [2, .6], [3, .5], [4, .3], [6, .14]].reduce((s, [k, g]) => s + g * Math.sin(TAU * f * k * t + 0.12 * Math.sin(TAU * 6.4 * t)), 0) * env(t, d, 0.006, 0.012)), 0.24); },
    strijk: (n, d) => topp(zeef(zagen(d, 0.12, n, 5, 26, 0.09), 3000), 0.24),
    koper: (n, d) => topp(zeef(zagen(d, 0.05, n, 3, 12, 0.022), 2500, 1), 0.3),
    koor: (n, d) => { const u = zagen(d, 0.14, n, 4, 30, 0.1); return topp(plus(zeef(u, 650, 5, 'band'), zeef(u, 1100, 7, 'band').map(v => v * 0.6), zeef(u, 2600, 8, 'band').map(v => v * 0.25)), 0.26); },
    fluit: (n, d, naar) => { let p = 0; const f = glij(n, naar, d); return topp(vul(d + 0.1, t => { p += f(t) * (1 + 0.006 * Math.sin(TAU * 5.4 * t) * Math.min(1, t * 4)) / SR; return (Math.sin(TAU * p) + 0.18 * Math.sin(TAU * 2 * p)) * env(t, d, 0.02, 0.03); }), 0.24); },
    klok: (n, d) => { const f = hz(n); return topp(vul(d + 0.7, t => (Math.sin(TAU * f * t + 2.2 * Math.exp(-t * 5) * Math.sin(TAU * f * 3.51 * t)) + 0.3 * Math.sin(TAU * f * 2.76 * t) * Math.exp(-t * 7)) * Math.exp(-t * 3.6)), 0.26); },
    pluk: (n, d) => { const L = Math.round(SR / hz(n)), r = Float32Array.from({ length: L }, toeval); let j = 0; return topp(zeef(vul(Math.min(1.4, d + 0.25), t => { const v = r[j], k = (j + 1) % L; r[j] = (r[j] + r[k]) * 0.4972; j = k; return v * env(t, d, 0.001, 0.05); }), 3600), 0.34); },
    lead: (n, d, naar) => { let p = 0; const f = glij(n, naar, d); return topp(zeef(vul(d + 0.08, t => { p = (p + f(t) / SR) % 1; return (p < 0.5 ? 1 : -1) * env(t, d, 0.004, 0.02); }), 2400), 0.2); },
    orkest: (n, d) => topp(plus(...[0, 12, 15, 19, 24, -12].map(x => zeef(zagen(d, 0.09, n + x, 4, 34, 0.004), 4200)), ruis(0.12, 0.03, 2000, 0.6, 'band')), 0.5),
    stem: (n, d, naar, o = {}) => { const F = KLINKER[o.kl || 'a'], f0 = hz(n); let p = 0; const bron = vul(d + 0.06, t => { p = (p + f0 * (1.05 - 0.1 * t / d) / SR) % 1; return ((p < 0.12 ? Math.sin(Math.PI * p / 0.12) : 0) + toeval() * 0.025) * env(t, d, 0.012, 0.018); }); return topp(plus(zeef(bron, F[0], 7, 'band'), zeef(bron, F[1], 9, 'band').map(v => v * 0.75), zeef(bron, F[2], 10, 'band').map(v => v * 0.4), ruis(0.022, 0.006, 3200, 0.8, 'band').map(v => v * 0.35)), 0.55); }
  };
  const los = (naam, ...a) => { const s = naam + JSON.stringify(a); if (!voorraad.has(s)) { if (voorraad.size > 900) voorraad.clear(); voorraad.set(s, LAAG[naam](...a)); } return voorraad.get(s); };
  const trom = (wat, kit) => { const s = 'trom' + wat + kit; if (!voorraad.has(s)) { const T = TROM[wat]; voorraad.set(s, (T[kit] || T.echt || T.t808)()); } return voorraad.get(s); };

  /* sneller afspelen is ook hoger: per stap een ander aantal metingen overslaan */
  const tempo = (u, v) => { const n = Math.floor(u.length / v), uit = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * v, j = x | 0; uit[i] = u[j] + ((u[j + 1] ?? 0) - u[j]) * (x - j); } return uit; };
  /* oude sampler: minder metingen per seconde, en elke meting op 2^bits hoogtes afgerond */
  const grof = (u, bits = 12, fs = 26040) => { const uit = new Float32Array(u.length), s = 2 ** (bits - 1); let p = 1, v = 0; for (let i = 0; i < u.length; i++) { p += fs / SR; if (p >= 1) { p -= 1; v = Math.round(u[i] * s) / s; } uit[i] = v; } return uit; };

  const PLEK = { k: 'kick', s: 'snare', c: 'klap', h: 'hat', o: 'open', b: 'bel', r: 'rand', p: 'conga', q: 'conglaag', t: 'tamb', m: 'tom', z: 'kras' }, STERK = { x: 1, X: 1.2, o: 0.32, '2': 0.8, '3': 0.75, '4': 0.7 };
  /* bandecho binnen een lus: elke herhaling zachter en doffer */
  const herhaal = (u, sec, terug, nat) => { const n = u.length, uit = Float32Array.from(u); let k = u, g = nat; for (let i = 1; i < 9 && g > 0.02; i++) { k = zeef(k, 2600 - i * 180); const d = Math.round(sec * i * SR) % n; for (let j = 0; j < n; j++) uit[(j + d) % n] += k[j] * g; g *= terug; } return uit; };
  /* Slijtage in de tijd, zoals een plaat die draait. krassen: hoeken van 0 tot 1, elk een tik per omwenteling. scheef: uitslag van de toonhoogte (0,01 is 1 procent). vuil: 0 tot 1. drijf: overstuurde versterker. */
  function slijt(u, { krassen = [], scheef = 0, stof = 0, drijf = 0, laag = 20000, oor = 0, toer = 100 / 3 } = {}) {
    const n = u.length, ronde = 60 / toer, uit = new Float32Array(n), w = TAU / ronde; let e = 0; for (const v of u) e += v * v; e = Math.sqrt(e / n);
    for (let i = 0; i < n; i++) { const t = i / SR, x = i + scheef / w * SR * (Math.cos(w * t) - 1), j = Math.floor(x), f = x - j; uit[i] = u[((j % n) + n) % n] * (1 - f) + u[((j + 1) % n + n) % n] * f; }
    let v = uit; if (drijf) { const g = 1 + drijf * 14, m = Math.tanh(g * 0.6); v = v.map(x => Math.tanh(g * x) / m * 0.6); let q = 0; for (const x of v) q += x * x; q = e / Math.sqrt(q / n + 1e-9); v = v.map(x => x * q); }
    if (laag < 16000) v = zeef(v, laag); if (oor > 20) v = zeef(v, oor, 0.7, 'hoog');
    if (stof) { zaad = 991; const s = new Float32Array(n); for (let i = 0; i < n; i++) { s[i] += toeval() * 0.012; if (toeval() > 1 - stof * 0.0011) { const a = 0.15 + 0.5 * Math.abs(toeval()) ** 3; for (let j = 0; j < 26 && i + j < n; j++) s[i + j] += a * (j % 2 ? -1 : 1) * Math.exp(-j / 6); } } const z = zeef(s, 5200); for (let i = 0; i < n; i++) v[i] += z[i] * stof; }
    for (const h of krassen) for (let r = 0; (r + h) * ronde * SR < n; r++) { const i = Math.round((r + h) * ronde * SR); for (let j = 0; j < 130 && i + j < n; j++) v[i + j] += 0.6 * Math.sin(j * 0.55) * Math.exp(-j / 28); }
    for (let i = 0; i < n; i++) v[i] = Math.tanh(v[i]); return v;
  }
  /* noten als "stap:noot,noot/duur", met > voor glijden */
  const noten = s => s.trim().split(/\s+/).map(x => { const [, t, n, d] = /^([\d.]+):([\d,>]+)\/([\d.]+)$/.exec(x); return [+t, n.split(',').map(y => y.split('>').map(Number)), +d]; });
  /* Een beat: { t: tempo, m: maten, sw: swing (0,5 is recht), kit, d: { k: 'x...', ... }, l: [[klank, noten, sterkte, opties]], los: [[stap, buffer, sterkte]], schuif: { s: -0.02 } in seconden, swd: { h: 0.5 } eigen swing per trommel } */
  function lus(b) {
    const m = b.m || 2, stap = 15 / b.t, n = Math.round(m * 16 * stap * SR), uit = new Float32Array(n), sw = b.sw || 0.5, kit = b.kit || 'echt', heel = b.stappen || 16 * m;
    const tijd = (s, w = sw) => { const h = Math.floor(s / 2) * 2, r = s - h; return (h + (r < 1 ? r * 2 * w : 2 * w + (r - 1) * 2 * (1 - w))) * stap; };
    const leg = (u, sec, g) => { let i = Math.round(sec * SR) % n; if (i < 0) i += n; for (let j = 0; j < u.length; j++) { uit[i] += u[j] * g; if (++i === n) i = 0; } };
    for (const w in b.d || {}) { const p = b.d[w].replace(/[| ]/g, ''), u = trom(PLEK[w], kit), g = (b.g && b.g[w]) || 1, sch = (b.schuif && b.schuif[w]) || 0; for (let s = 0; s < heel; s++) { const c = p[s % p.length], v = STERK[c]; if (!v) continue; const k = +c || 1; for (let i = 0; i < k; i++) leg(u, tijd(s, b.swd && b.swd[w]) + sch + i * stap / k, v * g * (k > 1 ? 0.7 + 0.3 * (i + 1) / k : 1)); } if (b.echo && b.echo[w]) { const e = b.echo[w], q = new Float32Array(n); q.set(uit); /* alleen deze trommel opnieuw, apart */ uit.fill(0); for (let s = 0; s < heel; s++) { const v = STERK[p[s % p.length]]; if (v) leg(u, tijd(s) + sch, v * g); } const m2 = herhaal(uit, e[0] * stap, e[1], e[2]); for (let i = 0; i < n; i++) uit[i] = q[i] + m2[i] - uit[i]; } }
    for (const [naam, r, g = 1, o] of b.l || []) { const oud = o && o.echo ? Float32Array.from(uit) : 0; if (oud) uit.fill(0); const lengte = (o && o.l) || heel, ns = typeof r === 'string' ? noten(r) : r; for (let start = 0; start < heel; start += lengte) for (const [t, akk, d] of ns) if (t + start < heel) akk.forEach(([x, y]) => leg(los(naam, x, +(d * stap).toFixed(4), y, o && o.o), tijd(t + start) + ((b.schuif && b.schuif.l) || 0), g)); if (oud) { const m2 = herhaal(uit, o.echo[0] * stap, o.echo[1], o.echo[2]); for (let i = 0; i < n; i++) uit[i] = oud[i] + m2[i]; } }
    for (const [s, u, g = 1] of b.los || []) leg(u, tijd(s), g);
    let u = uit; if (b.laag) u = zeef(u, b.laag); if (b.plaat) for (let i = 0; i < n; i++) u[i] += (toeval() * 0.006 + (Math.abs(toeval()) > 0.99985 ? toeval() * 0.25 : 0)) * b.plaat; if (b.bits) u = grof(u, b.bits, b.fs || 26040);
    /* alles ongeveer even hard: gemiddelde sterkte gelijktrekken, pieken zacht afronden */
    const h = b.hard || 1; let e = 0; for (let i = 0; i < n; i++) { u[i] = Math.tanh(u[i] * 0.8 * h); e += u[i] * u[i]; } const maat = b.rauw ? 1 : Math.min(1.7, 0.21 / Math.sqrt(e / n + 1e-9)); for (let i = 0; i < n; i++) u[i] = Math.tanh(u[i] * maat) * 0.95; return u;
  }
  wereld.Klank = { SR, hz, los, trom, lus, slijt, herhaal, tempo, grof, zeef, noten, KLINKER, topp, plus };
})(globalThis);
if (typeof module !== 'undefined') module.exports = globalThis.Klank;
