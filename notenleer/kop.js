/* De kop: Vader Jacob als blokken op toonhoogte, die met een schuif langzaam noten op een balk worden. */
(function () {
  'use strict';
  const N = window.Noten, S = window.Schrift, { $, f } = S, lied = N.zet(N.JACOB, { s: 28 }), el = $('p-kop'), G = window.TEKENS;
  const mix = (a, b, t) => a + (b - a) * t, zacht = t => t * t * (3 - 2 * t);
  function teken() {
    const b = S.svg(el, 10), per = b > 540 ? 4 : 2, sp = b < 560 ? 10.5 : 12, rijen = 8 / per, rijH = b < 560 ? 136 : 164, t = zacht($('morf').value / 100); S.svg(el, rijen * rijH);
    const x0 = 3.7 * sp + (b < 560 ? 8 : 26), pt = (b - x0 - 6) / (per * 4); let s = '', tel = 0;
    for (let r = 0; r < rijen; r++) { const y = r * rijH + 46; s += `<g opacity="${f(t)}">` + S.lijnen(0, b - 2, y, sp) + S.begin(0, y, sp, {})[0]; for (let m = 1; m <= per; m++) s += S.streep(x0 + m * per * 0 + m * 4 * pt - 2, y, x0 + m * 4 * pt - 2, y + 4 * sp, 1.6); s += '</g>'; }
    // op klank: elke halve toon even hoog
    const klankY = m => 46 + 4 * sp + 2 * sp - (m - 55) * (sp * 0.62);
    lied.forEach((n, i) => {
      const r = Math.floor(tel / (per * 4)), x = x0 + (tel - r * per * 4) * pt, y0 = r * rijH, yk = y0 + klankY(n.m), yn = S.hoog(n.s, 'g', y0 + 46, sp), y = mix(yk, yn, t), kl = N.KLEUR[N.letter(n.s)], bw = mix(n.d * pt - 3, 1.18 * sp, t), bh = mix(sp * 1.15, sp * 0.95, t), hx = x + mix(0, 0.25 * pt * Math.min(n.d, 1), t);
      let g = ''; const halve = n.d === 2;
      if (t < 0.98) g += `<rect x="${f(hx)}" y="${f(y - bh / 2)}" width="${f(bw)}" height="${f(bh)}" rx="${f(mix(4, bh / 2, t))}" fill="${kl}" opacity="${halve ? f(1 - t) : 1}"/>`;
      if (t > 0.02) { const op = n.s < 34, sx = hx + (op ? 1.12 : 0.06) * sp, paar = n.d === 0.5, ey = paar ? Math.min(yn, S.hoog(lied[tel % 1 ? i - 1 : i + 1].s, 'g', y0 + 46, sp)) - 3.5 * sp : y + (op ? -3.5 : 3.5) * sp;
        g += `<g opacity="${f(t)}">` + S.hulp(hx + 0.59 * sp, n.s, 'g', y0 + 46, sp) + S.teken(halve ? 'half' : 'vol', hx, y, sp, kl) + S.streep(sx, y, sx, ey, 1.7, kl) + (paar && !(tel % 1) ? S.streep(sx - 0.8, ey + sp * 0.25, sx + pt / 2 + 0.8, ey + sp * 0.25, sp * 0.5) : '') + '</g>'; }
      if (n.w) g += S.zeg(n.w, x + (n.d >= 1 ? pt / 2 : pt * (n.w === 'Alle' ? 0.27 : 0.45)), y0 + rijH - 9, b < 560 ? 14 : pt < 32 ? 14 : 15);
      s += `<g class="noot" data-i="${i}">${g}</g>`; tel += n.d;
    });
    el.innerHTML = s; const v = +$('morf').value;
    $('kop-tekst').textContent = v < 15 ? 'Zo zou je het liedje misschien zelf tekenen als je geen noten kende. Schuif naar rechts om te zien wat het notenschrift ervan maakt.' : v < 85 ? 'De blokken schuiven naar de lijnen en ruimtes. Hoe lang een toon duurt, zie je straks niet meer aan de breedte maar aan de vorm: open of dicht, los of met een dikke streep aan de volgende vast.' : 'Dit zijn dezelfde tonen in dezelfde volgorde. Zo ziet Vader Jacob eruit in een zangbundel. Hieronder lees je hoe dit schrift werkt.';
  }
  $('morf').addEventListener('input', teken); S.opnieuw(teken);
  window.Klank.knop($('hoor-kop'), () => ({ noten: window.Klank.rij(lied), bpm: 116, bij: i => S.licht(el, i) }));
})();
