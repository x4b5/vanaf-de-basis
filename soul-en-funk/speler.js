/* Eén geluidsuitgang voor de hele pagina. Er klinkt telkens één ding tegelijk; onderaan staat wat, met een stopknop.
   Een groove bestaat uit zes sporen die samen lopen, dus een speler kan zwijgen zonder dat de rest verspringt.
   Vak maakt een weefsel met knoppen: een luisterknop, zes spelers die je aan en uit zet, en de tekening. */
(function () {
  'use strict';
  const { $, NAAM, KLEUR, doek, weefsel, loop, stil } = window.Teken, K = window.Klank, SR = K.SR, S = { ctx: null, bezig: null, uit: null, bron: null }; let balk = null;
  S.start = async () => {
    if (!S.ctx) { S.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); const c = S.ctx.createDynamicsCompressor(); c.threshold.value = -10; c.ratio.value = 5; c.attack.value = 0.004; c.release.value = 0.14; S.uit = S.ctx.createGain(); S.uit.gain.value = 0.8; S.uit.connect(c); c.connect(S.ctx.destination); S.meet = S.ctx.createAnalyser(); S.meet.fftSize = 2048; c.connect(S.meet); }
    if (S.ctx.state !== 'running') await S.ctx.resume(); return S.ctx;
  };
  S.buffer = u => { const b = S.ctx.createBuffer(1, u.length, SR); b.copyToChannel(u, 0); return b; };
  S.tik = async (u, g = 1, wanneer = 0) => { await S.start(); const s = S.ctx.createBufferSource(), v = S.ctx.createGain(); s.buffer = S.buffer(u); v.gain.value = g; s.connect(v); v.connect(S.uit); s.start(wanneer); return s; };
  const los = (b, sec = 0.014) => { if (!b) return; const t = S.ctx.currentTime; b.v.gain.cancelScheduledValues(t); b.v.gain.setValueAtTime(b.v.gain.value, t); b.v.gain.linearRampToValueAtTime(0, t + sec); b.s.forEach(s => s.stop(t + sec + 0.01)); };
  /* zet een berekende groove aan. Klinkt er al iets, dan loopt de nieuwe op dezelfde plek in de maat verder, tenzij vanaf === 0. via: spoor dat langs een eigen filter moet */
  S.lus = (R, { uit = new Set(), vanaf, via = {} } = {}) => {
    const oud = S.bron, t = S.ctx.currentTime + 0.015, v = S.ctx.createGain(), fase = vanaf !== undefined ? vanaf : oud ? S.fase(t) : 0, s = [], demp = {};
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(1, t + (oud ? 0.014 : 0.002)); v.connect(S.uit);
    for (const r of K.SPELERS) { const u = R.sporen[r]; if (!u) continue; const b = S.ctx.createBufferSource(), g = S.ctx.createGain(); b.buffer = S.buffer(u); b.loop = true; g.gain.value = uit.has(r) ? 0 : 1; b.connect(via[r] || g); if (via[r]) via[r].uitgang.connect(g); g.connect(v); b.start(t, fase * R.duur); s.push(b); demp[r] = g; }
    S.bron = { s, v, demp, duur: R.duur, nul: t - fase * R.duur }; if (oud) los(oud, 0.026);
  };
  S.demp = uit => { if (S.bron) for (const r in S.bron.demp) S.bron.demp[r].gain.setTargetAtTime(uit.has(r) ? 0 : 1, S.ctx.currentTime, 0.012); };
  S.fase = (t = S.ctx ? S.ctx.currentTime : 0) => { const b = S.bron; if (!b) return 0; const x = (t - b.nul) / b.duur; return ((x % 1) + 1) % 1; };
  S.nieuw = () => { los(S.bron); S.bron = null; };
  S.stop = () => { const b = S.bezig; S.bezig = null; if (S.ctx) S.nieuw(); if (b) { b.knop.classList.remove('klinkt'); b.knop.textContent = b.tekst; b.knop.setAttribute('aria-pressed', 'false'); if (b.einde) b.einde(); } balk.hidden = true; document.body.classList.remove('speelt'); };
  S.meld = t => { $('balk-tekst').textContent = t; };
  S.hoor = (knop, naam, begin, einde) => {
    if (typeof knop === 'string') knop = $(knop); const aan = () => !!S.bezig && S.bezig.knop === knop;
    knop.addEventListener('click', async () => { if (aan()) { S.stop(); return; } if (S.bezig) S.stop(); const ik = S.bezig = { knop, tekst: knop.textContent, einde }; try { await S.start(); } catch (e) { S.bezig = null; return; } if (S.bezig !== ik) return; knop.style.minWidth = knop.offsetWidth + 'px'; knop.classList.add('klinkt'); knop.setAttribute('aria-pressed', 'true'); knop.textContent = 'Stop'; S.meld(typeof naam === 'function' ? naam() : naam); balk.hidden = false; document.body.classList.add('speelt'); begin(); });
    return aan;
  };
  S.straks = f => { let w = 0; return () => { if (w) return; w = setTimeout(() => { w = 0; f(); }, 70); }; };

  /* weefsel met knoppen in element el. groove en naam zijn functies, zodat ze mogen veranderen; daarna vak.bij() */
  S.vak = (el, { groove, naam, knop, uit = new Set(), na = () => {}, bereken = b => K.lus(b), opties = () => ({}) }) => {
    el.classList.add('weef'); el.innerHTML = `<div class="spelers" role="group" aria-label="Spelers aan en uit">${K.SPELERS.map(r => `<button type="button" data-r="${r}" style="--k:${KLEUR[r]}"><i></i>${NAAM[r]}</button>`).join('')}</div><canvas role="img" aria-label="Weefsel van de groove: zes draden, van drums tot stem, van links naar rechts in de tijd."></canvas>`;
    const cv = el.querySelector('canvas'), kn = [...el.querySelectorAll('[data-r]')]; let L = K.lees(groove());
    const teken = () => { const { c, b, h } = doek(cv); if (b) weefsel(c, 0, 0, b, h, L, { uit, fase: aan() && !stil ? S.fase() : -1 }); };
    const speel = vanaf => S.lus(bereken(groove()), { uit, vanaf, ...opties() }), aan = S.hoor(knop, naam, () => { speel(); rol(); }), rol = loop(teken, () => aan());
    const zet = () => { kn.forEach(k => { const r = k.dataset.r, leeg = !L.stem[r].length; k.disabled = leeg; k.setAttribute('aria-pressed', !leeg && !uit.has(r)); k.title = leeg ? 'Deze speler doet hier niet mee' : ''; }); teken(); na(L, uit); };
    el.addEventListener('click', e => { const k = e.target.closest('[data-r]'); if (!k) return; const r = k.dataset.r; uit.has(r) ? uit.delete(r) : uit.add(r); if (aan()) S.demp(uit); zet(); });
    addEventListener('resize', teken); const V = { aan, teken, uit, zet, bij: vanaf => { L = K.lees(groove()); zet(); if (aan()) { S.meld(typeof naam === 'function' ? naam() : naam); speel(vanaf); } }, get L() { return L; } }; zet(); return V;
  };
  balk = $('balk'); $('balk-stop').addEventListener('click', () => S.stop());
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.bezig) S.stop(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.bezig) S.stop(); });
  window.Speler = S;
})();
