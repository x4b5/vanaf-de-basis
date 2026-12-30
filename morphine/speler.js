/* Laat horen wat klank.js uitrekent, en de losse tonen van de proeven. Er klinkt één proef tegelijk. */
(function () {
  'use strict';
  const R = window.Rekenklank, STERK = { bas: 0.5, sax: 0.8, drums: 0.8, gitaar: 0.42 };
  let ctx, uit, bezig = null; const buffers = {}, kijk = {}, poort = {}, aan = { bas: true, sax: true, drums: true, gitaar: false };
  function wakker() {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); uit = ctx.createDynamicsCompressor(); uit.threshold.value = -12; uit.ratio.value = 4; const g = ctx.createGain(); g.gain.value = 0.7; uit.connect(g).connect(ctx.destination); S.meet = g; }
    if (ctx.state !== 'running') ctx.resume(); return ctx;
  }
  function stop() { const b = bezig; bezig = null; if (b) b(); }
  // een luisterknop: de eerste keer start hij, de tweede keer stopt hij. begin(klaar) geeft de functie terug die het geluid stopt
  function schakel(el, begin) { const oud = el.textContent; el.addEventListener('click', async () => {
    if (el.classList.contains('klinkt')) return stop(); stop(); wakker(); el.classList.add('klinkt'); el.textContent = 'Stop'; let weg = null, om = false;
    bezig = () => { om = true; el.classList.remove('klinkt'); el.textContent = oud; if (weg) weg(); }; weg = await begin(); if (om && weg) weg(); }); }

  /* het stuk: vier sporen die gelijk lopen, elk met een eigen schuif en een eigen meter */
  async function laad(naam) { if (buffers[naam]) return; await new Promise(r => setTimeout(r, 0)); const x = R[naam](), b = ctx.createBuffer(1, x.length, R.SR); b.getChannelData(0).set(x); buffers[naam] = b;
    kijk[naam] = ctx.createAnalyser(); kijk[naam].fftSize = 8192; kijk[naam].smoothingTimeConstant = 0.82; poort[naam] = ctx.createGain(); poort[naam].gain.value = aan[naam] ? STERK[naam] : 0; poort[naam].connect(kijk[naam]); poort[naam].connect(uit); }
  const S = { stop, wakker, schakel, kijk, aan, speelt: false, begin: 0 };
  S.zet = (naam, wel) => { aan[naam] = wel; if (poort[naam]) poort[naam].gain.setTargetAtTime(wel ? STERK[naam] : 0, ctx.currentTime, 0.02); };
  S.stuk = async () => { for (const n of Object.keys(STERK)) await laad(n); const t = ctx.currentTime + 0.05, br = Object.keys(STERK).map(n => { const s = ctx.createBufferSource(); s.buffer = buffers[n]; s.loop = true; s.connect(poort[n]); s.start(t); return s; }); S.speelt = true; S.begin = t; S.nu = () => Math.max(0, ctx.currentTime - t) / R.TEL % (R.MATEN || 32);
    return () => { S.speelt = false; br.forEach(b => b.stop()); }; };

  /* aangehouden tonen: [[hertz, [sterkte per boventoon], volume]] */
  const golven = new Map();
  function golf(sterk) { const sl = sterk.map(v => v.toFixed(3)).join(); if (!golven.has(sl)) { const im = new Float32Array(sterk.length + 1); im.set(sterk, 1); golven.set(sl, ctx.createPeriodicWave(new Float32Array(im.length), im)); } return golven.get(sl); }
  S.houd = tonen => { const g = ctx.createGain(); g.gain.value = 0; g.connect(uit); let lijst = [];
    const zet = ts => { const t = ctx.currentTime; lijst.forEach(([o, v]) => { v.gain.setTargetAtTime(0, t, 0.03); o.stop(t + 0.3); }); lijst = ts.map(([f, s, k]) => { const o = ctx.createOscillator(), v = ctx.createGain(); o.setPeriodicWave(golf(s)); o.frequency.value = f; v.gain.value = 0; v.gain.setTargetAtTime(k, t, 0.03); o.connect(v).connect(g); o.start(); return [o, v]; }); };
    zet(tonen); g.gain.setTargetAtTime(1, ctx.currentTime, 0.03); const weg = () => { g.gain.setTargetAtTime(0, ctx.currentTime, 0.04); lijst.forEach(([o]) => o.stop(ctx.currentTime + 0.4)); }; weg.zet = zet; return weg; };

  /* een snaar die je aanslaat en daarna nog kunt verschuiven */
  let snaar = null;
  S.pluk = (f1, f2, vuil = 0.35) => { if (bezig) stop(); wakker(); const t = ctx.currentTime;
    if (!snaar) { const vorm = ctx.createWaveShaper(), g = ctx.createGain(), laag = ctx.createBiquadFilter(), in_ = ctx.createGain(); laag.type = 'lowpass'; vorm.oversample = '2x'; g.gain.value = 0; snaar = { o: [0, 1].map(() => { const o = ctx.createOscillator(); o.setPeriodicWave(golf(R.rij(20, k => 1 / k ** 1.25))); o.connect(in_); o.start(); return o; }), in_, vorm, laag, g, vuil: -1 }; in_.connect(vorm).connect(laag).connect(g).connect(uit); }
    S.stem(f1, f2, 0.001); if (snaar.vuil !== vuil) { snaar.vuil = vuil; const n = 1025, k = 1 + 7 * vuil; snaar.vorm.curve = Float32Array.from({ length: n }, (_, i) => { const x = i / 512 - 1; return (Math.tanh(k * x + 0.25) - Math.tanh(0.25)) / Math.tanh(k); }); }
    snaar.in_.gain.cancelScheduledValues(t); snaar.in_.gain.setValueAtTime(0.4, t); snaar.in_.gain.setTargetAtTime(0.1, t, 1.2); snaar.laag.frequency.cancelScheduledValues(t); snaar.laag.frequency.setValueAtTime(3200, t); snaar.laag.frequency.setTargetAtTime(700, t, 0.4);
    snaar.g.gain.cancelScheduledValues(t); snaar.g.gain.setTargetAtTime(0.5, t, 0.004); snaar.g.gain.setTargetAtTime(0, t + 0.05, 1.1); };
  S.stem = (f1, f2, traag = 0.012) => { if (snaar) snaar.o.forEach((o, i) => o.frequency.setTargetAtTime(i ? f2 : f1, ctx.currentTime, traag)); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.Speler = S;
})();
