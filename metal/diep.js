/* De proeven in de verdieping: akkoorden door vervorming (gemeten), en een patroon dat niet in de maat past. */
(function () {
  'use strict';
  const { KL, $, getal, doek, tekst, lijn, teken, schuif } = window.Ger, Sp = window.Speler;

  // Herbst 2018, tabel 4: waardering van 1 tot 10 door 171 studenten
  const HERBST = [['Kwint', 7.40, 6.76, 6.06], ['Groot', 7.52, 6.64, 5.61], ['Klein', 6.96, 5.05, 3.89], ['Dominant met wissel', 6.06, 4.40, 3.35]];
  teken(() => { const { c, b, h } = doek($('p-herbst')); if (!b) return; const w = b / 4, bodem = h - 32, Y = v => bodem - (v - 1) / 9 * (bodem - 46); [['schoon', KL.blauw], ['licht vervormd', KL.geel], ['zwaar vervormd', KL.rood]].forEach(([t, k], i) => { const x = i * Math.min(170, b / 3) + 6; c.fillStyle = k; c.fillRect(x, 6, 14, 14); tekst(c, b < 520 ? t.replace('vervormd', '').trim() : t, x + 20, 18); }); HERBST.forEach(([n, ...v], i) => { v.forEach((a, j) => { const bw = Math.min(46, w / 3.8), x = i * w + w / 2 + (j - 1.5) * bw; c.fillStyle = [KL.blauw, KL.geel, KL.rood][j]; c.fillRect(x + 1, Y(a), bw - 2, bodem - Y(a)); tekst(c, getal(a, 1), x + bw / 2, Y(a) - 5, { kant: 'center', maat: 14 }); }); tekst(c, b < 520 && i === 3 ? 'Dominant' : n, i * w + w / 2, bodem + 21, { kant: 'center', vet: 600 }); }); lijn(c, [[0, bodem], [b, bodem]], KL.inkt, 1.5); });

  // polymetrum: een patroon van n zestienden tegen vier maten van zestien
  const ggd = (a, b) => b ? ggd(b, a % b) : a, VORM = n => { let s = ''; for (let i = 0; i < n; i++) s += i % 3 === 0 || (n - i === 1 && n % 3 === 2) ? 'x' : '.'; return s; };
  function poly() {
    const n = cyc.v, kgv = 16 * n / ggd(16, n), { c, b, h } = doek($('p-poly')); if (!b) return; const w = b / 32, r = 22; c.fillStyle = '#fff'; c.fillRect(0, 0, b, h); const v = VORM(n), stap = Sp.nu && Sp.nu.sleutel === 'poly' ? Sp.stap() : -1, rh = (h - r) / 4;
    for (let i = 0; i < 128; i++) { const rij = i >> 5, x = (i % 32) * w, y = r + rij * rh, j = i % n, begin = j === 0; if (!(i % 16)) { c.fillStyle = '#e4edf9'; c.fillRect(x, y, w * 16, rh - 6); } c.fillStyle = begin ? KL.rood : v[j] === 'x' ? KL.paars : '#cbd6e8'; c.fillRect(x + 1, y + 6, w - 2, rh * 0.42); if (i % 16 === 8) { c.fillStyle = KL.inkt; c.fillRect(x + 1, y + 10 + rh * 0.42, w - 2, rh * 0.24); } if (i === stap) { c.strokeStyle = KL.inkt; c.lineWidth = 3; c.strokeRect(x + 1, y + 3, w - 2, rh - 12); } }
    tekst(c, 'rood: het patroon begint', 4, 15, { maat: 14, kleur: '#a52a18' }); tekst(c, 'zwart: snaredrum', b - 4, 15, { maat: 14, kant: 'right' });
    $('poly-tekst').textContent = kgv <= 128 ? `${n} stappen tegen 16: na ${getal(kgv / 16)} ${kgv === 16 ? 'maat' : 'maten'} vallen ze weer samen.` : `${n} stappen tegen 16: pas na ${getal(kgv / 16)} maten vallen ze weer samen. Zo lang duurt bijna geen riff. Hier wordt het patroon daarom na acht maten afgekapt en begint alles opnieuw. Meshuggah doet dat ook vaak.`;
  }
  const cyc = schuif('cyclus', v => `${v} zestienden`, () => { poly(); if (Sp.nu && Sp.nu.sleutel === 'poly') hoor(); });
  const hoor = () => { const n = cyc.v, v = VORM(n); let g = ''; for (let i = 0; i < 128; i++) g += (i % n === 0 ? '0' : v[i % n] === 'x' ? 'x0' : '.') + ' '; Sp.eigen({ ...Sp.bij.djent, g, t: null, keer: 1, d: { k: Array.from({ length: 128 }, (_, i) => v[i % n]).join(''), s: '........X.......', o: 'x...x...x...x...' } }, 'poly', 'Patroon tegen de maat', { sub: `${n} tegen 16` }); };
  Sp.knop($('poly-hoor'), () => 'poly', hoor); teken(poly); let was = 0; Sp.op(() => { if (!Sp.nu || Sp.nu.sleutel !== 'poly' || was) return; const f = () => { if (Sp.nu && Sp.nu.sleutel === 'poly') { poly(); was = requestAnimationFrame(f); } else { was = 0; poly(); } }; was = requestAnimationFrame(f); });
})();
