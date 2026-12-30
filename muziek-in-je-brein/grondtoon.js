/* De grondtoon die er niet is: tien boventonen aan en uit, en de proef met paren die twee kanten op gaan. */
(function () {
  'use strict';
  const T = window.Teken, M = window.Meten, K = window.Klank, { $, f } = T, F0 = 200, N = 10; let aan = Array(N).fill(true);
  const VOOR = [['Alles', () => true], ['Zonder grondtoon', k => k > 1], ['Zoals door de telefoon', k => k * F0 >= 300 && k * F0 <= 3400], ['Alleen 4, 5 en 6', k => k >= 4 && k <= 6], ['Alleen de even', k => k % 2 === 0]];
  // welke toon past er bij het patroon: de grootste gemene deler van de boventonen die klinken
  const ggd = (a, b) => b ? ggd(b, a % b) : a, lijst = () => aan.map((v, i) => v ? i + 1 : 0).filter(Boolean), gehoord = () => { const l = lijst(); return l.length ? l.reduce(ggd) * F0 : 0; };
  const sterktes = () => aan.map((v, i) => v ? 0.75 / (i + 1) ** 0.7 : 0);
  function boven() {
    const el = $('p-boven'), b = T.svg(el, 262), y = 146, w = b / N; let s = T.zeg('Wat er klinkt', 0, 14, { vet: 1 });
    aan.forEach((v, i) => { const h = 110 / (i + 1) ** 0.45, x = i * w, kl = T.kleur((i + 1) * F0); s += `<g class="toets" data-k="${i}" role="button" tabindex="0" aria-pressed="${v}" aria-label="Boventoon van ${(i + 1) * F0} hertz">` + T.balk(x, 22, w, y + 6, 'transparent') + (v ? T.balk(x + w * 0.18, y - h, w * 0.64, h, kl, 4) : `<rect x="${f(x + w * 0.18)}" y="${f(y - h)}" width="${f(w * 0.64)}" height="${f(h)}" rx="4" fill="none" stroke="#b9a9b9" stroke-width="2" stroke-dasharray="4 5"/>`) + T.zeg(b < 520 && i % 2 ? '' : T.getal((i + 1) * F0), x + w / 2, y + 20, { anker: 'middle', maat: 14.5 }) + '</g>'; });
    const g = gehoord(); s += T.lijn(`M0 ${y}H${b}`, T.INK, 1.5) + T.zeg('Wat je hoort', 0, 202, { vet: 1 }); if (g) { const x = (g / F0 - 0.5) * w; s += T.stip(Math.max(18, x), 230, 15, '#ffc3ab', '#d9693f', 3, 'stroke-dasharray="4 4"') + T.zeg(`een toon van ${T.getal(g)} hertz`, Math.max(18, x) + 26, 235, { vet: 1 }); }
    el.innerHTML = s; const l = lijst();
    $('boven-tekst').textContent = !l.length ? 'Alles staat uit. Klik op een balk.' : l.length === 1 ? 'Eén kale trilling. Nu is er niets om uit af te leiden, dus je hoort gewoon deze toon.' : aan[0] ? 'De grondtoon klinkt mee. Zet hem uit door op de eerste balk te klikken, en luister of de toon verspringt.' : g === F0 ? 'De balk van 200 hertz is weg, en toch blijft de toon op 200. De klank wordt wel dunner.' : g > F0 && l.length > 1 && l[0] * F0 === g ? `Nu verspringt hij wel. Alles wat klinkt, past ook bij een grondtoon van ${T.getal(g)} hertz.` : `Het patroon past nu bij ${T.getal(g)} hertz.`;
    zelf();
  }
  const wissel = k => { aan[k] = !aan[k]; zetVoor(-1); boven(); };
  $('p-boven').addEventListener('click', e => { const g = e.target.closest('[data-k]'); if (g) wissel(+g.dataset.k); });
  $('p-boven').addEventListener('keydown', e => { const g = e.target.closest('[data-k]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const k = +g.dataset.k; wissel(k); $('p-boven').querySelector(`[data-k="${k}"]`).focus(); } });
  const zetVoor = T.keuze($('boven-voor'), VOOR.map(v => v[0]), i => { aan = aan.map((_, k) => VOOR[i][1](k + 1)); boven(); }, 0);
  K.knop($('hoor-boven'), () => ({ duur: 1.6, zet(nul, bus) { if (lijst().length) K.toon({ f: F0, t: nul, d: 1.5, boven: sterktes(), staat: true, naar: bus }); } }));
  const J = [[0, 1], [2, 1], [4, 1], [0, 1], [0, 1], [2, 1], [4, 1], [0, 1], [4, 1], [5, 1], [7, 2], [4, 1], [5, 1], [7, 2]];
  K.knop($('hoor-boven-lied'), () => ({ duur: 8, zet(nul, bus) { let t = 0; for (const [m, d] of J) { K.toon({ f: F0 * 2 ** (m / 12), t: nul + t * 0.48, d: d * 0.48 * 0.92, boven: sterktes(), staat: true, naar: bus }); t += d; } } }));

  // --- verdieping: de golf over zichzelf schuiven ---
  function zelf() { const el = $('p-zelf'), b = T.svg(el, 236), y = 116, fs = lijst().map(k => k * F0), X = ms => ms / 12 * b; let s = ''; if (fs.length) { const p = []; for (let i = 0; i <= 600; i++) { const ms = i / 50; p.push([X(ms), y - 88 * M.zelfgelijk(fs, ms / 1000)]); }
      for (const ms of [5, 10]) s += T.balk(X(ms) - 9, 20, 18, y + 60, '#ffe1d4', 4); s += T.lijn(`M0 ${y}H${b}`, T.INK, 1.2) + T.lijn(T.kromme(p), '#7c3fc8', 2.5); } for (const ms of [0, 5, 10]) s += T.zeg(`${ms} ms`, X(ms) + (ms ? 0 : 2), 230, { anker: ms ? 'middle' : 'start' }); el.innerHTML = s + T.zeg('past precies', 14, 22); }

  // --- proef: paren. A en B zijn [grondtoon, boventonen] ---
  // bij elk paar gaat de grondtoon de ene kant op en gaan alle drie de boventonen de andere kant op
  const PAREN = [[[160, [5, 6, 7]], [210, [3, 4, 5]]], [[250, [3, 4, 5]], [190, [5, 6, 7]]], [[140, [6, 7, 8]], [180, [4, 5, 6]]], [[270, [2, 3, 4]], [200, [4, 5, 6]]], [[180, [5, 6, 7]], [240, [3, 4, 5]]], [[220, [3, 4, 5]], [170, [5, 6, 7]]]];
  let rij = [], nr = 0, grond = 0, laatste = null;
  const begin = () => { rij = T.schud(PAREN); nr = 0; grond = 0; }; begin(); const knop = $('hoor-paar');
  function paar() { const el = $('p-paar'); if (!laatste) { el.innerHTML = ''; el.style.display = 'none'; return; } el.style.display = ''; const b = T.svg(el, 210), as = T.as(120, 1500, 190, 20); let s = ''; laatste.forEach(([g, ks], i) => { const x = b * (i ? 0.68 : 0.26), w = b * 0.16; ks.forEach(k => { s += T.balk(x, as(k * g) - 5, w, 10, T.kleur(k * g), 3); }); s += `<rect x="${f(x)}" y="${f(as(g) - 6)}" width="${f(w)}" height="12" rx="6" fill="#ffc3ab" stroke="#d9693f" stroke-width="2.500" stroke-dasharray="4 4"/>`; });
    const [a, c] = laatste, x1 = b * 0.44, x2 = b * 0.66, pijl = (y1, y2, k, d) => T.lijn(`M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`, k, 3, d); s += pijl(as(a[0] * a[1][1]), as(c[0] * c[1][1]), T.INK, '') + pijl(as(a[0]), as(c[0]), '#d9693f', 'stroke-dasharray="4 7"') + T.zeg('klinkt', 0, as(a[0] * a[1][1]) + 5, { maat: 14.5 }) + T.zeg('grondtoon', 0, as(a[0]) + 5, { maat: 14.5 }); el.innerHTML = s; }
  const speel = p => ({ duur: 1.5, zet(nul, bus) { p.forEach(([g, ks], i) => { const st = Array(9).fill(0); ks.forEach(k => { st[k - 1] = 0.55; }); K.toon({ f: g, t: nul + i * 0.75, d: 0.6, boven: st, staat: true, naar: bus }); }); } });
  knop.addEventListener('click', () => { if (nr >= 6) { begin(); laatste = null; paar(); $('paar-tekst').textContent = ''; } K.start(speel(rij[nr])); $('paar-op').disabled = $('paar-neer').disabled = false; });
  function antwoord(op) { const p = rij[nr], grondOp = p[1][0] > p[0][0]; if (op === grondOp) grond++; laatste = p; nr++; $('paar-op').disabled = $('paar-neer').disabled = true; paar(); K.stop();
    if (nr < 6) { knop.textContent = `Luister naar paar ${nr + 1}`; $('paar-tekst').textContent = `Je koos ${op ? 'omhoog' : 'omlaag'}. De ${op === grondOp ? 'grondtoon ging die kant op, de boventonen gingen de andere kant op' : 'boventonen gingen die kant op, de grondtoon ging de andere kant op'}.`; return; }
    knop.textContent = 'Nog een keer'; const t = grond >= 5 ? 'Je luistert vooral naar de grondtoon, ook als die er niet is.' : grond <= 1 ? 'Je luistert vooral naar de boventonen, naar wat er echt klinkt.' : 'Je wisselt. Je hoort soms de grondtoon en soms de boventonen.'; $('paar-tekst').textContent = `${grond} van de 6 keer volgde je de grondtoon. ${t} Laat iemand anders het ook doen. De kans is groot dat jullie het oneens zijn over hetzelfde geluid.`; window.Uitslag.zet('grond', `${grond} van de 6 keer volgde je de grondtoon.`); }
  $('paar-op').addEventListener('click', () => antwoord(true)); $('paar-neer').addEventListener('click', () => antwoord(false));
  T.opnieuw(() => { boven(); paar(); });
})();
