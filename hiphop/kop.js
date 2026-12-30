/* De kop: dezelfde twee maten drums, zes keer behandeld. De grote plaat laat zien wat er in de lus zit. */
(function () {
  'use strict';
  const S = window.Speler, K = window.Klank, { $, doek, ringen, plaat, loop, stil } = window.Teken;
  const br = { k: 'x.x...x...x..x..|x.x.......xx....', s: '....x..o.o..x..o|....x..o.o.ox.o.', h: 'x.x.x.x.x.x.x.x.' };
  const ACHT = { k: 'x.....x...x.....', s: '........x.......', h: 'x.x.x.x.x.x.3.x.' };
  const T = [
    ['1969', 'De bron', 'Een drummer speelt een paar maten alleen. Op de plaat duurt dit een paar seconden, en dan komt de band terug.', { t: 104, sw: .53, kit: 'echt', d: br }],
    ['1973', 'Herhalen', 'Een dj laat die maten met twee platen steeds opnieuw horen, en krast ertussen.', { t: 108, sw: .53, kit: 'echt', d: { ...br, z: '................|..........x.x.xx' } }],
    ['1983', 'Namaken', 'Een drumcomputer speelt hetzelfde idee, kaal en precies.', { t: 100, sw: .5, kit: 'dmx', d: { k: 'x..x..x...x.x...', s: '....x.......x...', h: 'x...x...x...x...', c: '....x.......x...' } }],
    ['1991', 'Knippen', 'Een sampler knipt de trommels los en zet er een contrabas uit een jazzplaat bij.', { t: 94, sw: .6, kit: 'echt', bits: 12, d: { k: 'x..x....x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, l: [['bas', '0:33/3 4:36/1 6:38/2 8:40/3 13:38/1 14:36/2 16:31/3 20:35/1 22:38/2 24:35/3 30:32/2', 1.5], ['ep', '4:60,64,67,71/3 20:59,62,66,69/3', .8]] }],
    ['2001', 'Versnellen', 'Een soulstem, veel te snel afgespeeld, wordt de melodie.', { t: 88, sw: .57, kit: 'echt', bits: 12, d: { k: 'x..x..x...x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, l: [['koor', '0:81/3 3:79/1 4:76/3 8:77/3 11:76/1 12:74/3 16:72/3 20:74/3 24:76/7', 1.6], ['piano', '0:57,60,64/3 8:53,57,60/3 16:55,60,64/3 24:55,59,62/3', 1.1], ['bas', '0:33/4 8:29/4 16:36/4 24:31/4', 1.3]] }],
    ['2020', 'Uitrekken', 'De bastrommel is zo lang geworden dat hij de baslijn speelt, en glijdt. De hihat ratelt.', { t: 142, sw: .5, kit: 'trap', d: { ...ACHT, s: '......x.......x.|......x.....x...' }, l: [['strijk', '0:57,60/7 8:56,59/7 16:55,58/7 24:56,59/7', 1.1], ['acht', '0:33/4 6:33>45/4 12:32/3 16:31/4 22:31>36/4 28:32>28/4', 1.1]] }]
  ];
  let nu = 0, R = ringen(T[0][3]); const el = $('p-kop'), aan = S.hoor('kop-hoor', () => `${T[nu][1]}, ${T[nu][0]}`, () => { S.lus(K.lus(T[nu][3])); rol(); });
  const teken = () => { const { c, b, h } = doek(el); if (!b) return; const r = Math.min(b, h) / 2 - 12; plaat(c, b / 2, h / 2 + 5, r, R, aan() && !stil ? S.fase() : 0); }, rol = loop(teken, aan);
  $('kop-stappen').innerHTML = T.map(([j, n], i) => `<button type="button" data-i="${i}"><b>${j}</b>${n}</button>`).join('');
  const kies = i => { nu = i; R = ringen(T[i][3]); [...$('kop-stappen').children].forEach((k, n) => k.setAttribute('aria-pressed', n === i)); $('kop-tekst').textContent = T[i][2]; if (aan()) { S.nieuw(); S.lus(K.lus(T[i][3])); S.meld(`${T[i][1]}, ${T[i][0]}`); } teken(); };
  $('kop-stappen').addEventListener('click', e => { const k = e.target.closest('[data-i]'); if (!k) return; kies(+k.dataset.i); if (!aan()) $('kop-hoor').click(); });
  kies(0); addEventListener('resize', teken);
})();
