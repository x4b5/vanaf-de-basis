/* Nyabinghi: twee trommels houden de hartslag vast, de derde speel je zelf. Wat je tikt, komt elke ronde terug. */
(function () {
  'use strict';
  const S = window.Speler, K = window.Klank, { $, INKT, doek, lijn, vlak, rond, tekst, loop, stil } = window.Teken, T = 72, DUUR = 480 / T, KL = { p: '#ffc400', q: '#ff8a1f', B: '#e0312b', f: '#2f62e0' };
  let tik = []; const basis = { t: T, m: 2, d: { B: 'x.......', b: '....x...', f: '..x...x...x...x.' } };
  const bouw = () => K.lus({ ...basis, los: tik.map(x => [x.f * DUUR, K.trom(x.w), .9]) }), aan = S.hoor('trom-hoor', 'Jij speelt de derde trommel', () => { S.lus(bouw()); rol(); }), ververs = S.straks(() => { if (aan()) S.lus(bouw()); });
  function teken() {
    const { c, b, h } = doek($('p-trom')); if (!b) return; const f = aan() ? S.fase() : -1, x0 = b / 2, y0 = h / 2, R = Math.min(b, h) / 2 - 14, P = (a, r) => [x0 + Math.sin(a * 2 * Math.PI) * r, y0 - Math.cos(a * 2 * Math.PI) * r];
    rond(c, x0, y0, R, '#fff', 3); [.88, .64, .4].forEach(q => { c.strokeStyle = '#d3e0d8'; c.lineWidth = 2; c.beginPath(); c.arc(x0, y0, R * q, 0, 7); c.stroke(); });
    for (let i = 0; i < 8; i++) { const [x, y] = P(i / 8, R * .97), [u, v] = P(i / 8, R * .24); lijn(c, [[x, y], [u, v]], i % 4 ? '#e6eee9' : INKT, i % 4 ? 2 : 3); }
    const leg = (a, r, k, m) => { const vers = f >= 0 && ((f - a + 1) % 1) < .03; const [x, y] = P(a, r); rond(c, x, y, m * (vers ? 1.35 : 1), k, 2.5); };
    for (let i = 0; i < 4; i++) { leg(i / 4, R * .4, KL.B, 17); leg(i / 4 + 1 / 8, R * .4, KL.B, 9); } for (let i = 0; i < 8; i++) leg(i / 8 + 1 / 16, R * .64, KL.f, 11); tik.forEach(x => leg(x.f, R * .88, KL[x.w], 11));
    if (f >= 0) lijn(c, [[x0, y0], P(f, R)], INKT, 4); rond(c, x0, y0, 9, INKT);
  }
  const rol = loop(teken, () => aan());
  function speel(w) {
    if (!aan()) { S.tik(K.trom(w), .9); $('trom-tekst').textContent = 'Zo klinkt hij. Start eerst de andere twee trommels, dan komt je slag elke ronde terug.'; return; }
    S.tik(K.trom(w), .9); const lat = (S.ctx.outputLatency || S.ctx.baseLatency || 0), f = ((S.fase() - lat / DUUR) % 1 + 1) % 1; tik.push({ f, w }); if (tik.length > 40) tik.shift(); ververs();
    const st = f * 32, dicht = Math.round(st), ms = Math.round((st - dicht) * 15000 / T), op = dicht % 4 === 2 ? 'op ‘en’, samen met de funde' : dicht % 4 === 0 ? 'op de tel, samen met de bastrommel' : 'in een gat waar nog niemand zat'; $('trom-tekst').textContent = `Je slag viel ${op}. ${Math.abs(ms) < 25 ? 'Strak erop.' : `${Math.abs(ms)} milliseconden te ${ms > 0 ? 'laat' : 'vroeg'}.`} ${dicht % 2 ? 'Dit zijn de plekken die de repeater zoekt.' : 'Probeer ook eens de plek ernaast.'}`;
  }
  document.querySelectorAll('[data-trom]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); speel(b.dataset.trom); }));
  document.querySelectorAll('[data-trom]').forEach(b => b.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); speel(b.dataset.trom); } }));
  $('trom-wis').addEventListener('click', () => { tik = []; ververs(); teken(); $('trom-tekst').textContent = 'Leeg. Begin met één slag per ronde.'; });
  $('trom-voor').addEventListener('click', () => { tik = [3, 6.02, 7, 10, 11, 14.05, 19, 22, 23, 24.1, 27, 30].map((s, i) => ({ f: s / 32, w: i % 3 === 1 ? 'q' : 'p' })); ververs(); teken(); $('trom-tekst').textContent = 'Een voorbeeld. De hoge trommel ontwijkt de tel en antwoordt op de andere twee.'; });
  addEventListener('resize', teken); teken();
})();
