/* De rekenregels: toonhoogtes, namen, ladders, akkoorden en de liedjes. Geen browser nodig, dus ook in Node na te rekenen.
   Een noot is { s, m, alt, d }: s telt witte toetsen (c1, de centrale C, is 28), m is het nummer van de toets (c1 is 60), alt is 1 bij een kruis en -1 bij
   een mol, d is de lengte in tellen. Een rust heeft rust: true. */
(function (wereld) {
  'use strict';
  const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'], WIT = [0, 2, 4, 5, 7, 9, 11];
  // elke toonnaam heeft op de hele pagina dezelfde kleur, met minstens 3:1 contrast op wit
  const KLEUR = ['#d92b1f', '#dd6500', '#a98000', '#2f8f3a', '#0a8a91', '#3f52d9', '#c02f95'];
  const rest = (a, b) => ((a % b) + b) % b;
  const letter = s => rest(s, 7), wit = s => 12 * (Math.floor(s / 7) + 1) + WIT[letter(s)];
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const naam = (l, alt = 0) => { const n = LETTERS[l]; if (alt === 1) return n + 'is'; if (alt === -1) return n === 'E' ? 'Es' : n === 'A' ? 'As' : n + 'es'; if (alt === 2) return n + 'isis'; if (alt === -2) return naam(l, -1) + (n === 'A' || n === 'E' ? 'es' : 'es'); return n; };
  const noot = (s, alt = 0, d = 1) => ({ s, m: wit(s) + alt, alt, d });

  const LADDER = { majeur: [0, 2, 4, 5, 7, 9, 11], mineur: [0, 2, 3, 5, 7, 8, 10], dorisch: [0, 2, 3, 5, 7, 9, 10], frygisch: [0, 1, 3, 5, 7, 8, 10], lydisch: [0, 2, 4, 6, 7, 9, 11], mixolydisch: [0, 2, 4, 5, 7, 9, 10], lokrisch: [0, 1, 3, 5, 6, 8, 10] };
  // trap g (0 is de grondtoon, -3 de vijfde trap eronder) van een ladder die begint op grond = { s, alt }
  function trap(g, grond, ladder = LADDER.majeur, d = 1) { const s = grond.s + g, m = wit(grond.s) + (grond.alt || 0) + ladder[rest(g, 7)] + 12 * Math.floor(g / 7); return { s, m, alt: m - wit(s), d }; }
  const zet = (lied, grond, ladder) => lied.map(([g, d, w]) => ({ ...trap(g, grond, ladder, d), w }));
  // hoeveel kruisen (plus) of mollen (min) er vooraan staan bij een grondtoon in majeur
  const kruisen = (l, alt = 0) => [0, 2, 4, -1, 1, 3, 5][l] + 7 * alt;
  const RIJ_KRUIS = [3, 0, 4, 1, 5, 2, 6], RIJ_MOL = [6, 2, 5, 1, 4, 0, 3];
  const voorteken = (l, n) => n > 0 ? +RIJ_KRUIS.slice(0, n).includes(l) : n < 0 ? -RIJ_MOL.slice(0, -n).includes(l) : 0;

  // [trap, tellen, lettergreep]
  const twee = a => [...a, ...a];
  const JACOB = [...twee([[0, 1, 'Va-'], [1, 1, 'der'], [2, 1, 'Ja-'], [0, 1, 'cob']]), ...twee([[2, 1, 'slaapt'], [3, 1, 'gij'], [4, 2, 'nog']]),
    ...twee([[4, 0.5, 'Alle'], [5, 0.5], [4, 0.5, 'klokken'], [3, 0.5], [2, 1, 'lui-'], [0, 1, 'den']]), ...twee([[0, 1, 'Bim'], [-3, 1, 'bam'], [0, 2, 'bom']])];
  const LIEDJES = {
    ode: { naam: 'Ode aan de vreugde', wie: 'Beethoven, 1824', maat: [4, 4], noten: [[2, 1], [2, 1], [3, 1], [4, 1], [4, 1], [3, 1], [2, 1], [1, 1], [0, 1], [0, 1], [1, 1], [2, 1], [2, 1.5], [1, 0.5], [1, 2]] },
    kortjakje: { naam: 'Altijd is Kortjakje ziek', wie: 'Frans, achttiende eeuw', maat: [2, 4], noten: [[0, 1], [0, 1], [4, 1], [4, 1], [5, 0.5], [5, 0.5], [5, 0.5], [5, 0.5], [4, 2], [3, 1], [3, 1], [2, 1], [2, 1], [1, 1], [1, 1], [0, 2]] },
    jarig: { naam: 'Happy birthday', wie: 'Amerikaans, 1893', maat: [3, 4], opmaat: 1, noten: [[-3, 0.5], [-3, 0.5], [-2, 1], [-3, 1], [0, 1], [-1, 2], [-3, 0.5], [-3, 0.5], [-2, 1], [-3, 1], [1, 1], [0, 2]] },
    jacob: { naam: 'Vader Jacob', wie: 'Frans, achttiende eeuw', maat: [4, 4], noten: JACOB.slice(14, 32).filter((_, i) => i < 6 || i > 11) }
  };

  // drie of vier tonen als akkoord herkennen: elke toon als grondtoon proberen
  const SOORT = { '4,7': ['', 'majeur'], '3,7': ['m', 'mineur'], '3,6': ['dim', 'verminderd'], '4,8': ['+', 'overmatig'], '4,7,10': ['7', 'dominant septiem'], '4,7,11': ['maj7', 'groot septiem'], '3,7,10': ['m7', 'mineur septiem'], '3,6,10': ['m7♭5', 'halfverminderd'], '3,6,9': ['dim7', 'verminderd septiem'], '5,7': ['sus4', 'zonder terts'], '2,7': ['sus2', 'zonder terts'] };
  function akkoord(ms) { const kl = [...new Set(ms.map(m => rest(m, 12)))], laag = rest(Math.min(...ms), 12); for (const g of [laag, ...kl]) { const k = kl.map(x => rest(x - g, 12)).filter(x => x).sort((a, b) => a - b).join(','); if (SOORT[k]) return { grond: g, soort: SOORT[k], omgekeerd: g !== laag }; } return null; }

  /* Ruwheid van twee of meer klanken volgens de kromme van Plomp en Levelt, in de vorm van Sethares (1993).
     Elke klank heeft n boventonen, elk 0,88 keer zo sterk als de vorige. */
  function ruwheid(fs, n = 6) {
    const p = fs.flatMap(f => Array.from({ length: n }, (_, k) => [f * (k + 1), 0.88 ** k])); let r = 0;
    for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) { const laag = Math.min(p[i][0], p[j][0]), d = Math.abs(p[i][0] - p[j][0]), s = 0.24 / (0.021 * laag + 19); r += Math.min(p[i][1], p[j][1]) * (Math.exp(-3.5 * s * d) - Math.exp(-5.75 * s * d)); }
    return r;
  }

  /* De canon: vier stemmen, elke stem begint wacht tellen na de vorige. Geeft per halve tel welke tonen er klinken en of ze samen botsen.
     Een botsing is een afstand van een halve of hele toon, of het spiegelbeeld daarvan, of een tritonus. */
  function canon(lied, stemmen, wacht) {
    const lang = lied.reduce((a, n) => a + n.d, 0), begin = []; let t = 0; for (const n of lied) { begin.push(t); t += n.d; }
    const eind = lang + (stemmen - 1) * wacht, stap = [];
    for (let h = 0; h < eind * 2; h++) { const nu = h / 2, klinkt = []; for (let v = 0; v < stemmen; v++) { const x = nu - v * wacht, i = begin.findIndex((b, k) => x >= b && x < b + lied[k].d); if (i >= 0) klinkt.push({ v, i, m: lied[i].m }); }
      let bots = false; for (const a of klinkt) for (const b of klinkt) if ([1, 2, 6, 10, 11].includes(rest(a.m - b.m, 12))) bots = true; stap.push({ nu, klinkt, bots }); }
    const samen = stap.filter(s => s.klinkt.length > 1); return { begin, eind, stap, deel: samen.length ? samen.filter(s => s.bots).length / samen.length : 0 };
  }
  const N = { LETTERS, KLEUR, LADDER, JACOB, LIEDJES, rest, letter, wit, hz, naam, noot, trap, zet, kruisen, voorteken, akkoord, ruwheid, canon };
  if (typeof module !== 'undefined') module.exports = N; else wereld.Noten = N;
})(typeof window === 'undefined' ? globalThis : window);
