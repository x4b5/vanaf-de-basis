/* Proef in de verdieping: bits en meetpunten. De grijze lijn is het echte geluid, de roze trap wat de machine bewaart. */
(function () {
  'use strict';
  const S = window.Speler, K = window.Klank, SR = K.SR, { $, INKT, KLEUR, doek, lijn, vlak, tekst, getal, loop } = window.Teken, el = $('p-korrel'), bi = $('k-bits'), fs = $('k-fs');
  let u = null; const bron = () => u || (u = K.lus({ t: 92, m: 1, sw: .56, kit: 'echt', d: { k: 'x..x..x...x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, l: [['ep', '0:57,60,64/7 8:53,57,60/7', .8]] }));
  const freq = () => Math.round(5000 * (44100 / 5000) ** (fs.value / 100) / 10) * 10, speel = () => S.lus(K.grof(bron(), +bi.value, freq())), aan = S.hoor('k-hoor', 'Bits en meetpunten', speel), straks = S.straks(() => { if (aan()) speel(); });
  function teken() {
    const { c, b, h } = doek(el); if (!b) return; const D = 1.2, f = t => .62 * Math.sin(2 * Math.PI * 1.7 * t + .4) + .24 * Math.sin(2 * Math.PI * 6.1 * t) + .1 * Math.sin(2 * Math.PI * 13 * t + 1), y = v => h / 2 - v * (h / 2 - 12), n = Math.max(5, Math.round(freq() / 1000 * D * 2)), q = 2 ** (bi.value - 1); c.fillStyle = '#fff'; c.fillRect(0, 0, b, h);
    if (bi.value <= 5) for (let i = -q; i <= q; i++) lijn(c, [[0, y(i / q)], [b, y(i / q)]], '#e6e8f5', 1.5); lijn(c, Array.from({ length: Math.floor(b / 2) }, (_, i) => [i * 2, y(f(i * 2 / b))]), '#a9acc4', 5); const p = []; for (let i = 0; i < n; i++) { const v = Math.round(f(i / n) * q) / q; p.push([i / n * b, y(v)], [(i + 1) / n * b, y(v)]); } lijn(c, p, KLEUR.sample, 3.5);
  }
  const toon = () => { const B = +bi.value, F = freq(); $('o-k-bits').textContent = `${B} bits, ${getal(2 ** B)} niveaus`; $('o-k-fs').textContent = `${getal(F)} per seconde`; $('k-tekst').textContent = `Hoogste toon die past: ${getal(F / 2)} Hz. Ruis ligt ${getal(6.02 * B + 1.76)} decibel onder het hardste geluid. ${B === 12 && Math.abs(F - 26040) < 1500 ? 'Dit is ongeveer de SP-1200.' : B >= 16 && F > 42000 ? 'Dit is de kwaliteit van een cd.' : B < 7 ? 'De ruis kruipt mee met elke klap.' : F < 12000 ? 'De hihat is dof geworden.' : ''}`; teken(); };
  $('k-sp').addEventListener('click', () => { bi.value = 12; fs.value = 100 * Math.log(26040 / 5000) / Math.log(44100 / 5000); toon(); straks(); }); [bi, fs].forEach(x => x.addEventListener('input', () => { toon(); straks(); })); addEventListener('resize', teken); toon();
})();
