/* Tekent het opengewerkte huis bovenaan. De lucht en de stroom veranderen per uur, het huis zelf blijft staan. */
(function () {
  'use strict';
  const { pad, vak, rond, doos, label, dobbel, donker } = window.Plaat;
  const GROND = 470, H = 590;
  const P = 'var(--papier)', LICHT = 'url(#ets-licht)', HALF = 'url(#ets-half)', DIEP = 'url(#ets-diep)', STEEN = 'url(#ets-steen)';

  // Op een telefoon staan mast, huis en schuur dichter bij elkaar, zodat alles groot genoeg blijft.
  const RUIM = { b: 1180, mast: 130, huis: 330, schuur: 880, boom: 1100 }, SMAL = { b: 730, mast: 44, huis: 118, schuur: 580, boom: 0 };

  /* Een kamer met diepte: achterwand, twee zijwanden, vloer met planken en plafond. */
  function kamer(x, y, b, h) {
    const l = x + 20, r = x + b - 20, t = y + 10, o = y + h - 20, u = y + h;
    let s = pad(`M${x} ${y}H${x + b}L${r} ${t}H${l}Z`, HALF, 1) + pad(`M${x} ${y}L${l} ${t}V${o}L${x} ${u}Z`, LICHT, 1) + pad(`M${x + b} ${y}L${r} ${t}V${o}L${x + b} ${u}Z`, HALF, 1) + vak(l, t, r - l, o - t, P, 1);
    s += pad(`M${x} ${u}L${l} ${o}H${r}L${x + b} ${u}Z`, P, 1);
    for (let i = 1; i < 9; i++) s += pad(`M${x + b * i / 9} ${u}L${l + (r - l) * i / 9} ${o}`, 'none', 0.7);
    return s + pad(`M${l} ${o - 5}H${r}`, 'none', 0.7);
  }
  const raam = (x, y, b, h) => vak(x, y, b, h, 'url(#ets-vlak)', 1.6) + pad(`M${x + b / 2} ${y}v${h}M${x} ${y + h * 0.4}h${b}`, 'none', 1.6) +
    pad(`M${x - 8} ${y - 4}h${b + 16}`, 'none', 2.2) + [-7, b - 5].map(d => pad(`M${x + d} ${y - 3}q5 ${h / 2} 0 ${h + 8}h12q-5 ${-h / 2} 0 ${-h - 8}Z`, P, 1) + pad(`M${x + d + 4} ${y}q5 ${h / 2} 0 ${h + 4}M${x + d + 8} ${y}q3 ${h / 2} 0 ${h + 4}`, 'none', 0.6)).join('');
  const hanglamp = (x, y) => pad(`M${x} ${y}v16`, 'none', 1.2) + pad(`M${x - 12} ${y + 28}q2 -12 12 -12t12 12Z`, HALF, 1.3) + rond(x, y + 30, 4, P, 1.2);

  function mast(x) {
    const breed = y => 7 + (y - 150) / (GROND - 150) * 27, stap = [150, 186, 224, 266, 314, 372, GROND];
    let d = `M${x - 7} 150L${x - 34} ${GROND}M${x + 7} 150L${x + 34} ${GROND}M${x - 7} 150L${x} 122L${x + 7} 150Z`;
    for (let i = 0; i < stap.length - 1; i++) { const a = stap[i], b = stap[i + 1], p = breed(a), q = breed(b); d += `M${x - p} ${a}H${x + p}L${x - q} ${b}M${x - p} ${a}L${x + q} ${b}`; }
    [[162, 40], [206, 40]].forEach(([y, a]) => { d += `M${x - a} ${y}H${x + a}M${x - a} ${y}L${x} ${y - 16}L${x + a} ${y}`; });
    const isolator = [162, 206].map(y => [-38, 38].map(a => pad(`M${x + a} ${y}v14`, 'none', 4.5, 'stroke-dasharray="1.5 3.5" stroke-linecap="butt"')).join('')).join('');
    return `<path d="${d}" fill="none" stroke="${P}" stroke-width="6"/>` + pad(d, 'none', 1.7) + isolator + vak(x - 42, GROND - 5, 16, 14, LICHT) + vak(x + 26, GROND - 5, 16, 14, LICHT);
  }
  function draden(x, eind) {
    const d = [176, 220].map(y => `M-10 ${y - 14}Q${(x - 48) / 2} ${y + 8} ${x - 38} ${y}M${x - 38} ${y}Q${x} ${y + 9} ${x + 38} ${y}Q${(x + eind) / 2} ${y + 74} ${eind} ${y - 6}`).join('');
    return `<path d="${d}" fill="none" stroke="${P}" stroke-width="4.5"/>` + pad(d, 'none', 1.1);
  }

  function boom(x, blad) {
    const rnd = dobbel(41); let s = '';
    const tak = (x0, y0, hoek, l, dik) => {
      const x1 = x0 + Math.cos(hoek) * l, y1 = y0 + Math.sin(hoek) * l;
      s += pad(`M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}`, 'none', dik);
      if (dik > 0.9) for (const k of [-1, 1]) tak(x1, y1, hoek + k * (0.28 + rnd() * 0.25), l * (0.56 + rnd() * 0.14), dik * 0.62);
    };
    tak(x, GROND, -Math.PI / 2, 84, 11);
    if (!blad) return s;
    let kroon = '';
    [[0, 0, 62], [-34, 34, 40], [34, 30, 42], [-20, -34, 40], [22, -30, 40]].forEach(([a, b, r]) => { kroon += `<circle cx="${x + a}" cy="${292 + b}" r="${r}" fill="${P}"/>`; });
    for (let i = 0; i < 230; i++) {
      const h = rnd() * 6.283, r = Math.sqrt(rnd()), a = Math.cos(h) * r * 74, b = Math.sin(h) * r * 72;
      // rechtsonder ligt in de schaduw: daar staan dubbele blaadjes
      const X = (x + a).toFixed(1), Y = (292 + b).toFixed(1), schaduw = a + b > 42;
      kroon += pad(`M${X} ${Y}q4 -6 8 0q5 -4 7 2${schaduw ? `M${X} ${+Y + 3}q4 -6 8 0q5 -4 7 2M${X} ${+Y + 6}q5 -5 12 1` : ''}`, 'none', schaduw ? 1.2 : 0.8);
    }
    return s + kroon;
  }

  function woning(x) {
    let s = `<g transform="translate(${x})">`;
    // fundering en muren in doorsnede
    s += pad('M-8 476H18V520H28V534H-18V520H-8Z', STEEN, 1.6) + pad('M422 476H448V520H458V534H412V520H422Z', STEEN, 1.6);
    s += pad('M220 82L440 246H0Z', P, 1.2); // zolder
    for (let i = 0; i < 5; i++) { const a = 62 + i * 34; s += pad(`M${a} 240V${246 - a * 0.7}M${440 - a} 240V${246 - a * 0.7}`, 'none', 0.8) + pad(`M${a + 5} 240V${242 - a * 0.7}M${435 - a} 240V${242 - a * 0.7}`, 'none', 0.8); }
    s += pad('M128 158H312V167H128Z', LICHT, 1.3);
    s += doos(300, 212, 40, 24, 16) + pad('M320 212v24M312 218h16', 'none', 1) + doos(312, 194, 28, 18, 12, LICHT) + pad('M92 236v-24q0 -8 8 -8h30q8 0 8 8v24Z', P) + pad('M92 216h46M110 204v32M120 204v32', 'none', 1);
    s += kamer(14, 248, 172, 102) + kamer(254, 248, 172, 102) + kamer(14, 362, 172, 102) + kamer(254, 362, 172, 102);
    s += vak(192, 248, 56, 102, P, 1) + vak(192, 362, 56, 102, P, 1) + vak(202, 270, 36, 80, LICHT, 1.3) + pad('M208 276h24v30h-24ZM208 312h24v32h-24Z', P, 1) + rond(233, 310, 2, P, 1);
    s += vak(0, 246, 14, 224, STEEN, 1.8) + vak(426, 246, 14, 224, STEEN, 1.8) + vak(186, 248, 6, 216, DIEP, 1) + vak(248, 248, 6, 216, DIEP, 1);
    for (const y of [237, 350]) { s += vak(0, y, 440, 11, P, 1.8); for (let i = 0; i < 18; i++) s += vak(10 + i * 24, y + 2, 10, 7, HALF, 0.8); }
    s += vak(-8, 464, 456, 13, 'url(#ets-zand)', 1.8);

    // slaapkamer
    s += raam(116, 270, 36, 34) + hanglamp(74, 257) + vak(43, 284, 7, 58, HALF) + doos(48, 318, 104, 20, 18) + pad('M50 318q-2 -14 10 -13h20q8 1 7 13Z', P) + pad('M88 318q6 -9 16 -8h56v20h-6v8h-66Z', P) + pad('M96 318l-4 18M108 312l-3 24M122 311v25M138 311l2 24', 'none', 0.8) + pad('M50 338v7M150 338v7', 'none', 3);
    // badkamer: wasmachine en bad
    s += doos(270, 296, 42, 46, 14) + rond(291, 323, 14, HALF, 1.8) + rond(291, 323, 8.5, P, 1.1) + pad('M270 305h42M275 301h12', 'none', 1) + rond(304, 301, 2, P, 1);
    s += pad('M326 312H414Q413 338 396 339H344Q328 338 326 312Z', P, 1.6) + pad('M340 336Q330 330 329 316M398 336q9 -6 11 -20M390 337q12 -6 14 -20M382 337q14 -6 17 -20', 'none', 0.8) + pad('M322 312H418', 'none', 3) + pad('M344 339l-4 7M396 339l4 7M408 312v-16q0 -6 -8 -6v5', 'none', 2) + rond(362, 280, 13, 'url(#ets-licht)', 1.6);
    // woonkamer
    s += hanglamp(108, 371) + vak(60, 384, 38, 27, P, 2) + pad('M63 405l9 -11l7 7l6 -9l10 13', LICHT, 1) + pad('M50 428q0 -13 12 -13h68q12 0 12 13v12H50Z', LICHT) + pad('M96 415v22', 'none', 1) + pad('M42 432q0 -8 8 -8t8 8v6h76v-6q0 -8 8 -8t8 8v22H42Z', P) + pad('M58 438h76M58 445h76M134 438v14', 'none', 0.9) + pad('M48 454v5M144 454v5', 'none', 3);
    s += pad('M164 459l-2 -13h14l-2 13Z', HALF) + pad('M169 446q-14 -14 -11 -28q10 8 11 28q-2 -22 6 -34q6 14 -6 34q2 -14 14 -18q0 12 -14 18', P, 1);
    // keuken: fornuis en koelkast
    s += pad('M288 372h22v12l12 12h-46l12 -12Z', P) + pad('M300 372h10v12l12 12h-12Z', HALF, 0.8) + doos(268, 424, 62, 32, 14) + vak(275, 434, 30, 17, DIEP) + pad('M275 430h30', 'none', 2) + rond(314, 432, 2.4) + rond(322, 432, 2.4) + pad('M282 415h24v-10h-24ZM306 407h13', HALF, 1.4) + pad('M284 401q3 -5 0 -9M294 401q3 -5 0 -9', 'none', 0.8);
    s += doos(372, 390, 36, 66, 14) + pad('M372 412h36M378 397v9M378 418v14', 'none', 1.6);
    // meterkast
    s += vak(203, 392, 34, 66, P, 1.8) + rond(220, 408, 10, P, 1.5) + pad('M220 408l5 -5M213 404l1 1M220 400v2M227 412h-2', 'none', 1.1) + [0, 1, 2, 3].map(i => vak(207 + i * 7, 426, 5, 10, i % 2 ? HALF : P, 0.9)).join('') + pad('M207 444h26M207 449h26', 'none', 0.8);

    // dak in doorsnede: beschot, isolatie en pannen
    s += pad('M-28 252L220 66L468 252L456 262L220 84L-16 262Z', HALF, 1.8);
    for (let i = 0; i < 24; i++) { const a = 220 + i * 10.3, b = 66 + i * 7.73; s += pad(`M${a.toFixed(1)} ${(b - 5).toFixed(1)}l11 8.2l-3 5`, P, 1.2); }
    s += pad('M212 62q8 -9 16 0l3 7h-22Z', P, 1.6);
    s += vak(322, 62, 30, 78, STEEN, 1.6) + pad('M318 62h38v-7h-38Z', P, 1.6) + pad('M327 55v-9h8v9M340 55v-9h8v9', P, 1.4);
    s += pad('M322 143l30 22v-20h-30Z', HALF, 0.1);
    // panelen op de linkerkant
    s += '<g transform="translate(-6 222) rotate(-36.9)">' + [0, 1, 2, 3].map(i => pad(`M${6 + i * 62} 0v10M${50 + i * 62} 0v10`, 'none', 2) + vak(i * 62, -11, 58, 12, DIEP, 1.8) + pad(`M${i * 62 + 14.5} -11v12M${i * 62 + 29} -11v12M${i * 62 + 43.5} -11v12`, 'none', 2)).join('') + '</g>';
    // omvormer op zolder
    s += doos(198, 176, 42, 46, 10) + pad('M204 184h30v14h-30Z', P, 1) + pad('M207 191q6 -9 12 0t12 0', 'none', 1.6) + pad('M206 206v10M212 206v10M218 206v10M224 206v10M230 206v10', 'none', 1.2);
    return s + '</g>';
  }

  function schuur(x, grootte) {
    let s = `<g transform="translate(${x})">` + pad('M-2 476H12V506H-2ZM128 476H142V506H128Z', STEEN, 1.5);
    s += pad('M8 330L70 296L132 330V464H8Z', P, 1.4);
    for (let i = 1; i < 9; i++) s += pad(`M${8 + i * 13.8} ${330 - Math.min(i, 9 - i) * 7.2}V452`, 'none', 0.7);
    s += pad('M0 464L16 450H124L140 464Z', LICHT, 1) + vak(0, 328, 9, 136, HALF, 1.6) + vak(131, 328, 9, 136, HALF, 1.6) + vak(-4, 464, 148, 13, 'url(#ets-zand)', 1.8);
    s += pad('M-18 332L70 282L158 332L152 340L70 294L-12 340Z', HALF, 1.7) + pad('M18 350v78M13 350h10M13 350v-12M18 350v-12M23 350v-12', 'none', 1.8);
    if (grootte) s += doos(38, 358, 62, 92, 16) + vak(43, 364, 52, 80, P, 1.1) + pad('M44 450v5M94 450v5', 'none', 4);
    return s + '</g>';
  }

  /* De lucht als gravure: hoe donkerder, hoe dikker de lijnen. Op donker papier andersom. */
  function lucht(b, uur, op, onder, grijs, boomVrij) {
    const t = uur + 0.5, d = Math.min(t - op, onder - t);
    const zwart = d <= -1.5 ? 1 : d < 1.5 ? 0.12 + 0.88 * (1.5 - d) / 3 : 0.1, nacht = d <= 0;
    let s = '', lijn = '';
    for (let y = 6; y < GROND; y += 6.5) {
      const hoogte = 1 - y / GROND; let k = nacht ? zwart * (0.55 + 0.45 * hoogte) : zwart * (0.3 + hoogte) + (grijs ? 0.16 : 0);
      if (donker()) k = nacht ? 0.05 + 0.1 * (1 - hoogte) : 0.16 + 0.3 * hoogte;
      lijn += `<path d="M0 ${y}H${b}" stroke-width="${Math.min(4.7, 0.25 + k * 4.6).toFixed(2)}"/>`;
    }
    s += `<g stroke="var(--inkt)" fill="none">${lijn}</g>`;
    if (!nacht) {
      const f = (t - op) / (onder - op), zx = 50 + f * (b - 100), zy = 215 - Math.sin(Math.PI * f) * 145;
      let straal = '';
      if (!grijs) for (let i = 0; i < 64; i++) { const h = i / 64 * 6.2832, r1 = 38, r2 = i % 4 === 0 ? 92 : i % 2 ? 58 : 74; straal += `M${(zx + Math.cos(h) * r1).toFixed(1)} ${(zy + Math.sin(h) * r1).toFixed(1)}L${(zx + Math.cos(h) * r2).toFixed(1)} ${(zy + Math.sin(h) * r2).toFixed(1)}`; }
      s += (grijs ? '' : `<circle cx="${zx}" cy="${zy}" r="96" fill="${P}"/>`) + pad(straal, 'none', 1.3) + rond(zx, zy, 30, P, 2) + (grijs ? '' : pad(`M${zx + 8} ${zy + 25}a27 27 0 0 0 18 -20M${zx + 3} ${zy + 21}a22 22 0 0 0 18 -20M${zx} ${zy + 16}a16 16 0 0 0 14 -15`, 'none', 1));
    } else {
      const wit = donker() ? 'var(--inkt)' : P;
      s += [[0.05, 60], [0.14, 40], [0.22, 110], [0.31, 36], [0.63, 48], [0.72, 96], [0.79, 180], [0.93, 150], [0.97, 60]].map(([a, y], i) => { const r = i % 2 ? 6 : 9; return `<path d="M${a * b} ${y - r}l${r * 0.25} ${r * 0.75}l${r * 0.75} ${r * 0.25}l${-r * 0.75} ${r * 0.25}l${-r * 0.25} ${r * 0.75}l${-r * 0.25} ${-r * 0.75}l${-r * 0.75} ${-r * 0.25}l${r * 0.75} ${-r * 0.25}Z" fill="${wit}"/>`; }).join('');
      const mx = b * 0.86;
      s += `<path d="M${mx} 62a30 30 0 1 0 26 44a25 25 0 1 1 -26 -44Z" fill="${wit}"/>`;
    }
    if (grijs) s += [[0.06, 96], [0.3, 60], [0.66, 84], [0.84, 150]].map(([a, y]) => { const x = a * b; return pad(`M${x} ${y + 26}q-20 0 -18 -16t22 -14q4 -26 32 -24q20 0 28 18q26 -8 32 12q18 2 14 16q-2 9 -16 8Z`, P, 1.6) + pad(`M${x + 6} ${y + 20}h84M${x + 28} ${y + 14}h66M${x + 50} ${y + 8}h40M${x + 60} ${y + 2}h22`, 'none', 0.9); }).join('');
    return s;
  }

  const stroom = (d, soort, kracht) => kracht < 0.03 ? '' : `<path class="baan" d="${d}"/><path class="stroom ${soort}" d="${d}" style="--dik:${(4 + Math.min(kracht, 3) * 2).toFixed(1)}"/>`;
  let vast = '';

  /* q: het uur uit het model; gekozen: welk cijfer is aangeklikt */
  window.tekenHuis = function (svg, { q, uur, grootte, op, onder, grijs, winter, gekozen }) {
    const breed = svg.clientWidth, S = breed > 700 ? RUIM : SMAL, schaal = breed / S.b;
    const sleutel = [S.b, winter, !!grootte].join();
    if (vast !== sleutel) {
      vast = sleutel;
      svg.setAttribute('viewBox', `0 0 ${S.b} ${H}`);
      svg.innerHTML = '<g id="h-lucht"></g>' +
        draden(S.mast, S.b + 20) + (S.boom ? boom(S.boom, !winter) : '') +
        vak(-5, GROND, S.b + 10, H, 'url(#ets-aarde)', 2.4) + `<path d="M-5 ${GROND + 82}Q${S.b * 0.3} ${GROND + 66} ${S.b * 0.55} ${GROND + 84}T${S.b + 5} ${GROND + 76}V${H + 5}H-5Z" fill="url(#ets-zand)" stroke="var(--inkt)" stroke-width="1.4"/>` +
        pad(Array.from({ length: Math.floor(S.b / 9) }, (_, i) => `M${i * 9} ${GROND}l${i % 3 - 1} ${-4 - (i * 7) % 5}`).join(''), 'none', 1) +
        mast(S.mast) + woning(S.huis) + schuur(S.schuur, grootte) + '<g id="h-nu"></g>';
    }
    svg.querySelector('#h-lucht').innerHTML = lucht(S.b, uur, op, onder, grijs);

    const h = S.huis, kast = h + 220, sx = S.schuur + 69, onderin = 502, maat = Math.max(16, 15 / schaal);
    const deel = grootte ? q.vol / grootte : 0, top = 443 - 78 * deel;
    const kw = x => x.toLocaleString('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const golf = `M${S.schuur + 44} ${top.toFixed(1)}q6 -4 12.5 0t12.5 0t12.5 0t12.5 0V443h-50Z`;
    const cel = grootte ? (deel > 0.02 ? `<path d="${golf}" fill="var(--accent)"/>` : '') + pad([1, 2, 3].map(i => `M${S.schuur + 43} ${364 + i * 20}h52`).join(''), 'none', 1.1) : '';
    const L = (n, x, y, tekst, naar, links) => label({ n, x, y, tekst, naar, links, maat, aan: gekozen === n });
    svg.querySelector('#h-nu').innerHTML = cel +
      stroom(`M${h + 122} 150V199H${kast}V500`, 'zon', q.zon) +
      stroom(`M${kast} 440V${onderin}H${sx}V450`, 'accu', q.erin) + stroom(`M${sx} 450V${onderin}H${kast}V440`, 'accu', q.eruit) +
      stroom(`M${S.mast} 330V${onderin}H${kast}V440`, 'net', q.vanNet) + stroom(`M${kast} 440V${onderin}H${S.mast}V330`, 'zon', q.naarNet) +
      stroom(`M${kast + 17} 420H${h + 262}V326H${h + 276}`, 'huis', q.gebruik) + stroom(`M${kast - 17} 420H${h + 180}V376H${h + 112}`, 'huis', q.gebruik) +
      L(1, h + 40, 92, kw(q.zon), [h + 98, 140], true) + L(2, h + 268, 194, '', [h + 240, 198]) + L(3, kast, 556 - maat * 0.1, '', [kast, 460]) +
      L(4, S === SMAL ? S.b - maat : sx, S === SMAL ? 222 : 246, grootte ? `${kw(q.vol)} van ${grootte}` : 'geen', [sx, 362], S === SMAL) +
      L(5, S.mast, S === SMAL ? 42 : 92, kw(Math.max(q.naarNet, q.vanNet)), [S.mast, 122]) +
      L(6, h + 390, 556 - maat * 0.1, kw(q.gebruik), [h + 390, 436]);
  };
})();
