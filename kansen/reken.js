/* Alle kansrekening van de pagina, zonder browser. In Node na te rekenen: const K = require('./reken.js'). */
(function (wereld) {
  'use strict';
  // ln(n!) met een tabel, zodat grote aantallen niet overlopen
  const LF = [0];
  const lnFac = n => { for (let i = LF.length; i <= n; i++) LF[i] = LF[i - 1] + Math.log(i); return LF[n]; };
  const lnBoven = (n, k) => k < 0 || k > n ? -Infinity : lnFac(n) - lnFac(k) - lnFac(n - k);
  const som = (van, tot, f) => { let s = 0; for (let i = van; i <= tot; i++) s += f(i); return s; };

  // binomiaal: kans op precies k, en op minstens k treffers in n pogingen
  const bin = (n, k, p) => p <= 0 ? +(k === 0) : p >= 1 ? +(k === n) : Math.exp(lnBoven(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
  const binMinstens = (n, k, p) => som(k, n, i => bin(n, i, p));

  // kans dat in n eerlijke worpen ergens een reeks van minstens k gelijke kanten zit
  function reeksKans(n, k) {
    if (k <= 1) return 1; if (k > n) return 0;
    let staat = Array(k).fill(0), raak = 0; staat[1] = 1;          // staat[j]: de lopende reeks is j lang
    for (let i = 2; i <= n; i++) {
      const nieuw = Array(k).fill(0);
      for (let j = 1; j < k; j++) { nieuw[1] += staat[j] / 2; if (j + 1 >= k) raak += staat[j] / 2; else nieuw[j + 1] += staat[j] / 2; }
      staat = nieuw;
    }
    return raak;
  }
  const langste = rij => { let beste = { lengte: 0, van: 0 }, van = 0; for (let i = 1; i <= rij.length; i++) if (i === rij.length || rij[i] !== rij[van]) { if (i - van > beste.lengte) beste = { lengte: i - van, van }; van = i; } return beste; };

  // verjaardagen: kans op minstens één gedeelde dag, en het aantal paren
  const verjaardag = (n, dagen = 365) => { let geen = 1; for (let i = 0; i < n; i++) geen *= (dagen - i) / dagen; return 1 - geen; };
  const paren = n => n * (n - 1) / 2;

  // hypergeometrisch: van N diensten waren er n van haar; K diensten met een incident. Kans dat er minstens k bij haar vallen.
  const hyperMinstens = (N, K, n, k) => som(k, Math.min(K, n), i => Math.exp(lnBoven(K, i) + lnBoven(N - K, n - i) - lnBoven(N, n)));

  // test: per 1000 mensen, met basiskans, gevoeligheid en kans op vals alarm
  const test = (basis, gevoelig, vals) => { const echt = basis * gevoelig, loos = (1 - basis) * vals; return { echt, loos, gemist: basis - echt, voorspellend: echt / (echt + loos) }; };

  // normale verdeling: kans dat |Z| groter is dan z (Abramowitz en Stegun 7.1.26)
  const buiten = z => { const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x); return ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); };
  const sf = (p, n) => Math.sqrt(p * (1 - p) / n);

  // ogen van d dobbelstenen samen: de volledige verdeling
  const ogen = d => { let v = [1]; for (let i = 0; i < d; i++) { const w = Array(v.length + 6).fill(0); v.forEach((p, s) => { for (let o = 1; o <= 6; o++) w[s + o] += p / 6; }); v = w; } return v; };

  // peiling met selectieve deelname: p is het echte aandeel, d de deelname van deze kiezers ten opzichte van de rest
  const scheef = (p, d) => p * d / (p * d + 1 - p);

  // toeval met een vaste start, zodat een berekening elke keer hetzelfde geeft
  const zaad = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  // Tussentijds kijken: er is niets te vinden, en je toetst na elke portie. Hoe vaak zie je toch een keer p < 0,05?
  function gluren(keren, proeven = 4000) {
    const r = zaad(7); let raak = 0;
    for (let i = 0; i < proeven; i++) { let s = 0; for (let k = 1; k <= keren; k++) { s += gauss(r); if (Math.abs(s) / Math.sqrt(k) > 1.96) { raak++; break; } } }
    return raak / proeven;
  }

  const K = { bin, binMinstens, reeksKans, langste, verjaardag, paren, hyperMinstens, test, buiten, sf, ogen, scheef, zaad, gluren };
  if (typeof module !== 'undefined') module.exports = K; else wereld.K = K;
})(this);
