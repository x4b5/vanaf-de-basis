/* Waarom lage akkoorden modderen: hetzelfde akkoord op verschillende hoogtes, met de ruwheid volgens Plomp en Levelt. */
(function () {
  'use strict';
  const { INKT, KLEUR, $, getal, naam, doek, tekst, keuze, teken } = window.Teken, S = window.Speler, R = window.Rekenklank, C = $('p-ruw');
  const AK = { kwint: [0, 7], drie: [0, 4, 7], vier: [0, 4, 7, 10] }, KL = [KLEUR.bas, KLEUR.sax, KLEUR.drums, KLEUR.stem]; let ak = 'drie', m = 38, houd = null;
  // de maat: hoe ruw een drieklank is op de a van 440 hertz, midden op de piano
  const som = (a, g) => R.ruw(a.flatMap(i => R.boven(g + i))), MAAT = som(AK.drie, 69), sterk = R.rij(7, k => 0.8 ** (k - 1));
  const tonen = () => AK[ak].map(i => [R.hz(m + i), sterk, 0.13 * Math.min(1.8, (220 / R.hz(m)) ** 0.4)]);
  function bij() {
    const { c, b, h } = doek(C), B = h - 28, F0 = 50, F1 = 3400, X = f => 10 + Math.log(f / F0) / Math.log(F1 / F0) * (b - 20), P = AK[ak].flatMap((i, n) => R.boven(m + i).map(([f, a]) => ({ f, a, n }))).sort((p, q) => p.f - q.f);
    for (const f of [100, 200, 500, 1000, 2000]) tekst(c, f >= 1000 ? f / 1000 + ' kHz' : f + (b < 500 ? '' : ' Hz'), X(f), h - 7, '#4a5170', 'center');
    // rood tussen twee tonen die elkaar in de weg zitten
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const r = R.ruw([[P[i].f, P[i].a], [P[j].f, P[j].a]]); if (r > 0.012) { c.globalAlpha = Math.min(0.6, r * 4); c.fillStyle = '#ff5a3c'; c.fillRect(X(P[i].f), B - Math.min(P[i].a, P[j].a) * (B - 14), X(P[j].f) - X(P[i].f), Math.min(P[i].a, P[j].a) * (B - 14)); } } c.globalAlpha = 1;
    P.forEach(p => { c.fillStyle = KL[p.n]; c.fillRect(X(p.f) - 2.5, B - p.a * (B - 14), 5, p.a * (B - 14)); }); c.fillStyle = INKT; c.fillRect(0, B, b, 2);
    const w = som(AK[ak], m) / MAAT; $('o-hoog').textContent = `${naam(m)}, ${getal(R.hz(m))} hertz`; $('meter').style.width = Math.min(100, w / 12 * 100) + '%'; $('meter-getal').textContent = getal(w, 1) + '×';
    $('ruw-tekst').textContent = w < 1.3 ? 'Helder. De tonen liggen ver genoeg uit elkaar om ze los te horen.' : w < 2.6 ? 'Stevig, met wat gegrom. Je hoort de tonen nog los.' : w < 4 ? 'Dik en troebel. De tonen beginnen in elkaar over te lopen.' : 'Modder. De tonen zitten elkaar zo in de weg dat je geen akkoord meer hoort, maar gerommel.'; if (houd) houd.zet(tonen());
  }
  $('hoog').addEventListener('input', () => { m = +$('hoog').value; bij(); }); keuze($('akkoord'), { kwint: 'Twee tonen: een kwint', drie: 'Drie tonen: een akkoord', vier: 'Vier tonen' }, k => { ak = k; bij(); }, ak);
  S.schakel($('hoor-ruw'), () => { houd = S.houd(tonen()); return () => { houd(); houd = null; }; }); teken(bij);
})();
