/* Keel en mond: sleep een punt over de klinkerkaart en het hoofd beweegt mee. En de proef met klinkers op grote hoogte. */
(function () {
  'use strict';
  const T = window.Teken, R = window.Reken, K = window.Klank, { $, C } = T, V = R.KLINKER, NAAM = { ie: 'ie van biet', ee: 'ee van beet', e: 'e van bed', aa: 'aa van maat', a: 'a van mat', oo: 'oo van boot', oe: 'oe van boek' };
  let f1 = 670, f2 = 1425, s = null, vast = false; const HZ = 130;
  const X = (q, b) => 20 + Math.log2(2400 / q) / Math.log2(2400 / 700) * (b - 40), Y = q => 26 + (q - 230) / 500 * 250;
  const F = () => [f1, f2, ...K.HOOG], bij = () => Object.entries(V).map(([k, [a, b]]) => [k, Math.hypot(Math.log2(f1 / a) * 1.2, Math.log2(f2 / b))]).sort((a, b) => a[1] - b[1])[0];
  function teken() {
    $('p-mond').setAttribute('viewBox', '36 60 440 520'); $('p-mond').innerHTML = window.Keel.hoofd({ f1, f2, gloed: true, lucht: true });
    const el = $('p-klinker'), b = T.svg(el, 300); let g = T.balk(0, 0, b, 300, '#fff1f4', 14) + T.zeg('mond dicht', b / 2, 18, { anker: 'middle', maat: 14.5 }) + T.zeg('mond open', b / 2, 292, { anker: 'middle', maat: 14.5 }) + T.zeg('tong voor', 8, 150, { maat: 14.5 }) + T.zeg('tong achter', b - 8, 150, { anker: 'end', maat: 14.5 }); const [n, d] = bij();
    for (const [k, [a, c]] of Object.entries(V)) g += T.stip(X(c, b), Y(a), 21, k === n && d < 0.22 ? C.ruimte : '#fff', C.ink, 2) + T.zeg(k, X(c, b), Y(a) + 6, { anker: 'middle', vet: 1, maat: 16 }); g += T.stip(X(f2, b), Y(f1), 11, C.echt, '#fff', 3) + T.stip(X(f2, b), Y(f1), 13, 'none', C.ink, 2); el.innerHTML = g;
    T.spectrum($('p-klank'), { hz: HZ, steil: 1.1, F: F(), h: 210, max: 4000, over: (x, y) => [['1', f1], ['2', f2]].map(([t, q]) => T.stip(x(q), 14, 12, C.ink) + `<text x="${T.f(x(q))}" y="19" text-anchor="middle" style="font-size:15px;font-weight:600;fill:#fff">${t}</text>`).join('') });
    $('mond-tekst').textContent = d < 0.22 ? `Dit klinkt als de ${NAAM[n]}. Resonantie 1 ligt op ${T.getal(f1)} hertz, resonantie 2 op ${T.getal(f2)}.` : `Dit ligt tussen klinkers in. Het Nederlands gebruikt deze plek niet, een andere taal misschien wel. Resonanties: ${T.getal(f1)} en ${T.getal(f2)} hertz.`;
  }
  function zet(a, b) { f1 = R.klem(a, 235, 720); f2 = R.klem(b, Math.max(720, f1 + 180), 2350); teken(); s?.zet({ F: F() }); }
  const el = $('p-klinker'), wijs = e => { const r = el.getBoundingClientRect(), b = r.width; zet(230 + (e.clientY - r.top - 26) / 250 * 500, 2400 / 2 ** ((e.clientX - r.left - 20) / (b - 40) * Math.log2(2400 / 700))); };
  el.addEventListener('pointerdown', e => { vast = true; el.setPointerCapture(e.pointerId); wijs(e); if (!s) $('hoor-mond').click(); }); el.addEventListener('pointermove', e => { if (vast) wijs(e); }); ['pointerup', 'pointercancel'].forEach(t => el.addEventListener(t, () => { vast = false; }));
  el.addEventListener('keydown', e => { const d = { ArrowUp: [-25, 0], ArrowDown: [25, 0], ArrowLeft: [0, 80], ArrowRight: [0, -80] }[e.key]; if (d) { e.preventDefault(); zet(f1 + d[0], f2 + d[1]); } });
  K.knop($('hoor-mond'), () => ({ zet(nul, bus) { s = K.stem(bus, { t: nul, hz: HZ, F: F(), v: 0.26, vib: 0.15 }); }, weg() { s?.stop(); s = null; } })); T.opnieuw(teken);

  // --- welke klinker hoor je? eerst laag, dan heel hoog ---
  const K3 = ['ie', 'aa', 'oe'], RONDES = [[147, 'aa'], [147, 'oe'], [147, 'ie'], [988, 'oe'], [988, 'aa'], [988, 'ie']]; let r = -1, goed = [0, 0], open = false;
  // op 988 hertz zingt een sopraan met wijd open mond: de eerste resonantie gaat mee met de toon, en de klinkers schuiven naar elkaar toe
  const vormOp = (hz, k) => { const v = V[k].map((q, i) => q * [1.3, 1.17][i]); if (hz < 500) return [...V[k], ...K.HOOG]; return [Math.max(v[0], hz * 1.02), Math.max(T.mix(v[1], 1800, 0.55), hz * 1.35), 2950, 3900, 4900]; };
  const speel = () => { const [hz, k] = volg[r]; K.start({ zet(nul, bus) { const q = K.stem(bus, { t: nul, hz, F: vormOp(hz, k), steil: hz > 500 ? 1.5 : 1.05, v: hz > 500 ? 0.045 : 0.26, vib: 0.3 }); q.stop(nul + 1.3); return 1.6; } }); }; let volg = RONDES;
  const knoppen = () => $('raad').innerHTML = K3.map(k => `<button type="button" class="groot" data-k="${k}" ${open ? '' : 'disabled'}>${k}</button>`).join('');
  function volgende() { r++; if (r >= 6) { open = false; knoppen(); $('hoor-raad').textContent = 'Nog een keer'; r = -1; $('raad-tekst').textContent = `Laag had je er ${goed[0]} van de 3 goed, hoog ${goed[1]} van de 3. Gokken geeft er gemiddeld 1. ${goed[1] >= 2 && goed[1] >= goed[0] ? 'Knap. Met alle klinkers erbij, in plaats van drie, wordt het veel lastiger.' : 'Bij een sopraan in de zaal gaat het niet beter.'}`; return; } open = true; knoppen(); $('raad-tekst').textContent = `Klank ${r + 1} van 6. Welke klinker is dit?`; $('hoor-raad').textContent = 'Hoor hem nog eens'; speel(); }
  $('hoor-raad').addEventListener('click', () => { if (r < 0) { goed = [0, 0]; const h = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]); volg = [...h(RONDES.slice(0, 3)), ...h(RONDES.slice(3))]; volgende(); } else speel(); });
  $('raad').addEventListener('click', e => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k || !open) return; const juist = k === volg[r][1]; if (juist) goed[r < 3 ? 0 : 1]++; open = false; knoppen(); $('raad-tekst').textContent = juist ? `Goed, het was de ${volg[r][1]}.` : `Het was de ${volg[r][1]}.`; setTimeout(volgende, 1100); }); knoppen();
})();
