/* Rekent één riff uit als geluid: gitaren, bas, drums en toetsen. Draait als Web Worker in de browser, en gewoon in Node om na te rekenen.
   Er zijn geen geluidsbestanden. Een gitaarsnaar is een ruisje dat rondloopt in een vertraging (Karplus en Strong, 1983); de versterker is
   de formule tanh(gain × signaal), dezelfde als in de verdieping. De stijlen zelf staan in stijlen.js.

   Een riff is een rij stappen. Per stap: 0 = kwintakkoord op de grondtoon, 3 = drie halve tonen hoger, en ervoor een letter:
   x gedempt met de handpalm, s losse noot, S losse noot gedempt, M groot akkoord, m klein akkoord, o octaaf.  - = laat klinken, . = stil. */
(function (wereld) {
  'use strict';
  const SR = 44100, TAU = 2 * Math.PI;
  const rng = zaad => () => { zaad |= 0; zaad = zaad + 0x6D2B79F5 | 0; let t = Math.imul(zaad ^ zaad >>> 15, 1 | zaad); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  /* filters: biquads volgens het Audio EQ Cookbook, ter plekke op een hele rij */
  function biquad(x, soort, f, q = 0.707, db = 0) {
    const w = TAU * Math.min(f, SR * 0.45) / SR, c = Math.cos(w), a = Math.sin(w) / (2 * q), A = 10 ** (db / 40); let b0, b1, b2, a0, a1, a2;
    if (soort === 'laag') { b0 = b2 = (1 - c) / 2; b1 = 1 - c; a0 = 1 + a; a1 = -2 * c; a2 = 1 - a; }
    else if (soort === 'hoog') { b0 = b2 = (1 + c) / 2; b1 = -1 - c; a0 = 1 + a; a1 = -2 * c; a2 = 1 - a; }
    else if (soort === 'band') { b0 = a; b1 = 0; b2 = -a; a0 = 1 + a; a1 = -2 * c; a2 = 1 - a; }
    else { b0 = 1 + a * A; b1 = -2 * c; b2 = 1 - a * A; a0 = 1 + a / A; a1 = -2 * c; a2 = 1 - a / A; }
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) { const v = x[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y; }
    return x;
  }

  /* één aangeslagen snaar, opgeteld bij uit; demp 0 = open, 1 = met de handpalm */
  function snaar(uit, begin, lengte, f, kracht, demp, r) {
    const b = demp ? 0.5 : 0.28, n = SR / f - b, N = Math.floor(n), fr = n - N, buf = new Float32Array(N + 2), pluk = Math.max(2, Math.round(N * 0.13)); let v = 0;
    for (let i = 0; i < buf.length; i++) { v += 0.55 * ((r() * 2 - 1) - v); buf[i] = v; }
    const oud = buf.slice(); for (let i = 0; i < buf.length; i++) buf[i] = (oud[i] - oud[(i - pluk + buf.length) % buf.length]) * kracht;
    const L = buf.length, duur = demp ? 0.16 : 5, g = 0.001 ** (1 / (f * duur)), eind = Math.min(uit.length, begin + lengte), los = Math.min(200, lengte >> 1); let p = 0, vorig = 0;
    for (let i = begin; i < eind; i++) {
      const j = p - N < 0 ? p - N + L : p - N, k = j === 0 ? L - 1 : j - 1, d = buf[j] * (1 - fr) + buf[k] * fr, y = g * ((1 - b) * d + b * vorig); vorig = d;
      buf[p] = y; p = p + 1 === L ? 0 : p + 1; uit[i] += y * Math.min(1, (eind - i) / los);
    }
  }

  const AKKOORD = { '': [0, 7, 12], x: [0, 7], s: [0], S: [0], M: [0, 7, 12, 16], m: [0, 7, 12, 15], o: [0, 12] };
  /* leest een riff: [{ stap, lengte, noten, demp }] */
  function lees(tekst) {
    const uit = []; tekst.trim().split(/\s+/).filter(t => t !== '|').forEach((t, i) => {
      if (t === '-') { if (uit.length) uit[uit.length - 1].lengte++; return; }
      const m = /^([xsSMmo]?)(-?\d+)$/.exec(t); uit.push(m ? { stap: i, lengte: 1, trede: +m[2], noten: AKKOORD[m[1]].map(n => n + +m[2]), demp: m[1] === 'x' || m[1] === 'S' } : { stap: i, lengte: 1, noten: [] });
    }); return uit.filter(n => n.noten.length);
  }
  const aantal = tekst => tekst.trim().split(/\s+/).filter(t => t !== '|').length;

  /* de versterker: vervormen op dubbele snelheid, daarna de luidspreker */
  function versterker(x, { gain = 8, strak = 90, mid = 0, midf = 650, hoog = 5200, fuzz = false }) {
    let piek = 0; for (const v of x) piek = Math.max(piek, Math.abs(v)); if (!piek) return x;
    biquad(x, 'hoog', strak); const k = gain * 1.6 / piek; let vorig = 0;
    const vorm = fuzz ? v => Math.max(-0.85, Math.min(1, v * 1.6)) : v => Math.tanh(v + 0.12) - 0.1194;
    for (let i = 0; i < x.length; i++) { const v = x[i] * k, y = (vorm((v + vorig) / 2) + vorm(v)) / 2; vorig = v; x[i] = y; }
    if (mid) biquad(x, 'piek', midf, 0.8, mid);
    biquad(x, 'piek', 2600, 1, 3); biquad(x, 'hoog', 75); biquad(x, 'laag', hoog, 0.8); biquad(x, 'laag', hoog * 1.15, 0.6); return x;
  }
  const niveau = (x, doel) => { let s = 0; for (const v of x) s += v * v; s = Math.sqrt(s / x.length); if (s > 1e-6) for (let i = 0; i < x.length; i++) x[i] *= doel / s; return x; };

  /* slagwerk, elk één keer berekend */
  const trommels = {};
  function trommel(soort, { hard = 0.5, groot = 0 }) {
    const sleutel = soort + hard + groot; if (trommels[sleutel]) return trommels[sleutel];
    const r = rng(7), duur = { k: 0.32, s: 0.26 + groot * 0.5, h: 0.06, o: 0.34, c: 1.9, r: 0.7, t: 0.4 }[soort], x = new Float32Array(Math.round(duur * SR)); let fase = 0;
    for (let i = 0; i < x.length; i++) {
      const t = i / SR, ruis = r() * 2 - 1;
      if (soort === 'k') { fase += TAU * (48 + 110 * Math.exp(-t * 45)) / SR; x[i] = Math.sin(fase) * Math.exp(-t * (11 + hard * 9)) + hard * 0.9 * ruis * Math.exp(-t * 260); }
      if (soort === 's') { fase += TAU * (185 + 60 * Math.exp(-t * 40)) / SR; x[i] = 0.7 * Math.sin(fase) * Math.exp(-t * 24) + 0.75 * ruis * Math.exp(-t * (20 - groot * 13)); }
      if (soort === 'h' || soort === 'o') x[i] = ruis * Math.exp(-t * (soort === 'h' ? 75 : 11));
      if (soort === 'c') x[i] = ruis * (Math.exp(-t * 3) * 0.7 + Math.exp(-t * 30) * 0.5);
      if (soort === 'r') { let s = 0; for (const f of [523, 811, 1187, 1723, 2531]) s += Math.sign(Math.sin(TAU * f * 2.1 * t)); x[i] = s * 0.12 * Math.exp(-t * 7) + ruis * 0.25 * Math.exp(-t * 14); }
      if (soort === 't') { fase += TAU * (90 + 70 * Math.exp(-t * 18)) / SR; x[i] = Math.sin(fase) * Math.exp(-t * 9) + 0.12 * ruis * Math.exp(-t * 60); }
    }
    if ('hocr'.includes(soort)) biquad(x, 'hoog', soort === 'c' ? 3800 : 6500); if (soort === 's') { biquad(x, 'hoog', 140); biquad(x, 'piek', 3300, 0.8, 5); } if (soort === 'k') biquad(x, 'piek', 3500, 1, hard * 10);
    return trommels[sleutel] = x;
  }
  const LUID = { k: 0.72, s: 0.6, h: 0.17, o: 0.17, c: 0.24, r: 0.24, t: 0.6 }, PLEK = { k: 0, s: 0, h: -0.35, o: -0.35, c: 0.4, r: 0.45, t: -0.2 };

  const TOETS = { orgel: [1, 0.8, 0.5, 0.35, 0, 0.2, 0, 0.18], strijkers: [1, 0.6, 0.45, 0.32, 0.25, 0.2, 0.15, 0.12], koor: [1, 0.3, 0.5, 0.12, 0.05, 0.02], fluit: [1, 0.22, 0.08, 0.03], synth: [1, 0, 0.6, 0, 0.36, 0, 0.25, 0, 0.18] };
  function toets(uit, begin, lengte, f, soort, kracht) {
    const T = TOETS[soort], in_ = soort === 'fluit' || soort === 'synth' ? 0.02 : soort === 'orgel' ? 0.01 : 0.12, eind = Math.min(uit.length, begin + lengte), ont = soort === 'orgel' || soort === 'synth' ? [1] : soort === 'fluit' ? [1] : [0.996, 1.004];
    for (const o of ont) T.forEach((a, k) => { if (!a || f * (k + 1) > 7000) return; const w = TAU * f * o * (k + 1) / SR, tril = soort === 'synth' ? 0 : 0.004; for (let i = begin; i < eind; i++) { const t = (i - begin) / SR; uit[i] += a * kracht / ont.length * Math.sin(w * (i - begin) + tril * f * (k + 1) / 5.5 * Math.sin(TAU * 5.5 * t)) * Math.min(1, t / in_) * Math.min(1, (eind - i) / 900); } });
  }

  function galm(L, R, hoeveel) {
    const n = L.length, nat = [new Float32Array(n), new Float32Array(n)];
    [[1557, 1617, 1491, 1422], [1277, 1356, 1188, 1693]].forEach((rij, kant) => { const uit = nat[kant];
      for (const d of rij) { const D = d * 2, b = new Float32Array(D); let p = 0, lp = 0; for (let ronde = 0; ronde < 2; ronde++) for (let i = 0; i < n; i++) { const y = b[p]; lp += 0.35 * (y - lp); b[p] = (L[i] + R[i]) * 0.5 + lp * (0.72 + hoeveel * 0.2); p = p + 1 === D ? 0 : p + 1; if (ronde) uit[i] += y * 0.25; } }
      for (const d of [225, 556]) { const b = new Float32Array(d); let p = 0; for (let i = 0; i < n; i++) { const y = b[p] - 0.5 * uit[i]; b[p] = uit[i] + 0.5 * y; uit[i] = y; p = p + 1 === d ? 0 : p + 1; } }
      biquad(uit, 'hoog', 220); });
    for (let i = 0; i < n; i++) { L[i] += nat[0][i] * hoeveel; R[i] += nat[1][i] * hoeveel; }
  }

  /* s: een stijl uit stijlen.js. Geeft links en rechts, die naadloos herhalen. zonder: rij van onderdelen die wegblijven. */
  function speel(s, zonder = []) {
    const raster = s.raster || 16, stap = 60 / s.bpm * 4 / (s.deel || 16), n1 = aantal(s.g), keer = s.keer || 2, n = n1 * keer, lang = Math.round(n * stap * SR), staart = Math.round(1.2 * SR), op = i => Math.round(i * stap * SR);
    const L = new Float32Array(lang), R = new Float32Array(lang), mis = o => zonder.includes(o) || (s.weg || '').includes(o);
    // klank die voorbij het einde loopt, hoort bij het begin van de volgende ronde
    const meng = (x, l, r) => { for (let i = 0; i < x.length; i++) { const j = i % lang; L[j] += x[i] * l; R[j] += x[i] * r; } };
    const partij = (tekst, stem, zaad, demping) => { const x = new Float32Array(lang + staart), r = rng(zaad), noten = lees(tekst), m = aantal(tekst); for (let k = 0; k < n; k += m) for (const e of noten) { const b = op(e.stap + k) + Math.round(r() * 90), l = op(e.lengte) - 60, open = e.lengte > 1 ? 1 : 0.85; e.noten.forEach((q, i) => snaar(x, b + i * 35, Math.max(400, l - i * 35), hz(stem + q) * (1 + (r() - 0.5) * 0.0016), (e.demp ? 0.9 : open) * (i ? 0.8 : 1), e.demp || demping, r)); } return x; };
    if (!mis('gitaar')) [[11, 0.95, 0.25], [29, 0.25, 0.95]].forEach(([z, l, r]) => meng(niveau(versterker(partij(s.g, s.stem, z), s.amp || {}), 0.115 * (s.gvol || 1)), l, r));
    if (s.lead && !mis('gitaar')) s.lead.forEach((t, i) => meng(niveau(versterker(partij(t, s.stem + (s.leadop || 12), 41 + i), { ...(s.amp || {}), gain: 7, strak: 200, mid: 4, midf: 1100 }), 0.07), i ? 0.9 : 0.5, i ? 0.5 : 0.9));
    if (!mis('bas')) { const bas = partij((s.b || s.g).replace(/(^|\s)[xMmosS]?(-?\d+)/g, '$1s$2'), s.stem - 12, 5), schoon = bas.slice(); biquad(schoon, 'laag', 300); versterker(bas, { gain: 3, strak: 60, hoog: s.bashoog || 1500 }); niveau(schoon, 0.085); niveau(bas, 0.05); for (let i = 0; i < bas.length; i++) bas[i] += schoon[i]; meng(bas, 0.8, 0.8); }
    if (s.d && !mis('drums')) for (const [soort, patroon] of Object.entries(s.d)) { const p = patroon.replace(/[|\s]/g, ''), x = trommel(soort, s.kit || {}); for (let i = 0; i < n; i++) { const c = p[i % p.length]; if (c === '.' || c === undefined) continue; if (soort === 'c' && s.cEens !== false && i >= p.length) continue; const v = LUID[soort] * (c === 'X' ? 1 : 0.72) * (s.dvol || 1), b = op(i), pl = PLEK[soort]; for (let j = 0; j < x.length; j++) { const q = (b + j) % lang; L[q] += x[j] * v * (1 - Math.max(0, pl)); R[q] += x[j] * v * (1 + Math.min(0, pl)); } } }
    if (s.t && !mis('toetsen')) for (const { soort, noten, op: ho = 12, vol = 1 } of s.t) { const x = new Float32Array(lang + staart), N = noten.trim().split(/\s+/).filter(t => t !== '|'), ev = []; N.forEach((t, i) => { if (t === '-') { if (ev.length) ev[ev.length - 1][1]++; } else ev.push([i, 1, t]); }); for (let k = 0; k < n; k += N.length) for (const [i, l, t] of ev) if (t !== '.') t.split(',').forEach(q => toets(x, op(i + k), op(l), hz(s.stem + ho + +q), soort, 0.3)); meng(niveau(x, 0.05 * vol), soort === 'fluit' ? 0.7 : 0.9, soort === 'fluit' ? 0.9 : 0.75); }
    if (s.galm) galm(L, R, s.galm);
    let e = 0; for (let i = 0; i < lang; i++) e += L[i] * L[i] + R[i] * R[i]; const g = 0.17 / Math.sqrt(e / (2 * lang) || 1);
    for (let i = 0; i < lang; i++) { L[i] = Math.tanh(L[i] * g * 1.1) * 0.82; R[i] = Math.tanh(R[i] * g * 1.1) * 0.82; }
    return { L, R, duur: lang / SR, stappen: n, perMaat: raster };
  }

  const Motor = { SR, hz, speel, lees, aantal, biquad, versterker, snaar, rng, niveau };
  if (typeof module !== 'undefined') module.exports = Motor;
  else if (typeof document === 'undefined') wereld.onmessage = ({ data: { nr, stijl, zonder } }) => { const u = speel(stijl, zonder); wereld.postMessage({ nr, ...u }, [u.L.buffer, u.R.buffer]); };
  else wereld.Motor = Motor;
})(typeof self !== 'undefined' ? self : globalThis);
