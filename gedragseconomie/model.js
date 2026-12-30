/* Alle rekenwerk van deze pagina, zonder scherm. Werkt ook in Node: node -e "console.log(require('./model.js').grens([true,false]))" */
(function (thuis) {
  'use strict';
  const M = {};

  /* Muntje: kop wint 100, munt verliest L. Steeds halveren tussen 'nog wel' en 'niet meer'. */
  M.MUNTVRAGEN = 6;
  M.munt = antw => { let lo = 0, hi = 200; for (const ja of antw) { const m = (lo + hi) / 2; if (ja) lo = m; else hi = m; } const vraag = (lo + hi) / 2; return { lo, hi, vraag, lambda: 100 / vraag }; };
  /* Waardefunctie uit de prospecttheorie. */
  M.waarde = (x, lambda, alfa) => x >= 0 ? Math.pow(x, alfa) : -lambda * Math.pow(-x, alfa);
  /* Kansgewicht, Tversky en Kahneman (1992). */
  M.gewicht = (p, g) => Math.pow(p, g) / Math.pow(Math.pow(p, g) + Math.pow(1 - p, g), 1 / g);

  /* Twee keuzes tegelijk: alle uitkomsten van de combinatie, van slecht naar goed. */
  M.samen = (eerste, tweede) => {
    const E = { A: [[1, 240]], B: [[.25, 1000], [.75, 0]] }[eerste], T = { C: [[1, -750]], D: [[.75, -1000], [.25, 0]] }[tweede], uit = new Map();
    E.forEach(([p, x]) => T.forEach(([q, y]) => uit.set(x + y, (uit.get(x + y) || 0) + p * q)));
    return [...uit].map(([x, p]) => ({ x, p })).sort((a, b) => a.x - b.x);
  };

  /* Nu of later: welk bedrag over een maand is evenveel waard als 100 nu? Zoeken in een vaste lijst. */
  M.BEDRAGEN = [101, 103, 106, 110, 115, 121, 130, 145, 170, 200];
  M.wacht = antw => { let lo = -1, hi = M.BEDRAGEN.length; for (const w of antw) { const m = Math.floor((lo + hi) / 2); if (hi - lo <= 1) break; if (w) hi = m; else lo = m; } const klaar = hi - lo <= 1;
    const onder = lo < 0 ? 100 : M.BEDRAGEN[lo], boven = hi >= M.BEDRAGEN.length ? 230 : M.BEDRAGEN[hi]; return { klaar, vraag: klaar ? null : M.BEDRAGEN[Math.floor((lo + hi) / 2)], prijs: (onder + boven) / 2, open: hi >= M.BEDRAGEN.length }; };
  /* prijs nu = 100/(beta.delta), prijs straks = 100/delta, dus beta = straks/nu */
  M.beta = (nu, straks) => straks / nu;
  /* Hyperbolisch: hoe zwaar weegt een bedrag dat t dagen weg is? */
  M.hyper = (bedrag, t, k) => bedrag / (1 + k * t);
  /* Hoeveel dagen vooraf kiest iemand nog voor de grote beloning (tien dagen na de kleine)? */
  M.kantel = (klein, groot, gat, k) => { const t = (klein * (1 + k * gat) - groot) / (k * (groot - klein)); return t; };

  /* Ultimatumspel: kans dat een bod van 0 tot 10 munten wordt geweigerd. Vuistregel: onder een vijfde ongeveer de helft. */
  M.weiger = bod => 1 / (1 + Math.exp((bod - 1.9) / .75));
  /* Dictatorspel, Engel (2011): deel dat niets, een deel, de helft of alles geeft */
  M.ENGEL = { niets: 36.1, helft: 16.7, alles: 5.4, gemiddeld: 28.35 };

  /* De pot: vier mensen, 20 munten per ronde, inleg keer 1,6 en eerlijk verdeeld (0,4 terug per munt).
     De drie anderen richten zich op de groep. Zonder boete leggen ze net iets minder in dan het gemiddelde, met boete trekken ze naar boven. */
  M.potBegin = () => [14, 10, 6];
  M.potRonde = (jij, anderen, boete) => {
    const alle = [jij, ...anderen], som = alle.reduce((a, b) => a + b, 0), gem = som / 4, uit = alle.map(c => 20 - c + .4 * som);
    const straf = alle.map((c, i) => { if (!boete) return 0; const rest = (som - c) / 3; return Math.max(0, rest - c) * 1.2; });
    const volgende = anderen.map((c, i) => boete ? Math.min(20, c + .32 * (20 - c) * (c < gem ? 1.1 : .75)) : Math.max(0, .5 * c + .5 * gem - [.4, .8, 1.3][i]));
    return { gem, som, uit: uit.map((u, i) => u - straf[i]), straf, volgende };
  };

  /* Kilometertellers: echt gereden afstanden zijn een scheve bult, de verzonnen reeks is een vlak blok tot 50.000. */
  M.loterij = zaad => () => { zaad |= 0; zaad = zaad + 0x6D2B79F5 | 0; let t = Math.imul(zaad ^ zaad >>> 15, 1 | zaad); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  M.normaal = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  M.tellers = (n, echt, zaad) => { const r = M.loterij(zaad); return Array.from({ length: n }, () => { if (!echt) return Math.floor(r() * 50000); const x = Math.exp(Math.log(12000) + .55 * M.normaal(r)); return r() < .35 ? Math.round(x / 1000) * 1000 : Math.round(x); }); };
  M.bakjes = (a, breed, n) => { const b = Array(n).fill(0); a.forEach(x => { b[Math.min(n - 1, Math.floor(x / breed))]++; }); return b; };

  if (typeof module !== 'undefined' && module.exports) module.exports = M; else thuis.M = M;
})(this);
