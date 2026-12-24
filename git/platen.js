/* De tekeningen van deze pagina: de taart, een foto met een versie erop, en de werktafel waarop alles gebeurt.
   Stijl: stickers. Dikke ronde lijnen, vlakke kleuren, een witte rand om wat je moet zien. verhaal.js roept ze aan via window.Tekening. */
(function () {
  'use strict';
  const INKT = '#2b3010', WIT = '#ffffff', JIJ = '#4f8a10', ANNA = '#e2561f', GEEL = '#ffd23f', ROOD = '#e0342b', KIES = '#fff2a6';
  const { reeks, f1 } = window.Helder;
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
    // veel te veel suiker: een berg die eraf glijdt
    if (suiker > 300) o += pad(`M-14 ${top + 20}Q4 ${top - 4} 30 ${top - 26}Q66 ${top - 78} 100 ${top - 72}Q138 ${top - 80} 168 ${top - 28}Q196 ${top - 6} 214 ${top + 22}Q196 ${top + 10} 180 ${top + 12}Q160 ${top + 26} 142 ${top + 8}Q100 ${top + 18} 62 ${top + 6}Q40 ${top + 24} 20 ${top + 10}Q2 ${top + 8} -14 ${top + 20}Z`, WIT, dik) + reeks(26, i => `<rect x="${24 + (i * 53) % 150}" y="${f1(top - 34 + (i * 19) % 34)}" width="4" height="4" rx=".8" fill="#d9e3ea"/>`);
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

  /* De werktafel, 760 bij 520. Boven staat wat je ziet: laptops en later GitHub. Onder kijk je in de map op je laptop.
     w: { dag, taart, stuk, bestanden, open, kelder, fotos, tak, hub, anna, kijk, gezet, terug } */
  function tafel(svg, w) {
    const s = schaalVan(svg, 760), klein = s < 0.7, letter = klein ? 25 : 17, D = 4;
    const tekst = (x, y, t, extra = '', anker = 'middle') => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anker}" style="font-size:${letter}px" ${extra}>${t}</text>`;
    const beeld = c => ({ appels: c.appels, suiker: c.suiker, oven: c.oven });
    let o = vak(0, 0, 760, 262, '#fff4d9', 0) + reeks(10, i => vak(i * 80, 0, 40, 262, '#ffeec6', 0));
    // laptop: soort bepaalt de kleur, inhoud is wat er op het scherm staat
    const laptop = (x, b, kleur, inhoud) => { const h = b * 0.68, y = 236 - h; return vak(x, y, b, h, kleur, D, 14) + vak(x + 11, y + 11, b - 22, h - 20, '#f1fbff', 3, 6) + inhoud(x + 11, y + 11, b - 22, h - 20) + pad(`M${x - 16} 236H${x + b + 16}L${x + b + 6} 252H${x - 6}Z`, '#dfe5dc', D); };
    const blad = (x, y, b, h, c) => vak(x + b * 0.06, y + h * 0.1, b * 0.4, h * 0.07, INKT, 0, 3) + reeks(5, i => vak(x + b * 0.06, y + h * (0.27 + i * 0.13), b * [0.36, 0.42, 0.3, 0.38, 0.26][i], h * 0.05, '#a9b88a', 0, 2)) + vak(x + b * 0.52, y + h * 0.1, b * 0.43, h * 0.78, '#cdeef7', 0, 6) + inTaart(x + b * 0.55, y + h * 0.26, b * 0.37, beeld(c), s);
    // kalender: hoe lang nog tot vrijdag
    o += vak(312, 22, 84, 80, WIT, D, 8) + vak(312, 22, 84, 24, ROOD, D, 8) + `<text x="354" y="86" text-anchor="middle" style="font-size:34px;font-weight:700">${w.dag}</text>`;
    // naast je laptop: een taart op een standaard, tot GitHub er staat
    if (!w.hub) o += pad('M560 250L574 214H606L620 250Z', '#8fd0de', D) + pad('M488 214H692L678 228H502Z', '#b7e4ee', D) + inTaart(500, 96, 180, beeld(w.taart), s);
    o += laptop(34, 236, JIJ, (x, y, b, h) => w.stuk ? '' : blad(x, y, b, h, w.taart));
    if (w.stuk) o += pad('M40 92C62 70 92 104 128 82S210 66 266 96V170C258 208 238 188 230 166S204 160 198 194 176 230 166 198 144 150 128 170 112 222 98 200 86 152 70 168 46 186 40 160Z', '#8b5230', D) + pad('M66 104Q92 92 112 106M176 98Q206 88 236 104', 'none', 6, '#bd8558') + pad('M150 116L128 142H150L134 168', 'none', 6, GEEL);
    // de kop koffie, omgevallen of niet
    o += w.stuk ? `<g transform="translate(330 232) rotate(-98)">${vak(-18, -22, 36, 42, WIT, D, 6)}</g>` + pad('M296 246Q268 238 262 246T216 250H300Z', '#8b5230', 3)
      : vak(312, 208, 36, 40, WIT, D, 7) + pad('M348 216q16 2 14 13t-16 9', 'none', 5) + vak(318, 213, 24, 6, '#8b5230', 0, 3) + (w.koffie ? pad('M322 200q-7 -8 0 -15t0 -14M338 200q-7 -8 0 -15t0 -14', 'none', 5, '#b9a58a') : '');
    if (w.hub) {
      const n = w.hub.length, rij = w.hub.slice(-6);
      o += pad('M416 60L508 24L600 60Z', '#8f7fe0', D) + vak(424, 60, 168, 190, '#b9adf2', D, 5) + vak(435, 70, 146, 170, '#f6f3ff', 3) + vak(435, 122, 146, 7, '#8f7fe0', 0) + vak(435, 180, 146, 7, '#8f7fe0', 0);
      if (!klein) o += tekst(508, 53, 'GitHub', 'font-weight="700"');
      o += rij.map((c, i) => `<g class="${w.vers && i >= rij.length - w.vers ? 'kom' : ''}">` + foto(444 + (i % 3) * 45, 78 + Math.floor(i / 3) * 57, 39, beeld(c), s, '', c.van === 'anna' ? ANNA : JIJ) + '</g>').join('') + tekst(508, 218, n === 1 ? '1 commit' : n + ' commits', 'font-weight="700"');
    }
    if (w.anna) o += laptop(628, 108, '#f0743c', (x, y, b, h) => inTaart(x + b * 0.14, y + h * 0.22, b * 0.72, beeld(w.anna), s)) + tekst(682, 150, 'Anna', 'font-weight="700"');
    // het tafelblad, met de map op je laptop eronder in doorsnede
    o += vak(0, 250, 760, 20, '#d98b45', 0) + pad('M0 250H760M0 270H760', 'none', D) + vak(0, 272, 760, 248, '#d9efb0', 0);
    o += pad('M20 514V296Q20 284 32 284H232L256 306H728Q740 306 740 318V514Z', w.stuk ? '#c9c4b4' : GEEL, D) + tekst(klein ? 130 : 120, 304, 'appeltaart', 'font-weight="700"');
    if (w.stuk) o += vak(38, 324, 684, 176, '#efece3', 3, 6) + tekst(380, 422, 'leeg', 'font-weight="700"');
    else if (!w.kelder) {
      const f = w.bestanden, b = 118, stap = Math.min(166, 660 / f.length), x0 = 380 - stap * f.length / 2 + (stap - b) / 2;
      o += vak(38, 324, 684, 176, '#fffbe9', 3, 6) + f.map((d, i) => { const x = x0 + i * stap; return `<g data-bestand="${i}" class="deel">` + pad(`M${f1(x)} 334H${f1(x + b - 24)}L${f1(x + b)} 358V446H${f1(x)}Z`, w.open === i ? KIES : WIT, D) + pad(`M${f1(x + b - 24)} 334V358H${f1(x + b)}Z`, '#f5b06a', 3) + inTaart(x + 14, 370, b - 28, beeld(d.doc), s) + (d.kort || [d.naam]).map((r, j) => tekst(x + b / 2, 468 + j * (letter + 1), r)).join('') + '</g>'; }).join('');
    } else {
      // bovenin je bestand van nu, daaronder de kelder met alle foto's aan een draad
      const b = 74, max = 7, alle = w.fotos, van = Math.min(Math.max(0, alle.length - max), w.kijk ?? 99), rij = alle.slice(van, van + max), stap = 92, x0 = 60;
      // een foto van een zijspoor ligt hoger dan main
      const ligt = i => rij[i + 1]?.ouders[1] === van + i ? 333 : 419, main = 419 + b * 0.42;
      o += vak(38, 324, 684, 176, '#f4f9e3', 3, 6) + `<text class="code" x="56" y="${klein ? 356 : 350}" style="font-size:${klein ? 28 : 22}px">.git</text>`;
      const px = i => x0 + i * stap;
      const midden = i => [px(i) + b / 2, ligt(i) + b * 0.42];
      if (rij.length > 1) o += `<path class="draad" d="M${midden(0)[0]} ${main}H${midden(rij.length - 1)[0]}"/>`;
      if (w.tak) { const start = midden(rij.length - 2), eind = [start[0] + stap, 364]; o += `<path class="zijspoor" d="M${start.join(' ')}C${start[0] + 50} ${start[1]} ${start[0] + 20} ${eind[1]} ${eind.join(' ')}"/>`; }
      // elke samenvoeging: van de ouder van de aftakking, via de aftakking, naar de nieuwe commit
      else rij.forEach((c, i) => { if (c.ouders.length < 2 || !i) return; const h = 364, top = midden(i - 1), r = midden(i), j = rij[i - 1].ouders[0] - van, l = midden(Math.max(0, j)); o += `<path class="zijspoor" d="${j < 0 ? `M${top[0]} ${h}` : `M${l.join(' ')}C${l[0] + 46} ${l[1]} ${l[0] + 30} ${h} ${l[0] + 92} ${h}H${top[0]}`}C${top[0] + 60} ${h} ${r[0] - 40} ${r[1]} ${r.join(' ')}"/>`; });
      o += rij.map((c, i) => `<g class="deel${w.vers && i >= rij.length - w.vers ? ' kom' : ''}" data-foto="${van + i}">` + (w.kijk === van + i ? vak(px(i) - 7, ligt(i) - 7, b + 14, b * HOOG + 14, GEEL, 0, 9) : '') + foto(px(i), ligt(i), b, beeld(c), s, klein ? '' : van + i + 1, c.van === 'anna' ? ANNA : JIJ) + '</g>').join('');
      if (w.tak) { const x = px(rij.length - 1); o += `<g class="kom">${foto(x, 333, b, beeld(w.tak), s, '', ANNA)}</g>` + tekst(x + b + (x > 480 ? -b - 12 : 12), x > 480 ? 350 : 376, 'branch van Anna', '', x > 480 ? 'end' : 'start'); }
      if (!rij.length) o += tekst(380, 440, 'nog geen commits');
      if (van && !klein) o += tekst(56, 374, `en nog ${van}`, '', 'start');
    }
    svg.innerHTML = o;
  }

  window.Tekening = { taart, foto, tafel, HOOG };
})();
