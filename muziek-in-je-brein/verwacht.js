/* Verwachting: een akkoordenrij met drie sloten, en de proef van Krumhansl en Kessler waarin je twaalf losse tonen een cijfer geeft. */
(function () {
  'use strict';
  const T = window.Teken, M = window.Meten, K = window.Klank, { $, f } = T, NAAM = ['C', 'Cis', 'D', 'Es', 'E', 'F', 'Fis', 'G', 'As', 'A', 'Bes', 'B'];

  // --- het slot ---
  const REEKS = [[48, 60, 64, 67], [53, 60, 65, 69], [50, 60, 65, 69], [55, 59, 62, 65]];
  const SLOT = [['Zoals verwacht', [48, 60, 64, 67], 0, 'Klaar. Je hoefde er niet over na te denken, en dat is precies het punt: je brein had dit akkoord al ingevuld.'], ['Een andere kant op', [57, 60, 64, 69], 0.45, 'Het klinkt niet fout, wel als een bocht. Musici noemen dit een bedrieglijk slot. Twee van de drie tonen zijn gelijk aan het verwachte akkoord, dus het lijkt er genoeg op om te misleiden.'], ['Uit een andere toonsoort', [53, 61, 65, 68], 1, 'Dit akkoord klinkt op zichzelf gewoon mooi. Het stoort alleen door wat ervoor kwam. Met zo’n akkoord maten de onderzoekers in Leipzig de reactie van het brein.'], ['Niets', null, 0, 'Het laatste akkoord blijft weg, en toch wacht je erop. Dat ongemakkelijke gevoel laat merken dat je brein al een slot had voorspeld. De lijn blijft hier vlak, omdat de schets alleen gaat over akkoorden die echt klinken.']];
  let slot = -1, tel = -1;
  function tekenSlot() {
    const el = $('p-slot'), b = T.svg(el, 330), w = b / 5.2, y = m => 158 - (m - 47) * 6; let s = '';
    const akkoord = (tonen, i, op) => tonen.map(m => T.balk(i * w + 4, y(m) - 5, w - 8, 10, T.kleur(M.hz(m)), 4, op ? `stroke="${T.INK}" stroke-width="2.500"` : '')).join('');
    REEKS.forEach((a, i) => { s += akkoord(a, i, Math.floor(tel) === i); });
    if (slot < 0 || tel < 3.9 && tel >= 0) s += `<rect x="${f(4 * w + 4)}" y="22" width="${f(w * 1.1)}" height="142" rx="8" fill="#fff1ea" stroke="#d9693f" stroke-width="2.500" stroke-dasharray="4 5"/>` + T.zeg('?', 4.55 * w + 4, 104, { anker: 'middle', maat: 30, kleur: '#a8431d' }); else if (SLOT[slot][1]) s += akkoord(SLOT[slot][1], 4, Math.floor(tel) >= 4);
    // schets van het verschil met een verwacht akkoord
    const y0 = 268, X = ms => 30 + (ms + 100) / 700 * (b - 40), uit = slot < 0 ? 0 : SLOT[slot][2], p = []; for (let ms = -100; ms <= 600; ms += 5) p.push([X(ms), y0 - uit * (42 * Math.exp(-(((ms - 180) / 45) ** 2)) + 20 * Math.exp(-(((ms - 500) / 90) ** 2)))]);
    s += T.balk(X(130), 214, X(230) - X(130), 62, '#ffe1d4', 6) + T.lijn(`M${f(X(-100))} ${y0}H${b - 6}`, '#b9a9b9', 1.5) + T.lijn(T.kromme(p), '#b0357a', 4); for (const ms of [0, 200, 400, 600]) s += T.lijn(`M${f(X(ms))} ${y0 + 8}v6`, T.INK, 1.5) + T.zeg(ms === 600 ? '600 ms' : ms, X(ms), y0 + 32, { anker: ms === 600 ? 'end' : 'middle', maat: 14.5 });
    el.innerHTML = s + T.zeg(b < 520 ? 'Extra hersenreactie (schets)' : 'Extra reactie van het brein na het slot (schets, naar Koelsch e.a.)', 0, 200, { vet: 1, maat: 14.5 });
  }
  $('slot-tekst').textContent = 'Kies hoe het afloopt. Raad vooraf hoe het gaat klinken.';
  T.keuze($('slot-keus'), SLOT.map(x => x[0]), i => { slot = i; const s = 0.62; $('slot-tekst').textContent = 'Luister…';
    K.start({ duur: 4 * s + 1.9, zet(nul, bus) { REEKS.forEach((a, k) => a.forEach(m => K.toon({ m, t: nul + k * s, d: s * 0.95, v: 0.8, naar: bus }))); SLOT[i][1]?.forEach(m => K.toon({ m, t: nul + 4 * s, d: 1.7, v: 0.8, naar: bus })); }, bij(t) { tel = Math.max(0, t / s); tekenSlot(); if (tel > 5.4) $('slot-tekst').textContent = SLOT[i][3]; }, weg() { tel = -1; if (slot === i) $('slot-tekst').textContent = SLOT[i][3]; tekenSlot(); } }); }, -1);

  // --- twaalf losse tonen ---
  let volgorde = [], nr = -1, cijfers = Array(12).fill(null), wacht = false; const knop = $('hoor-past');
  const cijferknoppen = [1, 2, 3, 4, 5, 6, 7].map(c => { const k = document.createElement('button'); k.type = 'button'; k.textContent = c; k.setAttribute('aria-label', `Cijfer ${c}`); k.disabled = true; k.addEventListener('click', () => geef(c)); $('past-cijfers').append(k); return k; });
  const aan = v => cijferknoppen.forEach(k => { k.disabled = !v; });
  function ronde() { wacht = true; aan(false); const m = 60 + volgorde[nr], s = 0.5; $('past-tekst').textContent = `Toon ${nr + 1} van 12.`; knop.textContent = 'Nog eens horen';
    K.start({ duur: 3 * s + 1.1, zet(nul, bus) { [[53, 60, 65, 69], [55, 59, 62, 67], [48, 60, 64, 67]].forEach((a, k) => a.forEach(x => K.toon({ m: x, t: nul + k * s, d: s * 0.94, v: 0.7, naar: bus }))); K.toon({ m, t: nul + 3 * s + 0.25, d: 0.8, v: 1.3, naar: bus }); }, bij(t) { if (t > 3 * s + 0.3) aan(true); }, weg() { if (wacht) aan(true); } }); }
  function geef(c) { cijfers[volgorde[nr]] = c; wacht = false; K.stop(); aan(false); nr++; past(); if (nr < 12) return ronde();
    const r = M.samenhang(cijfers, M.PROFIEL.groot); knop.textContent = 'Doe het opnieuw'; nr = -1;
    const t = r === null ? 'Je gaf overal hetzelfde cijfer, dus er valt niets te vergelijken.' : r > 0.75 ? 'Je hebt de westerse toonsoort diep in je oren zitten.' : r > 0.4 ? 'De grote lijn is hetzelfde, met eigen voorkeuren.' : 'Jouw oordeel wijkt duidelijk af. Dat kan door toeval komen, door andere muziek in je leven, of doordat je op iets anders lette, zoals de hoogte.';
    $('past-tekst').textContent = `${r === null ? '' : `Samenhang met het onderzoek: ${T.getal(r, 2)}, waarbij 1 precies gelijk is. `}${t}`; if (r !== null) window.Uitslag.zet('toonsoort', `Samenhang ${T.getal(r, 2)} met de luisteraars uit 1982.`); past(); }
  knop.addEventListener('click', () => { if (nr < 0) { volgorde = T.schud(NAAM.map((_, i) => i)); nr = 0; cijfers = Array(12).fill(null); past(); } ronde(); });
  function past() { const el = $('p-past'), klaar = cijfers.every(c => c != null), b = T.svg(el, 250), w = (b - 22) / 12, y0 = 204, Y = c => y0 - (c - 0.4) * 27; let s = ''; for (const c of [1, 4, 7]) s += T.lijn(`M20 ${f(Y(c))}H${b}`, '#e3dbe4', 1.2) + T.zeg(c, 0, Y(c) + 5, { maat: 14.5 });
    NAAM.forEach((n, i) => { const x = 22 + i * w, wit = !n.endsWith('s'); if (klaar) s += T.balk(x + w * 0.14, Y(cijfers[i]), w * 0.72, y0 - Y(cijfers[i]), T.kleur(M.hz(60 + i)), 3) + T.stip(x + w / 2, Y(M.PROFIEL.groot[i]), 6, '#fff', T.INK, 3); else if (cijfers[i] != null) s += T.balk(x + w * 0.14, y0 - 12, w * 0.72, 12, '#cfc3d1', 3); s += T.zeg(n, x + w / 2, y0 + 22, { anker: 'middle', maat: b < 480 ? 13.5 : 15, vet: wit }); });
    s += T.lijn(`M20 ${y0}H${b}`, T.INK, 1.5); s += klaar ? T.balk(0, 234, 14, 12, '#8aa4ad', 2) + T.zeg('jij', 20, 245, { maat: 14.5 }) + T.stip(62, 240, 5.5, '#fff', T.INK, 3) + T.zeg('gemiddelde in het onderzoek uit 1982', 74, 245, { maat: 14.5 }) : T.zeg('De balken verschijnen als je alle twaalf hebt gehad.', 0, 245, { maat: 14.5 }); el.innerHTML = s; }
  $('past-tekst').textContent = 'De tonen komen in willekeurige volgorde.'; T.opnieuw(() => { tekenSlot(); past(); });
})();
