/* De rekenmodellen: kansen, kosten en controle. Elke schuif zet een grootheid uit de formule die er op de pagina bij staat.
   Alles rekent in de browser, er draait geen AI mee. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), w = id => Number($(id).value);
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  // een kans als percentage, met meer cijfers als hij klein is of vlak onder 1 ligt
  const pct = k => { const p = k * 100; return (p === 0 ? '0' : p < 0.01 ? 'minder dan 0,01' : p > 99.95 && p < 100 ? 'meer dan 99,9' : nl(p, p < 0.1 ? 2 : p < 10 || p > 99 ? 1 : 0)) + ' procent'; };
  const zet = (id, tekst) => { $(id).textContent = tekst; };
  const balk = (naam, waarde, deel) => '<p>' + naam + ' <b>' + waarde + '</b></p><div class="baan"><span class="paars" style="width:' + deel * 100 + '%"></span></div>';
  const PAARS = '#6a35c9', ROOD = '#d92b52', GROEN = '#1b8a53', LIJN = '#cfc3e8';

  /* ---------- een grafiek op ware grootte, zodat de letters overal leesbaar blijven ---------- */
  // lijnen: [{ f, kleur, streep, naam }], punt: [x, y], x en y: [van, tot], xs en ys: [[waarde, tekst]]
  function grafiek(id, { x, y, xs, ys, titel, asx, lijnen, punt, staven = '' }) {
    const svg = $(id), B = svg.clientWidth;
    if (!B) return; // het blok is nog dicht
    const H = 230, L = 58, R = 18, O = 42, T = 34;
    const X = v => L + (v - x[0]) / (x[1] - x[0]) * (B - L - R), Y = v => H - O - (Math.min(Math.max(v, y[0]), y[1]) - y[0]) / (y[1] - y[0]) * (H - O - T);
    svg.setAttribute('viewBox', '0 0 ' + B + ' ' + H);
    const pad = f => Array.from({ length: 121 }, (_, i) => { const v = x[0] + (x[1] - x[0]) * i / 120; return (i ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(f(v)).toFixed(1); }).join('');
    svg.innerHTML = '<text x="12" y="20">' + titel + '</text>'
      + ys.map(([v, t]) => '<path d="M' + L + ' ' + Y(v) + 'H' + (B - R) + '" stroke="' + LIJN + '"/><text x="' + (L - 8) + '" y="' + (Y(v) + 5) + '" text-anchor="end">' + t + '</text>').join('')
      + xs.map(([v, t]) => '<text x="' + X(v) + '" y="' + (H - O + 18) + '" text-anchor="' + (v === x[1] ? 'end' : 'middle') + '">' + t + '</text>').join('')
      + '<text x="' + (B - R) + '" y="' + (H - 6) + '" text-anchor="end">' + asx + '</text>'
      + (staven ? staven(X, Y) : '')
      + lijnen.map(l => '<path d="' + pad(l.f) + '" fill="none" stroke="' + l.kleur + '" stroke-width="3.5" stroke-linejoin="round"' + (l.streep ? ' stroke-dasharray="8 6"' : '') + '/>').join('')
      + (punt ? '<circle cx="' + X(punt[0]) + '" cy="' + Y(punt[1]) + '" r="8" fill="#ffd034" stroke="#28164a" stroke-width="2.5"/>' : '');
  }
  const PROCENT = [[0, '0%'], [0.5, '50%'], [1, '100%']];
  const legenda = lijst => lijst.map(([t, k], i) => '<tspan style="fill:' + k + '"' + (i ? ' dx="16"' : '') + '>' + t + '</tspan>').join('');

  /* ---------- CLAUDE.md: alle regels tegelijk ---------- */
  function regels() {
    const p = w('r-p') / 100, n = w('r-n'), alle = Math.pow(p, n);
    zet('o-r-p', nl(p * 100, 1) + ' procent'); zet('o-r-n', n);
    grafiek('g-regels', { x: [1, 500], y: [0, 1], xs: [[1, '1'], [250, '250'], [500, '500']], ys: PROCENT, titel: 'Kans dat alles wordt opgevolgd', asx: 'aantal instructies', lijnen: [{ f: v => Math.pow(p, v), kleur: PAARS }], punt: [n, alle] });
    zet('r-tekst', 'Kans dat alle ' + n + ' worden opgevolgd: ' + pct(alle) + '. Gemiddeld worden er ' + nl(n * (1 - p), 1) + ' overgeslagen.');
  }

  /* ---------- prompt injection: herhaald proberen ---------- */
  function aanval() {
    const q = Math.pow(10, w('a-q')), n = w('a-n');
    zet('o-a-q', pct(q)); zet('o-a-n', nl(n));
    zet('a-tekst2', 'Kans dat minstens één poging slaagt: ' + pct(1 - Math.pow(1 - q, n)) + '. De kans is 50 procent na ongeveer ' + nl(Math.ceil(Math.log(0.5) / Math.log(1 - q))) + ' pogingen.');
  }

  /* ---------- subagents: het beste aantal ---------- */
  const U = 2; // instructie per subagent, zoals in het proefje erboven
  function verdeling() {
    const n = w('t-n'), s = w('t-s'), T = k => n / k + U + s * k, k = Math.sqrt(n / s);
    const heel = [Math.max(1, Math.floor(k)), Math.ceil(k)].sort((a, b) => T(a) - T(b))[0], top = Math.max(T(1), T(40)), stap = top > 200 ? 200 : top > 60 ? 50 : 20;
    zet('o-t-n', n); zet('o-t-s', nl(s, 1));
    grafiek('g-sub', { x: [1, 40], y: [0, top], xs: [[1, '1'], [10, '10'], [20, '20'], [30, '30'], [40, '40']], ys: Array.from({ length: Math.floor(top / stap) + 1 }, (_, i) => [i * stap, i * stap]), titel: 'Doorlooptijd', asx: 'aantal subagents', lijnen: [{ f: T, kleur: GROEN }], punt: [heel, T(heel)] });
    zet('t-tekst', 'Het optimum ligt bij ' + heel + (heel === 1 ? ' subagent' : ' subagents') + ' (berekend: ' + nl(k, 1) + '). De doorlooptijd is dan ' + nl(T(heel), 1) + ', tegen ' + n + ' zonder uitbesteden.' + (T(heel) >= n ? ' Zelf lezen is hier dus sneller.' : ''));
  }

  /* ---------- hooks: de regel van drie ---------- */
  const grens = n => 1 - Math.pow(0.05, 1 / n);
  function drie() {
    const n = w('d-n');
    zet('o-d-n', nl(n));
    grafiek('g-drie', { x: [5, 1000], y: [0, 0.45], xs: [[5, '5'], [250, '250'], [500, '500'], [750, '750'], [1000, '1.000']], ys: [[0, '0%'], [0.2, '20%'], [0.4, '40%']], titel: 'Bovengrens van de foutkans', asx: 'foutloze pogingen', lijnen: [{ f: grens, kleur: ROOD }], punt: [n, grens(n)] });
    zet('d-tekst', 'Na ' + nl(n) + ' foutloze pogingen kan de foutkans nog ' + pct(grens(n)) + ' zijn. Bij zo\'n kans gaat het in 52 berichten in ' + pct(1 - Math.pow(1 - grens(n), 52)) + ' van de gevallen minstens één keer mis.');
  }

  /* ---------- het model: een token trekken ---------- */
  // [tekst, score z]; de scores zijn een voorbeeld
  const ZONDER = [['dinsdag', 2.2], ['donderdag', 1.9], ['woensdag', 1.5], ['maandag', 1.1], ['vrijdag', 0.3]];
  const MET = [['dinsdag', 7], ['donderdag', 1.9], ['woensdag', 1.5], ['maandag', 1.1], ['vrijdag', 0.3]];
  const softmax = (z, T) => { const top = Math.max(...z), e = z.map(v => Math.exp((v - top) / T)), som = e.reduce((a, b) => a + b); return e.map(v => v / som); };
  let tel = [0, 0, 0, 0, 0], laatste = '';
  function trekking() {
    const lijst = $('trek-bron').checked ? MET : ZONDER, k = softmax(lijst.map(q => q[1]), 1), n = tel.reduce((a, b) => a + b);
    $('trek-balken').innerHTML = lijst.map((q, i) => balk(q[0], nl(k[i] * 100) + '%' + (n ? ', getrokken: ' + tel[i] : ''), k[i])).join('');
    zet('trek-laatste', laatste || '…');
    const soorten = tel.filter(Boolean).length;
    zet('trek-tekst', !n ? 'De balken tonen de kans op elk vervolg.'
      : $('trek-bron').checked ? 'Met de bron in de context is er vrijwel één antwoord over. De kans op een ander woord is klein, maar niet nul.'
      : n < 5 ? 'Het antwoord klinkt stellig. Aan de zin zie je niet dat het een gok was.'
      : n + ' keer dezelfde zin, ' + soorten + ' verschillende dagen. Geen enkele poging meldt dat de datum ontbrak.');
  }
  function trek(keer) {
    const lijst = $('trek-bron').checked ? MET : ZONDER, k = softmax(lijst.map(q => q[1]), 1);
    for (let i = 0; i < keer; i++) {
      let r = Math.random(), j = 0;
      while (j < 4 && (r -= k[j]) > 0) j++;
      tel[j]++; laatste = lijst[j][0];
    }
    trekking();
  }
  const wisTrek = () => { tel = [0, 0, 0, 0, 0]; laatste = ''; trekking(); };
  $('trek-een').addEventListener('click', () => trek(1));
  $('trek-twintig').addEventListener('click', () => trek(20));
  $('trek-wis').addEventListener('click', wisTrek);
  $('trek-bron').addEventListener('change', wisTrek);

  function temperatuur() {
    const T = w('temp'), k = softmax(ZONDER.map(q => q[1]), T), bits = -k.reduce((s, p) => s + (p > 0 ? p * Math.log2(p) : 0), 0);
    zet('o-temp', nl(T, 1));
    $('temp-balken').innerHTML = ZONDER.map((q, i) => balk(q[0] + ' (z = ' + nl(q[1], 1) + ')', nl(k[i] * 100, 1) + '%', k[i])).join('');
    zet('temp-tekst', 'Onzekerheid (entropie): ' + nl(bits, 2) + ' bits, van hooguit ' + nl(Math.log2(5), 2) + '. ' + (T < 0.5 ? 'Bijna altijd hetzelfde woord.' : T > 2 ? 'De scores doen er nauwelijks nog toe.' : 'De scores bepalen de verhouding, het toeval de keuze.'));
  }

  /* ---------- context: waar het antwoord staat ---------- */
  function midden() { // Liu e.a. 2024, tabel G.2, GPT-3.5-Turbo (0613), 20 documenten
    const M = [[1, 0.758], [5, 0.572], [10, 0.538], [15, 0.554], [20, 0.632]];
    grafiek('g-midden', { x: [-0.5, 21.5], y: [0, 0.8], xs: M.map(([v]) => [v, v]), ys: [[0, '0%'], [0.4, '40%'], [0.8, '80%']], titel: 'Goede antwoorden', asx: 'plaats van het juiste document',
      staven: (X, Y) => M.map(([v, k]) => '<rect x="' + (X(v) - 16) + '" y="' + Y(k) + '" width="32" height="' + (Y(0) - Y(k)) + '" rx="4" fill="#f58ac4"/><text x="' + X(v) + '" y="' + (Y(0) - 12) + '" text-anchor="middle">' + nl(k * 100) + '</text>').join(''),
      lijnen: [{ f: () => 0.561, kleur: ROOD, streep: true }] });
  }

  /* ---------- context: een lang gesprek ---------- */
  const S = 7000, PRIJS = 4 / 1e6, LEES = 0.05, SCHRIJF = 1.25; // Opus 5.6, platform.claude.com, 24 december 2026
  const zonder = (b, d) => (b * S + d * b * (b + 1) / 2) * PRIJS;
  // elke beurt leest het vorige gesprek uit de cache en slaat alleen het nieuwe deel op
  const metCache = (b, d) => ((S + b * d) * SCHRIJF + ((b - 1) * S + d * b * (b - 1) / 2) * LEES) * PRIJS;
  function beurten() {
    const b = w('b-b'), d = w('b-d'), top = zonder(200, d), bedrag = v => '$ ' + nl(v, 2), rond = Math.pow(10, Math.floor(Math.log10(top))), stap = top / rond > 5 ? 2 * rond : top / rond > 2 ? rond : rond / 2;
    zet('o-b-b', b); zet('o-b-d', nl(d));
    grafiek('g-beurt', { x: [1, 200], y: [0, top], xs: [[1, '1'], [50, '50'], [100, '100'], [150, '150'], [200, '200']], ys: Array.from({ length: Math.floor(top / stap) + 1 }, (_, i) => [i * stap, '$ ' + nl(i * stap, stap < 1 ? 1 : 0)]), titel: legenda([['zonder cache', ROOD], ['met cache', GROEN]]), asx: 'beurten', lijnen: [{ f: v => zonder(v, d), kleur: ROOD }, { f: v => metCache(v, d), kleur: GROEN }], punt: [b, zonder(b, d)] });
    zet('b-tekst', 'Na ' + b + (b === 1 ? ' beurt' : ' beurten') + ' is er ' + nl(b * S + d * b * (b + 1) / 2) + ' tokens gelezen. Zonder cache kost dat ' + bedrag(zonder(b, d)) + ', met cache ' + bedrag(metCache(b, d)) + '.' + (S + b * d > 1e6 ? ' In werkelijkheid was het gesprek al samengevat: het past niet meer in een miljoen tokens.' : ''));
  }

  /* ---------- toestemming: Bayes ---------- */
  function bayes() {
    const b = Math.pow(10, w('y-b')), g = w('y-g') / 100, v = w('y-v') / 100, echt = g * b, vals = v * (1 - b), ppv = echt / (echt + vals);
    zet('o-y-b', '1 op ' + nl(Math.round(1 / b))); zet('o-y-g', nl(g * 100) + ' procent'); zet('o-y-v', nl(v * 100, 1) + ' procent');
    const per = n => nl(n * 1e5, n * 1e5 < 10 ? 1 : 0), top = Math.max(echt, vals);
    $('y-balken').innerHTML = balk('Terecht alarm, per 100.000 stappen', per(echt), echt / top) + balk('Vals alarm, per 100.000 stappen', per(vals), vals / top);
    zet('y-tekst', 'Van alle alarmen is ' + pct(ppv) + ' terecht. Per 100.000 stappen glippen er ' + per(b * (1 - g)) + ' gevaarlijke door.');
  }

  /* ---------- controle: de lus ---------- */
  const P = 0.7, G = (s, r) => { let som = 0; for (let i = 0; i <= r; i++) som += Math.pow((1 - P) * s, i); return P * som; };
  function lus() {
    const s = w('v-s') / 100, r = w('v-r'), goed = G(s, r), n = Math.round(goed * 100);
    zet('o-v-s', nl(s * 100) + ' van de 100 fouten'); zet('o-v-r', r ? 'hooguit ' + r : 'geen');
    $('v-stippen').innerHTML = '<i></i>'.repeat(n) + '<i class="mis"></i>'.repeat(100 - n);
    zet('v-tekst', 'Gemiddeld kloppen ' + n + ' van de 100 berichten. ' + (!r ? 'Zonder nieuwe poging verandert de controle niets aan het resultaat.' : !s ? 'Een controle die niets vindt, levert ook niets op.'
      : s === 1 ? 'Alleen als elke fout wordt gevonden, komt 100 in zicht.' : 'Meer pogingen helpen tot ongeveer ' + nl(P / (1 - (1 - P) * s) * 100) + '. Daarna telt alleen een betere controle.'));
    const KL = [[0.5, '#dc6414'], [0.9, PAARS], [1, GROEN]];
    grafiek('g-lus', { x: [-0.3, 5.3], y: [0.6, 1], xs: [0, 1, 2, 3, 4, 5].map(v => [v, v]), ys: [[0.6, '60%'], [0.8, '80%'], [1, '100%']], titel: legenda(KL.map(([q, k]) => ['s = ' + nl(q, 1), k])), asx: 'nieuwe pogingen', lijnen: [],
      staven: (X, Y) => KL.map(([q, k]) => { const pt = [0, 1, 2, 3, 4, 5].map(i => [X(i), Y(G(q, i))]); return '<path d="M' + pt.map(a => a.join(' ')).join('L') + '" fill="none" stroke="' + k + '" stroke-width="3"/>' + pt.map(a => '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="5" fill="' + k + '"/>').join(''); }).join('') });
  }

  const KOPPEL = [[regels, 'r-p', 'r-n'], [aanval, 'a-q', 'a-n'], [verdeling, 't-n', 't-s'], [drie, 'd-n'], [temperatuur, 'temp'], [beurten, 'b-b', 'b-d'], [bayes, 'y-b', 'y-g', 'y-v'], [lus, 'v-s', 'v-r']];
  KOPPEL.forEach(([f, ...ids]) => ids.forEach(id => $(id).addEventListener('input', f)));
  const teken = () => { KOPPEL.forEach(([f]) => f()); midden(); };
  // na het openen van een onderdeel of uitklapblok is er pas een breedte om op te tekenen
  document.addEventListener('onderdeel', teken);
  addEventListener('resize', teken);
  trekking(); teken();
})();
