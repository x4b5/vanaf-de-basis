/* De 24 sterrenstelsels uit het artikel van Hubble (1929, tabel 1): afstand in miljoen parsec, snelheid in km/s. De lezer legt er zelf een lijn door. */
(function () {
  'use strict';
  const K = window.Korrel, { $, tekst, stip, lijn } = K;
  const DATA = [[0.032, 170], [0.034, 290], [0.214, -130], [0.263, -70], [0.275, -185], [0.275, -220], [0.45, 200], [0.5, 290], [0.5, 270], [0.63, 200], [0.8, 300], [0.9, -30], [0.9, 650], [0.9, 150], [0.9, 500], [1, 920], [1.1, 450], [1.1, 500], [1.4, 500], [1.7, 960], [2, 500], [2, 850], [2, 800], [2, 1090]];
  const LJ = 3.2616, fout = k => Math.sqrt(DATA.reduce((s, [d, v]) => s + (v - k * d) ** 2, 0) / DATA.length), BESTE = DATA.reduce((s, [d, v]) => s + d * v, 0) / DATA.reduce((s, [d]) => s + d * d, 0);
  function teken() {
    const k = +$('hub').value, svg = $('p-hub'), b = K.doek(svg, 380), L = 52, R = b - 14, O = 326, X = d => L + d / 2.2 * (R - L), Y = v => 268 - v / 1200 * 248; let s = '';
    for (const v of [0, 400, 800, 1200]) s += lijn([[L, Y(v)], [R, Y(v)]], K.LIJN, v ? 1 : 2.5) + tekst(L - 8, Y(v) + 5, K.vast(v), { aan: 'end', maat: 15 });
    for (const d of [0, 2, 4, 6]) s += tekst(X(d / LJ), O + 8, d, { maat: 15 }) + lijn([[X(d / LJ), Y(0) - 4], [X(d / LJ), Y(0) + 4]], K.INKT, 2);
    s += tekst(L, 14, 'km per seconde van ons af', { aan: 'start', maat: 15, vet: 600 }) + tekst(R, 362, 'afstand volgens Hubble, in miljoen lichtjaar', { aan: 'end', maat: 15, vet: 600 });
    const e = Math.min(2.2, 1180 / k); DATA.forEach(([d, v]) => { s += lijn([[X(d), Y(v)], [X(d), Y(Math.min(1180, k * d))]], K.LICHT, 1.5, 'opacity=".55"'); });
    s += lijn([[X(0), Y(0)], [X(e), Y(k * e)]], K.INKT, 5) + DATA.map(([d, v]) => stip(X(d), Y(v), 7, K.PROTON, 'stroke="#fff" stroke-width="1.500"')).join(''); svg.innerHTML = s;
    const j = 977.79 / k, f = fout(k) / fout(BESTE); $('o-hub').textContent = `${k} km/s per miljoen parsec`; $('hub-jaar').textContent = `${K.rondaf(j)} miljard jaar`;
    $('hub-tekst').textContent = k < 90 && k > 60 ? 'Dit is de helling die we nu meten. Ze loopt onder de meeste punten van Hubble door, want zijn afstanden waren veel te klein.' : f < 1.03 ? 'Beter past een lijn niet door deze punten. Maar gesteenten op aarde zijn 4 miljard jaar oud. De aarde zou dan ouder zijn dan het heelal. De fout zat in Hubbles afstanden: die waren veel te klein.' : k < BESTE ? 'De lijn ligt te laag: de meeste stelsels gaan sneller dan jij voorspelt.' : 'De lijn is te steil: de verre stelsels gaan langzamer dan jij voorspelt.';
  }
  K.schuif('hub', teken); $('hub-nu').addEventListener('click', () => K.zet('hub', 70)); $('hub-hem').addEventListener('click', () => K.zet('hub', 420));
})();
