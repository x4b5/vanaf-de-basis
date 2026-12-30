/* Tel één: eerst zoek je hem op gehoor, daarna leg je er zelf gewicht op. */
(function () {
  'use strict';
  const S = window.Speler, K = window.Klank, { $, KLEUR, INKT, doek, weefsel, vlak, tekst, lijn, loop, stil } = window.Teken, SN = '....x.......x...', H8 = 'x.x.x.x.x.x.x.x.';
  const G = {
    soul: { t: 108, d: { k: 'x.......x.......', s: SN, h: H8, t: SN }, bas: ['bas', 33, '0___0___5___5___|X___X___V___V___'], gitaar: ['tjik', 'A D F#m E', SN], toets: ['orgel', 'A D F#m E', 'x_______x_______', { g: .9 }] },
    funk: { t: 108, d: { k: 'X..x......x.....', s: '....x..o.o..x...', h: H8 }, bas: ['bas', 33, '0__0.......5.7a_', { g: 1.2 }], gitaar: ['tjik', 'A9', '..x..x.x..x.xx..'], blaas: ['koper', 'A9', 'X_..............', { g: 1.4 }] }
  };
  let nu = 'soul', gezien = false, n = 0, goed = 0, tik = -1; const cv = $('p-zoek'), uitslag = $('zoek-tekst');
  const teken = () => { const { c, b, h } = doek(cv); if (!b) return; if (gezien) { weefsel(c, 0, 0, b, h - 26, K.lees(G[nu]), { fase: aan() && !stil ? S.fase() : -1 }); for (let i = 0; i < 8; i++) tekst(c, String(i % 4 + 1), (i + .16) * b / 8, h - 6, INKT, 'center', i % 4 === 0, 16); if (tik >= 0) lijn(c, [[tik * b, 0], [tik * b, h - 26]], INKT, 4); } else { vlak(c, 0, 0, b, h, '#fff', 4); tekst(c, 'Nog even dicht. Eerst luisteren.', b / 2, h / 2 + 5, '#65557a', 'center'); } };
  const speel = () => S.lus(K.lus(G[nu]), { vanaf: Math.floor(Math.random() * 7 + 1) / 8 + .03 }), aan = S.hoor('zoek-hoor', 'Waar is de één?', () => { gezien = false; tik = -1; speel(); $('zoek-nu').disabled = false; uitslag.textContent = 'De muziek begint op een willekeurige plek. Tik zodra je zeker weet waar tel één valt.'; rol(); }, () => { $('zoek-nu').disabled = true; }), rol = loop(teken, () => aan());
  $('zoek-nu').addEventListener('click', () => { if (!aan()) return; const vertraging = (S.ctx.outputLatency || S.ctx.baseLatency || 0) + .02, f = S.fase(S.ctx.currentTime - vertraging), tel = f * 8 % 4, d = tel > 2 ? tel - 4 : tel; tik = f; gezien = true; n++; const raak = Math.abs(d) < .45; if (raak) goed++; const tn = Math.round(tel) % 4 + 1; uitslag.textContent = (raak ? 'Raak, dat was tel één. ' : `Dat was tel ${['één', 'twee', 'drie', 'vier'][tn - 1]}. `) + (raak ? nu === 'funk' ? 'Bas, bastrom en blazers vallen daar samen. Je kunt er bijna niet omheen.' : 'De akkoorden wisselen daar, dat is de aanwijzing.' : nu === 'soul' ? 'Logisch: de hardste klap valt op twee en vier. Let op het moment waarop het akkoord verandert.' : 'Wacht op de blazers. Zij spelen maar één noot.') + ` Tot nu toe ${goed} van de ${n} raak.`; teken(); });
  $('zoek-soort').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; [...$('zoek-soort').children].forEach(x => x.setAttribute('aria-pressed', x === b)); nu = b.dataset.g; gezien = false; tik = -1; if (aan()) speel(); teken(); });
  addEventListener('resize', teken); teken();
})();
