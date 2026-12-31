/* Hoe klinkt een sound system op afstand? Per octaaf: sterkte bij de kast, min afstand, min lucht, min een houten wand. */
(function () {
  'use strict';
  const S = window.Speler, K = window.Klank, { $, INKT, getal, doek, lijn, vlak, tekst, luidspreker, loop, lagen, duw, stil } = window.Teken;
  const F = [63, 125, 250, 500, 1000, 2000, 4000, 8000], LUCHT = [.1, .3, 1, 3.1, 7.4, 12.7, 23.1, 59.3], A = [-26.2, -16.1, -8.6, -3.2, 0, 1.2, 1, -1.1], DREMPEL = [48, 34, 25, 25, 25, 25, 24, 26], TOP = [0, 0, 106, 110, 110, 108, 105, 100], BASS = [112, 112, 100, 0, 0, 0, 0, 0];
  const wand = f => Math.max(0, 20 * Math.log10(f * 20) - 47), db = (...x) => 10 * Math.log10(x.reduce((s, v) => s + 10 ** (v / 10), 0));
  let kast = 4, r = 8, binnen = false; const R0 = K.riddim({ s: 'steppers', t: 70, a: 'Am G', b: 'zwaar', w: ['melodica', 1, .9] }), L = lagen(R0); let deel = null, zet = null;
  const maat = () => F.map((f, i) => { const bron = db(BASS[i] ? BASS[i] + 20 * Math.log10(kast) : 0, TOP[i]); return Math.max(0, bron - 20 * Math.log10(r) - LUCHT[i] * r / 1000 - (binnen ? wand(f) : 0)); });
  const kies = () => { const m = maat(), dba = db(...m.map((v, i) => v + A[i])), laag = db(m[0], m[1]), mid = db(m[2], m[3], m[4]), hoog = db(m[5], m[6], m[7]); return { m, dba, laag, mid, hoog }; };
  const maakDeel = () => { if (deel) return; const u = K.lus({ ...R0 }), l = K.zeef(K.zeef(u, 160), 160), h = K.zeef(K.zeef(u, 1400, .7, 'hoog'), 1400, .7, 'hoog'), rest = K.zeef(K.zeef(u, 160, .7, 'hoog'), 1400); deel = { laag: l, mid: rest, hoog: h }; };
  /* het volume op je oren blijft veilig: alleen de verhouding is echt, het verval met de afstand is gehalveerd */
  const sterkte = () => { const k = kies(), g = v => 10 ** ((v - 112) / 20 * .55), t = Math.min(1.1, g(k.dba + 8)), top = Math.max(k.laag - 12, k.mid, k.hoog), q = (v, e) => Math.min(1.2, t * 10 ** ((v - e - top) / 20)); return { laag: q(k.laag, 12) * 1.1, mid: q(k.mid, 0), hoog: q(k.hoog, -4) }; };
  const aan = S.hoor('sys-hoor', 'Sound system op afstand', () => { maakDeel(); zet = S.lagen(deel, sterkte()); rol(); });
  function teken() {
    const { c, b, h } = doek($('p-sys')); if (!b) return; const f = aan() && !stil ? S.fase() : -1, grond = h * .5, smal = b < 560; vlak(c, 0, 0, b, grond, '#bfe6f2', 0); vlak(c, 0, grond - 22, b, 22, '#e8c78e', 0);
    const rij = Math.min(4, kast), lagenN = Math.ceil(kast / 4), m = Math.min((grond - 74) / Math.max(2, lagenN + 1), smal ? 30 : 58), stB = duw(L.bas, f, 480 / 70), stT = duw(L.slag, f, 480 / 70), x0 = 10;
    for (let i = 0; i < kast; i++) { const x = x0 + (i % 4) * m, y = grond - 22 - (Math.floor(i / 4) + 1) * m; vlak(c, x + 1, y + 1, m - 2, m - 2, '#17382a', 3); luidspreker(c, x + m / 2, y + m / 2, m * .38, '#e0312b', stB); } const bov = grond - 22 - lagenN * m; for (let i = 0; i < Math.min(2, rij); i++) { vlak(c, x0 + i * m + 1, bov - m * .5, m - 2, m * .5 - 1, '#17382a', 3); vlak(c, x0 + i * m + 6, bov - m * .5 + 5, m - 12, m * .5 - 11, '#ffc400', 2); if (stT > .3) vlak(c, x0 + i * m + m * .35, bov - m * .3, m * .3, m * .12, '#fff', 2); }
    const einde = x0 + 4 * m + 16, X = einde + Math.log(r / 2) / Math.log(200) * (b - einde - (smal ? 46 : 70)); lijn(c, [[einde, grond - 21], [b - 16, grond - 21]], INKT, 2); [2, 10, 50, 400].forEach(q => tekst(c, `${q} m`, einde + Math.log(q / 2) / Math.log(200) * (b - einde - (smal ? 46 : 70)), grond - 5, INKT, 'center', false, 14));
    if (binnen) { vlak(c, X - 24, grond - 90, 60, 68, '#f7ecc9', 3, 3); c.fillStyle = '#c25a3a'; c.beginPath(); c.moveTo(X - 32, grond - 88); c.lineTo(X + 6, grond - 118); c.lineTo(X + 44, grond - 88); c.fill(); } c.fillStyle = INKT; c.beginPath(); c.arc(X + 6, grond - 66, 8, 0, 7); c.fill(); vlak(c, X - 2, grond - 56, 16, 34, INKT, 7);
    const k = kies(), g0 = grond + 34, gh = h - g0 - 28, w = (b - 20) / 8, Y = v => g0 + gh - Math.max(0, Math.min(130, v)) / 130 * gh; tekst(c, 'Geluid bij de luisteraar, in decibel', 10, grond + 22, INKT, 'left', true, 15);
    k.m.forEach((v, i) => { const x = 10 + i * w, hoor = v > DREMPEL[i]; vlak(c, x + 3, g0, w - 6, gh, '#eef4f0', 4); vlak(c, x + 3, Y(v), w - 6, g0 + gh - Y(v), !hoor ? '#cfd6d1' : i < 2 ? '#e0312b' : i < 5 ? '#ff8a1f' : '#4bb8f0', 4); tekst(c, getal(v), x + w / 2, Math.min(Y(v) - 5, g0 + gh - 6) < g0 + 14 ? Y(v) + 18 : Y(v) - 5, INKT, 'center', true, 15); tekst(c, F[i] < 1000 ? String(F[i]) : F[i] / 1000 + 'k', x + w / 2, h - 8, '#4c6357', 'center', false, 14); });
  }
  const rol = loop(teken, () => aan());
  function bij() {
    const k = kies(), uur = 8 * 2 ** ((85 - k.dba) / 3), tijd = uur > 24 ? 'zo lang je wilt' : uur >= 1 ? `${getal(uur, uur < 3 ? 1 : 0)} uur` : uur * 60 >= 1 ? `${getal(uur * 60)} minuten` : `${getal(Math.max(1, uur * 3600))} seconden`;
    $('o-sys-kast').textContent = kast; $('o-sys-ver').textContent = `${getal(r)} meter`; const V = k.laag - k.hoog; $('sys-tekst').textContent = k.dba < 25 ? 'Je hoort bijna niets meer.' : `Bij de luisteraar is het geluid ${getal(k.dba)} decibel hard, gewogen naar hoe gevoelig je oren zijn. Zonder gehoorbescherming kun je hier ${tijd} blijven. ${!k.m.slice(4).some((v, i) => v > DREMPEL[i + 4]) ? 'Van de muziek is alleen de bas over.' : V > 18 ? 'De bas wint het van de rest, maar je hoort nog wat er gezongen wordt.' : 'Bas en hoog zijn hier allebei goed te horen.'}`;
    if (zet && aan()) { const s = sterkte(); for (const q in s) zet(q, s[q]); } teken();
  }
  $('sys-kast').addEventListener('input', e => { kast = [1, 2, 4, 8, 16][+e.target.value]; bij(); }); $('sys-ver').addEventListener('input', e => { r = 2 * 200 ** (e.target.value / 100); r = r < 10 ? Math.round(r) : Math.round(r / 5) * 5; bij(); }); $('sys-binnen').addEventListener('change', e => { binnen = e.target.checked; bij(); });
  addEventListener('resize', teken); bij(); window.Systeem = { maat, zet: (a, b, c) => { kast = a; r = b; binnen = c; return kies(); } };
})();
