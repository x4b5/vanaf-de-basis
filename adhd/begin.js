/* Twee mobiles in dezelfde wind. Een beeld, geen meting: het verschil zit in hoe ver een zuchtje de platen wegdraait en hoe lang ze nadraaien. */
(function () {
  'use strict';
  const { K, $, rustig, f1, tekst, tafereel, arm, recht, doek, keuze } = T, svg = $('mobile'), uit = $('mobile-tekst');
  /* acht draaiingen per mobile: 0 is de gele plaat, 1 t/m 3 de armen, de rest de andere platen */
  const N = 8, maak = () => ({ hoek: Array(N).fill(0), snel: Array(N).fill(0) }), M = [maak(), maak()];
  const DUW = [1.0, 0.55, -0.75, 0.9, -1.3, 1.15, -1.0, 1.4]; let taak = 'saai', loop = 0, vorig = 0;
  const aard = i => i === 0 || taak === 'boeiend' ? { duw: i && taak === 'boeiend' ? 2.6 : 1.5, rem: i && taak === 'boeiend' ? 1.2 : 1.7 } : { duw: 5.6, rem: 0.42 };
  function stap(dt) { let e = 0; M.forEach((m, i) => { const { rem } = aard(i); for (let j = 0; j < N; j++) { m.snel[j] += (-5.2 * m.hoek[j] - rem * m.snel[j]) * dt; m.hoek[j] += m.snel[j] * dt; e += Math.abs(m.hoek[j]) + Math.abs(m.snel[j]); } }); return e; }
  function hang(t, x, b, m) {
    const c = j => Math.cos(Math.max(-1.5, Math.min(1.5, m.hoek[j]))), s = b / 320, h = (j, n = 9) => m.hoek[j] * n, p = [x + 6 * s, 74 * s];
    t.draad(recht(p[0], 0, p[0], p[1]), 2);
    const kantel = m.hoek[1] * 10 * s, L = [p[0] - 88 * s * c(1), p[1] + 22 * s - kantel], R = [p[0] + 92 * s * c(1), p[1] + 14 * s + kantel];
    t.draad(arm(...L, ...R, 0.22), 3.4).draad(recht(L[0], L[1], L[0], L[1] + 34 * s), 1.8);
    t.plaat({ x: L[0], y: L[1] + 34 * s + 62 * s, r: 62 * s, kleur: K.geel, vorm: 'blad', breed: c(0), draai: h(0, 5) });
    const p2 = [R[0], R[1] + 40 * s]; t.draad(recht(...R, ...p2), 1.8);
    const L2 = [p2[0] - 58 * s * c(2), p2[1] + 14 * s - h(2)], R2 = [p2[0] + 42 * s * c(2), p2[1] + 8 * s + h(2)]; t.draad(arm(...L2, ...R2, 0.2), 3);
    t.draad(recht(...R2, R2[0], R2[1] + 16 * s), 1.6).plaat({ x: R2[0], y: R2[1] + 16 * s + 23 * s, r: 23 * s, kleur: K.paars, vorm: 'nier', breed: c(4), draai: h(4, 12) });
    const p3 = [L2[0], L2[1] + 36 * s]; t.draad(recht(...L2, ...p3), 1.6);
    const L3 = [p3[0] - 34 * s * c(3), p3[1] + 10 * s - h(3)], R3 = [p3[0] + 52 * s * c(3), p3[1] + 16 * s + h(3)]; t.draad(arm(...L3, ...R3, 0.2), 2.6);
    t.draad(recht(...R3, R3[0], R3[1] + 12 * s), 1.5).plaat({ x: R3[0], y: R3[1] + 34 * s, r: 22 * s, kleur: K.turkoois, vorm: 'vin', breed: c(5), draai: h(5, 12) });
    t.draad(recht(...L3, L3[0], L3[1] + 40 * s), 1.5).plaat({ x: L3[0], y: L3[1] + 56 * s, r: 16 * s, kleur: K.inkt, vorm: 'schijf', breed: c(6) });
    t.plaat({ x: L3[0], y: L3[1] + 92 * s, r: 13 * s, kleur: K.groen, vorm: 'druppel', breed: c(7), draai: h(7, 14) }).draad(recht(L3[0], L3[1] + 71 * s, L3[0], L3[1] + 80 * s), 1.4);
  }
  function teken() {
    const bw = svg.clientWidth, deel = bw / 2, b = Math.min(400, deel), H = Math.round(312 * b / 320 + 34), B = doek(svg, H), t = tafereel({ dx: 12, dy: 17 });
    [0, 1].forEach(i => hang(t, B * (0.25 + i * 0.5), b, M[i]));
    svg.innerHTML = `<rect width="${B}" height="${H}" fill="${K.muur}"/>` + t.uit() + tekst(B * 0.25, H - 12, 'Zonder ADHD', { maat: B < 480 ? 15 : 17, vet: 600 }) + tekst(B * 0.75, H - 12, 'Met ADHD', { maat: B < 480 ? 15 : 17, vet: 600 });
  }
  function draai(nu) { const dt = Math.min(0.04, (nu - vorig) / 1000 || 0.016); vorig = nu; const e = stap(dt / 2) + stap(dt / 2); teken(); loop = e > 0.12 ? requestAnimationFrame(draai) : 0; if (!loop) { M.forEach(m => { m.hoek.fill(0); m.snel.fill(0); }); teken(); } }
  function blaas() {
    if (rustig) M.forEach(m => { m.hoek.fill(0); m.snel.fill(0); });
    M.forEach((m, i) => { const { duw } = aard(i); DUW.forEach((d, j) => { m.snel[j] += d * duw * (m.hoek[j] * d < -0.2 ? 0.6 : 1); }); });
    uit.textContent = taak === 'saai' ? 'Bij een saaie taak draait hetzelfde zuchtje de gele plaat rechts veel verder weg, en het duurt langer voor hij weer naar je toe hangt. Zo kan bij ADHD een kleine afleiding genoeg zijn om je aandacht langer van een saaie taak af te halen.'
      : 'Nu draait de gele plaat rechts minder ver weg en hangt hij sneller weer stil. Veel mensen met ADHD vertellen dat hun aandacht er beter bij blijft als iets boeit, nieuw is of haast heeft. Anderen denken daardoor soms dat iemand bij saaie taken niet wil, terwijl het dan echt minder goed lukt.';
    if (rustig) { for (let k = 0; k < 14; k++) stap(0.02); teken(); return; }
    if (!loop) { vorig = performance.now(); loop = requestAnimationFrame(draai); }
  }
  $('blaas').addEventListener('click', blaas); svg.addEventListener('click', blaas);
  keuze($('taak'), { saai: 'Een saaie taak', boeiend: 'Een taak die boeit' }, 'saai', k => { taak = k; M.forEach(m => { m.hoek.fill(0); m.snel.fill(0); }); if (k === 'boeiend' || uit.dataset.al) blaas(); uit.dataset.al = '1'; });
  T.opnieuw(teken);
})();
