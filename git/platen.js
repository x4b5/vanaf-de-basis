/* De tekeningen van deze pagina: de taart, een foto met een versie erop, en de grote doorsneden.
   Gebruikt ../stijl/plaat.js. git.js roept ze aan via window.Tekening. */
(function () {
  'use strict';
  const { pad, vak, rond, label, dobbel } = window.Plaat;
  const NS = 'http://www.w3.org/2000/svg';
  const reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const f1 = n => Number(n.toFixed(1));

  /* Arcering die op elk formaat even fijn blijft: k is het aantal beeldpunten per tekeneenheid */
  const HOEK = { licht: -45, half: -45, diep: -45, accent: -45, 'accent-diep': 45, vlak: 0, steen: 0, aarde: 0, zand: 0 };
  const potten = document.createElementNS(NS, 'svg');
  potten.setAttribute('width', 0); potten.setAttribute('height', 0); potten.setAttribute('aria-hidden', 'true');
  potten.style.position = 'absolute';
  document.body.prepend(potten);
  const gemaakt = new Set();
  const maatje = k => Math.max(1, Math.round(k * 10));
  function pot(id, maak) {
    if (!gemaakt.has(id)) { gemaakt.add(id); potten.insertAdjacentHTML('beforeend', maak(id)); }
    return `url(#${id})`;
  }
  const ets = (soort, k) => pot(`git-${soort}-${maatje(k)}`, id => `<pattern id="${id}" href="#ets-${soort}" patternTransform="scale(${f1(100 / maatje(k)) / 10}) rotate(${HOEK[soort]})"/>`);
  // de korst: hoe heter de oven, hoe dikker de lijnen
  const korst = (oven, k) => pot(`git-korst-${oven}-${maatje(k)}`, id => `<pattern id="${id}" width="20" height="4.6" patternUnits="userSpaceOnUse" patternTransform="scale(${f1(100 / maatje(k)) / 10}) rotate(-45)"><rect width="20" height="4.6" fill="var(--papier)"/><path d="M0 2.3H20" stroke="var(--inkt)" stroke-width="${f1(0.2 + (oven - 140) * 0.041)}"/></pattern>`);

  /* De taart in doorsnede, in een vlak van 200 bij 130.
     Meer appels is een hogere taart, meer suiker meer korrels, een hetere oven een donkerder korst. */
  const taartTop = appels => 62 - appels * 3.5;
  function taart({ appels, suiker, oven }, k = 1) {
    const top = taartTop(appels), dik = 1.4 / k, fijn = 0.8 / k, bak = korst(oven, k), groot = k > 1.1, worp = dobbel(77);
    let o = '';
    // de schaal: licht van links, dus rechts in de schaduw
    if (groot) o += pad(`M3 ${top + 20}H12L31 116H169L188 ${top + 20}H197L176 123H24Z`, 'var(--papier)', dik) + pad(`M169 116L188 ${top + 20}H197L176 123H150L154 116Z`, ets('diep', k), dik);
    o += pad(`M10 ${top + 6}L28 118H172L190 ${top + 6}Z`, bak, dik) + pad(`M23 ${top + 8}L37 108H163L177 ${top + 8}Z`, ets('licht', k), dik);
    if (groot) o += reeks(46, () => { const x = 42 + worp() * 116, y = top + 16 + worp() * (88 - top); return `<circle cx="${f1(x)}" cy="${f1(y)}" r=".8" fill="var(--inkt)"/>`; });
    // appelpartjes: eerst de onderste laag, dan de bovenste
    for (let i = 0; i < appels; i++) {
      const laag = i >= 4 ? 1 : 0, x = 52 + (i % 4) * 31 + laag * 3, y = laag ? 72 - (appels - 4) * 1.5 : 96;
      o += `<g transform="translate(${x} ${y}) rotate(${[-14, 9, -6, 16][(i + laag) % 4]})">` + pad('M-15 -5A15 13 0 0 0 15 -5Q0 1 -15 -5Z', 'var(--papier)', dik) +
        `<path d="M-15 -5A15 13 0 0 0 15 -5" fill="none" stroke="var(--accent)" stroke-width="${Math.max(2.6, 1.6 / k)}" stroke-linecap="round"/>` +
        (groot ? pad('M-9 -1.5Q0 2.5 9 -1.5M-5 2Q0 4 5 2', 'none', fijn) + '<ellipse cx="-2" cy="-.6" rx="1.7" ry=".9" fill="var(--inkt)"/>' : '') + '</g>';
    }
    // het deksel van repen deeg
    for (let i = 0; i < 7; i++) {
      const x = 7 + i * 27, y = top - 6 + (i % 2) * 3;
      o += vak(x, y, 25, 15, bak, dik, 6) + (groot ? pad(`M${x + 5} ${y + 2.6}h12`, 'none', 2.6 / k, 'style="stroke:var(--papier)"') : '');
    }
    for (let i = 0; i < suiker / 6; i++) o += `<rect x="${12 + (i * 47) % 176}" y="${f1(top - 10 + (i * 7) % 11)}" width="3.2" height="3.2" fill="var(--papier)" stroke="var(--inkt)" stroke-width="${f1(Math.min(1, fijn) * 10) / 10}"/>`;
    if (oven >= 220) for (const x of [60, 100, 140]) o += pad(`M${x} ${top - 14}q-8 -7 0 -13t0 -12M${x + 6} ${top - 14}q-8 -7 0 -13t0 -12`, 'none', dik);
    return o;
  }
  const inTaart = (x, y, b, v, k) => `<svg x="${f1(x)}" y="${f1(y)}" width="${f1(b)}" height="${f1(b * 0.65)}" viewBox="0 0 200 130" style="overflow:visible">${taart(v, k * b / 200)}</svg>`;

  /* Eén versie als afgedrukte foto, linksboven op (x, y). k is de schaal van de tekening eromheen. */
  const HOOG = 0.98;
  function foto(x, y, b, v, k, nr = '') {
    const h = b * HOOG, dik = 1.4 / Math.min(1, k * 1.1), m = b * 0.06, r = b * 0.035;
    return `<rect x="${f1(x + r)}" y="${f1(y + r)}" width="${b}" height="${f1(h)}" fill="${ets('diep', k)}"/>` + vak(x, y, b, f1(h), 'var(--deelvlak)', dik) + vak(f1(x + m), f1(y + m), f1(b - 2 * m), f1(b * 0.66), 'var(--papier)', dik * 0.7) +
      inTaart(x + b * 0.11, y + b * 0.13, b * 0.78, v, k) + (nr ? `<text class="fotonr" x="${f1(x + b / 2)}" y="${f1(y + b * 0.92)}" text-anchor="middle" style="font-size:${f1(b * 0.23)}px">${nr}</text>` : '');
  }
  const schaalVan = (svg, breed) => (svg.getBoundingClientRect().width || breed) / breed;
  const deel = (n, gekozen, inhoud) => `<g class="deel${n === gekozen ? ' aan' : ''}" data-deel="${n}">${inhoud}</g>`;

  /* Plaat 1: de taart in een opengewerkte oven, 760 bij 470 */
  function oven(svg, v, gekozen) {
    const s = schaalVan(svg, 760), maat = Math.max(16, 15 / s), T = 2.15, tx = 165, ty = 63, top = taartTop(v.appels);
    const boog = (a, rx, ry) => [f1(380 + Math.cos(a) * rx), f1(205 - Math.sin(a) * ry)];
    let o = `<rect width="760" height="470" fill="${ets('steen', s)}"/>`;
    o += pad('M120 330V205A260 165 0 0 1 640 205V330Z', ets('vlak', s), 1.8);
    // de gewelfstenen
    o += reeks(17, i => { const a = Math.PI * (1 - i / 17), b = Math.PI * (1 - (i + 1) / 17), p = [boog(a, 260, 165), boog(a, 296, 199), boog(b, 296, 199), boog(b, 260, 165)]; return pad('M' + p.map(q => q.join(' ')).join('L') + 'Z', i > 9 ? ets('half', s) : i === 8 ? 'var(--papier-diep)' : 'var(--papier)', 1.6); });
    o += reeks(4, i => vak(84, 205 + i * 58.5, 36, 58.5, 'var(--papier)', 1.6) + vak(640, 205 + i * 58.5, 36, 58.5, ets('half', s), 1.6));
    // vuur onder het rooster
    o += `<rect x="120" y="334" width="520" height="105" fill="${ets('diep', s)}"/>`;
    const vuur = 24 + (v.oven - 140) * 0.62;
    o += reeks(11, i => { const x = 158 + i * 44, h = vuur * [0.7, 1, 0.82, 0.94][i % 4]; return pad(`M${x - 17} 424C${x - 22} ${f1(424 - h * 0.5)} ${x - 3} ${f1(424 - h * 0.6)} ${x + 3} ${f1(424 - h)}C${x + 6} ${f1(424 - h * 0.6)} ${x + 22} ${f1(424 - h * 0.45)} ${x + 16} 424Z`, 'var(--papier)', 1.6) + pad(`M${x - 6} 424q-3 ${f1(-h * 0.3)} 4 ${f1(-h * 0.5)}q8 ${f1(h * 0.2)} 4 ${f1(h * 0.5)}`, 'none', 1); });
    o += reeks(5, i => { const x = 146 + i * 97; return vak(x, 413, 82, 20, ets('half', s), 1.5, 9) + rond(x + 76, 423, 10, 'var(--papier)', 1.5) + rond(x + 76, 423, 5, 'none', 1); });
    o += pad('M84 439H676', 'none', 2);
    // het rooster en de taart
    o += vak(112, 324, 536, 9, 'var(--papier)', 1.6) + reeks(26, i => vak(126 + i * 20, 326, 8, 14, ets('diep', s), 1));
    o += `<svg x="${tx}" y="${ty}" width="${200 * T}" height="${130 * T}" viewBox="0 0 200 130" style="overflow:visible">${taart(v, s * T)}</svg>`;
    // de thermometer in de muur
    const hoek = (v.oven - 140) / 100 * 240 - 210, w = hoek * Math.PI / 180;
    o += rond(716, 118, 37, 'var(--papier)', 2) + rond(716, 118, 31, 'none', 0.8) + reeks(11, i => { const a = (i * 24 - 210) * Math.PI / 180; return pad(`M${f1(716 + Math.cos(a) * 31)} ${f1(118 + Math.sin(a) * 31)}L${f1(716 + Math.cos(a) * 25)} ${f1(118 + Math.sin(a) * 25)}`, 'none', 1.4); }) +
      pad(`M716 118L${f1(716 + Math.cos(w) * 25)} ${f1(118 + Math.sin(w) * 25)}`, 'none', 3) + rond(716, 118, 4, 'var(--inkt)');
    o += label({ x: maat + 8, y: 44, n: 2, tekst: v.suiker + ' g', naar: [tx + 24 * T, ty + (top - 4) * T], maat, aan: gekozen === 2 }) +
      label({ x: maat + 8, y: 210, n: 1, tekst: v.appels + ' st.', naar: [tx + 50 * T, ty + 99 * T], maat, aan: gekozen === 1 }) +
      label({ x: 752 - maat, y: 226, n: 3, tekst: v.oven + '°', links: true, naar: [716, 152], maat, aan: gekozen === 3 });
    svg.innerHTML = o;
  }

  /* Plaat 2: een commit, 760 bij 440 */
  function commit(svg, gekozen) {
    const s = schaalVan(svg, 760), maat = Math.max(16, 15 / s), klein = s < 0.8, tekst = klein ? 25 : 21, D = klein ? 2 : 1.5;
    const wijs = (n, x, y, naar) => label({ x, y, n, naar, maat, aan: n === gekozen });
    let o = `<rect width="760" height="440" fill="${ets('vlak', s)}"/>`;
    // de vorige foto, met de draad ernaartoe
    o += deel(5, gekozen, `<path class="draad" d="M120 214H230"/><g transform="rotate(-5 90 200)">${foto(18, 132, 158, { appels: 5, suiker: 200, oven: 180 }, s)}</g>` + rond(184, 214, 8, 'var(--accent)', D));
    // de foto: papier, beeld en bericht
    o += `<rect x="238" y="30" width="286" height="390" fill="${ets('diep', s)}"/>` + vak(226, 18, 286, 390, 'var(--papier)', D);
    o += deel(1, gekozen, vak(242, 34, 254, 236, 'var(--deelvlak)', D) + pad('M242 226H496', 'none', 1.2) + `<rect x="243" y="227" width="252" height="42" fill="${ets('half', s)}"/>` + inTaart(258, 78, 222, { appels: 5, suiker: 150, oven: 180 }, s) + reeks(3, i => pad(`M${300 + i * 60} 62q-7 -6 0 -11t0 -11`, 'none', 1.2)));
    o += deel(2, gekozen, vak(242, 286, 254, 106, 'var(--deelvlak)', 1) + `<text class="hand" x="369" y="336" text-anchor="middle" style="font-size:${klein ? 33 : 30}px">Minder suiker</text>` + pad('M262 354H476M262 374H420', 'none', 0.8));
    // het kaartje aan een touwtje
    o += pad('M500 44C540 24 600 40 634 92', 'none', D) + pad('M500 48C534 34 596 46 630 94', 'none', 0.8);
    o += `<path d="M560 142L604 92H672L742 146V420H560Z" fill="${ets('diep', s)}"/>` + pad('M548 132L594 80H670L730 132V408H548Z', 'var(--papier)', D) + rond(632, 104, 12, 'var(--papier)', D) + rond(632, 104, 6, 'var(--inkt)', 1);
    o += deel(3, gekozen, vak(562, 142, 154, 116, 'var(--deelvlak)', 1) + `<text class="vet" x="576" y="${klein ? 182 : 178}" style="font-size:${tekst}px">Anna</text>` + pad('M576 192H702', 'none', 0.8) + `<text x="576" y="226" style="font-size:${tekst}px">22 dec 2026</text>`);
    o += deel(4, gekozen, vak(562, 274, 154, 116, 'var(--deelvlak)', 1) + `<text class="code" x="639" y="326" text-anchor="middle" style="font-size:${klein ? 28 : 25}px">4e7a1c9</text>` + reeks(22, i => `<rect x="${578 + i * 5.6}" y="344" width="${[1.4, 3, 2, 1.2, 3.4][(i * 3) % 5]}" height="32" fill="var(--inkt)"/>`));
    o += wijs(1, 250, 48) + wijs(2, 250, 396) + wijs(3, 722, 152) + wijs(4, 722, 396) + wijs(5, 34, 330, [62, 278]);
    svg.innerHTML = o;
  }

  /* Plaat 3: een repository als gebouw met een kelder, 760 bij 620 */
  function repo(svg, gekozen) {
    const s = schaalVan(svg, 760), maat = Math.max(16, 15 / s), klein = s < 0.8, D = klein ? 2 : 1.6, tekst = klein ? 23 : 19, naamY = klein ? 217 : 214;
    const wijs = (n, x, y, naar) => label({ x, y, n, naar, maat, aan: n === gekozen });
    const blad = (x, y, naam, inhoud, b = 118) => `<rect x="${x + 5}" y="${y + 5}" width="${b}" height="118" fill="${ets('diep', s)}"/>` + pad(`M${x} ${y}H${x + b - 26}L${x + b} ${y + 26}V${y + 118}H${x}Z`, 'var(--deelvlak)', D) + pad(`M${x + b - 26} ${y}V${y + 26}H${x + b}Z`, ets('half', s), 1.2) + inhoud + `<text x="${x + b / 2}" y="${y + 146}" text-anchor="middle" style="font-size:${tekst}px">${naam}</text>`;
    const ladder = (x, y, h) => pad(`M${x} ${y}V${y + h}M${x + 22} ${y}V${y + h}`, 'none', 2.6) + reeks(Math.floor(h / 13), i => pad(`M${x} ${y + 8 + i * 13}h22`, 'none', 1.8));
    // aarde, en het deel boven de grond in de vorm van een map
    let o = `<rect y="296" width="760" height="324" fill="${ets('aarde', s)}"/>` + pad('M0 296H760', 'none', 2.4) + reeks(44, i => i > 2 && i < 41 ? '' : pad(`M${6 + i * 17.4} 296l-3 -9M${10 + i * 17.4} 296l2 -7`, 'none', 1));
    o += pad('M52 296V24Q52 14 62 14H236L266 44H698Q708 44 708 54V296Z', ets('half', s), 2) + pad('M66 296V66H694V296Z', 'var(--papier)', D) + `<rect x="66" y="20" width="${klein ? 142 : 112}" height="30" fill="var(--papier)" stroke="var(--inkt)"/><text class="hand" x="${klein ? 137 : 122}" y="43" text-anchor="middle" style="font-size:${klein ? 29 : 24}px">recepten</text>`;
    // de werkkamer
    o += deel(1, gekozen, `<rect x="67" y="67" width="626" height="153" fill="var(--deelvlak)"/>` + blad(282, 76, '', '') + inTaart(292, 116, 98, { appels: 5, suiker: 150, oven: 180 }, s) + blad(462, 76, '', '') + vak(474, 112, 94, 68, 'var(--papier)', 1.2) + `<rect x="474" y="112" width="94" height="14" fill="${ets('diep', s)}" stroke="var(--inkt)"/>` + pad('M484 140h44M484 152h60M484 164h34', 'none', 1.6) +
      `<text x="341" y="${naamY}" text-anchor="middle" style="font-size:${tekst}px">taart.txt</text><text x="521" y="${naamY}" text-anchor="middle" style="font-size:${tekst}px">index.html</text>`);
    o += deel(2, gekozen, blad(104, 76, '', pad('M118 114H182M118 128H206M118 142H198M118 156H206M118 170H172', 'none', 1.4) + pad('M118 98H170', 'none', 4)) + `<text x="163" y="${naamY}" text-anchor="middle" style="font-size:${tekst}px">README</text>`);
    o += vak(66, 220, 628, 10, ets('diep', s), 1.4);
    // de klaarzetplank met een camera ervoor
    o += deel(3, gekozen, `<rect x="67" y="231" width="626" height="64" fill="var(--deelvlak)"/>` + vak(180, 270, 260, 8, ets('half', s), D) + pad('M200 278V296M420 278V296', 'none', 4) + pad('M268 270L282 244H366L352 270Z', 'var(--papier)', D) + pad('M290 251H350M286 260H344', 'none', 1) +
      pad('M518 268L506 296M526 268L538 296M522 268V296', 'none', 2) + vak(500, 240, 46, 28, ets('half', s), D) + vak(478, 246, 22, 16, 'var(--papier)', D) + vak(472, 242, 7, 24, ets('diep', s), 1.2) + pad('M466 246L446 238M466 254H442M466 262L446 270', 'none', 1));
    // de kelder onder de grond
    o += vak(44, 296, 672, 300, ets('steen', s), 2);
    o += deel(4, gekozen, vak(66, 308, 628, 268, 'var(--deelvlak)', D) + `<text class="code vet" x="86" y="${klein ? 346 : 338}" style="font-size:${klein ? 30 : 24}px">.git</text>` + reeks(4, i => pad(`M${66 + i * 157} 322Q${144.5 + i * 157} 298 ${223 + i * 157} 322`, 'none', 1)));
    o += vak(66, 296, 628, 12, ets('diep', s), 1.4) + `<rect x="608" y="219" width="34" height="12" fill="var(--papier)"/><rect x="586" y="295" width="34" height="14" fill="var(--papier)"/>` + ladder(614, 206, 90) + ladder(592, 284, 88);
    const rail = (d, klas) => `<path class="${klas}" d="${d}"/>`;
    o += deel(6, gekozen, rail('M224 512C284 512 268 400 330 400H470', 'zijspoor') + foto(302, 352, 84, { appels: 8, suiker: 150, oven: 180 }, s) + foto(432, 352, 84, { appels: 8, suiker: 150, oven: 210 }, s));
    o += deel(5, gekozen, rail('M120 512H590', 'draad') + foto(82, 470, 88, { appels: 3, suiker: 200, oven: 160 }, s) + foto(208, 470, 88, { appels: 5, suiker: 200, oven: 180 }, s) + foto(368, 470, 88, { appels: 5, suiker: 200, oven: 200 }, s));
    o += deel(7, gekozen, foto(532, 470, 88, { appels: 5, suiker: 150, oven: 180 }, s) + pad('M642 560V448', 'none', 3.4) + pad('M642 450H686L674 466L686 482H642Z', 'var(--accent)', D));
    const r = maat * 0.82;
    o += wijs(1, 664, 90 + (klein ? 6 : 0), [582, 120]) + wijs(2, 92, 92) + wijs(3, 120, 264, [180, 274]) + wijs(4, 664, 338 + (klein ? 8 : 0)) + wijs(5, 82 - r * 0.2, 474) + wijs(6, 262, 372, [302, 380]) + wijs(7, 664, 540);
    svg.innerHTML = o;
  }

  /* Laptop of kast met foto's erin, 200 bij 210. n is null als de laptop stuk is; vanaf nieuw vallen ze binnen. */
  function plek(svg, soort, n, versies, nieuw) {
    const s = schaalVan(svg, 200), kast = soort === 'hub', D = s < 0.8 ? 1.8 : 1.3;
    let o = kast
      ? pad('M14 22L100 2L186 22Z', 'var(--papier)', D) + pad('M100 2L186 22H100Z', ets('half', s), D) + vak(18, 22, 164, 182, ets('half', s), D) + vak(28, 30, 144, 166, 'var(--papier)', D) + `<path d="M160 30H172V196H160Z" fill="${ets('licht', s)}"/>` + vak(28, 82, 144, 6, ets('diep', s), D) + vak(28, 138, 144, 6, ets('diep', s), D)
      : vak(18, 4, 164, 180, ets('half', s), D, 8) + vak(27, 13, 146, 162, 'var(--papier)', D, 2) + rond(100, 8.5, 1.4, 'var(--inkt)', 0.5) + pad('M2 184H198L190 204H10Z', 'var(--papier)', D) + pad('M100 184H198L190 204H100Z', ets('half', s), D) + pad('M20 191H180M17 197H183', 'none', 0.8);
    for (let i = 0; i < n; i++) o += `<g class="${i >= nieuw ? 'kom' : ''}">${foto(42 + (i % 2) * 64, (kast ? 32 : 16) + Math.floor(i / 2) * (kast ? 56 : 53), 50, versies[i], s, i + 1)}</g>`;
    if (n === null) o += pad('M18 30C40 10 70 44 96 26S150 8 182 40V120C176 150 164 128 158 112S138 104 134 140 116 176 108 146 92 104 78 122 62 172 50 150 40 108 30 126 18 132 18 120Z', 'var(--inkt)', D) + rond(66, 180, 7, 'var(--inkt)') + rond(146, 172, 9, 'var(--inkt)') + pad('M36 42Q58 32 74 44M112 36Q134 26 158 40', 'none', 2.4, 'style="stroke:var(--papier)"') + pad('M54 66L84 58L74 82L112 72L96 98L136 88', 'none', 2, 'style="stroke:var(--papier)"');
    svg.innerHTML = o;
  }

  window.Tekening = { taart, foto, oven, commit, repo, plek, ets, HOOG };
})();
