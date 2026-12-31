/* De schaal met antibiotica. Elke cel van het raster is een plekje bacteriën, de kleur is hun weerstand. */
(function () {
  'use strict';
  const { $, nl, bij, keuzes, nerf, nerfMaat } = window.Teken, M = window.Model, KL = ['#ffe9a8', '#ffc24d', '#f0803c', '#cf3f6b', '#6f2a8c'], NAAM = ['0', '3×', '30×', '300×', '3.000×'];
  const PROEF = { trap: [0, 1, 2, 3, 4], half: [0, 2, 4], sprong: [0, 4] }; let soort = 'trap', s, loop = 0, stil = 0;
  const begin = () => { s = M.schaal(PROEF[soort]); stil = 0; };
  function teken() {
    const c = $('schaal'), b = c.clientWidth; if (!b) return; const p = devicePixelRatio || 1, h = Math.round(b * (b < 600 ? .62 : .4)), g = c.getContext('2d'); c.style.height = h + 'px'; if (c.width !== Math.round(b * p)) c.width = Math.round(b * p); if (c.height !== Math.round(h * p)) c.height = Math.round(h * p); g.setTransform(p, 0, 0, p, 0, 0);
    const top = 34, banen = PROEF[soort], w = b / banen.length, cb = b / s.B, ch = (h - top) / s.H; g.fillStyle = '#f9ecd2'; g.fillRect(0, 0, b, h);
    banen.forEach((e, i) => { g.fillStyle = ['#f3f5f2', '#dbe7e4', '#bcd3d0', '#96b9b8', '#6f9c9f'][e]; g.fillRect(i * w, top, w + 1, h - top); g.fillStyle = '#2b1a12'; g.font = '600 15px Inter, sans-serif'; g.textAlign = 'center'; g.fillText(e ? NAAM[e] : 'geen', i * w + w / 2, 22); });
    const hout = g.createPattern(nerf, 'repeat'); hout.setTransform(new DOMMatrix().scale(1 / nerfMaat)); g.fillStyle = hout; g.fillRect(0, top, b, h - top); g.fillStyle = '#3a1f10'; banen.forEach((e, i) => { if (i) g.fillRect(i * w - .5, top, 1, h - top); });
    for (let i = 0; i < s.cel.length; i++) if (s.cel[i] >= 0) { g.fillStyle = KL[s.cel[i]]; g.fillRect(i % s.B * cb, top + Math.floor(i / s.B) * ch, cb + .6, ch + .6); }
    g.strokeStyle = '#2b1a12'; g.lineWidth = 2; for (let i = 1; i < banen.length; i++) { g.beginPath(); g.moveTo(i * w, top); g.lineTo(i * w, h); g.stroke(); }
    const v = s.ver(); $('schaal-tekst').innerHTML = !s.tik ? 'De bacteriën beginnen links, waar geen antibioticum zit. Elke baan daarna is sterker.' : v >= 1 ? '<b>Ze hebben de overkant bereikt.</b> Elke baan hield bijna iedereen tegen, op een enkele mutant na. Die had daarna alle ruimte.' : stil > 60 ? '<b>Ze komen er niet door.</b> Voor deze sprong moet één bacterie meerdere mutaties hebben. Wie alleen de eerste heeft, komt nog niet verder en heeft er dus geen voordeel van.' : 'Zie je de bacteriën wachten bij een grens? Ze komen pas verder als er door een toevallige mutatie een bacterie ontstaat die de volgende baan overleeft.';
  }
  const stop = () => { clearInterval(loop); loop = 0; $('schaal-loop').textContent = 'Laat ze los'; };
  $('schaal-loop').addEventListener('click', () => { if (loop) { stop(); return; } begin(); $('schaal-loop').textContent = 'Stop'; loop = setInterval(() => { const v = s.ver(); s.stap(); s.stap(); stil = s.ver() > v ? 0 : stil + 1; if (s.ver() >= 1 || stil > 160) stop(); teken(); }, 40); });
  keuzes($('schaal-soort'), [{ id: 'trap', naam: 'In kleine stappen' }, { id: 'half', naam: 'In twee stappen' }, { id: 'sprong', naam: 'In één sprong' }], 'trap', id => { soort = id; stop(); begin(); teken(); });
  $('schaal-uitleg').innerHTML = KL.map((k, i) => `<span><i style="background:${k}"></i>${i ? NAAM[i] : 'geen weerstand'}</span>`).join('');
  begin(); bij(teken);
})();
