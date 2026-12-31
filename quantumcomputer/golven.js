/* De golfbak: twee bronnen en een meetpunt. Per punt bewaren we de som als sinus- en cosinusdeel. */
(function () {
  'use strict';
  const T = window.Teken, { f1 } = window.Helder, $ = id => document.getElementById(id);
  const doek = $('water'), pen = doek.getContext('2d'), BW = 320, BH = 180, L = 34, BRON = [[96, 34], [224, 34]];
  doek.width = BW; doek.height = BH;
  const S = new Float32Array(BW * BH), C = new Float32Array(BW * BH), beeld = pen.createImageData(BW, BH), m = { x: 160, y: 122 }; let fase = 0, inZicht = false;
  const golf = (x, y) => { const a = Math.hypot(x - BRON[0][0], y - BRON[0][1]) / L * 6.2832, b = Math.hypot(x - BRON[1][0], y - BRON[1][1]) / L * 6.2832 - fase; return [(Math.sin(a) + Math.sin(b)) / 2, (Math.cos(a) + Math.cos(b)) / 2]; };
  function meng() { for (let y = 0, i = 0; y < BH; y++) for (let x = 0; x < BW; x++, i++) [S[i], C[i]] = golf(x, y); }
  function water(t) {
    const c = Math.cos(t), s = Math.sin(t), d = beeld.data;
    for (let i = 0, j = 0; i < S.length; i++, j += 4) { const v = S[i] * c - C[i] * s, a = Math.abs(v), k = v > 0 ? [242, 106, 10] : [106, 43, 232]; d[j] = 255 + (k[0] - 255) * a; d[j + 1] = 247 + (k[1] - 247) * a; d[j + 2] = 240 + (k[2] - 240) * a; d[j + 3] = 255; }
    pen.putImageData(beeld, 0, 0);
  }
  function meet() {
    const d1 = Math.hypot(m.x - BRON[0][0], m.y - BRON[0][1]) / L, d2 = Math.hypot(m.x - BRON[1][0], m.y - BRON[1][1]) / L, v = d1 - d2 + fase / 6.2832, A = Math.abs(Math.cos(Math.PI * v));
    $('meetpunt').style.left = m.x / BW * 100 + '%'; $('meetpunt').style.top = m.y / BH * 100 + '%';
    $('meetpunt').setAttribute('aria-label', `Meetpunt, uitwijking ${Math.round(A * 100)}% van het maximum. Verplaats met de pijltjestoetsen.`);
    $('o-golf').textContent = Math.round(A * 100) + '%';
    $('golf-tekst').textContent = (Math.abs(v) < .005 ? 'De twee golven lopen hier precies gelijk. ' : `De ene golf loopt hier ${T.vast(Math.abs(v))} golflengte voor op de andere. `) + (A < .08 ? 'Daardoor valt de top van de ene golf op het dal van de andere en blijft het water bijna stil.' : A > .95 ? 'De toppen vallen hier dus samen of bijna samen, en de golven versterken elkaar.' : 'De golven heffen elkaar deels op.');
    if (T.rustig()) water(1);
  }
  function klok(nu) { if (!inZicht) return; water(nu / 420); requestAnimationFrame(klok); }
  new IntersectionObserver(([e]) => { const was = inZicht; inZicht = e.isIntersecting && !T.rustig(); if (inZicht && !was) requestAnimationFrame(klok); }).observe(doek);
  const zet = (x, y) => { m.x = Math.max(6, Math.min(BW - 6, x)); m.y = Math.max(6, Math.min(BH - 6, y)); meet(); }, prik = e => { const r = doek.getBoundingClientRect(); zet((e.clientX - r.left) / r.width * BW, (e.clientY - r.top) / r.height * BH); };
  let sleep = false; const k = $('meetpunt');
  k.addEventListener('pointerdown', e => { sleep = true; k.setPointerCapture(e.pointerId); }); k.addEventListener('pointermove', e => { if (sleep) prik(e); }); ['pointerup', 'pointercancel'].forEach(s => k.addEventListener(s, () => { sleep = false; }));
  $('watervak').addEventListener('click', e => { if (!e.target.closest('#meetpunt')) prik(e); });
  k.addEventListener('keydown', e => { const d = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key]; if (d) { e.preventDefault(); zet(m.x + d[0], m.y + d[1]); } });
  window.addEventListener('golffase', e => { fase = e.detail; meng(); meet(); });
  meng(); water(1); meet();
})();
