/* Munten: welke reeks is echt, hoe lang wordt een reeks, en onthoudt een munt iets? */
(function () {
  'use strict';
  const { $, nl, pct, zet, lijn, vak, tekst, chip, steen, INKT, ROOD, WIT, RAND, GEEL, schuif, reeks } = T;
  const munt = () => Math.random() < 0.5 ? 1 : 0;
  // de nagemaakte reeks: wisselt in 7 van de 10 gevallen en laat een reeks nooit langer dan vier worden
  function namaak() { const r = [munt()]; let loop = 1; while (r.length < 100) { const wissel = loop >= 4 || Math.random() < 0.7; r.push(wissel ? 1 - r.at(-1) : r.at(-1)); loop = wissel ? 1 : loop + 1; } return r; }
  let echt, rijen, keuze, stand = [0, 0];
  const nieuw = () => { echt = munt(); const e = reeks(100, munt), n = namaak(); rijen = echt ? [n, e] : [e, n]; keuze = null; };
  nieuw();

  const teken = zet('munten', b => {
    const kol = b >= 760 ? 50 : b >= 480 ? 25 : 20, stap = (b - 28) / kol, r = Math.min(11, stap * 0.43), hoog = Math.max(stap, r * 2 + 3), blok = 100 / kol * hoog;
    let s = '', y = 14;
    rijen.forEach((rij, i) => {
      const l = K.langste(rij), naam = `Reeks ${'AB'[i]}`;
      s += tekst(14, y + 15, naam + (keuze === null ? '' : (i === echt ? ': echt toeval' : ': nagemaakt') + `, langste reeks ${l.lengte}`), { vet: true, maat: 16 });
      y += 26;
      rij.forEach((v, j) => {
        const cx = 14 + (j % kol + 0.5) * stap, cy = y + (Math.floor(j / kol) + 0.5) * hoog, in_ = keuze !== null && j >= l.van && j < l.van + l.lengte;
        if (in_) s += vak(cx - stap / 2, cy - hoog / 2, stap, hoog, GEEL);
        s += chip(cx, cy, r, v ? 'rood' : 'wit');
      });
      y += blok + 14;
    });
    return { h: y, s };
  });
  function kies(i) {
    if (keuze !== null) return;
    keuze = i; const goed = i === echt; stand[0] += goed; stand[1]++;
    const e = K.langste(rijen[echt]).lengte, n = K.langste(rijen[1 - echt]).lengte;
    $('munt-tekst').textContent = (goed ? 'Goed gezien. ' : 'Mis. ') + `Reeks ${'AB'[echt]} komt van een eerlijke munt. ` +
      (e > n ? `Daarin ligt ${e} keer achter elkaar dezelfde kant, in de nagemaakte reeks hooguit ${n} keer. Wie toeval nadoet, wisselt te vaak.` : `Dit keer is ook de echte reeks kort, ${e} op zijn langst. Dat komt maar in ongeveer 1 op de 40 gevallen voor.`) +
      (stand[1] > 1 ? ` Je hebt er ${stand[0]} van de ${stand[1]} goed.` : '');
    document.querySelectorAll('[data-reeks]').forEach(k => { k.disabled = true; }); $('munt-weer').hidden = false; teken();
  }
  document.querySelectorAll('[data-reeks]').forEach(k => k.addEventListener('click', () => kies(+k.dataset.reeks)));
  $('munt-weer').addEventListener('click', () => { nieuw(); $('munt-weer').hidden = true; $('munt-tekst').textContent = 'Kijk naar het hele patroon en kies opnieuw.'; document.querySelectorAll('[data-reeks]').forEach(k => { k.disabled = false; }); teken(); });

  // kans op een reeks van minstens k in n worpen
  const WORPEN = [10, 20, 50, 100, 200, 500, 1000];
  const bij = () => { tekenReeks && tekenReeks(); };
  let tekenReeks = null;
  const sn = schuif('rw', i => nl(WORPEN[i]) + ' worpen', bij), sk = schuif('rk', k => k + ' keer hetzelfde', bij);
  tekenReeks = zet('reeksplaat', b => {
    const n = WORPEN[sn.v], k = sk.v, x0 = 50, b1 = (b - x0 - 16) / 14, top = 30, H = 190, y = p => top + H * (1 - p);
    let s = [0, 0.5, 1].map(p => lijn(x0, y(p), b - 12, y(p), RAND, 1) + tekst(x0 - 8, y(p) + 5, pct(p), { anker: 'end', maat: 14 })).join('');
    for (let i = 2; i <= 15; i++) { const p = K.reeksKans(n, i), x = x0 + (i - 2) * b1; s += vak(x + b1 * 0.12, y(p), b1 * 0.76, H * p, i === k ? ROOD : WIT, 3) + (b1 > 26 || i % 2 === 0 || i === k ? tekst(x + b1 / 2, top + H + 20, i, { anker: 'middle', maat: 14, vet: i === k }) : ''); }
    const p = K.reeksKans(n, k); s += tekst(b1 * (k - 2) + x0 + b1 / 2, Math.max(16, y(p) - 8), p < 0.001 ? '<0,1%' : pct(p, p < 0.1 ? 1 : 0), { anker: k > 13 ? 'end' : 'middle', vet: true, maat: 16 });
    s += tekst(x0, top + H + 42, 'Minstens zo vaak achter elkaar dezelfde kant', { maat: 14 });
    $('reeks-tekst').textContent = `In ${nl(n)} worpen is de kans ${p < 0.001 ? 'kleiner dan 0,1%' : pct(p, p < 0.1 ? 1 : 0)} dat er ergens minstens ${k} keer achter elkaar dezelfde kant ligt.`;
    return { h: top + H + 54, s };
  });

  // na vijf gelijke: hoe vaak gaat de reeks door?
  let door = 0, breekt = 0;
  const tekenGeheugen = zet('geheugenplaat', b => {
    const t = door + breekt, w = b - 32, d = t ? door / t : 0.5;
    let s = tekst(16, 26, (b < 480 ? 'Gaat door' : 'Zesde keer dezelfde kant') + (t ? `: ${nl(door)}` : '')) + tekst(b - 16, 26, (b < 480 ? 'Breekt' : 'Andere kant') + (t ? `: ${nl(breekt)}` : ''), { anker: 'end' });
    s += vak(16, 38, w, 34, WIT, 6) + (t ? vak(16, 38, w * d, 34, ROOD, 6) : '') + lijn(16 + w / 2, 32, 16 + w / 2, 78, INKT, 2);
    return { h: 92, s };
  });
  $('geheugen').addEventListener('click', () => {
    for (let i = 0; i < 1000; i++) { let l = 1, v = munt(); while (l < 5) { const w = munt(); l = w === v ? l + 1 : 1; v = w; } if (munt() === v) door++; else breekt++; }
    $('geheugen-tekst').textContent = `Na vijf gelijke worpen ging de reeks in ${pct(door / (door + breekt), 1)} van de gevallen door. De munt weet niet wat hij net deed.`; tekenGeheugen();
  });

  // verdieping: het overschot groeit, het percentage kruipt naar 50
  let pad;
  const maakPad = () => { let s = 0; pad = [0]; for (let i = 1; i <= 10000; i++) { s += munt() ? 1 : -1; if (i % 20 === 0) pad.push(s / 2); } };
  maakPad();
  const tekenPad = zet('wortelplaat', b => {
    const x0 = 56, w = b - x0 - 16, deel = (top, H, max, f, toon, band) => {
      const y = v => top + H / 2 * (1 - Math.max(-1, Math.min(1, v / max))), x = i => x0 + w * i / 500;
      const rand = teken => reeks(100, i => { const n = (i + 1) * 5; return `${x(n).toFixed(1)} ${y(teken * band(n * 20)).toFixed(1)}`; });
      return `<path d="M${rand(1).join('L')}L${rand(-1).reverse().join('L')}Z" fill="#fff"/>` + lijn(x0, y(0), x0 + w, y(0), RAND, 1.5) + `<path d="M${pad.slice(1).map((v, i) => x(i + 1).toFixed(1) + ' ' + y(f(v, (i + 1) * 20)).toFixed(1)).join('L')}" fill="none" stroke="${ROOD}" stroke-width="2"/>` +
        [max, 0, -max].map(v => tekst(x0 - 8, y(v) + 5, toon(v), { anker: 'end', maat: 14 })).join('');
    };
    let s = tekst(16, 24, 'Kop te veel of te weinig, in aantallen', { vet: true }) + deel(40, 130, 120, v => v, v => (v > 0 ? '+' : '') + nl(v), n => Math.sqrt(n));
    s += tekst(16, 206, 'Hetzelfde verschil, in procentpunten', { vet: true }) + deel(222, 130, 6, (v, n) => 100 * v / n, v => (v > 0 ? '+' : '') + nl(v), n => 100 / Math.sqrt(n));
    s += tekst(x0, 376, '0', { maat: 14 }) + tekst(b - 16, 376, '10.000 worpen', { anker: 'end', maat: 14 });
    const e = pad.at(-1); $('wortel-tekst').textContent = `Na 10.000 worpen ligt kop ${nl(Math.abs(e))} keer ${e < 0 ? 'te weinig' : 'te veel'}. Dat is nog maar ${nl(Math.abs(e) / 100, 2)} procentpunt naast de helft.`;
    return { h: 388, s };
  });
  $('wortel-weer').addEventListener('click', () => { maakPad(); tekenPad(); });

  // verdieping: de som van een aantal dobbelstenen
  let tekenSom = null; const sd = schuif('stenen', n => n === 1 ? '1 steen' : n + ' stenen', () => tekenSom && tekenSom());
  tekenSom = zet('somplaat', b => {
    const d = sd.v, v = K.ogen(d), van = d, tot = 6 * d, max = Math.max(...v), gem = 3.5 * d, sig = Math.sqrt(d * 35 / 12), H = 170, top = 58, w = (b - 32) / (tot - van + 1), y = p => top + H * (1 - p / max / 1.06);
    let s = reeks(d, i => steen(16 + i * Math.min(34, (b - 32) / d), 14, Math.min(28, (b - 32) / d - 4), 1 + (i * 4 + 2) % 6)).join('');
    for (let i = van; i <= tot; i++) s += vak(16 + (i - van) * w + w * 0.08, y(v[i]), w * 0.84, top + H - y(v[i]), WIT, Math.min(3, w / 5));
    s += `<path d="M${reeks(121, i => { const o = van - 0.5 + (tot - van + 1) * i / 120, p = Math.exp(-((o - gem) ** 2) / 2 / sig / sig) / sig / Math.sqrt(2 * Math.PI); return (16 + (o - van + 0.5) * w).toFixed(1) + ' ' + y(p).toFixed(1); }).join('L')}" fill="none" stroke="${ROOD}" stroke-width="2.5"/>`;
    s += [van, Math.round(gem), tot].map((o, i) => tekst(16 + (o - van + 0.5) * w, top + H + 22, o, { anker: ['start', 'middle', 'end'][i], maat: 14 })).join('');
    $('som-tekst').textContent = d === 1 ? 'Eén steen: elke uitkomst is even waarschijnlijk. De rode klok past er niet op.' : `${d} stenen: gemiddeld ${nl(gem, gem % 1 ? 1 : 0)} ogen, met een standaardafwijking van ${nl(sig, 1)}. ${d < 4 ? 'De klokvorm begint zichtbaar te worden.' : 'De staven volgen de klok bijna precies, terwijl een steen zelf niets van een klok heeft.'}`;
    return { h: top + H + 34, s };
  });
})();
