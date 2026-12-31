/* De noot die je versleept, de leesoefening en de pianobalk. */
(function () {
  'use strict';
  const N = window.Noten, S = window.Schrift, K = window.Klank, { $, getal } = S; let sl = 'g', plek = 3;
  const s = () => S.SLEUTEL[sl].onder + plek, octaaf = x => ['grote octaaf', 'kleine octaaf', 'eengestreepte octaaf', 'tweegestreepte octaaf', 'driegestreepte octaaf'][Math.floor(x / 7) - 2];
  const Y = 62, SP = 17, H = 200, el = $('p-sleep');
  function teken() {
    const b = S.svg(el, H), l = N.letter(s()), kl = N.KLEUR[l], x = b * 0.58, y = S.hoog(s(), sl, Y, SP), op = plek < 4;
    el.innerHTML = S.lijnen(0, b, Y, SP) + S.begin(8, Y, SP, { sleutel: sl })[0] + `<g class="sleep">` + S.hulp(x, s(), sl, Y, SP) + S.teken('vol', x - 0.59 * SP, y, SP, kl) + S.streep(x + (op ? 0.53 : -0.53) * SP, y, x + (op ? 0.53 : -0.53) * SP, y + (op ? -3.5 : 3.5) * SP, 2.2, kl) + '</g>' + `<text x="${x + 34}" y="${y + 9}" style="font-size:26px;font-weight:700;fill:${kl}">${N.LETTERS[l]}</text>`;
    const van = 41, tot = 84, eigen = N.wit(s()), klein = b < 560, a = klein ? Math.max(36, 12 * Math.floor((eigen - 5) / 12)) : van; S.klavier($('p-sleepklavier'), { van: a, tot: klein ? a + 17 : tot, aan: { [eigen]: { kleur: kl, tekst: N.LETTERS[l] } }, namen: false, h: 110 });
    $('o-stap').textContent = plek % 2 ? `ruimte` : 'lijn'; const buiten = plek < 0 || plek > 8;
    $('sleep-tekst').textContent = `Dit is de ${N.LETTERS[l].toLowerCase()} uit het ${octaaf(s())}, ${getal(N.hz(eigen), 1)} hertz.` + (eigen === 60 ? ' De centrale C, midden op de piano.' : buiten ? (plek === -1 || plek === 9 ? ' Hij ligt vlak buiten de balk en heeft nog geen hulplijntje nodig.' : ' Hij valt buiten de balk. Aan de korte hulplijntjes tel je af welke toon het is.') : { g: ' De solsleutel krult om de lijn van de g.', f: ' De twee punten van de fasleutel staan om de lijn van de f.', c: ' Het midden van de do-sleutel wijst de centrale C aan.' }[sl]);
    $('stap').value = plek;
  }
  const naar = p => { p = Math.max(-4, Math.min(12, p)); if (p === plek) return; plek = p; teken(); K.een(N.wit(s()), 0.5); };
  let sleep = false; const lees = e => { const r = el.getBoundingClientRect(); naar(Math.round((Y + 4 * SP - (e.clientY - r.top) * H / r.height) / (SP / 2))); };
  el.addEventListener('pointerdown', e => { sleep = true; el.setPointerCapture(e.pointerId); lees(e); }); el.addEventListener('pointermove', e => { if (sleep) lees(e); }); ['pointerup', 'pointercancel'].forEach(t => el.addEventListener(t, () => { sleep = false; }));
  $('stap').addEventListener('input', e => naar(+e.target.value));
  S.keuze($('sleutels'), { g: 'Solsleutel', f: 'Fasleutel', c: 'Do-sleutel' }, k => { sl = k; teken(); K.een(N.wit(s()), 0.5); }, sl); S.opnieuw(teken);

  const NIV = { makkelijk: ['Op de balk', 'g', 30, 38], ruim: ['Met hulplijnen', 'g', 26, 42], bas: ['Fasleutel', 'f', 18, 26] }; let niv = 'makkelijk', vraag = 32, goed = 0, totaal = 0, fout = 0;
  function oefen(kleur) { const b = S.svg($('p-lees'), 170), [, k] = NIV[niv], y = S.hoog(vraag, k, 52, 15), op = vraag < S.SLEUTEL[k].onder + 4, kl = kleur || S.INKT, x = b * 0.5; $('p-lees').innerHTML = S.lijnen(0, b, 52, 15) + S.begin(8, 52, 15, { sleutel: k })[0] + S.hulp(x, vraag, k, 52, 15) + S.teken('vol', x - 8.8, y, 15, kl) + S.streep(x + (op ? 8 : -8), y, x + (op ? 8 : -8), y + (op ? -52 : 52), 2, kl); S.klavier($('p-leesklavier'), { van: 60, tot: 71, h: 120, kies: antwoord, aan: kleur ? { [60 + N.rest(N.wit(vraag), 12)]: { kleur, tekst: N.LETTERS[N.letter(vraag)] } } : {} }); }
  const nieuw = () => { const [, , a, z] = NIV[niv]; let v; do v = a + Math.floor(Math.random() * (z - a + 1)); while (v === vraag); vraag = v; fout = 0; oefen(); };
  let wacht = 0;
  function antwoord(m) { if (wacht) return; const l = N.letter(vraag); if (m === 60 + N.rest(N.wit(vraag), 12)) { if (!fout) goed++; totaal++; K.een(N.wit(vraag), 0.7); oefen(N.KLEUR[l]); $('lees-tekst').textContent = `Ja, een ${N.LETTERS[l].toLowerCase()}. ${goed} van de ${totaal} in één keer goed.`; wacht = setTimeout(() => { wacht = 0; nieuw(); }, 1100); }
    else { fout++; const k = NIV[niv][1], w = S.SLEUTEL[k].op, d = vraag - w; $('lees-tekst').textContent = [1, 3, 6, 8, 10].includes(m - 60) ? 'Zonder kruis of mol is het altijd een witte toets.' : d === 0 ? `Nee. Deze staat precies op de lijn die de sleutel aanwijst: de ${k}.` : `Nee. Tel vanaf de ${k}, de lijn die de sleutel aanwijst: ${Math.abs(d)} ${Math.abs(d) === 1 ? 'plek' : 'plekken'} ${d > 0 ? 'omhoog' : 'omlaag'}. Lijnen en ruimtes tellen allebei.`; } }
  S.keuze($('leesniveau'), Object.fromEntries(Object.entries(NIV).map(([k, v]) => [k, v[0]])), k => { niv = k; clearTimeout(wacht); wacht = 0; nieuw(); $('lees-tekst').textContent = 'Klik op de toets die bij de noot hoort.'; }, niv);
  $('lees-tekst').textContent = 'Klik op de toets die bij de noot hoort.'; addEventListener('resize', () => oefen()); nieuw();

  S.opnieuw(() => { const g = $('p-groot'), b = S.svg(g, 250), sp = 13, y1 = 44, y2 = y1 + 6 * sp + 30; let h = S.lijnen(14, b - 2, y1, sp) + S.lijnen(14, b - 2, y2, sp) + S.begin(20, y1, sp, {})[0] + S.begin(20, y2, sp, { sleutel: 'f' })[0] + S.streep(14, y1, 14, y2 + 4 * sp, 2.5);
    const x0 = 86, w = (b - x0 - 24) / 14; for (let i = 0; i <= 14; i++) { const q = 21 + i, boven = q >= 28, x = x0 + i * w, k = N.KLEUR[N.letter(q)], tk = (sl, y) => S.hulp(x, q, sl, y, sp) + S.teken('vol', x - 0.59 * sp, S.hoog(q, sl, y, sp), sp, k); h += boven ? tk('g', y1) : ''; if (q <= 28) h += tk('f', y2); if (q === 28) h += S.streep(x, S.hoog(q, 'g', y1, sp) + 9, x, S.hoog(q, 'f', y2, sp) - 9, 2, k) + S.zeg('centrale C', x, y1 - 12, 15); } g.innerHTML = h; });
})();
