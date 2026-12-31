/* Kies zelf hoeveel materie en donkere energie er is en reken de uitdijing uit, terug en vooruit. Tempo nu: 67,66 km/s per miljoen parsec. */
(function () {
  'use strict';
  const K = window.Korrel, H = window.Heelal, { $, tekst, lijn } = K, ONS = H.eigen(H.OM, H.OL);
  function teken() {
    const om = +$('toe-m').value / 100, ol = +$('toe-l').value / 100, e = H.eigen(om, ol), svg = $('p-toe'), b = K.doek(svg, 380), X = t => 12 + (t + 20) / 60 * (b - 24), Y = a => 330 - a / 3.4 * 300, pad = (e, k, d, x) => { const p = e.punten.filter(([t, a]) => t - e.leeftijd <= 40 && a <= 3.35).map(([t, a]) => [X(t - e.leeftijd), Y(a)]); return lijn(p, k, d, x); }; let s = '';
    s += `<rect x="${X(0).toFixed(1)}" y="0" width="${(b - 12 - X(0)).toFixed(1)}" height="330" fill="#eee9fa"/>` + lijn([[12, 330], [b - 12, 330]], K.INKT, 2);
    for (const t of [-20, -10, 0, 10, 20, 30, 40]) s += lijn([[X(t), 330], [X(t), 337]], K.INKT, 2) + tekst(X(t), 356, t ? (b < 520 && t % 20 ? '' : Math.abs(t)) : 'nu', { maat: 15, vet: t ? 400 : 700, aan: t === -20 ? 'start' : t === 40 ? 'end' : 'middle' });
    s += tekst(12, 376, 'miljard jaar geleden', { aan: 'start', maat: 14.5 }) + tekst(b - 12, 376, 'miljard jaar vanaf nu', { aan: 'end', maat: 14.5 }) + pad(ONS, K.INKT, 3, 'stroke-dasharray="2 8"') + (e.stuit ? '' : pad(e, K.PROTON, 6)) + K.stip(X(0), Y(1), 8, '#ffd23f', `stroke="${K.INKT}" stroke-width="3"`) + tekst(12, 22, 'grootte', { aan: 'start', maat: 15, vet: 600 }); svg.innerHTML = s;
    $('o-toe-m').textContent = `${Math.round(om * 100)} procent`; $('o-toe-l').textContent = `${Math.round(ol * 100)} procent`; $('toe-oud').textContent = e.stuit ? 'geen begin' : `${K.rondaf(e.leeftijd, 3)} miljard jaar`;
    $('toe-lot').textContent = e.stuit ? 'onbekend' : e.keer ? `stort in over ${K.rondaf(e.eind - e.leeftijd)} miljard jaar` : ol > om / 2 ? 'dijt steeds sneller uit' : 'uitdijing remt steeds verder af';
    $('toe-tekst').textContent = e.stuit ? 'Zoveel donkere energie en zo weinig materie: dit heelal kromp eerst en keerde om. Een heet begin past er niet in, terwijl de achtergrondstraling laat zien dat dat er wel was.' : e.leeftijd < 12.5 ? 'Te jong. De oudste sterren zijn ongeveer 13 miljard jaar oud, en die kunnen niet ouder zijn dan het heelal.' : Math.abs(om - 0.31) < 0.025 && Math.abs(ol - 0.69) < 0.035 ? 'Dit is ons heelal, voor zover we weten. De eerste 7,7 miljard jaar remde de uitdijing af. Sindsdien versnelt ze.' : Math.abs(om + ol - 1) > 0.06 ? 'De leeftijd kan kloppen, maar de ruimte is hier gekromd. De vlekken in de gloed laten zien dat de som heel dicht bij 100 procent ligt.' : 'De leeftijd kan. Maar dan klopt de hoeveelheid materie niet met de vlekken in de gloed.';
  }
  ['toe-m', 'toe-l'].forEach(i => $(i).addEventListener('input', teken)); addEventListener('resize', teken); teken(); $('toe-ons').addEventListener('click', () => { $('toe-m').value = 31; $('toe-l').value = 69; teken(); });

  /* de twee soorten metingen van het tempo, met foutmarge */
  const M = [['Planck, SPT en ACT samen', 67.19, 0.38, 0], ['Planck', 67.27, 0.6, 0], ['SPT-3G', 66.66, 0.6, 0], ['H0DN, alle methoden', 73.5, 0.81, 1], ['SH0ES', 73.04, 1.04, 1]];
  const span = () => { const svg = $('p-span'), b = K.doek(svg, 300), X = v => 14 + (v - 65) / 11 * (b - 28); let s = ''; for (let v = 66; v <= 76; v += 2) s += lijn([[X(v), 8], [X(v), 268]], K.LIJN, 1) + tekst(X(v), 290, v, { maat: 15 }); M.forEach(([n, w, f, laat], i) => { const y = 42 + i * 50, k = laat ? K.PROTON : K.NEUTRON; s += lijn([[X(w - f), y], [X(w + f), y]], k, 5) + K.stip(X(w), y, 8, k) + tekst(laat ? Math.max(14, X(w - f)) : X(w - f), y - 14, n, { aan: laat && b < 620 ? 'end' : 'start', maat: 15, vet: 600 }); }); svg.innerHTML = s; };
  addEventListener('resize', span); span();
})();
