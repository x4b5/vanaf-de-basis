/* 12 november 2026: de VVD stemt tegen het belastingplan van haar eigen kabinet. Zoek 76 stemmen, en zie daarna de echte stemming. */
(function () {
  'use strict';
  const { $, zaal, biljet, op, altijd } = Teken, { BELASTINGPLAN: B, FRACTIES } = Data;
  const tk = op('tk', B.tk.toen), ek = op('ek'), vast = { vvd: 'tegen', d66: 'voor', cda: 'voor' }, aan = new Set(['d66', 'cda']); let echt = false;
  const regels = tk.map(f => ({ ...f, bij: `${f.n}` }));
  function alles() {
    const n = zaal($('stem-tk'), tk, echt ? new Set(B.tk.voor) : aan, 76); $('blok-ek').hidden = !echt; if (echt) zaal($('stem-ek'), ek, new Set(B.ek.voor), 38);
    biljet($('biljet2'), regels, echt ? new Set(B.tk.voor) : aan, id => { if (echt) return; aan.has(id) ? aan.delete(id) : aan.add(id); alles(); $('biljet2').querySelector(`[data-fractie="${id}"]`).focus(); }, echt ? Object.fromEntries(tk.map(f => [f.id, B.tk.voor.includes(f.id) ? `${f.n} voor` : `${f.n} tegen`])) : vast);
    $('echt').textContent = echt ? 'Probeer het zelf nog eens' : 'Laat zien hoe het ging';
    $('steun-tekst').textContent = echt ? 'Zo ging het: 76 voor, 74 tegen, precies genoeg. PRO, ChristenUnie, DENK, PvdD, 50PLUS en Volt hielpen D66 en CDA. In de Eerste Kamer stemde de VVD alsnog voor en de PvdD tegen: 45 tegen 30.' : n >= 76 ? `${n} stemmen. Het plan is gered${aan.size > 5 ? `, met ${aan.size} fracties die elk iets terug willen` : ''}. Kijk nu welke steun er in werkelijkheid kwam.` : `${n === 44 ? 'D66 en CDA hebben samen 44 stemmen' : `Je hebt nu ${n} stemmen`}. Nog ${76 - n} te vinden.`;
  }
  $('stem-tk').addEventListener('click', e => { const g = e.target.closest('[data-fractie]')?.dataset.fractie; if (!g || echt || vast[g]) return; aan.has(g) ? aan.delete(g) : aan.add(g); alles(); });
  $('echt').addEventListener('click', () => { echt = !echt; alles(); }); altijd(alles);
})();
