/* Ruis en foutcorrectie: de oppervlaktecode met een echte decoder, de schaalwet, temperatuur, het omslagpunt en de schattingen voor RSA. */
(function () {
  'use strict';
  const T = window.Teken, { f1, reeks } = window.Helder, $ = id => document.getElementById(id);

  /* ---- de geroteerde oppervlaktecode, alleen X-fouten ----
     Data-qubits op (rij, kolom). Een Z-controle (i, j) raakt de data-qubits (i..i+1, j..j+1). X-fouten kunnen alleen boven en onder ongezien weglopen. */
  const zVak = (i, j, d) => (i + j + 20) % 2 === 0 && i >= 0 && i < d - 1 && j >= -1 && j < d, xVak = (i, j, d) => (i + j + 20) % 2 === 1 && j >= 0 && j < d - 1 && i >= -1 && i < d;
  const controles = (d, f) => { const l = []; for (let i = -1; i < d; i++) for (let j = -1; j < d; j++) if (f(i, j, d)) l.push([i, j]); return l; };
  const raakt = ([i, j], d) => [[i, j], [i, j + 1], [i + 1, j], [i + 1, j + 1]].filter(([r, k]) => r >= 0 && k >= 0 && r < d && k < d).map(([r, k]) => r * d + k);
  const LIJST = {}; [3, 5, 7].forEach(d => { LIJST[d] = { z: controles(d, zVak).map(c => [c, raakt(c, d)]), x: controles(d, xVak).map(c => [c, raakt(c, d)]) }; });
  const syndroom = (f, d) => LIJST[d].z.filter(([, q]) => q.reduce((s, k) => s ^ f[k], 0)).map(([c]) => c);
  // minimale koppeling: elk defect gaat naar een ander defect of naar de dichtstbijzijnde rand
  function koppel(D, d) {
    const n = D.length, memo = new Map(), rand = ([i]) => Math.min(i + 1, d - 1 - i), af = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
    const los = m => {
      if (!m) return [0, null]; if (memo.has(m)) return memo.get(m);
      const e = 31 - Math.clz32(m & -m), rest = m & ~(1 << e); let b = [rand(D[e]) + los(rest)[0], [e, -1, rest]];
      for (let j = e + 1; j < n; j++) if (rest >> j & 1) { const r2 = rest & ~(1 << j), k = af(D[e], D[j]) + los(r2)[0]; if (k < b[0]) b = [k, [e, j, r2]]; }
      memo.set(m, b); return b;
    };
    const uit = []; let m = (1 << n) - 1; while (m) { const [e, j, r] = los(m)[1]; uit.push([e, j]); m = r; } return uit;
  }
  function pad(van, naar, d) {
    let [i, j] = van; const q = [];
    if (!naar) { const op = i + 1 <= d - 1 - i ? -1 : 1; while (i >= 0 && i < d - 1) { const s = j + 1 <= d - 1 ? 1 : -1; q.push((i + (op > 0 ? 1 : 0)) * d + j + (s > 0 ? 1 : 0)); i += op; j += s; } return q; }
    while (i !== naar[0] || j !== naar[1]) { const a = Math.sign(naar[0] - i) || (i + 1 < d - 1 ? 1 : -1), b = Math.sign(naar[1] - j) || (j + 1 <= d - 1 ? 1 : -1); q.push((i + (a > 0 ? 1 : 0)) * d + j + (b > 0 ? 1 : 0)); i += a; j += b; }
    return q;
  }
  function herstel(f, d) { const D = syndroom(f, d), q = []; koppel(D, d).forEach(([a, b]) => q.push(...pad(D[a], b < 0 ? null : D[b], d))); return q; }
  const logisch = (f, d) => { let s = 0; for (let k = 0; k < d; k++) s ^= f[k]; return s; };
  window.Code = { LIJST, syndroom, herstel, logisch };

  let d = 5, fout = Array(25).fill(0), correctie = [];
  function lap() {
    const svg = $('lap'), [B, H] = T.doek(svg, b => Math.min(b, 470)), m = Math.min(B, H) / (d + 1.1), x0 = (B - (d - 1) * m) / 2, y0 = (H - (d - 1) * m) / 2, X = j => x0 + j * m, Y = i => y0 + i * m, s = syndroom(fout, d);
    const vlak = ([i, j], vul, extra = '') => { const a = Math.max(0, i), b = Math.min(d - 1, i + 1), c = Math.max(0, j), e = Math.min(d - 1, j + 1); if (a === b) { const o = i < 0 ? 0 : 1; return `<path d="M${f1(X(c))} ${f1(Y(a))}A${f1(m / 2)} ${f1(m / 2)} 0 0 ${o ? 0 : 1} ${f1(X(e))} ${f1(Y(a))}Z" fill="${vul}" ${extra}/>`; } if (c === e) { const o = j < 0 ? 0 : 1; return `<path d="M${f1(X(c))} ${f1(Y(a))}A${f1(m / 2)} ${f1(m / 2)} 0 0 ${o ? 1 : 0} ${f1(X(c))} ${f1(Y(b))}Z" fill="${vul}" ${extra}/>`; } return T.vak(X(c), Y(a), X(e) - X(c), Y(b) - Y(a), vul, 0, extra); };
    let t = LIJST[d].x.map(([c]) => vlak(c, T.OP[0])).join('') + LIJST[d].z.map(([c]) => { const aan = s.some(v => v[0] === c[0] && v[1] === c[1]); return vlak(c, aan ? T.NEER[2] : T.NEER[0]) + (aan ? T.tekst(X(Math.max(-.22, Math.min(d - .78, c[1] + .5))), Y(c[0] + .5) + 6, '−1', 15, 'font-weight="700" style="fill:#fff;font-size:15px"') : ''); }).join('');
    t += fout.map((f, k) => { const i = Math.floor(k / d), j = k % d, c = correctie.includes(k); return `<g data-q="${k}" role="button" tabindex="0" aria-label="Data-qubit rij ${i + 1}, kolom ${j + 1}${f ? ', met fout' : ''}">` + T.rond(X(j), Y(i), 22, 'transparent') + T.rond(X(j), Y(i), Math.min(17, m * .24), f ? T.INKT : '#fff', 3, c ? T.PAD0 : T.INKT) + (f ? T.tekst(X(j), Y(i) + 6, 'X', 15, 'font-weight="800" style="fill:#fff;font-size:15px"') : '') + '</g>'; }).join('');
    svg.innerHTML = t;
    const n = fout.reduce((a, b) => a + b, 0), L = logisch(fout, d);
    $('lap-stand').textContent = n === 0 ? 'Geen fouten. Geen enkele controle slaat aan.' : s.length ? `${n} ${n === 1 ? 'fout' : 'fouten'}, ${s.length} ${s.length === 1 ? 'controle slaat' : 'controles slaan'} aan. De machine ziet alleen de controles, niet de fouten zelf.` : L ? `${n} fouten, en geen enkele controle slaat aan. De fouten lopen van boven naar onder: de opgeslagen informatie is ongemerkt omgeklapt.` : `${n} fouten die samen een gesloten lus vormen. Geen controle slaat aan, en dat hoeft ook niet: de opgeslagen informatie is onveranderd.`;
  }
  T.op($('lap'), e => { const g = e.target.closest('[data-q]'); if (!g) return; const k = +g.dataset.q; fout[k] ^= 1; correctie = []; lap(); $('lap').querySelector(`[data-q="${k}"]`).focus({ preventScroll: true }); });
  document.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { d = +b.dataset.d; document.querySelectorAll('[data-d]').forEach(q => q.setAttribute('aria-pressed', q === b)); fout = Array(d * d).fill(0); correctie = []; lap(); $('lap-tekst').textContent = `Een rooster van ${d * d} qubits met ${d * d - 1} controles.`; }));
  $('lap-ruis').addEventListener('click', () => { fout = fout.map(() => Math.random() < .1 ? 1 : 0); correctie = []; lap(); $('lap-tekst').textContent = 'Elke qubit kreeg 10% kans op een fout. Kun jij uit de controles afleiden waar ze zitten?'; });
  $('lap-herstel').addEventListener('click', () => { const s = syndroom(fout, d); if (!s.length) { $('lap-tekst').textContent = 'Er slaat geen controle aan, dus er is niets te herstellen.'; return; } correctie = herstel(fout, d); correctie.forEach(k => { fout[k] ^= 1; }); const L = logisch(fout, d); lap(); $('lap-tekst').textContent = L ? `Het herstel klapte ${correctie.length} ${correctie.length === 1 ? 'qubit' : 'qubits'} om (groene rand), maar dat waren de verkeerde. Er loopt nu een rij fouten van de bovenrand naar de onderrand. Geen controle merkt dat, en de opgeslagen informatie is veranderd.` : `Het herstel klapte ${correctie.length} ${correctie.length === 1 ? 'qubit' : 'qubits'} om (groene rand). De opgeslagen informatie is behouden, ook als er nog een gesloten groepje fouten staat.`; });
  $('lap-wis').addEventListener('click', () => { fout = Array(d * d).fill(0); correctie = []; lap(); $('lap-tekst').textContent = 'Klik op een qubit om er een fout op te zetten.'; });
  function tel(dd, p, n) { let mis = 0; for (let i = 0; i < n; i++) { const f = Array.from({ length: dd * dd }, () => Math.random() < p ? 1 : 0); herstel(f, dd).forEach(k => { f[k] ^= 1; }); mis += logisch(f, dd); } return mis / n; }
  $('lap-mc').addEventListener('click', () => {
    const p = +$('mc-p').value / 100, u = [3, 5, 7].map(q => [q, tel(q, p, 1500)]), top = Math.max(.02, ...u.map(v => v[1]));
    $('mc-uit').innerHTML = u.map(([q, v]) => `<p><span>${q} × ${q}</span><span class="staaf"><i style="width:${f1(v / top * 100)}%"></i></span><b>${T.getal(v * 100, 1)}%</b></p>`).join(''); $('mc-uit').hidden = false;
    $('mc-tekst').textContent = u[2][1] < u[0][1] * .92 ? 'Groter is beter: je zit onder de drempel.' : u[2][1] > u[0][1] * 1.05 ? 'Groter is slechter: je zit boven de drempel. Extra qubits voegen dan meer fouten toe dan ze herstellen.' : 'De drie liggen dicht bij elkaar. Je zit rond de drempel.';
  });
  $('mc-p').addEventListener('input', () => { $('o-mc-p').textContent = `${$('mc-p').value}%`; $('mc-uit').hidden = true; $('mc-tekst').textContent = ''; });

  /* ---- de schaalwet: p_L ≈ 0,03 (p/p_dr)^((d+1)/2) ---- */
  const DR = .0057, pL = (p, q) => .03 * (p / DR) ** ((q + 1) / 2);
  function wet() {
    const p = 10 ** (-Number($('w-p').value) / 10), q = 2 * Number($('w-d').value) + 1, svg = $('wet'), [B, H] = T.doek(svg, 320), x = v => 58 + (Math.log10(v) + 4) / 2 * (B - 78), y = v => 16 + -Math.min(0, Math.max(-16, Math.log10(v))) / 16 * (H - 60);
    const lijn = (k, kl, dik) => T.pad('M' + Array.from({ length: 41 }, (_, i) => 10 ** (-4 + i / 20)).filter(v => pL(v, k) <= .5 && pL(v, k) >= 1e-16).map(v => `${f1(x(v))} ${f1(y(pL(v, k)))}`).join('L'), 'none', dik, kl);
    svg.innerHTML = [0, -4, -8, -12, -16].map(e => T.pad(`M58 ${f1(y(10 ** e))}H${B - 20}`, 'none', 1, T.STIL) + T.tekst(50, y(10 ** e) + 5, e ? `10<tspan dy="-6" font-size="11">−${-e}</tspan>` : '1', 14, 'text-anchor="end"')).join('') + [[1e-4, '0,01%'], [1e-3, '0,1%'], [1e-2, '1%']].map(([v, t]) => T.tekst(x(v), H - 24, t, 14)).join('') + T.tekst(B / 2, H - 5, 'fysieke fout p per stap', 14) +
      T.pad(`M${f1(x(DR))} 16V${H - 44}`, 'none', 2, T.INKT, 'stroke-dasharray="2 7"') + T.tekst(x(DR) - 8, H - 54, 'drempel', 14, 'text-anchor="end"') + [3, 7, 13, 21, 31].map(k => lijn(k, T.NEER[1], 2)).join('') + lijn(q, T.OP[2], 5) + (pL(p, q) <= 1 ? T.rond(x(p), y(pL(p, q)), 9, T.GEEL, 3, T.INKT) : '');
    $('o-w-p').textContent = `p = ${T.getal(p * 100, 3)}%`; $('o-w-d').textContent = `d = ${q}`;
    const L = pL(p, q), nodig = p < DR ? 2 * Math.ceil((Math.log(1e-12 / .03) / Math.log(p / DR) * 2 - 1 - 1) / 2) + 1 : null;
    $('wet-tekst').innerHTML = p >= DR ? 'Boven de drempel. De formule geldt hier niet meer: een grotere code maakt het slechter.' : `Logische fout per ronde: <b>${T.macht(L)}</b>, met ${T.getal(2 * q * q - 1)} fysieke qubits per logische qubit. Voor 10<sup>−12</sup> is bij deze p afstand ${nodig} nodig: ${T.getal(2 * nodig * nodig - 1)} qubits.`;
  }
  ['w-p', 'w-d'].forEach(i => $(i).addEventListener('input', wet));

  /* ---- temperatuur: hoe vaak staat een qubit van 5 GHz vanzelf al in |1⟩? ---- */
  function warm() { const K = 10 ** (Number($('k').value) / 20), v = Math.exp(-.23996 / K), p1 = v / (1 + v); $('o-k').textContent = K < 1 ? `${T.getal(K * 1000, K < .1 ? 0 : 0)} millikelvin` : `${T.getal(K, K < 10 ? 1 : 0)} kelvin`; $('warm-tekst').innerHTML = `Door warmte alleen al in |1⟩: <b>${p1 < .001 ? T.macht(p1) : T.getal(p1 * 100, 1) + '%'}</b>. ${K < .03 ? 'Hier werken deze chips.' : K < .1 ? 'Te warm voor nauwkeurig rekenen.' : 'De toestand is dan vooral toeval: er is geen schone |0⟩ om mee te beginnen.'}`; }
  $('k').addEventListener('input', warm);

  /* ---- omslagpunt: T = t_k (t_q / t_k)^(k/(k-1)) ---- */
  let macht = 2; const DUUR = s => s < 1 ? 'minder dan een seconde' : s < 120 ? `${T.getal(s)} seconden` : s < 7200 ? `${T.getal(s / 60)} minuten` : s < 172800 ? `${T.getal(s / 3600)} uur` : s < 6.3e7 ? `${T.getal(s / 86400)} dagen` : s < 3e13 ? `${T.getal(Number((s / 3.156e7).toPrecision(2)))} jaar` : 'langer dan een miljoen jaar';
  function omslag() {
    const tq = 10 ** (Number($('tq').value) / 2 - 6), kern = 10 ** Number($('kern').value), tk = 1e-9 / kern, V = tq / tk, tijd = tk * V ** (macht / (macht - 1)), n = V ** (macht / (macht - 1));
    $('o-tq').textContent = tq < 1e-3 ? `${T.getal(tq * 1e6)} microseconde` : tq < 1 ? `${T.getal(tq * 1e3)} milliseconde` : `${T.getal(tq)} seconde`; $('o-kern').textContent = kern === 1 ? '1 processor' : `${T.getal(kern)} processors`;
    $('omslag-uit').innerHTML = `Omslagpunt na <b>${DUUR(tijd)}</b> rekenen`; $('omslag-n').innerHTML = `Het probleem heeft dan ongeveer ${T.macht(n)} mogelijkheden. Kleinere problemen lost de gewone computer eerder op.`;
  }
  ['tq', 'kern'].forEach(i => $(i).addEventListener('input', omslag));
  document.querySelectorAll('[data-macht]').forEach(b => b.addEventListener('click', () => { macht = +b.dataset.macht; document.querySelectorAll('[data-macht]').forEach(q => q.setAttribute('aria-pressed', q === b)); omslag(); }));

  /* ---- machines en schattingen ---- */
  const LAT = [
    ['Tuna-17, Delft', 17, 'nu', 'Een machine van QuTech, het quantuminstituut in Delft, met supergeleidende qubits. Sinds juli 2026 kan iedereen hem gratis via internet gebruiken.'],
    ['Helios, Quantinuum', 98, 'nu', 'Hier is elke qubit een geladen atoom, een ion, dat met elektrische velden op zijn plek wordt gehouden. Een bewerking met twee qubits gaat ongeveer 1 op de 1.250 keer mis, dat is 0,08%.'],
    ['Willow, Google', 101, 'nu', 'Een chip met supergeleidende qubits. 101 qubits bewaarden hier samen de informatie van één beschermde qubit, in een rooster van 7 × 7 met controles ertussen. Per controleronde ging die informatie met een kans van 0,143% verloren. Bij elke stap naar een groter rooster werd die kans ruim twee keer zo klein.'],
    ['Alice & Bob, 2026', 2.3e4, 'nodig', 'Het kraken zou 3,14 dagen duren met kat-qubits. Dat zijn qubits waarbij 0 en 1 bijna nooit vanzelf verwisselen, volgens de aanname maar eens in ongeveer honderd jaar. Dan hoef je alleen fouten in de fase te herstellen, en dat kost minder qubits. Op deze schaal zijn ze nog niet gebouwd. Het artikel is nog niet door vakgenoten beoordeeld.'],
    ['Webster e.a., 2026', 1e5, 'nodig', 'Minder dan 100.000 qubits, dankzij een zuinigere manier om fouten te herstellen dan het rooster hierboven: LDPC-codes. Daarvoor moeten qubits verbonden zijn die ver uit elkaar liggen, en dat kunnen de meeste chips niet. De berekening neemt aan dat 0,1% van de bewerkingen mislukt en dat een controleronde een miljoenste seconde duurt. Het artikel is nog niet door vakgenoten beoordeeld.'],
    ['Gidney (Google), 2025', 9e5, 'nodig', 'Met minder dan een miljoen qubits zou het kraken minder dan een week duren. Fouten worden hersteld met een rooster zoals hierboven, waarin elke qubit alleen met zijn buren is verbonden. De berekening neemt aan dat 0,1% van de bewerkingen mislukt en dat een controleronde een miljoenste seconde duurt. Het artikel is nog niet door vakgenoten beoordeeld.'],
    ['Gidney en Ekerå, 2019', 2e7, 'nodig', 'Met 20 miljoen qubits zou het kraken 8 uur duren. De aannames over de qubits zijn dezelfde als in de schatting van 2025. Dat er in 2025 veel minder nodig waren, komt dus door slimmere rekenmethoden en niet door betere machines.'],
    ['Fowler e.a., 2012', 1e9, 'nodig', 'Met ongeveer een miljard qubits zou het kraken ongeveer een dag duren. Door dit artikel werd het rooster met controles, de oppervlaktecode, de gebruikelijke manier om fouten te herstellen.']];
  let sprong = true, punt = 5;
  function lat() {
    const plek = n => sprong ? Math.log10(n) / 9 : n / 1.05e9;
    $('lat').innerHTML = LAT.map(([naam, n, soort], i) => `<button type="button" class="${soort}" data-lat="${i}" aria-pressed="${i === punt}"><span>${naam}</span><b>${n >= 1e9 ? '1 miljard' : T.getal(n)}</b><i><em style="left:${f1(plek(n) * 100)}%"></em></i></button>`).join('');
    $('lat').classList.toggle('sprong', sprong); $('lat-tekst').textContent = LAT[punt][3];
    document.querySelectorAll('[data-schaal]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.schaal === 'sprong') === sprong));
    $('schaal-tekst').textContent = sprong ? 'Elk streepje is tien keer zoveel als het vorige.' : 'Op een gewone schaal vallen de machines van nu samen met nul.';
  }
  $('lat').addEventListener('click', e => { const b = e.target.closest('[data-lat]'); if (b) { punt = +b.dataset.lat; lat(); $('lat').children[punt].focus({ preventScroll: true }); } });
  document.querySelectorAll('[data-schaal]').forEach(b => b.addEventListener('click', () => { sprong = b.dataset.schaal === 'sprong'; lat(); }));

  const alles = () => { lap(); wet(); }; alles(); warm(); omslag(); lat(); addEventListener('resize', alles);
})();
