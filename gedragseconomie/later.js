/* Nu of later: twee keer dezelfde vraag, vandaag en over een jaar. Daarna de twee beloningen die elkaar in de tijd kruisen. */
(function () {
  'use strict';
  const { $, INK, JIJ, REKEN, ANDER, WINST, BLEEK, WIT, svg, zeg, lijn, stip, balk, kaart, opnieuw, getal, euro, kaartjes, schuif, balken } = window.Teken;
  const blok = [{ antw: [], a: 'Vandaag', b: 'Over een maand' }, { antw: [], a: 'Over 12 maanden', b: 'Over 13 maanden' }]; let nu = 0;
  function vraag() {
    const q = blok[nu], s = M.wacht(q.antw);
    if (s.klaar) { q.prijs = s.prijs; q.open = s.open; if (nu === 0) { nu = 1; return vraag(); } return klaar(); }
    $('later-vraag').textContent = nu === 0 ? 'Wat heb je liever?' : 'En als het nog ver weg is?';
    $('later-stap').textContent = `Deel ${nu + 1} van 2, keuze ${q.antw.length + 1}`;
    kaartjes($('later-keus'), [[euro(100), q.a], [euro(s.vraag), q.b]], i => { q.antw.push(i === 1); vraag(); });
  }
  function klaar() {
    $('later-keus').innerHTML = ''; $('later-vraag').textContent = 'Zo veel wilde je hebben voor een maand wachten'; $('later-stap').textContent = 'Bedrag dat voor jou ongeveer evenveel waard is als € 100 een maand eerder.'; $('later-uit').hidden = false;
    const [p, q] = blok.map(o => o.prijs), b = M.beta(p, q); staaf();
    $('later-tekst').textContent = b < .97 ? 'Wachten viel je zwaarder toen het om vandaag ging. Over een jaar is dezelfde maand wachten opeens minder erg. Dat heet voorkeur voor het heden.' : b > 1.03 ? 'Je had juist meer geduld als het om vandaag ging. Dat komt ook voor.' : 'Je was twee keer ongeveer even geduldig. Dat past bij de rekenaar, de denkbeeldige mens die alles nuchter uitrekent. Bij geld kiezen veel mensen zo.';
    if (p > 125 || blok[0].open) $('later-tekst').textContent += ` Let op: je vraagt per maand ${blok[0].open ? 'meer dan 100' : 'ongeveer ' + Math.round(p - 100)} procent rente.`;
    window.Bewaar.zet('later', [Math.round(p), Math.round(q)]);
  }
  const staaf = opnieuw(() => { if ($('later-uit').hidden) return; const t = o => (o.open ? 'meer dan ' : '') + euro(o.open ? 200 : Math.round(o.prijs)); balken($('p-later'), [['Vandaag of over een maand', blok[0].prijs, JIJ, t(blok[0])], ['Over 12 of 13 maanden', blok[1].prijs, JIJ, t(blok[1])]], 230); });
  $('later-opnieuw').addEventListener('click', () => { blok.forEach(o => { o.antw = []; }); nu = 0; $('later-uit').hidden = true; vraag(); }); vraag();

  // de wekker: uitslapen is klein en dichtbij, uitgerust sporten is groot en later
  const el = $('p-kruis'), sk = schuif('ongeduld', v => v < 8 ? 'weinig' : v < 20 ? 'gemiddeld' : 'veel', () => kruis()), st = schuif('moment', v => v === 0 ? 'nu' : `${v} uur van tevoren`, () => kruis());
  const kruis = opnieuw(() => {
    const k = sk.v / 100, t = st.v, b = svg(el, 300), x = u => 14 + (b - 28) * (24 - u) / 34, top = 100, y = v => 236 - 1.95 * v, K = 50, G = 80; let d1 = '', d2 = '';
    for (let u = 24; u >= 0; u -= .5) d1 += `${u === 24 ? 'M' : 'L'}${x(u)} ${y(M.hyper(K, u, k))}`;
    for (let u = 24; u >= -10; u -= .5) d2 += `${u === 24 ? 'M' : 'L'}${x(u)} ${y(M.hyper(G, u + 10, k))}`;
    const v1 = M.hyper(K, t, k), v2 = M.hyper(G, t + 10, k), wint = v1 > v2;
    el.innerHTML = lijn(`M10 ${y(0)}H${b - 10}`, '#b9b19c', 1.5) + balk(x(0) - 5, y(K), 10, 1.95 * K, ANDER, 2) + balk(x(-10) - 10, y(G), 10, 1.95 * G, WINST, 2) + lijn(d1, ANDER, 4.5) + lijn(d2, WINST, 4.5) + lijn(`M${x(t)} ${y(0)}V${y(Math.max(v1, v2)) - 4}`, INK, 2, 'stroke-dasharray="4 5"') + stip(x(t), y(v1), 7, wint ? JIJ : WIT, INK, 2.5) + stip(x(t), y(v2), 7, wint ? WIT : JIJ, INK, 2.5)
      + zeg('uitslapen', x(0) - 12, y(K) - 8, { anker: 'end', vet: true, kleur: '#7a3590' }) + zeg('fit zijn', x(-10) - 4, y(G) - 10, { anker: 'end', vet: true, kleur: '#14724a' }) + zeg('avond', x(9), 258, { anker: 'middle', maat: 14 }) + zeg('de wekker', x(0), 258, { anker: 'middle', maat: 14 }) + zeg('later die dag', b - 10, 276, { anker: 'end', maat: 14 });
    $('kruis-tekst').textContent = (t === 0 ? 'De wekker gaat. ' : `Nog ${t} uur tot de wekker. `) + (wint ? 'Nu weegt uitslapen het zwaarst, en je blijft liggen.' : 'Nu weegt fit zijn het zwaarst, en je bent vast van plan om op te staan.');
  });
})();
