/* De drie vaste tekeningen: het hoofd van opzij, het strottenhoofd van voren doorgesneden, en de stemplooien van boven zoals een arts ze in een spiegeltje ziet. */
(function () {
  'use strict';
  const T = window.Teken, R = window.Reken, { C, f, mix } = T;

  /* Hoofd van opzij, tekenvlak 520 bij 620, gezicht naar links. o: f1, f2 (klinker), hoog (strottenhoofd omhoog, px), klep (strotklepje 0 open tot 1 dicht), zacht (gehemelte 0 hangt, 1 dicht), gloed (ruimte klinkt mee), tril (stemplooien rood), hap (0 tot 1, weg van een hap) */
  function hoofd(o) {
    const op = R.klem((o.f1 - 260) / 410, 0, 1), voor = R.klem((o.f2 - 800) / 1360, 0, 1), rond = R.klem((1150 - o.f2) / 250, 0, 1) * (1 - op) * (o.rond ?? 1), j = 6 + 46 * op, h = -(o.hoog || 0), lip = -13 * rond, ruimte = o.gloed ? C.ruimte : '#fff3cf';
    const lipOnder = rond > 0.3 ? 246 + j * 0.45 : 244 + j;
    let s = `<rect width="520" height="620" fill="#f3fafa"/>`;
    // huid
    s += T.vlak(`M168 0C150 40 128 72 124 104C112 134 78 162 64 178C58 188 70 196 88 198C92 206 88 212 ${f(84 + lip)} 222C${f(80 + lip)} 232 ${f(92 + lip)} 238 112 238L112 ${f(lipOnder)}C${f(90 + lip)} ${f(lipOnder + 2)} ${f(82 + lip)} ${f(lipOnder + 12)} ${f(94 + lip * 0.6)} ${f(lipOnder + 22)}C92 ${f(290 + j)} 88 ${f(312 + j)} 108 ${f(330 + j)}C140 ${f(352 + j)} 190 ${f(362 + j * 0.6)} 222 ${f(384 + j * 0.4)}C230 402 216 ${f(432 + h)} 214 ${f(450 + h)}C214 ${f(474 + h)} 228 500 226 540L222 620H520V0Z`, C.huid);
    // wervels
    for (let i = 0; i < 8; i++) s += T.balk(372 + Math.abs(i - 3) * 2, 110 + i * 64, 60, 50, C.bot, 12, 'stroke="#d9c7a4" stroke-width="2"');
    // neusholte, keelholte, mondholte, strottenhoofd
    s += T.vlak('M92 194C112 176 130 130 176 112C236 96 312 100 346 138L346 236L312 196C290 180 262 172 240 172C190 172 130 190 108 206Z', '#fdf4f0', '#e9c4b4', 2);
    s += T.vlak(`M${f(86 + lip)} 238L112 238C116 214 150 192 206 184C250 178 300 184 346 190L346 ${f(440 + h)}C346 456 336 470 336 490V620H316V490C314 470 306 ${f(462 + h)} 300 ${f(448 + h)}L300 620H246L244 ${f(440 + h)}C246 420 268 400 280 380L200 330L112 ${f(lipOnder + 8)}L${f(86 + lip)} ${f(lipOnder)}Z`, ruimte, '#e2b23a', o.gloed ? 2 : 1);
    s += T.balk(247, 482 + h, 52, 190, o.lucht ? '#cfe0fb' : '#eaf2fd') + T.balk(317, 486, 18, 140, '#f3c9b8');
    // harde en zachte gehemelte
    s += T.vlak('M106 208C120 192 170 170 244 166L250 182C190 184 140 200 118 216Z', C.bot, C.ink, 2) + T.vlak('M110 212L126 210L122 232L112 232Z', '#fff', C.ink, 2);
    const z = o.zacht ?? 1; s += T.lijn(`M250 175C${f(276)} ${f(mix(178, 172, z))} ${f(mix(300, 316, z))} ${f(mix(196, 172, z))} ${f(mix(312, 340, z))} ${f(mix(232, 182, z))}`, C.ink, 19) + T.lijn(`M250 175C276 ${f(mix(178, 172, z))} ${f(mix(300, 316, z))} ${f(mix(196, 172, z))} ${f(mix(312, 340, z))} ${f(mix(232, 182, z))}`, '#f7b3a4', 15);
    // tong
    const xh = mix(282, 178, voor), yh = 203 + 74 * op + (1 - Math.abs(voor * 2 - 1)) * 6, wortel = Math.min(326, 264 + 58 * (1 - voor) * (0.55 + 0.45 * op) + 16 * op), punt = [124, 254 + j * 0.85];
    const m = xh > 230 ? [mix(punt[0], xh, 0.5), mix(punt[1], yh, 0.55)] : [mix(punt[0], xh, 0.4), mix(punt[1], yh, 0.72)], na = [mix(xh, wortel, 0.75), mix(yh, 330, 0.4)];
    s += T.vlak(T.glad([punt, m, [xh, yh], na, [wortel, 328 + 6 * op], [288, 386 + h * 0.5]]) + `L236 ${f(380 + h * 0.4)}L150 ${f(332 + j)}C124 ${f(312 + j)} 116 ${f(284 + j)} ${punt.map(f).join(' ')}Z`, C.tong, C.ink, 2.5);
    // lippen
    s += T.vlak(`M${f(84 + lip)} 221C${f(72 + lip)} 228 ${f(76 + lip)} 239 ${f(88 + lip)} 240L112 238C108 228 98 222 ${f(84 + lip)} 221Z`, '#dd6f76') + T.vlak(`M${f(90 + lip)} ${f(lipOnder - 2)}C${f(76 + lip)} ${f(lipOnder)} ${f(74 + lip)} ${f(lipOnder + 16)} ${f(90 + lip * 0.8)} ${f(lipOnder + 18)}C102 ${f(lipOnder + 18)} 110 ${f(lipOnder + 8)} 112 ${f(lipOnder)}Z`, '#dd6f76') + T.vlak('M84 188C90 182 98 182 100 190C96 194 88 194 84 188Z', '#e3b7a6');
    // onderkaak en tanden
    s += T.vlak(`M110 ${f(258 + j)}L126 ${f(262 + j)}L134 ${f(300 + j)}C136 ${f(322 + j)} 118 ${f(326 + j)} 112 ${f(312 + j)}Z`, C.bot, C.ink, 2) + T.vlak(`M111 ${f(240 + j)}L122 ${f(240 + j)}L126 ${f(262 + j)}L110 ${f(260 + j)}Z`, '#fff', C.ink, 2);
    // tongbeen, strotklepje
    s += T.balk(238, 378 + h, 26, 15, C.bot, 7, `stroke="${C.ink}" stroke-width="2"`);
    const k = o.klep || 0, kx = mix(306, 332, k), ky = mix(352, 440, k); s += T.lijn(`M262 ${f(426 + h)}Q${f(mix(284, 300, k))} ${f(mix(402, 402, k) + h)} ${f(kx)} ${f(ky + h)}`, C.ink, 14) + T.lijn(`M262 ${f(426 + h)}Q${f(mix(284, 300, k))} ${f(402 + h)} ${f(kx)} ${f(ky + h)}`, '#c9b2e6', 10);
    // strottenhoofd: kraakbeen, valse en echte stemplooien
    s += T.vlak(`M226 ${f(424 + h)}L244 ${f(420 + h)}L246 ${f(486 + h)}L236 ${f(490 + h)}C224 ${f(470 + h)} 220 ${f(446 + h)} 226 ${f(424 + h)}Z`, C.kraak, C.ink, 2) + T.balk(234, 496 + h, 14, 22, C.kraak, 6, `stroke="${C.ink}" stroke-width="2"`) + T.balk(298, 480 + h, 16, 42, C.kraak, 6, `stroke="${C.ink}" stroke-width="2"`) + T.vlak(`M300 ${f(478 + h)}L314 ${f(478 + h)}L306 ${f(448 + h)}Z`, C.kraak, C.ink, 2);
    for (let i = 0; i < 4; i++) s += T.balk(237, 528 + i * 25 + h, 11, 17, C.kraak, 5);
    s += T.balk(246, 450 + h, 52, 10, C.vals, 5) + T.balk(246, 469 + h, 55, 13, o.stil ? '#f0a598' : C.echt, 5, `stroke="${C.ink}" stroke-width="${o.stil ? 1 : 2}"`);
    if (o.hap != null && o.hap > 0) { const weg = [[140, 246], [220, 226], [310, 236], [336, 330], [334, 430], [326, 520], [326, 640]], q = o.hap * (weg.length - 1), i = Math.min(weg.length - 2, Math.floor(q)), u = q - i; s += T.stip(mix(weg[i][0], weg[i + 1][0], u), mix(weg[i][1], weg[i + 1][1], u), 15, '#7fbf5a', C.ink, 2.5); }
    return s;
  }
  // waar de labels van het hoofd naar wijzen
  const PLEK = { stem: [272, 475], vals: [272, 455], klep: [300, 372], pijp: [272, 570], slok: [326, 560], tong: [210, 300], gehemelte: [292, 176], kraak: [233, 452], keelholte: [336, 300], mond: [160, 226] };

  /* Doorsnede van voren, 420 bij 400. x: vier uitwijkingen [links onder, links boven, rechts onder, rechts boven] in px vanaf het midden, vals: 0 tot 1 dichterbij, dik: hoogte van het deel dat meedoet, zak: strottenhoofd omlaag */
  function vanvoren({ x = [30, 30, 30, 30], vals = 0, dik = 54, zak = 0, lucht = 0, rommel = 0, valsx = 0 }) {
    let s = '<rect width="420" height="400" fill="#fff"/>';
    const kant = (kl, x1, x2) => { const X = a => f(210 + kl * a), y = 206 + zak, w = Math.max(6, mix(46, 9, vals) + valsx * kl * 0 + valsx);
      const op = T.vlak(`M${X(150)} 0C${X(122)} 40 ${X(112)} 80 ${X(106)} ${f(130 + zak)}V${f(250 + zak)}C${X(102)} ${f(286 + zak)} ${X(68)} ${f(300 + zak)} ${X(66)} 340V400H${X(210)}V0Z`, C.vlees);
      return op + T.balk(kl > 0 ? 210 + 116 : 210 - 144, 96 + zak, 28, 104, C.kraak, 10) + T.balk(kl > 0 ? 210 + 104 : 210 - 134, 262 + zak, 30, 42, C.kraak, 10) +
        T.vlak(`M${X(108)} ${f(128 + zak)}C${X(76)} ${f(118 + zak)} ${X(w + 8)} ${f(134 + zak)} ${X(w)} ${f(156 + zak)}C${X(w + 4)} ${f(180 + zak)} ${X(76)} ${f(186 + zak)} ${X(108)} ${f(180 + zak)}Z`, C.vals) +
        T.vlak(`M${X(108)} ${f(y - 4)}C${X(76)} ${f(y - 8)} ${X(x2 + 22)} ${f(y - 8)} ${X(x2)} ${f(y)}L${X(x1)} ${f(y + dik)}C${X(x1 + 14)} ${f(y + dik + 22)} ${X(74)} ${f(286 + zak)} ${X(100)} ${f(290 + zak)}L${X(108)} ${f(262 + zak)}Z`, C.echt) +
        T.vlak(`M${X(100)} ${f(y + 10)}C${X(76)} ${f(y + 6)} ${X(56)} ${f(y + 12)} ${X(50)} ${f(y + 24)}C${X(56)} ${f(y + 46)} ${X(76)} ${f(y + 58)} ${X(100)} ${f(y + 56)}Z`, '#b32c1b'); };
    s += kant(-1, x[0], x[1]) + kant(1, x[2], x[3]);
    s += T.pijl(210, 396, 0, -46);
    if (lucht > 0.02) { const n = rommel > 0.3 ? 5 : 3; for (let i = 0; i < n; i++) s += T.lijn(`M${210 + (i - (n - 1) / 2) * 24} ${98 + zak}q-9 -15 0 -30t0 -30`, C.lucht, 2 + 5 * lucht, rommel > 0.3 ? 'stroke-dasharray="3 9"' : ''); }
    return s;
  }

  /* Van boven, 360 bij 360, met de adamsappel boven. open: 0 dicht tot 1 wijd, kiertje: alleen achterin open (fluisteren), knijp: valse stemplooien dichterbij, dicht: strotklepje erover, golf: rimpel op de rand, knobbel */
  function vanboven({ open = 0, kiertje = 0, knijp = 0, dicht = 0, golf = 0, knobbel = 0, wit = false }) {
    const id = 'spiegel' + (vanboven.n = (vanboven.n || 0) + 1), w = 6 + 74 * open + golf * 9, kl = wit ? '#fbeee6' : C.echt; let s = `<defs><clipPath id="${id}"><circle cx="180" cy="180" r="166"/></clipPath></defs><g clip-path="url(#${id})"><rect width="360" height="360" fill="#f7a79a"/>`;
    s += T.vlak('M70 300C40 180 90 60 180 60C270 60 320 180 290 300Z', '#e9897c') + T.vlak('M92 296C70 190 110 84 180 84C250 84 290 190 268 296Z', '#7a2532');
    for (let i = 0; i < 3; i++) s += T.lijn(`M150 ${236 - i * 22 + 34}Q180 ${222 - i * 22 + 34} 210 ${236 - i * 22 + 34}`, '#c98a92', 5);
    const kant = r => { const X = a => f(180 + r * a), m = golf * 7, k = knobbel ? `C${X(w * 0.3 - 1)} 150 ${X(-3 + open * 40)} 152 ${X(-4 + open * 40)} 162C${X(-3 + open * 42)} 174 ${X(w * 0.55)} 176 ${X(w * 0.6 + m)} 190` : `C${X(w * 0.25 + m)} 140 ${X(w * 0.55 + m * 1.6)} 180 ${X(w * 0.8 + m)} 210`;
      return T.vlak(`M${X(3)} 92${k}C${X(w * 0.9)} 236 ${X(w)} 250 ${X(w + kiertje * 26)} 272L${X(96)} 288C${X(110)} 190 ${X(80)} 100 ${X(3)} 92Z`, kl, wit ? '#d9a79b' : C.ink, 1.5) + (golf > 0.05 ? T.lijn(`M${X(12)} 112C${X(w * 0.5 + 16)} 150 ${X(w + 12)} 190 ${X(w + 14)} 236`, wit ? '#e8c9bb' : '#ff8a72', 5) : '') +
        T.vlak(`M${X(30)} 84C${X(mix(96, 44, knijp))} 130 ${X(mix(112, 52, knijp))} 210 ${X(mix(104, 62, knijp))} 292L${X(150)} 300C${X(160)} 180 ${X(120)} 90 ${X(30)} 84Z`, C.vals) + T.stip(180 + r * (w * 0.75 + 26 + kiertje * 14), 288, 25, '#f7a79a', '#cf6f63', 2); };
    s += kant(-1) + kant(1); const y = mix(74, 232, dicht); s += T.vlak(`M96 30C110 ${f(y + 26)} 250 ${f(y + 26)} 264 30L264 0H96Z`, '#c9b2e6', C.ink, 2) + '</g><circle cx="180" cy="180" r="166" fill="none" stroke="#8c97a8" stroke-width="13"/><circle cx="180" cy="180" r="166" fill="none" stroke="#dfe5ee" stroke-width="5"/>'; return s;
  }
  window.Keel = { hoofd, PLEK, vanvoren, vanboven };
})();
