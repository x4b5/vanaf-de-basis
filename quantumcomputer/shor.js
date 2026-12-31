/* Shor: ordevinden met de quantumfouriertransformatie. De kansverdeling is exact uitgerekend voor een register van Q = 2^t waarden. */
(function () {
  'use strict';
  const T = window.Teken, { f1, reeks } = window.Helder, $ = id => document.getElementById(id);
  const ggd = (a, b) => b ? ggd(b, a % b) : a, machtMod = (a, e, m) => { let r = 1; for (let i = 0; i < e; i++) r = r * a % m; return r; };
  let N = 21, a = 2, r = 6, Q = 512, kans = [], gemeten = -1;
  const geschikt = m => Array.from({ length: m - 3 }, (_, i) => i + 2).filter(x => ggd(x, m) === 1);
  const orde = () => { let j = 1, v = a % N; while (v !== 1) { v = v * a % N; j++; } return j; };
  function reken() {
    r = orde(); Q = 2; while (Q < N * N) Q *= 2; kans = new Float64Array(Q);
    for (let s = 0; s < r; s++) { const M = Math.floor((Q - 1 - s) / r) + 1; for (let c = 0; c < Q; c++) { const h = Math.PI * r * c / Q, d = Math.sin(h), A = Math.abs(d) < 1e-9 ? M : Math.sin(M * h) / d; kans[c] += (A / Q) ** 2; } }
    gemeten = -1;
  }
  function stippen() {
    const [B, H] = T.doek($('s-rij'), 210), lang = 32, x = i => 40 + i / (lang - 1) * (B - 56), y = v => 170 - v / N * 145;
    $('s-rij').innerHTML = reeks(Math.ceil(lang / r), p => p % 2 ? '' : T.vak(x(p * r) - (x(1) - x(0)) / 2, 12, Math.min(r, lang - p * r) * (x(1) - x(0)), 160, T.OP[0], 4)) + T.pad(`M40 170H${B - 14}`, 'none', 1.5, T.STIL) + reeks(lang, i => T.rond(x(i), y(machtMod(a, i, N)), 5.5, T.OP[2])) + [0, 10, 20, 30].map(i => T.tekst(x(i), 190, i, 13)).join('') + T.tekst(B / 2, 206, 'x', 15, 'font-style="italic"') + T.tekst(32, y(1) + 4, '1', 13, 'text-anchor="end"') + T.tekst(32, y(N) + 10, N, 13, 'text-anchor="end"');
    $('s-reeks').textContent = Array.from({ length: Math.min(14, 2 * r + 1) }, (_, i) => machtMod(a, i, N)).join(', ') + ', …';
  }
  function spectrum() {
    const [B, H] = T.doek($('s-piek'), 220), top = Math.max(...kans), x = c => 14 + c / Q * (B - 28), y = p => 180 - p / top * 150;
    $('s-piek').innerHTML = (gemeten >= 0 ? T.vak(x(gemeten) - 9, 6, 18, 180, T.GEEL, 6) : '') + T.pad(`M14 180H${B - 14}`, 'none', 1.5, T.STIL) + Array.from(kans, (p, c) => p > top / 400 ? T.pad(`M${f1(x(c))} 180V${f1(y(p))}`, 'none', 2.6, T.NEER[2]) : '').join('') + [0, Q / 4, Q / 2, 3 * Q / 4].map(c => T.tekst(Math.max(18, x(c)), 200, c, 13)).join('') + T.tekst(B - 12, 200, Q, 13, 'text-anchor="end"') + T.tekst(B / 2, 217, 'gemeten getal', 14);
  }
  function kettingbreuk(c) { // convergenten van c/Q met noemer kleiner dan N
    let t = c, m = Q, h0 = 0, h1 = 1, k0 = 1, k1 = 0; const uit = [];
    while (m) { const q = Math.floor(t / m);[t, m] = [m, t - q * m];[h0, h1] = [h1, q * h1 + h0];[k0, k1] = [k1, q * k1 + k0]; if (k1 >= N) break; uit.push([h1, k1]); }
    return uit;
  }
  const PECH = 'Uit deze meting is de lengte van de herhaling niet af te leiden. De uitkomst is deels toeval, dus soms heb je een paar metingen nodig. Meet opnieuw.', ANDER = `De lengte van de herhaling is gevonden, maar met de machten van dit getal kun je de factoren er niet uit afleiden. Kies hierboven machten van een ander getal en meet opnieuw.`;
  function meet() {
    let u = Math.random(), c = 0; while (c < Q - 1 && (u -= kans[c]) > 0) c++; gemeten = c; spectrum();
    const b = kettingbreuk(c); let [s, q] = b[b.length - 1], t = `<li>Gemeten: c = <b>${c}</b>, dus c/Q = ${c}/${Q} = ${T.vast(c / Q, 4)}.</li>`;
    if (c === 0) return zet(t + '<li>Hier zit geen informatie over <i>r</i> in. Dat gebeurt met kans 1/<i>r</i>. Meet opnieuw.</li>', 'nee', PECH);
    t += `<li>De kettingbreuk geeft de beste breuk met noemer onder ${N}: <b>${s}/${q}</b>. Kandidaat: r = ${q}.</li>`;
    if (machtMod(a, q, N) !== 1) return zet(t + `<li>Controle: ${a}<sup>${q}</sup> mod ${N} = ${machtMod(a, q, N)}, niet 1. ${r % q === 0 ? `De echte orde is een veelvoud van ${q}: teller en noemer hadden een deler gemeen.` : 'Deze meting lag naast een piek.'} Meet opnieuw.</li>`, 'nee', PECH);
    for (let k = 1; k < q; k++) if (q % k === 0 && machtMod(a, k, N) === 1) { t += `<li>${q} is een veelvoud van de echte orde: ook ${a}<sup>${k}</sup> mod ${N} = 1. Dus r = ${k}.</li>`; q = k; break; }
    t += `<li>Controle: ${a}<sup>${q}</sup> mod ${N} = 1. De orde is gevonden.</li>`;
    if (q % 2) return zet(t + `<li>Maar ${q} is oneven, en we hebben ${a}<sup>r/2</sup> nodig. Kies een ander grondtal a.</li>`, 'nee', ANDER);
    const w = machtMod(a, q / 2, N), f = ggd(w - 1, N), g = ggd(w + 1, N);
    if (w === N - 1) return zet(t + `<li>Maar ${a}<sup>${q / 2}</sup> mod ${N} = ${w} = N − 1. Dan levert de truc alleen 1 en N op. Kies een ander grondtal a.</li>`, 'nee', ANDER);
    zet(t + `<li>${a}<sup>${q / 2}</sup> mod ${N} = ${w}. De factoren: ggd(${w - 1}, ${N}) = <b>${f}</b> en ggd(${w + 1}, ${N}) = <b>${g}</b>.</li><li class="klaar">${N} = ${f} × ${N / f}</li>`, 'ja', `<b class="vondst">${N} = ${f} × ${N / f}</b> Uit deze meting volgt hoe lang de herhaling is, en daaruit volgen de factoren.`);
  }
  function zet(h, k, kort) { $('s-stappen').innerHTML = h; $('s-stappen').className = k; $('s-kort').innerHTML = kort; }
  function kies(nieuweN) {
    if (nieuweN) { N = nieuweN; $('s-a').innerHTML = geschikt(N).map(g => `<option>${g}</option>`).join(''); a = N === 21 ? 2 : N === 15 ? 7 : N === 33 ? 5 : 3; $('s-a').value = a; }
    document.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === N));
    reken(); stippen(); spectrum(); $('s-orde').innerHTML = `De resten herhalen zich elke <b>${r}</b> stappen. Rechts staan daarom <b>${r}</b> pieken op gelijke afstand.`; zet('<li>Nog niets gemeten.</li>', '', 'Nog niets gemeten.');
  }
  document.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => kies(+b.dataset.n)));
  $('s-a').addEventListener('change', () => { a = +$('s-a').value; kies(); }); $('s-meet').addEventListener('click', meet);
  addEventListener('resize', () => { stippen(); spectrum(); }); kies(21);
})();
