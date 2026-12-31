/* Bovenaan: een verjaardag van boven gezien, op drie manieren beschreven. */
(function () {
  'use strict';
  const { ROOD, GIFT, GEEL, INKT, BLEEK, WIT, $, tekst, lijn, pad, rond, vak, mens, zet } = T;
  const DELEN = [
    ['De kring', 'De aanwezigen zetten alle stoelen langs de wand in een cirkel. Eenmaal gezeten verandert bijna niemand meer van plaats. Men spreekt vooral met wie er toevallig naast zit.', 'Zo passen er meer stoelen in de kamer, en je sluit niemand buiten.', 'Een cirkel heeft geen hoofd van de tafel. Hij toont dat iedereen gelijk is, en houdt tegelijk iedereen in het zicht. Wie weg wil, moet dat voor de hele groep aankondigen.'],
    ['De gelukwens', 'Een nieuwkomer loopt de hele cirkel langs, geeft iedereen een hand en wenst ook mensen geluk die niet jarig zijn: ‘Gefeliciteerd met je zus.’', 'Dat hoort zo. Je feliciteert de familie.', 'De wens volgt de draden van verwantschap. Even is hoorbaar wie bij wie hoort, en de nieuwkomer krijgt een plek in dat net.'],
    ['Het gebak', 'Er gaat een schaal rond met gebak. Elk lid van de groep neemt één stuk. Een tweede stuk nemen zonder aanbod levert zwijgende blikken op.', 'Er is voor iedereen precies genoeg.', 'Een ongeschreven regel zie je pas als iemand hem breekt. Dat niemand hem uitspreekt, maakt hem sterker.'],
    ['Het offer', 'De nieuwkomer overhandigt een ingepakt voorwerp. De ontvanger scheurt het papier er direct af, voor ieders ogen, en toont vreugde. Vaak zit er een bewijs bij waarmee het voorwerp kan worden weggebracht.', 'Je mag het gerust ruilen, het bonnetje zit erin.', 'Een gift schept een verplichting: jij komt straks ook op hun verjaardag. Het bonnetje probeert die last te verlichten. Verderop lees je hoe eilandbewoners met zulke giften vriendschappen over zee onderhouden.'],
    ['De jarige', 'Eén persoon staat centraal, maar zit het minst. Deze persoon bedient alle anderen en vraagt voortdurend of zij nog iets willen.', 'Je bent gastheer op je eigen feest.', 'In veel landen wordt een jarige juist getrakteerd. Dat het ook andersom kan, laat zien dat er een keuze achter zit die niemand hier als keuze herkent.'],
    ['De heilige lijst', 'In het kleinste vertrek, waar men alleen komt, hangt een lijst met namen en dagen. Wie erop staat, wordt elk jaar herdacht. Doden worden soms jarenlang niet doorgestreept.', 'Handig, daar kijk je elke dag.', 'Dit is de verjaardagskalender op het toilet. Hij laat zien welke mensen iemand belangrijk vindt. Vraag wie erop staat en wie eraf ging, en je krijgt het verhaal van een familie.']
  ];
  const WIJZEN = ['Een vreemde schrijft op', 'De kring zelf zegt', 'De antropoloog vraagt door'];
  let nu = 0, wijze = 0;

  const teken = zet('kring', b => {
    const smal = b < 640, h = smal ? 378 : 450, cx = smal ? b * 0.5 : b * 0.47, cy = smal ? 200 : 232, R = smal ? Math.min(128, b * 0.36) : 158, maat = smal ? 16 : 17;
    let s = vak(smal ? 10 : 30, smal ? 12 : 20, b - (smal ? 20 : 60), smal ? 352 : 410, WIT, 16, BLEEK, 4);
    // vloerkleed en tafel
    s += rond(cx, cy, R * 0.72, '#f3dfe3', 'none', 0) + rond(cx, cy, R * 0.36, '#ecd7b8', '#b99c6c', 2);
    // stoelen en mensen
    const soorten = 'vmvvmxmv', n = 8, plek = i => { const a = -Math.PI / 2 + (i + 0.5) / n * 2 * Math.PI; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R, a]; };
    for (let i = 0; i < n; i++) {
      const [x, y, a] = plek(i), g = a * 180 / Math.PI;
      s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(g + 90).toFixed(0)})">${vak(-21, -24, 42, 40, BLEEK, 9, '#c79fa9', 1.5)}${vak(-21, -28, 42, 9, '#c79fa9', 4)}</g>`;
      if (i !== 3) s += mens(x, y, 14, soorten[i]);
    }
    // familiedraden: ouder en zus van de jarige
    const [jx, jy] = [cx + R * 0.1, cy + R * 0.58], [px, py] = plek(4), [zx, zy] = plek(2);
    s += lijn(jx, jy, px, py - 14, ROOD, 3.5) + lijn(jx, jy, zx - 12, zy, ROOD, 3.5);
    // jarige met kroon
    s += mens(jx, jy, 17, 'v', GEEL) + pad(`M${jx - 11} ${jy - 14}l-3 -13l8 6l6 -9l6 9l8 -6l-3 13Z`, '#ff9a5c', INKT, 1.8);
    // taart op tafel, met één punt eruit
    s += rond(cx - 4, cy - 8, R * 0.17, '#fff3d6', INKT, 2) + pad(`M${cx - 4} ${cy - 8}l${R * 0.17} 0A${R * 0.17} ${R * 0.17} 0 0 1 ${cx - 4 + R * 0.085} ${cy - 8 + R * 0.147}Z`, '#ecd7b8', INKT, 2);
    [0.9, 2.1, 3.3, 4.6, 5.8].forEach(a => { s += rond(cx - 4 + Math.cos(a) * R * 0.1, cy - 8 + Math.sin(a) * R * 0.1, 3.4, ROOD, 'none', 0); });
    // nieuwkomer met cadeau
    const [gx, gy] = smal ? [b * 0.86, 60] : [b * 0.8, 120], [hx, hy] = plek(0);
    s += pad(`M${gx} ${gy}Q${(gx + hx) / 2} ${gy - 26} ${hx + 15} ${hy - 6}`, 'none', INKT, 2.5, 'stroke-dasharray="2 8"') + mens(gx, gy, 16, 'x');
    const kx = smal ? gx - 2 : gx + 38, ky = smal ? gy + 40 : gy + 26; s += vak(kx - 14, ky - 14, 28, 28, GIFT, 4, INKT, 2) + lijn(kx, ky - 14, kx, ky + 14, WIT, 4) + lijn(kx - 14, ky, kx + 14, ky, WIT, 4);
    // wc met kalender
    const wx = smal ? 10 : 30, wy = smal ? 12 : 20, wb = smal ? 84 : 150, wh = smal ? 92 : 128;
    s += vak(wx, wy, wb, wh, '#eef4f6', 12, BLEEK, 4) + rond(wx + wb * 0.3, wy + wh - 32, smal ? 13 : 19, WIT, '#9bb0b8', 2.5) + vak(wx + wb * 0.3 - 14, wy + wh - 18, 28, 12, WIT, 3, '#9bb0b8', 2);
    const lx = wx + wb * 0.6, ly = wy + 14; s += vak(lx, ly, smal ? 26 : 40, smal ? 40 : 62, WIT, 2, INKT, 2) + vak(lx, ly, smal ? 26 : 40, 10, ROOD, 1);
    for (let i = 0; i < (smal ? 4 : 6); i++) s += lijn(lx + 5, ly + 18 + i * 7, lx + (smal ? 20 : 33) - (i % 3) * 4, ly + 18 + i * 7, '#8d8296', 1.6);
    const [sx, sy] = plek(5);
    const P = smal ? [[sx - 2, sy + 42, [sx, sy + 20]], [(gx + hx) / 2 + 4, gy - 28], [cx - R * 0.42, cy - R * 0.36, [cx - 14, cy - 12]], [kx - 38, ky + 6, [kx - 14, ky + 2]], [cx + 2, cy + R * 0.98 + 30, [jx, jy + 14]], [wx + 20, wy + 24, [lx, ly + 16]]]
      : [[sx - 80, sy + 26, [sx - 20, sy + 6]], [(gx + hx) / 2 + 6, gy - 58, [(gx + hx) / 2 + 6, gy - 22]], [cx - R - 100, cy + 4, [cx - 20, cy - 8]], [kx + 34, ky + 44, [kx + 10, ky + 12]], [cx + R + 66, cy + R * 0.86, [jx + 14, jy + 6]], [wx + wb + 26, wy + 34, [lx + 40, ly + 24]]];
    P.forEach(([x, y, naar], i) => { s += `<g ${T.raak('k', i, DELEN[i][0])}>` + Helder.bordje({ x, y, n: i + 1, naam: smal ? '' : DELEN[i][0], naar, maat, aan: i === nu, links: !smal && (i === 0 || i === 2) }) + '</g>'; });
    return { h, s };
  });
  function bij() {
    teken(); const d = DELEN[nu];
    $('kring-tekst').innerHTML = `<b>${nu + 1}. ${d[0]}: ${WIJZEN[wijze].toLowerCase()}</b><p>${wijze === 1 ? '‘' + d[2] + '’' : d[1 + wijze]}</p>`;
    $('kring-lijst').querySelectorAll('button').forEach((k, i) => k.setAttribute('aria-pressed', i === nu));
  }
  $('kring-lijst').innerHTML = DELEN.map((d, i) => `<button type="button" data-k="${i}"><b>${i + 1}</b>${d[0]}</button>`).join('');
  T.klik('kring', 'k', k => { nu = +k; bij(); }); $('kring-lijst').addEventListener('click', e => { const k = e.target.closest('[data-k]'); if (k) { nu = +k.dataset.k; bij(); } });
  T.rij('kring-wijze', WIJZEN.map((w, i) => [String(i), w]), k => { wijze = +k; bij(); }, '0');
  bij();
})();
