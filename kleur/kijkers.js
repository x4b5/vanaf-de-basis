/* Vier plekken waar twee gezonde ogen verschillen: het mozaïek, zuiver groen, het pigment en de lens. */
(function () {
  'use strict';
  const { vak, pad, rond, tekst, lijn, zet, schuif, keuze, $, reeks, spectrum, nl, L, M, S, INKT, WIT } = T;

  // het netvliesmozaïek: vaste plekken, elke kegel krijgt een vast lot
  let z = 7; const lot = () => (z = (z * 16807) % 2147483647) / 2147483647;
  const VELD = reeks(26 * 60, () => [lot(), lot(), lot(), lot()]);
  const DEEL = [27, 40, 52, 60, 67, 75, 85, 94];
  let mz;
  const mozaiek = zet('mozaiek', b => {
    const c = b < 560 ? 17 : 21, kol = Math.floor((b - 20) / c), rij = b < 560 ? 12 : 11, rh = c * 0.87, h0 = rij * rh + 20, p = DEEL[mz ? mz.v : 4] / 100; let s = '';
    for (let j = 0; j < rij; j++) for (let i = 0; i < kol - (j % 2); i++) { const v = VELD[j * 60 + i], k = v[0] < 0.05 ? S : v[1] < p ? L : M; s += rond(10 + c * (i + 0.5 + (j % 2) / 2) + (v[2] - 0.5) * 3, 10 + rh * (j + 0.55) + (v[3] - 0.5) * 3, c * 0.43, k); }
    // waar ligt zuiver geel en zuiver groen?
    const y = h0 + 48, x0 = 20, br = b - 40, x = n => x0 + br * (n - 480) / 120, m = 100 * (1 - p), gr = m >= 15 && m <= 55 ? 504 + (m - 15) * 37 / 40 : null;
    s += spectrum(x0, y, br, 34, 6, 480, 600); const merk = (n, naam, kant) => lijn(x(n), y - 10, x(n), y + 44, INKT, 4) + tekst(x(n) + (kant === 'end' ? 6 : 0), y - 18, naam, { anker: kant || 'middle', vet: 1 });
    s += merk(575, 'zuiver geel') + (gr ? merk(gr, 'zuiver groen', gr > 530 ? 'end' : '') : tekst(x0, y - 18, 'zuiver groen: niet gemeten', { maat: 14.5 })) + tekst(x0, y + 60, '480 nm') + tekst(x0 + br, y + 60, '600 nm', { anker: 'end' });
    return { h: y + 74, s };
  });
  const ratio = p => p >= 50 ? nl(p / (100 - p), p > 90 ? 0 : 1) + ' lange op 1 middellange' : '1 lange op ' + nl((100 - p) / p, 1) + ' middellange';
  const mzeg = () => { mozaiek(); const p = DEEL[mz.v], m = 100 - p; $('mozaiek-tekst').textContent = (m < 15 || m > 55 ? 'Zulke netvliezen bestaan bij mensen die alle kleuren gewoon zien. ' : 'Ook dit is een gewoon netvlies. ') + 'Zuiver geel blijft bijna op zijn plek' + (m >= 15 && m <= 55 ? `, zuiver groen schuift naar ongeveer ${Math.round(504 + (m - 15) * 37 / 40)} nanometer.` : '. Voor zuiver groen is deze verhouding niet onderzocht.'); };
  mz = schuif('verhouding', v => ratio(DEEL[v]), mzeg); mzeg();

  // zelf zuiver groen kiezen
  let gt, vast = 0;
  const groen = zet('groenplaat', b => {
    const h = b < 560 ? 150 : 190, k = Reken.hsl(gt ? gt.v : 90, 0.8, 0.42); let s = vak(16, 16, b - 32, h, k, 10);
    if (vast) { const x0 = 20, br = b - 40, y = h + 66, x = n => x0 + br * (n - 480) / 100, n = Reken.klem(vast, 481, 579); s += spectrum(x0, y, br, 30, 6, 480, 580) + lijn(x(490), y + 40, x(555), y + 40, INKT, 5) + tekst(x(522.5), y + 62, b < 480 ? 'andere mensen' : 'hier wijzen andere mensen zuiver groen aan', { anker: 'middle' }) + lijn(x(n), y - 8, x(n), y + 34, INKT, 4) + tekst(x(n), y - 14, 'jij: ' + Math.round(vast), { anker: n > 570 ? 'end' : n < 490 ? 'start' : 'middle', vet: 1 }); return { h: y + 78, s }; }
    return { h: h + 32, s };
  });
  gt = schuif('groen', () => '', () => { vast = 0; groen(); $('groen-tekst').textContent = 'Schuif tot je geen spoor geel en geen spoor blauw meer ziet.'; }); groen();
  $('groen-klaar').addEventListener('click', () => { vast = Reken.golflengte(Reken.hsl(gt.v, 0.8, 0.42)); groen(); Uitslag.groen = Math.round(vast); dispatchEvent(new Event('uitslag')); $('groen-tekst').textContent = `Jouw groen ligt ongeveer bij ${Math.round(vast)} nanometer. Laat iemand naast je hetzelfde doen, op hetzelfde scherm. Vergelijk daarna jullie getallen.`; });

  // de gele lamp en het mengsel (Rayleigh)
  const KIJK = { ser: Reken.kegels(), ala: Reken.kegels({ schuifL: -2.7 }), deut: Reken.kegels({ hybride: true, schuifM: -6 }) }, basis = Reken.gelijkmaken(KIJK.ser);
  const NAAM = { ser: 'Kijker A', ala: 'Kijker B', deut: 'Kijker C' };
  let mix, ray, kijker = null;
  const sterk = K => { const p = mix ? mix.v / 100 : 0.5, r = 2 * p * basis.rood, g = 2 * (1 - p) * basis.groen, R = Reken.vangNm(K, 670), H = Reken.vangNm(K, 546), Y = Reken.vangNm(K, 589); return Math.log((r * R[0] + g * H[0]) / (r * R[1] + g * H[1]) / (Y[0] / Y[1])); };
  const goed = K => { const g = Reken.gelijkmaken(K), a = g.rood / basis.rood, c = g.groen / basis.groen; return Math.round(100 * a / (a + c)); };
  ray = zet('mengplaat', b => {
    const smal = b < 620, r = smal ? Math.min(b * 0.3, 110) : 120, cx = smal ? b / 2 : b * 0.3, cy = r + 22, q = sterk(KIJK[kijker ? kijker.v : 'ser']), tint = Reken.klem(46 - 150 * q, 6, 96);
    let s = pad(`M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}Z`, Reken.hsl(tint, 0.95, 0.5)) + pad(`M${cx - r} ${cy + 3}A${r} ${r} 0 0 0 ${cx + r} ${cy + 3}Z`, Reken.hsl(46, 0.95, 0.5));
    const tx = smal ? 20 : b * 0.3 + r + 40; s += smal ? '' : tekst(tx, cy - r * 0.4, 'Boven: rood en groen licht door elkaar', { vet: 1 }) + tekst(tx, cy + r * 0.45, 'Onder: zuiver geel licht van 589 nm', { vet: 1 });
    const y = cy + r + 44, x0 = 20, br = b - 40; s += vak(x0, y, br, 8, WIT, 4) + tekst(x0, y + 46, 'meer groen') + tekst(x0 + br, y + 46, 'meer rood', { anker: 'end' });
    Object.keys(KIJK).forEach(k => { const x = x0 + br * (goed(KIJK[k]) - 5) / 70, nu = kijker && kijker.v === k; s += rond(x, y + 4, nu ? 11 : 7, nu ? '#ffe23d' : WIT, `stroke="${INKT}" stroke-width="2.5"`) + tekst(x, y - 14, NAAM[k].slice(-1), { anker: 'middle', vet: 1 }); });
    s += lijn(x0 + br * ((mix ? mix.v : 50) - 5) / 70, y - 6, x0 + br * ((mix ? mix.v : 50) - 5) / 70, y + 14, '#b0107f', 5);
    return { h: y + 62, s };
  });
  const rzeg = () => { ray(); const q = sterk(KIJK[kijker.v]), wie = NAAM[kijker.v]; $('meng-tekst').textContent = Math.abs(q) < 0.022 ? `Voor ${wie.toLowerCase().replace(/.$/, c => c.toUpperCase())} zijn de helften nu gelijk. Verander niets aan het licht en kies iemand anders.` : `${wie} ziet de bovenste helft ${q > 0 ? 'te rood' : 'te groen'}.` + (kijker.v === 'deut' ? ' Deze kijker heeft in de middellange kegels een pigment dat sterk op het lange lijkt, en heeft in het mengsel veel meer groen nodig.' : ''); };
  mix = schuif('meng', v => v + '% rood', rzeg); kijker = keuze('kijker', 'ser', rzeg); rzeg();

  // de lens
  let lf; const brein = $('lensbrein');
  const lens = zet('lensplaat', b => {
    const smal = b < 620, a = lf ? lf.v : 20, licht = Gegevens.lampen.dag.map((x, i) => x * Reken.lensdoor(400 + 5 * i, a)), wit = Reken.xyz(Gegevens.lampen.dag), k = v => Reken.hex(Reken.naarLin(Reken.wegreken(Reken.xyz(licht.map((x, i) => x * v[i] * 0.9)).map(x => x / wit[1]), Reken.xyz(licht).map(x => x / wit[1]), brein.checked ? 0.93 : 0)));
    const D = [['papier', 'papier'], ['korenbloem', 'korenbloem'], ['aubergine', 'aubergine'], ['blad', 'blad'], ['tomaat', 'tomaat']], kb = (b - 32 - (smal ? 1 : 4) * 12) / (smal ? 2 : 5), kh = smal ? 96 : 150; let s = '';
    D.forEach(([d, n], i) => { s += T.staal(16 + (smal ? i % 2 : i) * (kb + 12), 16 + (smal ? Math.floor(i / 2) : 0) * (kh + 12), smal && i === 4 ? b - 32 : kb, kh, k(Gegevens.dingen[d]), n); });
    return { h: (smal ? 3 : 1) * (kh + 12) + 20, s };
  });
  const lzeg = () => { lens(); const a = lf.v, p = Math.round(100 * Reken.lensdoor(450, a)); $('lens-tekst').textContent = a === 20 ? 'Met een lens van twintig jaar komt het meeste blauwe licht door.' : `Van het blauwe licht van 450 nanometer bereikt nog ${p}% het netvlies, vergeleken met iemand van twintig. ` + (brein.checked ? 'Toch blijft papier wit, omdat het brein de verkleuring wegrekent. Ook de andere kleuren veranderen nauwelijks. Alleen het paars van de aubergine wordt op hoge leeftijd wat valer.' : 'Zonder bijstelling door het brein zou alles steeds geler worden.'); };
  lf = schuif('leeftijd', v => v + ' jaar', lzeg); brein.addEventListener('change', lzeg); lzeg();
})();
