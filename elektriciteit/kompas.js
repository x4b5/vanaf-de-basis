/* Een draad recht door een tafel, van boven gezien, met kompassen eromheen. Veld van de draad plus het aardveld (horizontaal ongeveer 19 µT in Nederland). */
(function () {
  'use strict';
  const { K, nl, lijn, vak, rond, tekst, pad, zet, schuif, rij, zeg } = Teken;
  const AARDE = 19; let lijnen = false;
  const s = schuif('kompas-i', v => nl(v) + ' A', () => { teken(); toon(); });
  const veld = (dx, dy) => { const r2 = dx * dx + dy * dy, B = .2 * s.v / Math.sqrt(r2), r = Math.sqrt(r2); return [B * dy / r, B * -dx / r * 1 - AARDE]; }; // µT; dx, dy in meter, scherm-y omlaag; stroom naar de lezer toe draait tegen de klok in
  const teken = zet('p-kompas', b => {
    const n = b < 480 ? 5 : 7, m = b < 480 ? 5 : 5, st = Math.min(84, (b - 40) / n), h = m * st + 30, cx = b / 2, cy = h / 2, R = st * .4; let t = vak(0, 0, b, h, '#f7ead9');
    if (lijnen && s.v) for (let k = 1; k <= 3; k++) t += rond(cx, cy, st * k, 'none', K.paars, 2.5, 'stroke-dasharray="6 7" opacity=".8"');
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const dx = i - (n - 1) / 2, dy = j - (m - 1) / 2; if (!dx && !dy) continue;
      const [bx, by] = veld(dx * .02, dy * .02), a = Math.atan2(by, bx), x = cx + dx * st, y = cy + dy * st, p = (d, z) => `${(x + Math.cos(a) * d - Math.sin(a) * z).toFixed(1)} ${(y + Math.sin(a) * d + Math.cos(a) * z).toFixed(1)}`, l = R * .8;
      t += rond(x, y, R, '#fff', '#8a7a68', 2) + `<path d="M${p(l, 0)}L${p(0, R * .24)}L${p(0, -R * .24)}Z" fill="${K.paars}"/><path d="M${p(-l, 0)}L${p(0, R * .24)}L${p(0, -R * .24)}Z" fill="#c9cfda"/>` + rond(x, y, 2.6, K.inkt, 'none', 0);
    }
    t += rond(cx, cy, 17, K.koper, K.inkt, 2.5); if (s.v > 0) t += rond(cx, cy, 5, K.inkt, 'none', 0); if (s.v < 0) t += lijn(cx - 8, cy - 8, cx + 8, cy + 8, K.inkt, 3.5) + lijn(cx - 8, cy + 8, cx + 8, cy - 8, K.inkt, 3.5);
    return { h, s: t };
  });
  function toon() { const B = .2 * Math.abs(s.v) / .02; zeg('kompas-tekst', !s.v ? 'Geen stroom. Alle naalden wijzen naar het noorden, boven in beeld.' : `Op 2 centimeter afstand is het veld van de draad ${nl(B)} microtesla, ${B < 25 ? 'nog maar nauwelijks tegen het aardveld opgewassen' : nl(B / AARDE, 0) + ' keer zo sterk als het aardveld'}. ${B < 25 ? 'De naalden vlak bij de draad draaien al wel iets weg van het noorden' : 'De naalden vlak bij de draad wijzen er niet naartoe, maar eromheen' + (s.v < 0 ? ', nu met de klok mee' : ', tegen de klok in')}.`); }
  rij('kompas-lijn', [['uit', 'Alleen kompassen'], ['aan', 'Teken de veldlijnen']], 'uit', v => { lijnen = v === 'aan'; teken(); });
  toon();
})();
