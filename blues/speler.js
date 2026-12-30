/* Eén geluidsuitgang voor de hele pagina. Er klinkt één ding tegelijk; onderaan staat wat, met een stopknop.
   Speler.bord() maakt een uithangbord bij een stuk muziek: per speler een plank met de noten erop geverfd, en een knop om die speler stil te zetten. */
(function () {
  'use strict';
  const { $, KLEUR, NAAM, INKT, doek, vlak, tekst, stil } = window.Teken, K = window.Klank, ST = window.Stijlen, S = { ctx: null, bezig: null }; let uit, bron = null, volg = 0;
  S.start = async () => { if (!S.ctx) { S.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); const c = S.ctx.createDynamicsCompressor(); c.threshold.value = -9; c.ratio.value = 5; c.attack.value = .004; c.release.value = .15; uit = S.uit = S.ctx.createGain(); uit.gain.value = .85; uit.connect(c); c.connect(S.ctx.destination); S.meet = S.ctx.createAnalyser(); c.connect(S.meet); } if (S.ctx.state !== 'running') await S.ctx.resume(); return S.ctx; };
  const buffer = S.buffer = u => { const b = S.ctx.createBuffer(1, u.length, K.SR); b.copyToChannel(u, 0); return b; };

  /* rekenen gebeurt in een worker; lukt dat niet (bijvoorbeeld bij een los geopend bestand), dan hier */
  let werker = null, nr = 0; const wacht = new Map(), klaar = new Map();
  try { werker = new Worker('werker.js?v=1'); werker.onmessage = ({ data }) => { wacht.get(data.n)?.goed(data.r); wacht.delete(data.n); }; werker.onerror = () => { werker = null; wacht.forEach(w => w.goed(K.render(w.stuk || ST.stuk(w.id)))); wacht.clear(); }; } catch (e) { werker = null; }
  const reken = o => werker ? new Promise(goed => { nr++; wacht.set(nr, { goed, ...o }); werker.postMessage({ n: nr, ...o }); }) : Promise.resolve(K.render(o.stuk || ST.stuk(o.id)));
  S.stuk = o => { if (!o.id) return reken(o); if (!klaar.has(o.id)) { klaar.set(o.id, reken(o)); if (klaar.size > 6) klaar.delete(klaar.keys().next().value); } return klaar.get(o.id); };

  const los = b => { if (!b) return; const t = S.ctx.currentTime; b.v.gain.cancelScheduledValues(t); b.v.gain.setTargetAtTime(0, t, .012); b.s.forEach(s => s.stop(t + .1)); };
  S.draai = (R, { uit: weg = new Set(), rond = true, sterk = {}, einde } = {}) => { los(bron); const t = S.ctx.currentTime + .03, v = S.ctx.createGain(), s = [], g = {}; v.connect(uit); for (const r in R.sporen) { const b = S.ctx.createBufferSource(), a = S.ctx.createGain(); b.buffer = buffer(R.sporen[r]); b.loop = rond; a.gain.value = weg.has(r) ? 0 : sterk[r] ?? 1; b.connect(a); a.connect(v); b.start(t); s.push(b); g[r] = a; } bron = { v, s, g, t, duur: R.duur }; if (!rond && einde) { const ik = bron; s[0].onended = () => { if (bron === ik) einde(); }; } };
  S.demp = (r, sterk) => { if (bron?.g[r]) bron.g[r].gain.setTargetAtTime(sterk, S.ctx.currentTime, .03); };
  S.plek = () => bron ? Math.max(0, S.ctx.currentTime - (S.ctx.outputLatency || 0) - bron.t) % bron.duur : -1;
  S.tik = async (u, g = 1) => { await S.start(); const s = S.ctx.createBufferSource(), v = S.ctx.createGain(); s.buffer = buffer(u); v.gain.value = g; s.connect(v); v.connect(uit); s.start(); return { weg: (d = .04) => { v.gain.setTargetAtTime(0, S.ctx.currentTime, d); s.stop(S.ctx.currentTime + d * 7); } }; };

  S.stop = () => { const b = S.bezig; S.bezig = null; volg++; if (S.ctx) { los(bron); bron = null; } if (b) { b.knop.classList.remove('klinkt'); b.knop.textContent = b.tekst; b.einde?.(); } $('balk').hidden = true; };
  /* knop: eerste klik start, tweede klik stopt. begin(ik) mag wachten; ik() is waar zolang deze knop nog aan de beurt is */
  S.hoor = (knop, naam, begin, einde) => { if (typeof knop === 'string') knop = $(knop); const aan = () => S.bezig?.knop === knop; knop.addEventListener('click', async () => { if (aan()) return S.stop(); if (S.bezig) S.stop(); const b = S.bezig = { knop, tekst: knop.textContent, einde }, n = ++volg; knop.style.minWidth = knop.offsetWidth + 'px'; knop.classList.add('klinkt'); knop.textContent = 'Stop'; $('balk-tekst').textContent = typeof naam === 'function' ? naam() : naam; $('balk').hidden = false; try { await S.start(); await begin(() => S.bezig === b && n === volg); } catch (e) { console.error(e); if (S.bezig === b) S.stop(); } }); return aan; };
  S.meld = t => { $('balk-tekst').textContent = t; };

  /* noten: zoals in stijlen.js. Een glijdende toon wordt een gebogen streep. */
  function schilder(cv, st, weg, plek, namen) {
    const { c, b, h } = doek(cv); if (!b) return; const rij = K.SPELERS.filter(r => st.noten.some(n => n.r === r)), H = h / rij.length, X = t => t / st.duur * b;
    rij.forEach((r, i) => { const y = i * H, dood = weg.has(r); vlak(c, 0, y, b, H, i % 2 ? '#f1dfc1' : '#f8ead3', 0); vlak(c, 0, y + H - 2, b, 2, '#d9bf95', 0); const N = st.noten.filter(n => n.r === r), k = dood ? '#c9b79b' : KLEUR[r];
      if (r === 'slag') { const s = [...new Set(N.map(n => n.i))]; N.forEach(n => { const q = (s.indexOf(n.i) + .5) / s.length, aan = !dood && plek >= n.t && plek < n.t + .13; c.beginPath(); c.arc(X(n.t) + 3, y + 6 + q * (H - 14), (aan ? 6.5 : 3) + 2 * n.v, 0, 7); c.fillStyle = k; c.fill(); }); return; }
      const lo = Math.min(...N.map(n => n.m)) - 1.5, hi = Math.max(...N.map(n => n.m + Math.max(0, ...(n.buig || []).map(q => q[1])))) + 1.5, Y = m => y + H - 7 - (m - lo) / (hi - lo) * (H - 14); N.forEach(n => { const aan = !dood && plek >= n.t && plek < n.t + n.d; c.strokeStyle = k; c.lineWidth = (aan ? 11 : 4) + 3 * n.v; c.lineCap = 'round'; c.beginPath(); const f = K.verloop({ ...n, vib: null }), x0 = X(n.t) + 4, x1 = Math.max(x0 + .5, X(n.t + n.d) - 4); if (!n.buig) { c.moveTo(x0, Y(n.m)); c.lineTo(x1, Y(n.m)); } else for (let x = 0; x <= 12; x++) { const q = x / 12; c[x ? 'lineTo' : 'moveTo'](x0 + q * (x1 - x0), Math.min(y + H - 5, Math.max(y + 5, Y(f(q * n.d))))); } c.stroke(); }); });
    if (plek >= 0) vlak(c, X(plek) - 1.5, 0, 3, h, INKT, 0);
  }
  /* el krijgt knoppen en een doek. geef() levert { id } of { stuk }; namen geeft spelers een andere naam, zoals ‘Duim’ */
  S.bord = (el, { geef, knop, naam, namen = {}, na }) => {
    el.classList.add('bord'); const weg = new Set(); let st, raf = 0; el.innerHTML = '<div class="spelers" role="group" aria-label="Spelers aan en uit"></div><canvas role="img" aria-label="Elke speler heeft een plank. De noten staan erop geverfd, van links naar rechts in de tijd."></canvas>'; const kn = el.firstChild, cv = el.lastChild;
    const verf = () => schilder(cv, st, weg, aan() ? S.plek() : -1), rol = () => { verf(); if (aan() && !stil) raf = requestAnimationFrame(rol); };
    const aan = S.hoor(knop, naam, async ik => { const R = await S.stuk(geef()); if (!ik()) return; S.draai(R, { uit: weg }); cancelAnimationFrame(raf); rol(); }, () => { cancelAnimationFrame(raf); verf(); });
    function bij() { const g = geef(); st = g.stuk || ST.stuk(g.id); weg.clear(); const rij = K.SPELERS.filter(r => st.noten.some(n => n.r === r)); cv.style.height = Math.max(70, rij.length * 46) + 'px'; kn.innerHTML = rij.map(r => `<button type="button" data-r="${r}" aria-pressed="true" style="--k:${KLEUR[r]}"><i></i>${(typeof namen === 'function' ? namen() : namen)[r] || NAAM[r]}</button>`).join(''); if (aan()) S.stop(); verf(); na?.(); }
    kn.addEventListener('click', e => { const k = e.target.closest('[data-r]'); if (!k) return; const r = k.dataset.r, dicht = !weg.has(r); dicht ? weg.add(r) : weg.delete(r); k.setAttribute('aria-pressed', !dicht); if (aan()) S.demp(r, dicht ? 0 : 1); else verf(); });
    addEventListener('resize', verf); bij(); return { bij, aan };
  };
  $('balk-stop').addEventListener('click', () => S.stop()); document.addEventListener('visibilitychange', () => { if (document.hidden && S.bezig) S.stop(); }); document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.bezig) S.stop(); });
  window.Speler = S;
})();
