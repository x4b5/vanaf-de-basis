/* De platen: voorwerpen bij vijf haltes (160 bij 120 pixels), en vier plekken die samen één doorsnede van de reis vormen (TEGEL).
   PLAATJE(id, vergroting) geeft een canvas. BIJSCHRIFT[id] is de regel die eronder hoort. */
(function () {
  'use strict';
  const { Vel, K } = window.Pixel;

  const TEKEN = {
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
    internet(s) {
      s.r(0, 0, 160, 120, K.lucht); for (let i = 0; i < 12; i++) s.r(i * 16 - 6, 0, 1, 120, '#b9e2f7');
      const plaatje = [(v, x, y) => v.r(x, y, 20, 14, K.blauw).r(x, y + 9, 20, 5, K.geel).r(x + 13, y + 2, 4, 4, K.geel).r(x + 4, y + 5, 2, 7, K.bruin).r(x + 1, y + 3, 8, 3, K.groendiep), (v, x, y) => v.r(x, y, 20, 14, K.lucht).v([[x, y + 14], [x + 8, y + 3], [x + 14, y + 14]], K.paars).v([[x + 8, y + 14], [x + 15, y + 6], [x + 20, y + 14]], K.paarsdiep), (v, x, y) => v.r(x, y, 20, 14, K.oranje).r(x, y + 8, 20, 6, K.blauwdiep).r(x + 7, y + 4, 6, 4, K.geel).r(x + 5, y + 9, 10, 1, K.geel), (v, x, y) => v.r(x, y, 20, 14, K.muntlicht).r(x + 3, y + 5, 4, 9, K.steen).r(x + 8, y + 2, 5, 12, K.geel).r(x + 14, y + 6, 4, 8, K.roze)];
      const kaart = (x, y, n, w) => { s.r(x + 2, y + 2, 46, 30, '#9fcbe3').k(x, y, 46, 30, K.wit); plaatje[w](s, x + 3, y + 3); s.r(x + 25, y + 3, 1, 24, K.g2).k(x + 36, y + 3, 7, 8, [K.roze, K.muntmid, K.geel, K.oranje][w]).r(x + 29, y + 15, 14, 1, K.g3).r(x + 29, y + 19, 14, 1, K.g3).r(x + 29, y + 23, 9, 1, K.g3).k(x + 3, y + 19, 11, 9, K.ti).t(x + 7, y + 21, n, K.wit); };
      kaart(4, 6, 4, 0); kaart(108, 4, 2, 1); kaart(56, 10, 6, 2); kaart(6, 45, 1, 3); kaart(110, 42, 5, 2); kaart(4, 84, 8, 1); kaart(108, 82, 3, 0);
      s.r(57, 50, 46, 30, K.rozelicht); for (let i = 0; i < 46; i += 6) s.r(57 + i, 49, 4, 2, K.roze).r(57 + i, 80, 4, 2, K.roze); for (let i = 0; i < 30; i += 6) s.r(56, 50 + i, 2, 4, K.roze).r(102, 50 + i, 2, 4, K.roze);
      s.t(69, 57, '7?', K.rozediep, 3); s.k(63, 92, 34, 14, K.roze).t(65, 97, 'OPNIEUW', K.wit);
    },
  };
  window.BIJSCHRIFT = {
    poorten: 'De motor draait en de rem is los. Aan beide voorwaarden is voldaan, dus deze auto mag wegrijden.', zoeken: 'In het midden van dit adresboek staat de M. Zoek je een naam die verder in het alfabet ligt, dan kun je de hele linkerhelft overslaan.', sorteren: 'Hier worden drie gesorteerde stapels tegelijk samengevoegd, in het proefje steeds twee. Je hoeft alleen de bovenste kaarten te vergelijken, want die komen in hun stapel het eerst.',
    kluisjes: 'In een garderobe staat op je bonnetje het nummer van het haakje. Je vindt je jas dus zonder alle jassen langs te gaan.', internet: 'De ontvanger ziet aan de nummers dat kaart 7 ontbreekt en vraagt de afzender om die opnieuw te sturen.'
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
      s.los(v => v.r(40, 6, 34, 62, K.ti)).r(42, 9, 30, 54, K.lucht).r(42, 9, 30, 7, K.roze).t(45, 10, 'EVA', K.wit).k(45, 20, 18, 7, K.wit).k(51, 31, 19, 11, K.munt).r(54, 34, 12, 1, K.ti).r(54, 37, 9, 1, K.ti); for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) s.r(43 + k * 4, 47 + r * 5, 3, 3, K.wit);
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
    s => { // bij Eva: de telefoon ligt op tafel en toont het bericht
      grond(s, K.lucht); s.k(6, 14, 88, 47, K.creme).v([[0, 15], [16, 2], [84, 2], [99, 15]], K.steendiep).r(0, 14, 100, 2, K.ti); for (let x = 12; x < 92; x += 10) s.r(x, 16, 4, 44, '#ffe9c4'); s.r(7, 55, 86, 5, K.muntmid);
      s.k(12, 21, 18, 15, K.lucht).r(20, 22, 2, 13, K.ti).r(11, 36, 20, 2, K.ti).k(70, 20, 20, 3, K.hout); for (const [x, h, c] of [[72, 7, K.roze], [76, 9, K.blauw], [80, 6, K.geel], [84, 8, K.paars]]) s.r(x, 20 - h, 3, h, c);
      s.k(20, 49, 62, 4, K.hout).r(24, 53, 3, 8, K.ti).r(75, 53, 3, 8, K.ti);
      s.los(v => v.r(44, 21, 17, 28, K.ti)).r(46, 23, 13, 22, K.lucht).r(46, 23, 13, 4, K.roze).k(47, 29, 10, 6, K.wit).r(49, 31, 6, 1, K.ti).r(49, 33, 4, 1, K.ti).r(50, 46, 5, 1, K.g3);
      for (const [x, y, h] of [[40, 27, 9], [37, 24, 15], [64, 27, 9], [67, 24, 15]]) s.r(x, y, 1, h, K.rozediep);
      s.r(30, 44, 6, 5, K.wit).r(36, 45, 2, 3, K.wit).r(30, 44, 6, 1, K.bruin); kabel(s, 0, 74); s.l(72, 60, 72, 73, K.ti, 3).r(73, 63, 1, 6, K.roze);
    }
  ];
  const vellen = {};
  window.PLAATJE = function (id, k) {
    if (!vellen[id]) { vellen[id] = new Vel(160, 120, K.wit); TEKEN[id](vellen[id]); }
    const c = vellen[id].op(document.createElement('canvas'), k);
    c.className = 'plaatje'; c.setAttribute('aria-hidden', 'true');
    return c;
  };
  window.TEGELPLAAT = (n, k) => { const v = new Vel(100, 84, K.wit); TEGEL[n](v); const c = v.op(document.createElement('canvas'), k); c.className = 'plaatje'; c.setAttribute('aria-hidden', 'true'); return c; };
})();
