/* Alle klanken van de blues-pagina, uitgerekend uit formules. Geen geluidsbestand, geen browser nodig: dit draait ook in een worker en in Node.
   render({ duur, noten, versterkt, plaat, tril }) geeft per speler een spoor terug.
   Een noot: { r: speler, i: instrument, t: begin en d: duur in seconden, m: toonhoogte (69 = de a van 440 Hz), v: sterkte,
   buig: [[seconde, halve tonen erbij], ...], vib: [halve tonen, keer per seconde, begin], k: klinker } */
(function (wereld) {
  'use strict';
  const SR = 32000, TAU = Math.PI * 2, SPELERS = ['stem', 'harp', 'gitaar', 'toets', 'blaas', 'bas', 'slag'], hz = m => 440 * 2 ** ((m - 69) / 12), klem = (x, a, z) => x < a ? a : x > z ? z : x;
  let zaad = 9; const ruis = () => { zaad = (zaad * 16807) % 2147483647; return zaad / 1073741823.5 - 1; };

  /* toonhoogte in de tijd: buigen gaat vloeiend van punt naar punt, trillen begint pas na een tijdje */
  function verloop({ m, buig, vib }) {
    const B = buig || [[0, 0]], [diep, snel, na] = vib || [0, 5, 0];
    return s => {
      let x = B[0][1]; if (s >= B[B.length - 1][0]) x = B[B.length - 1][1];
      else for (let i = 1; i < B.length; i++) if (s < B[i][0]) { if (s > B[i - 1][0]) { const q = (s - B[i - 1][0]) / (B[i][0] - B[i - 1][0]); x = B[i - 1][1] + (B[i][1] - B[i - 1][1]) * q * q * (3 - 2 * q); } else x = B[i - 1][1]; break; }
      if (diep && s > na) x += diep * Math.min(1, (s - na) / .25) * Math.sin(TAU * snel * (s - na)); return m + x;
    };
  }

  /* een snaar: een ruisje dat rondloopt in een lus. De lengte van de lus is de toonhoogte, en die mag onderweg veranderen: zo glijdt een fles.
     licht: hoe scherp de aanslag, lang: na hoeveel seconden hij weg is, kap: hoe snel hij stopt na het eind */
  const SNAAR = {
    gitaar: { licht: .55, lang: 3.2, dof: .32, plek: .17, kap: .09, g: .8 }, staal: { licht: .8, lang: 4, dof: .22, plek: .11, kap: .12, g: .75 }, duim: { licht: .3, lang: 2.2, dof: .45, plek: .24, kap: .07, g: .95 }, hak: { licht: .6, lang: .7, dof: .4, plek: .15, kap: .03, g: .7 },
    elek: { licht: .7, lang: 5, dof: .2, plek: .22, kap: .06, g: .7 }, banjo: { licht: 1, lang: .8, dof: .3, plek: .09, kap: .04, g: .7 }, ngoni: { licht: .7, lang: .55, dof: .42, plek: .13, kap: .04, g: .85 }, bas: { licht: .2, lang: 1.6, dof: .55, plek: .3, kap: .08, g: 1.25 }, elbas: { licht: .32, lang: 3, dof: .4, plek: .25, kap: .07, g: 1.1 }
  };
  function snaar(x, t0, n, S) {
    const f = verloop(n), N = 4096, lus = new Float32Array(N), P = SR / hz(f(0)), v = n.v ?? .8, start = Math.floor(t0 * SR), eind = Math.floor((n.d + S.kap * 5) * SR), los = Math.floor(n.d * SR); let y = 0, som = 0;
    const L = Math.ceil(P), a = klem(S.licht * (.5 + .6 * v), .08, 1), kam = Math.max(1, Math.round(P * S.plek)), ex = new Float32Array(L); for (let i = 0; i < L; i++) { y += (ruis() - y) * a; ex[i] = y; som += y; } som /= L; let top = 1e-6; for (let i = 0; i < L; i++) { lus[i] = ex[i] - som - .8 * (ex[(i - kam + L) % L] - som); top = Math.max(top, Math.abs(lus[i])); } for (let i = 0; i < L; i++) lus[i] /= top;
    let w = L, vorig = 0, D = P - S.dof, g = 1, weg = 1; const dv = Math.exp(-1 / (S.kap * SR));
    for (let i = 0; i < eind; i++) {
      if (!(i & 15)) { const F = hz(f(i / SR)); D = SR / F - S.dof; g = 10 ** (-3 / (S.lang * F)); }
      if (i > los) weg *= dv; const p = w - D, j = Math.floor(p), q = p - j, r = lus[(j + N) & (N - 1)] * (1 - q) + lus[(j + 1 + N) & (N - 1)] * q, u = ((1 - S.dof) * r + S.dof * vorig) * g; vorig = r; lus[w & (N - 1)] = u; w++;
      const k = start + i; if (k >= 0 && k < x.length) x[k] += r * v * S.g * weg * Math.min(1, i / 24);
    }
  }

  /* zaagtand zonder valse bijtonen, de bron voor stem, mondharmonica, viool en blazers */
  const poly = (p, d) => p < d ? (p /= d, p + p - p * p - 1) : p > 1 - d ? (p = (p - 1) / d, p * p + p + p + 1) : 0;
  const top = (f, q) => { const w = TAU * f / SR, a = Math.sin(w) / (2 * q), b = 1 + a; return { b0: a / b, a1: -2 * Math.cos(w) / b, a2: (1 - a) / b, x1: 0, x2: 0, y1: 0, y2: 0 }; };
  const door = (F, x) => { const y = F.b0 * (x - F.x2) - F.a1 * F.y1 - F.a2 * F.y2; F.x2 = F.x1; F.x1 = x; F.y2 = F.y1; F.y1 = y; return y; };
  const KLINKER = { aa: [780, 1250, 2600], a: [680, 1100, 2500], o: [470, 850, 2450], oe: [340, 780, 2300], e: [540, 1700, 2500], ee: [430, 2000, 2700], i: [380, 1950, 2600], ie: [290, 2200, 2950], u: [400, 1500, 2300], m: [260, 900, 2100] };
  function stem(x, t0, n, { rauw = .25, g = .95 } = {}) {
    const f = verloop({ vib: [.32, 5.4, .28], buig: [[0, -1.3], [.09, 0]], ...n }), v = n.v ?? .8, V = KLINKER[n.k || 'a'], [a, b, c] = V.map((q, i) => top(q, [6, 9, 11][i])), start = Math.floor(t0 * SR), eind = Math.floor((n.d + .12) * SR); let p = 0, s = 0, trek = 0, zacht = 0;
    for (let i = 0; i < eind; i++) { const t = i / SR; if (!(i & 15)) s = hz(f(t)) / SR; p += s; if (p >= 1) { p -= 1; trek = ruis() * rauw; } const z = (2 * p - 1 - poly(p, s)) * (1 + trek); zacht += (z - zacht) * .35; const lucht = ruis() * .05, in_ = zacht + lucht, e = Math.min(1, t / .045) * (t > n.d ? Math.exp(-(t - n.d) / .035) : 1) * (.85 + .15 * Math.exp(-t / .2)); const k = start + i; if (k >= 0 && k < x.length) x[k] += (door(a, in_) * 1.15 + door(b, in_) * .85 + door(c, in_) * .5 + in_ * .05) * e * v * g; }
  }
  /* mondharmonica: twee tongetjes, een mond en een hand die open- en dichtgaat (wah: 0 dicht, 1 open) */
  function harp(x, t0, n) {
    const f = verloop({ buig: [[0, -.35], [.05, 0]], ...n }), v = n.v ?? .8, A = top(1150, 1.6), B = top(2300, 2.2), start = Math.floor(t0 * SR), eind = Math.floor((n.d + .08) * SR), wah = n.wah; let p = 0, q = .3, s = 0, y = 0;
    for (let i = 0; i < eind; i++) { const t = i / SR; if (!(i & 15)) s = hz(f(t)) / SR; p += s; if (p >= 1) p -= 1; q += s * 1.0025; if (q >= 1) q -= 1; const z = (p < .28 ? 1 : -.39) + (2 * q - 1 - poly(q, s)) * .55 + ruis() * .04, h = wah ? .18 + .5 * (.5 - .5 * Math.cos(TAU * wah * t)) : .5; y += (z - y) * h; const e = Math.min(1, t / .03) * (t > n.d ? Math.exp(-(t - n.d) / .02) : 1), k = start + i; if (k >= 0 && k < x.length) x[k] += (y * .3 + door(A, y) * .8 + door(B, y) * .35) * e * v * .42 * (wah ? .6 + .8 * h : 1); }
  }
  /* blazers en strijkers: een zaagtand door een filter dat met de adem mee opengaat */
  const ADEM = { sax: [2100, .03, .22], kornet: [2600, .02, .2], tuba: [420, .03, .55], viool: [3000, .05, .17], klarinet: [1900, .02, .2], kazoo: [3500, .02, .13], kruik: [260, .02, .9] };
  function adem(x, t0, n, [F, op, g]) {
    const f = verloop({ vib: [.2, 5.2, .25], buig: [[0, -.5], [.05, 0]], ...n }), v = n.v ?? .8, start = Math.floor(t0 * SR), eind = Math.floor((n.d + .1) * SR), hol = n.i === 'klarinet'; let p = 0, s = 0, a = 0, b = 0;
    for (let i = 0; i < eind; i++) { const t = i / SR; if (!(i & 15)) s = hz(f(t)) / SR; p += s; if (p >= 1) p -= 1; let z = 2 * p - 1 - poly(p, s); if (hol) { const h = (p + .5) % 1; z = (z - (2 * h - 1 - poly(h, s))) * .7; } const c = klem((F * (.4 + .9 * v) * (.6 + .4 * Math.min(1, t / .07)) + hz(n.m) * .6) * TAU / SR, .01, .8); a += (z + ruis() * .03 - a) * c; b += (a - b) * c; const e = Math.min(1, t / op) * (t > n.d ? Math.exp(-(t - n.d) / .03) : 1), k = start + i; if (k >= 0 && k < x.length) x[k] += b * e * v * g * 1.7; }
  }
  /* toetsen: een stapel boventonen die elk hun eigen tijd uitklinken; een orgel klinkt gewoon door */
  function toets(x, t0, n) {
    const f = hz(n.m), v = n.v ?? .8, org = n.i === 'orgel', M = org ? [[.5, .7], [1, 1], [1.5, .5], [2, .5], [3, .25], [4, .2]] : Array.from({ length: Math.min(14, Math.floor(6500 / f)) }, (_, k) => [(k + 1) * Math.sqrt(1 + .0004 * (k + 1) ** 2), (Math.abs(Math.sin(Math.PI * (k + 1) / 7.3)) + .12) / (k + 1) ** (1.15 - .3 * v)]), start = Math.floor(t0 * SR), kap = org ? .03 : .07, eind = Math.floor((n.d + kap * 5) * SR), los = Math.floor(n.d * SR);
    M.forEach(([h, a], j) => { for (const zw of org ? [1] : [1, 1.0009]) { const w = TAU * f * h * zw / SR, c = 2 * Math.cos(w), q = org ? 1 : Math.exp(-1 / ((1.3 * (220 / f) ** .4) / (1 + j * .35) * SR)), dq = Math.exp(-1 / (kap * SR)); let y1 = 0, y2 = -Math.sin(w), e = a * v * (org ? .085 : .13); for (let i = 0; i < eind; i++) { const k = start + i, y = c * y1 - y2; y2 = y1; y1 = y; if (k >= 0 && k < x.length) x[k] += y * e * Math.min(1, i / (org ? 200 : 40)); e *= q; if (i > los) e *= dq; } } });
  }
  /* slagwerk, van een laars op een plank tot een bekken */
  const e = (t, d) => Math.exp(-t / d), si = (f, t) => Math.sin(TAU * f * t), met = (t, F) => F.reduce((s, f) => s + Math.sign(si(f, t)), 0) / F.length, BEK = [2137, 3011, 3727, 4409, 5231];
  const SLAG = {
    stamp: [.3, (t, r, h, l) => Math.sin(TAU * (68 * t + 1.4 * (1 - e(t, .02)))) * e(t, .07) + l * .8 * e(t, .025)], klap: [.16, (t, r, h, l) => (r * .5 + l) * (e(Math.abs(t - .004), .003) + .7 * e(Math.abs(t - .013), .003) + (t > .02 ? e(t - .02, .03) : 0))], hamer: [.6, (t, r) => (si(1230, t) * .5 + si(2710, t) * .35 + si(4180, t) * .2) * e(t, .12) + r * .5 * e(t, .004) + si(90, t) * .6 * e(t, .04)], bijl: [.16, (t, r, h, l) => (si(420, t) * .6 + si(990, t) * .3) * e(t, .022) + l * .9 * e(t, .012)],
    grote: [.34, (t, r) => Math.sin(TAU * (54 * t + 3 * (1 - e(t, .028)))) * e(t, .11) + r * .1 * e(t, .004)], snaar: [.24, (t, r, h) => h * .8 * e(t, .065) + (si(186, t) + si(331, t) * .5) * .45 * e(t, .045)], rand: [.09, (t, r) => si(1650, t) * .6 * e(t, .012) + si(620, t) * .4 * e(t, .012) + r * .2 * e(t, .006)], veeg: [.3, (t, r, h) => h * .5 * Math.sin(Math.PI * Math.min(1, t / .28)) ** 1.5], hihat: [.09, (t, r, h) => (met(t, BEK) * .3 + h * .6) * e(t, .022)], ride: [.6, (t, r, h) => met(t, BEK) * (.35 * e(t, .05) + .16 * e(t, .25)) + h * .3 * e(t, .02)], open: [.35, (t, r, h) => (met(t, BEK) * .35 + h * .6) * e(t, .12)],
    was: [.1, (t, r, h) => h * (.5 + .5 * Math.sign(si(190, t))) * e(t, .03)], tom: [.4, t => Math.sin(TAU * (105 * t + 1.2 * (1 - e(t, .04)))) * e(t, .15)], fluittrom: [.2, (t, r, h) => h * .6 * e(t, .05) + Math.sin(TAU * 240 * t) * .4 * e(t, .04)], zak: [.12, (t, r, h, l) => l * 1.4 * e(t, .03)]
  }, HARD = { stamp: .75, klap: .55, hamer: .5, bijl: .8, grote: .95, snaar: .55, rand: .6, veeg: .5, hihat: .32, ride: .34, open: .32, was: .45, tom: .7, fluittrom: .5, zak: .7 }, klaar = {};
  function slag(x, t0, n) { if (!klaar[n.i]) { const [d, f] = SLAG[n.i], u = new Float32Array(Math.floor(d * SR)); let l = 0; for (let i = 0; i < u.length; i++) { const r = ruis(); l += (r - l) * .22; u[i] = f(i / SR, r, r - l, l) * Math.min(1, (u.length - i) / 300); } klaar[n.i] = u; } const u = klaar[n.i], k = Math.floor(t0 * SR), g = (n.v ?? .8) * HARD[n.i]; for (let i = 0; i < u.length; i++) if (k + i >= 0 && k + i < x.length) x[k + i] += u[i] * g; }

  /* een versterker: harder maken tot de toppen eraf gaan, daarna een luidspreker die hoge tonen inslikt */
  function versterker(x, stand) { const G = 1 + stand * stand * 26, uit = 1 / Math.tanh(Math.min(3, .55 * G)) * (.62 - .16 * stand); let a = 0, b = 0, l = 0; const c = .5 + .1 * stand; for (let i = 0; i < x.length; i++) { const z = Math.tanh(x[i] * G + .12 * stand) - Math.tanh(.12 * stand); a += (z - a) * c; b += (a - b) * c; l += (b - l) * .012; x[i] = (b - l) * uit; } return x; }
  const kast = (x, hol) => { const F = (hol ? [[430, 2.2, .9], [980, 2.6, 1], [1900, 3, .6]] : [[105, 3, .8], [205, 3, .7], [410, 2, .35]]).map(([f, q, g]) => [top(f, q), g]); for (let i = 0; i < x.length; i++) { const z = x[i]; let s = z * (hol ? .5 : .75); for (const [T, g] of F) s += door(T, z) * g; x[i] = s; } return x; };
  const oudeplaat = x => { let l = 0, a = 0, b = 0; for (let i = 0; i < x.length; i++) { a += (x[i] - a) * .55; b += (a - b) * .55; l += (b - l) * .045; x[i] = Math.tanh((b - l) * 1.7) * .8; } return x; };
  const ruimte = (x, nat) => { if (!nat) return x; const kam = [1117, 1356, 1491, 1617].map(n => new Float32Array(n)), y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) { let s = 0; for (const k of kam) { const j = i % k.length, u = k[j]; s += u; k[j] = x[i] + u * .78; } y[i] = s * .25; } for (let i = 0; i < x.length; i++) x[i] += y[i] * nat; return x; };

  const speel = (x, n, t0 = n.t) => { const { i } = n; if (SNAAR[i]) snaar(x, t0, n, SNAAR[i]); else if (SLAG[i]) slag(x, t0, n); else if (ADEM[i]) adem(x, t0, n, ADEM[i]); else if (i === 'harp') harp(x, t0, n); else if (i === 'piano' || i === 'orgel') toets(x, t0, n); else stem(x, t0, n, i === 'koor' ? { rauw: .1, g: .6 } : {}); };
  /* de staart van de laatste noten loopt door in het begin, zodat een stuk zonder naad rond kan */
  function render(s) {
    zaad = 9; const N = Math.round(s.duur * SR), staart = Math.round(1.2 * SR), sporen = {};
    for (const r of SPELERS) { const noten = s.noten.filter(n => n.r === r); if (!noten.length) continue; const x = new Float32Array(N + staart); noten.forEach(n => speel(x, n)); if (r === 'gitaar' && s.tril) for (let i = 0; i < x.length; i++) x[i] *= .72 + .28 * Math.sin(TAU * s.tril * i / SR); const V = s.versterkt && s.versterkt[r]; if (V !== undefined) versterker(x, V); else if (r === 'gitaar' || (r === 'bas' && noten[0].i === 'duim')) kast(x, s.hol); ruimte(x, s.nat ?? .12); if (s.plaat) oudeplaat(x); const u = x.slice(0, N); for (let i = 0; i < staart; i++) u[i % N] += x[N + i]; const L = (s.mix && s.mix[r]) || 1; if (L !== 1) for (let i = 0; i < N; i++) u[i] *= L; sporen[r] = u; }
    if (s.plaat) { const x = new Float32Array(N); let a = 0; for (let i = 0; i < N; i++) { a += (ruis() - a) * .4; x[i] = a * .006; } for (let k = 0; k < s.duur * 9; k++) { const p = Math.floor((ruis() * .5 + .5) * (N - 90)), g = .02 + .05 * Math.abs(ruis()) ** 3; for (let i = 0; i < 80; i++) x[p + i] += ruis() * g * Math.exp(-i / 12); } sporen.krak = x; }
    let top = 0; for (let i = 0; i < N; i += 3) { let y = 0; for (const r in sporen) y += sporen[r][i]; if (Math.abs(y) > top) top = Math.abs(y); } let kw = 0, tel = 0; for (let i = 0; i < N; i += 5) { let y = 0; for (const r in sporen) y += sporen[r][i]; kw += y * y; tel++; } const rms = Math.sqrt(kw / tel), g = Math.min(.95 / (top || 1), .17 / (rms || 1)); for (const r in sporen) for (let i = 0; i < N; i++) sporen[r][i] *= g; return { duur: s.duur, sporen };
  }
  /* één losse noot, voor de proeven */
  function los(n, { versterkt, nat = .1, hol } = {}) { const x = new Float32Array(Math.ceil((n.d + .7) * SR)); speel(x, n, 0); if (versterkt !== undefined) versterker(x, versterkt); else if (SNAAR[n.i]) kast(x, hol); ruimte(x, nat); let t = 0; for (const y of x) t = Math.max(t, Math.abs(y)); if (t > .9) for (let i = 0; i < x.length; i++) x[i] *= .9 / t; for (let i = 0; i < 900; i++) x[x.length - 1 - i] *= i / 900; return x; }
  wereld.Klank = { SR, SPELERS, hz, verloop, render, los, versterker, KLINKER };
})(typeof self !== 'undefined' ? self : globalThis);
