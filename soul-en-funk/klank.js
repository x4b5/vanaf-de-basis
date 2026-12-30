/* Alle klank van deze pagina, zonder opnames. Klank.los maakt één geluid, Klank.lus rekent een groove uit tot lussen die naadloos rondlopen,
   één per speler (slag, bas, gitaar, toets, blaas, stem), zodat je spelers los aan en uit kunt zetten. Hoe je een groove opschrijft, staat bij lus().
   Draait ook in Node, om na te meten. */
(function (wereld) {
  'use strict';
  const SR = 44100, TAU = 2 * Math.PI, hz = n => 440 * 2 ** ((n - 69) / 12), voorraad = new Map();
  let zaad = 7; const toeval = () => { zaad = (zaad * 1664525 + 1013904223) >>> 0; return zaad / 2147483648 - 1; };
  const vul = (sec, f) => { const n = Math.round(sec * SR), u = new Float32Array(n); for (let i = 0; i < n; i++) u[i] = f(i / SR, i); for (let i = 0; i < 200 && i < n; i++) u[n - 1 - i] *= i / 200; return u; };
  const topp = (u, top) => { let m = 0; for (const v of u) m = Math.max(m, Math.abs(v)); if (m) for (let i = 0; i < u.length; i++) u[i] *= top / m; return u; };
  /* tweedegraads filter; soort: laag, hoog, band */
  function zeef(u, f, q = 0.7, soort = 'laag') { const w = TAU * Math.min(f, SR * 0.45) / SR, c = Math.cos(w), a = Math.sin(w) / (2 * q), n = 1 + a, b = soort === 'laag' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : soort === 'hoog' ? [(1 + c) / 2, -1 - c, (1 + c) / 2] : [a, 0, -a], uit = new Float32Array(u.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < u.length; i++) { const x = u[i], y = (b[0] * x + b[1] * x1 + b[2] * x2 + 2 * c * y1 - (1 - a) * y2) / n; x2 = x1; x1 = x; y2 = y1; y1 = y; uit[i] = y; } return uit; }
  /* filter dat onder het klinken verschuift: f(t) geeft de frequentie */
  function schuiver(u, f, q = 2, soort = 'laag') { const uit = new Float32Array(u.length); let l = 0, b = 0; const k = 1 / q; for (let i = 0; i < u.length; i++) { const g = 2 * Math.sin(Math.PI * Math.min(f(i / SR), SR / 7) / SR); for (let r = 0; r < 2; r++) { const h = u[i] - l - k * b; b += g * 0.5 * h; l += g * 0.5 * b; } uit[i] = soort === 'band' ? b * k : l; } return uit; }
  const plus = (...r) => { const u = new Float32Array(Math.max(...r.map(x => x.length))); r.forEach(x => { for (let i = 0; i < x.length; i++) u[i] += x[i]; }); return u; };
  const ruis = (sec, tau, f, q, soort) => zeef(vul(sec, t => toeval() * Math.exp(-t / tau)), f, q, soort);
  /* een beetje kamer om een droge klap */
  const kamer = (u, sec, sterk) => { const uit = new Float32Array(u.length + Math.round(sec * SR)); uit.set(u); [[0.011, .5], [0.017, .42], [0.023, .36], [0.031, .3], [0.043, .22], [0.059, .16], [0.071, .1]].forEach(([d, g]) => { const k = Math.round(d * SR); for (let i = 0; i < u.length && i + k < uit.length; i++) uit[i + k] += u[i] * g * sterk; }); return uit; };

  const TROM = {
    kick: {
      echt: () => { let p = 0; return topp(kamer(plus(vul(0.32, t => { p += (52 + 95 * Math.exp(-t * 48)) / SR; return Math.sin(TAU * p) * Math.exp(-t * 13); }), ruis(0.03, 0.006, 2600, 0.8, 'band')), 0.07, 0.5), 0.95); },
      dmx: () => { let p = 0; return topp(plus(vul(0.26, t => { p += (58 + 130 * Math.exp(-t * 40)) / SR; return Math.tanh(1.8 * Math.sin(TAU * p)) * Math.exp(-t * 15); }), ruis(0.02, 0.004, 3500, 0.7, 'band')), 0.95); },
      t808: () => { let p = 0; return topp(vul(0.75, t => { p += (49 + 110 * Math.exp(-t * 90)) / SR; return Math.sin(TAU * p) * Math.exp(-t * 5.2) * Math.min(1, t * 900); }), 0.95); },
      trap: () => { let p = 0; return topp(vul(0.2, t => { p += (55 + 170 * Math.exp(-t * 45)) / SR; return Math.tanh(2.6 * Math.sin(TAU * p)) * Math.exp(-t * 17); }), 0.9); }
    },
    snare: {
      echt: () => topp(kamer(plus(vul(0.2, t => (Math.sin(TAU * 188 * t) + 0.6 * Math.sin(TAU * 331 * t)) * Math.exp(-t * 26) * 0.8), ruis(0.26, 0.052, 3400, 0.5, 'band')), 0.09, 0.8), 0.85),
      dmx: () => topp(kamer(plus(vul(0.18, t => Math.sin(TAU * (175 + 60 * Math.exp(-t * 60)) * t) * Math.exp(-t * 22)), ruis(0.24, 0.07, 2400, 0.45, 'band')), 0.1, 1), 0.85),
      t808: () => topp(plus(vul(0.16, t => (Math.sin(TAU * 176 * t) + 0.7 * Math.sin(TAU * 331 * t)) * Math.exp(-t * 28) * 0.5), ruis(0.22, 0.05, 2500, 0.7, 'hoog')), 0.72),
      trap: () => topp(plus(TROM.klap.t808(), vul(0.1, t => Math.sin(TAU * 210 * t) * Math.exp(-t * 40) * 0.4)), 0.78)
    },
    rim: { echt: () => topp(plus(vul(0.09, t => Math.sin(TAU * 820 * t) * Math.exp(-t * 70) + Math.sin(TAU * 1720 * t) * Math.exp(-t * 90))), 0.55) },
    klap: { echt: () => { const r = ruis(0.22, 9, 1500, 0.9, 'band'); return topp(kamer(r.map((v, i) => { const t = i / SR; return v * (t < 0.024 ? Math.exp(-(t % 0.008) * 300) : Math.exp(-(t - 0.024) * 38)); }), 0.12, 1), 0.7); }, t808: () => { const r = ruis(0.32, 9, 1150, 1.1, 'band'); return topp(r.map((v, i) => { const t = i / SR; return v * (t < 0.03 ? Math.exp(-(t % 0.01) * 230) : Math.exp(-(t - 0.03) * 19)); }), 0.75); } },
    hat: { echt: () => topp(ruis(0.09, 0.016, 7200, 0.7, 'hoog'), 0.34), t808: () => topp(metaal(0.07, 0.014), 0.3), trap: () => topp(metaal(0.055, 0.011), 0.34) },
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
  /* getokkelde snaar: een ruisje in een lus die telkens iets doffer wordt. De lus is een heel aantal metingen lang, dus daarna wordt de toon precies gestemd. */
  const snaar = (n, sec, mix, demp) => { const f = hz(n), L = Math.max(2, Math.floor(SR / f - mix)), r = Float32Array.from({ length: L }, toeval), v = f * (L + mix) / SR, N = Math.round(sec * SR), u = new Float32Array(Math.ceil(N * v) + 2), uit = new Float32Array(N); let j = 0; for (let i = 0; i < u.length; i++) { const a = r[j], k = (j + 1) % L; r[j] = (a * (1 - mix) + r[k] * mix) * demp; j = k; u[i] = a; } for (let i = 0; i < N; i++) { const x = i * v, k = x | 0; uit[i] = u[k] + (u[k + 1] - u[k]) * (x - k); } return uit; };
  const KLINKER = { a: [690, 1150, 2500], aa: [790, 1400, 2650], e: [560, 1750, 2500], ee: [400, 2080, 2650], i: [400, 1950, 2550], ie: [290, 2250, 3000], o: [480, 850, 2500], oo: [420, 780, 2450], oe: [320, 760, 2300], u: [430, 1450, 2350], uu: [300, 1720, 2250], eu: [430, 1480, 2350], ij: [560, 1900, 2550], ui: [560, 1450, 2350], ou: [600, 1000, 2450], x: [480, 1450, 2400] };
  const LAAG = {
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
    pluk: (n, d) => { const s = Math.min(1.4, d + 0.25), u = snaar(n, s, 0.5, 0.9944); return topp(zeef(vul(s, (t, i) => u[i] * env(t, d, 0.001, 0.05)), 3600), 0.34); },
    lead: (n, d, naar) => { let p = 0; const f = glij(n, naar, d); return topp(zeef(vul(d + 0.08, t => { p = (p + f(t) / SR) % 1; return (p < 0.5 ? 1 : -1) * env(t, d, 0.004, 0.02); }), 2400), 0.2); },
    orkest: (n, d) => topp(plus(...[0, 12, 15, 19, 24, -12].map(x => zeef(zagen(d, 0.09, n + x, 4, 34, 0.004), 4200)), ruis(0.12, 0.03, 2000, 0.6, 'band')), 0.5),
    /* basgitaar: duim (slap) raakt de fret, pluk (pop) trekt een hoge snaar los, dood is alleen een tik */
    slap: (n, d) => topp(plus(zeef(harm(d, 0.03, n, k => [1, .9, .8, .7, .62, .5, .42][k - 1] || 2.6 / k, k => 1.4 + k * 1.1, 0.002), 4200), ruis(0.02, 0.004, 2600, 0.8, 'band').map(v => v * 0.5)), 0.62),
    pop: (n, d) => topp(plus(zeef(harm(Math.min(d, 0.16), 0.02, n, k => 1 / k ** 0.45, k => 4 + k * 1.4, 0.001), 700, 0.7, 'hoog'), ruis(0.016, 0.003, 4200, 0.8, 'band').map(v => v * 0.9)), 0.5),
    dood: (n) => topp(plus(vul(0.05, t => Math.sin(TAU * hz(n) * t) * Math.exp(-t * 70)), ruis(0.03, 0.007, 1500, 0.8, 'band').map(v => v * 0.7)), 0.34),
    /* synthesizerbas met een filter dat bij elke noot open- en dichtgaat */
    synbas: (n, d, naar) => { let p = 0, q = 0; const f = glij(n, naar, d); return topp(schuiver(vul(d + 0.1, t => { p = (p + f(t) / SR) % 1; q = (q + f(t) * 0.503 / SR) % 1; return ((2 * p - 1) + (q < 0.5 ? 0.7 : -0.7)) * env(t, d, 0.004, 0.025); }), t => 160 + 1500 * Math.exp(-t * 9), 3.2, 'laag'), 0.66); },
    /* ritmegitaar: korte, kale aanslag; kras is de gedempte slag ertussen */
    tjik: (n, d) => { const s = Math.min(0.5, d + 0.05), k = Math.min(d, 0.12), u = snaar(n, s, 0.38, 0.99); return topp(zeef(vul(s, (t, i) => u[i] * env(t, k, 0.001, 0.022)), 420, 0.7, 'hoog'), 0.3); },
    kras: () => topp(ruis(0.045, 0.011, 2300, 1.3, 'band'), 0.2),
    gitaar: (n, d) => { const s = Math.min(1.8, d + 0.2), u = snaar(n, s, 0.45, 0.9985); return topp(zeef(vul(s, (t, i) => u[i] * env(t, d, 0.001, 0.05)), 3200), 0.3); },
    wah: (n, d) => { const s = Math.min(d, 0.16); return topp(schuiver(LAAG.gitaar(n, s), t => 420 + 1700 * Math.sin(Math.PI * Math.min(1, t / (s + 0.09))), 3.4, 'band'), 0.3); },
    fuzz: (n, d, naar) => { let p = 0; const f = glij(n, naar, d); return topp(zeef(vul(d + 0.1, t => { p += f(t) * (1 + 0.006 * Math.sin(TAU * 5.6 * t)) / SR; return Math.tanh(6 * (Math.sin(TAU * p) + 0.4 * Math.sin(2 * TAU * p))) * env(t, d, 0.006, 0.03); }), 2600), 0.2); },
    /* clavinet: een snaar die tegen een aambeeldje slaat en bij loslaten meteen zwijgt */
    clav: (n, d) => topp(zeef(harm(Math.min(d, 0.5), 0.012, n, k => Math.abs(Math.sin(Math.PI * k * 0.13)) / k ** 0.35 + 0.05, k => 3 + k * 0.5, 0.001), 260, 0.7, 'hoog'), 0.3),
    lijzig: (n, d, naar) => { let p = 0; const f = glij(n, naar, d); return topp(vul(d + 0.08, t => { p += f(t) * (1 + 0.007 * Math.sin(TAU * 5.8 * t)) / SR; return (Math.sin(TAU * p) + 0.25 * Math.sin(TAU * 3 * p)) * env(t, d, 0.03, 0.03); }), 0.16); },
    /* talkbox: een synthesizer die door een mond gaat, dus klinkers zonder adem */
    praat: (n, d, naar) => { let p = 0; const f = glij(n, naar, d), u = vul(d + 0.06, t => { p = (p + f(t) / SR) % 1; return (2 * p - 1) * env(t, d, 0.01, 0.02); }); return topp(plus(schuiver(u, t => 330 + 480 * Math.sin(Math.PI * Math.min(1, t / d)), 5, 'band'), schuiver(u, t => 2000 - 900 * Math.sin(Math.PI * Math.min(1, t / d)), 8, 'band').map(v => v * 0.8), zeef(u, 2700, 8, 'band').map(v => v * 0.3)), 0.34); },
    trombone: (n, d, naar) => topp(zeef(zagen(d, 0.05, naar === undefined ? n : naar, 2, 8, 0.03), 1500, 0.9), 0.3),
    bari: (n, d) => topp(zeef(harm(d, 0.03, n, k => [1, .9, .9, .75, .6, .5, .4][k - 1] || 2.4 / k, () => 0.6, 0.012), 2200), 0.32),
    vibra: (n, d) => { const f = hz(n); return topp(vul(d + 0.6, t => (Math.sin(TAU * f * t) + 0.25 * Math.sin(TAU * f * 4 * t) * Math.exp(-t * 9)) * Math.exp(-t * 2.4) * (1 + 0.2 * Math.sin(TAU * 5.5 * t))), 0.24); },
    /* zangstem op toon: gaat met een klein boogje naar de noot en gaat daarna trillen */
    zang: (n, d, naar, o = {}) => { const F = KLINKER[o.kl || 'a'], f = glij(n, naar, d); let p = 0; const u = vul(d + 0.09, t => { p = (p + f(t) * 2 ** ((-0.9 * Math.exp(-t * 32) + 0.22 * Math.sin(TAU * 5.6 * t) * Math.min(1, Math.max(0, t - 0.16) * 5)) / 12) / SR) % 1; return ((p < 0.16 ? Math.sin(Math.PI * p / 0.16) : 0) - 0.1 + toeval() * 0.02) * env(t, d, 0.022, 0.03); }); return topp(plus(zeef(u, 300, 0.7).map(v => v * 0.5), zeef(u, F[0], 5, 'band'), zeef(u, F[1], 7, 'band').map(v => v * 0.8), zeef(u, F[2], 8, 'band').map(v => v * 0.5)), 0.42); },
    /* één lange lettergreep over een lijn van tonen: punten zijn [seconde, toon] */
    lijn: (punten, d, naar, o = {}) => { const F = KLINKER[o.kl || 'aa']; let p = 0, i = 0, nu = punten[0][1] - 1.5; const u = vul(d + 0.12, t => { while (i < punten.length - 1 && t >= punten[i + 1][0]) i++; const lang = t - punten[i][0]; nu += (punten[i][1] - nu) * 0.0011; p = (p + hz(nu + 0.28 * Math.sin(TAU * 5.6 * t) * Math.min(1, Math.max(0, lang - 0.2) * 5)) / SR) % 1; return ((p < 0.16 ? Math.sin(Math.PI * p / 0.16) : 0) - 0.1 + toeval() * 0.02) * env(t, d, 0.03, 0.05); }); return topp(plus(zeef(u, 300, 0.7).map(v => v * 0.5), zeef(u, F[0], 5, 'band'), zeef(u, F[1], 7, 'band').map(v => v * 0.8), zeef(u, F[2], 8, 'band').map(v => v * 0.5)), 0.5); },
    stem: (n, d, naar, o = {}) => { const F = KLINKER[o.kl || 'a'], f0 = hz(n); let p = 0; const bron = vul(d + 0.06, t => { p = (p + f0 * (1.05 - 0.1 * t / d) / SR) % 1; return ((p < 0.12 ? Math.sin(Math.PI * p / 0.12) : 0) + toeval() * 0.025) * env(t, d, 0.012, 0.018); }); return topp(plus(zeef(bron, F[0], 7, 'band'), zeef(bron, F[1], 9, 'band').map(v => v * 0.75), zeef(bron, F[2], 10, 'band').map(v => v * 0.4), ruis(0.022, 0.006, 3200, 0.8, 'band').map(v => v * 0.35)), 0.55); }
  };
  const los = (naam, ...a) => { const s = naam + JSON.stringify(a); if (!voorraad.has(s)) { if (voorraad.size > 900) voorraad.clear(); voorraad.set(s, LAAG[naam](...a)); } return voorraad.get(s); };
  const trom = (wat, kit) => { const s = 'trom' + wat + kit; if (!voorraad.has(s)) { const T = TROM[wat]; voorraad.set(s, (T[kit] || T.echt || T.t808)()); } return voorraad.get(s); };

  /* ---------- een groove opschrijven ----------
     { t: tempo, m: maten, sw: swing (0,5 is recht), spb: stappen per maat (16, of 12 voor een langzame kerkmaat), kit, d: { k: 'x...', s: '....x...' }, en per speler:
       bas:    ['bas', 28, '0__.0.3.']        → klank, grondtoon, per stap een cijfer: zoveel halve tonen erboven
       gitaar: ['tjik', 'E9', '..x...x.']     → klank, akkoorden (verdeeld over de lus), ritme
     In een patroon is . stil, _ doorklinken, k een gedempte slag. Boven de 9: a = 10, b = 11, c = 12, d = 13 … Onder nul: Z = −1, Y = −2, X = −3, W = −4, V = −5, U = −6, T = −7.
     Een speler mag ook een lijst van zulke partijen hebben. Als vierde ding kan { g: sterkte, o: opties, stap: noten per kwart anders } mee. */
  const SPELERS = ['slag', 'bas', 'gitaar', 'toets', 'blaas', 'stem'], TOON = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const SOORT = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], 9: [4, 7, 10, 14], m9: [3, 7, 10, 14], M9: [4, 7, 11, 14], 13: [4, 9, 10, 14], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], s: [5, 7, 10, 14], '7+9': [4, 10, 15], dim: [0, 3, 6, 9], 5: [0, 7, 12], '+': [0, 4, 8], '7+': [4, 8, 10] };
  const akkoord = (naam, laag = 55) => { const [, l, v, s] = /^([A-G])([b#]?)(.*)$/.exec(naam), g = (TOON[l] + (v === '#' ? 1 : v === 'b' ? 11 : 0)) % 12; return SOORT[s].map(x => { let n = g + x; while (n < laag) n += 12; while (n >= laag + 12) n -= 12; return n; }).sort((a, b) => a - b); };
  const cijfer = c => c >= '0' && c <= '9' ? +c : c >= 'a' && c <= 'j' ? c.charCodeAt(0) - 87 : c >= 'T' && c <= 'Z' ? c.charCodeAt(0) - 91 : null;
  const schoon = p => p.replace(/[| ]/g, '');
  const HOOGTE = { tjik: 60, gitaar: 55, wah: 60, clav: 55, orgel: 58, piano: 55, ep: 55, koper: 58, trombone: 48, bari: 43, strijk: 60, koor: 57, zang: 57, vibra: 62, pluk: 55 };
  /* partij → noten: [stap, [tonen], duur, sterkte, gedempt] */
  function partij([klank, wat, pat, o = {}], heel) {
    const p = schoon(pat), uit = [], akk = typeof wat === 'string' ? wat.trim().split(/\s+/) : null, L = Math.max(p.length, 1);
    for (let s = 0; s < heel; s++) { const c = p[s % L]; if (c === '.' || c === '_') continue; let d = 1; while (s + d < heel && p[(s + d) % L] === '_') d++; if (c === 'k') { uit.push([s, [wat], 1, .8, true]); continue; }
      if (akk) uit.push([s, akkoord(akk[Math.floor(s / heel * akk.length)], o.laag || HOOGTE[klank] || 55), d, c === 'X' ? 1.25 : c === 'o' ? .5 : 1]); else uit.push([s, [wat + cijfer(c)], d, 1]); }
    return uit;
  }
  const MIX = { slag: 1.2, bas: 0.88, gitaar: 1.45, toets: 0.95, blaas: 1.15, stem: 1 };
  const PLEK = { k: 'kick', s: 'snare', c: 'klap', h: 'hat', o: 'open', b: 'bel', r: 'rim', p: 'conga', q: 'conglaag', t: 'tamb', m: 'tom' }, STERK = { x: 1, X: 1.25, o: 0.3, '2': 0.8, '3': 0.75 };
  const lijst = p => !p ? [] : Array.isArray(p[0]) ? p : [p], maatvan = b => ({ spb: b.spb || 16, m: b.m || 2 });
  /* wat speelt elke speler, zonder klank: voor de tekening van het weefsel */
  function lees(b) { const { spb, m } = maatvan(b), heel = spb * m, uit = {}; SPELERS.forEach(r => { uit[r] = []; if (r === 'slag') for (const w in b.d || {}) { const p = schoon(b.d[w]); for (let s = 0; s < heel; s++) if (STERK[p[s % p.length]]) uit.slag.push([s, 1, STERK[p[s % p.length]] * (w === 'h' || w === 't' ? .45 : 1), w]); } else lijst(b[r]).forEach(q => partij(q, heel).forEach(([s, , d, g, k]) => uit[r].push([s, d, k ? .4 : g]))); }); return { heel, spb, m, stem: uit }; }
  function lus(b) {
    const { spb, m } = maatvan(b), heel = spb * m, stap = 240 / b.t / spb, n = Math.round(heel * stap * SR), sw = b.sw || 0.5, kit = b.kit || 'echt', uit = {}, som = new Float32Array(n);
    const tijd = (s, w = sw) => { if (spb !== 16) return s * stap; const h = Math.floor(s / 2) * 2, r = s - h; return (h + (r < 1 ? r * 2 * w : 2 * w + (r - 1) * 2 * (1 - w))) * stap; };
    for (const r of SPELERS) {
      const u = new Float32Array(n), leg = (x, sec, g) => { let i = Math.round(sec * SR) % n; if (i < 0) i += n; for (let j = 0; j < x.length; j++) { u[i] += x[j] * g; if (++i === n) i = 0; } }, laat = (b.laat && b.laat[r]) || 0;
      if (r === 'slag') for (const w in b.d || {}) { const p = schoon(b.d[w]), x = trom(PLEK[w], kit), g = (b.g && b.g[w]) || 1, sch = laat + ((b.laat && b.laat[w]) || 0); for (let s = 0; s < heel; s++) { const c = p[s % p.length], v = STERK[c]; if (!v) continue; const k = +c || 1; for (let i = 0; i < k; i++) leg(x, tijd(s) + sch + i * stap / k, v * g * (k > 1 ? 0.7 : 1)); } }
      else lijst(b[r]).forEach(q => { const o = q[3] || {}; partij(q, heel).forEach(([s, tonen, d, v, dood]) => { if (dood) return leg(los(r === 'bas' ? 'dood' : 'kras', r === 'bas' ? q[1] : 0), tijd(s) + laat, (o.g || 1) * v); const sec = Math.max(0.04, tijd(s + d) - tijd(s) - (o.kort ? 0 : 0.012)); tonen.forEach((t, i) => leg(los(q[0], t, +Math.min(sec, o.kort || 9).toFixed(3), undefined, o.o), tijd(s) + laat + (r === 'gitaar' ? i * 0.004 : 0), v * (o.g || 1) * (tonen.length > 2 ? 0.85 : 1))); }); });
      uit[r] = u; for (let i = 0; i < n; i++) som[i] += u[i] *= MIX[r];
    }
    let e = 0; for (let i = 0; i < n; i++) e += som[i] * som[i]; const g = Math.min(2, 0.17 / Math.sqrt(e / n + 1e-9)) * (b.hard || 1); SPELERS.forEach(r => { const u = uit[r]; for (let i = 0; i < n; i++) u[i] *= g; });
    return { sporen: uit, duur: n / SR, n, b, tijd, g };
  }
  wereld.Klank = { SR, hz, los, trom, lus, lees, zeef, schuiver, topp, plus, vul, akkoord, partij, SPELERS, KLINKER, LAAG };
})(globalThis);
if (typeof module !== 'undefined') module.exports = globalThis.Klank;
