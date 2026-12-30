/* Al het geluid. Er zijn geen geluidsbestanden: alles is een optelsom van sinussen, plus ruis voor de trommels. Er klinkt altijd een ding tegelijk. */
(function () {
  'use strict';
  const M = window.Meten; let ctx, uit, bezig = null, ruis; const golven = {};
  function wakker() {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); uit = ctx.createDynamicsCompressor(); uit.threshold.value = -12; const g = ctx.createGain(); g.gain.value = 0.75; uit.connect(g).connect(ctx.destination); K.meet = g;
      ruis = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = ruis.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (ctx.state !== 'running') ctx.resume(); return ctx;
  }
  // sterkte per boventoon, de eerste is de grondtoon
  const PIANO = [1, 0.5, 0.33, 0.2, 0.14, 0.1, 0.07, 0.05];
  function golf(sterktes) { const s = sterktes.join(); if (!golven[s]) { const im = new Float32Array(sterktes.length + 1); sterktes.forEach((v, i) => { im[i + 1] = v; }); golven[s] = ctx.createPeriodicWave(new Float32Array(im.length), im, { disableNormalization: true }); } return golven[s]; }

  /* toon({ f of m, t, d, v, boven, staat, naar }): staat houdt de toon even hard in plaats van te laten uitsterven */
  function toon({ f, m, t, d, v = 1, boven = PIANO, staat, naar }) {
    const o = ctx.createOscillator(), g = ctx.createGain(), top = 0.2 * v; o.setPeriodicWave(golf(boven)); o.frequency.value = f || M.hz(m);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(top, t + 0.012); if (!staat) g.gain.setTargetAtTime(top * 0.15, t + 0.012, 0.5); g.gain.setTargetAtTime(0, t + d, 0.025);
    o.connect(g).connect(naar); o.start(t); o.stop(t + d + 0.25);
  }
  function trom({ soort, t, v = 1, naar }) {
    const g = ctx.createGain(); g.connect(naar);
    if (soort === 'bas') { const o = ctx.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(52, t + 0.09); g.gain.setValueAtTime(0.75 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28); o.connect(g); o.start(t); o.stop(t + 0.3); return; }
    if (soort === 'tik') { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = 900; g.gain.setValueAtTime(0.35 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05); o.connect(g); o.start(t); o.stop(t + 0.07); return; }
    const b = ctx.createBufferSource(), filt = ctx.createBiquadFilter(), hat = soort === 'hat', duur = hat ? 0.045 : 0.16; b.buffer = ruis; filt.type = hat ? 'highpass' : 'bandpass'; filt.frequency.value = hat ? 7500 : 1900; filt.Q.value = 0.6;
    g.gain.setValueAtTime((hat ? 0.13 : 0.55) * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + duur); b.connect(filt).connect(g); b.start(t, Math.random() * 0.5); b.stop(t + duur + 0.02);
  }
  function stop() { const b = bezig; bezig = null; if (b) b.weg(); }

  /* start({ zet(nul, bus, ctx), duur, lus, bij(s), weg }): zet plant het geluid vanaf tijdstip nul. duur in seconden; zonder duur blijft het klinken.
     lus: zet wordt voor elke ronde opnieuw gevraagd. bij krijgt elk beeld het aantal seconden sinds het begin (bij een lus: van deze ronde). */
  function start({ zet, duur = Infinity, lus, bij, weg }) {
    stop(); wakker(); const bus = ctx.createGain(); bus.connect(uit); let nul = ctx.currentTime + 0.1, raf; zet(nul, bus, ctx);
    const ik = bezig = { weg() { cancelAnimationFrame(raf); clearInterval(klok); bus.gain.setTargetAtTime(0, ctx.currentTime, 0.025); setTimeout(() => bus.disconnect(), 300); weg?.(); } };
    const kijk = () => { if (bezig !== ik) return; const s = ctx.currentTime - (lus && ctx.currentTime < nul ? nul - duur : nul); bij?.(s, bus); raf = requestAnimationFrame(kijk); };
    const klok = setInterval(() => { if (bezig !== ik || duur === Infinity) return; if (lus) { if (nul + duur - ctx.currentTime < 0.15) { nul += duur; zet(nul, bus, ctx); } } else if (ctx.currentTime > nul + duur) stop(); }, 30);
    raf = requestAnimationFrame(kijk); return { nul, nu: () => ctx.currentTime - nul };
  }
  // een luisterknop: de eerste keer start hij, de tweede keer stopt hij. maak() geeft wat start nodig heeft
  function knop(el, maak) { const tekst = el.textContent; el.addEventListener('click', () => { if (el.classList.contains('klinkt')) return stop(); const w = maak(); if (!w) return; const na = w.weg; start({ ...w, weg() { el.classList.remove('klinkt'); el.textContent = tekst; na?.(); } }); el.classList.add('klinkt'); el.textContent = 'Stop'; }); }
  // rijtje [toon of null, tellen] achter elkaar zetten
  function rij(noten, s, nul, bus, meer = {}) { let t = 0; for (const [m, d, v] of noten) { if (m != null) [].concat(m).forEach(x => toon({ m: x, t: nul + t * s, d: d * s * 0.94, v: v || 1, naar: bus, ...meer })); t += d; } return t * s; }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  const K = window.Klank = { start, stop, knop, toon, trom, rij, wakker, golf, nu: () => wakker().currentTime };
})();
