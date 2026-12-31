/* De stem: een doorsnede van het strottenhoofd en vier manieren om er geluid mee te maken. De klank is een grof rekenmodel van bron en klankkast,
   de tekening volgt de indeling uit het onderzoek dat in de verdieping staat. */
(function () {
  'use strict';
  const { $, keuze, stil } = window.Ger, Sp = window.Speler, M = window.Motor, SR = 44100;
  const STEM = {
    zing: ['Zingen', 'De stemplooien raken elkaar tientallen tot honderden keren per seconde, heel regelmatig. De valse stemplooien erboven staan wijd open en doen niets.', 196, [560, 900, 2500, 3200], 0, 0.02],
    rauw: ['Rauw zingen', 'De stemplooien zingen gewoon door, maar de valse stemplooien komen dichterbij en gaan af en toe meetrillen. Zo klinken Lemmy van Motörhead en Brian Johnson van AC/DC.', 196, [600, 1050, 2500, 3200], 0.55, 0.12],
    grunt: ['Grunt', 'De valse stemplooien trillen nu zelf, traag en zwaar. Het strottenhoofd zakt en de mond wordt een grote holte. Je hoort een toon die lager is dan de zanger kan zingen.', 98, [380, 760, 2100, 2900], 0.95, 0.3],
    gil: ['Blackmetalgil', 'Het strottenhoofd gaat omhoog, de keel wordt nauw. De trilling wordt onregelmatig: er is bijna geen toon meer, vooral ruis.', 330, [900, 1700, 3100, 4200], 0.5, 0.95]
  };
  let k = 'zing';
  function klank() {
    const [, , f0, form, vals, ruis] = STEM[k], n = Math.round(SR * 1.7), x = new Float32Array(n), r = M.rng(5); let f = 0, sub = 0, jit = 0, lp = 0;
    for (let i = 0; i < n; i++) { const t = i / SR; jit += 0.002 * ((r() * 2 - 1) - jit); const vib = k === 'zing' ? 0.012 * Math.sin(2 * Math.PI * 5.4 * t) * Math.min(1, t * 2) : 0; f += f0 * (1 + vib + jit * (vals + ruis) * 14) / SR; sub += f0 / (k === 'grunt' ? 2 : 3) * (1 + jit * 20 * vals) / SR; const p = f % 1, puls = p < 0.6 ? Math.sin(Math.PI * p / 0.6) ** 2 : 0, h = 0.5 + 0.5 * Math.cos(2 * Math.PI * sub), dicht = 1 - vals * (1 - h ** 2.2), wit = r() * 2 - 1; const bron = puls * (1 - ruis * 0.75) + wit * ruis * 0.6 * (0.35 + puls); const d = bron * dicht; x[i] = (d - lp) * Math.min(1, t * 9) * Math.min(1, (n - i) / 9000); lp = d; }
    const uit = new Float32Array(n); form.forEach((F, i) => { const y = x.slice(); M.biquad(y, 'band', F, k === 'zing' ? 9 : 5); const a = [1, 0.75, 0.42, 0.3][i]; for (let j = 0; j < n; j++) uit[j] += y[j] * a; }); if (k !== 'zing') for (let j = 0; j < n; j++) uit[j] = Math.tanh(uit[j] * 6) / 6; return M.niveau(uit, 0.13);
  }
  function plaat() {
    const v = STEM[k][4], open = k === 'zing' ? 62 : k === 'rauw' ? 34 : k === 'grunt' ? 10 : 16, hoog = k === 'grunt' ? 14 : k === 'gil' ? -16 : 0, tril = !stil && Sp.nu && Sp.nu.sleutel === 'grunt', L = (x, y, n, t, nx, ny) => `<path d="M${x} ${y}L${nx} ${ny}" stroke="#141b33" stroke-width="2"/><circle cx="${nx}" cy="${ny}" r="4" fill="#141b33"/><circle cx="${x}" cy="${y}" r="14" fill="#141b33"/><text x="${x}" y="${y + 5.5}" text-anchor="middle" style="font-size:16px;font-weight:600;fill:#fff">${n}</text>`;
    const kant = s => { const X = a => 210 + s * a, w = open / 2; return `<path d="M${X(150)} ${40 + hoog}C${X(120)} ${90 + hoog} ${X(110)} ${120 + hoog} ${X(104)} ${150 + hoog}L${X(104)} ${250 + hoog}C${X(100)} ${290 + hoog} ${X(66)} ${300 + hoog} ${X(64)} 340V410H${X(190)}V${40 + hoog}Z" fill="#ffd2c2"/><path class="${tril && v > 0.4 ? 'trilt' : ''}" d="M${X(108)} ${148 + hoog}C${X(70)} ${140 + hoog} ${X(w + 6)} ${160 + hoog} ${X(w)} ${180 + hoog}C${X(w + 4)} ${200 + hoog} ${X(70)} ${204 + hoog} ${X(108)} ${200 + hoog}Z" fill="#ff9a4d"/><path class="${tril ? 'trilt snel' : ''}" d="M${X(108)} ${216 + hoog}C${X(70)} ${214 + hoog} ${X(18)} ${218 + hoog} ${X(4)} ${226 + hoog}C${X(8)} ${246 + hoog} ${X(50)} ${276 + hoog} ${X(92)} ${290 + hoog}L${X(108)} ${270 + hoog}Z" fill="#e8402a"/><rect x="${s > 0 ? X(112) : X(136)}" y="${150 + hoog}" width="24" height="62" rx="9" fill="#a9c4ea"/><rect x="${s > 0 ? X(104) : X(132)}" y="${262 + hoog}" width="28" height="36" rx="9" fill="#a9c4ea"/>`; };
    const lucht = k === 'zing' ? 3 : 5; $('p-keel').innerHTML = `<rect width="420" height="410" fill="#fff"/>` + kant(-1) + kant(1) + `<path d="M210 402V${316 + hoog}m-13 15l13 -17l13 17" fill="none" stroke="#2f6fd0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` + Array.from({ length: lucht }, (_, i) => `<path d="M${210 + (i - (lucht - 1) / 2) * 22} ${128 + hoog}q-8 -14 0 -28t0 -28" fill="none" stroke="#2f6fd0" stroke-width="${2 + v * 2.5}" stroke-linecap="round" ${STEM[k][5] > 0.2 ? 'stroke-dasharray="3 8"' : ''}/>`).join('') + L(44, 150, 1, '', 210 - open / 2 - 18, 180 + hoog) + L(44, 232, 2, '', 180, 236 + hoog) + L(376, 180, 3, '', 334, 182 + hoog) + L(376, 370, 4, '', 236, 372);
    $('grunt-tekst').textContent = STEM[k][1];
  }
  const hoor = () => { Sp.los(klank(), 'grunt', STEM[k][0]); };
  keuze($('grunt-keuze'), Object.entries(STEM).map(([a, [n]]) => [a, n]), a => { k = a; hoor(); plaat(); }, k); Sp.knop($('grunt-hoor'), () => 'grunt', hoor); Sp.op(plaat);
})();
