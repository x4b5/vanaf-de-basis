/* Alle feiten met een datum staan hier. Stand: 30 december 2026. Verandert er een fractie of een uitslag, pas dan alleen dit bestand aan. */
(function (wereld) {
  'use strict';
  // zetels: fracties in de Tweede Kamer (tweedekamer.nl) en Eerste Kamer (eerstekamer.nl); op volgorde van grootte in de Tweede Kamer
  const FRACTIES = [
    { id: 'd66', naam: 'D66', tk: 26, ek: 7, kabinet: true }, { id: 'vvd', naam: 'VVD', tk: 22, ek: 9, kabinet: true },
    { id: 'pro', naam: 'PRO', tk: 20, ek: 14 }, { id: 'pvv', naam: 'PVV', tk: 19, ek: 4 }, { id: 'cda', naam: 'CDA', tk: 18, ek: 6, kabinet: true },
    { id: 'ja21', naam: 'JA21', tk: 9, ek: 2 }, { id: 'fvd', naam: 'FVD', tk: 7, ek: 3 }, { id: 'mar', naam: 'Groep Markuszower', kort: 'Markuszower', tk: 5, ek: 0 },
    { id: 'bbb', naam: 'BBB', tk: 3, ek: 11 }, { id: 'cu', naam: 'ChristenUnie', kort: 'CU', tk: 3, ek: 3 }, { id: 'denk', naam: 'DENK', tk: 3, ek: 0 },
    { id: 'kei', naam: 'Groep Keijzer', kort: 'Keijzer', tk: 3, ek: 0 }, { id: 'pvdd', naam: 'PvdD', tk: 3, ek: 2 }, { id: 'sgp', naam: 'SGP', tk: 3, ek: 2 }, { id: 'sp', naam: 'SP', tk: 3, ek: 3 },
    { id: '50p', naam: '50PLUS', tk: 2, ek: 1 }, { id: 'volt', naam: 'Volt', tk: 1, ek: 2 },
    { id: 'opnl', naam: 'OPNL', tk: 0, ek: 1 }, { id: 'vh', naam: 'Visseren-Hamakers', tk: 0, ek: 1 }, { id: 'vds', naam: 'Van de Sanden', tk: 0, ek: 1 },
    { id: 'beu', naam: 'Beukering', tk: 0, ek: 1 }, { id: 'wal', naam: 'Walenkamp', tk: 0, ek: 1 }, { id: 'vg', naam: 'Van Gasteren', tk: 0, ek: 1 },
  ];
  /* Het Belastingplan 2027. Tweede Kamer 12 november 2026: 76 tegen 74, met de fracties van toen (Markuszower had er nog 7, Keijzer 1).
     Eerste Kamer 15 december 2026: per fractie op eerstekamer.nl. */
  const BELASTINGPLAN = {
    tk: { voor: ['d66', 'pro', 'cda', 'cu', 'denk', 'pvdd', '50p', 'volt'], toen: { mar: 7, kei: 1 } },
    ek: { voor: ['pro', 'volt', 'cu', 'cda', 'd66', 'vvd', '50p', 'opnl', 'vh', 'vds'] },
  };
  // Tweede Kamerverkiezing 29 oktober 2025, vastgestelde uitslag: naam, stemmen, zetels
  const UITSLAG = [['D66', 1790634, 26], ['PVV', 1760966, 26], ['VVD', 1505829, 22], ['GL-PvdA', 1352163, 20], ['CDA', 1246874, 18], ['JA21', 628517, 9], ['FVD', 480393, 7], ['BBB', 279916, 4], ['DENK', 250368, 3], ['SGP', 238093, 3], ['PvdD', 219371, 3], ['ChristenUnie', 201361, 3], ['SP', 199585, 3], ['50PLUS', 151053, 2], ['Volt', 116468, 1],
    ['BIJ1', 40360, 0], ['NSC', 39408, 0], ['BVNL', 18477, 0], ['Vrede voor Dieren', 16819, 0], ['Piratenpartij', 10575, 0], ['FNP', 9331, 0], ['LP', 8248, 0], ['DE LINIE', 3478, 0], ['NL PLAN', 2299, 0], ['Vrij Verbond', 1048, 0], ['ELLECT', 205, 0], ['Partij voor de Rechtsstaat', 151, 0]];
  // dagen tussen verkiezing en beëdiging (parlement.com)
  const FORMATIES = [[1946, 'Beel I', 48], [1948, 'Drees I', 31], [1952, 'Drees III', 69], [1956, 'Drees IV', 122], [1959, 'De Quay', 68], [1963, 'Marijnen', 70], [1967, 'De Jong', 49], [1971, 'Biesheuvel I', 69], [1972, 'Den Uyl', 163], [1977, 'Van Agt I', 208], [1981, 'Van Agt II', 108], [1982, 'Lubbers I', 57], [1986, 'Lubbers II', 53], [1989, 'Lubbers III', 62], [1994, 'Kok I', 111], [1998, 'Kok II', 89], [2002, 'Balkenende I', 68], [2003, 'Balkenende II', 125], [2006, 'Balkenende IV', 92], [2010, 'Rutte I', 127], [2012, 'Rutte II', 54], [2017, 'Rutte III', 225], [2021, 'Rutte IV', 299], [2023, 'Schoof', 223], [2025, 'Jetten', 117]];
  wereld.Data = { FRACTIES, BELASTINGPLAN, UITSLAG, FORMATIES };
})(typeof window === 'undefined' ? module.exports : window);
