/* Al het geluid. Er zijn geen geluidsbestanden: elk instrument wordt als golf uitgerekend en per toon bewaard.
   Klank.speel(maak) speelt een stuk in een lus. maak() geeft { bpm, len, ev: [{ t, d, i, m, v, spoor }] }: t en d in tellen, i het instrument,
   m de toets (69 is de a van 440 hertz). maak() wordt steeds opnieuw gevraagd, dus een knop die je omzet hoor je meteen. */
(function () {
  'use strict';
  const hz = m => 440 * 2 ** ((m - 69) / 12), TAU = 2 * Math.PI;
  let zaad = 7; const ruis = () => { zaad = (zaad * 16807) % 2147483647; return zaad / 1073741823.5 - 1; };

  // ---- de instrumenten: (toets, bemonstering) -> golf. Zonder browser, dus ook in Node na te meten.
  // Karplus en Strong: een kort stukje ruis dat rondloopt en telkens iets gladder wordt, klinkt als een snaar
  function snaar(m, sr, { duur, demp, helder, plek = 0.2 }) {
    const f = hz(m), n = Math.floor(sr * duur), lus = sr / f - 0.5, N = Math.floor(lus - 0.1), frac = lus - N, C = (1 - frac) / (1 + frac), uit = new Float32Array(n), lijn = new Float32Array(N);
    let vorig = 0; for (let i = 0; i < N; i++) { vorig += helder * (ruis() - vorig); lijn[i] = vorig; }
    const kam = Math.max(1, Math.round(N * plek)), begin = lijn.slice(); for (let i = 0; i < N; i++) lijn[i] = begin[i] - begin[(i - kam + N) % N];
    let p = 0, x1 = 0, a1 = 0, b1 = 0; for (let i = 0; i < n; i++) { const x = lijn[p]; uit[i] = x; const y = demp * 0.5 * (x + x1); x1 = x; const z = C * y + a1 - C * b1; a1 = y; b1 = z; lijn[p] = z; p = (p + 1) % N; }
    return uit;
  }
  function som(m, sr, duur, deel, omhulsel) { const n = Math.floor(sr * duur), uit = new Float32Array(n), f = hz(m); for (const [k, a, uitsterf = 0, fase = 0] of deel) { if (f * k > sr * 0.45) continue; const w = TAU * f * k / sr; for (let i = 0; i < n; i++) uit[i] += a * Math.sin(w * i + fase) * (uitsterf ? Math.exp(-i / sr / uitsterf) : 1); } for (let i = 0; i < n; i++) uit[i] *= omhulsel(i / sr); return uit; }
  const aan = (t, a) => Math.min(1, t / a), reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1));
  const MAAK = {
    gitaar: (m, sr) => snaar(m, sr, { duur: 2.4, demp: 0.996, helder: 0.55 }),
    akoestisch: (m, sr) => snaar(m, sr, { duur: 1.8, demp: 0.993, helder: 0.85, plek: 0.12 }),
    bas: (m, sr) => snaar(m, sr, { duur: 2, demp: 0.997, helder: 0.16, plek: 0.3 }),
    demp: (m, sr) => snaar(m, sr, { duur: 0.18, demp: 0.86, helder: 0.7 }),
    plectrum: (m, sr) => snaar(m, sr, { duur: 0.5, demp: 0.955, helder: 0.75, plek: 0.08 }),
    piano: (m, sr) => { const f = hz(m), B = 0.0004; return som(m, sr, 3, reeks(12, k => [k * Math.sqrt(1 + B * k * k), 1 / k ** 1.35, 2.6 * (60 / m) ** 2 / k ** 0.7, k]), t => aan(t, 0.004)); },
    toets: (m, sr) => som(m, sr, 2.4, [...reeks(14, k => [k, 0.8 / k, 1.5 / k ** 0.75]), ...reeks(14, k => [k * 1.004, 0.8 / k, 1.5 / k ** 0.75, k])], t => aan(t, 0.012)),
    strijk: (m, sr) => { const uit = som(m, sr, 3, reeks(16, k => [k * (1 + 0.0009 * ((k * 7) % 5 - 2)), 1 / k ** 1.25, 0, k * k]), t => aan(t, 0.11)); for (let i = 0; i < uit.length; i++) uit[i] *= 0.85 + 0.15 * Math.sin(TAU * 5.3 * i / sr); return uit; },
    koor: (m, sr) => som(m, sr, 3, [[1, 1], [1.003, 0.8, 0, 1], [2, 0.35], [2.004, 0.3, 0, 2], [3, 0.3], [4, 0.1], [5, 0.06]], t => aan(t, 0.2)),
    kick: (m, sr) => { const n = Math.floor(sr * 0.32), u = new Float32Array(n); let f = 0; for (let i = 0; i < n; i++) { const t = i / sr; f += TAU * (48 + 110 * Math.exp(-t / 0.028)) / sr; u[i] = Math.sin(f) * Math.exp(-t / 0.11) + 0.25 * ruis() * Math.exp(-t / 0.004); } return u; },
    snare: (m, sr) => { const n = Math.floor(sr * 0.26), u = new Float32Array(n); let h = 0; for (let i = 0; i < n; i++) { const t = i / sr, r = ruis(); h += 0.25 * (r - h); u[i] = 0.75 * (r - h) * Math.exp(-t / 0.06) + 0.6 * Math.sin(TAU * 188 * t) * Math.exp(-t / 0.045); } return u; },
    hat: (m, sr) => { const n = Math.floor(sr * 0.09), u = new Float32Array(n); let h = 0; for (let i = 0; i < n; i++) { const r = ruis(); h += 0.6 * (r - h); u[i] = (r - h) * Math.exp(-i / sr / 0.018); } return u; },
    open: (m, sr) => { const n = Math.floor(sr * 0.4), u = new Float32Array(n); let h = 0; for (let i = 0; i < n; i++) { const r = ruis(); h += 0.6 * (r - h); u[i] = (r - h) * Math.exp(-i / sr / 0.12); } return u; },
    rand: (m, sr) => som(69, sr, 0.08, [[2.1, 1, 0.012], [3.7, 0.8, 0.01], [6.3, 0.5, 0.006]], t => aan(t, 0.0005)),
    tik: (m, sr) => som(84, sr, 0.07, [[1, 1, 0.014]], t => aan(t, 0.001)), TIK: (m, sr) => som(91, sr, 0.09, [[1, 1, 0.02]], t => aan(t, 0.001))
  };
  // elke golf krijgt dezelfde piek, daarna bepaalt HARD hoe luid een instrument in de mix staat
  const HARD = { gitaar: 0.5, akoestisch: 0.42, bas: 0.75, demp: 0.6, plectrum: 0.7, piano: 0.42, toets: 0.3, strijk: 0.42, koor: 0.24, kick: 0.85, snare: 0.5, hat: 0.2, open: 0.2, rand: 0.35, tik: 0.32, TIK: 0.5 };
  const RAAK = new Set(['kick', 'snare', 'hat', 'open', 'rand', 'tik', 'TIK', 'demp']);
  function golf(i, m, sr) { const g = MAAK[i](m, sr); let piek = 0; for (const x of g) piek = Math.max(piek, Math.abs(x)); for (let k = 0; k < g.length; k++) g[k] /= piek || 1; const eind = Math.min(400, g.length); for (let k = 0; k < eind; k++) g[g.length - 1 - k] *= k / eind; return g; }

  if (typeof window === 'undefined') { module.exports = { golf, hz, MAAK, HARD }; return; }

  // ---- de browser
  let ctx, uit, galm, fel, bezig = null; const voorraad = {};
  function wakker() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)(); const pers = ctx.createDynamicsCompressor(), eind = ctx.createGain(); pers.threshold.value = -16; pers.ratio.value = 5; eind.gain.value = 0.64; pers.connect(eind).connect(ctx.destination); uit = pers; Klank.meet = eind;
      const n = ctx.sampleRate * 1.8, ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let h = 0; for (let i = 0; i < n; i++) { h += 0.35 * (Math.random() * 2 - 1 - h); d[i] = h * Math.exp(-i / n * 5.5); } }
      const con = ctx.createConvolver(); con.buffer = ir; galm = ctx.createGain(); const terug = ctx.createGain(); terug.gain.value = 0.5; galm.connect(con).connect(terug).connect(uit);
      // vervorming: de golf wordt platgedrukt, daarna haalt een filter de scherpe rand eraf, zoals de luidspreker van een gitaarversterker
      fel = ctx.createGain(); const vorm = ctx.createWaveShaper(), laag = ctx.createBiquadFilter(), sterk = ctx.createGain(); fel.gain.value = 9; vorm.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 3)); vorm.oversample = '2x'; laag.type = 'lowpass'; laag.frequency.value = 3400; sterk.gain.value = 0.17; fel.connect(vorm).connect(laag).connect(sterk).connect(uit);
    }
    if (ctx.state !== 'running') ctx.resume(); return ctx;
  }
  function buffer(i, m) { const k = i + m; if (!voorraad[k]) { const g = golf(i, m, ctx.sampleRate); voorraad[k] = ctx.createBuffer(1, g.length, ctx.sampleRate); voorraad[k].copyToChannel(g, 0); } return voorraad[k]; }
  /* Eén toon op tijdstip t (seconden), d seconden lang. e.fel: door de vervorming. e.galm: hoeveel nagalm. e.kant: links -1 tot rechts 1. e.stem: ontstemming in centen. e.stuk: een kant en klare golf */
  function toon(e, t, d, bus) {
    const b = ctx.createBufferSource(), g = ctx.createGain(), v = (e.v ?? 1) * (e.stuk ? 0.9 : HARD[e.i]); t = Math.max(t, ctx.currentTime);
    b.buffer = e.stuk || buffer(e.i, RAAK.has(e.i) && e.i !== 'demp' ? 0 : e.m); if (e.stem) b.detune ? b.detune.value = e.stem : b.playbackRate.value = 2 ** (e.stem / 1200);
    g.gain.setValueAtTime(v, t); const weg = e.los ?? (e.i === 'strijk' || e.i === 'koor' ? 0.12 : 0.05); if (e.stuk || !RAAK.has(e.i)) { g.gain.setValueAtTime(v, t + d); g.gain.setTargetAtTime(0, t + d, weg); }
    let eind = b.connect(g); if (e.kant && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = e.kant; eind = eind.connect(p); }
    eind.connect(e.fel ? bus.fel : bus.droog); if (e.galm) { const s = ctx.createGain(); s.gain.value = e.galm; eind.connect(s).connect(bus.galm); }
    b.start(t, e.vanaf || 0); if (e.stuk || !RAAK.has(e.i)) b.stop(t + d + weg * 7);
  }
  const maakBus = () => { const b = { droog: ctx.createGain(), galm: ctx.createGain(), fel: ctx.createGain() }; b.droog.connect(uit); b.galm.connect(galm); b.fel.connect(fel); b.dicht = () => { for (const k of ['droog', 'galm', 'fel']) b[k].gain.setTargetAtTime(0, ctx.currentTime, 0.025); setTimeout(() => ['droog', 'galm', 'fel'].forEach(k => b[k].disconnect()), 300); }; return b; };
  function stop() { const b = bezig; bezig = null; if (b) b.weg(); }
  // vooruit: hoeveel seconden er alvast klaarstaat. In een tabblad op de achtergrond tikt de klok maar één keer per seconde
  function speel(maak, { bij, weg = () => {} } = {}) {
    stop(); wakker(); const bus = maakBus(); let tel = 0, tijd = ctx.currentTime + 0.1, raf, stuk = maak();
    const zet = () => { const tot = ctx.currentTime + (document.hidden ? 1.4 : 0.14); if (tijd < ctx.currentTime - 0.3) tijd = ctx.currentTime + 0.05; while (tijd < tot) { stuk = maak(); const s = 60 / stuk.bpm, stap = Math.min(0.03 / s, stuk.len), rond = Math.floor(tel / stuk.len + 1e-9), van = tel - rond * stuk.len, tm = van + stap;
      for (const e of stuk.ev) { const plek = ((e.t % stuk.len) + stuk.len) % stuk.len; for (const p of [plek, plek + stuk.len]) if (p >= van - 1e-9 && p < tm - 1e-9 && (!e.om || (rond + (p >= stuk.len ? 1 : 0)) % e.om[1] === e.om[0])) toon(e, tijd + (p - van) * s + (e.scheef || 0), Math.max(0.03, e.d * s), bus); }
      tel += stap; tijd += stap * s; } };
    const nu = () => Math.max(0, tel - (tijd - ctx.currentTime) * stuk.bpm / 60);
    const ik = bezig = { nu, weg() { cancelAnimationFrame(raf); clearInterval(klok); bus.dicht(); bij?.(-1); weg(); } };
    const klok = setInterval(() => { if (bezig === ik) zet(); }, 25); zet(); const kijk = () => { if (bezig !== ik) return; bij?.(nu()); raf = requestAnimationFrame(kijk); }; raf = requestAnimationFrame(kijk); return ik;
  }
  // een luisterknop: eerst starten, dan stoppen. bij(tel) krijgt tijdens het spelen de stand, en -1 als het stopt
  function knop(el, maak, bij) { const naam = el.textContent, begin = () => { speel(maak, { bij, weg() { el.classList.remove('klinkt'); el.textContent = naam; } }); el.classList.add('klinkt'); el.textContent = 'Stop'; }; el.addEventListener('click', () => el.classList.contains('klinkt') ? stop() : begin()); return { begin, klinkt: () => el.classList.contains('klinkt') }; }
  const los = (e, d = 0.8) => { wakker(); const b = { droog: uit, galm, fel }; toon(e, ctx.currentTime + 0.01, d, b); };
  const Klank = window.Klank = { hz, golf, wakker, speel, stop, knop, los, bus: () => ({ uit, galm }), nu: () => bezig?.nu() };
  addEventListener('pagehide', stop);
})();
