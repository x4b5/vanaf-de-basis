/* Hoe vaak komt een thema voor? De lezer schat eerst. Cijfers: Nielsen e.a. (2003), 1181 eerstejaars in Canada, ooit in hun leven. */
(function () {
  'use strict';
  const T = window.Teken, { $, INK, ROZE, GEEL, svg, zeg, balk, lijn, stip, getal } = T, B = window.Bewaar;
  const D = [['Achtervolgd worden', 81.5], ['Vallen', 73.8], ['Te laat komen', 59.5], ['Vliegen of zweven', 48.3], ['Zakken voor een examen', 45], ['Naakt zijn', 32.6], ['Geld vinden', 25.7], ['Uitvallende tanden', 18.8]];
  const vak = $('thema-vak'), gok = D.map(() => 50), volg = T.schud(D.map((_, i) => i)); let open = false;
  vak.innerHTML = volg.map(i => `<div class="gok"><label for="gok-${i}">${D[i][0]} <output id="og-${i}">50%</output></label><input type="range" id="gok-${i}" min="0" max="100" step="5" value="50"></div>`).join('');
  D.forEach((_, i) => $('gok-' + i).addEventListener('input', e => { gok[i] = +e.target.value; $('og-' + i).textContent = gok[i] + '%'; if (open) teken(); }));
  function teken() {
    const el = $('p-thema'), h = D.length * 46 + 8, W = svg(el, h); el.innerHTML = D.map(([n, p], i) => { const y = i * 46; return zeg(n, 0, y + 16, { maat: 15, vet: true }) + zeg(getal(p, 1) + '%', W, y + 16, { maat: 15, anker: 'end' }) + balk(0, y + 23, W, 14, '#efe6ee', 3) + balk(0, y + 23, W * p / 100, 14, ROZE, 3) + stip(Math.min(W - 9, Math.max(9, W * gok[i] / 100)), y + 30, 8, GEEL, INK, 2.5); }).join('');
    const mis = D.reduce((s, d, i) => s + Math.abs(d[1] - gok[i]), 0) / D.length, erg = D.map((d, i) => [Math.abs(d[1] - gok[i]), i]).sort((a, b) => b[0] - a[0])[0][1];
    $('thema-tekst').textContent = `Je zat er gemiddeld ${Math.round(mis)} procentpunt naast, het verst bij ‘${D[erg][0].toLowerCase()}’. De roze balk is het onderzoek, de gele stip jouw schatting.`; B.zet('thema', Math.round(mis));
  }
  $('thema-knop').addEventListener('click', () => { open = true; $('p-thema').removeAttribute('hidden'); teken(); }); addEventListener('resize', () => { if (open) teken(); });
})();
