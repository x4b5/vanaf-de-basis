/* Proeven over bijna altijd goed: honderd taxibedrijven met geluk of pech, en twaalf robots met dezelfde klus. */
(function () {
  'use strict';
  const { K, $, f1, nl, lijn, rond, vak, zet, schuif, rij, zeg } = Teken;
  // gemiddelde afstand tussen twee ongelukken met een menselijke bestuurder, VS 2013: 1 dode per 100 en 77 gewonden per 100 miljoen mijl
  const R = { gewond: 160.934e6 / 77, dood: 160.934e6 }, WAYMO = 676e6; let soort = 'gewond';
  const groot = n => n >= 1e9 ? nl(n / 1e9, 1) + ' miljard' : n >= 1e6 ? nl(n / 1e6, n < 1e7 && n % 1e6 ? 1 : 0) + ' miljoen' : nl(Math.round(n / 1000) * 1000);
  const rond2 = n => { const m = 10 ** (Math.floor(Math.log10(n)) - 1); return Math.round(n / m) * m; };
  let exact = 0; const km = () => exact || rond2(10 ** s.v);
  const s = schuif('taxi-km', x => groot(rond2(10 ** x)) + ' km', () => { exact = 0; taxi(); taxiTekst(); });
  const orde = Array.from({ length: 100 }, (_, i) => (i * 37 + 11) % 100), schoon = () => Math.round(100 * Math.exp(-km() / R[soort]));
  const taxi = zet('p-taxi', b => {
    const kol = b < 480 ? 10 : 20, w = (b - 16) / kol, h = Math.min(w * .82, 36), n = schoon(); let t = '';
    orde.forEach((o, i) => { const x = 8 + (i % kol) * w, y = 8 + Math.floor(i / kol) * h, g = o < n, W = w - 6, H = h - 11, c = g ? K.groen : K.rood; t += vak(x + W * .22 + 3, y + 1, W * .52, H * .6, g ? '#a5dcc1' : '#f4b3ab', 3, K.inkt, 1.4) + vak(x + 3, y + H * .42, W, H * .5, c, 3, K.inkt, 1.4) + rond(x + 3 + W * .25, y + H * .95, 3, K.inkt) + rond(x + 3 + W * .77, y + H * .95, 3, K.inkt); if (!g) t += lijn(x + 3 + W * .3, y + 2, x + 3 + W * .7, y + H - 1, K.inkt, 2.6) + lijn(x + 3 + W * .7, y + 2, x + 3 + W * .3, y + H - 1, K.inkt, 2.6); });
    return { h: Math.ceil(100 / kol) * h + 12, s: t };
  });
  function taxiTekst() {
    const n = schoon(), wat = soort === 'gewond' ? 'ongeluk met een gewonde' : 'dodelijk ongeluk', rest = Math.exp(-km() / R[soort]) * 100, half = rest < 1 ? 'Minder dan één' : n;
    let t = `<b>${n === 100 ? 'Vrijwel alle 100' : half + ' van de 100'} bedrijven ${n === 1 || half === 'Minder dan één' ? 'had' : 'hadden'} na ${groot(km())} kilometer nog geen ${wat}.</b> `;
    t += rest > 5.5 ? 'Toch rijden ze geen van alle beter dan een mens. Wie nu zegt ‘bij ons ging nog nooit iets mis’, heeft dus nog niets bewezen.' : 'Een schone lei is nu bijna niet meer met geluk te verklaren. De grens ligt rond ' + groot(rond2(3 * R[soort])) + ' kilometer. Pas daarna telt ‘nul ongelukken’ als bewijs.';
    if (exact) t += soort === 'dood' ? ' Let op: Waymo zelf heeft geen schone lei. Het was bij drie dodelijke ongelukken betrokken, volgens de verslagen steeds zonder schuld. Dan zijn er meer kilometers nodig om te kunnen vergelijken.' : ' Voor gewonden heeft Waymo dus meer dan genoeg gereden om een vergelijking met mensen te maken. Waymo had zelf ook ongelukken met gewonden. Je vergelijkt dan hoe vaak ze gebeuren.';
    zeg('taxi-tekst', t);
  }
  rij('taxi-soort', [['gewond', 'Ongeluk met een gewonde'], ['dood', 'Dodelijk ongeluk']], soort, k => { soort = k; taxi(); taxiTekst(); });
  $('taxi-waymo').addEventListener('click', () => { s.v = Math.log10(WAYMO); exact = WAYMO; $('o-taxi-km').textContent = '676 miljoen km'; taxi(); taxiTekst(); }); taxiTekst();

  /* ---------- robots: elke rij faalt bij de eerste fout; de rijen zijn gelijk verdeeld over de kansen, dus het beeld klopt met de formule ---------- */
  const KANS = [90, 95, 98, 99, 99.5, 99.9, 99.99], p = schuif('robot-p', i => nl(KANS[i], KANS[i] % 1 ? (KANS[i] === 99.99 ? 2 : 1) : 0) + '% van de keren', () => { robot(); robotTekst(); }), n = schuif('robot-n', x => String(x), () => { robot(); robotTekst(); });
  const volg = [5, 9, 1, 7, 3, 11, 0, 6, 10, 2, 8, 4];
  const robot = zet('p-robot', b => {
    const N = n.v, x0 = 40, w = (b - x0 - 34) / N, rh = 25; let t = '';
    volg.forEach((o, r) => { const fout = Math.floor(Math.log(1 - (o + .5) / 12) / Math.log(KANS[p.v] / 100)), y = 8 + r * rh, klaar = fout >= N;
      t += vak(9, y + 1, 18, 15, klaar ? '#a5dcc1' : '#f4b3ab', 4, K.inkt, 1.8) + rond(14.5, y + 8, 2, K.inkt) + rond(21.5, y + 8, 2, K.inkt);
      for (let i = 0; i < N; i++) t += vak(x0 + i * w, y + 1, Math.max(1.5, w - (w > 5 ? 2 : .8)), 15, i < fout ? K.groen : i === fout ? K.rood : K.licht, w > 6 ? 2 : 0);
      if (!klaar) { const x = x0 + (fout + .5) * w; t += lijn(x - 6, y + 2, x + 6, y + 15, K.inkt, 2.6) + lijn(x + 6, y + 2, x - 6, y + 15, K.inkt, 2.6); } else t += `<path d="M${f1(b - 27)} ${y + 9}l6 6l11 -13" fill="none" stroke="${K.groen}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`; });
    return { h: 12 * rh + 10, s: t };
  });
  function robotTekst() { const k = (KANS[p.v] / 100) ** n.v * 100, f = 100 - k; zeg('robot-tekst', `<b>De hele klus lukt in ${k > 99 ? nl(k, 1) : k < 1 ? 'minder dan 1' : nl(k)} procent van de keren.</b> ${k < 50 ? `Eén handeling lukt in ${nl(KANS[p.v], KANS[p.v] % 1 ? 1 : 0)} procent van de keren, en toch mislukt de klus vaker wel dan niet.` : k < 90 ? 'Dat klinkt aardig, maar jij moet er steeds bij blijven om in te grijpen.' : k < 99 ? `Nu gaat het ongeveer eens per ${nl(100 / f)} keer mis. Doe je de klus elke dag, dan is dat nog steeds meerdere keren per jaar.` : 'Nu begint het op een apparaat te lijken waar je niet meer naar omkijkt.'}`); }
  robotTekst();
})();
