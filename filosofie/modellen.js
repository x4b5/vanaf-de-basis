/* De rekenmodellen in de uitklapblokken: Blocks opzoektabel, de toets van de voorspeller, twee schakelingen met hetzelfde antwoord,
   en het model van Schurger e.a. (2012) voor de bereidheidspotentiaal. */
(function () {
  'use strict';
  const { INKT, LICHT, CEL, CHIP, WIT, streep, vak, rond, tekst } = window.Teken, D = window.Denk;
  const $ = id => document.getElementById(id), smal = () => window.innerWidth <= 700;
  const komma = (x, n = 1) => x.toFixed(n).replace('.', ','), ROOD = '#c2256b', ZAND = '#ffe3bd';
  const macht = e => `10${[...String(e)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')}`;

  /* ---------- Blocks opzoektabel: N = 2^(H·n), op een schaal van machten van tien ---------- */
  const ATOMEN = 80;
  function tekenTabel() {
    const n = Number($('letters').value), H = Number($('bits').value) / 10, e = H * n * Math.log10(2), m = smal() ? 28 : 16, x = v => 20 + v / 600 * 720;
    $('o-letters').textContent = `${n} letters`; $('o-bits').textContent = `${komma(H)} bit`;
    $('tabel').innerHTML = vak(0, 0, 760, 190, ZAND, 14) + tekst(20, 34, 'regels in de tabel', m, 'font-weight="600"') + vak(20, 46, Math.max(4, x(e) - 20), 34, ROOD, 4) +
      tekst(20, 116, 'atomen in het zichtbare heelal', m, 'font-weight="600"') + vak(20, 128, x(ATOMEN) - 20, 34, CHIP, 4) + streep(`M${x(ATOMEN)} 42v42M${x(ATOMEN)} 124v42`, INKT, 2.5);
    const grens = Math.round(ATOMEN / Math.log10(2) / H);
    $('tabel-tekst').textContent = `De tabel krijgt ongeveer ${macht(Math.round(e))} regels. ${e > ATOMEN ? 'Dat is meer dan het aantal atomen in het zichtbare heelal' : 'Dat blijft onder het aantal atomen in het zichtbare heelal'}, naar schatting ${macht(ATOMEN)}. Bij deze keuze per letter ligt die grens rond ${grens} letters. Let op bij het vergelijken van de balken: elk stukje erbij betekent dat het aantal met een vast getal wordt vermenigvuldigd. Een balk die twee keer zo lang is, staat dus voor veel meer dan twee keer zoveel.`;
  }
  ['letters', 'bits'].forEach(id => $(id).addEventListener('input', tekenTabel));

  /* ---------- de toets: kans op minstens k treffers uit n bij kans 1/2 ---------- */
  function staart(k, n) {
    let ln = -n * Math.LN2, som = 0; // ln van C(n,0)/2^n
    for (let i = 0; i <= n; i++) { if (i >= k) som += Math.exp(ln); ln += Math.log((n - i) / (i + 1)); }
    return Math.min(1, som);
  }
  function toonToets() {
    const { n, k, wie } = D.raad || { n: 0 };
    if (!n) { $('raad-diep').textContent = 'Maak hierboven eerst een reeks keuzes. Hier verschijnt dan de berekening voor jouw reeks.'; return; }
    const P = staart(k, n), z = 1.96, p = k / n, mid = (p + z * z / 2 / n) / (1 + z * z / n), b = z / (1 + z * z / n) * Math.sqrt(p * (1 - p) / n + z * z / 4 / n / n);
    $('raad-diep').textContent = `${wie === 'munt' ? 'De munt' : 'Jouw reeks'}: ${k} treffers uit ${n}, dus ${komma(p * 100)} procent. Bij puur toeval komt minstens zo’n hoge score ${P < .0001 ? 'in minder dan 0,01 procent' : `in ${komma(P * 100, P < .01 ? 2 : 1)} procent`} van de reeksen voor. De onzekerheidsmarge (95 procent) loopt van ${Math.round((mid - b) * 100)} tot ${Math.round((mid + b) * 100)} procent. ${P < .05 ? 'Toeval is daarmee een slechte verklaring.' : 'Toeval is daarmee niet uitgesloten.'}`;
  }
  window.addEventListener('raad', toonToets);

  /* ---------- pariteit, met een lus en uitgevouwen ---------- */
  const bits = [1, 0, 1, 1];
  function tekenVouw() {
    const m = smal() ? 27 : 16, mid = 'text-anchor="middle"', na = bits.map((_, i) => bits.slice(0, i + 1).reduce((a, b) => a ^ b, 0)), uit = na[3];
    const bol = (x, y, v, kl) => rond(x, y, 25, INKT) + rond(x, y, 21, v ? LICHT : kl) + tekst(x, y + 8, v, 23, mid + ' font-weight="600"');
    let s = vak(0, 0, 760, 158, ZAND, 14) + vak(0, 172, 760, 158, '#c8f3ea', 14);
    s += tekst(20, 34, 'Met terugkoppeling', m, 'font-weight="600"') + tekst(20, 206, 'Uitgevouwen', m, 'font-weight="600"');
    // boven: de bits komen na elkaar binnen bij één element dat zijn vorige uitkomst terugkrijgt
    s += [...bits].reverse().map((b, i) => vak(60 + i * 62, 82, 46, 46, WIT, 6) + tekst(83 + i * 62, 113, b, 23, mid)).join('') + streep('M306 105h108M402 93l14 12l-14 12') + streep('M462 84q34 -58 -20 -58q-54 0 -22 56M424 66l-4 17l-15 -8', ROOD, 4) + bol(442, 105, uit, CEL) + streep('M470 105h150M608 93l14 12l-14 12') + bol(652, 105, uit, WIT);
    // onder: voor elke bit een eigen element, signalen lopen alleen naar rechts
    s += bits.map((b, i) => { const x = 100 + i * 128; return vak(x - 21, 222, 42, 34, WIT, 6) + tekst(x, 247, b, 21, mid) + streep(`M${x} 258v14`) + (i < 3 ? streep(`M${x + 28} 298h68M${x + 86} 287l13 11l-13 11`) : streep(`M${x + 28} 298h${124}M${x + 141} 287l13 11l-13 11`)) + bol(x, 298, na[i], CHIP); }).join('') + bol(666, 298, uit, WIT);
    $('vouw').innerHTML = s;
    [...$('vouw-bits').children].forEach((k, i) => { k.textContent = `Bit ${i + 1}: ${bits[i]}`; k.setAttribute('aria-pressed', !!bits[i]); });
    const som = bits.reduce((a, b) => a + b, 0);
    $('vouw-tekst').textContent = `De invoer ${bits.join('')} bevat ${som === 1 ? 'één één' : `${som} enen`}, dus beide schakelingen geven ${uit}. Dat geldt voor alle zestien mogelijke invoeren. De onderste heeft altijd Φ = 0, de bovenste kan volgens IIT een hogere waarde hebben.`;
  }
  $('vouw-bits').innerHTML = bits.map((_, i) => `<button type="button" data-i="${i}"></button>`).join('');
  $('vouw-bits').addEventListener('click', e => { const k = e.target.closest('[data-i]'); if (k) { bits[k.dataset.i] ^= 1; tekenVouw(); } });

  /* ---------- Schurger e.a. 2012: lekkende optelling met ruis ---------- */
  const I = .11, LEK = .5, C = .1, DT = .01, DREMPEL = .298, VOOR = 300, MAX = 5000;
  let zaad = 20121016;
  const toeval = () => { zaad = (zaad + 0x6D2B79F5) | 0; let t = Math.imul(zaad ^ zaad >>> 15, 1 | zaad); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const ruis = () => Math.sqrt(-2 * Math.log(1 - toeval())) * Math.cos(2 * Math.PI * toeval());
  let proeven = null, lijn = 'drempel';
  // Elke proef: de drie seconden tot de drempel, en drie seconden tot een willekeurig moment in dezelfde loop.
  function maakProeven() {
    proeven = { drempel: [], los: [] };
    while (proeven.drempel.length < 200) {
      const x = [0]; let v = 0;
      while (v < DREMPEL && x.length < MAX) { v += (I - LEK * v) * DT + C * ruis() * Math.sqrt(DT); x.push(v); }
      if (v < DREMPEL || x.length < VOOR + 300) continue; // begin overslaan: daar loopt het model nog warm
      proeven.drempel.push(x.slice(-VOOR - 1));
      const eind = VOOR + 200 + Math.floor(toeval() * (x.length - VOOR - 200));
      proeven.los.push(x.slice(eind - VOOR - 1, eind));
    }
  }
  function tekenRp() {
    if (!$('rp').closest('details').open) return;
    if (!proeven) maakProeven();
    const n = Number($('rp-n').value), set = proeven[lijn].slice(0, n), m = smal() ? 27 : 16, x = i => 40 + i / VOOR * 690, y = v => 226 - v * 520;
    const pad = r => r.map((v, i) => i % 3 ? '' : `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
    const gem = Array.from({ length: VOOR + 1 }, (_, i) => set.reduce((s, r) => s + r[i], 0) / n);
    let s = vak(0, 0, 760, 330, ZAND, 14) + `<path d="M40 ${y(DREMPEL)}H730" stroke="${INKT}" stroke-width="2.5" stroke-dasharray="6 7"/>` + tekst(44, y(DREMPEL) - 10, 'drempel', m);
    s += set.slice(0, 25).map(r => `<path d="${pad(r)}" fill="none" stroke="#8d5bb0" stroke-width="1.3" opacity=".4"/>`).join('') + streep(pad(gem), ROOD, 6) + streep('M730 50V282', INKT, 3);
    s += [3, 2, 1].map(t => tekst(x(VOOR - t * 100), 310, `−${t} s`, m, 'text-anchor="middle"')).join('') + tekst(740, 310, lijn === 'drempel' ? 'beweging' : 'moment', m, 'text-anchor="end" font-weight="600"');
    $('rp').innerHTML = s; $('o-rp-n').textContent = n;
    const stuk = (a, b) => gem.slice(a, b).reduce((p, q) => p + q, 0) / (b - a), van = stuk(0, 50), tot = stuk(VOOR - 20, VOOR + 1);
    $('rp-tekst').textContent = lijn === 'drempel' ? `Het gemiddelde (dikke lijn) klimt van ${komma(van, 2)} naar ${komma(tot, 2)}. ${n < 10 ? 'Bij zo weinig bewegingen overheerst de ruis nog.' : 'Dat lijkt op geleidelijke voorbereiding, terwijl er in het model alleen een constante duw en ruis zit.'}` : `Dezelfde reeksen, maar uitgelijnd op een willekeurig moment vóór de beweging. Het gemiddelde gaat van ${komma(van, 2)} naar ${komma(tot, 2)}. ${n < 40 ? 'Verhoog het aantal om de ruis te laten wegvallen.' : 'De steile klim is weg: die kwam door het uitlijnen op de drempel.'}`;
  }
  $('rp-n').addEventListener('input', tekenRp);
  D.groep($('rp-kies'), 'l', l => { lijn = l; tekenRp(); });

  const alles = () => { tekenTabel(); tekenVouw(); tekenRp(); };
  window.addEventListener('resize', alles);
  alles(); toonToets();
})();
