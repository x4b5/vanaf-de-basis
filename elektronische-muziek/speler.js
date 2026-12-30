/* De speler: er klinkt altijd één ding tegelijk, en elke laag heeft zijn eigen kraan. De balk onderaan bedient hem.
   Een stijl uit stijlen.js wordt in werker.js uitgerekend; een proefje kan ook zelf kant-en-klare lagen aanleveren (stijl.kant). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), K = window.Klank, T = window.STIJLEN, stil = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const D = { ctx: null, nu: null, tempo: 0, uit: new Set(), luister: [], knop: null, klaar: false };
  let bus, werkers = [], beurt = 0, vraag = 0; const wacht = new Map(), voorraad = new Map();
  const meld = wat => D.luister.forEach(f => f(wat));
  D.op = f => D.luister.push(f);

  function begin() {
    if (D.ctx) { if (D.ctx.state !== 'running') D.ctx.resume(); return; }
    const c = D.ctx = new (window.AudioContext || window.webkitAudioContext)(); c.resume();
    const knijp = c.createDynamicsCompressor(); knijp.threshold.value = -9; knijp.ratio.value = 8; knijp.attack.value = 0.004; knijp.release.value = 0.12; knijp.knee.value = 6;
    bus = D.bus = c.createGain(); bus.gain.value = 0.85; D.kijk = c.createAnalyser(); D.kijk.fftSize = 2048; bus.connect(knijp); knijp.connect(D.kijk); D.kijk.connect(c.destination);
  }
  const maakWerkers = () => { if (!werkers.length) werkers = Array.from({ length: Math.min(4, Math.max(2, (navigator.hardwareConcurrency || 4) - 1)) }, () => { const w = new Worker('werker.js?v=1'); w.onmessage = ({ data }) => { wacht.get(data.nr)([data.L, data.R]); wacht.delete(data.nr); }; return w; }); return werkers[beurt++ % werkers.length]; };
  /* een laag uitrekenen, of uit de voorraad halen; de laatste acht stijlen blijven bewaard */
  function reken(st, laag, tempo) {
    if (st.kant) return Promise.resolve(st.kant[laag]);
    const l = st.lagen[laag], sl = JSON.stringify([l, l.pomp ? st.lagen.kick : 0, tempo, st.swing, K.maten(st)]);
    if (!voorraad.has(sl)) { voorraad.set(sl, new Promise(r => { const nr = ++vraag; wacht.set(nr, r); maakWerkers().postMessage({ nr, stijl: { tempo: st.tempo, swing: st.swing, lagen: st.lagen }, laag, tempo, sr: 44100 }); })); if (voorraad.size > 48) voorraad.delete(voorraad.keys().next().value); }
    return voorraad.get(sl);
  }
  D.haal = async (st, tempo) => { const ks = Object.keys(st.kant || st.lagen), b = await Promise.all(ks.map(k => reken(st, k, tempo || st.tempo))); return Object.fromEntries(ks.map((k, i) => [k, b[i]])); };

  let beurtnr = 0;
  /* speel een stijl. houd: ga verder op dezelfde plek in de lus (bij een ander tempo of een andere stap) */
  D.speel = async (st, { knop = null, tempo = 0, houd = false, dub = false, einde = null } = {}) => {
    begin(); const nr = ++beurtnr; if (!houd) { if (D.einde && D.nu !== st) { const e = D.einde; D.einde = null; e(); } D.uit = new Set(); }
    tempo = tempo || st.tempo; if (!D.bezig) { D.laadt = st; meld('laadt'); }
    const lagen = await D.haal(st, tempo); if (nr !== beurtnr) return false;
    const c = D.ctx, deel = houd && D.bezig ? D.plek() : 0; weg(); const t = c.currentTime + 0.05, gangen = {}, sterk = K.sterkte(lagen) * (st.hard || 1), top = c.createGain(); top.gain.setValueAtTime(0, t - 0.04); top.gain.linearRampToValueAtTime(sterk, t + 0.02); top.connect(bus);
    let lang = 0;
    for (const [k, [L, R]] of Object.entries(lagen)) { const b = c.createBuffer(2, L.length, 44100); b.copyToChannel(L, 0); b.copyToChannel(R, 1); const s = c.createBufferSource(); s.buffer = b; s.loop = !st.eenmaal; const g = c.createGain(); g.gain.value = D.uit.has(k) ? 0 : 1; s.connect(g); g.connect(top); s.start(t, deel * b.duration % b.duration); gangen[k] = { s, g, duur: b.duration }; lang = Math.max(lang, b.duration); if (st.eenmaal) s.onended = () => { if (D.gangen === gangen) D.stop(); }; }
    const lus = st.lagen ? K.maten(st) * K.stapDuur(st, tempo) : lang;
    Object.assign(D, { nu: st, tempo, gangen, top, lagen, lus, t0: t - deel * lus, bezig: true, knop: knop || (houd ? D.knop : null), laadt: null }); if (!houd) D.einde = einde;
    if (dub) dub(c, gangen, top); meld('speel'); return true;
  };
  function weg() { if (!D.gangen) return; const c = D.ctx, t = c.currentTime, oud = D.gangen, top = D.top; top.gain.cancelScheduledValues(t); top.gain.setValueAtTime(top.gain.value, t); top.gain.linearRampToValueAtTime(0, t + 0.05); Object.values(oud).forEach(g => { g.s.onended = null; g.s.stop(t + 0.07); }); setTimeout(() => top.disconnect(), 200); D.gangen = null; }
  D.stop = () => { beurtnr++; if (D.gangen) weg(); D.bezig = false; D.laadt = null; const e = D.einde; D.einde = null; if (e) e(); meld('stop'); };
  D.plek = () => D.bezig ? (Math.max(0, D.ctx.currentTime - D.t0) % D.lus) / D.lus : 0;
  /* in welke zestiende van de lus zijn we? */
  D.stap = () => D.nu && D.nu.lagen ? D.plek() * K.maten(D.nu) : 0;
  D.demp = (k, aan) => { if (aan) D.uit.delete(k); else D.uit.add(k); if (D.gangen && D.gangen[k]) D.gangen[k].g.gain.setTargetAtTime(aan ? 1 : 0, D.ctx.currentTime, 0.012); meld('laag'); };
  let uitstel = 0; D.zetTempo = v => { D.wil = v; clearTimeout(uitstel); uitstel = setTimeout(() => { if (D.bezig) D.speel(D.nu, { tempo: v, houd: true }); }, 120); };
  D.ververs = () => { if (D.bezig) D.speel(D.nu, { tempo: D.tempo, houd: true }); };
  /* een knop die iets laat klinken tot je weer klikt. maak geeft een stijl terug */
  D.hoor = (knop, maak, opt = {}) => { const tekst = knop.textContent; knop.addEventListener('click', () => { if (D.bezig && D.nu && D.nu.bron === knop) { D.stop(); return; } const st = maak(); st.bron = knop; D.speel(st, { ...opt, knop }); });
    D.op(w => { const aan = (D.bezig && D.nu && D.nu.bron === knop) || (w === 'laadt' && D.laadt && D.laadt.bron === knop); knop.classList.toggle('klinkt', !!aan); knop.textContent = aan ? 'Stop' : tekst; }); };
  /* zelfde, maar geeft een functie terug die de klank bijwerkt als er aan een schuif is gedraaid */
  D.proef = (knop, maak, opt = {}) => { D.hoor(knop, maak, opt); let w = 0; return (vers = false) => { clearTimeout(w); w = setTimeout(() => { if (D.isAan(knop)) { const st = maak(); st.bron = knop; D.speel(st, { ...opt, knop, houd: !vers }); } }, 90); }; };
  D.isAan = knop => D.bezig && D.nu && D.nu.bron === knop;
  document.addEventListener('visibilitychange', () => { if (document.hidden && D.bezig) D.stop(); });
  D.stil = stil; window.Draai = D;
})();
