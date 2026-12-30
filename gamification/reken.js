/* Alle rekenregels van de pagina, zonder browser. Ook in Node na te rekenen: node -e "require('./reken.js')". */
(function (wortel) {
  'use strict';
  // Het vismeer: eerst vangen, dan groeien (logistisch). Hoeveelheden in ton.
  const MEER = { K: 100, r: 0.6, jaren: 15, boten: 4 };
  const groei = (s, r = MEER.r, K = MEER.K) => r * s * (1 - s / K);
  // wens: wat elke boot wil vangen. Is er te weinig, dan krijgt ieder naar verhouding.
  function vaar(stand, wens, eindeloos) {
    const som = wens.reduce((a, b) => a + b, 0), deel = eindeloos || som <= stand ? 1 : stand / som;
    const vangst = wens.map(w => w * deel), over = eindeloos ? stand : Math.max(0, stand - som * deel);
    return { vangst, over, stand: eindeloos ? stand : over < 0.5 ? 0 : over + groei(over) };
  }
  // Wat een ander volgend jaar wil: halverwege zichzelf en de grootste vangst van dit jaar, plus een ton erbij.
  const volgend = (eigen, grootste) => Math.min(12, (eigen + grootste) / 2 + 1);
  // Met een afspraak: samen nooit meer dan erbij kan groeien, en eerst terug naar half vol.
  const quotum = stand => Math.max(0, stand - MEER.K / 2) / MEER.boten;
  const houdbaar = () => (MEER.K / 2 + (MEER.jaren - 1) * groei(MEER.K / 2)) / MEER.boten;

  // De normale verdeling (Abramowitz en Stegun 7.1.26)
  function phi(z) { const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x), e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return z >= 0 ? (1 + e) / 2 : (1 - e) / 2; }
  const boven = d => phi(d), duel = d => phi(d / Math.SQRT2);

  // De taalapp: per minuut hoeveel punten elke regel geeft en hoeveel woorden na een maand blijven hangen. Verzonnen getallen.
  const WERK = {
    makkelijk: { naam: 'makkelijke lesjes overdoen', les: 0.5, minuut: 1, nieuw: 0, week: 0.02, blijft: 0.02 },
    nieuw: { naam: 'steeds nieuwe woorden', les: 0.2, minuut: 1, nieuw: 1, week: 0.25, blijft: 0.25 },
    ophalen: { naam: 'oude woorden uit het hoofd ophalen', les: 0.2, minuut: 1, nieuw: 0, week: 0.4, blijft: 0.4 },
    open: { naam: 'de app open laten staan', les: 0, minuut: 1, nieuw: 0, week: 0, blijft: 0, moeite: 0 }
  };
  const MINUTEN = 300, EIGEN = 0.3; // dertig dagen, tien minuten; uit zichzelf: driekwart van het beste
  function kim(regel, aandacht) {
    if (regel === 'geen') return { werk: null, woorden: MINUTEN * EIGEN };
    // de meeste punten per minuut; bij gelijke stand de minste moeite
    const werk = Object.values(WERK).sort((a, b) => b[regel] - a[regel] || (a.moeite ?? 1) - (b.moeite ?? 1))[0];
    return { werk, woorden: MINUTEN * ((1 - aandacht) * EIGEN + aandacht * werk.blijft) };
  }

  // De schatkist
  const KANS = 0.01, PRIJS = 2.5;
  const zonder = n => Math.pow(1 - KANS, n), nodig = p => Math.ceil(Math.log(1 - p) / Math.log(1 - KANS));
  const trek = toeval => Math.floor(Math.log(1 - toeval) / Math.log(1 - KANS)) + 1;

  const uit = { MEER, groei, vaar, volgend, quotum, houdbaar, phi, boven, duel, WERK, MINUTEN, kim, KANS, PRIJS, zonder, nodig, trek };
  if (typeof module !== 'undefined') module.exports = uit; else wortel.R = uit;
})(this);
