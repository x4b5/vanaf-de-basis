/* De platen: bij elke halte het voorwerp uit de vergelijking (160 bij 120 pixels), en vier plekken die samen één doorsnede van de reis vormen (TEGEL).
   PLAATJE(id, vergroting) geeft een canvas. BIJSCHRIFT[id] is de regel die eronder hoort. */
(function () {
  'use strict';
  const { Vel, K } = window.Pixel;

  /* Een poppetje van voren, 22 breed en 58 hoog. */
  function mens(s, x, y, { haar = K.bruin, trui = K.blauw, truidiep = K.blauwdiep, broek = K.g4, mond = 'recht' } = {}) {
    s.los(v => {
      v.r(x + 5, y, 12, 5, haar).r(x + 4, y + 2, 14, 6, haar).r(x + 5, y + 5, 12, 11, K.huid).r(x + 5, y + 5, 3, 3, haar).r(x + 15, y + 8, 2, 8, K.huiddiep).r(x + 9, y + 16, 4, 3, K.huiddiep);
      v.r(x + 2, y + 19, 18, 20, trui).r(x + 16, y + 19, 4, 20, truidiep).r(x, y + 21, 3, 15, trui).r(x + 19, y + 21, 3, 15, truidiep).r(x, y + 36, 3, 3, K.huid).r(x + 19, y + 36, 3, 3, K.huiddiep);
      v.r(x + 4, y + 39, 6, 17, broek).r(x + 12, y + 39, 6, 17, broek).r(x + 3, y + 55, 7, 3, K.ti).r(x + 12, y + 55, 7, 3, K.ti);
    });
    s.r(x + 8, y + 9, 2, 2, K.ti).r(x + 13, y + 9, 2, 2, K.ti);
    if (mond === 'lach') s.r(x + 8, y + 12, 1, 1, K.ti).r(x + 9, y + 13, 4, 1, K.ti).r(x + 13, y + 12, 1, 1, K.ti); else s.r(x + 9, y + 13, 4, 1, K.ti);
  }

  const TEKEN = {
    bits(s) {
      s.r(0, 0, 160, 120, K.lucht).r(0, 96, 160, 24, K.groen).r(0, 96, 160, 2, K.groendiep);
      s.o(38, 14, 9, 4, K.wit).o(46, 11, 7, 5, K.wit).o(112, 18, 10, 4, K.wit).o(104, 15, 6, 4, K.wit);
      for (const x of [0, 132]) {
        s.r(x, 0, 28, 97, K.steen); for (let y = 0; y < 97; y += 4) { s.r(x, y, 28, 1, K.steendiep); for (let i = 0; i < 4; i++) s.r(x + i * 8 + (y / 4 % 2) * 4, y, 1, 4, K.steendiep); }
        s.r(x ? x - 1 : 27, 0, 1, 97, K.ti);
        for (const y of [10, 60]) s.k(x + 6, y, 16, 20, K.geel).r(x + 7, y + 1, 14, 6, K.creme).r(x + 13, y, 2, 20, K.ti).r(x + 6, y + 9, 16, 2, K.ti).k(x + 4, y + 20, 20, 3, K.wit);
      }
      const h = x => Math.round(38 + 12 * (1 - ((x - 80) / 52) ** 2));
      for (let x = 28; x < 132; x++) s.r(x, h(x), 1, 2, K.ti);
      [0, 1, 0, 0, 1, 1, 0, 1].forEach((aan, i) => {
        const x = 37 + i * 12, y = h(x) + 2;
        s.los(v => v.r(x - 1, y, 4, 3, K.g3).r(x - 2, y + 3, 6, 2, aan ? K.roze : K.wit).r(x - 3, y + 5, 8, 6, aan ? K.roze : K.wit).r(x - 2, y + 11, 6, 1, aan ? K.roze : K.wit));
        if (aan) s.r(x - 2, y + 5, 2, 3, K.rozelicht).r(x - 6, y + 7, 2, 2, K.geel).r(x + 6, y + 7, 2, 2, K.geel).r(x, y + 14, 2, 2, K.geel).r(x - 5, y + 12, 1, 1, K.geel).r(x + 6, y + 12, 1, 1, K.geel); else s.r(x - 2, y + 5, 1, 3, K.g1).r(x + 3, y + 5, 1, 5, K.g2);
      });
      s.k(38, 70, 84, 46, K.wit).r(121, 72, 3, 46, K.ti).r(40, 116, 84, 2, K.ti);
      [['H', 72], ['A', 65], ['M', 77], ['N', 78]].forEach(([l, n], r) => {
        const y = 74 + r * 10; if (l === 'M') s.r(39, y - 1, 82, 10, K.munt);
        s.r(43, y, 0, 0, K.ti).t(44, y + 1, l, K.ti); for (let b = 0; b < 8; b++) s.k(56 + b * 8, y + 1, 6, 6, n >> 7 - b & 1 ? K.roze : K.wit);
      });
    },
    poorten(s) {
      s.r(0, 0, 160, 120, K.lucht).r(0, 74, 160, 26, K.groen).r(0, 100, 160, 20, K.g2).r(0, 100, 160, 2, K.g3); for (let i = 0; i < 6; i++) s.r(6 + i * 28, 111, 16, 2, K.wit);
      s.o(30, 18, 12, 5, K.wit).o(40, 14, 8, 6, K.wit).o(130, 24, 11, 4, K.wit);
      s.los(v => { v.v([[4, 92], [4, 66], [18, 60], [36, 57], [54, 32], [62, 28], [106, 28], [114, 32], [130, 56], [148, 61], [156, 69], [156, 92]], K.blauw).v([[4, 92], [4, 84], [156, 84], [156, 92]], K.blauwdiep); });
      s.v([[42, 57], [58, 34], [64, 31], [104, 31], [111, 35], [125, 57], [125, 84], [42, 84]], K.creme).r(42, 57, 83, 1, K.hout);
      s.v([[45, 56], [59, 36], [65, 33], [79, 33], [79, 56]], K.wit).v([[86, 56], [86, 33], [103, 33], [109, 36], [122, 56]], K.wit).r(80, 31, 5, 53, K.blauw).r(80, 31, 1, 53, K.ti).r(84, 31, 1, 53, K.ti);
      for (const x of [50, 90]) s.los(v => v.v([[x, 48], [x + 8, 48], [x + 12, 70], [x + 26, 70], [x + 27, 79], [x + 5, 79]], K.oranje).r(x + 2, 42, 7, 6, K.oranje)).v([[x + 7, 72], [x + 25, 72], [x + 26, 77], [x + 8, 77]], K.oranjediep);
      s.l(114, 54, 107, 64, K.ti, 2).l(113, 60, 122, 66, K.ti, 2).r(112, 74, 3, 8, K.ti).r(108, 80, 7, 3, K.ti); // stuur en rempedaal
      s.r(76, 34, 13, 3, K.ti).r(77, 34, 11, 2, K.geel).r(74, 40, 2, 2, K.geel).r(82, 41, 2, 3, K.geel).r(90, 40, 2, 2, K.geel); // het lampje
      s.k(127, 63, 25, 21, K.g1); s.los(v => v.r(130, 70, 19, 12, K.roze).r(131, 66, 3, 4, K.rozediep).r(136, 66, 3, 4, K.rozediep).r(141, 66, 3, 4, K.rozediep)).r(132, 73, 15, 2, K.rozelicht).r(132, 78, 15, 1, K.rozediep); // de motor draait
      s.k(152, 70, 5, 7, K.geel).k(3, 70, 4, 8, K.roze).k(12, 66, 20, 13, K.hout);
      for (const x of [34, 128]) { s.o(x, 92, 13, 13, K.ti).o(x, 92, 8, 8, K.g2).o(x, 92, 5, 5, K.wit).r(x - 1, 86, 2, 13, K.g3).r(x - 6, 91, 13, 2, K.g3).r(x - 1, 91, 2, 2, K.ti); }
    },
    processor(s) {
      s.r(0, 0, 160, 120, K.muntlicht); for (let y = 0; y < 84; y += 14) for (let x = 0; x < 160; x += 14) s.k(x - 1, y - 1, 15, 15, K.muntlicht, '#b9ecdc');
      s.r(0, 98, 160, 22, K.hout).r(0, 98, 160, 2, K.houtdiep);
      // de kok
      s.los(v => { v.r(10, 40, 24, 8, K.wit).r(8, 28, 28, 13, K.wit).r(11, 24, 9, 6, K.wit).r(23, 24, 9, 6, K.wit).r(12, 48, 20, 17, K.huid).r(28, 50, 4, 15, K.huiddiep).r(6, 68, 34, 34, K.wit).r(33, 68, 7, 34, K.g1).r(16, 65, 12, 4, K.roze).v([[36, 70], [56, 62], [58, 67], [38, 80]], K.wit).r(56, 60, 6, 7, K.huid); });
      s.r(10, 47, 24, 1, K.g2).r(17, 53, 2, 3, K.ti).r(26, 53, 2, 3, K.ti).r(21, 56, 4, 3, K.huiddiep).r(16, 59, 13, 2, K.bruin).r(15, 60, 2, 2, K.bruin).r(28, 60, 2, 2, K.bruin);
      for (let i = 0; i < 3; i++) s.r(18, 74 + i * 8, 2, 2, K.ti).r(25, 74 + i * 8, 2, 2, K.ti);
      // fornuis, vlam en pan in doorsnede
      s.k(48, 100, 66, 20, K.g1).r(49, 101, 64, 2, K.wit); for (const x of [56, 66, 92, 102]) s.k(x, 107, 7, 7, K.g4);
      for (let i = 0; i < 6; i++) s.r(58 + i * 8, 95, 4, 5, K.oranje).r(59 + i * 8, 93, 2, 3, K.oranje).r(59 + i * 8, 97, 2, 3, K.geel);
      s.los(v => v.r(52, 58, 58, 34, K.g2).r(45, 64, 7, 5, K.g4).r(110, 64, 7, 5, K.g4)).r(55, 58, 52, 31, K.creme).r(55, 66, 52, 23, K.oranje);
      for (let i = 0; i < 6; i++) s.r(56 + i * 9, 65, 5, 1, K.oranje); s.r(60, 74, 9, 4, K.geel).r(72, 82, 8, 4, K.groen).k(88, 72, 8, 8, K.geel, K.oranjediep).r(98, 82, 6, 4, K.groendiep).r(76, 70, 6, 4, K.groendiep);
      s.l(60, 62, 84, 84, K.ti, 4).l(61, 63, 84, 84, K.hout, 2); for (const x of [66, 80, 94]) s.l(x, 54, x + 3, 49, K.wit, 2).l(x + 3, 49, x, 43, K.wit, 2).l(x, 43, x + 3, 38, K.wit, 2);
      // het recept: de regel die nu aan de beurt is
      s.k(118, 20, 38, 58, K.wit).r(156, 22, 2, 58, K.ti).r(120, 78, 38, 2, K.ti).k(132, 15, 10, 8, K.g3).t(124, 27, 'RECEPT', K.ti).r(119, 43, 36, 9, K.munt);
      [[36, 24], [46, 28], [56, 22], [63, 27], [70, 16]].forEach(([y, b], i) => s.r(123, y, b, 2, i === 1 ? K.ti : K.g3)); s.v([[104, 44], [111, 44], [111, 40], [118, 47.5], [111, 55], [111, 51], [104, 51]], K.roze);
    },
    planner(s) {
      s.r(0, 0, 160, 120, K.lucht).o(80, 104, 74, 66, '#e6f7ff');
      s.r(0, 98, 160, 22, K.hout).r(0, 98, 160, 2, K.ti).r(0, 108, 160, 1, K.houtdiep); for (let i = 0; i < 6; i++) s.r(14 + i * 28, 100, 1, 20, K.houtdiep);
      s.r(0, 0, 160, 9, K.steen).r(0, 9, 160, 1, K.ti); for (let i = 0; i < 10; i++) s.o(8 + i * 16, 9, 7, 5, i % 2 ? K.steen : K.creme); s.r(0, 0, 160, 5, K.steendiep);
      const bord = (x, y, c, d, scheef = 0, voet = x) => {
        s.l(x, y + 4, voet, 98, K.ti, 4).l(x + 1, y + 4, voet + 1, 98, K.hout, 2);
        s.los(v => { for (let i = -17; i <= 17; i++) { const e = 1 - (i / 17.5) ** 2, dy = Math.round(i * scheef); v.r(x + 1 + i, y + dy, 1, Math.round(2 + 6 * e), d).r(x + 1 + i, y + dy - Math.round(3 * Math.sqrt(e)), 1, 1 + Math.round(6 * Math.sqrt(e)), c); } });
        for (let i = -9; i <= 9; i++) s.zet(x + 1 + i, y + Math.round(i * scheef) + 1, d);
        if (!scheef) s.r(x - 22, y - 2, 2, 5, K.g4).r(x + 22, y - 2, 2, 5, K.g4).r(x - 26, y - 1, 1, 3, K.g3).r(x + 27, y - 1, 1, 3, K.g3);
      };
      bord(27, 46, K.geel, K.oranje); bord(62, 28, K.muntmid, K.muntdiep); bord(118, 32, K.blauw, K.blauwdiep); bord(138, 62, K.paars, K.paarsdiep, 0.5, 130); bord(88, 58, K.roze, K.rozediep);
      s.los(v => v.r(82, 80, 15, 12, K.huid).r(80, 82, 3, 7, K.huid).r(83, 92, 12, 28, K.huid).r(81, 106, 16, 14, K.blauw)).r(84, 83, 12, 1, K.huiddiep).r(84, 86, 12, 1, K.huiddiep).r(84, 89, 12, 1, K.huiddiep).r(91, 93, 4, 12, K.huiddiep);
    },
    programma(s) {
      s.r(0, 0, 160, 120, K.lucht).r(0, 90, 160, 30, K.hout).r(0, 90, 160, 2, K.houtdiep);
      const patroon = ['.................', '...##.......##...', '..####.....####..', '.######...######.', '.#######.#######.', '.###############.', '..#############..', '...###########...', '....#########....', '.....#######.....', '......#####......', '.......###.......', '........#........', '.................'];
      s.los(v => v.r(18, 34, 87, 73, K.creme)); patroon.forEach((rij, y) => [...rij].forEach((c, x) => { const X = 20 + x * 5, Y = 36 + y * 5, k = c === '#' ? K.roze : y % 7 === 0 ? K.muntmid : K.wit, d = c === '#' ? K.rozediep : y % 7 === 0 ? K.muntdiep : K.g2; s.r(X, Y, 1, 3, k).r(X + 1, Y + 1, 1, 3, k).r(X + 2, Y + 2, 1, 2, d).r(X + 3, Y, 1, 4, k); }));
      s.los(v => v.r(6, 28, 116, 4, K.oranje).r(122, 29, 6, 2, K.oranje).o(6, 30, 4, 4, K.steendiep)).r(8, 28, 112, 1, K.geel); for (let i = 0; i < 17; i++) s.los(v => v.r(21 + i * 5, 26, 2, 9, K.wit), K.g3);
      s.los(v => { v.l(104, 34, 146, 4, K.blauw, 4); v.o(147, 5, 4, 4, K.blauwdiep); }).l(105, 34, 144, 6, K.lucht, 1);
      s.l(105, 36, 112, 44, K.ti, 3).l(105, 36, 112, 44, K.roze, 2).l(112, 44, 116, 74, K.roze, 2).l(116, 74, 124, 82, K.roze, 2);
      s.los(v => v.o(134, 92, 19, 19, K.roze)); for (const [a, b, c, d] of [[120, 84, 140, 75], [117, 91, 147, 79], [117, 98, 151, 86], [121, 105, 152, 93], [128, 109, 150, 101]]) s.l(a, b, c, d, K.rozediep, 1); for (const [a, b, c, d] of [[124, 78, 130, 108], [131, 74, 138, 109], [139, 74, 146, 105]]) s.l(a, b, c, d, K.rozelicht, 1);
    },
    zoeken(s) {
      s.r(0, 0, 160, 120, K.muntlicht).r(0, 84, 160, 36, K.hout).r(0, 84, 160, 2, K.houtdiep);
      s.los(v => v.r(8, 34, 144, 70, K.blauwdiep)); for (let i = 3; i >= 0; i--) s.los(v => v.r(13 - i, 32 + i, 66, 66, K.wit).r(81 + i, 32 + i, 66, 66, K.wit), K.g3);
      s.r(13, 32, 66, 66, K.g2).r(82, 32, 65, 66, K.wit).r(76, 32, 3, 66, K.g3).r(82, 32, 3, 66, K.g1).r(79, 30, 3, 72, K.ti);
      for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { const y = 38 + i * 6; s.r(19 + k * 29, y, i % 3 ? 22 : 14, 2, K.g3).r(89 + k * 29, y, i % 3 ? 22 : 14, 2, i % 3 ? K.g2 : K.g4); }
      s.r(87, 66, 26, 8, K.munt).r(89, 69, 22, 2, K.ti); // weg met de linkerhelft
      s.l(22, 42, 68, 88, K.wit, 5).l(68, 42, 22, 88, K.wit, 5).l(23, 43, 69, 89, K.g4, 3).l(69, 43, 23, 89, K.g4, 3);
      [['N', K.geel], ['P', K.oranje], ['R', K.paars], ['T', K.blauw], ['W', K.groen], ['Z', K.steen]].forEach(([l, c], i) => s.k(146, 34 + i * 10, 11, 10, c).t(150, 37 + i * 10, l));
      s.k(66, 4, 29, 29, K.roze).t(73, 11, 'M', K.wit, 3).r(68, 6, 25, 1, K.rozelicht); s.v([[74, 33], [87, 33], [80.5, 40]], K.ti).v([[76, 32], [85, 32], [80.5, 37]], K.roze); s.k(72, 100, 9, 16, K.roze);
    },
    sorteren(s) {
      s.r(0, 0, 160, 120, K.creme).r(0, 50, 160, 70, '#ffe9c4').r(0, 50, 160, 1, K.hout);
      const blad = (x, y, l, c, d) => s.k(x, y, 38, 11, c).r(x + 38, y + 2, 2, 11, K.ti).r(x + 2, y + 11, 38, 2, K.ti).r(x + 1, y + 8, 36, 2, d).k(x + 3, y + 1, 9, 9, K.wit, c).t(x + 6, y + 3, l).r(x + 16, y + 4, 16, 2, K.wit);
      const A = [K.blauw, K.blauwdiep], B = [K.geel, K.oranje], C = [K.muntmid, K.muntdiep];
      [['E', 'K', 'P'], ['F', 'L', 'R'], ['M', 'S', 'V']].forEach((p, i) => { for (let k = 2; k >= 0; k--) blad(8 + i * 52, 8 + k * 11, p[k], ...[A, B, C][i]); });
      s.l(27, 47, 42, 62, K.ti, 3).r(38, 62, 9, 3, K.ti).r(44, 56, 3, 9, K.ti).l(79, 47, 79, 54, K.ti, 3).r(76, 53, 9, 3, K.ti).r(78, 56, 5, 2, K.ti).l(131, 47, 116, 62, K.ti, 3).r(113, 62, 9, 3, K.ti).r(113, 56, 3, 9, K.ti);
      blad(60, 101, 'A', ...A); blad(60, 90, 'B', ...B); blad(60, 79, 'C', ...C); s.k(57, 59, 46, 17, K.rozelicht, K.roze); blad(61, 62, 'D', ...C);
      s.los(v => v.r(112, 74, 20, 5, K.huid).r(118, 74, 28, 18, K.huid).r(140, 78, 20, 16, K.paars)).r(126, 80, 14, 1, K.huiddiep).r(126, 85, 14, 1, K.huiddiep);
    },
    kluisjes(s) {
      s.r(0, 0, 160, 120, K.lucht).r(0, 104, 160, 16, K.hout).r(0, 104, 160, 2, K.houtdiep); for (let i = 0; i < 5; i++) s.r(20 + i * 32, 106, 1, 14, K.houtdiep);
      s.k(4, 10, 152, 20, K.hout).r(5, 11, 150, 2, '#f2c48c').r(5, 27, 150, 2, K.houtdiep);
      const jas = (x, l, c, d) => { s.los(v => v.v([[x - 4, 36], [x + 4, 36], [x + 9, 42], [x + 9, l], [x - 9, l], [x - 9, 42]], c).v([[x - 7, 40], [x - 13, 70], [x - 8, 72], [x - 5, 50]], c).v([[x + 7, 40], [x + 13, 70], [x + 8, 72], [x + 5, 50]], d).r(x + 4, 42, 5, l - 42, d)).r(x, 42, 1, l - 42, K.ti).r(x - 3, 37, 6, 3, K.creme); for (let y = 48; y < l - 5; y += 9) s.r(x - 3, y, 2, 2, K.ti); };
      jas(20, 86, K.geel, K.oranje); jas(68, 80, K.muntmid, K.muntdiep); jas(92, 98, K.roze, K.rozediep); jas(140, 90, K.paars, K.paarsdiep);
      s.los(v => v.r(37, 44, 16, 3, K.steendiep).r(40, 37, 10, 8, K.steen)).r(40, 42, 10, 2, K.ti); s.los(v => v.r(113, 36, 5, 44, K.blauw)); for (let y = 40; y < 78; y += 8) s.r(113, y, 5, 3, K.wit); s.r(113, 81, 1, 4, K.blauwdiep).r(115, 81, 1, 4, K.blauwdiep).r(117, 81, 1, 4, K.blauwdiep);
      [41, 42, 43, 44, 45, 46].forEach((n, i) => { const x = 20 + i * 24; s.k(x - 7, 13, 14, 12, n === 44 ? K.roze : K.wit).t(x - 3, 17, n, n === 44 ? K.wit : K.ti).r(x - 1, 27, 2, 9, K.ti).r(x - 1, 34, 5, 2, K.ti).r(x + 3, 31, 2, 5, K.ti); });
    },
    route(s) {
      for (let y = 0; y < 9; y++) for (let x = 0; x < 14; x++) s.r(x * 12 - 4, 24 + y * 12, 12, 12, (x + y) % 2 ? K.wit : K.muntlicht);
      s.r(0, 0, 160, 22, K.blauw).r(0, 20, 160, 4, K.wit).r(0, 24, 160, 1, K.ti).k(122, 1, 22, 24, K.hout).r(125, 4, 16, 8, K.houtdiep).r(125, 14, 16, 8, K.houtdiep).r(139, 12, 2, 3, K.geel).k(20, 3, 30, 14, K.creme).v([[23, 15], [31, 7], [38, 15]], K.groen).v([[32, 15], [40, 9], [47, 15]], K.groendiep);
      // de plas: elke ring is een tel later
      const px = 46, py = 80, muur = (x, y) => x >= 82 && x < 90 && y > 46; const t = new Map([[py * 160 + px, 0]]); let rand = [[px, py]];
      s.k(82, 47, 8, 73, K.steen); for (let y = 52; y < 120; y += 6) s.r(83, y, 6, 1, K.steendiep);
      for (let n = 1; n < 175; n++) { const nieuw = []; rand.forEach(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const X = x + a, Y = y + b, i = Y * 160 + X; if (X < 0 || Y < 25 || X > 159 || Y > 119 || muur(X, Y) || t.has(i) || n + ((X * 7 + Y * 13) % 5) > 150) return; t.set(i, n); nieuw.push([X, Y]); })); rand = nieuw; }
      const klein = 134; t.forEach((n, i) => { if (n < klein) { const x = i % 160, y = Math.floor(i / 160); s.zet(x, y, n > klein - 4 ? K.oranje : Math.floor(n / 14) % 2 ? '#ffe27a' : K.geel); } });
      const weg = [[52, 80], [52, 40], [132, 40], [132, 27]]; for (let i = 0; i < 3; i++) s.l(...weg[i], ...weg[i + 1], K.rozediep, 5); for (let i = 0; i < 3; i++) { const [a, b] = weg[i], [c, d] = weg[i + 1]; s.l(a + 1, b + 1, c + 1, d + 1, K.roze, 3); } s.v([[127, 32], [142, 32], [134.5, 25]], K.rozediep).v([[130, 31], [139, 31], [134.5, 27]], K.roze);
      s.los(v => v.v([[14, 68], [44, 72], [44, 90], [14, 94]], '#e4f6ff').v([[14, 84], [44, 82], [44, 90], [14, 94]], K.geel)).r(41, 73, 3, 16, K.wit).r(18, 74, 16, 2, K.wit).k(60, 88, 8, 8, '#e4f6ff').k(64, 66, 7, 7, '#e4f6ff');
    },
    internet(s) {
      s.r(0, 0, 160, 120, K.lucht); for (let i = 0; i < 12; i++) s.r(i * 16 - 6, 0, 1, 120, '#b9e2f7');
      const plaatje = [(v, x, y) => v.r(x, y, 20, 14, K.blauw).r(x, y + 9, 20, 5, K.geel).r(x + 13, y + 2, 4, 4, K.geel).r(x + 4, y + 5, 2, 7, K.bruin).r(x + 1, y + 3, 8, 3, K.groendiep), (v, x, y) => v.r(x, y, 20, 14, K.lucht).v([[x, y + 14], [x + 8, y + 3], [x + 14, y + 14]], K.paars).v([[x + 8, y + 14], [x + 15, y + 6], [x + 20, y + 14]], K.paarsdiep), (v, x, y) => v.r(x, y, 20, 14, K.oranje).r(x, y + 8, 20, 6, K.blauwdiep).r(x + 7, y + 4, 6, 4, K.geel).r(x + 5, y + 9, 10, 1, K.geel), (v, x, y) => v.r(x, y, 20, 14, K.muntlicht).r(x + 3, y + 5, 4, 9, K.steen).r(x + 8, y + 2, 5, 12, K.geel).r(x + 14, y + 6, 4, 8, K.roze)];
      const kaart = (x, y, n, w) => { s.r(x + 2, y + 2, 46, 30, '#9fcbe3').k(x, y, 46, 30, K.wit); plaatje[w](s, x + 3, y + 3); s.r(x + 25, y + 3, 1, 24, K.g2).k(x + 36, y + 3, 7, 8, [K.roze, K.muntmid, K.geel, K.oranje][w]).r(x + 29, y + 15, 14, 1, K.g3).r(x + 29, y + 19, 14, 1, K.g3).r(x + 29, y + 23, 9, 1, K.g3).k(x + 3, y + 19, 11, 9, K.ti).t(x + 7, y + 21, n, K.wit); };
      kaart(4, 6, 4, 0); kaart(108, 4, 2, 1); kaart(56, 10, 9, 2); kaart(6, 45, 1, 3); kaart(110, 42, 5, 2); kaart(4, 84, 8, 1); kaart(108, 82, 3, 0);
      s.r(57, 50, 46, 30, K.rozelicht); for (let i = 0; i < 46; i += 6) s.r(57 + i, 49, 4, 2, K.roze).r(57 + i, 80, 4, 2, K.roze); for (let i = 0; i < 30; i += 6) s.r(56, 50 + i, 2, 4, K.roze).r(102, 50 + i, 2, 4, K.roze);
      s.t(69, 57, '7?', K.rozediep, 3); s.k(63, 92, 34, 14, K.roze).t(65, 97, 'OPNIEUW', K.wit);
    },
    database(s) {
      s.r(0, 0, 160, 120, K.creme); for (let x = 0; x < 160; x += 12) s.r(x, 0, 6, 104, '#ffeac2'); s.r(0, 104, 160, 16, K.muntmid).r(0, 104, 160, 2, K.muntdiep);
      s.k(6, 6, 100, 12, K.blauwdiep).t(36, 10, 'PASKAMERS', K.wit);
      s.k(6, 18, 50, 88, K.g1).k(56, 18, 50, 88, K.g1);
      // links vrij: spiegel, krukje en een open gordijn
      s.r(9, 21, 44, 82, K.lucht).k(22, 32, 20, 42, '#eefaff').l(26, 60, 38, 38, K.wit, 2).k(20, 86, 24, 5, K.hout).r(22, 91, 3, 12, K.ti).r(39, 91, 3, 12, K.ti).r(8, 21, 46, 2, K.ti).k(8, 22, 9, 76, K.muntmid).r(11, 23, 2, 74, K.muntdiep);
      // rechts bezet: deur, voeten eronder, slot
      s.r(59, 21, 44, 82, K.g3).los(v => v.r(70, 84, 6, 18, K.blauw).r(84, 84, 6, 18, K.blauw).r(66, 99, 10, 4, K.steen).r(84, 99, 10, 4, K.steen)).k(59, 26, 44, 60, K.hout); for (let i = 0; i < 6; i++) s.r(64, 32 + i * 8, 34, 4, K.houtdiep).r(64, 32 + i * 8, 34, 1, '#f2c48c');
      s.k(76, 48, 25, 17, K.wit).k(79, 51, 19, 11, K.roze).r(82, 55, 13, 3, K.wit).r(82, 53, 3, 7, K.wit);
      mens(s, 122, 44, { haar: K.oranjediep, trui: K.paars, truidiep: K.paarsdiep });
      s.los(v => v.v([[108, 72], [128, 72], [131, 80], [126, 82], [126, 98], [110, 98], [110, 82], [105, 80]], K.geel)).r(115, 72, 6, 3, K.creme).r(111, 86, 15, 3, K.oranje).los(v => v.r(121, 74, 8, 4, K.huid));
      s.o(134, 28, 0, 0, K.ti).k(120, 20, 34, 14, K.wit).r(126, 26, 3, 3, K.ti).r(135, 26, 3, 3, K.ti).r(144, 26, 3, 3, K.ti).r(133, 34, 5, 2, K.ti).r(134, 33, 3, 2, K.wit).r(134, 36, 2, 2, K.ti);
    },
    grenzen(s) {
      s.r(0, 0, 160, 120, '#e9defd'); for (const [x, y] of [[12, 40], [30, 8], [88, 14], [96, 60], [6, 74], [148, 12], [102, 34]]) s.r(x, y - 2, 1, 5, K.geel).r(x - 2, y, 5, 1, K.geel);
      s.r(0, 92, 160, 28, K.paars).r(0, 92, 160, 2, K.ti).r(0, 96, 160, 2, K.geel); for (let i = 0; i < 14; i++) s.r(i * 12 + 4, 98, 2, 5, K.geel);
      s.los(v => v.o(52, 62, 27, 27, '#c9f1ff')).o(56, 66, 21, 21, '#a7e2fa').o(50, 60, 22, 22, '#d9f7ff'); s.r(34, 48, 4, 10, K.wit).r(38, 43, 5, 5, K.wit).r(43, 41, 5, 3, K.wit);
      s.l(38, 70, 48, 64, K.roze, 2).l(48, 64, 58, 70, K.roze, 2).l(58, 70, 68, 62, K.roze, 2).l(42, 78, 52, 74, K.paars, 2).l(52, 74, 62, 79, K.paars, 2); s.t(47, 46, '?', K.paarsdiep, 3);
      s.los(v => v.r(36, 88, 34, 6, K.geel).r(30, 94, 46, 7, K.oranje)).r(38, 89, 30, 2, K.creme);
      const wolk = (x, y, b, t, c) => { s.los(v => v.r(x + 2, y, b - 4, 20, c).r(x, y + 2, b, 16, c)).t(x + 6, y + 5, t, c === K.wit ? K.ti : K.wit, 2); };
      wolk(8, 12, 28, 'JA', K.wit); s.los(v => v.r(28, 32, 6, 3, K.wit).r(31, 34, 4, 3, K.wit)).r(28, 31, 6, 2, K.wit);
      wolk(110, 14, 38, 'NEE', K.roze); s.los(v => v.r(121, 34, 6, 3, K.roze).r(121, 36, 3, 4, K.roze)).r(121, 33, 6, 2, K.roze);
      const v = new Vel(160, 120); mens(v, 112, 53, { haar: K.ti, trui: K.muntmid, truidiep: K.muntdiep, mond: 'lach' }); s.plak(v); s.r(100, 92, 60, 28, K.paars).r(100, 92, 60, 2, K.ti).r(100, 96, 60, 2, K.geel); for (let i = 8; i < 14; i++) s.r(i * 12 + 4, 98, 2, 5, K.geel);
      s.los(q => q.r(107, 87, 9, 6, K.huid).r(130, 87, 9, 6, K.huid));
    }
  };
  window.BIJSCHRIFT = {
    bits: 'Een lichtslinger met een lijstje. Welke letter hangt er?', poorten: 'De motor draait en de rem is los. Dan pas rijdt hij weg.', processor: 'De kok leest steeds één regel van het recept.', planner: 'Elk bord krijgt op tijd een zwiep.',
    programma: 'Een breipatroon herhaalt en kiest, net als een programma.', zoeken: 'Eén blik op de M, en de linkerhelft kan weg.', sorteren: 'Drie gesorteerde stapeltjes schuiven in elkaar.', kluisjes: 'Je telefoonnummer eindigt op 44. Je weet het haakje al.',
    route: 'De plas loopt alle kanten op. Het eerste straaltje bij de deur liep de snelste weg.', internet: 'Kaart 7 is er niet. Die vraag je opnieuw.', database: 'Bezet. De volgende wacht tot het slot eraf is.', grenzen: 'De bol voorspelt ja. Dan zeg jij gewoon nee.'
  };

  /* Vier plekken van 100 bij 84 pixels. Naast elkaar sluiten ze aan: de grond ligt op 60 en de kabel op 72.
     De roze blokjes in de kabel zijn stukjes van het bericht. */
  const grond = (s, lucht) => { s.r(0, 0, 100, 60, lucht).r(0, 60, 100, 24, K.hout).r(0, 60, 100, 2, K.groendiep); for (let i = 0; i < 30; i++) s.r((i * 37) % 98, 64 + (i * 11) % 18, 2, 1, K.houtdiep); };
  const kabel = (s, van, tot) => { s.r(van, 71, tot - van, 5, K.ti).r(van, 72, tot - van, 3, K.g4); for (let x = van + 4; x < tot - 4; x += 14) s.r(x, 72, 6, 3, K.roze); };
  const mast = (s, x) => { s.l(x, 60, x + 6, 22, K.ti, 2).l(x + 13, 60, x + 7, 22, K.ti, 2); for (let y = 30; y < 58; y += 8) s.r(x + 6 - Math.round((y - 22) / 6.4), y, 3 + Math.round((y - 22) / 3.1), 1, K.ti); s.r(x + 6, 14, 3, 9, K.roze); for (const d of [5, 9]) s.l(x + 7 - d, 12, x + 7 - d, 20, K.rozediep, 1).l(x + 7 + d, 12, x + 7 + d, 20, K.rozediep, 1); };
  const TEGEL = [
    s => { // jouw kamer, met je telefoon groot vooraan
      grond(s, '#ffe3ee'); for (let x = 4; x < 100; x += 12) s.r(x, 0, 2, 60, '#ffd3e4'); s.r(0, 56, 100, 4, K.houtdiep);
      s.k(5, 8, 22, 22, K.lucht).r(15, 9, 2, 20, K.ti).r(6, 18, 20, 2, K.ti).r(20, 11, 4, 4, K.geel); s.k(4, 38, 22, 18, K.hout).r(5, 46, 20, 1, K.ti).r(14, 42, 3, 1, K.ti).r(14, 50, 3, 1, K.ti).k(9, 31, 8, 7, K.muntmid).r(11, 26, 2, 5, K.groendiep).r(14, 24, 2, 7, K.groen);
      s.los(v => v.r(40, 6, 34, 62, K.ti)).r(42, 9, 30, 54, K.lucht).r(42, 9, 30, 7, K.roze).t(45, 10, 'OMA', K.wit).k(45, 20, 18, 7, K.wit).k(51, 31, 19, 11, K.munt).r(54, 34, 12, 1, K.ti).r(54, 37, 9, 1, K.ti); for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) s.r(43 + k * 4, 47 + r * 5, 3, 3, K.wit);
      s.los(v => v.r(36, 34, 7, 8, K.huid).r(36, 44, 7, 7, K.huid).r(36, 53, 7, 7, K.huid).v([[72, 40], [80, 40], [88, 56], [88, 84], [62, 84], [62, 66], [74, 66]], K.huid).r(64, 78, 30, 6, K.blauw)); s.l(80, 48, 74, 60, K.huiddiep);
      s.los(v => v.v([[82, 14], [94, 14], [94, 22], [82, 22]], K.wit)).l(83, 15, 88, 19, K.roze).l(93, 15, 88, 19, K.roze).r(76, 17, 4, 1, K.rozediep).r(77, 20, 3, 1, K.rozediep);
    },
    s => { // mast, zee en zeebodem in doorsnede
      grond(s, K.lucht); s.o(60, 10, 9, 4, K.wit).o(68, 8, 7, 5, K.wit).o(90, 18, 6, 3, K.wit);
      s.v([[30, 60], [97, 60], [90, 72], [86, 84], [44, 84], [38, 74]], K.blauw).r(31, 60, 65, 2, K.wit); for (let i = 0; i < 8; i++) s.r(36 + i * 8, 59, 4, 1, K.wit); s.v([[43, 84], [47, 79], [60, 78], [80, 80], [87, 79], [86, 84]], '#ffe08a');
      s.l(17, 60, 17, 73, K.ti, 3); mast(s, 10); kabel(s, 16, 100);
      s.los(v => v.v([[52, 50], [92, 50], [86, 60], [58, 60]], K.roze).r(74, 40, 12, 10, K.wit).r(78, 32, 5, 8, K.oranje).r(56, 44, 7, 6, K.muntmid).r(63, 44, 7, 6, K.geel)).r(76, 43, 3, 3, K.blauwdiep).r(81, 43, 3, 3, K.blauwdiep);
      s.los(v => v.o(70, 66, 5, 2, K.oranje).v([[63, 63], [66, 66], [63, 69]], K.oranje)).r(72, 65, 1, 1, K.ti); s.o(83, 67, 1, 1, K.wit).r(86, 64, 1, 1, K.wit);
      s.l(4, 14, 7, 11, K.roze).l(28, 11, 31, 14, K.roze).r(32, 14, 1, 5, K.roze);
    },
    s => { // een hal vol computers, opengezaagd
      grond(s, K.lucht); s.o(14, 12, 9, 4, K.wit); s.k(8, 16, 84, 46, K.g1).r(9, 17, 82, 3, K.g3).r(9, 57, 82, 4, K.g2);
      for (let i = 0; i < 6; i++) { const x = 12 + i * 13; s.k(x, 25, 11, 32, i === 3 ? K.rozediep : K.blauwdiep); for (let r = 0; r < 5; r++) s.r(x + 2, 28 + r * 6, 7, 4, i === 3 && r === 2 ? K.wit : K.ti).r(x + 3, 29 + r * 6, 1, 1, K.munt).r(x + 5, 29 + r * 6, 1, 1, (i + r) % 3 ? K.munt : K.geel).r(x + 7, 29 + r * 6, 1, 1, (i * r) % 4 ? K.munt : K.roze); }
      for (const x of [24, 60]) s.k(x, 8, 16, 9, K.g2).r(x + 3, 11, 10, 1, K.ti).r(x + 3, 13, 10, 1, K.ti);
      kabel(s, 0, 100); s.l(56, 58, 56, 72, K.ti, 3).r(57, 62, 1, 6, K.roze);
    },
    s => { // de keuken van oma
      grond(s, '#fff4dc'); s.r(0, 0, 100, 60, K.lucht); s.k(6, 14, 88, 47, K.creme).v([[0, 15], [16, 2], [84, 2], [99, 15]], K.steendiep).r(0, 14, 100, 2, K.ti); for (let x = 12; x < 92; x += 10) s.r(x, 16, 4, 44, '#ffe9c4'); s.r(7, 55, 86, 5, K.muntmid);
      s.k(12, 21, 18, 15, K.lucht).r(20, 22, 2, 13, K.ti).r(11, 36, 20, 2, K.ti).k(68, 20, 22, 8, K.hout).r(71, 16, 4, 4, K.roze).r(78, 15, 5, 5, K.blauw).r(71, 28, 1, 1, K.ti);
      s.los(v => { v.r(43, 23, 14, 6, K.wit).r(47, 19, 7, 5, K.wit).r(44, 27, 12, 11, K.huid).r(42, 38, 17, 12, K.paars); }); s.r(46, 31, 4, 3, K.ti).r(51, 31, 4, 3, K.ti).r(47, 32, 2, 1, K.wit).r(52, 32, 2, 1, K.wit).r(48, 35, 5, 1, K.rozediep);
      s.k(24, 48, 54, 4, K.hout).r(28, 52, 3, 9, K.ti).r(71, 52, 3, 9, K.ti); s.los(v => v.r(29, 41, 13, 7, K.roze).r(27, 42, 2, 2, K.g4).r(42, 42, 2, 2, K.g4)).r(33, 35, 1, 4, K.g3).r(37, 34, 1, 4, K.g3);
      s.los(v => v.r(62, 38, 7, 10, K.ti)).r(63, 39, 5, 8, K.munt); s.r(59, 37, 2, 2, K.oranje).r(65, 33, 1, 3, K.oranje).r(71, 36, 2, 2, K.oranje);
      s.k(82, 40, 9, 3, K.hout).r(83, 43, 2, 18, K.ti).r(89, 28, 2, 33, K.ti); kabel(s, 0, 66); s.l(64, 58, 64, 73, K.ti, 3).r(65, 61, 1, 7, K.roze);
    }
  ];
  const vellen = {};
  window.PLAATJE = function (id, k) {
    if (!vellen[id]) { vellen[id] = new Vel(160, 120, K.wit); TEKEN[id](vellen[id]); }
    const c = vellen[id].op(document.createElement('canvas'), k);
    c.className = 'plaatje'; c.setAttribute('aria-hidden', 'true');
    return c;
  };
  /* Oma's tafel van opzij: drie bezette stoelen, één vrije. wie: ['Jij'], ['Bram'] of allebei. */
  window.TAFEL = wie => {
    const v = new Vel(200, 50, K.creme); v.r(0, 44, 200, 6, K.muntmid).r(0, 44, 200, 1, K.muntdiep);
    const stoel = (x, c) => v.k(x, 14, 18, 18, c).r(x, 32, 2, 13, K.ti).r(x + 16, 32, 2, 13, K.ti);
    const eter = (x, haar, trui, dy = 0) => v.los(q => q.r(x + 4, 5 + dy, 10, 12, K.huid).r(x + 3, 3 + dy, 12, 5, haar).r(x + 1, 17 + dy, 16, 14, trui)).r(x + 6, 11 + dy, 2, 2, K.ti).r(x + 11, 11 + dy, 2, 2, K.ti);
    [[18, K.wit, K.paars], [62, K.bruin, K.muntmid], [106, K.oranjediep, K.blauw]].forEach(([x, h, t]) => { stoel(x, K.hout); eter(x, h, t); });
    stoel(150, wie.length ? K.hout : K.rozelicht);
    if (wie.length === 2) { eter(143, K.geel, K.roze, -1); eter(160, K.ti, K.oranje, 1); v.t(184, 6, '?', K.rozediep, 3); } else if (wie.length) eter(150, wie[0] === 'Jij' ? K.geel : K.ti, wie[0] === 'Jij' ? K.roze : K.oranje); else v.t(156, 20, '?', K.rozediep);
    v.k(8, 29, 172, 5, K.houtdiep).r(16, 34, 3, 11, K.ti).r(168, 34, 3, 11, K.ti).los(q => q.r(88, 20, 14, 8, K.roze)).r(92, 14, 1, 4, K.g3).r(96, 13, 1, 4, K.g3); for (const x of [24, 68, 112, 156]) v.r(x, 27, 9, 2, K.wit).r(x, 28, 9, 1, K.g3);
    const c = v.op(document.createElement('canvas'), 5); c.className = 'plaatje'; return c;
  };
  window.TEGELPLAAT = (n, k) => { const v = new Vel(100, 84, K.wit); TEGEL[n](v); const c = v.op(document.createElement('canvas'), k); c.className = 'plaatje'; c.setAttribute('aria-hidden', 'true'); return c; };
})();
