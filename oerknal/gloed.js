/* De gloed van het hele heelal, gemeten door FIRAS aan boord van COBE. Punten: Fixsen e.a. 1996, golfgetal per cm en sterkte in MJy/sr, via NASA LAMBDA. */
(function () {
  'use strict';
  const K = window.Korrel, H = window.Heelal, { $, tekst, stip, lijn } = K;
  const DATA = [[2.27, 200.723], [2.72, 249.508], [3.18, 293.024], [3.63, 327.77], [4.08, 354.081], [4.54, 372.079], [4.99, 381.493], [5.45, 383.478], [5.9, 378.901], [6.35, 368.833], [6.81, 354.063], [7.26, 336.278], [7.71, 316.076], [8.17, 293.924], [8.62, 271.432], [9.08, 248.239], [9.53, 225.94], [9.98, 204.327], [10.44, 183.262], [10.89, 163.83], [11.34, 145.75], [11.8, 128.835], [12.25, 113.568], [12.71, 99.451], [13.16, 87.036], [13.61, 75.876], [14.07, 65.766], [14.52, 57.008], [14.97, 49.223], [15.43, 42.267], [15.88, 36.352], [16.34, 31.062], [16.79, 26.58], [17.24, 22.644], [17.7, 19.255], [18.15, 16.391], [18.61, 13.811], [19.06, 11.716], [19.51, 9.921], [19.97, 8.364], [20.42, 7.087], [20.87, 5.801], [21.33, 4.523]];
  function teken() {
    const T = +$('glo').value, svg = $('p-glo'), b = K.doek(svg, 330), L = 14, R = b - 14, X = v => L + v / 22 * (R - L), Y = v => 280 - v / 640 * 250, p = []; for (let v = 0.2; v <= 22; v += 0.2) p.push([X(v), Y(H.gloed(v, T))]);
    svg.innerHTML = lijn([[L, Y(0)], [R, Y(0)]], K.INKT, 2) + lijn(p, K.LICHT, 6) + DATA.map(([v, y]) => stip(X(v), Y(y), 5, K.INKT, 'stroke="#fff" stroke-width="1.500"')).join('') + tekst(L, 308, 'langere golven', { aan: 'start', maat: 15 }) + tekst(R, 308, 'kortere golven', { aan: 'end', maat: 15 }) + tekst(R, 24, 'sterkte van de straling', { aan: 'end', maat: 15 });
    const af = DATA.reduce((s, [v, y]) => s + Math.abs(H.gloed(v, T) - y), 0) / DATA.length; $('o-glo').textContent = `${K.vast(T, 3)} graden`;
    $('glo-tekst').textContent = af < 0.6 ? `Raak, op ${K.rondaf(af / 383 * 100, 1)} procent van de top na. De meetfout is kleiner dan de dikte van de lijn.` : T > 2.725 ? 'Te warm: de lijn ligt boven de punten.' : 'Te koud: de lijn blijft onder de punten.';
  }
  K.schuif('glo', teken);
})();
