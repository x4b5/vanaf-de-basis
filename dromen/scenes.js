/* De decorstukken. Elke scène is een lijst kartonnen stukken in een doos van 600 bij 380. */
(function () {
  'use strict';
  const T = window.Teken, { vlak, lijn, stip, balk, stuk, mens, zeg, INK, BLAUW, GEEL, ROOD, GROEN, ROZE } = T;
  const deur = (x, y, b, h, k) => balk(x, y, b, h, k, 3) + stip(x + b - 9, y + h / 2, 4, INK);
  const bed = { lucht: '#b9c8f5', vloer: '#8798d6', stukken: () =>
    stuk(balk(236, 84, 128, 92, '#5d74c9', 4) + vlak('M330 96A20 20 0 1 1 306 118A17 17 0 0 0 330 96Z', GEEL) + stip(262, 108, 3, '#fff') + stip(280, 146, 3, '#fff') + stip(346, 156, 3, '#fff') + lijn('M300 84V176M236 130H364', '#fff', 5) + balk(230, 78, 140, 8, '#fff') + balk(230, 172, 140, 10, '#fff'), 'boven', 0) +
    stuk(balk(136, 196, 18, 128, '#8a5a30', 4) + balk(446, 236, 18, 88, '#8a5a30', 4) + balk(146, 284, 308, 26, '#8a5a30', 3) + balk(154, 262, 292, 26, '#fff', 6) + balk(160, 238, 84, 30, '#fff', 13) + stip(212, 230, 24, '#f3c9a6') + lijn('M216 226q7 5 13 0', INK, 3) + vlak('M236 270Q250 212 310 224Q380 232 446 246V292H236Z', BLAUW), 'onder', 1) };
  const S = {
    keuken: { tekst: 'Je staat in de keuken van je oude school. Een keuken had die school nooit.', lucht: '#fff3c4', vloer: '#e6c98a', stukken: () =>
      stuk(balk(150, 84, 190, 104, '#2c7a5c', 4) + lijn('M150 84H340V188H150Z', '#a9713f', 7) + lijn('M172 116H262M172 138H300M172 160H232', '#fff', 4), 'boven', 0) +
      stuk(balk(366, 196, 104, 110, '#fff', 4) + balk(378, 226, 80, 58, '#7fc4e8', 3) + [384, 408, 432, 456].map(x => stip(x - 3, 210, 5, INK)).join('') + vlak('M380 164H456L450 196H386Z', ROOD) + lijn('M456 172H480', INK, 7) + lijn('M402 154q-10 -14 0 -26M424 154q-10 -14 0 -26', '#fff', 4), 'rechts', 1) + stuk(mens(236, 322, .82, BLAUW), 'onder', 2) },
    vos: { tekst: 'Een vos verkoopt treinkaartjes. Je vindt dat volkomen normaal.', lucht: '#cdeef7', vloer: '#b9a7cf', stukken: () =>
      stuk(balk(196, 92, 214, 214, '#8a5fc0', 5) + balk(218, 126, 170, 100, '#fff6d8', 3) + balk(218, 92, 170, 26, GEEL, 3) + zeg('KAARTJES', 303, 111, { anker: 'middle', maat: 17, vet: true }), 'boven', 0) +
      stuk(vlak('M264 226Q262 178 270 158L262 128L290 146H316L344 128L336 158Q344 178 342 226Z', '#ee7a2c') + vlak('M303 200L280 172Q292 168 303 178Q314 168 326 172Z', '#fff') + stip(290, 162, 4, INK) + stip(316, 162, 4, INK) + stip(303, 198, 5, INK), 'onder', 1) +
      stuk(balk(196, 226, 214, 16, '#5f3b94', 2) + vlak('M322 206L372 194L376 212L326 224Z', '#fff', INK, 2), 'rechts', 2) + stuk(mens(156, 332, .74, BLAUW), 'links', 3) },
    water: { tekst: 'De gang staat vol water, tot aan je knieën. Toch word je niet nat.', lucht: '#e3dcf5', vloer: '#8d7ab8', stukken: () =>
      stuk(deur(150, 116, 58, 150, '#f4a259') + deur(392, 116, 58, 150, '#f4a259') + deur(268, 142, 64, 124, '#5fb49c'), 'boven', 0) + stuk(mens(300, 338, .95, ROZE), 'onder', 1) +
      stuk(vlak('M34 346V288Q67 270 100 288T166 288T232 288T298 288T364 288T430 288T496 288T566 288V346Z', '#4aa8e0'), 'links', 2) + stuk(vlak('M34 346V314Q67 298 100 314T166 314T232 314T298 314T364 314T430 314T496 314T566 314V346Z', '#2f86c6'), 'rechts', 3) },
    buurman: { tekst: 'Je buurman staat voor je. Hij is ook je leraar van vroeger. Allebei tegelijk.', lucht: '#d9f3d0', vloer: '#8cc07a', stukken: () =>
      stuk([0, 1, 2, 3, 4].map(i => vlak(`M${134 + i * 32} 286V176L${147 + i * 32} 160L${160 + i * 32} 176V286Z`, '#fff')).join('') + balk(130, 204, 164, 12, '#fff'), 'links', 0) + stuk(balk(314, 112, 160, 98, '#2c7a5c', 4) + zeg('3 × 7 =', 394, 170, { anker: 'middle', maat: 30, vet: true, kleur: '#fff' }), 'rechts', 1) +
      stuk(`<g transform="translate(300 330)">${vlak('M0 0V-190H-32Q-36 -110 -28 0Z', '#e88b3a')}${vlak('M0 0V-190H32Q36 -110 28 0Z', '#35508c')}${stip(0, -212, 30, '#f3c9a6')}${vlak('M-34 -222Q-32 -250 0 -250V-222Z', '#5f9e3e')}${lijn('M4 -212a10 10 0 1 0 20 0a10 10 0 1 0 -20 0', INK, 3)}${lijn('M-32 -160L-70 -110', '#e88b3a', 16)}${vlak('M-92 -112H-56V-78H-92ZM-92 -100L-112 -116L-116 -108L-92 -86Z', GROEN)}${lijn('M32 -160L66 -200L84 -232', '#35508c', 14)}</g>`, 'onder', 2) },
    brood: { tekst: 'Je wilt bellen, maar je telefoon is van brood. De toetsen zijn kruimels.', lucht: '#ffe0d1', vloer: '#e3a98a', stukken: () =>
      stuk(vlak('M224 150Q196 128 212 100Q226 80 262 84H344Q382 80 392 104Q400 130 376 150V300H224Z', '#c57f3a') + vlak('M238 146Q212 126 226 108Q236 96 264 98H342Q370 96 378 110Q384 128 362 144V288H238Z', '#f6dcae'), 'boven', 0) +
      stuk([0, 1, 2, 3].map(r => [0, 1, 2].map(k => stip(266 + k * 35, 148 + r * 36, 11, '#b56a2a')).join('')).join('') + [[250, 120], [346, 126], [352, 262], [246, 244]].map(p => stip(p[0], p[1], 3, '#d9a765')).join(''), 'onder', 1) + stuk(vlak('M188 346Q178 286 214 262L236 250V282L222 300V346ZM412 346Q424 276 384 238L364 226V262L380 292V346Z', '#f3c9a6'), 'onder', 2) },
    piano: { tekst: 'Aan het plafond hangt een piano. Iemand speelt, je ziet niet wie.', lucht: '#cfe0fb', vloer: '#7f97cf', stukken: () =>
      stuk(lijn('M200 40V84M400 40V84', INK, 4) + balk(176, 84, 248, 66, '#5b2b6b', 4) + balk(164, 150, 272, 30, '#fff', 2) + lijn(Array.from({ length: 13 }, (_, i) => `M${184 + i * 19.4} 150V180`).join(''), INK, 1.5) + [0, 1, 3, 4, 5, 7, 8, 10, 11, 12].map(i => balk(178 + i * 19.4, 150, 11, 18, INK)).join('') + balk(176, 180, 14, 34, '#5b2b6b') + balk(410, 180, 14, 34, '#5b2b6b'), 'boven', 0) +
      stuk([[232, 226], [306, 246], [370, 218]].map(([x, y]) => stip(x, y, 11, ROZE) + lijn(`M${x + 9} ${y}V${y - 38}l16 8`, ROZE, 5)).join(''), 'boven', 1) + stuk(mens(300, 340, .55, GROEN), 'onder', 2) },
    lift: { tekst: 'Je stapt in de lift. Die gaat alleen opzij.', lucht: '#f7d9f0', vloer: '#c48ab8', stukken: () =>
      stuk(balk(206, 88, 188, 220, '#8f9bb5', 4) + balk(220, 122, 160, 186, '#dfe6f2') + balk(262, 94, 76, 24, INK, 3) + vlak('M276 106L288 98V114ZM324 106L312 98V114Z', GEEL), 'rechts', 0) + stuk(mens(300, 306, .86, BLAUW), 'onder', 1) + stuk(balk(220, 122, 40, 186, '#b7c3da') + balk(340, 122, 40, 186, '#b7c3da'), 'links', 2) +
      stuk(vlak('M190 214H150V198L122 224L150 250V234H190ZM410 214H450V198L478 224L450 250V234H410Z', ROOD), 'boven', 3) },
    examen: { tekst: 'Je bent te laat voor een examen. Het is in het Fins, en het begon gisteren.', lucht: '#fbe3b0', vloer: '#c9905a', stukken: () =>
      stuk(stip(424, 118, 42, '#fff', INK, 6) + lijn('M424 118V90M424 118L444 130', ROOD, 6), 'boven', 0) + stuk(vlak('M190 96L352 84L362 252L200 264Z', '#fff', INK, 2) + zeg('KOE', 276, 134, { anker: 'middle', maat: 36, vet: true }) + lijn('M218 160L338 151M219 180L339 171M221 200L312 193M222 220L340 211', '#9f93a6', 4), 'boven', 1) + stuk(balk(140, 268, 320, 18, '#8a5a30', 3) + balk(160, 286, 16, 54, '#8a5a30') + balk(424, 286, 16, 54, '#8a5a30') + vlak('M370 262L430 244L434 252L374 270Z', GEEL, INK, 2), 'onder', 2) }
  };
  // de garage van de nachtmerrie, met vier afloopjes
  const garage = kies => ({ lucht: kies ? '#e4ecf7' : '#a9a3b8', vloer: kies ? '#a8b7cf' : '#6d6680', gordijn: kies ? ROZE : '#b8506f', stukken:
    stuk(balk(140, 70, 30, 220, '#8a849b') + balk(430, 70, 30, 220, '#8a849b') + balk(140, 70, 320, 18, '#8a849b') + (kies === 1 ? balk(262, 130, 76, 150, '#ffe58a', 3) + lijn('M262 130H338V280', INK, 4) + zeg('UIT', 300, 120, { anker: 'middle', maat: 18, vet: true }) : ''), 'boven', 0) +
    (kies === 2 ? stuk(mens(404, 306, .72, GROEN, vlak('M-22 -160Q0 -190 22 -160Z', '#1d6b4a')) + vlak('M352 254h34v26h-34z', GEEL, INK, 2), 'rechts', 1) : kies === 3 ? stuk(mens(420, 292, .3, '#4b3f63'), 'rechts', 1) : stuk(mens(404, 312, kies === 1 ? .7 : 1.25, '#4b3f63'), 'rechts', 1)) + stuk(mens(kies === 1 ? 290 : 214, 326, .74, BLAUW), 'links', 2) });
  window.Scenes = { S, garage, bed };
})();
