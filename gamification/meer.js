/* Een serious game in het klein: vier vissers, één meer, vijftien jaar. De rekenregels staan in reken.js. */
(function () {
  'use strict';
  const { $, GOUD, BLAUW, ROOD, INKT, BLEEK, WIT, RAND, KAART, nl, f1, reeks, vak, rond, lijn, tekst, zet, schuif, keuze } = G, { MEER } = R;
  const NAAM = ['Jij', 'Ria', 'Bram', 'Noor'];
  let regel = 'vrij', stand, jaar, totaal, anderen, laatste, hist, som;
  const eindeloos = () => regel === 'eindeloos', klaar = () => jaar >= MEER.jaren;
  const wens = schuif('wens', n => nl(n) + ' ton', () => teken());
  const vis = (x, y, r, spiegel) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${spiegel ? -r : r} ${r})"><path d="M-10 0q8-8 17 0q-9 8-17 0zM-9 0l-7-5v10z" fill="${BLAUW}"/>${rond(3, -1, 1.1, WIT)}</g>`;
  // vaste, gelijkmatig gespreide plekken voor de vissen (gulden snede)
  const plek = reeks(100, i => [(i * 0.61803) % 1, (i + 0.5) / 100]).sort((a, c) => ((a[0] * 7919) % 1) - ((c[0] * 7919) % 1));
  function begin() { stand = MEER.K; jaar = 0; totaal = [0, 0, 0, 0]; anderen = [4, 4, 4]; laatste = null; hist = [MEER.K]; som = 0; }
  begin();
  const teken = zet('meerplaat', b => {
    const smal = b < 620, H = smal ? 230 : 250, m = 14; let s = '';
    // het meer, met op elke ton een vis
    s += `<path d="M${m} 74Q${b / 4} 66 ${b / 2} 74T${b - m} 74V${H - 18}Q${b - m} ${H} ${b - m - 20} ${H}H${m + 20}Q${m} ${H} ${m} ${H - 18}Z" fill="#cfe4ff"/>`;
    s += plek.slice(0, Math.round(stand)).map(([x, y], i) => vis(m + 22 + x * (b - 2 * m - 44), 92 + y * (H - 112), smal ? 0.72 : 1, i % 2)).join('');
    if (!stand) s += tekst(b / 2, H / 2 + 44, 'Het meer is leeg', { anker: 'middle', titel: true, maat: smal ? 20 : 26, kleur: ROOD });
    NAAM.forEach((t, i) => { const x = m + (b - 2 * m) * (i + 0.5) / 4, w = smal ? 26 : 40; s += `<path d="M${x - w} 62h${2 * w}l-9 17h${-2 * w + 18}z" fill="${i ? BLEEK : GOUD}" stroke="${INKT}" stroke-width="2" stroke-linejoin="round"/>` + tekst(x, 26, t, { anker: 'middle', vet: true, maat: 15 }) + tekst(x, 48, nl(totaal[i]) + ' ton', { anker: 'middle', maat: 15 }); });
    // de grafiek
    const gy = H + 34, gh = 100, gx = 52, gw = b - gx - 18, X = j => gx + gw * j / MEER.jaren, Y = v => gy + gh * (1 - v / MEER.K);
    s += tekst(m, gy - 12, 'Vis in het meer, in ton', { vet: true });
    s += [0, 50, 100].map(v => lijn(gx, Y(v), gx + gw, Y(v), v === 50 ? RAND : BLEEK, 1.2, v === 50 ? '2 6' : '') + tekst(gx - 8, Y(v) + 5, nl(v), { anker: 'end', maat: 14 })).join('');
    s += `<path d="M${hist.map((v, j) => f1(X(j)) + ' ' + f1(Y(v))).join('L')}" fill="none" stroke="${BLAUW}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>` + rond(X(jaar), Y(hist[jaar]), 6, stand ? BLAUW : ROOD);
    s += [0, 5, 10, 15].map(j => tekst(X(j), gy + gh + 20, j ? 'jaar ' + j : 'start', { anker: j === 15 ? 'end' : 'middle', maat: 14 })).join('');
    return { h: gy + gh + 32, s };
  });
  function jaarom() {
    if (klaar()) return;
    let w;
    if (regel === 'afspraak') { const q = R.quotum(stand); w = [Math.min(wens.v, q), q, q, q]; }
    else w = [wens.v, ...anderen];
    const u = R.vaar(stand, w, eindeloos()); u.vangst.forEach((v, i) => { totaal[i] += v; }); som += u.vangst.reduce((a, c) => a + c, 0);
    if (regel !== 'afspraak') { const g = Math.max(...w); anderen = anderen.map(a => R.volgend(a, g)); }
    laatste = u.vangst; stand = u.stand; jaar++; hist.push(stand);
  }
  function vertel() {
    $('uitvaren').disabled = $('doorspelen').disabled = klaar();
    $('uitvaren').textContent = klaar() ? 'Afgelopen' : `Vaar uit in jaar ${jaar + 1}`;
    if (!jaar) { $('meer-tekst').textContent = regel === 'vrij' ? 'Er zit 100 ton vis in het meer. Doel: zelf zo veel mogelijk vangen in vijftien jaar.' : regel === 'afspraak' ? 'Nieuwe regel: in het eerste jaar vangen jullie samen hooguit 50 ton, omdat een halfvol meer het snelst aangroeit. Daarna vangen jullie nooit meer dan erbij groeit. Vraag je meer, dan houdt de afspraak je tegen.' : 'Nieuwe regel: de vis raakt nooit op. De rest van het spel is gelijk gebleven.'; return; }
    if (!klaar()) { $('meer-tekst').textContent = stand ? `Jaar ${jaar}: jij ving ${nl(laatste[0], 1)} ton, de anderen samen ${nl(laatste[1] + laatste[2] + laatste[3], 1)}. Er zwemt nog ${nl(stand)} ton.` : `Jaar ${jaar}: het meer is leeg, met nog ${nl(MEER.jaren - jaar)} jaar te gaan. Van niets groeit niets terug.`; return; }
    const op = hist.findIndex(v => !v), h = R.houdbaar();
    $('meer-tekst').textContent = eindeloos() ? `Jij ving ${nl(totaal[0])} ton en er was altijd genoeg. Met deze regel leert het spel je dat meer vangen altijd beter is. Dat komt alleen doordat de maker heeft bepaald dat de vis nooit opraakt.`
      : regel === 'afspraak' ? `Jij ving ${nl(totaal[0])} ton en er zwemt nog ${nl(stand)} ton. Met de afspraak vangen jullie samen meer dan wanneer ieder voor zich vist, omdat er elk jaar genoeg vis overblijft om weer aan te groeien.`
      : (op > 0 ? `Na ${nl(op)} jaar was het meer leeg. ` : `Er zwemt nog ${nl(stand)} ton. `) + `Jij ving ${nl(totaal[0])} ton. Met een afspraak had ieder ${nl(h)} ton kunnen halen, en was er daarna nog 65 ton vis over geweest.` + (op > 0 ? ' Niemand wilde het meer leegvissen. Maar wie minder ving, liet vis over die de anderen dan vingen.' : '');
  }
  const opnieuw = () => { begin(); teken(); vertel(); };
  $('uitvaren').addEventListener('click', () => { jaarom(); teken(); vertel(); });
  $('doorspelen').addEventListener('click', () => { while (!klaar()) jaarom(); teken(); vertel(); });
  $('meer-weer').addEventListener('click', opnieuw);
  keuze('meer', w => { regel = w; opnieuw(); });
  vertel();
})();
