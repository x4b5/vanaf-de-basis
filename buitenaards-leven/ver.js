/* Verre planeten: is er lucht te zien in ruis, wat leer je van niets vinden, en hoe leeg is een Melkweg met zenders. */
(function () {
  'use strict';
  const T = window.Teken, Z = window.Zoek, { $, tekst, stip, lijn, vak } = T;

  /* lucht of ruis: 36 metingen tussen 2 en 5,2 micrometer. Vaste gegevens van de planeet: TRAPPIST-1e, ring van 5 schaalhoogten van 8,5 km. */
  const N = 36, GOLF = Array.from({ length: N }, (_, i) => 2 + i * 3.2 / (N - 1)), HOOG = Z.luchtring(0.92, 0.1192, 8.5), RUIS = 160;
  const top = (g, m, b) => Math.exp(-(((g - m) / b) ** 2)), lucht = g => HOOG * Math.min(1, top(g, 4.3, .2) + .55 * top(g, 2.75, .12) + .5 * top(g, 3.35, .16));
  let echt, ruis, vlek, ronde = 0, goed = 0, open = false, sterk = false, rnd = Z.dobbel(Date.now() | 0);
  const klok = () => Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(2 * Math.PI * rnd());
  function nieuw() { echt = rnd() < .5; ruis = GOLF.map(klok); const m = 2.3 + rnd() * 2.6, h = 45 + rnd() * 25, s = (rnd() - .5) * 50; vlek = GOLF.map(g => h * top(g, m, .28) + s * (g - 3.6)); open = false; teken(); }
  function teken() {
    const n = +$('keer').value, svg = $('p-lucht'), b = T.doek(svg, 300), X = g => 16 + (g - 2) / 3.2 * (b - 32), Y = p => 175 - p * (.75), fout = RUIS / Math.sqrt(n); $('o-keer').textContent = n;
    const punt = GOLF.map((g, i) => (echt ? lucht(g) : 0) + ruis[i] * fout + (sterk ? vlek[i] : 0)), gem = punt.reduce((a, c) => a + c, 0) / N, klem = v => T.klem(v, 38, 262);
    svg.innerHTML = lijn(16, 268, b - 16, 268, T.INKT, 2) + tekst(16, 290, 'korte golven', { aan: 'start', maat: 15 }) + tekst(b - 16, 290, 'lange golven', { aan: 'end', maat: 15 }) + tekst(16, 20, 'meer licht tegengehouden ↑', { aan: 'start', maat: 15 }) +
      (open ? `<path d="${Array.from({ length: 120 }, (_, i) => { const g = 2 + i * 3.2 / 119; return (i ? 'L' : 'M') + X(g).toFixed(1) + ' ' + Y((echt ? lucht(g) : 0) - gem + 30).toFixed(1); }).join('')}" fill="none" stroke="${T.LEVEN}" stroke-width="5" stroke-linejoin="round"/>` : '') +
      GOLF.map((g, i) => lijn(X(g), klem(Y(punt[i] - gem + 30 - fout)), X(g), klem(Y(punt[i] - gem + 30 + fout)), T.GRIJS, 3) + stip(X(g), klem(Y(punt[i] - gem + 30)), 5, T.INKT)).join('');
    ['lucht-ja', 'lucht-nee'].forEach(i => { $(i).disabled = open; }); $('keer').disabled = open; $('lucht-nieuw').hidden = !open; $('vlekken').setAttribute('aria-pressed', sterk);
    if (!open) $('lucht-tekst').textContent = n < 6 ? 'Een handvol waarnemingen geeft vooral ruis. Kies hoe vaak je kijkt en geef dan je oordeel.' : 'Zie je een bult of verbeeld je je dat? Geef je oordeel.';
  }
  function kies(k) { open = true; ronde++; const ok = k === echt; if (ok) goed++; teken(); $('lucht-tekst').textContent = `${ok ? 'Goed.' : 'Mis.'} ${echt ? 'Deze planeet had wel lucht: de groene lijn is het echte signaal.' : 'Deze planeet was kaal. De groene lijn is het echte signaal, en die is vlak omdat er geen lucht is.'} ${sterk && !ok ? 'De vlekken op de ster zetten je op het verkeerde been. ' : ''}Stand: ${goed} van de ${ronde} goed. Met gokken haal je de helft.`; $('lucht-nieuw').focus({ preventScroll: true }); }
  $('lucht-ja').addEventListener('click', () => kies(true)); $('lucht-nee').addEventListener('click', () => kies(false)); $('lucht-nieuw').addEventListener('click', nieuw); $('vlekken').addEventListener('click', () => { sterk = !sterk; nieuw(); });
  nieuw(); T.volg(['keer'], teken);

  /* wat niets vinden je leert */
  T.volg(['aantal-pl', 'opmerk'], () => {
    const n = +$('aantal-pl').value, q = +$('opmerk').value / 100, g = Z.grens(n, q), svg = $('p-niets'), b = T.doek(svg, 108), vol = b - 24; $('o-aantal-pl').textContent = n; $('o-opmerk').textContent = `${Math.round(q * 100)} procent`;
    svg.innerHTML = vak(12, 38, vol, 34, '#e4e1ee', 10) + vak(12, 38, Math.max(5, vol * g), 34, '#7fc79c', 10) + tekst(12, 26, 'kan nog', { aan: 'start', maat: 15, vet: 600 }) + (g < .8 ? tekst(b - 12, 26, 'uitgesloten', { aan: 'end', maat: 15, vet: 600 }) : '') + tekst(12, 94, '0', { aan: 'start', maat: 15 }) + tekst(b - 12, 94, 'alle planeten', { aan: 'end', maat: 15 });
    $('niets-tekst').textContent = g >= 1 ? 'Je hebt nog niets geleerd: zelfs als overal leven is, kun je dit hebben gemist.' : `Hooguit ${T.procent(g)} van zulke planeten heeft dan leven. ${g < .15 ? 'Je weet dan dat leven op zulke planeten vrij zeldzaam is.' : 'Leven kan dan nog steeds op veel planeten voorkomen.'}`;
  });

  /* zenders in de Melkweg */
  const M = $('p-melk'), P = [], r2 = Z.dobbel(42); while (P.length < 6000) { const x = r2() * 2 - 1, y = r2() * 2 - 1; if (x * x + y * y < 1) P.push([x, y]); }
  T.volg(['om', 'zendt'], () => {
    const om = 10 ** +$('om').value, duur = 10 ** +$('zendt').value, n = Z.zenders(om, duur), { c, b, h } = T.canvas(M), R = Math.max(20, Math.min(b, h) / 2 - 8), x0 = b / 2, y0 = h / 2, wx = x0 + R * .52, wy = y0; $('o-om').textContent = `${T.veel(om, 1)} jaar`; $('o-zendt').textContent = `${T.veel(duur, 1)} jaar`;
    c.fillStyle = '#dcd6f0'; c.beginPath(); c.arc(x0, y0, R, 0, 7); c.fill(); c.strokeStyle = '#c3b9e6'; c.lineWidth = R * .11; c.lineCap = 'round';
    for (let a = 0; a < 4; a++) { c.beginPath(); for (let t = 0; t < 3.6; t += .06) { const q = R * .13 * Math.exp(t * .52), f = a * Math.PI / 2 + t; if (q > R * .93) break; c.lineTo(x0 + q * Math.cos(f), y0 + q * Math.sin(f)); } c.stroke(); }
    T.kolk?.(c, x0, y0, R); c.fillStyle = '#fff'; c.beginPath(); c.arc(x0, y0, R * .13, 0, 7); c.fill(); const k = n >= 1 ? Math.min(6000, Math.round(n)) : 0, d = Z.buur(n), dik = k > 1500 ? 1.8 : k > 200 ? 3 : 5; c.fillStyle = T.LEVEN;
    for (let i = 0; i < k; i++) { c.beginPath(); c.arc(x0 + P[i][0] * R, y0 + P[i][1] * R, dik, 0, 7); c.fill(); }
    if (n >= 1) { c.save(); c.beginPath(); c.arc(x0, y0, R + 4, 0, 7); c.clip(); c.strokeStyle = T.JIJ; c.lineWidth = 3; c.setLineDash([7, 6]); c.beginPath(); c.arc(wx, wy, Math.max(7, d / Z.R * R), 0, 7); c.stroke(); c.restore(); }
    c.fillStyle = T.JIJ; c.beginPath(); c.arc(wx, wy, 5, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    $('melk-n').textContent = n >= 1 ? T.veel(n) : 'meestal geen'; $('melk-d').textContent = n >= 1 ? `${T.veel(d)} lichtjaar` : 'niemand';
    $('melk-tekst').textContent = n < 1 ? `De ene beschaving is meestal al stil voordat de volgende begint te zenden. Er is slechts ${T.rond(n * 100, 1)} procent van de tijd iemand te horen.` : 2 * d > duur ? `Een vraag en een antwoord duren samen ${T.veel(2 * d)} jaar. Dat is langer dan een beschaving hier blijft zenden. Je kunt dus hooguit een bericht opvangen van een zender die intussen is gestopt.` : `Een vraag en een antwoord duren samen ${T.veel(2 * d)} jaar. Dat past binnen de tijd dat zij zenden, dus een gesprek kan.`;
  });
})();
