/* De rekenregels van deel 3, zonder browser en dus in Node na te rekenen: zuivere stemming, ladders die op zichzelf passen,
   de zes-verminderd-ladders, de assen van Lendvai en ritmes volgens Euclides. */
(function (wereld) {
  'use strict';
  const N = typeof module !== 'undefined' ? require('../theorie.js') : wereld.Noten, rest = N.rest;
  const PC = ['C', 'Des', 'D', 'Es', 'E', 'F', 'Fis', 'G', 'As', 'A', 'Bes', 'B'];
  // een toets met spelling, zodat hij een kleur en een naam krijgt; m mag ook tussen twee toetsen liggen
  const toon = (m, namen = PC) => { const h = Math.round(m), t = namen[rest(h, 12)], alt = t.length === 1 ? 0 : t.endsWith('is') ? 1 : -1, l = N.LETTERS.indexOf(t[0]); return { s: l + 7 * (Math.floor((h - alt) / 12) - 1), m, alt }; };
  const cent = q => 1200 * Math.log2(q);

  /* Rondje C, Am, Dm, G. Elk akkoord houdt een toon van het vorige precies vast en stemt de rest daar zuiver op af.
     Per ronde zakt alles met 81/80. hoe: 'piano', 'vast' of 'terug' (begin elke ronde weer op de oude C). */
  const ROND = [['C', [1, 5 / 4, 3 / 2], 1, 60], ['Am', [1, 5 / 4, 5 / 3], 5 / 6, 57], ['Dm', [10 / 9, 4 / 3, 5 / 3], 5 / 9, 50], ['G', [10 / 9, 40 / 27, 50 / 27], 20 / 27, 55]], KOMMA = 81 / 80;
  const PIANO = [[60, 64, 67], [60, 64, 69], [62, 65, 69], [62, 67, 71]], PBAS = [48, 45, 38, 43];
  function pomp(rondes, hoe) { const uit = []; for (let r = 0; r <= rondes; r++) for (let i = 0; i < (r === rondes ? 1 : 4); i++) { const zak = hoe === 'vast' ? -r * cent(KOMMA) / 100 : 0; uit.push({ naam: ROND[i][0], r, tonen: hoe === 'piano' ? PIANO[i] : ROND[i][1].map(q => 60 + cent(q) / 100 + zak), bas: hoe === 'piano' ? PBAS[i] : 48 + cent(ROND[i][2]) / 100 + zak }); } return uit; }
  // stappen van het ene majeurakkoord naar het andere met een gedeelde toon: [verhouding, halve tonen op de piano]
  const STAP = { kw: [3 / 2, 7], '-kw': [2 / 3, -7], gt: [5 / 4, 4], '-gt': [4 / 5, -4], kt: [6 / 5, 3], '-kt': [5 / 6, -3] };
  const reis = stappen => { let echt = 0, toets = 0; const uit = [{ echt, toets, af: 0 }]; for (const s of stappen) { echt += cent(STAP[s][0]); toets += STAP[s][1]; uit.push({ echt, toets, af: echt - toets * 100 }); } return uit; };

  // in hoeveel verschillende gedaanten kun je een groep tonen verschuiven? 12 is gewoon, minder is symmetrisch
  const schuif = (set, n) => set.map(x => rest(x + n, 12)).sort((a, b) => a - b), gelijk = (a, b) => a.join() === b.join();
  function verschuivingen(set) { const a = [...set].sort((x, y) => x - y); for (let n = 1; n <= 12; n++) if (gelijk(schuif(a, n), a)) return n; }
  const uitStap = st => { let x = 0; return st.map(s => { const y = x; x += s; return y; }); };
  const MESSIAEN = { 1: [2, 2, 2, 2, 2, 2], 2: [1, 2, 1, 2, 1, 2, 1, 2], 3: [2, 1, 1, 2, 1, 1, 2, 1, 1], 4: [1, 1, 3, 1, 1, 1, 3, 1], 5: [1, 4, 1, 1, 4, 1], 6: [2, 2, 1, 1, 2, 2, 1, 1], 7: [1, 1, 1, 2, 1, 1, 1, 1, 2, 1] };

  /* Zes-verminderd: een akkoord van vier tonen, gevuld met een verminderd septiemakkoord. Elke tweede toon van de ladder
     geeft om en om het akkoord en het verminderde akkoord. */
  const HARRIS = { maj6: ['C6', [0, 2, 4, 5, 7, 8, 9, 11]], min6: ['Cm6', [0, 2, 3, 5, 7, 8, 9, 11]], dom7: ['C7', [0, 2, 4, 5, 7, 8, 10, 11]], 'dom7b5': ['C7♭5', [0, 2, 4, 5, 6, 8, 10, 11]] };
  const trede = (l, i) => l[rest(i, 8)] + 12 * Math.floor(i / 8), greep = (l, i, achter = -1) => [0, 2, 4, 6].map((d, k) => 60 + trede(l, i + d + (k === achter ? 1 : 0)));

  // drie assen: tonica C Es Fis A, subdominant F As B D, dominant G Bes Des E
  const ASSEN = { T: [0, 3, 6, 9], S: [5, 8, 11, 2], D: [7, 10, 1, 4] };

  // Bjorklund: verdeel k slagen over n tellen, door de resten telkens aan de groepen te plakken. Geeft ook de tussenstappen.
  function euclid(k, n) {
    if (k <= 0) return { patroon: Array(n).fill(0), stappen: [] }; if (k >= n) return { patroon: Array(n).fill(1), stappen: [] };
    let a = Array.from({ length: k }, () => [1]), b = Array.from({ length: n - k }, () => [0]); const stappen = [[...a, ...b]];
    do { const m = Math.min(a.length, b.length), nieuw = a.slice(0, m).map((x, i) => [...x, ...b[i]]), over = a.length > m ? a.slice(m) : b.slice(m); a = nieuw; b = over; stappen.push([...a, ...b]); } while (b.length > 1);
    return { patroon: [...a, ...b].flat(), stappen };
  }
  // hoe eerlijk: de som van alle afstanden tussen slagen op de cirkel, vergeleken met het hoogst haalbare in dit raster
  const som = p => { const x = p.flatMap((v, i) => v ? [i] : []); let s = 0; x.forEach((a, i) => x.slice(i + 1).forEach(b => { s += Math.sin(Math.PI * (b - a) / p.length); })); return s; };
  const eerlijk = p => { const k = p.reduce((a, b) => a + b, 0); return k < 2 ? 1 : som(p) / som(euclid(k, p.length).patroon); };
  const draai = (p, r) => p.map((_, i) => p[rest(i + r, p.length)]);
  // uit Toussaint (2005): bekende patronen, met de draaiing waarin ze gespeeld worden
  const BEKEND = { '2,3': 'een trompatroon uit Cuba', '2,5': '‘Take Five’, vanaf de tweede slag gelezen', '3,4': 'cumbia uit Colombia en calypso uit Trinidad', '3,7': 'de ruchenitza uit Bulgarije, en ‘Money’ van Pink Floyd', '3,8': 'de Cubaanse tresillo', '4,7': 'een andere Bulgaarse ruchenitza', '4,9': 'de Turkse aksak, bekend van Brubecks ‘Blue Rondo à la Turk’', '4,11': '‘Outside Now’ van Frank Zappa', '4,12': 'handgeklap bij de fandango in flamenco', '5,8': 'de Cubaanse cinquillo', '5,9': 'een Arabisch patroon, agsag-samai', '5,11': 'een motief uit Moessorgski’s ‘Schilderijen van een tentoonstelling’', '5,12': 'handgeklap van de Venda in Zuid-Afrika', '5,16': 'een patroon uit de bossa nova', '7,8': 'een trompatroon van de Toeareg', '7,12': 'een belpatroon uit West-Afrika', '7,16': 'een patroon uit de samba', '9,16': 'een ritme uit de Centraal-Afrikaanse Republiek' };
  const R = { PC, toon, cent, KOMMA, pomp, STAP, reis, schuif, gelijk, verschuivingen, uitStap, MESSIAEN, HARRIS, trede, greep, ASSEN, euclid, som, eerlijk, draai, BEKEND };
  if (typeof module !== 'undefined') module.exports = R; else wereld.Regels = R;
})(typeof window === 'undefined' ? globalThis : window);
