/* Wrijven: lading heen, kracht op afstand. Daarna Grays draad: wat geleidt en wat niet. */
(function () {
  'use strict';
  const { K, nl, rond2, klem, tekst, lijn, pad, vak, rond, elektron, plus, pijl, zet, schuif, rij, zeg, $ } = Teken;
  const k0 = 8.99e9; let q = 0, wat = 'snipper';
  const s = schuif('wrijf-r', v => nl(v / 10, 1) + ' cm', () => { teken(); toon(); });
  // kracht in micronewton. Een snipper is een geleidend bolletje van 1,5 mm in het veld van een puntlading
  const kracht = () => { const r = s.v / 1000, Q = q * 1e-9; return (wat === 'snipper' ? 2 * k0 * Q * Q * Math.pow(1.5e-3, 3) / Math.pow(r, 5) : k0 * Q * Q / (r * r)) * 1e6; };
  const GEWICHT = 7; // µN, papier van 80 g/m² en 3 bij 3 mm
  const teken = zet('p-wrijf', b => {
    const h = 300, m = 26, px = r => r * Math.min(3.1, (b - 250) / 100 + 1), x = Math.max(74, b * .2), y = 118, r = px(s.v); let t = vak(0, 0, b, h, '#fff');
    // barnsteen
    const steen = (cx, cy, n) => { let u = pad(`M${cx - 50} ${cy + 6}Q${cx - 52} ${cy - 34} ${cx - 8} ${cy - 38}Q${cx + 40} ${cy - 40} ${cx + 48} ${cy - 4}Q${cx + 50} ${cy + 34} ${cx + 4} ${cy + 38}Q${cx - 44} ${cy + 38} ${cx - 50} ${cy + 6}Z`, '#f2b04a', '#8f5a12', 2.5) + pad(`M${cx - 26} ${cy - 22}q14 -9 28 -5`, 'none', '#ffe3b0', 5); for (let i = 0; i < n; i++) { const a = i * 2.4, d = 7 + 25 * Math.sqrt(i / 10); u += elektron(cx + Math.cos(a) * d * 1.15, cy + Math.sin(a) * d * .85, 6.5); } return u; };
    const n = Math.round(q / 4), F = kracht(), X = x + 50 + r;
    t += steen(x, y, n);
    if (wat === 'snipper') {
      const tilt = F > GEWICHT, sy = tilt ? y : 236;
      t += lijn(X - 40, 247, Math.min(b - 10, X + 90), 247, K.grijs, 3);
      t += `<g transform="translate(${X + 8} ${sy}) rotate(${tilt ? 12 : 0})">` + vak(-9, -9, 18, 18, '#fff', 1, K.inkt, 2) + (q ? plus(-9, 0, 5) + elektron(9, 0, 5) : '') + '</g>';
      if (q && F > .05) t += pijl(X + (tilt ? -6 : 8), tilt ? y : sy - 14, X + (tilt ? -6 : 8) - klem(F * 3, 8, r * .6 + 8), tilt ? y : sy - 14 - (tilt ? 0 : klem(F * 5, 6, 60)), K.paars, 4);
      t += X + 130 > b ? tekst(b - 8, tilt ? sy + 32 : 268, 'snipper papier', { maat: 15, anker: 'end' }) : tekst(X + 26, sy + 5, 'snipper papier', { maat: 15 });
    } else {
      const wol = wat === 'wol', cx = X + 50, L = klem(Math.sqrt(F) * 1.6, 0, 74), o = wol ? -1 : 1;
      if (wol) { t += pad(`M${cx - 48} ${y - 30}q12 -14 24 0t24 0t24 0t24 0l0 60q-12 14 -24 0t-24 0t-24 0t-24 0Z`, '#dfd3ea', '#7a6a8c', 2.5); for (let i = 0; i < n; i++) t += plus(cx - 30 + (i % 4) * 21, y - 18 + Math.floor(i / 4) * 19, 6.5); }
      else t += steen(cx, y, n);
      if (L > 3) t += pijl(x, y - 60, x - o * L, y - 60, K.paars, 5) + pijl(cx, y - 60, cx + o * L, y - 60, K.paars, 5);
      t += tekst(cx, y + 66, wol ? 'de wol' : 'tweede stuk, even hard gewreven', { anker: b < 460 ? 'end' : 'middle', maat: 15 }).replace(/x="[\d.]+"/, `x="${b < 460 ? Math.min(b - 8, cx + 50) : cx}"`);
    }
    t += tekst(x, y + 66, 'barnsteen', { anker: 'middle', maat: 15 }) + tekst(m - 12, h - 12, b < 420 ? 'getekend: 1 op de 25 miljard elektronen' : 'getekend: 1 op de 25 miljard overgesprongen elektronen', { maat: b < 420 ? 13 : 14, kleur: '#4d5a72' });
    return { h, s: t };
  });
  function toon() {
    const F = kracht();
    if (!q) return zeg('wrijf-tekst', wat === 'snipper' ? 'Ongewreven doet barnsteen niets. De snipper blijft liggen.' : 'Zolang je niet wrijft, trekken of duwen de twee elkaar niet.');
    if (wat === 'snipper') zeg('wrijf-tekst', F > GEWICHT ? 'De snipper springt op. Hij is zelf niet geladen, maar zijn elektronen schuiven een stukje van het barnsteen weg. De kant van de snipper die het dichtst bij is, wordt daardoor harder aangetrokken dan de verre kant wordt weggeduwd.' : `Het barnsteen trekt met ${rond2(F)} miljoenste newton aan de snipper. Dat is te weinig, want de zwaartekracht trekt er met ongeveer ${GEWICHT} miljoenste newton aan. Maak de afstand kleiner of wrijf nog eens.`);
    else zeg('wrijf-tekst', wat === 'wol' ? 'De wol mist precies de elektronen die het barnsteen erbij kreeg. Tekort en overschot trekken elkaar aan.' : 'Twee keer een overschot. Gelijke ladingen duwen elkaar weg.');
  }
  $('wrijf-knop').addEventListener('click', () => { q = Math.min(40, q + 8); $('wrijf-knop').textContent = q >= 40 ? 'Meer gaat er niet op' : 'Wrijf nog eens'; $('wrijf-knop').disabled = q >= 40; teken(); toon(); });
  $('wrijf-weg').addEventListener('click', () => { q = 0; $('wrijf-knop').disabled = false; $('wrijf-knop').textContent = 'Wrijf met wol'; teken(); toon(); });
  rij('wrijf-wat', [['snipper', 'Snipper papier'], ['steen', 'Tweede stuk barnsteen'], ['wol', 'De wol zelf']], wat, v => { wat = v; teken(); toon(); });
  toon();

  /* Gray en Wheler, 2 en 3 juli 1729 */
  let koord = 'hennep', hang = 'zijde';
  const gray = zet('p-gray', b => {
    const h = 250, y = 74, a = 58, e = b - 58, werkt = koord === 'hennep' && hang === 'zijde', kl = koord === 'hennep' ? '#b98a4e' : '#c86fa0'; let t = vak(0, 0, b, h, '#fff') + vak(0, h - 26, b, 26, '#cfe3c1') + lijn(0, h - 26, b, h - 26, '#5d8a4a', 3);
    const palen = b < 500 ? 3 : 5, dx = (e - a - 60) / (palen - 1);
    for (let i = 0; i < palen; i++) { const x = a + 30 + i * dx; t += lijn(x - 13, h - 26, x - 13, 40, K.bruin, 6) + lijn(x + 13, h - 26, x + 13, 40, K.bruin, 6) + lijn(x - 13, y + 4, x + 13, y + 4, hang === 'zijde' ? '#d13f94' : K.koper, hang === 'zijde' ? 3 : 5);
      if (hang === 'messing' && koord === 'hennep' && i === 0) for (let j = 0; j < 5; j++) t += plus(x + 13, y + 24 + j * 27, 6); }
    t += lijn(a, y, e, y, kl, 7);
    // glazen buis links, ivoren bal en veertje rechts
    t += `<g transform="translate(${a - 4} ${y}) rotate(-24)">` + vak(-52, -11, 54, 22, K.glas, 9, '#4a7f93', 2.5) + '</g>';
    const tot = werkt ? e : koord === 'zijde' ? a + 22 : a + 24; for (let x = a + 12, i = 0; x < tot; x += b < 500 ? 24 : 30, i++) t += plus(x, y - 1, 6);
    t += lijn(e, y, e, y + 44, kl, 5) + rond(e, y + 58, 16, '#fbf3e2', '#8b7d62', 2.5);
    if (werkt) { t += plus(e - 5, y + 54, 5) + plus(e + 6, y + 62, 5); t += `<g transform="translate(${e - 20} ${y + 80}) rotate(20)">`; } else t += `<g transform="translate(${e - 14} ${h - 32})">`;
    t += pad('M-16 0Q-2 -9 16 0Q-2 8 -16 0Z', '#fff', K.inkt, 2) + lijn(-20, 0, 16, 0, K.inkt, 1.5) + '</g>';
    t += tekst(8, 26, 'gewreven glazen buis', { maat: 15 }) + tekst(b - 8, 26, 'ivoren bal', { maat: 15, anker: 'end' });
    return { h, s: t };
  });
  const grayTekst = () => zeg('gray-tekst', koord === 'zijde' ? 'Er gebeurt niets. De lading blijft bij de buis zitten, want zijde geleidt niet.' : hang === 'zijde' ? 'Het veertje springt naar de bal. De lading liep door het touw en kon er onderweg niet af.' : 'Er gebeurt niets. Het messing leidt de lading al bij de eerste paal naar de grond.');
  rij('gray-koord', [['hennep', 'Lijn van henneptouw'], ['zijde', 'Lijn van zijde']], koord, v => { koord = v; gray(); grayTekst(); });
  rij('gray-hang', [['zijde', 'Hangt aan zijde'], ['messing', 'Hangt aan messingdraad']], hang, v => { hang = v; gray(); grayTekst(); });
  grayTekst();
})();
