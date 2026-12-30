/* Eén geluidsuitgang voor de hele pagina. Er klinkt telkens één ding tegelijk; onderaan staat wat, met een stopknop.
   Speler.lus speelt een berekende lus rond. Verandert er iets terwijl hij speelt, dan loopt de nieuwe lus op dezelfde plek in de maat verder. */
(function () {
  'use strict';
  const { $ } = window.Teken, SR = window.Klank.SR, S = { ctx: null, bezig: null, uit: null, bron: null }; let balk = null;
  S.start = async () => {
    if (!S.ctx) { S.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); const c = S.ctx.createDynamicsCompressor(); c.threshold.value = -8; c.ratio.value = 6; c.attack.value = 0.004; c.release.value = 0.12; S.uit = S.ctx.createGain(); S.uit.gain.value = 0.85; S.uit.connect(c); c.connect(S.ctx.destination); S.meet = S.ctx.createAnalyser(); S.meet.fftSize = 2048; S.uit.connect(S.meet); }
    if (S.ctx.state !== 'running') await S.ctx.resume(); return S.ctx;
  };
  S.buffer = u => { const b = S.ctx.createBuffer(1, u.length, SR); b.copyToChannel(u, 0); return b; };
  /* één keer een geluid */
  S.tik = async (u, g = 1, wanneer = 0, van = 0, duur) => { await S.start(); const s = S.ctx.createBufferSource(), v = S.ctx.createGain(); s.buffer = S.buffer(u); v.gain.value = g; s.connect(v); v.connect(S.uit); s.start(wanneer, van, duur); return s; };
  const los = (b, sec = 0.012) => { if (!b) return; const t = S.ctx.currentTime; b.v.gain.cancelScheduledValues(t); b.v.gain.setValueAtTime(b.v.gain.value, t); b.v.gain.linearRampToValueAtTime(0, t + sec); b.s.stop(t + sec + 0.01); };
  S.lus = u => {
    const oud = S.bron, t = S.ctx.currentTime + 0.012, s = S.ctx.createBufferSource(), v = S.ctx.createGain(), duur = u.length / SR, fase = oud ? S.fase(t) : 0;
    s.buffer = S.buffer(u); s.loop = true; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(1, t + (oud ? 0.012 : 0.001)); s.connect(v); v.connect(S.uit); s.start(t, fase * duur); S.bron = { s, v, duur, nul: t - fase * duur }; if (oud) los(oud, 0.024);
  };
  /* meerdere lussen van gelijke lengte tegelijk, elk met een eigen sterkte: S.lagen({ bas: u, stem: u }, { bas: 1, stem: 0 }). Geeft een functie om de sterkte te veranderen. */
  S.lagen = (us, sterkte) => {
    S.nieuw(); const t = S.ctx.currentTime + 0.05, v = S.ctx.createGain(), g = {}, bronnen = []; let duur = 1; v.connect(S.uit);
    for (const k in us) { const s = S.ctx.createBufferSource(); g[k] = S.ctx.createGain(); g[k].gain.value = sterkte[k] ?? 0; s.buffer = S.buffer(us[k]); s.loop = true; s.connect(g[k]); g[k].connect(v); s.start(t); bronnen.push(s); duur = us[k].length / SR; }
    S.bron = { s: { stop: x => bronnen.forEach(b => b.stop(x)) }, v, duur, nul: t }; return (k, w) => g[k].gain.setTargetAtTime(w, S.ctx.currentTime, 0.02);
  };
  /* waar in de lus zijn we, van 0 tot 1 */
  S.fase = (t = S.ctx ? S.ctx.currentTime : 0) => { const b = S.bron; if (!b) return 0; const x = (t - b.nul) / b.duur; return ((x % 1) + 1) % 1; };
  S.nieuw = () => { los(S.bron); S.bron = null; };
  S.stop = () => { const b = S.bezig; S.bezig = null; if (S.ctx) S.nieuw(); if (b) { b.knop.classList.remove('klinkt'); b.knop.textContent = b.tekst; b.knop.setAttribute('aria-pressed', 'false'); if (b.einde) b.einde(); } balk.hidden = true; document.body.classList.remove('speelt'); };
  S.meld = t => { $('balk-tekst').textContent = t; };
  /* knop die iets laat klinken tot je weer drukt */
  S.hoor = (knop, naam, begin, einde) => {
    if (typeof knop === 'string') knop = $(knop); const aan = () => !!S.bezig && S.bezig.knop === knop;
    knop.addEventListener('click', async () => { if (aan()) { S.stop(); return; } if (S.bezig) S.stop(); const ik = S.bezig = { knop, tekst: knop.textContent, einde }; try { await S.start(); } catch (e) { S.bezig = null; return; } if (S.bezig !== ik) return; knop.style.minWidth = knop.offsetWidth + 'px'; knop.classList.add('klinkt'); knop.setAttribute('aria-pressed', 'true'); knop.textContent = 'Stop'; S.meld(typeof naam === 'function' ? naam() : naam); balk.hidden = false; document.body.classList.add('speelt'); begin(); });
    return aan;
  };
  /* hooguit één keer per 70 ms opnieuw rekenen terwijl iemand aan een schuif draait */
  S.straks = f => { let w = 0; return () => { if (w) return; w = setTimeout(() => { w = 0; f(); }, 70); }; };
  balk = $('balk'); $('balk-stop').addEventListener('click', () => S.stop());
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.bezig) S.stop(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.bezig) S.stop(); });
  window.Speler = S;
})();
