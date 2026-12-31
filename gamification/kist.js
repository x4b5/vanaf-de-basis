/* De schatkist met 1% kans op de gouden prijs, betaald in edelstenen of in euro's. */
(function () {
  'use strict';
  const { $, GOUD, BLAUW, ROOD, INKT, BLEEK, WIT, RAND, nl, reeks, vak, lijn, tekst, ster, zet, schuif } = G;
  let open = 0, goud = 0, eerste = 0, euro = false, vorige = false, spelers = null;
  const geld = n => euro ? '€ ' + nl(n * R.PRIJS, 2) : nl(n * 250) + ' edelstenen';
  const teken = zet('kistplaat', b => {
    const k = Math.min(b / 2 - 10, 190), x = 18, y = 34, w = k - 18, h = 96, deksel = open ? -18 : 0; let t = '';
    t += `<path d="M${x} ${y + 34 + deksel}v-12q0-20 20-20h${w - 40}q20 0 20 20v12z" fill="#7a5cf0" stroke="${INKT}" stroke-width="3" ${open ? 'opacity=".25"' : ''}/>`;
    t += (open ? vak(x + 8, y + 10, w - 16, 40, INKT) + (vorige ? ster(x + w / 2, y + 18, 32) : [0.22, 0.42, 0.62, 0.8].map((q, i) => vak(x + w * q - 8, y + 14 + (i % 2) * 6, 16, 16, BLEEK, 3, `stroke="${INKT}" stroke-width="1.5"`)).join('')) : '');
    t += vak(x, y + 36, w, h - 36, '#7a5cf0', 4, `stroke="${INKT}" stroke-width="3"`) + vak(x + w / 2 - 12, y + 28, 24, 26, GOUD, 4, `stroke="${INKT}" stroke-width="2.5"`);
    const tx = k + 24; [['Geopend', nl(open)], ['Gouden prijs', goud ? nl(goud) + ' keer' : 'nog niet'], ['Uitgegeven', geld(open)]].forEach(([a, c], i) => { t += tekst(tx, 34 + i * 40, a, { maat: 14 }) + tekst(tx, 53 + i * 40, c, { vet: true, maat: b < 420 ? 15 : 18 }); });
    return { h: 152, s: t };
  });
  const zeg = () => {
    $('kist-tekst').textContent = !open ? 'De kans op de gouden prijs is 1 op 100 per kist. Hoeveel wil je uitgeven om hem te krijgen?'
      : !goud ? `${nl(open)} ${open === 1 ? 'kist' : 'kisten'}, en nog geen gouden prijs. De kans dat je na zoveel kisten nog niets hebt, is ${nl(100 * R.zonder(open))}%. Bij de volgende kist is je kans op de prijs weer gewoon 1%.`
      : `Je eerste gouden prijs zat in kist ${nl(eerste)}.` + (euro ? ` Die kostte je € ${nl(eerste * R.PRIJS, 2)}.` : ' Wat dat in geld was? Zet de prijs in euro’s.');
  };
  const pak = () => { open++; vorige = Math.random() < R.KANS; if (vorige) { goud++; if (!eerste) eerste = open; } };
  $('kist-een').addEventListener('click', () => { pak(); teken(); zeg(); });
  $('kist-door').addEventListener('click', () => { do pak(); while (!vorige); teken(); zeg(); });
  $('kist-leeg').addEventListener('click', () => { open = goud = eerste = 0; vorige = false; teken(); zeg(); });
  $('kist-euro').addEventListener('click', e => { euro = !euro; e.currentTarget.setAttribute('aria-pressed', euro); teken(); tekenVelen(); zeg(); });
  const tekenVelen = zet('velenplaat', b => {
    const x0 = 16, w = b - 32, H = 130, top = 26, n = 12, bak = 50, stap = w / n, tel = Array(n).fill(0); let t = '';
    if (spelers) spelers.forEach(v => { tel[Math.min(n - 1, Math.floor((v - 1) / bak))]++; });
    else for (let i = 0; i < n; i++) tel[i] = 1000 * (R.zonder(i * bak) - (i === n - 1 ? 0 : R.zonder((i + 1) * bak)));
    const hoogst = 430; tel.forEach((v, i) => { const h = H * Math.min(1, v / hoogst), k = i < 2 ? GOUD : i < 6 ? '#b9a5f5' : ROOD; t += spelers ? vak(x0 + i * stap + 2, top + H - h, stap - 4, h, k, 2) : vak(x0 + i * stap + 2, top + H - h, stap - 4, h, 'none', 2, `stroke="${RAND}" stroke-width="1.5" stroke-dasharray="4 4"`); if (spelers && v && stap > 30) t += tekst(x0 + (i + 0.5) * stap, top + H - h - 6, nl(v), { anker: 'middle', maat: 14 }); });
    t += lijn(x0, top + H, x0 + w, top + H, INKT, 2) + [0, 2, 6, 11].map(i => tekst(x0 + i * stap + (i ? 0 : 2), top + H + 20, i === 11 ? '550+' : nl(i * bak), { maat: 14 })).join('') + tekst(x0, top + H + 44, 'Kisten tot de eerste gouden prijs', { maat: 14 });
    if (spelers) { const g = [...spelers].sort((a, c) => a - c), gem = spelers.reduce((a, c) => a + c, 0) / 1000; $('velen-tekst').textContent = `Na honderd kisten hadden ${nl(g.filter(v => v <= 100).length)} van de 1.000 spelers de gouden prijs. De helft was klaar binnen ${nl(g[499])} kisten. De ongelukkigste vijftig hadden er minstens ${nl(g[950])} nodig, dus ${geld(g[950])} of meer. Het gemiddelde was ${nl(gem)}.`; }
    return { h: top + H + 56, s: t };
  });
  $('velen').addEventListener('click', () => { spelers = reeks(1000, () => R.trek(Math.random())); tekenVelen(); $('velen').textContent = 'Nog eens duizend spelers'; });
  zeg();
})();
