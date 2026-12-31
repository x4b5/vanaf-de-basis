/* Proeven over volhouden: de varkensnier, de speller met één knop en de dubbele zonnecel. */
(function () {
  'use strict';
  const { K, $, f1, klem, nl, tekst, lijn, pad, rond, vak, regels, zet, schuif, zeg } = Teken;

  /* ---------- nier: een eenvoudig model van afweer en remming ---------- */
  const med = schuif('n-med', v => v === 0 ? 'geen' : v < 4 ? `weinig (${v} van 10)` : v < 8 ? `gemiddeld (${v} van 10)` : `veel (${v} van 10)`, () => { nier(); nierTekst(); });
  const v = id => $(id).checked;
  const stand = () => { const m = med.v; return !v('n-suiker') ? 'meteen' : !v('n-mens') ? 'stolsel' : m < 4 ? 'afstoting' : m > 7 ? 'infectie' : 'werkt'; };
  const rij = n => { let z = n; return () => (z = z * 16807 % 2147483647) / 2147483647; };
  const ypsilon = (x, y, h) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(h)})">${pad('M0 0V-10M0 -10L-7 -18M0 -10L7 -18', 'none', K.blauw, 4)}</g>`;
  const nier = zet('p-nier', b => {
    const h = 300, cx = b / 2, cy = 152, k = Math.min(1, b / 420), s0 = stand(), kleur = { meteen: '#4a3340', stolsel: '#9a5560', afstoting: '#c2655f', infectie: '#e58f86', werkt: '#e58f86' }[s0], P = [];
    // rand van de nier als boon
    const straal = a => (92 + 14 * Math.cos(2 * a)) * k * (1 - .34 * Math.exp(-((Math.atan2(Math.sin(a), Math.cos(a))) ** 2) / .18)), pt = (a, r = 0) => [cx + Math.cos(a) * (straal(a) + r) * .92, cy + Math.sin(a) * (straal(a) + r) * 1.12];
    for (let i = 0; i < 72; i++) P.push(pt(i / 72 * Math.PI * 2).map(f1).join(' '));
    let s = vak(0, 0, b, h, '#fdf0ee') + pad(`M${f1(cx + 52 * k)} ${cy - 8}C${f1(cx + 110 * k)} ${cy - 14} ${f1(cx + 130 * k)} ${cy - 40} ${b} ${cy - 44}`, 'none', K.rood, 13) + pad(`M${f1(cx + 52 * k)} ${cy + 10}C${f1(cx + 110 * k)} ${cy + 16} ${f1(cx + 130 * k)} ${cy + 4} ${b} ${cy + 2}`, 'none', K.blauw, 13) + pad('M' + P.join('L') + 'Z', kleur, K.inkt, 3);
    s += tekst(cx - 18 * k, cy + 5, { meteen: 'gestold', stolsel: 'stolsels', afstoting: 'beschadigd', infectie: 'werkt nog', werkt: 'werkt' }[s0], { anker: 'middle', vet: 1, maat: 17, kleur: s0 === 'meteen' ? '#fff' : K.inkt });
    const R = rij(7);
    for (let i = 0; i < 12; i++) { const a = .55 + i / 12 * (Math.PI * 2 - 1.1), [x, y] = pt(a, 9);
      if (!v('n-suiker')) { s += `<path d="M0 -9L8 7L-8 7Z" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a * 57.3 + 90)})" fill="${K.rood}" stroke="${K.inkt}" stroke-width="1.5"/>`; const [p, q] = pt(a, 33); s += ypsilon(p, q, a * 57.3 + 270); }
      else if (v('n-mens') && i % 2 === 0) s += vak(x - 6, y - 6, 12, 12, K.groen, 3, K.inkt, 1.6); }
    const cellen = v('n-suiker') ? Math.round((10 - med.v) * 1.1) : 4; for (let i = 0; i < cellen; i++) { const a = .7 + (i + .5) / cellen * (Math.PI * 2 - 1.4), d = med.v < 4 ? 26 : 50, [x, y] = pt(a, d * k + 6); s += rond(klem(x, 14, b - 14), klem(y, 14, h - 14), 11, '#fff', K.inkt, 2) + rond(klem(x, 14, b - 14) + 2, klem(y, 14, h - 14), 5, '#b9a5e0'); }
    const ziek = Math.max(0, med.v - 3) * 2; for (let i = 0; i < ziek; i++) { const x = 14 + R() * (b - 28), y = R() < .5 ? 16 + R() * 26 : h - 42 + R() * 26; s += `<rect x="${f1(x - 8)}" y="${f1(y - 3.5)}" width="16" height="7" rx="3.5" fill="${K.oranje}" stroke="${K.inkt}" stroke-width="1.5" transform="rotate(${f1(R() * 180)} ${f1(x)} ${f1(y)})"/>`; }
    if (v('n-suiker') && !v('n-virus')) s += [[-34, 44], [4, 62], [-46, -52]].map(([p, q]) => `<path d="M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z" transform="translate(${f1(cx + p * k)} ${f1(cy + q * k)})" fill="#7b3fa8" stroke="#fff" stroke-width="1"/>`).join('');
    return { h, s };
  });
  function nierTekst() {
    const s = stand(), virus = s !== 'meteen' && !v('n-virus') ? ' De paarse sterretjes zijn slapende virussen in het varkens-DNA. Bij patiënten met zo’n nier is besmetting daarmee tot nu toe niet gezien, maar onderzoekers nemen het risico liever niet.' : '';
    zeg('nier-tekst', { meteen: '<b>De nier is verloren.</b> Je bloed bevat al antistoffen tegen deze suikers. Ze hechten zich vast, het bloed stolt en de nier sterft binnen minuten tot uren. Medicijnen zijn dan te laat.', stolsel: '<b>De eerste aanval blijft uit, maar er ontstaan stolsels.</b> De eiwitten in varkensvaten passen niet goed bij mensenbloed. Daarom krijgt het varken menselijke genen, die stolling en ontsteking helpen regelen.', afstoting: '<b>Afweercellen breken de nier af.</b> Ook een aangepaste nier blijft vreemd. Er zijn meer medicijnen nodig die de afweer remmen.', infectie: '<b>De nier werkt, maar de patiënt loopt gevaar.</b> De afweer is zo ver geremd dat een gewone infectie ernstig kan worden. Dan moet de dosis omlaag, met kans op afstoting.', werkt: '<b>De nier werkt.</b> Je zit in het midden: genoeg remming om de nier te sparen, en genoeg afweer tegen infecties. Een patiënt moet daar elke dag blijven, jaren achter elkaar.' }[s] + virus);
  }
  ['n-suiker', 'n-mens', 'n-virus'].forEach(i => $(i).addEventListener('change', () => { nier(); nierTekst(); })); nierTekst();

  const balken = (id, rijen, max, eenheid) => zet(id, b => {
    let y = 8, s = ''; rijen.forEach(([naam, w, zegt, kleur, plan]) => { const r = regels(naam, b - 24, 15); r.forEach((t, i) => { s += tekst(10, y + 16 + i * 19, t, { maat: 15 }); }); y += r.length * 19 + 5; const br = w / max * (b - 24 - eenheid); s += vak(10, y, Math.max(3, br), 24, kleur, 3, K.inkt, 1.8, plan ? 'stroke-dasharray="5 4"' : '') + tekst(18 + br, y + 18, zegt, { vet: 1 }); y += 38; });
    return { h: y, s };
  });
  Teken.balken = balken;
  balken('p-dagen', [['Eerste patiënt, 2024. Overleed door een hartprobleem', 52, '52 dagen', K.oranje], ['Tim Andrews, 2025', 271, '271 dagen', K.oranje], ['Molly Falco, stand november 2026, nier werkt nog', 366, 'ruim 1 jaar', K.oranje], ['Nier van een overleden mens, gemiddeld', 3650, '± 10 jaar', K.groen]], 3650, 96);

  /* ---------- speller met één knop ---------- */
  const LET = ['ABCDEF', 'GHIJKL', 'MNOPQR', 'STUVWX', 'YZ?!.⌫'], DOEL = 'HULP', bord = $('speller'), knop = $('spel-klik');
  bord.innerHTML = LET.map(r => `<div>${[...r].map(l => `<span>${l}</span>`).join('')}</div>`).join('');
  const sig = schuif('spel-signaal', x => x + '%'); let aan = false, rijNr = -1, col = -1, plek = 0, rondes = 0, woord = '', t0 = 0, klok = 0, gemist = 0, klikken = 0, melding = '';
  const tempo = 1000;
  function licht() { [...bord.children].forEach((r, i) => { r.classList.toggle('licht', aan && rijNr < 0 && i === plek); [...r.children].forEach((c, j) => c.classList.toggle('licht', aan && rijNr === i && j === plek)); }); zeg('spel-tekst', woord || '…'); }
  function stap() { plek++; const n = rijNr < 0 ? 5 : 6; if (plek >= n) { plek = 0; if (rijNr >= 0 && ++rondes >= 2) { rijNr = -1; rondes = 0; melding = 'Geen letter gekozen, dus we beginnen weer bij de rijen.'; uit(); } } licht(); }
  const herstart = () => { clearInterval(klok); klok = setInterval(stap, tempo); };
  const uit = () => zeg('spel-uit', melding);
  function stop(klaar) { aan = false; clearInterval(klok); rijNr = -1; knop.textContent = 'Begin'; $('spel-stop').hidden = true; licht(); const s = Math.round((performance.now() - t0) / 1000); if (klaar) { melding = `<b>Gelukt: HULP, in ${s} seconden.</b> Dat is ${nl(s / 4, 0)} seconden per letter.${gemist ? ` ${gemist} van je ${klikken} klikken ${gemist === 1 ? 'kwam' : 'kwamen'} niet aan.` : ''} ${sig.v === 100 ? 'Zet het signaal nu eens op 60% en probeer het opnieuw.' : 'Dit merkte de vrouw in Utrecht toen haar signaal zwakker werd: het kon nog, maar kostte steeds meer moeite.'}`; } else melding = 'Gestopt. Druk op ‘Begin’ om opnieuw te starten.'; uit(); }
  knop.addEventListener('click', () => {
    if (!aan) { aan = true; woord = ''; plek = 0; rijNr = -1; rondes = 0; gemist = 0; klikken = 0; t0 = performance.now(); knop.textContent = 'Klik'; $('spel-stop').hidden = false; melding = 'Schrijf HULP. Wacht tot de rij met de H oplicht.'; uit(); licht(); herstart(); return; }
    klikken++; if (Math.random() * 100 >= sig.v) { gemist++; melding = '<b>Deze klik kwam niet aan.</b> Wacht tot de rij of letter weer oplicht.'; uit(); return; }
    if (rijNr < 0) { rijNr = plek; plek = 0; rondes = 0; melding = `Rij ${LET[rijNr][0]} tot ${LET[rijNr][5]} gekozen. Nu de letter.`.replace('⌫', 'wissen'); }
    else { const l = LET[rijNr][plek]; woord = l === '⌫' ? woord.slice(0, -1) : (woord + l).slice(-10); rijNr = -1; plek = 0; melding = woord === DOEL ? '' : DOEL.startsWith(woord) ? `Goed. ${woord.length < 4 ? `Nu de ${DOEL[woord.length]}.` : ''}` : l === '⌫' ? 'Gewist. Er staat nog een verkeerde letter, dus kies nog eens ⌫.' : 'Dat was een andere letter. Kies ⌫ in de onderste rij om te wissen.'; }
    uit(); licht(); if (woord === DOEL) stop(true); else herstart();
  });
  $('spel-stop').addEventListener('click', () => stop(false));

  /* ---------- licht: energie van een lichtdeeltje tegen de drempel van elke laag ---------- */
  const SI = 1.12, PV = 1.68, deel = (E, dubbel) => dubbel && E >= PV ? PV / E : E >= SI ? SI / E : 0;
  const naam = n => n < 400 ? 'ultraviolet' : n < 440 ? 'violet' : n < 495 ? 'blauw' : n < 570 ? 'groen' : n < 590 ? 'geel' : n < 625 ? 'oranje' : n < 740 ? 'rood' : 'infrarood';
  const verf = n => n < 400 ? '#7a3fd0' : n < 440 ? '#6a35e0' : n < 495 ? '#2a62f0' : n < 570 ? '#22a83a' : n < 590 ? '#e6c400' : n < 625 ? '#f08a1c' : n < 740 ? '#e02a1c' : '#8a2b2b';
  const nm = schuif('licht-nm', n => `${naam(n)}, ${nl(n)} nanometer`, () => { licht2(); lichtTekst(); });
  const licht2 = zet('p-licht', b => {
    const h = 292, n = nm.v, E = 1240 / n, g = 14, w = (b - 3 * g) / 2, kl = verf(n); let s = vak(0, 0, b, h, '#eaf6fd');
    [0, 1].forEach(d => {
      const x = g + d * (w + g), top = 92, m = x + w / 2, pvh = d ? 34 : 0, stopt = d && E >= PV ? top + 16 : E >= SI ? top + pvh + 30 : 210, golf = [];
      s += tekst(m, 24, d ? 'Dubbel paneel' : 'Gewoon paneel', { anker: 'middle', vet: 1, maat: 15 });
      if (d) s += vak(x, top, w, pvh, '#f7b27c', 0, K.inkt, 2);
      s += vak(x, top + pvh, w, 100 - pvh, '#8fa6cf', 0, K.inkt, 2);
      if (d) s += tekst(x + 8, top + 22, 'perovskiet', { maat: 14 }); s += tekst(x + 8, top + pvh + 58 - (d ? 6 : 0), 'silicium', { maat: 14 });
      const lx = x + w * .8; for (let y = 36; y <= stopt; y += 2) golf.push(`${f1(lx + Math.sin(y / n * 260) * 7)} ${y}`); s += pad('M' + golf.join('L'), 'none', kl, 4) + (E >= SI ? rond(lx, stopt, 8, K.geel, K.inkt, 2) : pad(`M${f1(lx - 7)} 203L${f1(lx)} 212L${f1(lx + 7)} 203`, 'none', kl, 4));
      const p = deel(E, d); s += vak(x, 226, w, 24, p ? K.rood : '#fff', 3, K.inkt, 2) + vak(x, 226, w * p, 24, K.groen, 3, K.inkt, p ? 2 : 0) + tekst(x, 272, p ? `${nl(p * 100)}% bruikbaar` : 'gaat erdoorheen', { vet: 1, maat: 14.5 });
    });
    return { h, s };
  });
  function lichtTekst() { const E = 1240 / nm.v, a = deel(E, 0) * 100, c = deel(E, 1) * 100, N = naam(nm.v), kop = N.charAt(0).toUpperCase() + N.slice(1);
    zeg('licht-tekst', E < SI ? '<b>Dit infrarood heeft te weinig energie.</b> Geen van beide lagen kan er een elektron mee losmaken. Het gaat door het paneel heen.' : E >= PV ? `<b>De tweede laag helpt hier.</b> Een deeltje ${N} licht heeft genoeg energie voor de laag perovskiet. Silicium kan er hoogstens ${nl(a)} procent van gebruiken, perovskiet ${nl(c)} procent.` : `<b>Hier maakt de tweede laag geen verschil.</b> ${kop} licht heeft te weinig energie voor perovskiet en gaat door naar het silicium. Dat benut in beide panelen hoogstens ${nl(a)} procent.`); }
  lichtTekst();

  /* ---------- slijtage over 25 jaar ---------- */
  const J = 25, som = (r, d) => { let s = 0; for (let t = 0; t < J; t++) s += r * (1 - d) ** t; return s; }, d2 = schuif('slijt', x => nl(x, 1) + '%', () => { slijt(); slijtTekst(); });
  const slijt = zet('p-slijt', b => {
    const h = 270, l = 46, r = b - 14, o = 228, t = 26, X = j => l + j / J * (r - l), Y = p => o - p / 30 * (o - t), d = d2.v / 100, kr = (a, q) => 'M' + Array.from({ length: J + 1 }, (_, j) => `${f1(X(j))} ${f1(Y(a * (1 - q) ** j))}`).join('L');
    let s = vak(0, 0, b, h, '#fff'); [0, 10, 20, 30].forEach(p => { s += lijn(l, Y(p), r, Y(p), K.licht, 1.5) + tekst(l - 8, Y(p) + 5, p + '%', { anker: 'end', maat: 14 }); }); [0, 5, 10, 15, 20, 25].forEach(j => { s += tekst(X(j), o + 20, j, { anker: 'middle', maat: 14 }); }); s += tekst(r, h - 4, 'jaren op het dak', { anker: 'end', maat: 14 });
    s += pad(kr(23, .005), 'none', K.blauw, 5) + pad(kr(28, d), 'none', '#e0661a', 5); const kr0 = Math.log(28 / 23) / Math.log((1 - .005) / (1 - d));
    if (d > .005 && kr0 < J) s += rond(X(kr0), Y(23 * .995 ** kr0), 8, K.geel, K.inkt, 2.5);
    s += tekst(l + 8, Y(23) + 24, 'gewoon', { maat: 14.5, vet: 1, kleur: '#1f58a8', rand: 1 }) + tekst(l + 8, Y(28) - 8, 'dubbel', { maat: 14.5, vet: 1, kleur: '#a8450a', rand: 1 });
    return { h, s };
  });
  function slijtTekst() { const v = som(28, d2.v / 100) / som(23, .005) - 1, p = Math.abs(v * 100); zeg('slijt-tekst', Math.abs(v) < .012 ? '<b>Gelijkspel.</b> Bij deze slijtage leveren beide daken in 25 jaar ongeveer evenveel. Van de voorsprong in het lab is niets over.' : v > 0 ? `<b>Het dubbele paneel wint.</b> Het levert in 25 jaar ${nl(p)} procent meer stroom.${d2.v === .5 ? ' Zo zou het zijn als het even langzaam slijt als een gewoon paneel.' : ''}` : `<b>Het gewone paneel wint.</b> Het dubbele levert in 25 jaar ${nl(p)} procent minder stroom, hoewel het beter begint.`); }
  slijtTekst();
})();
