/* Lichtstralen langs het gat. Van links, evenwijdig, op een mikafstand b van het midden. Zelfde vergelijking als in het venster bovenaan. */
(function () {
  'use strict';
  const { $, nu, bij, INKT, LICHT, GEEL, RASTER, ROZE, rondaf, getal, lengte, doek, pad, rond, tekst, punten, opnieuw, LIJN, stippen, korrel, gat } = window.Gat, el = $('p-licht'), KRITIEK = 1.5 * Math.sqrt(3);
  function straal(b, ver = 400, fijn = 0.5) {
    // begint ver weg op de rechte lijn; daar is de afbuiging nog verwaarloosbaar
    let x = -ver, y = b, vx = 1, vy = 0, hoek = 0; const h2 = b * b, p = [[x, y]]; let vast = false;
    for (let i = 0; i < 200000; i++) {
      const r = Math.hypot(x, y), dt = Math.min(1, 0.02 * r) * (r < 4 ? fijn : Math.min(1, fijn * 5)), a = -1.5 * h2 / r ** 5, hx = vx + a * x * dt / 2, hy = vy + a * y * dt / 2, nx = x + hx * dt, ny = y + hy * dt, q = Math.hypot(nx, ny), a2 = -1.5 * h2 / q ** 5; const wx = hx + a2 * nx * dt / 2, wy = hy + a2 * ny * dt / 2;
      hoek += Math.atan2(vx * wy - vy * wx, vx * wx + vy * wy); x = nx; y = ny; vx = wx; vy = wy; p.push([x, y]); if (q < 1) { vast = true; break; } if (q > ver * 1.01 && x * vx + y * vy > 0) break;
    }
    return { p, vast, hoek: Math.abs(hoek) };
  }
  let alle = false;
  function teken() {
    const h = Math.min(460, Math.max(330, el.clientWidth * 0.5)), b = doek(el, h), s = h / 17, mx = b * 0.55, my = h / 2, P = p => punten(p.filter(([x, y]) => Math.abs(x) * s < b * 1.2 && Math.abs(y) * s < h * 1.2).map(([x, y]) => [mx + x * s, my - y * s]));
    const raster = Array.from({ length: 60 }, (_, i) => `M${(mx % (2 * s)) + i * 2 * s} 0V${h}M0 ${(my % (2 * s)) + i * 2 * s}H${b}`).join(''), m = +$('licht-b').value, S = straal(m, 60), S2 = straal(m);
    let t = pad(raster, 'none', 1, LIJN) + stippen(mx, my, s, h * 0.56, '#8fa5fb'); if (alle) for (let i = -14; i <= 14; i++) { const q = straal(Math.abs(i * 0.55) + 1e-6, 60); t += pad(P(q.p.map(([x, y]) => [x, i < 0 ? -y : y])), 'none', 2.5, q.vast ? '#f2b37a' : '#ffb54d'); }
    t += rond(mx, my, 1.5 * s, 'none', 2.5, INKT, 'stroke-dasharray="4 7"') + pad(P(S.p), 'none', 11, '#ffc53d', 'transform="translate(2 4)"') + pad(P(S.p), 'none', 6, LICHT) + rond(mx, my, s, INKT) + korrel(b, h);
    el.innerHTML = t; const g = nu(), graden = S2.hoek * 180 / Math.PI; $('o-licht-b').textContent = `${rondaf(m, 3)} horizonstralen`;
    $('licht-tekst').textContent = S.vast ? `Raak. Het licht komt niet meer terug, hoewel het ${m > 1 ? 'naast het gat was gericht' : 'er recht op af ging'}.` : graden > 360 ? `Het licht draait ${rondaf(graden / 360, 2)} keer rond en ontsnapt dan toch.` : graden > 180 ? `Het licht maakt een bocht van ${rondaf(graden, 2)} graden, meer dan een halve draai, en ontsnapt dan.` : `Het licht buigt ${rondaf(graden, 2)} graden af en gaat verder.`;
    $('licht-zwart').textContent = `Licht dat op minder dan ${rondaf(KRITIEK, 3)} horizonstralen naast het midden mikt, verdwijnt in het gat. Daardoor lijkt het gat van ver ruim twee en een half keer zo groot als de horizon. Bij ${g.naam} is die donkere schijf ${lengte(2 * KRITIEK * g.rs)} breed.`;
  }
  $('licht-b').addEventListener('input', teken); $('licht-alle').addEventListener('click', e => { alle = !alle; e.currentTarget.setAttribute('aria-pressed', alle); teken(); }); bij(teken); opnieuw(teken);

  /* verdieping: afbuiging tegen mikafstand, exact en met de benadering van Einstein */
  function boog() {
    const e = 10 ** +$('boog-e').value, b = KRITIEK * (1 + e), a = straal(b, 400, 0.02).hoek * 180 / Math.PI, zwak = 2 / b * 180 / Math.PI, streng = (-Math.log(b / KRITIEK - 1) + Math.log(216 * (7 - 4 * Math.sqrt(3))) - Math.PI) * 180 / Math.PI;
    $('o-boog-e').textContent = `${rondaf(e * 100, 2)} procent`; $('boog-tekst').textContent = `Mikafstand ${rondaf(b, 5)} horizonstralen. Doorgerekend: ${rondaf(a, 3)} graden. De benadering voor ver weg geeft ${rondaf(zwak, 3)}. ${e < 1 ? `Die voor vlakbij geeft ${rondaf(streng, 3)}.` : 'Die voor vlakbij geldt hier niet.'}`;
  }
  $('boog-e').addEventListener('input', boog); boog();
  window.Licht = { straal };
})();
