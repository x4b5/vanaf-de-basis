/* Al het geluid. Er zijn geen geluidsbestanden: snaren, toetsen en trommels worden vooraf uitgerekend, blazers en stemmen zijn een golf door een filter dat mee ademt.
   Klank.maak(ctx) bouwt een band in een audiocontext, ook in een OfflineAudioContext, zodat je de klank kunt nameten. Klank.speel(...) speelt. */
(function () {
  'use strict';
  const hz = m => 440 * 2 ** ((m - 69) / 12), ROL = { solo: 'solo', twee: 'twee', drie: 'twee', akk: 'akk', bas: 'bas', slag: 'slag' };

  /* ---------- vooraf uitgerekende klanken, per drie halve tonen één ---------- */
  function tokkel(sr, f, dur, zacht, demp) { // Karplus-Strong: een ruisje in een lus die telkens een beetje doffer wordt
    const N = Math.max(2, Math.round(sr / f - .5)), n = Math.floor(sr * dur), x = new Float32Array(n), lus = new Float32Array(N); let zaad = 7, y = 0;
    for (let i = 0; i < N; i++) { zaad = (zaad * 16807) % 2147483647; const w = zaad / 1073741823 - 1; y += (w - y) * zacht; lus[i] = y; }
    let g = 0; for (const v of lus) g += v; g /= N; for (let i = 0; i < N; i++) lus[i] -= g;
    for (let i = 0, k = 0; i < n; i++) { const a = lus[k], b = lus[(k + 1) % N]; x[i] = a; lus[k] = (a + b) * .5 * demp; k = (k + 1) % N; } return [x, sr / (N + .5)];
  }
  function stapel(sr, f, dur, delen) { // optelsom van boventonen: [keer de grondtoon, sterkte, hoe lang hij klinkt]
    const n = Math.floor(sr * dur), x = new Float32Array(n);
    for (const [k, a, tau] of delen) { const w = 2 * Math.PI * f * k / sr; if (w > 2.8) continue; const c = 2 * Math.cos(w), q = Math.exp(-1 / (tau * sr)); let y1 = 0, y2 = -Math.sin(w), e = a; for (let i = 0; i < n; i++) { x[i] += y1 * e; const y = c * y1 - y2; y2 = y1; y1 = y; e *= q; } } return [x, f];
  }
  const norm = (x, top = .9, fade = .02, sr = 44100) => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); const n = x.length, F = Math.floor(fade * sr); for (let i = 0; i < n; i++) x[i] *= top / m * Math.min(1, (n - i) / F); return x; };
  const VAST = {
    bas: (sr, f) => { const [x, g] = tokkel(sr, f, 1.7, .16, .9965); let y = 0; for (let i = 0; i < x.length; i++) { y += (x[i] - y) * .25; x[i] = y * 1.6; } return [x, g]; },
    elbas: (sr, f) => tokkel(sr, f, 1.6, .3, .996), gitaar: (sr, f) => tokkel(sr, f, 1.8, .34, .996), elgitaar: (sr, f) => { const [x, g] = tokkel(sr, f, 2, .5, .9985); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * 5); return [x, g]; },
    hakgitaar: (sr, f) => tokkel(sr, f, .6, .55, .985), banjo: (sr, f) => tokkel(sr, f, .7, .95, .982),
    piano: (sr, f) => stapel(sr, f, f < 300 ? 2.6 : 1.8, Array.from({ length: Math.min(16, Math.floor(7000 / f)) }, (_, i) => { const k = i + 1, h = Math.abs(Math.sin(Math.PI * k / 7.3)) + .12; return [k * Math.sqrt(1 + .0004 * k * k), h / k ** .85, (1.5 * (200 / f) ** .35) / (1 + k * .35)]; }).flatMap(([k, a, t]) => [[k, a, t], [k * 1.0007, a * .5, t * 2.2]])),
    rhodes: (sr, f) => stapel(sr, f, 2.2, [[1, 1, 1.1], [2, .28, .6], [3, .1, .35], [7.1, .16, .06], [14.2, .1, .03], [1.0015, .4, 1.4]]),
    vibra: (sr, f) => stapel(sr, f, 2.4, [[1, 1, 1.3], [4, .22, .3], [10, .06, .08], [1.001, .3, 1.6]])
  };
  const ruisbron = (() => { let z = 3; return () => { z = (z * 16807) % 2147483647; return z / 1073741823 - 1; }; })();
  function trom(sr, soort) {
    const maak = (dur, f) => { const x = new Float32Array(Math.floor(sr * dur)); let l = 0, h = 0; for (let i = 0; i < x.length; i++) { const r = ruisbron(); l += (r - l) * .25; h = r - l; x[i] = f(i / sr, r, h, l); } return norm(x, .9, .01, sr); }, sin = (f, t) => Math.sin(2 * Math.PI * f * t), e = (t, d) => Math.exp(-t / d);
    const metaal = (t, F) => { let s = 0; for (const f of F) s += Math.sign(sin(f, t)); return s / F.length; }, M = [2137, 3011, 3727, 4409, 5231, 6173, 7349], glad = x => { let a = 0, b = 0; for (let i = 0; i < x.length; i++) { a += (x[i] - a) * .55; const h = x[i] - b; b += h * .3; x[i] = h * .8 + a * .1; } return norm(x, .9, .02, sr); };
    return ({
      ride: () => glad(maak(1.1, (t, r, h) => metaal(t, M) * (.5 * e(t, .05) + .28 * e(t, .4)) + h * (.5 * e(t, .012) + .12 * e(t, .3)) + sin(3300, t) * .3 * e(t, .12))),
      crash: () => glad(maak(1.6, (t, r, h) => metaal(t, M) * .3 * e(t, .5) + h * .6 * e(t, .45))), open: () => glad(maak(.4, (t, r, h) => (metaal(t, M) * .4 + h * .6) * e(t, .13))), dicht: () => glad(maak(.09, (t, r, h) => (metaal(t, M) * .35 + h * .65) * e(t, .022))), voet: () => glad(maak(.12, (t, r, h) => (metaal(t, M) * .3 + h * .6) * e(t, .03))),
      demp: () => glad(maak(.2, (t, r, h) => (metaal(t, M) * .4 + h * .6) * e(t, .045))), bel: () => maak(.25, t => (Math.sign(sin(562, t)) + Math.sign(sin(845, t))) * .4 * e(t, .06)),
      snaar: () => maak(.22, (t, r, h) => h * .75 * e(t, .06) + (sin(188, t) + sin(331, t) * .5) * .45 * e(t, .045)), veeg: () => maak(.42, (t, r, h, l) => h * .5 * Math.sin(Math.PI * Math.min(1, t / .4)) ** 1.5), tik: () => maak(.12, (t, r, h) => h * .6 * e(t, .035) + sin(220, t) * .1 * e(t, .03)),
      grote: () => maak(.35, (t, r) => Math.sin(2 * Math.PI * (52 * t + 3.2 * (1 - e(t, .03)))) * e(t, .11) + r * .12 * e(t, .004)), stamp: () => maak(.3, (t, r, h, l) => Math.sin(2 * Math.PI * (62 * t + 1.6 * (1 - e(t, .02)))) * e(t, .07) + l * .6 * e(t, .03)), tom: () => maak(.4, t => Math.sin(2 * Math.PI * (118 * t + 1.3 * (1 - e(t, .04)))) * e(t, .13)),
      klap: () => maak(.16, (t, r, h, l) => (r * .6 + l) * (e(Math.abs(t - .004), .003) + .7 * e(Math.abs(t - .014), .003) + (t > .02 ? e(t - .02, .03) : 0))), blok: () => maak(.1, t => (sin(1040, t) + .4 * sin(1710, t)) * e(t, .018)), clave: () => maak(.12, t => sin(2450, t) * e(t, .02)), rand: () => maak(.08, (t, r) => (sin(1650, t) * .7 + sin(620, t) * .4 + r * .2) * e(t, .012)),
      conga: () => maak(.3, (t, r) => Math.sin(2 * Math.PI * (232 * t + .4 * (1 - e(t, .02)))) * e(t, .08) + r * .25 * e(t, .005)), schud: () => maak(.09, (t, r, h) => h * Math.min(1, t / .015) * e(t, .025)), kraak: () => maak(.03, (t, r) => r * e(t, .002)), klik: () => maak(.05, t => sin(1500, t) * e(t, .01))
    })[soort]();
  }
  const HARD = { ride: .5, crash: .5, open: .42, dicht: .42, voet: .5, demp: .9, bel: .28, snaar: .5, veeg: .4, tik: .5, grote: .85, stamp: .8, tom: .6, klap: .55, blok: .3, clave: .3, rand: .6, conga: .5, schud: .5, kraak: .12, klik: .4 };
  const STERK = { bas: .36, elbas: .5, gitaar: .75, elgitaar: .3, hakgitaar: .75, banjo: .6, piano: .62, rhodes: .4, vibra: .5 };

  /* blazers, strijkers en stemmen: g = boventonen, f = filter [zacht, hard] in keer de grondtoon plus vast, a/r = begin en einde, vib = [diepte in cent, snelheid] */
  const saag = (n, p) => Array.from({ length: n }, (_, k) => 1 / (k + 1) ** p), oneven = n => Array.from({ length: n }, (_, k) => k % 2 ? .06 : 1 / (k + 1) ** 1.1);
  const ADEM = {
    trompet: { g: saag(24, .75), f: 5200, q: .6, a: .022, r: .06, vib: [22, 5.4], v: .3, schep: -50 }, demper: { g: saag(26, .55), f: 3600, band: 1700, q: 1.6, a: .03, r: .07, vib: [10, 5], v: .3, schep: -30 }, echo: { g: saag(26, .6), f: 4200, band: 1500, q: 1.2, a: .03, r: .1, vib: [16, 5], v: .27, schep: -60, echo: .5 },
    trombone: { g: saag(20, .9), f: 2600, q: .6, a: .04, r: .07, vib: [16, 5], v: .36, schep: -90 }, klarinet: { g: oneven(17), f: 4200, q: .5, a: .02, r: .05, vib: [18, 5.6], v: .24, schep: -20 }, hoorn: { g: saag(12, 1.3), f: 1500, q: .5, a: .05, r: .1, vib: [0, 5], v: .28, schep: -30 },
    sax: { g: [1, .9, .75, .6, .55, .35, .3, .28, .2, .16, .13, .1, .08, .06], f: 3400, q: .9, a: .024, r: .07, vib: [24, 5], v: .3, schep: -70, adem: .03 }, altsax: { g: [1, .7, .5, .42, .25, .2, .12, .1, .07, .05], f: 3600, q: .7, a: .03, r: .07, vib: [8, 4.8], v: .33, schep: -30, adem: .025 }, fluit: { g: [1, .25, .08, .02], f: 5000, q: .5, a: .05, r: .08, vib: [14, 5], v: .4, schep: -10, adem: .05 },
    viool: { g: saag(22, 1), f: 5200, q: .7, a: .04, r: .08, vib: [28, 6], v: .26, schep: -50 }, strijkers: { g: saag(18, 1.1), f: 2600, q: .4, a: .22, r: .35, vib: [14, 5], v: .17, schep: 0 }, tuba: { g: saag(9, 1.35), f: 700, q: .5, a: .025, r: .06, vib: [0, 5], v: .17, schep: -40 },
    stem: { g: saag(26, .8), vorm: [[720, 7, 1], [1150, 8, .7], [2700, 9, .35]], a: .045, r: .09, vib: [30, 5.6], v: .75, schep: -110 }, koor: { g: saag(22, .9), vorm: [[520, 6, 1], [950, 7, .5], [2500, 9, .18]], a: .06, r: .12, vib: [18, 5], v: .75, schep: -60 }
  };

  function maak(ctx, uitgang = ctx.destination) {
    const sr = ctx.sampleRate, opslag = new Map(), golven = new Map();
    const eind = ctx.createDynamicsCompressor(); eind.threshold.value = -12; eind.ratio.value = 5; eind.attack.value = .004; eind.release.value = .16; const luid = ctx.createGain(); luid.gain.value = .72; eind.connect(luid).connect(uitgang);
    const zaal = ctx.createConvolver(), zn = Math.floor(sr * 1.3), zb = ctx.createBuffer(2, zn, sr); for (let c = 0; c < 2; c++) { const x = zb.getChannelData(c); let y = 0; for (let i = 0; i < zn; i++) { y += (ruisbron() - y) * .35; x[i] = y * Math.exp(-i / sr / .28); } } zaal.buffer = zb; const natuit = ctx.createGain(); natuit.gain.value = .5; zaal.connect(natuit).connect(eind);
    const bus = {}, nat = {}, PLEK = { solo: .08, twee: -.4, akk: .38, bas: -.08, slag: .15 }; for (const [k, p] of Object.entries(PLEK)) { const g = ctx.createGain(), n = ctx.createGain(); n.gain.value = k === 'bas' ? .05 : .22; let punt = g; if (ctx.createStereoPanner) { const s = ctx.createStereoPanner(); s.pan.value = p; g.connect(s); punt = s; } punt.connect(eind); punt.connect(n).connect(zaal); bus[k] = g; nat[k] = n; }
    const echo = ctx.createDelay(1), eg = ctx.createGain(); echo.delayTime.value = .29; eg.gain.value = .38; echo.connect(eg).connect(echo); eg.connect(eind);
    const buf = x => { const b = ctx.createBuffer(1, x.length, sr); b.getChannelData(0).set(x); return b; };
    const vast = (i, m) => { const k = i + Math.round(m / 3) * 3; if (!opslag.has(k)) { const [x, f] = VAST[i](sr, hz(Math.round(m / 3) * 3)); opslag.set(k, [buf(norm(x, .9, .05, sr)), f]); } return opslag.get(k); }, trommel = i => { if (!opslag.has(i)) opslag.set(i, buf(trom(sr, i))); return opslag.get(i); };
    const golf = i => { if (!golven.has(i)) { const g = ADEM[i].g, im = new Float32Array(g.length + 1), re = new Float32Array(g.length + 1); g.forEach((v, k) => { im[k + 1] = v; }); golven.set(i, ctx.createPeriodicWave(re, im)); } return golven.get(i); };
    const klaar = noten => noten.forEach(n => n.rol === 'slag' ? trommel(n.i) : VAST[n.i] ? vast(n.i, n.m) : golf(n.i));
    /* één noot op tijd t. Zonder duur klinkt hij door tot de teruggegeven functie wordt aangeroepen. */
    function noot({ i, rol, m, v = .8, glij = 0, cent = 0 }, t, duur, doel) {
      const uit = doel || bus[ROL[rol] || 'solo'];
      if (rol === 'slag') { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = trommel(i); s.playbackRate.value = 1 + (v - .5) * .05; g.gain.value = v * (HARD[i] || .4) * 1.5; s.connect(g).connect(uit); s.start(t); return () => {}; }
      const g = ctx.createGain(), P = g.gain; let bron, los;
      if (VAST[i]) {
        const [b, f] = vast(i, m), s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(); s.buffer = b; s.playbackRate.value = hz(m + cent / 100) / f; fl.type = 'lowpass'; fl.frequency.value = Math.min(16000, 900 + 9000 * v * v); P.setValueAtTime(v * STERK[i] * (i === 'piano' && m < 50 ? 1.25 : 1), t); s.connect(fl).connect(g).connect(uit); s.start(t); bron = [s]; los = (x, r = i === 'hakgitaar' || i === 'banjo' ? .03 : .07) => { P.cancelScheduledValues(x); P.setTargetAtTime(0, x, r); s.stop(x + r * 7); };
      } else {
        const A = ADEM[i], o = ctx.createOscillator(), top = A.v * v * 1.9; o.setPeriodicWave(golf(i)); o.frequency.value = hz(m); bron = [o]; const kort = duur !== undefined && duur < .16, sch = glij ? glij * 100 : A.schep * (kort ? .4 : 1), sd = glij ? .13 : .045; o.detune.setValueAtTime(sch + cent, t); o.detune.linearRampToValueAtTime(cent, t + sd);
        if (A.vib[0] && (duur === undefined || duur > .38)) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = A.vib[1]; lg.gain.setValueAtTime(0, t + .2); lg.gain.linearRampToValueAtTime(A.vib[0], t + .5); l.connect(lg).connect(o.detune); l.start(t); bron.push(l); }
        if (A.vorm) A.vorm.forEach(([f, q, s]) => { const b = ctx.createBiquadFilter(), bg = ctx.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q * .6; bg.gain.value = s; o.connect(b).connect(bg).connect(g); });
        else { const l = ctx.createBiquadFilter(), F = Math.min(15000, (A.f + hz(m)) * (.35 + .8 * v)); l.type = 'lowpass'; l.Q.value = A.q; l.frequency.setValueAtTime(F * .35, t); l.frequency.linearRampToValueAtTime(F, t + A.a * 1.6); l.frequency.setTargetAtTime(F * .7, t + A.a * 2, .25); if (A.band) { const b = ctx.createBiquadFilter(); b.type = 'peaking'; b.frequency.value = A.band; b.Q.value = 1.4; b.gain.value = 11; const h = ctx.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 500; o.connect(b).connect(h).connect(l); } else o.connect(l); l.connect(g); }
        if (A.adem) { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), n = ctx.createGain(); s.buffer = trommel('veeg'); s.loop = true; b.type = 'bandpass'; b.frequency.value = 2200; n.gain.value = A.adem; s.connect(b).connect(n).connect(g); s.start(t); bron.push(s); }
        P.setValueAtTime(0, t); P.linearRampToValueAtTime(top, t + A.a); P.setTargetAtTime(top * .78, t + A.a, .12); g.connect(uit); if (A.echo) { const e = ctx.createGain(); e.gain.value = A.echo; g.connect(e).connect(echo); } o.start(t); los = (x, r = A.r / 2.5) => { x = Math.max(x, t + A.a); P.cancelScheduledValues(x); P.setTargetAtTime(0, x, r); bron.forEach(b => b.stop(x + r * 8)); };
      }
      if (duur !== undefined) { const lang = VAST[i] && (i === 'piano' || i === 'rhodes') ? duur : duur * .94; los(t + Math.max(.05, lang)); } return x => los(Math.max(x ?? ctx.currentTime, ctx.currentTime));
    }
    return { ctx, noot, bus, nat, klaar, luid, zaal };
  }

  /* ---------- spelen in de browser ---------- */
  let band = null, bezig = null; const stil = new Set();
  function wakker() { if (!band) { band = maak(new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' })); zet(); } if (band.ctx.state !== 'running') band.ctx.resume(); return band; }
  const zet = () => { if (band) for (const k in band.bus) band.bus[k].gain.setTargetAtTime(stil.has(k) ? 0 : 1, band.ctx.currentTime, .03); };
  const demp = (rol, uit) => { stil[uit ? 'add' : 'delete'](rol); zet(); };
  function stop() { const b = bezig; bezig = null; if (b) b.weg(); }
  /* speel({ blok(n) → { noten, lengte, bpm }, bij(tel, blok, tijd), weg, nog(n), live }): blok n wordt pas gevraagd als hij bijna aan de beurt is.
     live = { bpm, sw }: dan zijn de noten nog recht en worden tempo en swing tijdens het spelen verrekend. nog(n) = false stopt na blok n. */
  function speel(o) {
    stop(); const B = wakker(), c = B.ctx, V = []; let n = 0, b = o.blok(0), k = 0, raf; B.klaar(b.noten); let nul = c.currentTime + .12, bpm = o.live ? o.live.bpm : b.bpm, anker = [nul, 0]; B.nat.akk.gain.value = b.galm || .22; B.nat.solo.gain.value = b.galm || .22;
    const tijd = t => anker[0] + (t - anker[1]) * 60 / bpm, tel = x => anker[1] + (x - anker[0]) * bpm / 60, bus = {}; const sporen = {}; for (const r in B.bus) { sporen[r] = c.createGain(); sporen[r].connect(B.bus[r]); }
    const ik = bezig = { weg() { clearInterval(klok); cancelAnimationFrame(raf); for (const r in sporen) { sporen[r].gain.setTargetAtTime(0, c.currentTime, .02); } setTimeout(() => Object.values(sporen).forEach(s => s.disconnect()), 300); o.bij?.(-1, -1); o.weg?.(); } };
    function plan() {
      if (bezig !== ik) return; if (o.live && o.live.bpm !== bpm) { const nu = c.currentTime; anker = [nu, tel(nu)]; bpm = o.live.bpm; }
      for (;;) {
        const x = b.noten[k];
        if (x) { const t = o.live && !x.vast ? window.Leer.zwaai(x.t, o.live.sw) : x.t, T = tijd(t); if (T > c.currentTime + .22) break; const d = (o.live && !x.vast ? Math.max(.08, window.Leer.zwaai(x.t + x.d, o.live.sw) - t) : x.d) * 60 / bpm; if (T > c.currentTime - .05) B.noot(x, Math.max(T, c.currentTime), d, sporen[ROL[x.rol]]); k++; continue; }
        const E = tijd(b.lengte); if (E > c.currentTime + .2) break; if (o.nog && !o.nog(n + 1)) { if (c.currentTime > E + .1) stop(); break; }
        n++; V.push([E, n]); b = o.blok(n); B.klaar(b.noten); anker = [E, 0]; if (!o.live && b.bpm) bpm = b.bpm; k = 0;
      }
    }
    let toonN = 0, toonNul = nul; const kijk = () => { if (bezig !== ik) return; const nu = c.currentTime - (c.outputLatency || 0); while (V.length && V[0][0] <= nu) { [toonNul, toonN] = V.shift(); } const l = toonN === n ? tel(nu) : (nu - toonNul) * bpm / 60; if (nu >= toonNul) o.bij?.(l, toonN); raf = requestAnimationFrame(kijk); };
    const klok = setInterval(plan, 40); plan(); raf = requestAnimationFrame(kijk); ik.plek = () => ({ tel: tel(c.currentTime - (c.outputLatency || 0)), n }); ik.tijdVan = tijd; return ik;
  }
  /* een luisterknop: eerste klik start, tweede klik stopt */
  function knop(el, begin) { const tekst = el.textContent, af = () => { el.classList.remove('klinkt'); el.textContent = el.dataset.weer || tekst; }; el.addEventListener('click', () => { if (el.classList.contains('klinkt')) return stop(); begin(af); el.classList.add('klinkt'); el.textContent = 'Stop'; }); }
  const los = (i, m, v = .85, cent = 0) => { const B = wakker(); return B.noot({ i, rol: HARD[i] ? 'slag' : 'solo', m, v, cent }, B.ctx.currentTime + .005); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.Klank = { maak, speel, stop, knop, los, demp, stil, wakker, hz, get bezig() { return bezig; } };
})();
