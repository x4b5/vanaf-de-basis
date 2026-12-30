/* Een patroon van sterrenstelsels en hetzelfde patroon, uitgerekt. Leg ze op elkaar bij het stelsel waar je staat: dat lijkt dan altijd het midden. */
(function () {
  'use strict';
  const K = window.Korrel, { $ } = K, r = K.dobbel(31), P = []; for (let j = 0; j < 9; j++) for (let i = 0; i < 15; i++) P.push([(i + 0.5 + (r() - 0.5) * 0.85) / 15, (j + 0.5 + (r() - 0.5) * 0.85) / 9]);
  let hier = P.findIndex(([x, y]) => Math.hypot(x - 0.3, y - 0.35) < 0.06); if (hier < 0) hier = 50; let sinds = 0, getoond = 0.2, bekeken = 1;
  function teken() {
    const { c, b, h } = K.canvas($('p-mid')), g = getoond, [hx, hy] = P[hier]; c.fillStyle = K.BLEEK; c.fillRect(0, 0, b, h); const m = b < 520 ? 0.72 : 1;
    P.forEach(([x, y], i) => { const x0 = x * b, y0 = y * h, x1 = (hx + (x - hx) * (1 + g)) * b, y1 = (hy + (y - hy) * (1 + g)) * h; c.strokeStyle = '#f3a9bd'; c.lineWidth = 3 * m; if (i !== hier) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); K.bol(c, x0, y0, 5 * m, '#fff', '#b98aa0'); K.bol(c, x1, y1, 6.5 * m, K.PROTON); } });
    const x = hx * b, y = hy * h; c.lineWidth = 4; K.bol(c, x, y, 13 * m, '#ffd23f', K.INKT); c.font = `600 ${b < 520 ? 15 : 17}px Inter, sans-serif`; const t = 'jij bent hier', w = c.measureText(t).width + 18, tx = Math.min(b - w - 4, Math.max(4, x - w / 2)), ty = y > 60 ? y - 48 : y + 20; c.fillStyle = K.INKT; c.beginPath(); c.roundRect(tx, ty, w, 28, 14); c.fill(); c.fillStyle = '#fff'; c.fillText(t, tx + 9, ty + 20);
  }
  function zet() { getoond = +$('mid').value / 100; $('o-mid').textContent = `${$('mid').value} procent`; teken(); }
  $('p-mid').addEventListener('click', e => { const k = $('p-mid').getBoundingClientRect(), x = (e.clientX - k.left) / k.width, y = (e.clientY - k.top) / k.height; hier = P.reduce((b, p, i) => Math.hypot(p[0] - x, (p[1] - y) * 0.6) < Math.hypot(P[b][0] - x, (P[b][1] - y) * 0.6) ? i : b, 0); klaar(); });
  $('mid-ander').addEventListener('click', () => { hier = [20, 97, 112, 38, 67, 8, 125][sinds++ % 7]; klaar(); });
  function klaar() { bekeken++; $('mid-tekst').textContent = bekeken < 4 ? 'Ook hier lijkt het alsof jij stilstaat en alles van jou wegvlucht. Wie verder staat, gaat sneller.' : 'Vanaf elk stelsel ziet het er hetzelfde uit. Er is dus geen midden, of het midden is overal.'; teken(); }
  K.schuif('mid', zet);
})();
