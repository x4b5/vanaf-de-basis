/* Al het rekenwerk van de pagina, zonder scherm. Werkt ook in Node: require('./model.js'). */
(function (wereld) {
  'use strict';
  const ggd = (a, b) => b ? ggd(b, a % b) : a;

  /* ---- het hotel: iedereen gaat van kamer n naar kamer n × keer + plus ---- */
  const verhuis = (n, keer, plus) => n * keer + plus;
  const vrij = (k, keer, plus) => k <= plus || (k - plus) % keer !== 0;          // is kamer k leeg na de verhuizing?
  const hoeveelVrij = (keer, plus) => keer > 1 ? Infinity : plus;
  const vrijeKamers = (tot, keer, plus) => { const uit = []; for (let k = 1; k <= tot; k++) if (vrij(k, keer, plus)) uit.push(k); return uit; };

  /* ---- bussen: na hoeveel uitstappers is stoel s van bus b aan de beurt? Oneindig is nooit. ---- */
  const VOLGORDE = {
    bus: (b, s) => b === 1 ? s : Infinity,
    stoel: (b, s) => s === 1 ? b : Infinity,
    schuin: (b, s) => (b + s - 2) * (b + s - 1) / 2 + b,
    hoek: (b, s) => { const m = Math.max(b, s); return (m - 1) * (m - 1) + (s === m ? b : m + (m - s)); }
  };

  /* ---- breuken: schuin door het rooster, dubbele overslaan ---- */
  function breuken(aantal) { const uit = []; for (let som = 2; uit.length < aantal; som++) for (let t = 1; t < som && uit.length < aantal; t++) if (ggd(t, som - t) === 1) uit.push([t, som - t]); return uit; }
  function plekBreuk(t, n) { const g = ggd(t, n); t /= g; n /= g; let plek = 0; for (let som = 2; som <= t + n; som++) for (let i = 1; i < som; i++) { if (ggd(i, som - i) === 1) plek++; if (som === t + n && i === t) return plek; } return plek; }

  /* ---- paren: het n-de lid van een reeks, en hoeveel er tussen 1 en n liggen ---- */
  const REEKS = {
    even: { f: n => 2 * n, tot: n => Math.floor(n / 2) },
    kwadraat: { f: n => n * n, tot: n => Math.floor(Math.sqrt(n)) },
    honderd: { f: n => 100 * n, tot: n => Math.floor(n / 100) },
    heel: { f: n => n % 2 ? (1 - n) / 2 : n / 2, tot: n => 2 * n + 1 }
  };

  /* ---- de diagonaal ---- */
  const anders = lijst => lijst.map((rij, i) => 1 - rij[i]);                       // twee tekens
  const ontbreekt = lijst => lijst.map((rij, i) => rij[i] === 5 ? 4 : 5);         // cijfers; nooit 0 of 9
  const zelfde = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

  /* cijfers om en om: van een punt in het vierkant naar een punt op de lijn */
  const weef = (x, y) => [...x].map((c, i) => c + y[i]).join('');

  const M = { ggd, verhuis, vrij, hoeveelVrij, vrijeKamers, VOLGORDE, breuken, plekBreuk, REEKS, anders, ontbreekt, zelfde, weef };
  if (typeof module !== 'undefined') module.exports = M; else wereld.Model = M;
})(this);
