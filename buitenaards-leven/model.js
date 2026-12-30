/* Al het rekenwerk van deze map, zonder browser, dus ook in Node na te rekenen: node -e "require('./model.js')".
   Kansen en aantallen lopen over tientallen nullen, daarom rekent bijna alles hier met de macht van tien. */
(function (wereld) {
  'use strict';
  const dobbel = z => () => { z |= 0; z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* 1. Terugkijken naar je eigen begin. Leven begint met een vaste kans per tijd (gemiddelde wachttijd w, in miljard jaar).
        Daarna zijn 4,2 miljard jaar nodig tot iemand kan terugkijken, en een aarde blijft 5,3 miljard jaar bruikbaar. */
  const DUUR = 5.3, SLIM = 4.2, VROEG = 0.2, UITERST = DUUR - SLIM, deel = (t, w) => -Math.expm1(-t / w);
  const terugblik = w => ({ leven: deel(DUUR, w), kijkers: deel(UITERST, w), vroeg: deel(VROEG, w) / deel(UITERST, w) });
  const begin = (u, w) => -w * Math.log1p(-u * deel(UITERST, w));     // startmoment op een planeet met kijkers

  /* 2. Straling op Mars. Dosis per jaar in milligray: Hassler e.a. 2014, tabel 3. De afbraak is geijkt op hun uitspraak dat van
        kleine moleculen vlak onder het oppervlak na 650 miljoen jaar nog een duizendste over is. */
  const DIEP = [0, 1, 2, 3], DOSIS = [76, 36.4, 8.7, 1.8], K = Math.log(1000) / (650 * 76 / 1000);
  const dosis = d => { const i = Math.min(2, Math.floor(d)), f = d - i; return Math.exp(Math.log(DOSIS[i]) * (1 - f) + Math.log(DOSIS[i + 1]) * f); };
  const over = (d, mln) => Math.exp(-K * dosis(d) * mln / 1000);

  /* 3. Een planeet schuift voor haar ster. Hoeveel miljoenste deel extra licht houdt de lucht tegen?  h = schaalhoogte in km, n = hoeveel schaalhoogten */
  const AARDE = 6371, ZON = 695700, luchtring = (straal, ster, h, n = 5) => 2 * straal * AARDE * n * h / (ster * ZON) ** 2 * 1e6;

  /* 4. Zenders in de Melkweg: elke `om` jaar een nieuwe, die `duur` jaar zendt. Gelijk verdeeld over een schijf met een straal van 50.000 lichtjaar. */
  const R = 50000, zenders = (om, duur) => duur / om, buur = n => R * Math.sqrt(Math.LN2 / n);

  /* 5. Niets gevonden bij n planeten, en je zou leven met kans q opmerken: het grootste aandeel levende planeten dat daar nog bij past (95 procent). */
  const grens = (n, q) => Math.min(1, (1 - 0.05 ** (1 / n)) / q);

  /* 6. De schatting. Elke stap heeft een laagste en hoogste waarde als macht van tien; daartussen is elke macht even waarschijnlijk. */
  const AANTAL = 20000, rnd = dobbel(1961), U = Array.from({ length: 8 }, () => Float64Array.from({ length: AANTAL }, rnd));
  const klok = i => Math.sqrt(-2 * Math.log(U[5][i] || 1e-12)) * Math.cos(2 * Math.PI * U[6][i]);
  const l10 = Math.log10, tussen = ([a, b], u) => a + (b - a) * u;
  /* Sandberg, Drexler en Ord 2018, tabel 1: het ontstaan van leven als toevalsproces met 50 machten van tien onzekerheid */
  const ontstaan = x => x < -8 ? x : l10(-Math.expm1(-(10 ** Math.min(x, 3))));
  function schat(s, apart) {
    const uit = new Float64Array(AANTAL);
    for (let i = 0; i < AANTAL; i++) uit[i] = apart
      ? 2 * U[0][i] + (U[1][i] - 1) + (U[7][i] - 1) + ontstaan(50 * klok(i)) + 3 * (U[2][i] - 1) + 2 * (U[3][i] - 1) + 2 + 8 * U[4][i]
      : tussen(s.sterren, U[0][i]) + tussen(s.planeten, U[1][i]) + tussen(s.leven, U[2][i]) + tussen(s.techniek, U[3][i]) + tussen(s.duur, U[4][i]);
    return uit;
  }
  /* alleen in de Melkweg: minder dan één. Alleen in alles wat we kunnen zien: minder dan één op tien miljard, dezelfde grens als in dat artikel. */
  const oordeel = lijst => { let a = 0, b = 0; for (const x of lijst) { if (x < 0) a++; if (x < -10) b++; } const op = Float64Array.from(lijst).sort(); return { melkweg: a / lijst.length, heelal: b / lijst.length, midden: op[lijst.length >> 1], gemiddeld: l10(lijst.reduce((s, x) => s + 10 ** x, 0) / lijst.length) }; };
  const STAPPEN = ['sterren', 'planeten', 'leven', 'techniek', 'duur'];
  const aandeel = s => { const v = STAPPEN.map(k => (s[k][1] - s[k][0]) ** 2), t = v.reduce((a, b) => a + b, 0); return t ? v.map(x => x / t) : v; };

  const M = { dobbel, terugblik, begin, UITERST, VROEG, dosis, over, luchtring, zenders, buur, R, grens, schat, oordeel, aandeel, STAPPEN, l10 };
  if (typeof module !== 'undefined') module.exports = M; else wereld.Zoek = M;
})(typeof window === 'undefined' ? globalThis : window);
