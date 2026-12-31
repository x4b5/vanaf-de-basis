/* Het oog in doorsnede met een uitvergroot stukje netvlies, en de drie kegels met één of meer golflengtes. */
(function () {
  'use strict';
  const { vak, pad, rond, tekst, lijn, zet, schuif, $, reeks, spectrum, kurve, nl, L, M, S, INKT, WIT } = T, G = Gegevens, K = Reken.kegels();
  const DEEL = [
    ['Hoornvlies', 'Het hoornvlies is het doorzichtige venster aan de voorkant. Hier wordt het licht het sterkst afgebogen, zodat er op het netvlies een beeld ontstaat.'],
    ['Lens', 'De lens stelt het beeld scherp, dichtbij en ver weg. Hij groeit je hele leven door en wordt geler, waardoor steeds minder blauw licht achterin aankomt. Dit is het eerste punt waar twee mensen verschillen.'],
    ['Gele vlek', 'Midden op het netvlies ligt een geel pigment dat blauw licht wegvangt. Bij de een ontbreekt het bijna, bij de ander houdt het ruim negen tiende van het licht van 460 nanometer tegen.'],
    ['Staafjes', 'Ongeveer 92 miljoen staafjes werken in het schemerdonker. Ze hebben allemaal hetzelfde pigment, dus kleur kunnen ze niet doorgeven. Daarom zijn ’s nachts alle katjes grauw.'],
    ['Kegeltjes', 'Ongeveer 4,6 miljoen kegeltjes werken bij daglicht. Er zijn drie soorten, elk met een ander pigment. Alle kleur die je ziet, begint bij de verhouding tussen die drie.'],
    ['Oogzenuw', 'Zenuwcellen in het netvlies vergelijken de kegels al met elkaar. De oogzenuw stuurt geen kleuren naar het brein, maar verschillen: rood tegen groen, blauw tegen geel, licht tegen donker.']
  ];
  let aan = 2;
  const plaat = zet('oogplaat', b => {
    const smal = b < 680, eb = smal ? b : b * 0.56, r = Math.min(eb * 0.31, 170), cx = smal ? eb * 0.5 : eb * 0.5, cy = r + 34, maat = 16, bord = o => Helder.bordje({ maat, ...o, aan: aan === o.n, naam: smal ? '' : DEEL[o.n - 1][0] });
    let s = pad(`M0 ${cy - 34}L${cx - r * 0.86} ${cy - 20}L${cx + r * 0.9} ${cy}L${cx - r * 0.86} ${cy + 20}L0 ${cy + 34}Z`, '#ffffff');
    s += rond(cx, cy, r, '#fbf4ee', 'stroke="#d8c8c0" stroke-width="7"') + pad(`M${cx + r * 0.42} ${cy - r * 0.86}A${r * 0.955} ${r * 0.955} 0 0 1 ${cx + r * 0.42} ${cy + r * 0.86}`, 'none', `stroke="#e88f86" stroke-width="${r * 0.075}"`) + pad(`M${cx + r * 0.42} ${cy - r * 0.86}A${r * 0.955} ${r * 0.955} 0 0 0 ${cx - r * 0.3} ${cy - r * 0.9}M${cx + r * 0.42} ${cy + r * 0.86}A${r * 0.955} ${r * 0.955} 0 0 1 ${cx - r * 0.3} ${cy + r * 0.9}`, 'none', `stroke="#e88f86" stroke-width="${r * 0.075}"`);
    s += pad(`M${cx + r * 0.8} ${cy + r * 0.34}L${cx + r * 1.42} ${cy + r * 0.78}L${cx + r * 1.26} ${cy + r * 1.02}L${cx + r * 0.66} ${cy + r * 0.62}Z`, '#f3c65b');
    s += pad(`M${cx - r * 0.78} ${cy - r * 0.62}Q${cx - r * 1.36} ${cy} ${cx - r * 0.78} ${cy + r * 0.62}Q${cx - r * 1.0} ${cy} ${cx - r * 0.78} ${cy - r * 0.62}Z`, '#cfe6f3', 'stroke="#8db6cc" stroke-width="2"');
    s += pad(`M${cx - r * 0.74} ${cy - r * 0.64}L${cx - r * 0.68} ${cy - r * 0.2}M${cx - r * 0.74} ${cy + r * 0.64}L${cx - r * 0.68} ${cy + r * 0.2}`, 'none', `stroke="#7a5a3a" stroke-width="${r * 0.09}" stroke-linecap="round"`);
    s += `<ellipse cx="${cx - r * 0.5}" cy="${cy}" rx="${r * 0.15}" ry="${r * 0.38}" fill="#f7e7a0" stroke="#c9ad4a" stroke-width="2"/>`;
    s += pad(`M${cx - r * 0.35} ${cy - r * 0.1}L${cx + r * 0.88} ${cy}L${cx - r * 0.35} ${cy + r * 0.1}Z`, '#fff8d8') + `<ellipse cx="${cx + r * 0.925}" cy="${cy}" rx="${r * 0.045}" ry="${r * 0.15}" fill="#e8b400"/>`;
    // netvlies uitvergroot
    const nx = smal ? 16 : eb + 26, ny = smal ? cy + r * 1.12 + 26 : 26, nb = smal ? b - 32 : b - eb - 46, nh = smal ? 210 : cy + r - 2;
    s += lijn(cx + r * 0.95, cy - r * 0.14, nx, ny + 4, '#8f8f8f', 1.5, '4 4') + lijn(cx + r * 0.95, cy + r * 0.14, smal ? nx + nb : nx, smal ? ny + 4 : ny + nh - 4, '#8f8f8f', 1.5, '4 4');
    s += vak(nx, ny, nb, nh, '#fdeceb', 10, 'stroke="#e3b7b2"');
    const n = Math.max(12, Math.floor(nb / 21)), br = nb / n, top = ny + nh * 0.42, len = nh * 0.42, soort = ['r', L, 'r', M, 'r', 'r', L, 'r', S, 'r', M, 'r', L];
    let kx = 0, rx = 0;
    s += pad(`M${nx} ${ny + nh * 0.13}H${nx + nb}`, 'none', 'stroke="#f3c65b" stroke-width="7"');
    for (let i = 0; i < n; i++) {
      const x = nx + br * (i + 0.5), k = soort[i % soort.length], c = rond(x, ny + nh * 0.29, br * 0.3, '#f7bfae');
      s += lijn(x, ny + nh * 0.14, x, top, '#dba79c', 2) + c;
      if (k === 'r') { s += vak(x - br * 0.2, top, br * 0.4, len, '#9c93a8', br * 0.2); if (i > n * 0.55 && !rx) rx = x; }
      else { s += pad(`M${x - br * 0.4} ${top + len * 0.45}Q${x - br * 0.42} ${top} ${x} ${top}Q${x + br * 0.42} ${top} ${x + br * 0.4} ${top + len * 0.45}L${x + br * 0.12} ${top + len * 0.86}H${x - br * 0.12}Z`, k); if (i > 0 && !kx) kx = x; }
    }
    s += vak(nx + 1, ny + nh - nh * 0.12, nb - 2, nh * 0.11, '#6d4c41', 6);
    const by = smal ? cy : cy;
    s += bord({ n: 1, x: smal ? 26 : Math.max(24, cx - r * 1.45), y: cy - r * 0.86, naar: [cx - r * 1.02, cy - r * 0.2] }) + bord({ n: 2, x: cx - r * 0.62, y: smal ? cy + r * 0.72 : cy + r * 0.66, naar: [cx - r * 0.5, cy + r * 0.24] }) + bord({ n: 3, x: cx + r * (smal ? 0.35 : 0.02), y: cy - r * 0.46, naar: [cx + r * 0.9, cy - r * 0.05] });
    s += bord({ n: 6, x: smal ? cx + r * 0.85 : cx + r * 0.7, y: cy + r * 1.06, naar: [cx + r * 1.05, cy + r * 0.72] }) + bord({ n: 5, x: nx + 24, y: ny + nh - 8, naar: [kx, top + len * 0.5] }) + bord({ n: 4, x: nx + nb * (smal ? 0.55 : 0.52), y: ny + nh - 8, naar: [rx, top + len * 0.6] });
    return { h: smal ? ny + nh + 24 : cy + r * 1.12 + 26, s };
  });
  const lijst = $('ooglijst'); lijst.innerHTML = DEEL.map((d, i) => `<button type="button" data-cijfer="${i + 1}"><b>${i + 1}</b>${d[0]}</button>`).join('');
  const kies = n => { aan = n; plaat(); [...lijst.children].forEach((k, i) => k.setAttribute('aria-pressed', i + 1 === n)); $('oog-tekst').textContent = DEEL[n - 1][1]; };
  [$('oogplaat'), lijst].forEach(e => e.addEventListener('click', q => { const g = q.target.closest('[data-cijfer]'); if (g) kies(+g.dataset.cijfer); })); kies(2);

  // de kegels
  const LAMPJES = [630, 532, 465]; let stand = 'een', nm = { v: 580 }, teken;
  // sterktes van de drie schermlampjes die dezelfde vangst geven als dit doel
  function meng(doel) {
    const A = LAMPJES.map(n => Reken.vangNm(K, n)), det = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - b[0] * (a[1] * c[2] - a[2] * c[1]) + c[0] * (a[1] * b[2] - a[2] * b[1]), d = det(...A);
    return [det(doel, A[1], A[2]) / d, det(A[0], doel, A[2]) / d, det(A[0], A[1], doel) / d];
  }
  function toestand() {
    if (stand === 'magenta') { const a = Reken.vangNm(K, 445), b = Reken.vangNm(K, 625); return { vangst: a.map((x, i) => 0.6 * x + b[i]), lampen: [[445, 0.6], [625, 1]], kleur: '#ff2fb4', lukt: true }; }
    const v = Reken.vangNm(K, nm.v); if (stand === 'een') return { vangst: v, lampen: [[nm.v, 1]], kleur: Reken.zuiver(nm.v), lukt: true };
    const m = meng(v), lukt = m.every(x => x > -0.01 * (m[0] + m[1] + m[2])); const lampen = LAMPJES.map((n, i) => [n, Math.max(0, m[i])]), echt = [0, 1, 2].map(i => lampen.reduce((s, [n, a]) => s + a * Reken.vangNm(K, n)[i], 0)); return { vangst: lukt ? echt : v, lampen, kleur: Reken.zuiver(nm.v), lukt, tekort: m };
  }
  teken = zet('kegelplaat', b => {
    const smal = b < 700, gb = smal ? b - 32 : b * 0.62, x0 = smal ? 16 : 24, y0 = 40, h = smal ? 190 : 250, x = n => x0 + gb * (n - 400) / 300, y = v => y0 + h - h * v * 0.94, t = toestand();
    let s = vak(x0, y0, gb, h, WIT, 4) + spectrum(x0, y0 + h, gb, 16);
    [[S, 2, 440, 'kort'], [M, 1, 540, 'middellang'], [L, 0, 572, 'lang']].forEach(([k, i, p, naam]) => { const lijntje = kurve(K[i].map((v, j) => [x(400 + 5 * j), y(v / Reken.NORM[i])])); s += pad(lijntje + `L${x(700)} ${y0 + h}L${x(400)} ${y0 + h}Z`, k + '22') + pad(lijntje, 'none', `stroke="${k}" stroke-width="3"`) + tekst(x(p) + (i === 1 ? -14 : i ? 0 : 14), y0 - 12, naam, { anker: i === 1 ? 'end' : i ? 'middle' : 'start', vet: 1, kleur: k }); });
    const mx = Math.max(1, ...t.lampen.map(l => l[1]));
    t.lampen.forEach(([n, a]) => { if (a > 0.004) s += lijn(x(n), y0 + h, x(n), y0 + h - Math.max(10, h * 0.94 * a / mx), INKT, 6) + lijn(x(n), y0 + h, x(n), y0 + h - Math.max(10, h * 0.94 * a / mx), stand === 'een' ? t.kleur : Reken.zuiver(n), 3) + tekst(x(n), y0 + h + 36, n, { anker: 'middle', vet: 1 }); });
    // drie buizen: de vangst
    const vx = smal ? 16 : x0 + gb + 40, vy = smal ? y0 + h + 60 : y0, vb = smal ? b - 32 : b - vx - 24, vh = smal ? 120 : h - 92, kb = Math.min(46, vb / 5), top = Math.max(1, ...t.vangst);
    s += tekst(vx, vy + 2, 'Wat de kegels doorgeven', { vet: 1 });
    [[S, 2, 'kort'], [M, 1, 'midden'], [L, 0, 'lang']].forEach(([k, i, naam], j) => { const q = vx + j * (smal ? vb * 0.2 : vb / 3) + 4, v = t.vangst[i] / top; s += vak(q, vy + 16, kb, vh, WIT, 6) + vak(q, vy + 16 + vh * (1 - v), kb, vh * v, k, 6) + tekst(q + kb / 2, vy + vh + 36, Math.round(t.vangst[i] / top * 100), { anker: 'middle', vet: 1 }); });
    s += smal ? T.staal(b - 16 - vb * 0.34, vy + 16, vb * 0.34, vh + 26, t.kleur, 'je ziet') : T.staal(vx, vy + vh + 52, vb, 74, t.kleur, 'je ziet ongeveer');
    return { h: smal ? vy + vh + 54 : Math.max(y0 + h + 54, vy + vh + 138), s };
  });
  const woord = n => n < 440 ? 'violet' : n < 485 ? 'blauw' : n < 500 ? 'blauwgroen' : n < 562 ? 'groen' : n < 574 ? 'geelgroen' : n < 588 ? 'geel' : n < 615 ? 'oranje' : 'rood';
  function bij() {
    teken(); const t = toestand(); document.querySelectorAll('[data-stand]').forEach(k => k.setAttribute('aria-pressed', k.dataset.stand === stand));
    $('kegel-tekst').textContent = stand === 'magenta' ? 'Rood en violetblauw licht samen prikkelen de lange en de korte kegels, terwijl de middellange achterblijven. Geen enkele golflengte kan dat. Magenta komt in de regenboog dus niet voor. Je brein maakt het zelf.'
      : stand === 'een' ? `Licht van ${nm.v} nanometer ziet er ${woord(nm.v)} uit. De drie getallen onder de gekleurde balken zijn alles wat je brein ervan te weten krijgt.`
      : t.lukt ? `Dit is een ander mengsel met bijna dezelfde drie getallen. Je oog kan het nauwelijks onderscheiden van zuiver licht van ${nm.v} nanometer. We rekenen hier met lampjes die elk maar één golflengte geven: 465, 532 en 630 nanometer. De lampjes van een gewoon scherm zijn minder zuiver, dus daar wordt dit ${woord(nm.v)} wat fletser.`
      : 'Dit lukt een scherm niet: een van de lampjes zou minder dan nul licht moeten geven. De gekleurde balken laten daarom nog de getallen van het zuivere licht zien. De kleur van deze zuivere golflengte is voller dan een scherm met drie lampjes kan maken.';
  }
  nm = schuif('nm', v => v + ' nm, ' + woord(v), () => { if (stand === 'magenta') stand = 'een'; bij(); });
  document.querySelectorAll('[data-stand]').forEach(k => k.addEventListener('click', () => { stand = k.dataset.stand; bij(); })); bij();
})();
