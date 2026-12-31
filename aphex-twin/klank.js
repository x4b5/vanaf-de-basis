/* Al het geluid, uitgerekend als één lus van getallen. Geen geluidsbestanden, en geen melodie of partij van Aphex Twin.
   Dit bestand raakt de browser niet aan, dus alles is ook in Node na te meten: const K = require('./klank.js').
   leg() telt een klank op in de lus en laat de staart aan het begin doorlopen, zodat elke lus naadloos rondgaat. */
(function () {
  'use strict';
  const SR = 32000, TAU = 2 * Math.PI, hz = m => 440 * 2 ** ((m - 69) / 12);
  let zaad = 7; const dobbel = () => { zaad = (zaad * 16807) % 2147483647; return zaad / 2147483647; }, ruis = () => dobbel() * 2 - 1, zaai = z => { zaad = z; };
  const lus = s => new Float32Array(Math.round(s * SR)), stuk = (s, f) => { const n = Math.max(1, Math.round(s * SR)), u = new Float32Array(n); for (let i = 0; i < n; i++) u[i] = f(i / SR, i); return u; };
  function leg(buf, stem, t, v = 1, snel = 1) {
    const n = buf.length, s = ((Math.round(t * SR) % n) + n) % n;
    if (snel === 1) { for (let i = 0; i < stem.length; i++) buf[(s + i) % n] += v * stem[i]; return buf; }
    const m = Math.floor((stem.length - 2) / snel); for (let i = 0; i < m; i++) { const p = i * snel, j = p | 0; buf[(s + i) % n] += v * (stem[j] + (p - j) * (stem[j + 1] - stem[j])); } return buf;
  }
  const bewaard = {}, eens = (k, f) => bewaard[k] || (bewaard[k] = f());

  // ---- slagwerk
  const kick = () => eens('kick', () => { let f = 0; return stuk(0.34, t => { f += TAU * (46 + 130 * Math.exp(-t / 0.024)) / SR; return Math.sin(f) * Math.exp(-t / 0.12); }); });
  const snare = () => eens('snare', () => { let h = 0; return stuk(0.22, t => { const r = ruis(); h += 0.3 * (r - h); return 0.7 * (r - h) * Math.exp(-t / 0.055) + 0.6 * Math.sin(TAU * 195 * t) * Math.exp(-t / 0.04); }); });
  const hat = () => eens('hat', () => { let h = 0; return stuk(0.07, t => { const r = ruis(); h += 0.7 * (r - h); return (r - h) * Math.exp(-t / 0.014); }); });
  const tik = () => eens('tik', () => stuk(0.012, t => Math.sin(TAU * 1900 * t) * Math.exp(-t / 0.0022)));

  // ---- tonen
  // som van boventonen; deel: [veelvoud, sterkte, uitsterftijd]
  function boven(f, duur, deel, omhulsel) { const n = Math.round(duur * SR), u = new Float32Array(n); for (const [k, a, uit] of deel) { if (f * k > SR * 0.46) continue; const w = TAU * f * k / SR, c = 2 * Math.cos(w); let y1 = Math.sin(w * -1 + k), y2 = Math.sin(w * -2 + k), g = a; const d = uit ? Math.exp(-1 / uit / SR) : 1; for (let i = 0; i < n; i++) { const y = c * y1 - y2; y2 = y1; y1 = y; u[i] += g * y; g *= d; } } for (let i = 0; i < n; i++) u[i] *= omhulsel(i / SR); return u; }
  const bocht = (duur, op, af) => t => Math.min(1, t / op) * Math.min(1, Math.max(0, (duur - t) / af));
  const reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1));
  const kussen = (f, duur, helder = 1.4) => eens(['kussen', f.toFixed(3), duur, helder].join(), () => boven(f, duur, reeks(18, k => [k, 0.5 / k ** helder]).concat(reeks(18, k => [k * 1.0035, 0.5 / k ** helder])), bocht(duur, duur * 0.3, duur * 0.4)));
  const bas = (f, duur) => eens(['bas', f.toFixed(2), duur].join(), () => boven(f, duur, [[1, 1], [2, 0.4, 0.2], [3, 0.25, 0.12], [4, 0.1, 0.08]], bocht(duur, 0.006, 0.05)));
  const bel = (f, duur = 1.6) => eens(['bel', f.toFixed(2), duur].join(), () => boven(f, duur, [[1, 0.8, 0.5], [2, 0.4, 0.3], [3.01, 0.25, 0.2], [5.4, 0.12, 0.07]], bocht(duur, 0.003, 0.2)));
  // viool: één toon van een goedkope viool. Boventonen met trilling en de klankkast als vaste pieken
  const viool = () => eens('viool', () => { const f0 = hz(67), kast = f => 0.35 + 1.1 * Math.exp(-(((f - 480) / 180) ** 2)) + 0.9 * Math.exp(-(((f - 2700) / 800) ** 2)); let w = 0; const om = bocht(1.1, 0.07, 0.25); return stuk(1.1, t => { w += TAU * f0 * (1 + 0.006 * Math.sin(TAU * 5.6 * t) * Math.min(1, t * 4)) / SR; let y = 0; for (let k = 1; k < 16; k++) y += kast(k * f0) / k ** 0.9 * Math.sin(k * w); return (y * 0.4 + 0.03 * ruis()) * om(t); }); });

  /* Piano met iets op de snaar. Een schone snaar heeft boventonen op bijna hele veelvouden. Een bout maakt hem zwaar op één plek en
     geeft vreemde, belachtige tonen; gum dempt; papier ritselt mee. */
  const piano = (f, soort = 'leeg', duur = 2.6) => eens(['piano', f.toFixed(2), soort, duur].join(), () => {
    const lang = 1.5 * (261 / f) ** 0.5, B = 0.0005, gewoon = reeks(13, k => [k * Math.sqrt(1 + B * k * k), 1 / k ** 1.5, lang / k ** 0.7]);
    if (soort === 'gum') { const u = boven(f, 0.35, reeks(7, k => [k, 1 / k ** 1.4, 0.07 / k ** 0.4]), bocht(0.35, 0.002, 0.05)); let h = 0; for (let i = 0; i < 900; i++) { h += 0.12 * (ruis() - h); u[i] += 0.9 * h * Math.exp(-i / 220); } return u; }
    if (soort === 'bout') return boven(f, duur, [[0.93, 0.5, 0.5], [1.41, 0.6, 0.9], [2.17, 0.7, 0.8], [2.89, 0.5, 0.6], [3.76, 0.45, 0.5], [5.13, 0.35, 0.35], [6.88, 0.25, 0.22], [8.3, 0.16, 0.15]], bocht(duur, 0.002, 0.3));
    const u = boven(f, duur, gewoon, bocht(duur, 0.003, 0.4)); if (soort === 'papier') { let h = 0; for (let i = 0; i < u.length; i++) { const r = ruis(); h += 0.5 * (r - h); u[i] = 0.7 * u[i] + 1.1 * (r - h) * Math.max(0, u[i]) ** 1.5 * Math.exp(-i / SR / 0.45); } } return u; });

  // ---- bewerkingen op een hele lus. Elke bewerking loopt twee keer rond, de tweede ronde telt
  const rond = (buf, maak) => { const f = maak(), n = buf.length, u = new Float32Array(n); for (let i = 0; i < n; i++) f(buf[i]); for (let i = 0; i < n; i++) u[i] = f(buf[i]); return u; };
  const laag = (buf, fc) => { const a = 1 - Math.exp(-TAU * fc / SR); return rond(buf, () => { let x = 0, y = 0; return s => { x += a * (s - x); y += a * (x - y); return y; }; }); };
  const echo = (buf, t, terug, mix) => rond(buf, () => { const n = Math.round(t * SR), l = new Float32Array(n); let p = 0, h = 0; return s => { const e = l[p]; h += 0.4 * (e - h); l[p] = s + h * terug; p = (p + 1) % n; return s + e * mix; }; });
  const galm = (buf, mix, terug = 0.84) => rond(buf, () => { const L = [1187, 1301, 1447, 1571].map(n => ({ l: new Float32Array(n), p: 0, h: 0 })), A = [389, 131].map(n => ({ l: new Float32Array(n), p: 0 })); return s => { let y = 0; for (const c of L) { const e = c.l[c.p]; c.h += 0.45 * (e - c.h); c.l[c.p] = s + c.h * terug; c.p = (c.p + 1) % c.l.length; y += e; } y *= 0.25; for (const a of A) { const e = a.l[a.p], z = y + 0.6 * e; a.l[a.p] = z; a.p = (a.p + 1) % a.l.length; y = e - 0.6 * z; } return s + y * mix; }; });
  const piek = buf => { let p = 0; for (const x of buf) p = Math.max(p, Math.abs(x)); return p; };
  const vlak = (buf, naar = 0.7) => { const p = piek(buf) || 1; for (let i = 0; i < buf.length; i++) buf[i] *= naar / p; return buf; };

  // ---- cassettebandje: hoog eraf, jengelen (de band loopt niet gelijkmatig) en ruis
  function cassette(buf, { dof = 0, jengel = 0, sis = 0 }) {
    const n = buf.length, duur = n / SR, u = new Float32Array(n), diep = jengel * 0.0045; // in seconden, op een langzame golf
    const w1 = Math.max(1, Math.round(0.6 * duur)) / duur, w2 = Math.round(6 * duur) / duur;
    for (let i = 0; i < n; i++) { const t = i / SR, p = (i - SR * diep * (1 + Math.sin(TAU * w1 * t) + 0.06 * Math.sin(TAU * w2 * t)) + n * 2) % n, j = p | 0, a = buf[j % n]; u[i] = a + (p - j) * (buf[(j + 1) % n] - a); }
    const uit = dof ? laag(u, 14000 * (0.09 ** dof)) : u; vlak(uit); zaai(99); let h = 0; for (let i = 0; i < n; i++) { const r = ruis(); h += 0.25 * (r - h); uit[i] = uit[i] * 0.95 + sis * 0.05 * (r - 0.6 * h); } return uit;
  }

  // ---- vier stukken, voor deze pagina geschreven
  const STUK = {
    rust() { const bpm = 112, s = 60 / bpm, b = lus(16 * s); zaai(3); [[50, 57, 60, 65], [46, 53, 57, 62], [48, 55, 59, 64], [45, 52, 55, 60]].forEach((a, i) => a.forEach(m => leg(b, kussen(hz(m), 5.4 * s, 1.5), (i * 4 - 0.6) * s, 0.2)));
      [[0, 77], [1.5, 76], [3, 72], [5.5, 74], [7, 69], [8, 71], [9.5, 72], [11, 76], [13, 72], [14.5, 67]].forEach(([t, m]) => leg(b, bel(hz(m)), t * s, 0.22)); let u = galm(echo(b, 0.75 * s, 0.45, 0.45), 0.6);
      for (let i = 0; i < 16; i++) { leg(u, kick(), i * s, 0.75); leg(u, hat(), (i + 0.5) * s, 0.28); if (i % 2) leg(u, snare(), i * s, 0.22); } [38, 34, 36, 33].forEach((m, i) => [0, 0.75, 1.5, 2.5, 3.25].forEach(t => leg(u, bas(hz(m), 0.6 * s), (i * 4 + t) * s, 0.42))); return vlak(laag(u, 9000)); },
    leeg() { const b = lus(12); [[43, 0], [50, 0.2], [59, 0.35], [66, 0.1]].forEach(([m, d]) => leg(b, kussen(hz(m + d), 9, 1.9), 0, 0.3)); [[41, 0], [48, 0.2], [57, 0.35], [64, -0.2]].forEach(([m, d]) => leg(b, kussen(hz(m + d), 9, 1.9), 6, 0.3)); [[2.2, 78], [5.1, 73], [8.4, 76.4]].forEach(([t, m]) => leg(b, kussen(hz(m), 3, 2.4), t, 0.12)); return vlak(galm(b, 1.3, 0.92)); },
    hak() { const s = 60 / 172, b = lus(16 * s); zaai(11); [[38, 45, 53, 60], [36, 43, 52, 59]].forEach((a, i) => a.forEach(m => leg(b, kussen(hz(m), 9 * s, 1.7), i * 8 * s, 0.16))); [[0, 74], [1, 77], [2, 81], [4, 79], [5.5, 76], [8, 72], [9, 76], [10, 79], [12, 77], [13.5, 74]].forEach(([t, m]) => leg(b, viool(), t * s, 0.2, 2 ** ((m - 67) / 12))); const u = galm(b, 0.5);
      const D = 'k..hs..k.hk.s.hhk..ks.6h.k.hs2.3k.khs..k4.k.s.hhk.k.s.3.6.k4s8.9';
      [...D].forEach((c, i) => { const t = i / 4 * s; if (c === 'k') leg(u, kick(), t, 0.7); if (c === 's') leg(u, snare(), t, 0.6); if (c !== '.') leg(u, hat(), t, 0.2); const n = +c; if (n) for (let k = 0; k < n * 2; k++) leg(u, snare(), t + k * s / 4 / n, 0.2 + 0.32 * k / n / 2, 0.7 + n * 0.12 + k * 0.05); }); return vlak(u); },
    piano() { const b = lus(14.4), s = 0.6; [[0, 62, 1], [1, 69, 0.8], [2, 66, 0.8], [3, 74, 1], [4.5, 73, 0.7], [6, 59, 1], [7, 66, 0.8], [8, 71, 0.9], [9.5, 69, 0.7], [11, 66, 0.7], [12, 55, 1], [13, 62, 0.8], [14, 71, 0.9], [15, 69, 1], [16.5, 67, 0.7], [18, 57, 1], [19, 64, 0.8], [20, 69, 0.8], [21, 66, 0.9], [22.5, 64, 0.6]].forEach(([t, m, v]) => leg(b, piano(hz(m), 'leeg', 3), t * s, 0.4 * v)); return vlak(galm(b, 0.35)); }
  };

  // ---- didgeridoo zonder didgeridoo: een brom, een mond die steeds anders staat, een stem erdoorheen, en een beat
  function brom({ mond, stem, beat }) {
    const s = 60 / 146, n = 8, duur = n * s, b = lus(duur), rnd = f => Math.round(f * duur) / duur, f0 = rnd(67), f1 = rnd(67 * 1.51), N = b.length; zaai(5);
    const pat = [320, 900, 480, 1500, 380, 1150, 640, 1900], per = s / 2; let form = 500; const sterk = new Float32Array(48);
    for (let ronde = 0; ronde < 2; ronde++) for (let i = 0; i < N; i++) { const t = i / SR; if (i % 64 === 0) { form += 0.035 * ((mond ? pat[Math.floor(t / per) % 8] : 420) - form); for (let k = 1; k < 48; k++) { const f = k * f0; sterk[k] = (0.5 / k ** 0.7) * (0.12 + 1.7 * Math.exp(-(((f - form) / 230) ** 2)) + 0.7 * Math.exp(-(((f - form * 2.4) / 380) ** 2))); } }
      if (!ronde) { i += 63; continue; } let y = 0.45 * Math.sin(TAU * f0 * t); for (let k = 1; k < 40; k++) y += sterk[k] * Math.sin(TAU * f0 * k * t + k * k); if (stem) y += 0.5 * Math.sin(TAU * f1 * t) * (1 + Math.sin(TAU * f0 * t)) * (0.5 + 0.5 * Math.sin(TAU * t / duur * 2)); b[i] = y * (mond ? 0.72 + 0.28 * Math.cos(TAU * t / per) : 1); }
    const u = galm(b, 0.25); vlak(u, 0.6); if (beat) for (let i = 0; i < n; i++) { leg(u, kick(), i * s, 0.8); leg(u, hat(), (i + 0.5) * s, 0.25); [0.25, 0.75].forEach(d => leg(u, hat(), (i + d) * s, 0.12)); if (i % 2) leg(u, snare(), i * s, 0.3); } return vlak(u);
  }

  // ---- drie aangehouden tonen. centen: hoeveel honderdsten van een halve toon de tweede en derde ernaast staan
  function akkoord(centen, duur = 8) { const b = lus(duur), F = [48, 52, 55].map((m, i) => hz(m) * 2 ** ((centen[i] || 0) / 1200)).map(f => Math.round(f * duur) / duur), N = b.length; for (const f of F) for (let k = 1; k <= 10; k++) { const w = TAU * f * k / SR, a = 0.3 / k ** 1.05, c = 2 * Math.cos(w); let y1 = Math.sin(-w), y2 = Math.sin(-2 * w); for (let i = 0; i < N; i++) { const y = c * y1 - y2; y2 = y1; y1 = y; b[i] += a * y; } } return { data: vlak(b, 0.5), F }; }

  // ---- slagen: gelijkmatig, of als een stuiterende bal
  function slagen(perSec) { const duur = 3, n = Math.max(1, Math.round(perSec * duur)), b = lus(duur); for (let i = 0; i < n; i++) leg(b, tik(), i * duur / n, 1); return vlak(b, 0.6); }
  function stuiter(e) { const T0 = 0.62, t = [0]; let d = T0; while (d > 0.0012 && t.length < 400) { t.push(t[t.length - 1] + d); d *= e; } const eind = t[t.length - 1], b = lus(Math.max(3, eind + 0.7)); t.forEach((x, i) => { leg(b, tik(), x, Math.max(0.12, e ** (i / 2.4))); if (i < 14) leg(b, kick(), x, 0.5 * e ** i); }); return { data: vlak(b), t, eind }; }
  // ---- zestien vakjes; elk getal is het aantal slagen in dat vakje
  function hakken(rij, bpm = 150) { const s = 60 / bpm / 2, b = lus(16 * s); zaai(21); [[38, 45, 53], [34, 41, 50]].forEach((a, i) => a.forEach(m => leg(b, kussen(hz(m), 9 * s, 1.8), i * 8 * s, 0.14))); const u = galm(b, 0.4); rij.forEach((n, i) => { if (i % 8 === 0 || i === 5 || i === 11) leg(u, kick(), i * s, 0.8); for (let k = 0; k < n; k++) leg(u, i % 8 === 4 || n > 2 ? snare() : hat(), (i + k / n) * s, n > 1 ? 0.25 + 0.35 * k / n : i % 8 === 4 ? 0.65 : 0.35, n > 2 ? 1 + 0.5 * k / n : 1); }); return vlak(u); }

  /* ---- van plaatje naar geluid. beeld: rijen van boven naar onder, waarden 0 tot 1. Elke rij wordt een fluittoon.
     schaal 'log': elke rij evenveel octaaf hoger. schaal 'lin': elke rij evenveel hertz hoger. */
  const LAAG = 120, HOOG = 12000, plek = { log: v => LAAG * (HOOG / LAAG) ** v, lin: v => LAAG + v * (HOOG - LAAG) };
  function beeldklank(beeld, br, ho, schaal, duur = 5) { const b = lus(duur), N = b.length; zaai(31); for (let r = 0; r < ho; r++) { let iets = false; for (let x = 0; x < br; x++) if (beeld[r * br + x]) { iets = true; break; } const fase = dobbel() * TAU; if (!iets) continue; const f = Math.round(plek[schaal](1 - (r + 0.5) / ho) * duur) / duur, w = TAU * f / SR, c = 2 * Math.cos(w), sterk = (500 / (f + 300)) ** 0.35; let y1 = Math.sin(fase - w), y2 = Math.sin(fase - 2 * w), g = 0; for (let i = 0; i < N; i++) { const y = c * y1 - y2; y2 = y1; y1 = y; g += 0.004 * (beeld[r * br + ((i * br / N) | 0)] - g); b[i] += sterk * g * y; } } return vlak(b, 0.45); }

  // ---- de machinepiano: acht snaren, een patroon, een tempo in aanslagen per seconde
  const SNAREN = [50, 53, 57, 60, 62, 65, 69, 72], LOOP = [0, 4, 2, 6, 3, 7, 1, 5, 2, 4, 0, 6, 5, 7, 3, 1];
  function machinepiano(soorten, perSec) { const n = Math.max(16, Math.round(4 * perSec / 16) * 16), b = lus(n / perSec), kort = perSec > 14 ? 0.7 : 2; for (let i = 0; i < n; i++) { const k = LOOP[i % 16]; leg(b, piano(hz(SNAREN[k]), soorten[k], kort), i / perSec, 0.35 * (i % 4 ? 0.75 : 1)); } return vlak(galm(b, 0.2)); }

  // ---- klankbrein: elk stukje van het doel wordt vervangen door het stukje uit het brein dat er het meest op lijkt
  const BREIN = {
    beat() { const s = 60 / 120, b = lus(8 * s); 'k.h.s.hkk.h.s.hh'.split('').forEach((c, i) => { const t = i * s / 2; if (c === 'k') leg(b, kick(), t, 0.9); if (c === 's') leg(b, snare(), t, 0.8); leg(b, hat(), t, c === '.' ? 0.12 : 0.35); }); return vlak(b); },
    stem() { const b = lus(4); zaai(8); const W = [[0, 0.5, 700, 1200, 0], [0.55, 0.35, 300, 2300, -2], [1, 0.6, 450, 900, 3], [1.75, 0.3, 700, 1700, 1], [2.15, 0.5, 350, 700, -3], [2.8, 0.75, 650, 1100, -5]]; for (const [t0, d, F1, F2, m] of W) { let w = 0; const om = bocht(d, 0.04, 0.1); leg(b, stuk(d, t => { w += TAU * hz(45 + m - 3 * t) / SR; let y = 0; for (let k = 1; k < 30; k++) { const f = k * hz(45 + m); y += (Math.exp(-(((f - F1) / 130) ** 2)) + 0.7 * Math.exp(-(((f - F2) / 180) ** 2)) + 0.03) * Math.sin(k * w); } return (y * 0.4 + 0.25 * ruis() * Math.exp(-t / 0.02)) * om(t); }), t0, 1); } return vlak(b); },
    piano: () => { const b = lus(6); [38, 45, 50, 53, 57, 62, 65, 69, 74, 77, 81, 86, 45, 57, 69, 81].forEach((m, i) => leg(b, piano(hz(m), i > 11 ? 'gum' : i % 5 === 4 ? 'bout' : 'leeg', 1.2), i * 0.375, 0.6)); return vlak(b); },
    water: () => { const b = lus(6); zaai(44); for (let i = 0; i < 150; i++) { const f = 180 * 2 ** (dobbel() * 4.6), d = 0.03 + 0.12 * dobbel() * (900 / (f + 500)); let w = 0; leg(b, stuk(d * 4, t => { w += TAU * f * (1 + 3 * t) / SR; return Math.sin(w) * Math.exp(-t / d) * Math.min(1, t * 400); }), dobbel() * 6, 0.1 + 0.5 * dobbel()); } let h = 0; for (let i = 0; i < b.length; i++) { h += 0.2 * (ruis() - h); b[i] += 0.02 * h; } return vlak(b); },
    viool: () => { const b = lus(6); [55, 60, 63, 67, 70, 75, 79, 84].forEach((m, i) => leg(b, viool(), i * 0.75, 0.6, 2 ** ((m - 67) / 12))); return vlak(b); }
  };
  const bron = k => eens('brein' + k, BREIN[k]);
  const N2 = 1024, BANDEN = 16; const deelBand = eens('banden', () => Array.from({ length: BANDEN + 1 }, (_, i) => Math.max(1, Math.round(60 * (12000 / 60) ** (i / BANDEN) / SR * N2))));
  function kenmerk(buf, s, lang) { const re = new Float32Array(N2), im = new Float32Array(N2), n = Math.min(lang, N2); for (let i = 0; i < n; i++) re[i] = buf[(s + i) % buf.length] * (0.5 - 0.5 * Math.cos(TAU * (i + 0.5) / n)); fft(re, im); const k = []; let som = 0; for (let b = 0; b < BANDEN; b++) { let e = 1e-9; const tot = Math.max(deelBand[b] + 1, deelBand[b + 1]); for (let j = deelBand[b]; j < tot; j++) e += re[j] ** 2 + im[j] ** 2; const l = Math.log10(e); k.push(l); som += l; } const g = som / BANDEN; return { vorm: k.map(x => x - g), g }; }
  function klankbrein(doel, brein, ms) { const D = bron(doel), B = bron(brein), blok = Math.round(ms / 1000 * SR), hop = blok >> 1, bh = Math.max(256, Math.min(hop, 1600)), K = []; for (let s = 0; s + blok < B.length; s += bh) K.push({ s, ...kenmerk(B, s, blok) }); const uit = new Float32Array(D.length), n = Math.ceil(D.length / hop), gebruikt = new Set();
    for (let i = 0; i < n; i++) { const d = kenmerk(D, i * hop, blok); let best, laagst = 1e9; for (const k of K) { let a = 0.25 * (d.g - k.g) ** 2; for (let b = 0; b < BANDEN; b++) a += (d.vorm[b] - k.vorm[b]) ** 2; if (a < laagst) { laagst = a; best = k; } } gebruikt.add(best.s); let ed = 1e-6, eb = 1e-6; for (let j = 0; j < blok; j++) { ed += D[(i * hop + j) % D.length] ** 2; eb += B[best.s + j] ** 2; } const v = Math.min(6, Math.sqrt(ed / eb)); for (let j = 0; j < blok; j++) uit[(i * hop + j) % uit.length] += v * B[best.s + j] * (0.5 - 0.5 * Math.cos(TAU * j / blok)); }
    return { data: vlak(uit), stukjes: n, voorraad: K.length, verschillend: gebruikt.size }; }

  // ---- fouriertransformatie, ter plekke, lengte een macht van twee
  function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let l = 2; l <= n; l <<= 1) { const h = l >> 1, st = n / l, tab = tafel(n); for (let i = 0; i < n; i += l) for (let k = 0; k < h; k++) { const wr = tab.c[k * st], wi = tab.s[k * st], a = i + k, b = a + h, xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; } } }
  const tafels = {}; function tafel(n) { return tafels[n] || (tafels[n] = { c: Float32Array.from({ length: n / 2 }, (_, k) => Math.cos(TAU * k / n)), s: Float32Array.from({ length: n / 2 }, (_, k) => -Math.sin(TAU * k / n)) }); }

  const Reken = { SR, hz, viool, STUK, stukje: k => eens('stuk' + k, STUK[k]), cassette, brom, akkoord, slagen, stuiter, hakken, beeldklank, plek, LAAG, HOOG, machinepiano, SNAREN, piano, bron, klankbrein, fft, piek };
  if (typeof window === 'undefined') module.exports = Reken; else window.Reken = Reken;
})();
