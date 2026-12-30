/* Al het geluid. Geen opnames: een stem is hier een trilling met boventonen (de stemplooien) die door vijf resonanties gaat (keel en mond).
   K.start({ zet, bij, weg, duur }) laat een ding tegelijk klinken. K.stem(bus, begin) maakt een zanger: zet({ hz, steil, F, B, v, adem, sub, rommel, vib, vibhz }, t, traag). */
(function () {
  'use strict';
  const R = window.Reken; let ctx, uit, ruis, traagruis, helder, zacht, bezig = null;
  const B = [70, 90, 110, 130, 160], HOOG = [2500, 3500, 4500];
  const vorm = k => [...R.KLINKER[k], ...HOOG];
  function wakker() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)(); uit = ctx.createDynamicsCompressor(); uit.threshold.value = -20; uit.ratio.value = 6; const g = ctx.createGain(); g.gain.value = 0.8; uit.connect(g).connect(ctx.destination); K.meet = g;
      const maak = (sec, f) => { const b = ctx.createBuffer(1, Math.round(ctx.sampleRate * sec), ctx.sampleRate), d = b.getChannelData(0); f(d); return b; };
      ruis = maak(2, d => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; });
      traagruis = maak(4, d => { let y = 0; for (let i = 0; i < d.length; i++) { y += 0.006 * (Math.random() * 2 - 1 - y); d[i] = y * 18; } });
      const golf = s => { const im = new Float32Array(90); for (let n = 1; n < 90; n++) im[n] = R.bron(n, s); return ctx.createPeriodicWave(new Float32Array(90), im, { disableNormalization: true }); };
      helder = golf(0.8); zacht = golf(2.2);
    }
    if (ctx.state !== 'running') ctx.resume(); return ctx;
  }
  const lus = (buf, t) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(t, Math.random()); return s; };
  // rij van vijf resonanties. Een laagdoorlaatfilter met een hoge Q is precies zo'n resonantie met versterking 1 bij lage tonen
  function buis(F, Bw = B) { const rij = F.map((f, i) => { const q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = f; q.Q.value = R.dB(f / Bw[i]); return q; }); rij.reduce((a, b) => (a.connect(b), b)); return { in: rij[0], uit: rij[rij.length - 1], zet(F, Bw, t, tr) { rij.forEach((q, i) => { q.frequency.setTargetAtTime(F[i], t, tr); q.Q.setTargetAtTime(R.dB(F[i] / Bw[i]), t, tr); }); } }; }

  function stem(bus, begin = {}) {
    const p = { hz: 130, steil: 1.1, F: vorm('aa'), B, v: 0.2, adem: 0.01, sub: 0, rommel: 0, vib: 0, vibhz: 5.5, schud: 5, kaal: false, ...begin }, t = begin.t ?? ctx.currentTime;
    const osc = (w, hz) => { const o = ctx.createOscillator(); if (typeof w === 'string') o.type = w; else o.setPeriodicWave(w); o.frequency.value = hz; o.start(t); return o; }, gain = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
    const a = osc(helder, p.hz), b = osc(zacht, p.hz), ga = gain(0), gb = gain(0), am = gain(1), half = osc('sine', p.hz / 2), gh = gain(0), lfo = osc('sine', p.vibhz), gv = gain(0), ril = lus(traagruis, t), gr = gain(0), n = lus(ruis, t), hp = ctx.createBiquadFilter(), gn = gain(0), uitg = gain(0);
    hp.type = 'highpass'; hp.frequency.value = 900; const bu = p.kaal ? null : buis(p.F, p.B);
    a.connect(ga).connect(am); b.connect(gb).connect(am); half.connect(gh).connect(am.gain); n.connect(hp).connect(gn).connect(am); [a, b].forEach(o => { gv.connect(o.detune); gr.connect(o.detune); }); lfo.connect(gv); ril.connect(gr);
    if (bu) { am.connect(bu.in); bu.uit.connect(uitg); } else am.connect(uitg); uitg.connect(bus);
    function zet(nieuw, tt = ctx.currentTime, tr = 0.03) {
      Object.assign(p, nieuw); const z = (par, v) => par.setTargetAtTime(v, tt, tr), h = R.klem((2.2 - p.steil) / 1.4, 0, 1);
      if ('hz' in nieuw) { z(a.frequency, p.hz); z(b.frequency, p.hz); z(half.frequency, p.hz / 2); }
      z(ga.gain, 0.5 * h); z(gb.gain, 0.8 * (1 - h)); z(am.gain, 1 - p.sub / 2); z(gh.gain, p.sub / 2); z(gn.gain, p.adem + p.rommel * 0.5); z(gv.gain, p.vib * 100); z(lfo.frequency, p.vibhz); z(gr.gain, p.schud + p.rommel * 260);
      if (bu && (nieuw.F || nieuw.B)) bu.zet(p.F, p.B, tt, tr); z(uitg.gain, p.v);
    }
    zet({ ...p }, t, 0.02); return { zet, p, stop(tt = ctx.currentTime) { uitg.gain.setTargetAtTime(0, tt, 0.03); [a, b, half, lfo, ril, n].forEach(x => { try { x.stop(tt + 0.3); } catch {} }); } };
  }
  // noten [midi of null, tellen] op een bestaande stem zetten; geeft de duur in seconden
  function zing(s, noten, tel, t0, meer) { let t = t0; const v = s.p.v; noten.forEach(([m, d, extra]) => { if (m == null) s.zet({ v: 0 }, t, 0.02); else s.zet({ v, hz: R.hz(m), ...(meer ? meer(m) : {}), ...(extra || {}) }, t, 0.025); t += d * tel; }); s.zet({ v: 0 }, t - 0.06, 0.03); return t - t0; }

  function stop() { const b = bezig; bezig = null; if (b) b.weg(); }
  function start({ zet, duur = Infinity, bij, weg }) {
    stop(); wakker(); const bus = ctx.createGain(); bus.connect(uit); const nul = ctx.currentTime + 0.06; let raf; const d = zet?.(nul, bus, ctx); if (typeof d === 'number') duur = d;
    const ik = bezig = { weg() { cancelAnimationFrame(raf); clearInterval(klok); bus.gain.setTargetAtTime(0, ctx.currentTime, 0.03); setTimeout(() => bus.disconnect(), 400); weg?.(); } };
    const kijk = () => { if (bezig !== ik) return; bij?.(ctx.currentTime - nul); raf = requestAnimationFrame(kijk); };
    const klok = setInterval(() => { if (bezig === ik && ctx.currentTime > nul + duur) stop(); }, 40); raf = requestAnimationFrame(kijk);
  }
  // een luisterknop: de eerste keer start hij, de tweede keer stopt hij
  function knop(el, maak) { const tekst = el.textContent; el.addEventListener('click', () => { if (el.classList.contains('klinkt')) return stop(); const w = maak(); if (!w) return; start({ ...w, weg() { el.classList.remove('klinkt'); el.textContent = tekst; w.weg?.(); } }); el.classList.add('klinkt'); el.textContent = 'Stop'; }); }
  // een uitgerekende golf afspelen, zo nodig in een lus en door keel en mond
  function speel(bus, x, sr, { t, F, v = 1, herhaal } = {}) { const b = ctx.createBuffer(1, x.length, sr); b.getChannelData(0).set(x); const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = !!herhaal; g.gain.value = v; if (F) { const u = buis(F); s.connect(u.in); u.uit.connect(g); } else s.connect(g); g.connect(bus); s.start(t); return s; }

  /* De microfoon. Alles blijft in deze browser: het geluid wordt alleen gemeten, niet bewaard en niet afgespeeld. */
  let mic = null;
  async function luister(bij) {
    stop(); wakker(); if (!navigator.mediaDevices?.getUserMedia) throw new Error('geen');
    const bron = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); stil(); if (ctx.state !== 'running') await ctx.resume();
    const s = ctx.createMediaStreamSource(bron), an = ctx.createAnalyser(); an.fftSize = 2048; s.connect(an); const x = new Float32Array(2048), t0 = ctx.currentTime; const ik = mic = { weg() { clearInterval(klok); s.disconnect(); bron.getTracks().forEach(t => t.stop()); } };
    const klok = setInterval(() => { if (mic !== ik) return; an.getFloatTimeDomainData(x); bij(R.boon(x, ctx.sampleRate), ctx.currentTime - t0); }, 25);
  }
  function stil() { const m = mic; mic = null; m?.weg(); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { stop(); stil(); dispatchEvent(new Event('klank-stil')); } });
  const K = window.Klank = { start, stop, knop, stem, zing, speel, buis, wakker, vorm, luister, stil, HOOG, B, nu: () => wakker().currentTime };
})();
