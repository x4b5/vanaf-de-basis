/* De kop: een toon die eindeloos stijgt. Acht octaven klinken tegelijk en schuiven omhoog onder een vaste heuvel van sterkte (Shepard en Risset). */
(function () {
  'use strict';
  const T = window.Teken, M = window.Meten, K = window.Klank, { $, f } = T, N = 8, LAAG = 27.5, STAP = 11, el = $('p-shepard');
  const heuvel = u => (0.5 - 0.5 * Math.cos(2 * Math.PI * u)) ** 1.4; // u van 0 tot 1 over acht octaven
  let s = 0, open = false, loopt = false, gehoord = false;
  function teken() {
    const b = T.svg(el, open ? 300 : 150), y0 = 26; let t = T.zeg('Wat je hoort', 0, 14, { vet: 1 });
    // de lijn die blijft stijgen: het beeld schuift mee
    const punten = []; for (let i = 0; i <= 40; i++) { const x = i / 40 * (b * 0.72); punten.push([x, y0 + 104 - i / 40 * 80]); }
    const [px, py] = punten[40]; t += T.lijn(T.kromme(punten), '#d9693f', 5, 'stroke-dasharray="1 11"' + (loopt ? ` stroke-dashoffset="${f(-s * 24 % 12)}"` : '')) + T.stip(px, py, 13, '#ff9d7a', '#d9693f', 3, 'stroke-dasharray="4 4"');
    t += T.zeg(loopt ? `${T.getal(s / STAP, 1)} octaaf gestegen` : 'steeds hoger', b < 560 ? b : px + 22, b < 560 ? py + 38 : py + 5, { vet: 1, anker: b < 560 ? 'end' : 'start' });
    if (open) {
      const y = 268, x = u => u * b; t += T.zeg('Wat er klinkt', 0, 178, { vet: 1 });
      const boog = []; for (let i = 0; i <= 80; i++) boog.push([x(i / 80), y - heuvel(i / 80) * 74]); t += T.vlak(T.kromme(boog) + `L${b} ${y}L0 ${y}Z`, '#eef3e4') + T.lijn(`M0 ${y}H${b}`, T.INK, 1.5);
      for (let k = 0; k < N; k++) { const u = ((k + s / STAP) % N) / N, h = heuvel(u) * 74, kl = T.kleur(LAAG * 2 ** (u * N)); t += T.lijn(`M${f(x(u))} ${y}V${f(y - h)}`, kl, 5) + T.stip(x(u), y - h, 5 + heuvel(u) * 5, kl, T.INK, 1.5); }
      t += T.zeg('laag', 0, y + 22) + T.zeg('hoog', b, y + 22, { anker: 'end' });
    }
    el.innerHTML = t;
  }
  function zeg() {
    $('shepard-tekst').textContent = open ? 'Acht tonen, telkens een octaaf uit elkaar, schuiven naar rechts. Aan de rand sterft er een uit terwijl links ongemerkt een nieuwe begint. Na elf seconden staat alles precies zoals het stond. De stijging die je hoort, bestaat alleen in je hoofd.'
      : !loopt ? (gehoord ? 'De toon leek al die tijd te stijgen, maar eindigde ongeveer even hoog als hij begon. Bekijk nu wat er echt klonk.' : 'Je hoort zo een toon die steeds verder lijkt te stijgen.') : s < 12 ? 'Hij klimt.' : s < 26 ? 'Hij klimt nog steeds. Hij zou nu al ruim een octaaf hoger moeten zijn.' : 'Nog steeds. Inmiddels zou hij meer dan twee octaven hoger moeten zijn. Toch klinkt hij niet hoger dan in het begin.';
  }
  K.knop($('hoor-shepard'), () => { loopt = gehoord = true; return { duur: 176,
    zet(nul, bus, ctx) { const P = N * STAP, top = 440; for (let k = 0; k < N; k++) { const o = ctx.createOscillator(), g = ctx.createGain(); o.connect(g).connect(bus); g.gain.value = 0; let t = nul, u = k / N; o.start(nul);
      while (t < nul + 176) { const d = (1 - u) * P, n = 200, c = new Float32Array(n), van = u; for (let i = 0; i < n; i++) c[i] = 0.16 * heuvel(van + (1 - van) * i / (n - 1)) * (0.7 + 0.3 * Math.min(1, top / (LAAG * 2 ** ((van + (1 - van) * i / (n - 1)) * N)))); o.frequency.setValueAtTime(LAAG * 2 ** (u * N), t); o.frequency.exponentialRampToValueAtTime(LAAG * 2 ** N, t + d - 0.002); g.gain.setValueCurveAtTime(c, t + 0.0005, d - 0.002); t += d; u = 0; } o.stop(nul + 177); } },
    bij(t) { s = Math.max(0, t); teken(); zeg(); }, weg() { loopt = false; teken(); zeg(); } }; });
  $('shepard-open').addEventListener('click', e => { open = !open; e.target.setAttribute('aria-pressed', open); teken(); zeg(); });
  T.opnieuw(teken); zeg();
})();
