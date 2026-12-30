/* Een rij of twee: de proef van Van Noorden, met een kaart waarop je eigen antwoorden komen. */
(function () {
  'use strict';
  const T = window.Teken, M = window.Meten, K = window.Klank, { $, f } = T, LAAG = 62; let nu = -1, punten = [];
  const I = () => +$('afstand').value, ms = () => +$('vlug').value;
  function stroom() {
    const el = $('p-stroom'), b = T.svg(el, 190), n = b < 520 ? 5 : 9, w = b / (n * 4), y = m => 150 - m * 9, ky = [T.kleur(M.hz(LAAG)), T.kleur(M.hz(LAAG + I()))]; const los = I() > M.samenGrens(ms()), pos = nu < 0 ? 0 : nu; let s = '', galop = '', laag = [], hoog = [];
    for (let g = 0; g < n; g++) { const x = k => (g * 4 + k + 0.5) * w; galop += `M${f(x(0))} ${y(0)}L${f(x(1))} ${y(I())}L${f(x(2))} ${y(0)}`; laag.push([x(0), y(0)], [x(2), y(0)]); hoog.push([x(1), y(I())]); }
    s += los ? T.lijn(T.kromme(laag), '#e9a48c', 5, 'stroke-dasharray="1 9"') + T.lijn(T.kromme(hoog), '#e9a48c', 5, 'stroke-dasharray="1 9"') : T.lijn(galop, '#e9a48c', 5, 'stroke-dasharray="1 9"');
    for (let g = 0; g < n; g++) for (let k = 0; k < 3; k++) { const i = g * 4 + k, op = nu >= 0 && Math.floor(pos) % (n * 4) === i, m = k === 1 ? I() : 0; s += T.stip((i + 0.5) * w, y(m), Math.min(10, w * 0.42) + (op ? 4 : 0), ky[k === 1 ? 1 : 0], T.INK, op ? 3 : 1.5); }
    el.innerHTML = s + T.zeg(los ? 'gestippeld: zo hoort bijna iedereen het' : 'gestippeld: zo hoor je het meestal', 0, 182, { maat: 14.5 });
    $('o-afstand').textContent = `${I()} halve ${I() === 1 ? 'toon' : 'tonen'}`; $('o-vlug').textContent = `${ms()} milliseconden`;
  }
  function kaart() {
    const el = $('p-kaart'), b = T.svg(el, 290), x0 = 34, y0 = 236, X = t => x0 + (t - 80) / 240 * (b - x0 - 10), Y = i => y0 - (i - 0) / 14.5 * 212; let s = ''; const g = []; for (let t = 80; t <= 320; t += 5) g.push([X(t), Math.max(Y(14.5), Y(M.samenGrens(t)))]);
    s += T.balk(x0, Y(14.5), b - x0 - 10, y0 - Y(14.5), '#fff3c9') + T.vlak(T.kromme(g) + `L${f(X(320))} ${f(Y(14.5))}L${x0} ${f(Y(14.5))}Z`, '#ffd9ca') + T.balk(x0, Y(1), b - x0 - 10, y0 - Y(1), '#d6ecc4') + T.lijn(T.kromme(g.filter(p => p[1] > Y(14.4))), T.INK, 2.5) + T.lijn(`M${x0} ${f(Y(1))}H${b - 10}`, T.INK, 2.5);
    s += T.zeg('altijd twee rijen', X(88), Y(12.6), { vet: 1 }) + T.zeg(b < 480 ? 'jij kiest' : 'hier beslis jij', b - 18, Y(5), { vet: 1, anker: 'end' }) + (b < 480 ? '' : T.zeg('altijd één', X(200), Y(0.25), { maat: 13.5 })); for (const i of [1, 5, 10, 14]) s += T.zeg(i, x0 - 8, Y(i) + 5, { anker: 'end', maat: 14.5 }); for (const t of [100, 200, 300]) s += T.zeg(t, X(t), y0 + 20, { anker: 'middle', maat: 14.5 });
    s += T.zeg('halve tonen', 0, 14, { maat: 14.5 }) + T.zeg('milliseconden per toon', b - 10, y0 + 42, { anker: 'end', maat: 14.5 });
    for (const [t, i, r] of punten) s += r === 1 ? T.stip(X(t), Y(i), 8, '#3d8b37', '#fff', 2) : `<rect x="${f(X(t) - 7)}" y="${f(Y(i) - 7)}" width="14" height="14" fill="#c9421f" stroke="#fff" stroke-width="2"/>`; s += T.lijn(`M${f(X(ms()) - 9)} ${f(Y(I()))}h18M${f(X(ms()))} ${f(Y(I()) - 9)}v18`, T.INK, 2.5); el.innerHTML = s;
  }
  const zeg = t => { $('stroom-tekst').textContent = t; }; zeg('Begin met een kleine afstand, en schuif hem tijdens het luisteren langzaam groter.');
  ['afstand', 'vlug'].forEach(id => $(id).addEventListener('input', () => { stroom(); kaart(); }));
  function antwoord(r) { punten.push([ms(), I(), r]); if (punten.length > 40) punten.shift(); kaart(); const g = M.samenGrens(ms()), twee = punten.filter(p => p[2] === 2).length;
    zeg(I() > g ? (r === 2 ? 'Zo hoort bijna iedereen het hier. Probeer eens of je er nog een galop van kunt maken.' : 'Knap. Volgens de metingen valt hij hier voor de meeste mensen uiteen.') : I() <= 1 ? (r === 1 ? 'Zo dicht bij elkaar lukt het bijna niemand om twee rijen te horen.' : 'Bijzonder. Hier hoorden de proefpersonen altijd één rij.') : `Dit is het gebied waar je kunt kiezen. Let alleen op de ${r === 1 ? 'hoge tonen en probeer ze los te trekken' : 'galop en probeer hem terug te vinden'}.`);
    window.Uitslag.zet('stromen', `${punten.length} keer geantwoord, waarvan ${twee} keer twee rijen.`); }
  $('een-rij').addEventListener('click', () => antwoord(1)); $('twee-rij').addEventListener('click', () => antwoord(2));
  // elke groep van vier tijdvakken wordt apart gepland, zodat een schuif meteen in de volgende groep klinkt
  K.knop($('hoor-stroom'), () => { let tel = 0, volgende, plan = []; return {
    zet(nul) { volgende = nul; }, bij(_, bus) { const t = K.nu(); while (volgende < t + 0.12) { const d = ms() / 1000; [0, I(), 0].forEach((m, k) => K.toon({ m: LAAG + m, t: volgende + k * d, d: d * 0.72, boven: [1, 0.3, 0.1], staat: true, naar: bus })); plan.push([volgende, d, tel]); volgende += 4 * d; tel++; } plan = plan.filter(p => p[0] + 4 * p[1] > t); const p = plan[0]; nu = p ? p[2] * 4 + M.klem((t - p[0]) / p[1], 0, 3.99) : -1; stroom(); }, weg() { nu = -1; stroom(); } }; });
  T.opnieuw(() => { stroom(); kaart(); });
})();
