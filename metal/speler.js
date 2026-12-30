/* De speler: rekent een stijl uit in een Web Worker, bewaart de uitkomst en laat hem rondlopen. Onderaan de pagina staat een balk zodra er iets klinkt.
   Speler.stijl(id) speelt een patch, Speler.eigen(spec) iets anders, zoals het drumraster of je eigen mengsel. */
(function () {
  'use strict';
  const S = window.STIJLEN, bij = Object.fromEntries(S.map(s => [s.id, s])), $ = id => document.getElementById(id);
  const Sp = { bij, nu: null, zonder: [], luister: [], gehoord: new Set(), kijk: null, begin: 0, duur: 1 };
  try { JSON.parse(localStorage.getItem('metal-gehoord') || '[]').forEach(i => bij[i] && Sp.gehoord.add(i)); } catch (e) { /* geen opslag, dan zonder */ }
  const meld = () => Sp.luister.forEach(f => f(Sp)); Sp.op = f => { Sp.luister.push(f); f(Sp); };
  let ctx = null, uit = null, bron = null, werker = null, nr = 0; const wacht = new Map(), klaar = new Map();
  function start() { if (!ctx) { ctx = Sp.ctx = new (window.AudioContext || window.webkitAudioContext)(); uit = ctx.createGain(); Sp.kijk = ctx.createAnalyser(); Sp.kijk.fftSize = 2048; uit.connect(Sp.kijk); uit.connect(ctx.destination); } ctx.resume(); }
  function reken(spec, zonder) {
    const sleutel = JSON.stringify([spec, zonder]); if (klaar.has(sleutel)) return Promise.resolve(klaar.get(sleutel));
    return new Promise((goed, fout) => {
      if (!werker) { werker = new Worker('motor.js?v=1'); werker.onmessage = ({ data }) => { const w = wacht.get(data.nr); wacht.delete(data.nr); if (w) w(data); }; werker.onerror = () => { $('balk-naam').textContent = 'Deze browser kan het geluid niet maken.'; fout(); }; }
      wacht.set(++nr, u => { const b = ctx.createBuffer(2, u.L.length, 44100); b.getChannelData(0).set(u.L); b.getChannelData(1).set(u.R); const k = { b, stappen: u.stappen, duur: u.duur }; klaar.set(sleutel, k); if (klaar.size > 40) klaar.delete(klaar.keys().next().value); goed(k); });
      werker.postMessage({ nr, stijl: spec, zonder });
    });
  }
  let beurt = 0;
  async function speel(spec, wat) {
    start(); const mijn = ++beurt; Sp.nu = { ...wat, spec, laadt: true }; meld();
    const k = await reken(spec, Sp.zonder); if (mijn !== beurt) return false;
    const t = ctx.currentTime + 0.03, oud = bron; if (oud) { oud.g.gain.setTargetAtTime(0, t, 0.015); oud.b.stop(t + 0.15); }
    const b = ctx.createBufferSource(), g = ctx.createGain(); b.buffer = k.b; b.loop = wat.keer !== 1; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.02); b.connect(g); g.connect(uit); b.start(t); bron = { b, g };
    if (!b.loop) b.onended = () => { if (bron && bron.b === b) stop(); };
    Sp.begin = t; Sp.duur = k.duur; Sp.stappen = k.stappen; Sp.nu = { ...wat, spec }; if (wat.id && !Sp.gehoord.has(wat.id)) { Sp.gehoord.add(wat.id); try { localStorage.setItem('metal-gehoord', JSON.stringify([...Sp.gehoord])); } catch (e) { /* niet erg */ } } meld(); return true;
  }
  function stop() { beurt++; if (bron) { const t = ctx.currentTime; bron.g.gain.setTargetAtTime(0, t, 0.02); try { bron.b.stop(t + 0.2); } catch (e) { /* al gestopt */ } bron = null; } Sp.nu = null; meld(); }
  Sp.stop = stop; Sp.stijl = id => speel(bij[id], { id, naam: bij[id].naam, sleutel: id }); Sp.wissel = id => Sp.nu && Sp.nu.sleutel === id ? stop() : Sp.stijl(id);
  Sp.eigen = (spec, sleutel, naam, meer) => speel(spec, { sleutel, naam, ...meer });
  Sp.stap = () => Sp.nu && !Sp.nu.laadt ? Math.floor(((ctx.currentTime - Sp.begin) % Sp.duur) / Sp.duur * Sp.stappen) : -1;
  /* speelt losse monsters, één keer: voor de proeven die zelf rekenen */
  Sp.los = (x, sleutel, naam) => { start(); beurt++; if (bron) { bron.g.gain.setTargetAtTime(0, ctx.currentTime, 0.01); bron.b.stop(ctx.currentTime + 0.1); } const b = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBuffer(1, x.length, 44100); f.getChannelData(0).set(x); b.buffer = f; b.connect(g); g.connect(uit); b.start(); bron = { b, g }; Sp.nu = { sleutel, naam, los: true }; b.onended = () => { if (bron && bron.b === b) { bron = null; Sp.nu = null; meld(); } }; meld(); };
  /* een knop die iets start en stopt; de tekst wisselt mee */
  Sp.knop = (el, sleutel, doe) => { const tekst = el.textContent; el.addEventListener('click', () => Sp.nu && Sp.nu.sleutel === sleutel() ? stop() : doe()); Sp.op(() => { const aan = Sp.nu && Sp.nu.sleutel === sleutel(); el.classList.toggle('klinkt', !!aan); el.textContent = aan ? 'Stop' : tekst; }); };

  // klik op elke patch op de pagina
  document.addEventListener('click', e => { const k = e.target.closest('[data-stijl]'); if (!k) return; Sp.wissel(k.dataset.stijl); });
  Sp.op(() => document.querySelectorAll('[data-stijl]').forEach(k => k.setAttribute('aria-pressed', !!(Sp.nu && Sp.nu.sleutel === k.dataset.stijl))));

  // de balk
  const balk = $('balk'), golf = $('balk-golf'), delen = $('balk-delen');
  $('balk-stop').addEventListener('click', stop);
  delen.addEventListener('click', e => { const k = e.target.closest('button'); if (!k || !Sp.nu) return; const d = k.dataset.deel; Sp.zonder = d === 'alles' ? [] : ['gitaar', 'bas', 'drums', 'toetsen'].filter(x => x !== d); [...delen.children].forEach(b => b.setAttribute('aria-pressed', b === k)); const n = Sp.nu; if (!n.los) speel(n.spec, n); });
  let bezig = false; const buf = new Float32Array(1024);
  function teken() {
    if (!Sp.nu || !Sp.kijk) { bezig = false; return; } bezig = true; requestAnimationFrame(teken); const b = golf.clientWidth, h = golf.clientHeight, s = Math.min(2, devicePixelRatio || 1); if (!b) return; if (golf.width !== b * s) { golf.width = b * s; golf.height = h * s; }
    Sp.kijk.getFloatTimeDomainData(buf); const c = golf.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, b, h); c.strokeStyle = '#ffc93c'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < b; i += 1.5) c.lineTo(i, h / 2 - buf[Math.floor(i / b * 1024)] * h * 0.75); c.stroke();
  }
  Sp.op(() => { const n = Sp.nu; balk.classList.toggle('open', !!n); document.body.classList.toggle('klinkt', !!n); if (!n) return; const s = n.id && bij[n.id]; $('balk-patch').innerHTML = s ? window.Patch.svg(s) : ''; $('balk-naam').textContent = n.naam; $('balk-sub').textContent = n.laadt ? 'wordt berekend' : s ? `${s.jaar}, ${s.bpm} tellen per minuut` : n.sub || ''; delen.hidden = !!n.los; if (!bezig) teken(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && Sp.nu) stop(); });
  window.Speler = Sp;
})();
