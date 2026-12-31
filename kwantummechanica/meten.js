/* Wat telt als meten? Dezelfde proef als bovenaan, met V = 1 zolang niets het pad verraadt.
   In het uitklapblok: C70-moleculen in lucht, V = V₀ · e^(−p/p₀), p₀ = 1,05 · 10⁻⁶ mbar (gemeten, Hornberger e.a. 2003), V₀ = 0,42. */
(function () {
  'use strict';
  const { $, K, vak, tekst, streep, pad, rond, lijn, doek, getal, macht, keuze, bijMaat, f1 } = window.Kw, S = window.Spleet;
  const proef = S.maak($('p-meet'), { hoog: B => B < 560 ? 400 : 440, bak: innerWidth < 560 ? 49 : 78 });
  const G = { niets: [1, false, 'Niets merkt welke kant het elektron op gaat. Er komen strepen.'], lucht: [0, false, 'Bij de openingen hangt lucht. Een molecuul dat tegen het elektron botst, vliegt daarna net een andere kant op. Dat is genoeg. De strepen zijn weg, en er was geen apparaat en geen mens bij.'], uit: [0, true, 'De meter werkt, maar het scherm ervan staat uit en niemand heeft het ooit gelezen. De strepen zijn toch weg.'], mens: [0, true, 'Nu leest iemand de meter af. Er verandert niets vergeleken met een meter die niemand leest. Kijken voegt niets toe.'] };
  keuze($('meet-wie'), 'wie', w => { const [V, m, t] = G[w]; proef.stel({ V, meter: m }); proef.wis(); proef.vuur(1600); $('meet-tekst').textContent = t; })('niets');
  function druk() {
    const svg = $('p-druk'); if (!svg.clientWidth) return; const [B, H] = doek(svg, 260), p = +$('druk').value / 100 * 1e-6, V = .42 * Math.exp(-p / 1.05e-6), x = i => i / 300 * B, y = v => 200 - v * 165;
    svg.innerHTML = lijn(Array.from({ length: 301 }, (_, i) => [x(i), y((1 + V * Math.cos((i - 150) / 300 * 2 * Math.PI * 7)) / 1.45)]), K.golf, 4) + streep(0, 200, B, 200, 2.5, K.inkt) + tekst(10, 228, 'plaats op het scherm', 14, 'text-anchor="start"');
    $('o-druk').textContent = `${macht(Math.max(p, 3e-8), 2)} mbar`; $('druk-tekst').textContent = `De strepen hebben nog ${getal(V * 100)} procent contrast. ${p < 1e-7 ? 'Dit is het vacuüm van de proef.' : `De lucht om je heen is ${getal(+(1013 / p / 1e9).toPrecision(1), 1)} miljard keer zo dicht.`}`;
  }
  $('druk').addEventListener('input', druk); bijMaat(druk);

  /* ---- de kist van Schrödinger, opengesneden ---- */
  const D = [['atoom', 'Eén onstabiel atoom. Volgens de vergelijking raakt het in een mengsel van vervallen en niet vervallen. Dat is te meten, dus tot hier is er geen raadsel.'], ['teller', 'Vervalt het atoom, dan zet het in de teller een lawine van elektronen in gang. Vanaf hier weten ontelbaar veel deeltjes ervan. De uitkomst zit in warmte, licht en lucht. Strepen of andere sporen van beide mogelijkheden samen zijn nu niet meer terug te vinden.'], ['hamer', 'Een hamer botst elke seconde met meer luchtmoleculen dan er mensen zijn. Die verraden allemaal waar hij hangt.'], ['flesje', 'Heel of kapot. Niemand heeft ooit iets gezien dat beide tegelijk was, en volgens de berekening zou je dat ook niet kunnen merken.'], ['kat', 'De kat is warm, ademt en straalt. Ze is volgens de berekening al lang levend óf dood voordat iemand de kist opendoet. Wat de berekening niet zegt, is waarom het de ene uitkomst werd en niet de andere.']]; let kies = 1;
  function kist() {
    const svg = $('p-kist'), smal = (svg.clientWidth || 600) < 620, s = Math.min(1, (svg.clientWidth || 600) / 880), z = Math.max(s, .5), bodem = 40 + 312 * z, [B, H] = doek(svg, bodem + 48), Hb = window.Helder.bordje, X = q => B / 2 + (q - 440) * s, Y = q => bodem + (q - 352) * z;
    const g = (t, x, y) => `<g transform="translate(${f1(X(x))} ${f1(Y(y))}) scale(${f1(z * 100) / 100})">${t}</g>`;
    let t = pad(`M${f1(X(20))} ${f1(Y(352))}V${f1(Y(40))}H${f1(X(860))}V${f1(Y(352))}Z`, '#eef2ff', 12, '#8d93b5');
    t += g(vak(-32, -20, 64, 60, '#8d93b5', 6) + rond(0, 0, 14, K.stip) + rond(-6, -6, 5, '#fff') + pad('M-46 40H46', 'none', 8, '#5b5478'), 110, 306);
    t += g(vak(-46, -30, 92, 60, K.golf, 10) + rond(0, 0, 21, '#fff') + pad('M0 4L12 -13', 'none', 4, K.inkt) + vak(-88, -10, 44, 20, '#b9c9ff', 8), 262, 288) + g(pad('M0 0C24 -60 70 -120 118 -130', 'none', 4, K.inkt), 300, 270);
    const om = kies >= 2 ? 34 : 0; t += g(pad('M0 -8V0H80V188', 'none', 9, '#8d93b5') + `<g transform="rotate(${om} 0 0)">` + pad('M0 0L-6 92', 'none', 9, '#c98a45') + vak(-40, 84, 66, 34, K.inkt, 6) + '</g>', 440, 156);
    t += g(kies >= 3 ? pad('M-26 52L-20 24L-8 34L2 18L14 36L24 26L28 52Z', '#c8f7a6', 4, K.inkt) + pad('M-60 54Q0 40 66 54Z', '#9fe66b') : pad('M-12 -34H12V-12L30 20V44Q30 52 22 52H-22Q-30 52 -30 44V20L-12 -12Z', '#fff', 4, K.inkt) + pad('M-24 18H24L28 24V42Q28 50 20 50H-20Q-28 50 -28 42V24Z', '#9fe66b') + vak(-14, -44, 28, 12, '#c98a45', 3), 424, 300);
    // de kat, zittend, van opzij
    t += g(pad('M70 60C120 60 128 6 104 -22C98 -30 90 -24 96 -14C110 12 98 34 74 34', K.energie) + pad('M-30 62C-34 20 -28 -22 6 -40C50 -34 84 6 84 62Z', K.energie) + pad('M-22 62L-20 14H0L-2 62Z', '#ffa437') + pad('M-46 -78L-42 -112L-20 -94H8L28 -112L34 -78C36 -48 18 -32 -6 -32C-32 -32 -48 -50 -46 -78Z', '#ffa437') + (kies >= 4 ? pad('M-30 -70L-18 -62M-30 -62L-18 -70M6 -70L18 -62M6 -62L18 -70', 'none', 4, K.inkt) : pad('M-30 -66Q-24 -74 -18 -66M6 -66Q12 -74 18 -66', 'none', 4, K.inkt)) + pad('M-10 -54H-2L-6 -49Z', K.inkt) + pad('M36 -20Q52 -10 58 8M30 0Q46 10 50 26', 'none', 6, '#d96f00'), 690, 288);
    const maat = smal ? 15 : 16, nm = i => smal ? '' : D[i][0], P = [[110, 214], [262, 214], [540, 96], [360, 212], [780, 128]], N = [[110, 288], [262, 262], [444, 176], [408, 268], [716, 190]]; t += P.map((p, i) => Hb({ x: X(p[0]) - (smal ? 0 : 20), y: Y(p[1]), n: i + 1, naam: nm(i), naar: [X(N[i][0]), Y(N[i][1])], maat, aan: i === kies })).join('');
    svg.innerHTML = t; $('kist-tekst').textContent = D[kies][1]; $('kist-lijst').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === kies));
  }
  $('kist-lijst').innerHTML = D.map((d, i) => `<button type="button" data-n="${i}"><b>${i + 1}</b>${d[0]}</button>`).join('');
  $('kist-lijst').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) { kies = +b.dataset.n; kist(); } }); $('p-kist').addEventListener('click', e => { const b = e.target.closest('[data-cijfer]'); if (b) { kies = b.dataset.cijfer - 1; kist(); } }); bijMaat(kist);
})();
