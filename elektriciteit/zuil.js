/* De zuil van Volta: 0,76 volt per paar zink en koper in pekel, zonder belasting. */
(function () {
  'use strict';
  const { K, nl, tekst, lijn, vak, pad, rond, zet, schuif, zeg, $ } = Teken;
  let nat = true;
  const s = schuif('zuil-n', v => v + (v === 1 ? ' paar' : ' paar'), () => { teken(); toon(); });
  const DOEN = [[1.8, 'een rood ledje', K.rood], [3, 'een wit ledje', '#fff'], [5, 'een telefoonlader', '#cfd8e6'], [12, 'een autolamp', K.oranje]];
  const teken = zet('p-zuil', b => {
    const n = s.v, U = nat ? n * .76 : 0, d = 15, h = 24 * d + 74, onder = h - 34, x = b < 480 ? 78 : b * .24, br = b < 480 ? 104 : 150; let t = vak(0, 0, b, h, '#fff');
    t += lijn(x - br / 2 - 8, onder + 3, x - br / 2 - 8, onder - 24 * d - 6, '#bda78f', 6) + lijn(x + br / 2 + 8, onder + 3, x + br / 2 + 8, onder - 24 * d - 6, '#bda78f', 6) + vak(x - br / 2 - 22, onder, br + 44, 12, '#d8b48c', 3, K.bruin, 2);
    for (let i = 0; i < n; i++) { const y = onder - (i + 1) * d; t += vak(x - br / 2, y + 10, br, 5, '#aeb9c9', 2, '#5e6b80', 1) + vak(x - br / 2 + 3, y + 5, br - 6, 5, nat ? '#7ec3e6' : '#efe4cf', 2, nat ? '#3b86ad' : '#b5a27e', 1) + vak(x - br / 2, y, br, 5, K.koper, 2, '#7c3f1a', 1); }
    const X = x + br / 2 + (b < 480 ? 34 : 70), top = onder - n * d; t += tekst(X - 14, Math.min(top + 6, onder - 22), '+', { maat: 24, vet: 1, kleur: K.rood }) + tekst(X - 14, onder - 2, '−', { maat: 24, vet: 1, kleur: K.blauw });
    t += tekst(X + 14, 36, nl(U, 1) + ' volt', { maat: 26, vet: 1 }) + tekst(X + 14, 62, 'genoeg spanning voor', { maat: 15 });
    DOEN.forEach(([v, naam, kl], i) => { const y = 100 + i * 52, aan = U >= v; if (aan) t += rond(X + 28, y, 22, K.oranje, 'none', 0, 'opacity=".28"'); t += rond(X + 28, y, 13, aan ? (kl === '#fff' ? '#fffbe0' : kl) : '#eef1f5', aan ? K.inkt : K.grijs, 2.2) + tekst(X + 58, y - 1, naam, { maat: 15, vet: aan, kleur: aan ? K.inkt : '#5b6779' }) + tekst(X + 58, y + 17, `vanaf ongeveer ${nl(v, v % 1 ? 1 : 0)} V`, { maat: 13.5, kleur: '#5b6779' }); });
    return { h, s: t };
  });
  function toon() { const n = s.v, U = n * .76; zeg('zuil-tekst', !nat ? 'Droog karton: nul volt. Zonder vocht tussen de metalen gebeurt er niets, hoe hoog de zuil ook is.' : n === 1 ? 'Eén paar geeft driekwart volt. Dat voel je niet en je ziet het niet. Volta’s vondst was het stapelen.' : `${n} paar geeft ${nl(U, 1)} volt. De spanning telt op, want elk paar tilt de lading een stukje hoger.`); }
  $('zuil-nat').addEventListener('click', e => { nat = !nat; e.currentTarget.setAttribute('aria-pressed', !nat); teken(); toon(); });
  toon();
})();
