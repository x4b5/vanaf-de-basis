/* Drie metingen: de ster S2, de zwaartekrachtgolven van een botsing en de schaduw van M87*. */
(function () {
  'use strict';
  const { $, C, G, ZON, JAAR, INKT, ROZE, BLAUW, LICHT, GROEN, RASTER, rondaf, veel, getal, duur, doek, pad, rond, tekst, punten, opnieuw, canvas, keuze, PAPIER, LIJN, stippen, druk } = window.Gat;

  /* S2: elementen van GRAVITY (2022): a = 0,12495 boogseconde op 8277 parsec = 1034 AE, e = 0,88441, massa 4,297 miljoen zonnen */
  const A = 0.12495 * 8277, ECC = 0.88441, ECHT = 4.297e6, periode = M => Math.sqrt(A ** 3 / M);
  const kepler = (t, P) => { const m = ((t / P) % 1 + 1) % 1 * 2 * Math.PI; let E = m > Math.PI ? 5 : 1.2; E = Math.PI; for (let i = 0; i < 60; i++) E -= (E - ECC * Math.sin(E) - m) / (1 - ECC * Math.cos(E)); return [A * (Math.cos(E) - ECC), A * Math.sqrt(1 - ECC ** 2) * Math.sin(E)]; };
  function s2() {
    const M = +$('s2').value * 1e6, P = periode(M), P0 = periode(ECHT), el = $('p-s2'), smal = el.clientWidth < 560, h = smal ? 260 : 320, b = doek(el, h), s = Math.min((b - 50) / (2 * A), (h - 50) / (2 * A * Math.sqrt(1 - ECC ** 2))), mx = b / 2 + A * ECC * s, my = h / 2, K = ([x, y]) => [mx + x * s, my - y * s];
    let t = pad(punten(Array.from({ length: 121 }, (_, i) => { const E = i / 60 * Math.PI; return K([A * (Math.cos(E) - ECC), A * Math.sqrt(1 - ECC ** 2) * Math.sin(E)]); })), 'none', 2, '#5f7bf0'), fout = 0;
    for (let j = 1; j <= 15; j++) { const a = K(kepler(j - 8, P0)), c = K(kepler(j - 8, P)); fout += Math.hypot(a[0] - c[0], a[1] - c[1]) / s; t += pad(`M${a}L${c}`, 'none', 2.5, ROZE) + rond(a[0], a[1], 7, INKT) + rond(c[0], c[1], 6, PAPIER, 3.5, ROZE); }
    t = stippen(mx, my, 6, Math.min(150, b * 0.36), '#a9bcff') + t + rond(mx, my, 7, LICHT, 3, INKT) + tekst(mx - 14, my + 5, 'het midden', { aan: 'end', vet: 600, maat: 15 }); el.innerHTML = druk(t, b, h); $('o-s2').textContent = `${rondaf(M / 1e6, 3)} miljoen zonnen`; fout /= 15;
    $('s2-tekst').textContent = fout < 12 ? `Dit past. Een ronde duurt dan ${rondaf(P, 3)} jaar. Er zit ${rondaf(M / 1e6, 2)} miljoen keer de massa van de zon op een plek waar je geen ster ziet.` : M < ECHT ? `Te licht. De ster zou er ${rondaf(P, 3)} jaar over doen en loopt achter op de metingen.` : `Te zwaar. De ster zou al na ${rondaf(P, 3)} jaar rond zijn en loopt voor op de metingen.`;
  }
  $('s2').addEventListener('input', s2); s2(); opnieuw(s2);

  /* Zwaartekrachtgolven: spiraal volgens de leidende orde, daarna het uitdempen van het nieuwe gat. Roodverschuiving weggelaten. */
  const Q = G * ZON / C ** 3;
  function golf(m1, m2) {
    const M = m1 + m2, eta = m1 * m2 / M ** 2, chirp = M * eta ** 0.6, eind = M * (1 - 0.0572 * eta * 4 * 0.85), spin = 2 * Math.sqrt(3) * eta * (1 - 0.95 * eta), fr = (1.5251 - 1.1568 * (1 - spin) ** 0.1292) / (2 * Math.PI * Q * eind), kwal = 0.7 + 1.4187 * (1 - spin) ** -0.499, demp = kwal / (Math.PI * fr);
    const f = tau => (5 / (256 * tau)) ** 0.375 * (Q * chirp) ** -0.625 / Math.PI, fmax = fr * 0.75, tm = 5 / 256 * (Q * chirp) ** (-5 / 3) * (Math.PI * fmax) ** (-8 / 3);
    return { M, eta, chirp, eind, fr, demp, f, fmax, tm };
  }
  function reeks(g, duurS, hz) { // geeft het signaal, met de botsing op 80 procent
    const n = Math.round(duurS * hz), uit = new Float32Array(n), t0 = duurS * 0.8; let fase = 0, top = 0;
    for (let i = 0; i < n; i++) { const tau = t0 - i / hz + g.tm; let f, a; if (tau > g.tm) { f = g.f(tau); a = (f / g.fmax) ** (2 / 3); } else { const u = (g.tm - tau) / g.demp; f = g.fr - (g.fr - g.fmax) * Math.exp(-3 * u); a = Math.exp(-u) * (1 + u * 0.9 * Math.exp(-u)); } fase += 2 * Math.PI * f / hz; uit[i] = a * Math.cos(fase); top = Math.max(top, Math.abs(uit[i])); }
    return uit.map(v => v / top);
  }
  let g1 = null;
  function golven() {
    const m1 = +$('gw-1').value, m2 = +$('gw-2').value, g = g1 = golf(m1, m2); $('o-gw-1').textContent = `${m1} zonnen`; $('o-gw-2').textContent = `${m2} zonnen`;
    const el = $('p-gw'), h = 210, b = doek(el, h), T = 0.25, d = reeks(g, T, 8000), n = Math.round(b), p = []; for (let i = 0; i < d.length; i++) p.push([i / d.length * b, 100 - d[i] * 78]); const xb = b * 0.8;
    el.innerHTML = druk(pad(`M${xb} 8V184`, 'none', 2, RASTER, 'stroke-dasharray="4 7"') + stippen(xb, 100, 0, 110, LICHT) + pad(punten(p), 'none', 3.5, '#ff9ccb', 'transform="translate(3 4)"') + pad(punten(p), 'none', 3, BLAUW) + tekst(xb - 8, 202, 'botsing', { aan: 'end', maat: 15, vet: 600 }) + tekst(8, 202, 'een vijfde seconde eerder', { aan: 'start', maat: 15 }), b, h);
    const weg = g.M - g.eind; $('gw-tekst').textContent = `De toon stijgt tot ongeveer ${getal(g.fr)} trillingen per seconde. Na de botsing blijft een gat van ${getal(g.eind)} zonnen over. De ontbrekende ${rondaf(weg, 2)} zonnen aan massa zijn als trilling van de ruimte weggegaan.`;
    $('gw-som').textContent = `Chirpmassa ${rondaf(g.chirp, 3)} zonnen. Vanaf 35 hertz tot de botsing duurt het ${duur(5 / 256 * (Q * g.chirp) ** (-5 / 3) * (Math.PI * 35) ** (-8 / 3))}. Het nieuwe gat dempt uit in ${rondaf(g.demp * 1000, 2)} milliseconde.`;
  }
  ['gw-1', 'gw-2'].forEach(i => $(i).addEventListener('input', golven)); golven(); opnieuw(golven);
  $('gw-echt').addEventListener('click', () => { $('gw-1').value = 36; $('gw-2').value = 29; golven(); });
  let geluid = null, bron = null;
  const speel = hoger => { geluid = geluid || new (window.AudioContext || window.webkitAudioContext)(); geluid.resume(); bron?.stop(); const hz = 44100, d = reeks(g1, 1.4, hz * 1), n = d.length, buf = geluid.createBuffer(1, n, hz), k = buf.getChannelData(0); for (let i = 0; i < n; i++) k[i] = d[i] * 0.55 * Math.min(1, i / 9000, (n - i) / 3000); bron = geluid.createBufferSource(); bron.buffer = buf; bron.playbackRate.value = hoger; bron.connect(geluid.destination); bron.start(); };
  $('gw-hoor').addEventListener('click', () => speel(1)); $('gw-hoog').addEventListener('click', () => speel(4));
  window.Golf = { golf, reeks, periode };

  /* de breedte van de schaduw aan de hemel, in microboogseconde */
  function schaduw() {
    const M = 10 ** +$('sch-m').value, D = 10 ** +$('sch-d').value, w = 3 * Math.sqrt(3) * window.Gat.straal(M) / (D * 9.4607e15) * 206264.806e6, el = $('p-sch'), b = doek(el, 230), s = 1.55, r = Math.min(400, w / 2 * s);
    $('o-sch-m').textContent = `${veel(M)} zonnen`; $('o-sch-d').textContent = `${veel(D)} lichtjaar`;
    el.innerHTML = druk(pad(Array.from({ length: 40 }, (_, i) => `M${i * 31} 0V230M0 ${i * 31}H${b}`).join(''), 'none', 1, LIJN) + stippen(b / 2, 115, r, r + Math.max(26, r * 0.9), LICHT, 6) + rond(b / 2 - 2, 113, r + Math.max(3, r * 0.22), '#ffc53d') + rond(b / 2, 115, Math.max(0.6, r), INKT) + rond(b - 40, 190, 20 * s / 2, 'none', 3, ROZE) + tekst(b - 64, 195, 'kleinste detail', { aan: 'end', maat: 15 }), b, 230);
    $('sch-tekst').textContent = `De donkere schijf is ${veel(w)} microboogseconde breed. ` + (w > 20 ? 'Dat is groter dan het kleinste detail dat de Event Horizon Telescope kan onderscheiden, ongeveer 20.' : 'Dat is kleiner dan het kleinste detail dat de Event Horizon Telescope kan onderscheiden, ongeveer 20.');
  }
  ['sch-m', 'sch-d'].forEach(i => $(i).addEventListener('input', schaduw)); $('schaduwen').addEventListener('click', e => { const k = e.target.closest('[data-m]'); if (!k) return; $('sch-m').value = Math.log10(k.dataset.m); $('sch-d').value = Math.log10(k.dataset.d); schaduw(); }); schaduw(); opnieuw(schaduw);
})();
