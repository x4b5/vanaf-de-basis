/* Vervorming: dezelfde formule als in motor.js, maar dan op één akkoord, met de golf en de boventonen erbij. */
(function () {
  'use strict';
  const { KL, $, getal, doek, tekst, lijn, keuze, teken, schuif } = window.Ger, Sp = window.Speler, M = window.Motor, SR = 44100, F = 110;
  const TOON = { noot: ['Eén noot', [1]], kwint: ['Kwint (powerchord)', [1, 1.5]], terts: ['Grote terts', [1, 1.25]], klein: ['Kleine secunde', [1, 16 / 15]] };
  let soort = 'noot'; const vorm = (v, g) => Math.tanh(g * v) / Math.tanh(Math.max(g, 0.5));
  const bron = t => { const r = TOON[soort][1]; let s = 0; for (const k of r) s += Math.sin(2 * Math.PI * F * k * t) + 0.35 * Math.sin(4 * Math.PI * F * k * t + 0.6); return s / (1.25 * r.length); };
  function beeld() {
    const g = gain.v, { c, b, h } = doek($('p-hard')), smal = b < 640, hb = smal ? h * 0.44 : h, bb = smal ? b : b * 0.5 - 14, mid = hb / 2 + 10, A = hb * 0.36;
    c.fillStyle = '#fff'; c.fillRect(0, 0, bb, hb); c.fillStyle = '#ffe3de'; c.fillRect(0, 26, bb, mid - A * 0.98 - 26); c.fillRect(0, mid + A * 0.98, bb, hb - mid - A * 0.98); lijn(c, [[0, mid], [bb, mid]], '#c9d3e4', 1.5);
    const p = [], q = []; for (let x = 0; x <= bb; x++) { const v = bron(x / bb * 0.036); p.push([x, mid - v * A * Math.min(1.5, 0.75 + g * 0.06)]); q.push([x, mid - vorm(v, g) * A]); }
    c.save(); c.beginPath(); c.rect(0, 0, bb, hb); c.clip(); c.setLineDash([5, 6]); lijn(c, p, '#8a97ae', 2); c.setLineDash([]); lijn(c, q, KL.rood, 3.5); c.restore();
    tekst(c, 'De golf', 10, 19, { vet: 600 }); tekst(c, 'verder kan de versterker niet', bb - 10, 19, { kant: 'right', kleur: '#a52a18', maat: 14 });
    // spectrum met een venster over een halve seconde
    const N = 4096, x = new Float32Array(N); for (let i = 0; i < N; i++) x[i] = vorm(bron(i / 11025), g) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)); const sterk = f => { let s = 0, k = 0; const w = 2 * Math.PI * f / 11025; for (let i = 0; i < N; i++) { s += x[i] * Math.sin(w * i); k += x[i] * Math.cos(w * i); } return 4 * Math.hypot(s, k) / N; };
    const x0 = smal ? 0 : b / 2 + 14, y0 = smal ? hb + 14 : 0, hh = h - y0, bodem = y0 + hh - 28, max = 1900, X = f => x0 + 12 + f / max * (bb - 24); c.fillStyle = '#fff'; c.fillRect(x0, y0, bb, hh);
    const r = TOON[soort][1], n = r.length === 1 ? [[1, 0]] : null, lijst = new Map();
    for (let i = -14; i <= 17; i++) for (let j = -14; j <= 17; j++) { if (r.length === 1 && j) continue; const f = Math.abs(i * F * r[0] + (r[1] ? j * F * r[1] : 0)); if (f < 5 || f > max) continue; const k = Math.round(f * 2) / 2; if (!lijst.has(k)) lijst.set(k, (i > 0 && !j) || (!i && j > 0)); else if ((i > 0 && !j) || (!i && j > 0)) lijst.set(k, true); }
    let nieuw = 0, onder = 0; for (const [f, eigen] of lijst) { const a = sterk(f); if (a < 0.006) continue; const hg = Math.max(2, (20 * Math.log10(a) + 46) / 46 * (hh - 66)); c.fillStyle = eigen ? KL.blauw : KL.geel; c.fillRect(X(f) - 3, bodem - hg, 6, hg); if (!eigen) { nieuw++; if (f < F - 1) onder++; } }
    lijn(c, [[x0, bodem], [x0 + bb, bodem]], KL.inkt, 1.5); tekst(c, 'De tonen erin', x0 + 10, y0 + 19, { vet: 600 }); tekst(c, 'hoog', x0 + bb - 10, bodem + 19, { maat: 14, kant: 'right' }); tekst(c, '110 Hz', X(110), bodem + 19, { maat: 14, kant: 'center', kleur: KL.grijs });
    const zacht = g < 1.6;
    $('hard-tekst').textContent = zacht ? 'De golf past nog bijna helemaal in de versterker. De tonen die erbij komen, zijn nog zwak.' : soort === 'noot' ? `De toppen zijn afgeplat. Elke hoek in de golf betekent extra hoge tonen: de noot wordt feller, maar blijft zuiver.` : soort === 'kwint' ? `Vervorming maakt tussen twee noten nieuwe tonen, hier in geel. Bij een kwint vallen ze netjes op hun plek, en er komt er een bij die lager ligt dan wat je speelt. Daarom klinkt een powerchord groter dan twee noten.` : soort === 'terts' ? 'Bij een terts ontstaan veel meer tussentonen, ook heel lage. Dat hoor je als gerommel. Met veel vervorming laten gitaristen de terts daarom vaak weg.' : 'Twee noten die bijna gelijk zijn. De tussentonen liggen zo dicht op elkaar dat het een schurend geraas wordt. Deathmetal gebruikt dat met opzet.';
  }
  const gain = schuif('gain', v => v < 1.6 ? 'schoon' : v < 5 ? 'kraakt' : v < 12 ? 'vervormd' : 'alles open', beeld);
  keuze($('hard-soort'), Object.entries(TOON).map(([k, [n]]) => [k, n]), k => { soort = k; beeld(); if (Sp.nu && Sp.nu.sleutel === 'hard') hoor(); }, soort);
  function hoor() { const x = new Float32Array(SR * 3.2), r = M.rng(4); TOON[soort][1].forEach((k, i) => M.snaar(x, i * 200, x.length - 400, F * k, 1, 0, r)); M.versterker(x, { gain: gain.v * 0.8, hoog: 5200, strak: 60, mid: 2 }); M.niveau(x, 0.16); Sp.los(x, 'hard', 'Eén akkoord door de versterker'); }
  Sp.knop($('hard-hoor'), () => 'hard', hoor); $('gain').addEventListener('change', () => { if (Sp.nu && Sp.nu.sleutel === 'hard') hoor(); }); teken(beeld);
})();
