/* Rekenwerk van de pagina over ADHD, zonder tekeningen. Werkt ook in Node: require('./model.js').
   Echte getallen uit onderzoek staan in GEMETEN; de rest zijn nagebootste voorbeelden en heten op de pagina ook zo. */
(function (w) {
  'use strict';
  const loting = zaad => () => { zaad = (zaad + 0x6D2B79F5) | 0; let t = Math.imul(zaad ^ (zaad >>> 15), 1 | zaad); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  /* oppervlak onder de normale verdeling, benadering van Abramowitz en Stegun 7.1.26 */
  const fi = x => { const z = Math.abs(x) / Math.SQRT2, t = 1 / (1 + 0.3275911 * z), e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z); return x < 0 ? (1 - e) / 2 : (1 + e) / 2; };
  const bult = x => Math.exp(-x * x / 2);
  /* trek uit elke groep één persoon: hoe vaak scoort die uit de hoogste groep het hoogst? */
  const paren = d => fi(d / Math.SQRT2);
  /* reactietijden in ms: een normaal deel plus een staart met trage uitschieters (ex-Gauss) */
  function reactietijden(n, staart, zaad, mu = 380, sigma = 45) {
    const r = loting(zaad); return Array.from({ length: n }, () => { const a = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), e = -Math.log(1 - r()); return mu + sigma * a + staart * e; });
  }
  const gem = l => l.reduce((a, b) => a + b, 0) / l.length;
  /* wat een later bedrag nu waard voelt (Mazur 1987) */
  const nuWaard = (bedrag, weken, k) => bedrag / (1 + k * weken);
  const GEMETEN = {
    reactie: 0.76, wachten: 0.43, amygdala: 0.19, lengte: (182.9 - 169.3) / 7,
    middel: { kind: { methylfenidaat: 0.78, amfetamine: 1.02, atomoxetine: 0.56 }, volwassen: { methylfenidaat: 0.49, amfetamine: 0.79, atomoxetine: 0.45 } }
  };
  w.Model = { loting, fi, bult, paren, reactietijden, gem, nuWaard, GEMETEN };
  if (typeof module !== 'undefined') module.exports = w.Model;
})(typeof window === 'undefined' ? {} : window);
