/* Alle klank van deze pagina, zonder opnames. Klank.los maakt één geluid, Klank.riddim schrijft uit een stijl, een akkoordenrij en een baslijn een hele begeleiding,
   en Klank.lus mengt die tot een lus die naadloos rondloopt. Draait ook in Node, om na te meten.
   Telling: een maat heeft zestien stappen. Tel 1, 2, 3, 4 = stap 0, 4, 8, 12. De gitaar valt op de 'en': stap 2, 6, 10, 14. De bastrom van de one drop: stap 4 en 12. */
(function (wereld) {
  'use strict';
  const SR = 44100, TAU = 2 * Math.PI, hz = n => 440 * 2 ** ((n - 69) / 12), voorraad = new Map();
  let zaad = 7; const toeval = () => { zaad = (Math.imul(zaad, 1664525) + 1013904223) >>> 0; return zaad / 2147483648 - 1; };
  const vul = (sec, f) => { const n = Math.round(sec * SR), u = new Float32Array(n); for (let i = 0; i < n; i++) u[i] = f(i / SR, i); for (let i = 0; i < 200 && i < n; i++) u[n - 1 - i] *= i / 200; return u; };
  const topp = (u, top) => { let m = 0; for (const v of u) m = Math.max(m, Math.abs(v)); if (m) for (let i = 0; i < u.length; i++) u[i] *= top / m; return u; };
  /* tweedegraads filter; soort: laag, hoog, band */
  function zeef(u, f, q = 0.7, soort = 'laag') { const w = TAU * Math.min(f, SR * 0.45) / SR, c = Math.cos(w), a = Math.sin(w) / (2 * q), n = 1 + a, b = soort === 'laag' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : soort === 'hoog' ? [(1 + c) / 2, -1 - c, (1 + c) / 2] : [a, 0, -a], uit = new Float32Array(u.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < u.length; i++) { const x = u[i], y = (b[0] * x + b[1] * x1 + b[2] * x2 + 2 * c * y1 - (1 - a) * y2) / n; x2 = x1; x1 = x; y2 = y1; y1 = y; uit[i] = y; } return uit; }
  const plus = (...r) => { const u = new Float32Array(Math.max(...r.map(x => x.length))); r.forEach(x => { for (let i = 0; i < x.length; i++) u[i] += x[i]; }); return u; };
  const ruis = (sec, tau, f, q, soort) => zeef(vul(sec, t => toeval() * Math.exp(-t / tau)), f, q, soort);
  const kamer = (u, sec, sterk) => { const uit = new Float32Array(u.length + Math.round(sec * SR)); uit.set(u); [[0.011, .5], [0.017, .42], [0.023, .36], [0.031, .3], [0.043, .22], [0.059, .16], [0.071, .1]].forEach(([d, g]) => { const k = Math.round(d * SR); for (let i = 0; i < u.length && i + k < uit.length; i++) uit[i + k] += u[i] * g * sterk; }); return uit; };
  /* een vel dat aangeslagen wordt: begint iets hoger en zakt */
  const vel = (sec, f, extra, snel, uit) => { let p = 0; return vul(sec, t => { p += (f + extra * Math.exp(-t * snel)) / SR; return Math.sin(TAU * p) * Math.exp(-t * uit); }); };
  function metaal(sec, tau) { const f = [205, 304, 369, 522, 800, 1140].map(x => x * 1.6); return zeef(vul(sec, t => f.reduce((s, x) => s + Math.sign(Math.sin(TAU * x * t)), 0) * Math.exp(-t / tau)), 7600, 0.8, 'hoog'); }

  const TROM = {
    k: () => topp(kamer(plus(vel(0.36, 50, 80, 42, 11), ruis(0.02, 0.005, 2200, 0.8, 'band').map(v => v * 0.6)), 0.06, 0.4), 0.95),
    K: () => topp(vel(0.5, 46, 130, 60, 7).map(v => Math.tanh(v * 1.6)), 0.95),
    s: () => topp(kamer(plus(vel(0.2, 215, 40, 50, 24).map(v => v * 0.8), ruis(0.22, 0.05, 3800, 0.5, 'band')), 0.09, 0.8), 0.7),
    r: () => topp(kamer(vul(0.07, t => Math.sin(TAU * 1720 * t) * Math.exp(-t * 95) + 0.9 * Math.sin(TAU * 455 * t) * Math.exp(-t * 85)), 0.08, 0.5), 0.55),
    d: () => topp(plus(vel(0.15, 190, 90, 70, 26), ruis(0.16, 0.04, 2300, 0.6, 'hoog')), 0.72),
    c: () => { const r = ruis(0.3, 9, 1250, 1, 'band'); return topp(r.map((v, i) => { const t = i / SR; return v * (t < 0.03 ? Math.exp(-(t % 0.01) * 230) : Math.exp(-(t - 0.03) * 20)); }), 0.7); },
    h: () => topp(ruis(0.08, 0.014, 7400, 0.7, 'hoog'), 0.26),
    H: () => topp(metaal(0.06, 0.012), 0.24),
    o: () => topp(ruis(0.3, 0.075, 6500, 0.7, 'hoog'), 0.27),
    z: () => topp(ruis(0.09, 0.03, 6200, 0.9, 'band').map((v, i) => v * Math.min(1, i / 700)), 0.24),
    t: () => topp(kamer(vel(0.34, 262, 60, 30, 10), 0.07, 0.5), 0.55),
    m: () => topp(kamer(vel(0.42, 128, 50, 24, 8), 0.07, 0.5), 0.65),
    /* de drie trommels van nyabinghi: bas (open en gedempt), funde, repeater */
    B: () => topp(kamer(vel(0.9, 58, 26, 18, 4.2), 0.1, 0.5), 0.95),
    b: () => topp(vel(0.3, 60, 20, 30, 14), 0.6),
    f: () => topp(kamer(vel(0.3, 168, 24, 50, 13), 0.06, 0.4), 0.55),
    p: () => topp(kamer(vel(0.22, 318, 50, 60, 17), 0.05, 0.4), 0.5),
    q: () => topp(kamer(vel(0.26, 246, 36, 60, 14), 0.05, 0.4), 0.5),
    g: () => topp(plus(...[0, 0.018, 0.034, 0.05].map(d => { const n = new Float32Array(Math.round(0.12 * SR)), x = ruis(0.03, 0.007, 4600, 2, 'band'); n.set(x, Math.round(d * SR)); return n; })), 0.26)
  };
  const env = (t, duur, a, r) => Math.min(1, t / a) * (t < duur ? 1 : Math.exp(-(t - duur) / r));
  const harm = (duur, r, n, sterkte, uitsterven, a = 0.004) => { const f = hz(n), max = Math.floor(Math.min(18, 7500 / f)), len = Math.round((duur + r * 5) * SR), s = new Float32Array(len); for (let k = 1; k <= max; k++) { const w = TAU * f * k / SR, d = Math.exp(-uitsterven(k) / SR), c = Math.cos(w) * d, q = Math.sin(w) * d; let x = sterkte(k), y = 0; for (let i = 0; i < len; i++) { const x2 = x * c - y * q; y = x * q + y * c; x = x2; s[i] += y; } } return vul(duur + r * 5, (t, i) => s[i] * env(t, duur, a, r)); };
  const zagen = (duur, r, n, aantal, breed, a) => { const f = hz(n), ph = Array.from({ length: aantal }, (_, i) => i * 0.31 % 1), df = ph.map((_, i) => f * 2 ** ((aantal > 1 ? i / (aantal - 1) - 0.5 : 0) * breed / 1200) / SR); return vul(duur + r * 5, t => { let s = 0; for (let i = 0; i < aantal; i++) { ph[i] = (ph[i] + df[i]) % 1; const d = df[i], p = ph[i]; s += 2 * p - 1 - (p < d ? 2 * p / d - p * p / d / d - 1 : p > 1 - d ? ((p - 1) / d) ** 2 + 2 * (p - 1) / d + 1 : 0); } return s / aantal * env(t, duur, a, r); }); };
  const golf = (duur, r, n, breed, a, vib = 0) => { let p = 0; const f = hz(n); return vul(duur + r * 5, t => { p = (p + f * (1 + vib * Math.sin(TAU * 5.3 * t) * Math.min(1, t * 5)) / SR) % 1; return (p < breed ? 1 : -1) * env(t, duur, a, r); }); };
  const KLINKER = { a: [690, 1150, 2500], e: [560, 1750, 2500], i: [330, 2150, 2800], o: [450, 820, 2500], oe: [320, 760, 2300], x: [480, 1450, 2400] };
  const mond = (n, d, kl, glad) => { const F = KLINKER[kl], f0 = hz(n); let p = 0; const bron = vul(d + (glad ? 0.3 : 0.06), t => { p = (p + f0 * (glad ? 1 + 0.008 * Math.sin(TAU * 5.4 * t) * Math.min(1, t * 4) : 1.05 - 0.1 * t / d) / SR) % 1; return ((p < 0.14 ? Math.sin(Math.PI * p / 0.14) : 0) + toeval() * 0.02) * env(t, d, glad ? 0.03 : 0.012, glad ? 0.05 : 0.018); }); return plus(zeef(bron, F[0], glad ? 4 : 7, 'band'), zeef(bron, F[1], glad ? 6 : 9, 'band').map(v => v * 0.7), zeef(bron, F[2], 9, 'band').map(v => v * 0.35)); };
  const snaar = (n, d, demp, licht) => { const L = Math.round(SR / hz(n)), r = Float32Array.from({ length: L }, toeval); let j = 0; return zeef(vul(d, t => { const v = r[j], k = (j + 1) % L; r[j] = (r[j] + r[k]) * demp; j = k; return v * env(t, d - 0.05, 0.001, 0.02); }), licht); };

  const LAAG = {
    bas: (n, d) => topp(zeef(harm(d, 0.035, n, k => k === 1 ? 1 : k === 2 ? 0.5 : 0.36 / k, k => 0.5 + k * 1.5, 0.007), 620), 0.68),
    contrabas: (n, d) => topp(zeef(harm(Math.min(d, 0.42), 0.05, n, k => 1 / k, k => 3 + k * 1.8, 0.005), 950), 0.6),
    rumba: (n, d) => topp(harm(0.3, 0.05, n, k => k < 3 ? 1 / k : 0.2 / k, k => 6 + k * 5, 0.002), 0.6),
    digbas: (n, d) => topp(zeef(golf(d, 0.02, n, 0.5, 0.003), 560, 0.9), 0.56),
    sub: (n, d) => { const f = hz(n); return topp(vul(d + 0.12, t => Math.tanh(1.5 * Math.sin(TAU * f * t)) * env(t, d, 0.006, 0.03) * Math.exp(-t * 0.8)), 0.8); },
    skank: (n, d) => topp(zeef(plus(snaar(n, 0.15, 0.4955, 5200), snaar(n + 12, 0.12, 0.494, 5600).map(v => v * 0.35)), 420, 0.7, 'hoog'), 0.24),
    piano: (n, d) => topp(harm(Math.min(d, 0.4), 0.05, n, k => 1 / k ** 1.1, k => 1.5 + k * 1.1, 0.002), 0.21),
    orgel: (n, d) => { const f = hz(n); return topp(vul(d + 0.05, t => [[1, .8], [2, .55], [3, .5], [4, .25], [6, .1]].reduce((s, [k, g]) => s + g * Math.sin(TAU * f * k * t + 0.14 * Math.sin(TAU * 6.4 * t)), 0) * env(t, d, 0.006, 0.012)), 0.15); },
    koper: (n, d) => topp(zeef(zagen(d, 0.04, n, 3, 14, 0.025), 2300, 1), 0.26),
    melodica: (n, d) => topp(zeef(plus(golf(d, 0.05, n, 0.28, 0.03, 0.006), golf(d, 0.05, n + 0.06, 0.4, 0.03, 0.006)), 2600, 0.8), 0.22),
    fluit: (n, d) => { let p = 0; const f = hz(n); return topp(vul(d + 0.12, t => { p += f * (1 + 0.006 * Math.sin(TAU * 5.4 * t)) / SR; return (Math.sin(TAU * p) + 0.18 * Math.sin(TAU * 2 * p) + toeval() * 0.02) * env(t, d, 0.03, 0.03); }), 0.22); },
    banjo: (n, d) => topp(zeef(snaar(n, 0.34, 0.4965, 6500), 380, 0.7, 'hoog'), 0.3),
    gitaar: (n, d) => topp(snaar(n, Math.min(0.9, d + 0.2), 0.4985, 3200), 0.27),
    demp: (n, d) => topp(snaar(n, 0.16, 0.492, 1900), 0.34),
    synth: (n, d) => topp(zeef(golf(d, 0.04, n, 0.5, 0.004), 2600), 0.15),
    strijk: (n, d) => topp(zeef(zagen(d, 0.12, n, 5, 26, 0.09), 2800), 0.17),
    zang: (n, d) => topp(mond(n, d, ['o', 'a', 'oe'][n % 3], true), 0.34),
    praat: (n, d) => topp(mond(n, d, ['a', 'e', 'i', 'o', 'x'][(n * 7 + Math.round(d * 100)) % 5], false), 0.42)
  };
  const los = (naam, n, d) => { const s = naam + n + '/' + d; if (!voorraad.has(s)) { if (voorraad.size > 900) voorraad.clear(); voorraad.set(s, LAAG[naam](n, d)); } return voorraad.get(s); };
  const trom = w => { const s = 'trom' + w; if (!voorraad.has(s)) voorraad.set(s, TROM[w]()); return voorraad.get(s); };
  const noten = s => s.trim().split(/\s+/).map(x => { const [, t, n, d] = /^([\d.]+):([-\d,]+)\/([\d.]+)$/.exec(x); return [+t, n.split(',').map(Number), +d]; });

  /* Een lus: { t: tempo, m: maten, sw: swing van de halve tellen (0,5 = recht), d: { letter: 'x...' }, l: [[klank, noten, sterkte]], echo: { klanken, stap, terug } } */
  const STERK = { x: 1, X: 1.2, o: 0.4 };
  function lus(b) {
    const m = b.m || 2, heel = 16 * m, stap = 15 / b.t, n = Math.round(heel * stap * SR), uit = new Float32Array(n), nat = b.echo ? new Float32Array(n) : null, sw = b.sw || 0.5;
    const tijd = s => { const h = Math.floor(s / 4) * 4, r = s - h; return (h + (r < 2 ? r * 2 * sw : 4 * sw + (r - 2) * 2 * (1 - sw))) * stap; };
    const leg = (u, sec, g, w) => { const doel = [uit]; if (nat && b.echo.k.includes(w)) doel.push(nat); for (const d of doel) { let i = ((Math.round(sec * SR) % n) + n) % n; for (let j = 0; j < u.length; j++) { d[i] += u[j] * g; if (++i === n) i = 0; } } };
    for (const w in b.d || {}) { const p = b.d[w].replace(/[| ]/g, ''), u = trom(w), g = (b.g && b.g[w]) || 1; for (let s = 0; s < heel; s++) { const v = STERK[p[s % p.length]]; if (v) leg(u, tijd(s), v * g, w); } }
    for (const [naam, r, g = 1] of b.l || []) for (const [t, akk, d] of (typeof r === 'string' ? noten(r) : r)) if (t < heel) akk.forEach(x => leg(los(naam, x, +(d * stap).toFixed(4)), tijd(t), g, naam));
    if (b.los) for (const [sec, u, g] of b.los) leg(u, sec, g, '');
    if (nat) { /* bandecho: elke herhaling zachter en doffer, en de staart loopt door over de naad */ let e = zeef(nat, 2600); e = zeef(e, 260, 0.7, 'hoog'); const k = Math.round(b.echo.stap * stap * SR); for (let r = 1, g = b.echo.terug; r < 9 && g > 0.04; r++, g *= b.echo.terug) { for (let i = 0; i < n; i++) uit[(i + r * k) % n] += e[i] * g * 1.5; e = zeef(e, 2400); } }
    let u = b.laag ? zeef(uit, b.laag) : uit; if (b.kaal) return u; if (b.plaat) for (let i = 0; i < n; i++) u[i] += (toeval() * 0.006 + (Math.abs(toeval()) > 0.99985 ? toeval() * 0.25 : 0)) * b.plaat;
    let e = 0; for (let i = 0; i < n; i++) { u[i] = Math.tanh(u[i] * 0.8); e += u[i] * u[i]; } const maat = Math.min(1.8, 0.2 / Math.sqrt(e / n + 1e-9)); for (let i = 0; i < n; i++) u[i] = Math.tanh(u[i] * maat) * 0.95; return u;
  }

  /* ---------- van stijl naar noten ---------- */
  const TOON = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
  const akkoord = s => { const [, r, mol] = /^([A-G](?:#|b)?)(m?)$/.exec(s); return { r: TOON[r], d: mol ? 3 : 4, mol: !!mol }; };
  const ligging = a => [0, a.d, 7].map(x => { let n = 57 + ((a.r + x - 9) % 12 + 12) % 12; return n < 59 ? n + 12 : n; }).sort((x, y) => x - y);
  const grond = a => { const n = 24 + a.r; return n < 28 ? n + 12 : n > 38 ? n - 12 : n; };
  /* Baslijnen over twee maten. Per noot stap:trap/lengte; trap in halve tonen boven de grondtoon, t is de terts van het akkoord. Waar niets staat, is het stil. */
  const BAS = {
    loop: '0:0/3 4:t/3 8:7/3 12:9/3 16:0/3 20:t/3 24:7/3 28:5/3', loop2: '0:0/3 4:7/3 8:12/3 12:7/3 16:0/3 20:t/3 24:5/3 28:7/3',
    praat: '0:0/1.6 2:0/1 3:t/1 6:7/2 10:5/1.4 12:t/2 16:0/1.6 18:0/1 19:t/1 22:7/3', gat: '2:0/1 3:0/1 4:t/1.6 6:7/2.4 12:7/1 13:5/1 14:t/1.4 18:0/1 19:0/1 20:7/3',
    zwaar: '0:0/3 6:0/1.4 8:7/2.4 16:0/3 22:0/1.4 24:-5/2.4 28:-2/2', wieg: '0:0/2.4 3:7/1 4:7/1.6 8:0/2.4 11:t/1 12:t/1.6 16:0/2.4 19:7/1 20:7/1.6 26:5/1.4 28:t/2',
    drup: '4:0/2 7:0/1 8:7/2 11:5/1 12:t/2.4 20:0/2 23:0/1 24:7/3', trap: '0:0/1.4 2:0/1.4 4:0/1.4 6:t/1.4 8:5/1.4 10:t/1.4 12:0/2 16:0/1.4 18:0/1.4 20:0/1.4 22:-2/1.4 24:-5/3',
    marcheer: '0:0/1.5 2:0/1.5 4:7/1.5 6:0/1.5 8:0/1.5 10:0/1.5 12:t/1.5 14:5/1.5 16:0/1.5 18:0/1.5 20:7/1.5 22:0/1.5 24:0/3', lang: '0:0/6 8:7/3 12:5/3 16:0/6 26:t/2 28:-2/3',
    vraag: '0:12/1.4 2:7/1.4 4:0/3 10:0/1 11:t/1 12:5/2 16:12/1.4 18:7/1.4 20:0/4', twee: '0:0/3 8:7/3 16:0/3 24:7/3', acht: '0:0/1 2:0/1 3:0/1 6:0/1 8:t/1 10:t/1 11:5/1 14:5/1 16:0/1 18:0/1 19:0/1 22:0/1 24:-2/1 26:-2/1 27:-2/1 30:-5/1',
    sprong: '0:0/2 3:0/2 6:12/1.4 8:0/2 11:0/2 14:7/1.4 16:0/2 19:0/2 22:12/1.4 24:-2/2 27:-2/2 30:7/1.4', stip: '0:0/3 6:0/3 16:0/3 22:t/3 28:-2/2', boogie: '0:0/1.8 2:0/1.4 4:t/1.8 6:t/1.4 8:7/1.8 10:7/1.4 12:9/1.8 14:7/1.4 16:0/1.8 18:0/1.4 20:t/1.8 22:t/1.4 24:7/1.8 26:9/1.4 28:7/1.8 30:t/1.4'
  };
  const op = s => [...s].reduce((r, c, i) => (c !== '.' && r.push(i), r), []);
  /* een stijl: trommels, wie er de slag geeft, en welke bas */
  const STIJL = {
    trommels: { d: { B: 'x.......', b: '....x...', f: '..x...x...x...x.', q: '...x..x....xx...', p: '.....x...x....xx' } },
    kumina: { d: { m: 'x..x..x.x..x..x.', t: '..x..x.x..x..x.x', z: 'x.x.x.x.' } },
    werklied: { d: { m: 'x.......x.......', c: '....x.......x...' } },
    mento: { sw: .54, d: { z: 'x.x.x.x.', f: '...x..x....x..x.' }, comp: [['banjo', '.xxx.xxx.xxx.xxx', .8], ['gitaar', '..x...x...x...x.', .7]], bas: 'rumba' },
    rnb: { sw: .64, d: { k: 'x.......x.......', s: '....x.......x...', h: 'x.x.x.x.' }, comp: [['piano', '..x...x...x...x.', .9]], bas: 'contrabas' },
    ska: { sw: .57, d: { k: '....x.......x...', r: '....x.......x...', o: '..x...x...x...x.' }, comp: [['piano', '..x...x...x...x.', .9], ['skank', '..x...x...x...x.', 1], ['koper', '..x...x...x...x.', .42]], bas: 'contrabas', kort: 1 },
    rocksteady: { sw: .54, d: { k: '....x.......x...', r: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, comp: [['skank', '..x...x...x...x.', 1.1], ['piano', '..x...x...x...x.', .7]], bas: 'bas', demp: 1 },
    vroeg: { sw: .53, d: { k: '....x.......x...', r: '....x.......x...', h: 'x.xxx.xxx.xxx.xx' }, comp: [['skank', '..xx..xx..xx..xx', .95], ['orgel', '.x.x.x.x.x.x.x.x', .75]], bas: 'bas' },
    onedrop: { sw: .54, d: { k: '....x.......x...', r: '....x.......x...', h: 'x.x.x.x.x.xxx.x.' }, comp: [['skank', '..x...x...x...x.', 1.15], ['piano', '..x...x...x...x.', .5], ['orgel', '.xx..xx..xx..xx.', .75]], bas: 'bas' },
    rockers: { sw: .52, d: { k: 'x...x...x...x...', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' }, g: { h: .8 }, comp: [['skank', '..x...x...x...x.', 1.15], ['orgel', '.xx..xx..xx..xx.', .8]], bas: 'bas' },
    steppers: { sw: .52, d: { k: 'x.x.x.x.x.x.x.x.', r: '....x.......x...', h: 'x.x.x.x.x.xxx.x.' }, g: { k: .85 }, comp: [['skank', '..x...x...x...x.', 1.15], ['orgel', '.xx..xx..xx..xx.', .75]], bas: 'bas' },
    dub: { sw: .53, d: { k: '....x.......x...', r: '....x...................x.......', h: 'x.x.x.x.x.xxx.x.' }, comp: [['skank', '..x.....................x.......', 1.3]], bas: 'bas', echo: { k: ['skank', 'r', 'melodica', 't', 'zang'], stap: 3, terug: .62 } },
    lovers: { sw: .55, d: { k: '....x.......x...', r: '....x.......x...', h: 'x.x.x.x.x.x.x.xx' }, comp: [['skank', '..x...x...x...x.', .85], ['strijk', 'x...............', 1, 14], ['orgel', '.xx..xx..xx..xx.', .6]], bas: 'bas' },
    tweetone: { sw: .52, d: { k: 'x...x...x...x...', s: '....x.......x...', o: '..x...x...x...x.' }, comp: [['skank', '..x...x...x...x.', 1.3], ['orgel', '..x...x...x...x.', .8]], bas: 'bas' },
    rubadub: { sw: .53, d: { k: 'x.......x.......', r: '....x.......x...', s: '..............x.', h: 'x.x.x.x.x.x.x.x.' }, comp: [['skank', '..x...x...x...x.', 1.1], ['piano', '..x...x...x...x.', .6]], bas: 'bas' },
    digitaal: { d: { K: 'x.....x.x.....x.', d: '....x.......x..x', H: 'x.x.x.x.x.x.x.x.' }, comp: [['synth', '..x...x...x...x.', 1.1]], bas: 'digbas' },
    ragga: { d: { K: 'x...x...x...x...', d: '...x..x....x..x.', H: '..x...x...x...x.' }, comp: [['synth', '..x...x...x...x.', .8]], bas: 'digbas' },
    klapritme: { d: { c: 'x..x..x.x..x..x.', K: 'x.......x.......', z: 'x.x.x.x.' }, comp: [['synth', 'x.....x...x.....', .9]], bas: 'sub' },
    modern: { d: { K: 'x.....x.........', d: '...x..x....x..x.', H: 'x.xxx.x.x.xxxxx.' }, comp: [['strijk', 'x...............', .9, 15]], bas: 'sub' },
    afro: { sw: .52, d: { k: 'x...x...x...x...', r: '...x..x....x..x.', z: 'x.xxx.xx' }, comp: [['orgel', '..x...x...x...x.', .9], ['gitaar', 'x..x..x...x.x...', .7]], bas: 'bas' },
    samba: { sw: .53, d: { m: '....x.......x...', B: 'x.......x.......', d: 'x..xx.x.x..xx.xx', t: '..x..x....x..x..' }, g: { d: .55 }, comp: [['skank', '..x...x...x...x.', .9]], bas: 'bas' }
  };
  /* Een kleine wijs die altijd bij de akkoorden past: vaste ritmes, en tonen uit het akkoord en de vijftonige ladder. Hetzelfde nummer geeft altijd dezelfde wijs. */
  const RITME = ['0/3 4/1 5/1 6/2 10/4 16/3 20/1 21/1 22/5', '2/2 5/1 6/2 8/1 10/3 18/2 21/1 22/2 24/4', '0/1 2/1 3/2 6/2 12/3 16/1 18/1 19/2 22/2 26/4', '4/2 6/1 7/2 10/4 20/2 22/1 23/2 26/5', '0/6 8/2 10/2 12/4 18/2 20/2 22/7'], PRAAT = ['0/1 2/1 3/1 4/1 6/1 7/1 8/1 10/2 14/1 15/1 16/1 18/1 19/1 20/1 22/2 26/1 27/1 28/2', '1/1 2/1 3/1 5/1 6/1 7/1 8/2 12/1 13/1 14/1 16/1 18/1 19/1 21/1 22/1 23/1 24/3', '0/2 3/1 4/1 5/1 6/2 10/1 11/1 12/2 16/2 19/1 20/1 21/1 22/2 28/1 29/1 30/1'];
  function wijs(akk, nr, soort) {
    let z = nr * 2654435761 >>> 0; const r = k => { z = (Math.imul(z, 1103515245) + 12345) >>> 0; return (z >>> 16) % k; }, R = soort === 'praat' ? PRAAT : RITME, hoog = soort === 'praat' ? 52 : soort === 'koper' ? 60 : 67, toon = akk[0], ladder = (toon.mol ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]).map(x => (x + toon.r) % 12);
    let n = hoog; return R[nr % R.length].split(' ').map((x, i, a) => { const [s, d] = x.split('/').map(Number), A = akk[Math.floor(s / 32 * akk.length)], raak = [0, A.d, 7].map(q => (q + A.r) % 12), vast = s % 8 === 0 || i === a.length - 1; if (soort === 'praat') return [s, [hoog + [0, 0, 3, -2, 0, 5][r(6)]], d * .8]; let best = n, prijs = 99; for (let q = hoog - 5; q <= hoog + 9; q++) { const pc = q % 12; if (vast ? !raak.includes(pc) : !ladder.includes(pc)) continue; const p = Math.abs(q - n - (r(7) - 3)) + (q === n ? 1.5 : 0); if (p < prijs) { prijs = p; best = q; } } n = best; return [s, [n], d * .92]; });
  }
  /* riddim({ s: stijl, t: tempo, a: 'Am G', b: 'praat', w: [klank, nummer, sterkte] }) geeft een lus-beschrijving. zonder: lagen die je weglaat. */
  function riddim(o) {
    const S = STIJL[o.s], akk = (o.a || 'Am').split(' ').map(akkoord), per = 32 / akk.length, bij = s => akk[Math.floor(s / per)], l = [], weg = o.zonder || [];
    if (!weg.includes('comp')) for (const [naam, pat, g, len] of S.comp || []) { const p = pat.length < 32 ? pat + pat : pat; l.push([naam, op(p).map(s => [s, naam === 'banjo' ? [ligging(bij(s))[[0, 2, 1, 2][s % 4]] + 12] : ligging(bij(s)).slice(), len || (S.kort ? .7 : .9)]), g]); }
    if (S.bas && o.b && !weg.includes('bas')) { const ns = BAS[o.b].split(' ').map(x => { const [, s, t, d] = /^([\d.]+):(-?\d+|t)\/([\d.]+)$/.exec(x), A = bij(+s); return [+s, [grond(A) + (t === 't' ? A.d : +t)], +d]; }); l.push([S.bas, ns, o.bg || 1.15]); if (S.demp) l.push(['demp', ns.map(([s, n]) => [s, [n[0] + 24], 1]), .6]); }
    if (o.w && !weg.includes('wijs')) l.push([o.w[0], wijs(akk, o.w[1], o.w[0]), o.w[2] || 1]);
    const d = weg.includes('trom') ? {} : { ...S.d, ...(o.d || {}) }; for (const k in d) if (!d[k]) delete d[k];
    return { t: o.t, m: 2, sw: o.sw || S.sw || .5, d, g: S.g, l, echo: o.echo === undefined ? S.echo : o.echo, plaat: o.plaat, laag: o.laag };
  }
  wereld.Klank = { SR, hz, los, trom, lus, zeef, noten, topp, plus, riddim, STIJL, BAS, akkoord, ligging, grond, wijs, vul };
})(globalThis);
if (typeof module !== 'undefined') module.exports = globalThis.Klank;
