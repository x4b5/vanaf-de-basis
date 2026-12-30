/* Alle rekenwerk van de pagina, zonder browser. In Node: require('./model.js'). */
(function (wereld) {
  'use strict';
  const som = a => a.reduce((s, x) => s + x, 0), gem = a => a.length ? som(a) / a.length : 0;
  const mediaan = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : 0; };
  const sd = a => { const m = gem(a); return a.length > 1 ? Math.sqrt(som(a.map(x => (x - m) ** 2)) / (a.length - 1)) : 0; };
  // vaste loterij, zodat een proef na te spelen is
  const loterij = zaad => () => { zaad = (zaad + 0x6D2B79F5) | 0; let t = Math.imul(zaad ^ (zaad >>> 15), 1 | zaad); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const normaal = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

  /* Een cursus van effect punten op een cijfer van 0 tot 10. Bij loten beslist een munt, bij zelf kiezen gaan
     vooral mensen die zich al goed voelen. trek is hoe sterk hun beginstand de keuze bepaalt. */
  const SPREIDING = 1.5;
  function cursus(n, effect, loten, r, trek = 1.2) {
    const mensen = Array.from({ length: n }, () => ({ z: normaal(r) }));
    if (loten) { const volg = mensen.map((_, i) => i).sort(() => 0); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [volg[i], volg[j]] = [volg[j], volg[i]]; } volg.forEach((k, i) => { mensen[k].wel = i < n / 2; }); }
    else mensen.forEach(m => { m.wel = r() < 1 / (1 + Math.exp(-trek * m.z)); });
    mensen.forEach(m => { m.y = Math.max(0, Math.min(10, 6 + SPREIDING * m.z + (m.wel ? effect : 0))); });
    const wel = mensen.filter(m => m.wel).map(m => m.y), niet = mensen.filter(m => !m.wel).map(m => m.y);
    return { mensen, wel: gem(wel), niet: gem(niet), verschil: wel.length && niet.length ? gem(wel) - gem(niet) : 0 };
  }

  /* Leren door verrassing (Rescorla en Wagner, 1972): V verandert met tempo × (uitkomst − verwachting).
     Uitdoven is hier een tweede, remmend spoor, dat met de tijd zwakker wordt. */
  function stap(s, soort, tempo) {
    const v = s.aan - s.rem;
    if (soort === 'samen') { const d = tempo * (1 - v); const los = Math.min(s.rem, d); return { aan: s.aan + d - los, rem: s.rem - los }; }
    if (soort === 'bel') return { aan: s.aan, rem: s.rem + tempo * v };
    return { aan: s.aan, rem: s.rem * 0.5 }; // week wachten
  }
  // twee signalen samen: eerst fase1 keer A alleen, dan fase2 keer A met B
  function blokkeren(fase1, fase2, tempo) {
    let a = 0, b = 0; const uit = [[0, 0]];
    for (let i = 0; i < fase1; i++) { a += tempo * (1 - a); uit.push([a, b]); }
    for (let i = 0; i < fase2; i++) { const d = tempo * (1 - a - b); a += d; b += d; uit.push([a, b]); }
    return uit;
  }

  // kans op een ander viertal letters bij een tweede keer, als elke schaal normaal verdeeld is en in het midden wordt geknipt
  const wissel = r => Math.acos(r) / Math.PI;
  const anderType = (r, schalen = 4) => 1 - Math.pow(1 - wissel(r), schalen);

  // onderzoeken met twee groepen van n; d is het echte effect. Zichtbaar is alleen wat de grens haalt, in de goede richting.
  function la(aantal, n, d, r) {
    const fout = Math.sqrt(2 / n), grens = 1.96 * fout;
    return Array.from({ length: aantal }, () => { const m = d + fout * normaal(r); return { d: m, zichtbaar: m > grens }; });
  }
  const phi = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), k = 0.3989423 * Math.exp(-x * x / 2) * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - k : k; };
  // kans op een zichtbaar onderzoek en het gemiddelde dat lezers dan te zien krijgen (afgeknotte normale verdeling)
  function zichtbaar(n, d) { const f = Math.sqrt(2 / n), a = 1.96 - d / f, p = 1 - phi(a); return { kracht: p, gemiddeld: d + f * 0.3989423 * Math.exp(-a * a / 2) / p }; }

  // Milgram 1963, tabel 2: hoeveel van de 40 stopten na welke spanning
  const STOPT = { 300: 5, 315: 4, 330: 2, 345: 1, 360: 1, 375: 1 };
  const over = volt => 40 - Object.entries(STOPT).reduce((s, [v, n]) => s + (+v < volt ? n : 0), 0); // deelnemers die deze schok nog gaven

  const M = { som, gem, mediaan, sd, loterij, normaal, cursus, SPREIDING, stap, blokkeren, wissel, anderType, la, zichtbaar, phi, over };
  if (typeof module !== 'undefined') module.exports = M; else wereld.M = M;
})(this);
