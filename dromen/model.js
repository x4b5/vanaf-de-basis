/* Alles wat gerekend wordt, zonder browser, dus ook in Node na te rekenen. */
(function (uit) {
  'use strict';
  /* Een nacht van acht uur in blokken [stadium, minuten]. Schematisch: veel diepe slaap vooraan, veel REM achteraan. REM is 21 procent. */
  const NACHT = [['N1', 6], ['N2', 22], ['N3', 38], ['N2', 12], ['REM', 6], ['N2', 26], ['N3', 30], ['N2', 16], ['REM', 14], ['N2', 44], ['N3', 12], ['N2', 16], ['REM', 22], ['N2', 64], ['REM', 28], ['N2', 62], ['REM', 32], ['N1', 4], ['N2', 26]];
  const DUUR = NACHT.reduce((s, b) => s + b[1], 0);
  function blokOp(min) { let t = 0; for (const [stadium, d] of NACHT) { if (min < t + d) return { stadium, sinds: min - t, begin: t, duur: d }; t += d; } const [stadium, duur] = NACHT[NACHT.length - 1]; return { stadium, sinds: duur, begin: t - duur, duur }; }
  // Nielsen (2000): gemiddelde van 29 studies met REM en 33 met de andere slaap
  const KANS = { REM: 0.819, NREM: 0.43 };
  const kans = stadium => stadium === 'REM' ? KANS.REM : KANS.NREM;
  // kans op minstens een helder droom in n ochtenden, als elke ochtend los staat van de vorige
  const minstensEen = (p, n) => 1 - Math.pow(1 - p, n);
  // toeval met vaste beginwaarde, zodat een tekening bij opnieuw tekenen gelijk blijft
  function toeval(zaad) { let s = zaad >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /* Oogspoor: paren links-rechts als stappen, met ruis. sterkte 1 is een duidelijk teken, 0 is geen teken. Links is omhoog. */
  function oogspoor({ paren, sterkte = 1, ruis = 0.09, zaad = 1, punten = 420, slap = 0 }) {
    const r = toeval(zaad), uit = []; let y = 0; const begin = 70, stap = 24;
    for (let i = 0; i < punten; i++) {
      const k = Math.floor((i - begin) / stap); let doel = 0;
      if (i >= begin && k < paren * 2) doel = (k % 2 ? -1 : 1) * sterkte * (1 - slap * k / (paren * 2));
      y += (doel - y) * 0.42; uit.push(y + (r() - 0.5) * 2 * ruis + (r() < 0.012 ? (r() - 0.5) * 0.7 : 0));
    }
    return uit;
  }
  uit.Model = { NACHT, DUUR, blokOp, KANS, kans, minstensEen, toeval, oogspoor };
})(typeof window === 'undefined' ? module.exports : window);
