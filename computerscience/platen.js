/* De plaat bij elk hoofdstuk: het voorwerp uit de vergelijking, getekend als in een oude encyclopedie.
   PLAATJE(id) geeft een svg van 400 bij 300. BIJSCHRIFT[id] is de regel die eronder hoort. */
(function () {
  'use strict';
  const { pad, vak, rond } = window.Plaat;
  const P = 'var(--papier)', INKT = 'var(--inkt)', LICHT = 'url(#ets-licht)', HALF = 'url(#ets-half)', DIEP = 'url(#ets-diep)', VLAK = 'url(#ets-vlak)', STEEN = 'url(#ets-steen)', ZAND = 'url(#ets-zand)', ACC = 'url(#ets-accent)', ACCD = 'url(#ets-accent-diep)', KLEUR = 'var(--accent)';
  const reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const ovaal = (x, y, a, b, vul = P, dik = 1.4) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${vul}" stroke="var(--inkt)" stroke-width="${dik}"/>`;
  const draai = (x, y, h, s) => `<g transform="translate(${x} ${y}) rotate(${h})">${s}</g>`;
  const tekst = (x, y, s, maat = 16, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" style="font:700 ${maat}px var(--titel)" ${extra}>${s}</text>`;
  const stralen = (x, y, r1, r2, n = 12) => `<path d="${reeks(n, i => { const h = i / n * 6.283; return `M${(x + Math.cos(h) * r1).toFixed(1)} ${(y + Math.sin(h) * r1).toFixed(1)}L${(x + Math.cos(h) * r2).toFixed(1)} ${(y + Math.sin(h) * r2).toFixed(1)}`; })}" stroke="${KLEUR}" stroke-width="2" stroke-linecap="round"/>`;
  const regels = (x, y, b, n, stap, dik = 0.8) => pad(reeks(n, i => `M${x} ${y + i * stap}h${b * (i % 4 === 3 ? 0.6 : 1)}`), 'none', dik);

  /* Een gloeilamp met fitting en draad, hangend aan (x, y). */
  const lamp = (x, y, aan) => vak(x - 6, y, 12, 13, DIEP, 1.3, 2) + (aan ? stralen(x, y + 30, 21, 29) : '') +
    pad(`M${x - 5} ${y + 13}q-11 7 -11 18a16 16 0 0 0 32 0q0 -11 -11 -18Z`, aan ? 'var(--accent-licht)' : P, 1.6) +
    pad(`M${x - 3} ${y + 14}l-3 14l4 -6l2 8l2 -8l4 6l-3 -14`, 'none', aan ? 1.8 : 0.9) + (aan ? '' : pad(`M${x + 7} ${y + 38}q5 -5 4 -11`, 'none', 0.8));

  const gevel = (x, kant) => vak(x, 0, 62, 236, STEEN, 1.8) + vak(x + 12, 30, 38, 58, P, 1.8) + vak(x + 16, 34, 30, 50, DIEP, 1.1) + pad(`M${x + 31} 34v50M${x + 16} 54h30`, 'none', 2.4) + vak(x + 8, 88, 46, 7, P, 1.4) + vak(x + 12, 132, 38, 58, P, 1.8) + vak(x + 16, 136, 30, 50, VLAK, 1.1) + pad(`M${x + 31} 136v50M${x + 16} 156h30`, 'none', 2.4) + vak(x + 8, 190, 46, 7, P, 1.4) + rond(kant, 74, 4, DIEP, 1.2);

  const TEKEN = {
    bits() {
      const k = i => { const f = (i + 0.5) / 8, x = 62 + f * 276; return [x, 74 + 44 * (1 - (2 * f - 1) ** 2)]; };
      const abc = [['H', 72], ['A', 65], ['M', 77], ['N', 78]];
      return `<rect width="400" height="236" fill="${VLAK}"/>` + gevel(0, 58) + gevel(338, 342) + pad('M58 74Q200 162 342 74', 'none', 2.2) + [0, 1, 0, 0, 1, 1, 0, 1].map((a, i) => lamp(...k(i), a)).join('') +
        `<rect y="236" width="400" height="64" fill="${ZAND}"/>` + pad('M0 236H400', 'none', 1.8) +
        pad('M112 292L122 182H278L288 292Z', P, 1.8) + pad('M278 182l9 5l9 105h-8Z', HALF, 1.2) +
        abc.map(([l, n], r) => { const y = 206 + r * 24; return (l === 'M' ? `<rect x="121" y="${y - 15}" width="158" height="21" fill="var(--accent-licht)"/>` : '') + tekst(138, y, l, 19) + reeks(8, b => rond(166 + b * 14, y - 6, 4.6, n >> 7 - b & 1 ? (l === 'M' ? KLEUR : INKT) : P, 1.1)); }).join('');
    },
    poorten() {
      const wiel = x => rond(x, 226, 36, DIEP, 2) + rond(x, 226, 25, P, 1.6) + rond(x, 226, 17, LICHT, 1.2) + pad(reeks(5, i => { const h = i * 1.2566; return `M${x} 226L${x + Math.cos(h) * 25} ${226 + Math.sin(h) * 25}`; }), 'none', 2) + rond(x, 226, 5, DIEP, 1.2);
      return `<rect width="400" height="250" fill="${VLAK}"/>` + `<rect y="250" width="400" height="50" fill="${ZAND}"/>` + pad('M0 262H400', 'none', 1.8) +
        pad('M14 214Q8 168 40 160L92 150Q128 88 170 82H262Q292 84 318 146L372 162Q392 168 390 214L384 226H20Z', P, 2.2) +
        pad('M104 150Q134 98 172 92H206V150Z', P, 1.4) + pad('M216 92H258Q282 94 304 150H216Z', P, 1.4) + pad('M118 140l30 -40M130 146l36 -46M236 144l30 -44M250 146l26 -36', 'none', 0.8) +
        // binnenwerk: motor rechts, stoelen, stuur, tank
        pad('M312 158L366 170Q380 176 380 206H306Z', LICHT, 1.3) + vak(318, 172, 44, 34, ACC, 1.6, 3) + reeks(4, i => vak(321 + i * 10.5, 160, 7, 13, ACCD, 1.2)) + rond(322, 206, 9, P, 1.4) + rond(350, 206, 6, P, 1.4) + pad('M313 206a9 9 0 0 1 9 -9L350 200', 'none', 1.2) +
        [120, 212].map(x => pad(`M${x} 122q-4 -14 8 -14q10 0 10 14l6 52h38q10 0 8 14h-56q-8 0 -9 -10Z`, HALF, 1.5) + pad(`M${x + 6} 126q12 4 16 0M${x + 18} 176v12`, 'none', 0.8)).join('') +
        pad('M296 150l-16 14M282 150q-12 12 -4 26', 'none', 3) + pad('M296 172l-10 22l-10 2', 'none', 2.4) + vak(268, 192, 12, 8, ACC, 1.2, 1) +
        pad('M48 176h50v26H48Z', LICHT, 1.3) + pad('M54 176v-12l-24 4', 'none', 1.6) + pad('M98 206H306', 'none', 5) + pad('M98 206H306', 'none', 1.4, 'style="stroke:var(--papier)"') +
        stralen(211, 97, 11, 19, 10) + pad('M200 91h22a11 9 0 0 1 -22 0Z', 'var(--accent-licht)', 1.5) + pad('M209 150V214M104 152V212', 'none', 1.2) + pad('M176 162h16', 'none', 2.6) +
        wiel(86) + wiel(318) + pad('M390 184l-9 -3v14l9 3', P, 1.2) + pad('M12 184l10 -3v14l-11 2', ACC, 1.2);
    },
    processor() {
      return pad('M0 34H400M0 40H400', 'none', 1) + reeks(6, r => reeks(9, k => vak(k * 50 - (r % 2) * 25, 40 + r * 26, 50, 26, P, 0.6))) +
        // de pan in doorsnede
        pad('M150 158q8 -16 0 -30t0 -30M184 150q8 -16 0 -30t0 -30M218 158q8 -16 0 -30t0 -30', 'none', 1.6) +
        pad('M108 170H262V232Q262 246 246 246H124Q108 246 108 232Z', P, 2.4) + pad('M115 192q12 -6 24 0t24 0t24 0t24 0t24 0t20 0V230Q255 239 244 239H126Q115 239 115 230Z', ACC, 1.2) +
        pad('M130 218l20 -10l3 6l-19 11ZM196 230l22 -6l2 7l-21 5Z', P, 1.2) + rond(172, 222, 9, P, 1.2) + rond(172, 222, 5, P, 0.8) + rond(236, 214, 7, P, 1.2) +
        vak(82, 182, 26, 10, HALF, 1.5, 3) + vak(262, 182, 26, 10, HALF, 1.5, 3) + pad('M232 236L276 128', 'none', 6) + pad('M232 236L276 128', 'none', 3, 'style="stroke:var(--papier)"') +
        reeks(7, i => pad(`M${128 + i * 19} 266q-7 -8 0 -17q7 9 0 17Z`, 'var(--accent-licht)', 1.2)) + vak(96, 266, 180, 8, DIEP, 1.4) + vak(60, 274, 250, 26, LICHT, 1.8) + [88, 122, 240, 276].map(x => rond(x, 288, 7, P, 1.4) + pad(`M${x} 288v-6`, 'none', 1.6)).join('') +
        // het receptkaartje met de regel die nu aan de beurt is
        pad('M292 74L386 66L394 196L300 204Z', P, 1.8) + pad('M300 204l94 -8l3 5l-92 8Z', HALF, 1) + pad('M297 114L389 106L390 124L298 132Z', 'var(--accent-licht)', 0) + draai(341, 94, -5, tekst(0, 0, 'Recept', 19)) +
        pad('M306 110l68 -6M307 125l76 -7M308 142l70 -6M309 158l74 -6M310 174l44 -4', 'none', 1.3) + pad('M266 134l24 -10l-3 -7l22 6l-16 16l-1 -7l-23 9Z', KLEUR, 1.2) + pad('M334 74l2 -16h12l2 14Z', DIEP, 1.4) +
        // koksmuts aan de haak
        pad('M46 40v14', 'none', 2) + pad('M20 96Q2 88 10 70Q18 56 32 62Q40 48 56 56Q74 50 80 66Q90 82 72 96L70 122H22Z', P, 1.8) + pad('M22 110h48M32 96v-14M46 96v-20M60 96v-14', 'none', 1) + pad('M70 96l10 -6q8 -10 2 -22l-4 -4q-2 20 -10 32Z', HALF, 0.8);
    },
    planner() {
      const bord = (x, y, h, a, aan) => pad(`M${x} ${y}Q${x + a * 0.35} ${(y + 250) / 2} ${x + a} 250`, 'none', 4) + draai(x, y, h, pad('M-40 -4Q-26 9 -8 10h16Q26 9 40 -4Z', aan ? ACCD : HALF, 1.6) + ovaal(0, -4, 40, 9, P, 1.8) + ovaal(0, -4, 25, 5, aan ? ACC : LICHT, 1.1)) +
        (Math.abs(h) < 12 ? pad(`M${x - 50} ${y - 6}q-4 6 4 12M${x + 50} ${y + 6}q4 -6 -4 -12M${x - 57} ${y - 8}q-5 9 5 18`, 'none', 1) : '');
      return `<rect width="400" height="250" fill="${LICHT}" opacity=".45"/>` + pad('M0 0H400V24Q380 44 360 24Q340 44 320 24Q300 44 280 24Q260 44 240 24Q220 44 200 24Q180 44 160 24Q140 44 120 24Q100 44 80 24Q60 44 40 24Q20 44 0 24Z', HALF, 1.6) +
        bord(58, 112, 4, 4) + bord(136, 78, -5, -2) + bord(306, 86, 6, 2) + bord(356, 142, 24, -8) + pad('M330 108q8 -8 18 -6M388 178q8 2 12 -4', 'none', 1.4) + bord(222, 128, -3, 0, true) +
        // de hand die een zwiep geeft
        pad('M178 262L190 206Q188 192 198 188L216 182Q224 182 222 190L212 196L230 194Q238 196 234 203L229 206Q236 208 231 215L226 217Q232 220 226 227L214 238L206 268Z', P, 1.8) + pad('M206 268L214 238L226 227L222 246L216 268Z', HALF, 1) + pad('M212 206h17M210 217h16', 'none', 1.1) + pad('M172 262h50v-14h-46Z', DIEP, 1.4) +
        pad('M0 250H400V268H0Z', P, 1.8) + pad('M0 268H400V300H0Z', HALF, 1.4) + [30, 110, 292, 370].map(x => rond(x, 259, 3, INKT, 0)).join('');
    },
    programma() {
      const steek = (x, y, aan) => pad(`M${x} ${y}q-9 -7 -8 -15q6 2 8 9q2 -7 8 -9q1 8 -8 15Z`, aan ? KLEUR : P, 1.1);
      const doekje = reeks(8, r => reeks(12, k => steek(96 + k * 17.4, 142 + r * 16, [2, 3, 6].includes(r) ? (k + r) % 3 !== 0 : false)));
      return `<rect y="214" width="400" height="86" fill="${LICHT}"/>` + pad('M0 214H400', 'none', 1.4) +
        pad('M82 118H298V266Q190 274 82 266Z', P, 1.8) + pad('M298 118l8 4v146l-8 -2Z', HALF, 1.2) + doekje +
        draai(196, 112, -3, vak(-176, -5, 352, 10, HALF, 1.6, 5) + pad('M176 -5l22 5l-22 5Z', P, 1.4) + rond(-180, 0, 9, DIEP, 1.6)) + reeks(12, k => pad(`M${90 + k * 17.4} ${126 - k * 0.9}q-3 -20 7 -20q9 0 5 19`, P, 1.6)) +
        draai(258, 78, 38, vak(-150, -5, 220, 10, P, 1.6, 5) + pad('M70 -5l22 5l-22 5Z', P, 1.4) + rond(-154, 0, 9, DIEP, 1.6) + pad('M-140 2H66', 'none', 0.8)) +
        pad('M300 118Q350 130 340 170Q332 196 344 214', 'none', 3.4) + pad('M300 118Q350 130 340 170Q332 196 344 214', 'none', 1.6, `style="stroke:${KLEUR}"`) +
        rond(346, 244, 42, P, 2) + pad('M306 232Q346 202 386 230M304 244Q346 214 388 242M306 256Q346 226 387 254M312 268Q346 240 382 266M324 208Q300 246 328 282M336 204Q312 246 342 286M350 202Q328 246 356 285', 'none', 1.3) + pad('M388 244a42 42 0 0 1 -62 37Q372 280 380 220Q388 230 388 244Z', HALF, 0.8);
    },
    zoeken() {
      const blad = (s) => reeks(5, i => { const d = i * 3; return pad(s > 0 ? `M200 ${88 + d}Q262 ${62 + d} 366 ${78 + d}V${242 + d}Q262 ${226 + d} 200 ${254 + d}Z` : `M200 ${88 + d}Q138 ${62 + d} 34 ${78 + d}V${242 + d}Q138 ${226 + d} 200 ${254 + d}Z`, P, 1); });
      const kolom = (x, dy, scheef) => reeks(14, i => pad(`M${x} ${106 + dy + i * 9.5}l${i % 5 === 0 ? 34 : 56} ${(i % 5 === 0 ? 0.6 : 1) * scheef}`, 'none', i % 5 === 0 ? 2.4 : 0.8));
      return `<rect y="150" width="400" height="150" fill="${VLAK}"/>` + pad('M0 150H400', 'none', 1.2) + pad('M22 92Q120 66 200 100Q280 66 378 92V268Q280 250 200 276Q120 250 22 268Z', DIEP, 1.8) + blad(-1) + blad(1) +
        pad('M200 88Q138 62 34 78V242Q138 226 200 254Z', HALF, 1.6) + pad('M200 88Q262 62 366 78V242Q262 226 200 254Z', P, 1.6) + pad('M200 88Q214 80 232 76V238Q214 244 200 254Z', LICHT, 0) +
        kolom(238, -10, -3) + kolom(304, -12, 4) + pad('M200 88V254', 'none', 2.4) +
        `<circle cx="206" cy="58" r="33" fill="${P}"/>` + rond(206, 58, 30, KLEUR, 1.8) + tekst(206, 71, 'M', 38, 'class="op"') +
        rond(110, 150, 24, P, 1.4) + tekst(110, 158, 'A–L', 20) + 'NPRTWZ'.split('').map((l, i) => pad(`M366 ${92 + i * 25}h20v20h-20Z`, i === 1 ? 'var(--accent-licht)' : P, 1.3) + tekst(376, 108 + i * 25, l, 15)).join('') +
        pad('M238 141l56 -3v14l-56 3Z', 'none', 2.2, `style="stroke:${KLEUR}"`) + pad('M186 254l4 40l10 -9l9 10l1 -41Z', ACCD, 1.3);
    },
    sorteren() {
      const stapel = (x, y, letters, aan) => reeks(letters.length, i => { const k = letters.length - 1 - i, yy = y - i * 13; return pad(`M${x} ${yy}l22 -15h78l-22 15Z`, P, 1.2) + pad(`M${x} ${yy}h78v11h-78Z`, aan ? ACC : P, 1.3) + pad(`M${x + 78} ${yy}l22 -15v11l-22 15Z`, HALF, 1.2) + `<rect x="${x + 6}" y="${yy + 1}" width="16" height="9" fill="${P}"/>` + tekst(x + 14, yy + 9.5, letters[k], 11.5); });
      return `<rect width="400" height="300" fill="${LICHT}" opacity=".5"/>` + pad('M0 120L60 84H400V300H0Z', P, 0) + pad('M0 120L60 84H400', 'none', 1.4) +
        stapel(26, 138, ['E', 'K', 'P']) + stapel(150, 138, ['F', 'L', 'R']) + stapel(274, 138, ['M', 'S']) +
        pad('M78 160Q80 194 132 206M200 160V188M326 160Q324 194 270 206', 'none', 2.4) + pad('M132 206l-10 -8l-1 12ZM200 194l-6 -11h12ZM270 206l10 -8l1 12Z', INKT, 1) +
        stapel(150, 280, ['C', 'B', 'A'], true) + draai(214, 226, -7, pad('M-42 9l20 -14h76l-20 14Z', P, 1.4) + pad('M-42 9h76v9h-76Z', ACC, 1.2) + `<rect x="-36" y="10" width="15" height="8" fill="${P}"/>` + tekst(-28.5, 17.5, 'D', 10.5)) +
        pad('M296 296q-6 -40 14 -54q30 -10 38 8q8 -4 14 6q10 0 12 10l8 30', P, 1.5) + pad('M250 262l54 -20l4 7l-52 20l-9 -1Z', HALF, 1.4) + pad('M340 252q-10 4 -22 2M354 262q-10 6 -28 4', 'none', 1.1);
    },
    kluisjes() {
      const jas = (x, aan, l) => pad(`M${x} 88q-3 -14 6 -13`, 'none', 2.2) + pad(`M${x} 90Q${x - 12} 96 ${x - 24} 106L${x - 34} ${196}L${x - 22} 199L${x - 19} 150V${l}H${x + 19}V150L${x + 22} 199L${x + 34} 196L${x + 24} 106Q${x + 12} 96 ${x} 90Z`, aan ? ACC : P, 1.7) +
        pad(`M${x + 6} 94Q${x + 16} 100 ${x + 24} 106L${x + 34} 196L${x + 22} 199L${x + 19} 150V${l}H${x + 6}Z`, aan ? ACCD : HALF, 1) + pad(`M${x - 9} 95L${x} 118L${x + 9} 95M${x} 118V${l}M${x - 16} 178h10M${x + 6} 178h10`, aan ? 'none' : 'none', 1.2) + [134, 156, 178, 200].filter(y => y < l - 10).map(y => rond(x - 4, y, 1.8, INKT, 0)).join('');
      return `<rect width="400" height="258" fill="${VLAK}" opacity=".55"/>` + `<rect y="258" width="400" height="42" fill="${P}"/>` + pad('M0 258H400M0 300L30 258M70 300L88 258M140 300L146 258M210 300L204 258M280 300L262 258M350 300L320 258M400 276L378 258', 'none', 1) +
        vak(14, 34, 372, 40, P, 1.8) + pad('M14 34l8 -8h372l-8 8Z', LICHT, 1.2) + pad('M386 34l8 -8v40l-8 8Z', HALF, 1.2) + pad('M20 68h360M22 40h90M150 41h120M300 40h78', 'none', 0.7) +
        ['41', '42', '43', '44', '45', '46'].map((n, i) => { const x = 48 + i * 61; return vak(x - 14, 40, 28, 19, i === 3 ? KLEUR : P, 1.4, 2) + tekst(x, 55, n, 16, i === 3 ? 'class="op"' : '') + pad(`M${x - 5} 64h10v6h-3v10q0 8 7 8t7 -7`, 'none', 2.4); }).join('') +
        jas(48, false, 226) + jas(170, false, 208) + jas(231, true, 240) + jas(353, false, 218) + pad('M109 88v6q-16 0 -18 14h40q-2 -14 -18 -14M86 108h50q0 7 -25 7t-25 -7Z', HALF, 1.4) + pad('M292 88q-7 60 -3 124q5 6 9 0q4 -64 -2 -124', P, 1.4) + pad('M289 206v14M293 208v14M297 206v14', 'none', 1.2);
    },
    route() {
      const vx = 200, vy = 20; let vloer = '';
      for (let i = -9; i <= 9; i++) vloer += `M${vx + i * 18} 92L${vx + i * 74} 300`;
      [92, 104, 120, 142, 172, 212, 266].forEach(y => { vloer += `M0 ${y}H400`; });
      return `<rect width="400" height="92" fill="${LICHT}" opacity=".7"/>` + vak(-4, 82, 408, 10, P, 1.4) + pad(vloer, 'none', 1) +
        vak(300, 8, 60, 84, P, 1.8) + pad('M306 14h48v78h-48Z', DIEP, 1.2) + pad('M306 14L282 22V104L306 92Z', P, 1.6) + rond(288, 64, 2.6, INKT, 0) + vak(40, 24, 70, 44, P, 1.6) + pad('M46 62l16 -20l12 12l10 -8l20 16Z', HALF, 1.1) + rond(92, 36, 5, P, 1) +
        // de plas, met ringen: hoe verder naar buiten, hoe later nat
        pad('M118 232Q70 216 96 194Q128 176 168 184Q196 158 236 158Q246 138 270 134Q286 120 306 108Q318 96 336 96Q330 112 316 122Q306 140 292 148Q318 168 300 184Q338 200 316 226Q288 252 236 246Q172 262 118 232Z', 'var(--accent-licht)', 2) +
        `<g style="--inkt:var(--accent)">` + pad('M136 226Q98 214 118 200Q150 188 182 194Q206 172 244 170Q282 172 282 188Q310 204 292 220Q262 238 222 234Q174 246 136 226Z', 'none', 1.8) + pad('M156 220Q130 210 148 204Q178 200 200 202Q220 186 248 186Q268 200 266 212Q240 226 208 222Q178 230 156 220Z', 'none', 1.8) + '</g>' +
        draai(112, 214, 80, pad('M-25 -62L-19 6H19L25 -62Z', P, 2) + pad('M8 -62L6 6H19L25 -62Z', HALF, 1) + ovaal(0, -62, 25, 8, P, 1.8) + ovaal(0, 6, 19, 5, LICHT, 1.4) + pad('M-22 -30Q0 -22 23 -40', 'none', 1.2)) +
        pad('M196 208l16 -9l14 6l-16 10ZM240 206l12 -7l12 6l-12 7Z', P, 1.4);
    },
    internet() {
      const kaart = (x, y, h, n, aan) => draai(x, y, h, pad('M-56 -34H56V38H-56Z', DIEP, 0, 'transform="translate(5 5)" opacity=".7"') + vak(-58, -37, 116, 74, P, 1.7) + pad('M2 -29V29', 'none', 1) + vak(34, -30, 18, 22, aan ? ACC : HALF, 1.1) + pad('M12 6h40M12 15h40M12 24h28', 'none', 1.1) + rond(28, -18, 9, 'none', 0.9) + pad('M14 -24q6 -3 12 0t12 0M14 -18q6 -3 12 0t12 0', 'none', 0.8) + regels(-50, 16, 44, 3, 6, 0.7) + tekst(-28, 6, n, 34));
      return `<rect width="400" height="300" fill="${HALF}" opacity=".35"/>` + kaart(84, 62, -9, 4) + kaart(306, 54, 7, 2) + kaart(196, 96, 3, 9) + kaart(80, 160, 8, 1) + kaart(322, 146, -8, 5) + kaart(98, 250, -5, 8) + kaart(318, 244, 10, 3) +
        draai(206, 200, -4, `<rect x="-58" y="-37" width="116" height="74" fill="var(--papier)" stroke="${KLEUR}" stroke-width="3" stroke-dasharray="9 7"/>` + tekst(0, 17, '7?', 48));
    },
    database() {
      const hok = (x, dicht) => vak(x, 34, 116, 226, P, 1.8) + (dicht ? '' : pad(`M${x + 6} 40h104v214h-104Z`, LICHT, 1) + pad(`M${x + 24} 70h66v120h-66Z`, P, 1.6) + pad(`M${x + 34} 180l36 -90M${x + 48} 184l34 -84`, 'none', 0.8) + pad(`M${x + 16} 222h84v9h-84Z`, HALF, 1.4) + pad(`M${x + 24} 231v24M${x + 92} 231v24`, 'none', 2.4));
      const deur = (x, y, b, h) => vak(x, y, b, h, P, 1.8) + vak(x + 9, y + 9, b - 18, h - 18, P, 1.1) + reeks(Math.floor((h - 26) / 8), i => pad(`M${x + 11} ${y + 14 + i * 8}h${b - 22}v4h${22 - b}Z`, HALF, 0.8));
      return `<rect width="400" height="260" fill="${VLAK}" opacity=".5"/>` + pad('M0 260H400V300H0Z', ZAND, 1.6) + vak(18, 14, 252, 22, P, 1.8) + tekst(144, 30, 'PASKAMERS', 15, 'letter-spacing="3"') + hok(24, false) + hok(146, true) + vak(150, 38, 108, 216, DIEP, 1) +
        // voeten onder de deur
        pad('M186 214v26q-14 2 -16 12h24v-38ZM210 214v38h24q-2 -10 -16 -12v-26Z', P, 1.5) + deur(152, 52, 104, 158) + pad('M20 52l-10 14v160l14 -14', P, 1.5) +
        vak(212, 118, 38, 26, P, 1.8, 3) + vak(217, 123, 28, 16, KLEUR, 1.2, 2) + rond(224, 131, 3.4, P, 0.8) + pad('M224 131h15', 'none', 3, 'style="stroke:var(--papier)"') +
        // wie er wacht, met een kledinghanger over de arm
        pad('M318 128Q296 134 296 160L300 212H308L312 286H332L336 222L342 286H362L366 212H372L376 160Q374 134 354 128Z', P, 1.8) + pad('M354 128Q374 134 376 160L372 212H366L362 286H352L350 160Z', HALF, 0.9) + pad('M322 104v24q14 14 28 0v-24Z', P, 1.4) + pad('M314 86q-2 -28 22 -28t22 28q0 28 -22 30q-22 -2 -22 -30Z', P, 1.8) + pad('M312 88q-4 -36 24 -36t24 36q-8 -14 -10 -20q-14 8 -30 4q-4 8 -8 16Z', DIEP, 1.3) + pad('M324 90h4M338 90h4M328 104q6 3 12 0', 'none', 1.6) +
        pad('M296 178Q316 196 348 184', 'none', 1.6) + pad('M300 176q-6 -10 2 -14M300 176l-22 14h44Z', P, 1.6) + pad('M276 190h48l-4 70h-40Z', ACC, 1.5);
    },
    grenzen() {
      const kaart = (x, y, h, s, vul) => draai(x, y, h, vak(-34, -46, 68, 92, P, 1.8, 5) + vak(-28, -40, 56, 80, vul, 1, 3) + `<rect x="-26" y="-15" width="52" height="29" fill="${P}"/>` + tekst(0, 9, s, 27));
      return `<rect width="400" height="214" fill="${HALF}" opacity=".5"/>` + pad('M0 214H400V300H0Z', P, 0) + pad('M0 214H400', 'none', 1.6) + pad('M0 214Q30 236 60 214Q90 238 120 214V214ZM280 214Q310 238 340 214Q370 236 400 214Z', LICHT, 1) +
        `<circle cx="200" cy="124" r="101" fill="${P}"/>` + rond(200, 124, 96, P, 2.2) + pad('M296 124A96 96 0 0 1 132 192Q214 216 256 146Q282 98 262 51A96 96 0 0 1 296 124Z', HALF, 0) + pad('M292 150A96 96 0 0 1 158 210Q236 212 292 150Z', DIEP, 0) + pad('M122 104Q128 66 160 48Q138 80 134 112Z', 'none', 1.2) +
        `<g style="--inkt:var(--accent)">` + pad('M136 150Q150 118 184 132T246 112M130 132Q152 92 192 108T256 88M150 168Q174 146 204 154T258 134', 'none', 2.2) + '</g>' + tekst(196, 146, '?', 74) +
        pad('M130 214Q138 196 154 206Q200 232 246 206Q262 196 270 214L282 236H118Z', P, 1.8) + pad('M234 212Q246 206 252 202Q264 198 270 214L282 236H240Z', HALF, 1) + ovaal(200, 240, 92, 12, DIEP, 1.6) + ovaal(200, 236, 84, 9, P, 1.4) +
        kaart(60, 232, -12, 'ja', LICHT) + kaart(340, 232, 12, 'nee', ACC) + pad('M34 120v-40q9 -5 18 0v40Z', P, 1.5) + pad('M43 78v-7', 'none', 1.6) + pad('M43 70q-9 -10 0 -26q9 16 0 26Z', 'var(--accent-licht)', 1.4) + pad('M22 120h42l-6 9h-30Z', DIEP, 1.4) + pad('M43 129V190', 'none', 5) + pad('M26 190h34', 'none', 4);
    }
  };
  window.BIJSCHRIFT = {
    bits: 'Een lichtslinger met een lijstje. Welke letter hangt er?', poorten: 'De motor draait en de rem is los. Dan pas rijdt hij weg.', processor: 'De kok leest steeds één regel van het recept.', planner: 'Elk bord krijgt op tijd een zwiep.',
    programma: 'Een breipatroon herhaalt en kiest, net als een programma.', zoeken: 'Eén blik op de M, en de linkerhelft kan weg.', sorteren: 'Drie gesorteerde stapeltjes schuiven in elkaar.', kluisjes: 'Je telefoonnummer eindigt op 44. Je weet het haakje al.',
    route: 'De plas zoekt niet. Hij loopt alle kanten op, ook naar de deur.', internet: 'Kaart 7 is er niet. Die vraag je opnieuw.', database: 'Bezet. De volgende wacht tot het slot eraf is.', grenzen: 'Wat de bol ook zegt, jij kiest het andere.'
  };
  window.PLAATJE = function (id) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 400 300'); s.setAttribute('class', 'plaatje'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = TEKEN[id]();
    return s;
  };
})();
