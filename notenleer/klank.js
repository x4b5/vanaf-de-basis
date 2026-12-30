/* Al het geluid. Er zijn geen geluidsbestanden: een toon is een optelsom van boventonen die uitsterft, zoals bij een snaar. Er klinkt altijd één ding tegelijk. */
(function () {
  'use strict';
  let ctx, uit, golf, bezig = null;
  function wakker() {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); uit = ctx.createDynamicsCompressor(); uit.threshold.value = -14; const g = ctx.createGain(); g.gain.value = 0.7; uit.connect(g).connect(ctx.destination); window.Klank.meet = g;
      const n = 10, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) im[k] = 1 / k ** 1.55; golf = ctx.createPeriodicWave(re, im); }
    if (ctx.state !== 'running') ctx.resume(); return ctx;
  }
  function toon(m, t, duur, sterk = 1, naar = uit) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.setPeriodicWave(golf); o.frequency.value = window.Noten.hz(m); const top = 0.26 * sterk;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(top, t + 0.008); g.gain.setTargetAtTime(top * 0.12, t + 0.008, 0.55); g.gain.setTargetAtTime(0, t + duur, 0.035); o.connect(g).connect(naar); o.start(t); o.stop(t + duur + 0.3);
  }
  function tik(t, hoog, naar = uit) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = hoog ? 1500 : 950; g.gain.setValueAtTime(hoog ? 0.4 : 0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.06); o.connect(g).connect(naar); o.start(t); o.stop(t + 0.08); }
  function stop() { const b = bezig; bezig = null; if (b) b.weg(); }

  /* speel({ noten: [{ t, d, m, v }], bpm, bij, lus, eind }): t en d in tellen, m een toets, 'tik' of 'TIK'. bij(i, tel) krijgt de laatst begonnen noot.
     lus: als alles klaar is, wordt maak() opnieuw gevraagd, zodat een wijziging in de volgende ronde klinkt. */
  function speel(maak, weg = () => {}) {
    stop(); wakker(); let stuk, nul = ctx.currentTime + 0.08, raf, bus;
    const zet = () => { stuk = maak(); const s = 60 / stuk.bpm; for (const n of stuk.noten) { if (n.m === 'tik' || n.m === 'TIK') tik(nul + n.t * s, n.m === 'TIK', bus); else toon(n.m, nul + n.t * s, n.d * s * (n.kort || 0.94), n.v || 1, bus); } };
    bus = ctx.createGain(); bus.connect(uit); zet();
    const ik = bezig = { weg() { cancelAnimationFrame(raf); clearInterval(klok); bus.gain.setTargetAtTime(0, ctx.currentTime, 0.02); setTimeout(() => bus.disconnect(), 250); stuk.bij?.(-1, -1); weg(); } };
    const eind = () => stuk.eind ?? Math.max(...stuk.noten.map(n => n.t + n.d));
    const kijk = () => { if (bezig !== ik) return; const tel = (ctx.currentTime - nul) * stuk.bpm / 60; let i = -1; stuk.noten.forEach((n, k) => { if (n.t <= tel && tel < n.t + n.d) i = k; }); stuk.bij?.(i, tel); raf = requestAnimationFrame(kijk); };
    // de afloop loopt op een klok, zodat hij ook klopt als het tabblad niet in beeld is
    const klok = setInterval(() => { if (bezig !== ik) return; const s = 60 / stuk.bpm; if (stuk.lus) { if (nul + eind() * s - ctx.currentTime < 0.12) { nul += eind() * s; zet(); } } else if (ctx.currentTime > nul + eind() * s + 0.15) stop(); }, 30);
    raf = requestAnimationFrame(kijk); return { nul, ctx };
  }
  // een luisterknop: de eerste keer start hij, de tweede keer stopt hij
  function schakel(el, begin) { const tekst = el.textContent; const af = () => { el.classList.remove('klinkt'); el.textContent = tekst; }; el.addEventListener('click', () => { if (el.classList.contains('klinkt')) return stop(); begin(af); el.classList.add('klinkt'); el.textContent = 'Stop'; }); }
  const knop = (el, maak) => schakel(el, af => speel(maak, af));
  // een klank die blijft klinken: maak(ctx, bus) bouwt hem, en geeft de bronnen terug om te stoppen
  const houd = (el, maak) => schakel(el, af => { stop(); wakker(); const bus = ctx.createGain(); bus.gain.value = 0; bus.gain.setTargetAtTime(1, ctx.currentTime, 0.03); bus.connect(uit); const bronnen = maak(ctx, bus, golf); bezig = { weg() { bus.gain.setTargetAtTime(0, ctx.currentTime, 0.03); bronnen.forEach(b => b.stop(ctx.currentTime + 0.25)); af(); } }; });
  // één losse aanslag, zonder iets anders te stoppen
  const een = (ms, duur = 0.9) => { wakker(); [].concat(ms).forEach(m => toon(m, ctx.currentTime + 0.01, duur, 0.9)); };
  // rijtje noten met lengtes omzetten naar noten met een begintijd
  const rij = (noten, t = 0) => noten.map(n => { const r = { ...n, t }; t += n.d; return r; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.Klank = { speel, stop, knop, houd, een, rij, wakker };
})();
