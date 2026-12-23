/* De tekeningen van deze pagina: de taart, een foto met een versie erop, en de grote doorsneden.
   Stijl: stickers. Dikke ronde lijnen, vlakke kleuren, een witte rand om wat je moet zien. git.js roept ze aan via window.Tekening. */
(function () {
  'use strict';
  const INKT = '#2b3010', WIT = '#ffffff', JIJ = '#4f8a10', ANNA = '#e2561f', GEEL = '#ffd23f', ROOD = '#e0342b', KIES = '#fff2a6';
  const reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const f1 = n => Number(n.toFixed(1));
  const pad = (d, vul = 'none', dik = 3, lijn = INKT) => `<path d="${d}" fill="${vul}" stroke="${lijn}" stroke-width="${f1(dik)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const vlek = (d, vul) => `<path d="${d}" fill="${vul}"/>`;
  const vak = (x, y, b, h, vul, dik = 3, r = 0, lijn = INKT) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(b)}" height="${f1(h)}" rx="${r}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${f1(dik)}"` : ''}/>`;
  const rond = (x, y, r, vul, dik = 3) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${vul}"${dik ? ` stroke="${INKT}" stroke-width="${dik}"` : ''}/>`;

  // de korst: hoe heter de oven, hoe donkerder
  const KORST = [[140, 250, 224, 160], [180, 238, 172, 82], [210, 196, 112, 44], [240, 112, 58, 34]];
  function korst(oven, licht = 1) {
    const i = Math.max(1, KORST.findIndex(k => oven <= k[0])), [a, b] = [KORST[i - 1], KORST[i]], t = (oven - a[0]) / (b[0] - a[0]);
    return 'rgb(' + [1, 2, 3].map(j => Math.min(255, Math.round((a[j] + (b[j] - a[j]) * t) * licht))).join(' ') + ')';
  }

  // breedte van een tekst bij lettergrootte 1, zodat het strookje eromheen past
  const meter = document.createElement('canvas').getContext('2d');
  const wijd = (t, vet) => { meter.font = `${vet} 100px Lexend, system-ui, sans-serif`; return meter.measureText(t).width / 100; };
  /* Een label met cijfer en naam. Op een telefoon valt de naam weg; die staat in de lijst onder de tekening. */
  function bordje({ x, y, n, naam = '', tekst = '', naar, maat, aan, links }) {
    const r = maat * 0.9, wn = wijd(naam, 400) * maat, wt = wijd(tekst, 700) * maat, b = wn + wt + (naam && tekst ? maat * 0.45 : 0);
    const l = links ? x - r - b - maat * 0.95 : x - r, tx = links ? l + maat * 0.6 : x + r + maat * 0.3, vet = `dy=".35em" style="font-size:${f1(maat)}px"`;
    return `<g class="bordje${aan ? ' aan' : ''}" data-cijfer="${n}">` + (naar ? `<path class="lijntje" d="M${f1(x)} ${f1(y)}L${naar.map(f1).join(' ')}"/>` + rond(naar[0], naar[1], 5, INKT, 0) : '') +
      (b ? `<rect class="strook" x="${f1(l)}" y="${f1(y - r)}" width="${f1(2 * r + b + maat * 0.95)}" height="${f1(2 * r)}" rx="${f1(r)}"/>` : '') +
      (naam ? `<text x="${f1(tx)}" y="${f1(y)}" ${vet}>${naam}</text>` : '') + (tekst ? `<text class="waarde" x="${f1(tx + (naam ? wn + maat * 0.45 : 0))}" y="${f1(y)}" ${vet}>${tekst}</text>` : '') +
      `<circle class="knop" cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}"/><text class="nr" x="${f1(x)}" y="${f1(y)}" text-anchor="middle" ${vet}>${n}</text></g>`;
  }

  /* De taart in doorsnede, in een vlak van 200 bij 130. k is het aantal beeldpunten per tekeneenheid.
     Meer appels is een hogere taart, meer suiker meer korrels, een hetere oven een donkerder korst. */
  const taartTop = appels => 62 - appels * 3.5;
  function taart({ appels, suiker, oven }, k = 1) {
    const top = taartTop(appels), groot = k > 1.1, dik = Math.min(4.5, Math.max(1.3, 1.7 / k)), bak = korst(oven), donker = korst(oven, 0.82);
    let o = `<path d="M3 ${top - 2}L28 119H172L197 ${top - 2}Z" fill="${WIT}" stroke="${WIT}" stroke-width="${groot ? 9 : 0}" stroke-linejoin="round"/>`;
    if (groot) o += pad(`M2 ${top + 22}H198L178 123H22Z`, '#7cc6d6', dik) + vlek(`M178 123L198 ${top + 22}H186L164 123Z`, '#56a6b9');
    o += pad(`M9 ${top + 6}L27 118H173L191 ${top + 6}Z`, bak, dik) + pad(`M22 ${top + 8}L36 107H164L178 ${top + 8}Z`, '#ffc966', dik * 0.7);
    // appelpartjes met rode schil: eerst de onderste laag, dan de bovenste
    for (let i = 0; i < appels; i++) {
      const laag = i >= 4 ? 1 : 0, x = 53 + (i % 4) * 31 + laag * 2, y = laag ? 72 - (appels - 4) * 1.5 : 95;
      o += `<g transform="translate(${x} ${f1(y)}) rotate(${[-14, 9, -6, 16][(i + laag) % 4]})">` + pad('M-15 -6A15 14 0 0 0 15 -6Q0 1 -15 -6Z', ROOD, dik * 0.8) + vlek('M-12.500 -4.500A12.500 9.500 0 0 0 12.500 -4.500Q0 1 -12.500 -4.500Z', '#fff6cf') + (groot ? `<ellipse cx="-2" cy="1" rx="1.900" ry="1" fill="#7a4320"/><ellipse cx="3" cy="1.200" rx="1.900" ry="1" fill="#7a4320"/>` : '') + '</g>';
    }
    // het deksel van repen deeg
    for (let i = 0; i < 7; i++) {
      const x = 5 + i * 27.4, y = top - 7 + (i % 2) * 3;
      o += vak(x, y, 26, 16, i % 2 ? donker : bak, dik, 7) + (groot ? pad(`M${f1(x + 7)} ${y + 5}h9`, 'none', 2.6, korst(oven, 1.25)) : '');
    }
    for (let i = 0; i < suiker / 6; i++) o += `<rect x="${12 + (i * 47) % 176}" y="${f1(top - 10 + (i * 7) % 11)}" width="3.6" height="3.6" rx=".8" fill="${WIT}" stroke="#a5713a" stroke-width=".6"/>`;
    if (oven >= 220) for (const x of [55, 100, 145]) o += pad(`M${x} ${top - 14}q-9 -7 0 -13t0 -12`, 'none', dik * 1.8, '#8d8a80');
    return o;
  }
  const inTaart = (x, y, b, v, k) => `<svg x="${f1(x)}" y="${f1(y)}" width="${f1(b)}" height="${f1(b * 0.65)}" viewBox="0 0 200 130" style="overflow:visible">${taart(v, k * b / 200)}</svg>`;

  /* Eén versie als foto, linksboven op (x, y). rand is de kleur van de lijst: groen voor main en jou, oranje voor Anna en een branch. */
  const HOOG = 0.98;
  function foto(x, y, b, v, k, nr = '', rand = INKT) {
    const h = b * HOOG, m = b * 0.07, dik = Math.max(1.8 / k, b * 0.022);
    return vak(x, y, b, h, WIT, dik, f1(b * 0.06), rand) + vak(x + m, y + m, b - 2 * m, b * 0.65, '#cdeef7', 0, f1(b * 0.03)) + vak(x + m, y + b * 0.58, b - 2 * m, b * 0.14, '#f0b878', 0) +
      inTaart(x + b * 0.13, y + b * 0.14, b * 0.74, v, k) + (nr ? `<text class="fotonr" x="${f1(x + b / 2)}" y="${f1(y + b * 0.92)}" text-anchor="middle" style="font-size:${f1(b * 0.21)}px">${nr}</text>` : '');
  }
  const schaalVan = (svg, breed) => (svg.getBoundingClientRect().width || breed) / breed;
  // vul(kleur) geeft het vlak van een onderdeel; een gekozen onderdeel wordt geel
  const deel = (n, gekozen, maak) => `<g class="deel" data-deel="${n}">${maak(n === gekozen ? () => KIES : kleur => kleur)}</g>`;

  /* Plaat 1: de taart in een opengewerkte oven, 760 bij 470 */
  function oven(svg, v, gekozen) {
    const s = schaalVan(svg, 760), klein = s < 0.6, maat = Math.max(17, 14.5 / s), T = 2.15, tx = 165, ty = 63, top = taartTop(v.appels);
    const boog = (a, rx, ry) => [f1(380 + Math.cos(a) * rx), f1(205 - Math.sin(a) * ry)], STEEN = ['#f58f63', '#fbb08a', '#f7a075'];
    let o = vak(0, 0, 760, 470, '#fff4d9', 0) + vak(0, 439, 760, 31, '#d9e8a8', 0) + pad('M120 439V205A260 165 0 0 1 640 205V439Z', '#fffbe9', 0);
    // vuur onder het rooster
    o += vak(120, 334, 520, 105, '#ffe08a', 0);
    const vuur = 30 + (v.oven - 140) * 0.58, vlam = (x, h, b, kleur) => vlek(`M${x - b} 424C${f1(x - b * 1.3)} ${f1(424 - h * 0.5)} ${x - 3} ${f1(424 - h * 0.6)} ${x + 3} ${f1(424 - h)}C${x + 6} ${f1(424 - h * 0.6)} ${f1(x + b * 1.3)} ${f1(424 - h * 0.45)} ${x + b} 424Z`, kleur);
    o += reeks(9, i => { const x = 166 + i * 53, h = vuur * [0.75, 1, 0.85, 0.95][i % 4]; return vlam(x, h, 24, '#ff5a2b') + vlam(x, h * 0.66, 15, '#ffa51f') + vlam(x, h * 0.36, 8, '#fff0a0'); });
    o += reeks(5, i => { const x = 142 + i * 98; return vak(x, 412, 86, 23, '#a8683a', 3, 11) + rond(x + 76, 423.5, 11, '#f3c88f', 3); });
    // de gewelfstenen, met een dikke rand
    o += reeks(13, i => { const a = Math.PI * (1 - i / 13), b = Math.PI * (1 - (i + 1) / 13), p = [boog(a, 260, 165), boog(a, 302, 203), boog(b, 302, 203), boog(b, 260, 165)]; return pad('M' + p.map(q => q.join(' ')).join('L') + 'Z', STEEN[i % 3], 3); });
    o += reeks(4, i => vak(78, 205 + i * 58.5, 42, 58.5, STEEN[(i + 1) % 3], 3) + vak(640, 205 + i * 58.5, 42, 58.5, STEEN[i % 3], 3));
    // het rooster en de taart
    o += vak(108, 326, 544, 11, '#8a979c', 3, 5);
    o += `<svg x="${tx}" y="${ty}" width="${200 * T}" height="${130 * T}" viewBox="0 0 200 130" style="overflow:visible">${taart(v, s * T)}</svg>`;
    // de thermometer in de muur
    const hoek = (v.oven - 140) / 100 * 240 - 210, w = hoek * Math.PI / 180;
    o += rond(708, 106, 40, WIT, 3.5) + reeks(11, i => { const a = (i * 24 - 210) * Math.PI / 180; return pad(`M${f1(708 + Math.cos(a) * 32)} ${f1(106 + Math.sin(a) * 32)}L${f1(708 + Math.cos(a) * 26)} ${f1(106 + Math.sin(a) * 26)}`, 'none', 3, ['#ffb21f', '#ff7a1f', ROOD][Math.floor(i / 4)]); }) +
      pad(`M708 106L${f1(708 + Math.cos(w) * 24)} ${f1(106 + Math.sin(w) * 24)}`, 'none', 5) + rond(708, 106, 5, INKT, 0);
    const N = klein ? {} : { 1: 'Appels', 2: 'Suiker', 3: 'Oven' }, x = maat * 0.9 + 8;
    svg.innerHTML = o + bordje({ x, y: 40, n: 2, naam: N[2], tekst: v.suiker + ' g', naar: [tx + 24 * T, ty + (top - 4) * T], maat, aan: gekozen === 2 }) +
      bordje({ x, y: 186, n: 1, naam: N[1], tekst: v.appels + ' st.', naar: [tx + 48 * T, ty + 95 * T], maat, aan: gekozen === 1 }) +
      bordje({ x: 752 - maat, y: 192, n: 3, naam: N[3], tekst: v.oven + '°', links: true, naar: [708, 146], maat, aan: gekozen === 3 });
  }

  /* Plaat 2: een commit, 760 bij 440 */
  function commit(svg, gekozen) {
    const s = schaalVan(svg, 760), maat = Math.max(17, 15 / s), klein = s < 0.8, tekst = klein ? 26 : 22;
    const N = klein ? [] : ['', 'De foto', 'Het bericht', 'Wie en wanneer', 'Het nummer', 'De vorige foto'];
    const wijs = (n, x, y, naar, links) => bordje({ x, y, n, naam: N[n], naar, links, maat, aan: n === gekozen });
    let o = vak(0, 0, 760, 440, '#dff2b4', 0) + rond(380, 220, 290, '#ebf8cc', 0);
    // de vorige foto, met de draad ernaartoe
    o += deel(5, gekozen, () => `<path class="draad" d="M120 214H230"/><g transform="rotate(-5 90 200)">${foto(16, 128, 164, { appels: 5, suiker: 200, oven: 180 }, s)}</g>` + rond(188, 214, 9, JIJ, 3));
    // de foto: papier, beeld en bericht
    o += vak(224, 16, 290, 396, WIT, 4, 14);
    o += deel(1, gekozen, vul => vak(242, 34, 254, 232, vul('#cdeef7'), 0, 8) + vlek('M242 214H496V258Q496 266 488 266H250Q242 266 242 258Z', '#f0b878') + inTaart(258, 78, 222, { appels: 5, suiker: 150, oven: 180 }, s));
    o += deel(2, gekozen, vul => vak(242, 282, 254, 112, vul('#fff4d9'), 0, 8) + `<text class="hand" x="369" y="334" text-anchor="middle" style="font-size:${klein ? 32 : 29}px">Minder suiker</text>` + pad('M266 356H472M266 374H410', 'none', 4, '#e3cf9d'));
    // het kaartje aan een touwtje
    o += pad('M506 46C540 24 600 40 638 100', 'none', 4, ROOD) + pad('M548 136L596 82H678L734 136V412H548Z', GEEL, 4) + rond(638, 106, 12, WIT, 3.5);
    o += deel(3, gekozen, vul => vak(562, 142, 158, 116, vul('#fffbe9'), 0, 8) + `<text class="vet" x="576" y="188" style="font-size:${tekst + 4}px">Anna</text><text x="576" y="230" style="font-size:${tekst}px">22 dec 2026</text>`);
    o += deel(4, gekozen, vul => vak(562, 270, 158, 126, vul('#fffbe9'), 0, 8) + `<text class="code" x="641" y="318" text-anchor="middle" style="font-size:${klein ? 29 : 27}px">4e7a1c9</text>` + reeks(18, i => vak(578 + i * 7, 338, [2, 4, 3, 2, 5][(i * 3) % 5], 40, INKT, 0)));
    const r = klein ? maat * 0.4 : 0;
    svg.innerHTML = o + wijs(1, 250 + r, 48 + r) + wijs(2, 250 + r, 398 - r) + wijs(3, 722 - r, klein ? 160 : 92, null, true) + wijs(4, 722 - r, klein ? 376 : 414, null, true) + wijs(5, 32 + r, 344, [72, 282]);
  }

  /* Plaat 3: een repository als map met een kelder, 760 bij 620 */
  function repo(svg, gekozen) {
    const s = schaalVan(svg, 760), maat = Math.max(17, 15 / s), klein = s < 0.8, tekst = klein ? 23 : 19, naamY = klein ? 215 : 213;
    const wijs = (n, x, y, naar, links) => bordje({ x, y, n, naar, links, maat, aan: n === gekozen });
    const blad = (x, y, kleur, inhoud, b = 118) => pad(`M${x} ${y}H${x + b - 26}L${x + b} ${y + 26}V${y + 118}H${x}Z`, WIT, 3) + pad(`M${x + b - 26} ${y}V${y + 26}H${x + b}Z`, kleur, 3) + inhoud;
    const onder = (x, naam) => `<text x="${x}" y="${naamY}" text-anchor="middle" style="font-size:${tekst}px">${naam}</text>`;
    const ladder = (x, y, h) => pad(`M${x} ${y}V${y + h}M${x + 22} ${y}V${y + h}`, 'none', 5, '#a8683a') + reeks(Math.floor(h / 15), i => pad(`M${x} ${y + 9 + i * 15}h22`, 'none', 4, '#a8683a'));
    // aarde met gras, en het deel boven de grond in de vorm van een gele map
    let o = vak(0, 0, 760, 298, '#d5f0f7', 0) + vak(0, 296, 760, 324, '#dba876', 0) + vak(0, 290, 760, 18, '#8cc63f', 0);
    o += pad('M46 296V24Q46 12 58 12H240L268 42H702Q714 42 714 54V296Z', GEEL, 4) + `<text class="hand" x="${klein ? 146 : 134}" y="44" text-anchor="middle" style="font-size:${klein ? 29 : 25}px">recepten</text>`;
    // de werkkamer
    o += deel(1, gekozen, vul => vak(66, 66, 628, 158, vul('#fffbe9'), 3) + blad(282, 76, '#f5b06a', inTaart(292, 112, 98, { appels: 5, suiker: 150, oven: 180 }, s)) + blad(462, 76, '#7cc6d6', vak(474, 112, 94, 70, '#cdeef7', 3, 4) + vak(474, 112, 94, 16, '#3aa0bd', 3, 4) + pad('M486 143h40M486 156h62M486 169h34', 'none', 4, '#3aa0bd')) + onder(341, 'taart.txt') + onder(521, 'index.html'));
    o += deel(2, gekozen, vul => vak(94, 70, 138, 152, vul('#fffbe9'), 0, 6) + blad(104, 76, '#b7dc5c', pad('M120 118H182M120 134H206M120 150H198M120 166H206M120 182H172', 'none', 4, '#b9c39a') + pad('M120 98H168', 'none', 8, JIJ)) + onder(163, 'README'));
    // de klaarzetplank met een camera ervoor
    o += deel(3, gekozen, vul => vak(66, 224, 628, 72, vul('#ffe3c4'), 3) + vak(180, 268, 270, 11, '#e88a3a', 3, 4) + pad('M204 280V295M426 280V295', 'none', 6, '#a8683a') + pad('M262 267L280 238H372L354 267Z', WIT, 3) + pad('M292 247H354M286 257H346', 'none', 3, '#f5b06a') +
      pad('M524 268L510 294M524 268L540 294', 'none', 5) + vak(500, 236, 52, 34, '#5a6b9c', 3, 6) + rond(494, 253, 13, '#cdeef7', 3.5) + vak(514, 229, 18, 8, ROOD, 3, 2));
    // de kelder onder de grond
    o += deel(4, gekozen, vul => vak(46, 298, 668, 300, '#b5bcae', 4, 6) + vak(66, 312, 628, 268, vul('#f4f9e3'), 3) + `<text class="code vet" x="86" y="${klein ? 349 : 343}" style="font-size:${klein ? 31 : 26}px">.git</text>`);
    o += vak(606, 220, 38, 9, '#fffbe9', 0) + vak(584, 293, 38, 20, '#fffbe9', 0) + ladder(614, 202, 92) + ladder(592, 280, 100);
    const rail = (d, klas) => `<path class="${klas}" d="${d}"/>`, F = (x, y, b, v, k) => foto(x, y, b, v, s, '', k);
    o += deel(6, gekozen, vul => rail('M224 512C284 512 268 400 330 400H470', 'zijspoor') + F(302, 354, 86, { appels: 8, suiker: 150, oven: 180 }, ANNA) + F(432, 354, 86, { appels: 8, suiker: 150, oven: 210 }, ANNA));
    o += deel(5, gekozen, vul => rail('M120 514H590', 'draad') + F(82, 470, 90, { appels: 3, suiker: 200, oven: 160 }, JIJ) + F(208, 470, 90, { appels: 5, suiker: 200, oven: 180 }, JIJ) + F(368, 470, 90, { appels: 5, suiker: 200, oven: 200 }, JIJ));
    o += deel(7, gekozen, vul => F(530, 470, 90, { appels: 5, suiker: 150, oven: 180 }, JIJ) + pad('M640 562V444', 'none', 6) + pad('M640 446H690L676 463L690 480H640Z', ROOD, 3));
    const N = klein ? 0 : 1;
    const met = (n, naam, x, y, naar, links) => bordje({ x, y, n, naam: N ? naam : '', naar, links, maat, aan: n === gekozen });
    svg.innerHTML = o + met(1, 'Je werkmap', 676 - maat * 0.3, 54 + maat * 0.4, null, true) + met(2, '', 96, 88) + met(3, 'Klaarzetplank', 88, klein ? 256 : 246) + met(4, 'De kelder', N ? 176 : 206, N ? 334 : 344) + met(5, N ? 'Commits op main' : '', 88, N ? 446 : 462) + met(6, N ? 'Een branch' : '', N ? 372 : 278, N ? 336 : 372) + met(7, N ? 'Je bent hier' : '', 676, N ? 420 : 412, [642, 450], true);
  }

  /* Laptop of kast met foto's erin, 200 bij 210. n is null als de laptop stuk is; vanaf nieuw vallen ze binnen. */
  function plek(svg, soort, n, versies, nieuw) {
    const s = schaalVan(svg, 200), kast = soort === 'hub', D = s < 0.8 ? 3 : 2.4, kleur = soort === 'anna' ? ANNA : JIJ;
    let o = kast
      ? pad('M12 24L100 3L188 24Z', '#8f7fe0', D) + vak(18, 24, 164, 180, '#b9adf2', D, 4) + vak(29, 33, 142, 162, '#f6f3ff', D) + vak(29, 86, 142, 7, '#8f7fe0', D) + vak(29, 142, 142, 7, '#8f7fe0', D)
      : vak(18, 4, 164, 182, kleur, D, 11) + vak(28, 14, 144, 162, '#f1fbff', D, 4) + pad('M2 186H198L190 205H10Z', '#dfe5dc', D) + pad('M82 192h36', 'none', 4, '#98a292');
    for (let i = 0; i < n; i++) o += `<g class="${i >= nieuw ? 'kom' : ''}">${foto(42 + (i % 2) * 64, (kast ? 36 : 17) + Math.floor(i / 2) * (kast ? 56 : 53), 48, versies[i], s, i + 1)}</g>`;
    if (n === null) o += pad('M18 30C40 10 70 44 96 26S150 8 182 40V120C176 150 164 128 158 112S138 104 134 140 116 176 108 146 92 104 78 122 62 172 50 150 40 108 30 126 18 132 18 120Z', '#8b5230', D) + rond(66, 180, 7, '#8b5230', D) + rond(146, 172, 9, '#8b5230', D) + pad('M36 42Q58 32 74 44M112 36Q134 26 158 40', 'none', 5, '#bd8558') + pad('M54 66L84 58L74 82L112 72L96 98L136 88', 'none', 4, GEEL);
    svg.innerHTML = o;
  }

  window.Tekening = { taart, foto, oven, commit, repo, plek, HOOG, JIJ, ANNA };
})();
