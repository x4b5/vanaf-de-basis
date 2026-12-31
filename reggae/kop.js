/* Vier stappen van een gewone popmaat naar reggae, op een stapel luidsprekers. */
(function () {
  'use strict';
  const S = window.Speler, K = window.Klank, { $, VOLG, doek, lagen, stapel, riddimbaan, loop, stil } = window.Teken;
  const basis = { t: 74, a: 'Am G', b: 'loop' }, pop = { d: { k: 'x.......x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' } }, maak = (o, f) => { const r = K.riddim(o); return f ? f(r) : r; }, opTel = r => { r.l = r.l.filter(x => x[0] !== 'orgel').map(([n, ns, g]) => n === 'skank' || n === 'piano' ? [n, ns.map(([t, a, d]) => [t - 2, a, d]), g] : [n, ns, g]); return r; };
  const STAP = [
    ['1. Een popmaat', maak({ s: 'onedrop', ...basis, d: { ...pop.d, r: '' } }, opTel), 'De bastrom slaat op 1, de gitaar slaat op elke tel. Omdat alles op de tel valt, weet je altijd waar je in de maat bent.'],
    ['2. Schuif de gitaar', maak({ s: 'onedrop', ...basis, d: { ...pop.d, r: '' } }, r => { r.l = r.l.filter(x => x[0] !== 'orgel'); return r; }), 'De gitaar valt nu op ‘en’, precies tussen de tellen. Daardoor gaat de muziek veren.'],
    ['3. Haal de 1 weg', maak({ s: 'onedrop', ...basis }, r => { r.l = r.l.filter(x => x[0] !== 'orgel'); return r; }), 'De bastrom verhuist naar 2 en 4. Van de trommels klinkt op 1 nu alleen nog de zachte hihat, het dubbele bekken. De bas speelt daar nog wel. Een ritme waarbij de bastrom de eerste tel zo overslaat, heet een one drop.'],
    ['4. Laat de bas praten', maak({ s: 'onedrop', ...basis, b: 'drup' }), 'Ook de bas slaat 1 over. Hij speelt een zinnetje en houdt dan zijn mond. Het orgel borrelt eronder. Dit is reggae.']
  ];
  let nu = 0; const teken = () => { const f = aan() ? S.fase() : -1, R = lagen(STAP[nu][1]); let { c, b, h } = doek($('p-kop')); stapel(c, 0, 0, b, h, R, stil ? -1 : f, 480 / 74, VOLG.filter(k => !R[k].length)); ({ c, b, h } = doek($('p-kopbaan'))); riddimbaan(c, 0, 0, b, h, R, f, {}); };
  const lus = () => K.lus(STAP[nu][1]);
  const aan = S.hoor('kop-hoor', () => STAP[nu][0].slice(3), () => { S.lus(lus()); rol(); }), rol = loop(teken, () => aan());
  $('kop-stappen').innerHTML = STAP.map((s, i) => `<button type="button" data-i="${i}">${s[0]}</button>`).join('');
  const kies = i => { nu = i; [...$('kop-stappen').children].forEach((b, n) => b.setAttribute('aria-pressed', n === i)); $('kop-tekst').textContent = STAP[i][2]; if (aan()) { S.lus(lus()); S.meld(STAP[i][0].slice(3)); } teken(); };
  $('kop-stappen').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) kies(+b.dataset.i); });
  addEventListener('resize', teken); kies(0);
})();
