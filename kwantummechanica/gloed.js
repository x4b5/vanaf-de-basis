/* Warmtestraling. De blauwe lijn is de wet van Planck, de stippellijn de klassieke formule van Rayleigh en Jeans.
   Per golflengte: B = 2hc²/λ⁵ · 1/(e^x − 1), x = hc/λkT. Klassiek: 2ckT/λ⁴. De hoogte is geschaald op de top van Planck. */
(function () {
  'use strict';
  const { $, K, vak, tekst, streep, lijn, pad, rond, doek, getal, cijfers, kleur, bijMaat, f1 } = window.Kw, C2 = 1.438777e7; // hc/k in nm·K
  const planck = (l, T) => 1 / l ** 5 / (Math.exp(C2 / l / T) - 1), klassiek = (l, T) => T / l ** 4 / C2;
  // kleur van een gloeiend lichaam, bij benadering (Helland)
  function gloei(T) { const t = T / 100, z = v => Math.round(Math.max(0, Math.min(255, v))); const r = t <= 66 ? 255 : 329.7 * (t - 60) ** -.1332, g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * (t - 60) ** -.0755, b = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04; return [z(r), z(g), z(b)]; }
  const DING = [[1100, 'een roodgloeiende kachelplaat'], [1900, 'een kaarsvlam'], [2700, 'een ouderwetse gloeilamp'], [4000, 'een oranje ster'], [5772, 'de zon'], [9900, 'Sirius, de helderste ster aan de nachthemel']];
  const BAK = [['infrarood', 3000, '#a3122e'], ['rood', 680, kleur(680)], ['groen', 530, kleur(530)], ['blauw', 460, kleur(460)], ['ultraviolet', 250, '#7a5cff']];
  function teken() {
    const T = +$('gloed-T').value, svg = $('p-gloed'), [B, H] = doek(svg, w => w < 560 ? 330 : 380), L0 = 100, L1 = 3000, l = 10, r = B - 10, b = H - 44, x = m => l + (m - L0) / (L1 - L0) * (r - l), top = planck(2.897772e6 / T, T), y = v => b - Math.min(1.35, v / top) * (b - 26) / 1.2;
    let t = Array.from({ length: 38 }, (_, i) => vak(x(380 + i * 10), 14, x(390) - x(380) + .7, b - 14, kleur(385 + i * 10), 0, 'opacity=".3"')).join('');
    const pts = f => Array.from({ length: 291 }, (_, i) => { const m = L0 + 10 * i; return [x(m), y(f(m, T))]; });
    const p = pts(planck); t += pad(`M${f1(l)} ${b}L` + p.map(q => q.map(f1).join(' ')).join('L') + `L${f1(r)} ${b}Z`, K.golfBleek, 0, 'none', 'opacity=".75"') + lijn(p, K.golf, 4);
    const kl = pts(klassiek).filter(q => q[1] > 10); t += lijn(kl, K.inkt, 4, 'stroke-dasharray="2 9"');
    t += streep(l, b, r, b, 2.5, K.inkt) + [500, 1000, 2000, 3000].map(m => streep(x(m), b, x(m), b + 6, 2, K.inkt) + tekst(x(m), b + 24, getal(m), 14, m === 3000 ? 'text-anchor="end"' : '')).join('') + tekst(r, b + 39, 'golflengte in nanometer', 14, 'text-anchor="end"') + tekst(x(565), 32, B < 560 ? 'licht' : 'zichtbaar', 14, 'font-weight="600"') + (B < 560 ? '' : tekst(x(240), 32, 'uv', 14, 'font-weight="600"'));
    svg.innerHTML = t;
    const k = gloei(T); $('gloed-staal').style.background = `rgb(${k})`; $('gloed-staal').style.boxShadow = `0 0 ${10 + T / 250}px rgb(${k})`;
    $('o-gloed-T').textContent = `${getal(T - 273)} °C`; const d = DING.reduce((a, q) => Math.abs(q[0] - T) < Math.abs(a[0] - T) ? q : a), uv = T < 3500 ? 'ultraviolet bijna niets' : T < 7000 ? 'ultraviolet een beetje' : 'veel ultraviolet';
    $('gloed-tekst').textContent = `Ongeveer zo heet als ${d[1]}. De meeste straling zit rond ${getal(Math.round(2.897772e6 / T / 10) * 10)} nanometer, met ${uv}. De oude formule voorspelt voor alles, ook je kachel, een eindeloze stroom ultraviolet.`;
    munten(T);
  }
  function munten(T) {
    const svg = $('p-munt'), [B, H] = doek(svg, 236), n = BAK.length, s = B / n, basis = 190;
    svg.innerHTML = BAK.map(([naam, l, kl], i) => { const kost = C2 / l / T, gem = 1 / (Math.exp(kost) - 1), cx = s * (i + .5), h = Math.min(150, 26 * 530 / l), q = Math.min(150, 26 * 530 * T / C2), b = Math.min(46, s * .34);
      return vak(cx - b, basis - h, b * .94, h, kl, 4) + vak(cx + b * .06, basis - q, b * .94, q, K.energieBleek, 4, `stroke="${K.energie}" stroke-width="2.5"`) + tekst(cx, basis + 20, B < 480 && naam === 'ultraviolet' ? 'uv' : B < 480 && naam === 'infrarood' ? 'infra' : naam, 14, 'font-weight="600"') + tekst(cx, basis + 39, gem >= .095 ? cijfers(gem) : gem > 1e-3 ? '1 op ' + getal(+(1 / gem).toPrecision(1)) : 'bijna 0', 14); }).join('') + streep(6, basis, B - 6, basis, 2.5, K.inkt);
  }
  $('gloed-T').addEventListener('input', teken); bijMaat(teken);
})();
