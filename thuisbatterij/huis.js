/* Tekent het opengewerkte huis bovenaan, in heldere kleuren. Wat met stroom te maken heeft is fel, de rest van het huis is licht. */
(function () {
  'use strict';
  const GROND = 460, H = 560, INKT = '#0b3b43';
  const STIL = '#7fa3a6'; // lijnkleur van meubels: die mogen er zijn, maar niet opvallen
  const pad = (d, vul = 'none', dik = 2, lijn = INKT) => `<path d="${d}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const vak = (x, y, b, h, vul, dik = 2, r = 0, lijn = INKT) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}"/>`;
  const rond = (x, y, r, vul, dik = 2, lijn = INKT) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}"/>`;
  const reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const kist = (x, y, b, h, d, [voor, boven, zij], dik = 2, lijn = INKT, r = 0) =>
    pad(`M${x} ${y}l${d * 0.7} ${-d * 0.45}h${b}l${-d * 0.7} ${d * 0.45}Z`, boven, dik, lijn) + pad(`M${x + b} ${y}l${d * 0.7} ${-d * 0.45}v${h}l${-d * 0.7} ${d * 0.45}Z`, zij, dik, lijn) + vak(x, y, b, h, voor, dik, r, lijn);

  // Op een telefoon staan mast, huis en schuur dichter bij elkaar, zodat alles groot genoeg blijft.
  const RUIM = { b: 1160, mast: 120, huis: 250, schuur: 826, boom: 1080 }, SMAL = { b: 780, mast: 38, huis: 90, schuur: 602, boom: 0 };

  /* Een kamer met diepte: achterwand, zijwanden, vloer. */
  function kamer(x, y, b, h, wand, zij) {
    const l = x + 16, r = x + b - 16, o = y + h - 16;
    return `<path d="M${x} ${y}H${x + b}V${y + h}H${x}Z" fill="${zij}"/><path d="M${l} ${y + 8}H${r}V${o}H${l}Z" fill="${wand}"/><path d="M${x} ${y + h}L${l} ${o}H${r}L${x + b} ${y + h}Z" fill="#e9b97c"/>`;
  }
  const lamp = (x, y, aan) => (aan ? `<path d="M${x} ${y + 20}L${x - 52} ${y + 104}H${x + 52}Z" fill="#ffe27a" opacity=".55"/>` : '') + pad(`M${x} ${y}v14`, 'none', 2, STIL) + pad(`M${x - 13} ${y + 26}q2 -12 13 -12t13 12Z`, aan ? '#ffc91f' : '#ffffff', 2, STIL);

  function mast(x) {
    const breed = y => 6 + (y - 170) / (GROND - 170) * 26, stap = [170, 214, 262, 318, 384, GROND];
    let d = `M${x - 6} 170L${x - 32} ${GROND}M${x + 6} 170L${x + 32} ${GROND}M${x - 6} 170L${x} 140L${x + 6} 170`;
    for (let i = 0; i < stap.length - 1; i++) { const p = breed(stap[i]), q = breed(stap[i + 1]); d += `M${x - p} ${stap[i]}L${x + q} ${stap[i + 1]}M${x + p} ${stap[i]}L${x - q} ${stap[i + 1]}`; }
    d += `M${x - 36} 184H${x + 36}L${x} 168ZM${x - 36} 228H${x + 36}L${x} 212Z`;
    return pad(d, 'none', 3, '#4c6f8f') + [[-36, 184], [36, 184], [-36, 228], [36, 228]].map(([a, y]) => vak(x + a - 3, y, 6, 12, '#e8503a', 0)).join('');
  }

  function woning(x, aan) {
    let s = `<g transform="translate(${x})">`;
    s += pad('M240 54L492 212H-12Z', '#ffe9bf', 0); // zolder
    s += kamer(14, 222, 188, 114, '#dcecff', '#c3dbf7') + kamer(278, 222, 188, 114, '#d9f5ec', '#bfe8db') + kamer(14, 346, 188, 114, '#ffe4d6', '#fbcdb7') + kamer(278, 346, 188, 114, '#fff1c4', '#fbe198');
    s += `<path d="M210 222H270V460H210Z" fill="#ffffff"/>`;
    // meubels: rustig
    s += lamp(76, 222, aan) + lamp(76, 346, aan) + lamp(420, 222, aan) + lamp(420, 346, aan);
    s += vak(38, 282, 7, 48, '#b98f6a', 1.6, 2, STIL) + vak(42, 304, 104, 22, '#ffffff', 1.6, 4, STIL) + vak(74, 298, 76, 26, '#8fb8ee', 1.6, 6, STIL) + vak(46, 294, 28, 14, '#ffffff', 1.6, 6, STIL);
    s += vak(134, 240, 40, 38, '#bfe6f7', 2, 2, STIL) + pad('M154 240v38M134 259h40', 'none', 2, STIL);
    s += pad('M36 422q0 -16 14 -16h52q14 0 14 16v24H36Z', '#ff9c7d', 1.6, STIL) + pad('M28 430q0 -8 8 -8t8 8v8h64v-8q0 -8 8 -8t8 8v22H28Z', '#ffb299', 1.6, STIL);
    s += pad('M384 298H452Q451 324 436 325H400Q385 324 384 298Z', '#ffffff', 1.6, STIL) + pad('M380 298H456', 'none', 3, STIL);
    // apparaten: wit met een felle kleur, dit zijn de verbruikers
    s += vak(136, 398, 52, 34, '#0f7fa8', 2.4, 3) + pad('M143 420l12 -12l9 7l8 -10', 'none', 2, '#bfeaf7') + pad('M150 432v6h24v-6', '#ffffff') + vak(134, 438, 56, 14, '#ffffff', 2);
    s += kist(306, 276, 50, 52, 12, ['#ffffff', '#ffffff', '#cfdde0'], 2.4) + rond(331, 306, 16, '#5cc3e0', 2.4) + pad('M319 308q6 -6 12 0t12 0', 'none', 2, '#ffffff') + pad('M311 284h14', 'none', 3, '#e8503a');
    s += kist(306, 408, 54, 44, 12, ['#ffffff', '#51666b', '#cfdde0'], 2.4) + vak(313, 422, 40, 22, '#ffb21f', 2, 3) + pad('M312 415h6M324 415h6M336 415h6', 'none', 3, '#e8503a');
    s += kist(404, 380, 38, 72, 12, ['#ffffff', '#ffffff', '#cfdde0'], 2.4) + pad('M404 404h38M411 388v10M411 411v14', 'none', 2.4);
    // muren, vloeren en fundering in doorsnede
    const M = '#e98663';
    s += vak(0, 212, 14, 262, M, 2.4) + vak(466, 212, 14, 262, M, 2.4) + vak(202, 222, 8, 238, '#f3c3a8', 1.6) + vak(270, 222, 8, 238, '#f3c3a8', 1.6);
    s += vak(0, 212, 480, 10, '#f7cf94', 2.4) + vak(0, 336, 480, 10, '#f7cf94', 2.4) + vak(-10, 460, 500, 14, '#c9d3d6', 2.4);
    // dak met panelen
    s += pad('M-28 214L240 46L508 214L498 230L240 68L-18 230Z', '#e8503a', 2.6) + vak(352, 70, 34, 54, M, 2.4) + vak(347, 62, 44, 10, '#ffffff', 2.4) + pad('M348 124L390 150V124Z', '#e8503a', 0) + pad('M340 108.700L400 146.300', 'none', 2.6);
    s += `<g transform="translate(-6 193) rotate(-32.08)">` + reeks(4, i => pad(`M${10 + i * 68} 0v10M${50 + i * 68} 0v10`, 'none', 3) + vak(i * 68, -16, 63, 17, '#1f5fd1', 2.6, 2) + pad(`M${i * 68 + 16} -14v13M${i * 68 + 32} -14v13M${i * 68 + 47} -14v13`, 'none', 1.8, '#a9ccff')) + '</g>';
    // omvormer en meterkast
    s += vak(210, 136, 60, 58, '#ffffff', 2.8, 6) + vak(218, 144, 44, 24, '#ffd23c', 2, 3) + pad('M223 156q8.500 -13 17 0t17 0', 'none', 3) + pad('M222 178h36M222 185h36', 'none', 2.4);
    s += vak(214, 366, 52, 74, '#ffffff', 2.8, 5) + rond(240, 386, 13, '#dff4f8', 2.4) + pad('M240 386l6 -7', 'none', 3, '#e8503a') + reeks(4, i => vak(221 + i * 10, 410, 7, 16, ['#e8503a', '#12a37f', '#12a37f', '#12a37f'][i], 1.6, 1));
    return s + '</g>';
  }
  function schuur(x, grootte) {
    let s = `<g transform="translate(${x})">` + pad('M8 306L82 262L156 306V460H8Z', '#ffe3b8', 0) + reeks(6, i => pad(`M${28 + i * 21.600} ${[294, 281, 269, 269, 281, 294][i]}V446`, 'none', 1.4, '#efc98f'));
    s += `<path d="M8 460L22 444H142L156 460Z" fill="#e9b97c"/>` + vak(0, 304, 10, 156, '#e98663', 2.4) + vak(154, 304, 10, 156, '#e98663', 2.4) + vak(-8, 460, 180, 14, '#c9d3d6', 2.4) + pad('M-20 312L82 248L184 312L176 324L82 265L-12 324Z', '#e8503a', 2.6);
    return s + (grootte ? kist(36, 318, 84, 128, 16, ['#ffffff', '#ffffff', '#bcd3d6'], 3, INKT, 6) : '') + '</g>';
  }
  function boom(x, blad) {
    const s = pad(`M${x - 8} ${GROND}L${x - 5} 350L${x - 34} 306M${x + 5} 350L${x + 36} 300M${x} 370V290`, 'none', 9, '#9a6b43');
    return s + (blad ? [[0, 262, 54], [-38, 296, 38], [40, 292, 40]].map(([a, y, r]) => `<circle cx="${x + a}" cy="${y}" r="${r}" fill="#5cbf6a"/>`).join('') + `<circle cx="${x - 16}" cy="246" r="24" fill="#86d684"/>` : pad(`M${x - 34} 306L${x - 48} 268M${x - 34} 306L${x - 20} 262M${x} 290L${x - 6} 250M${x} 290L${x + 14} 252M${x + 36} 300L${x + 28} 262M${x + 36} 300L${x + 56} 266`, 'none', 5, '#9a6b43'));
  }

  const meng = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ') + ')';
  const DAG = [[142, 215, 245], [226, 246, 252]], GRIJS = [[196, 212, 220], [233, 239, 241]], AVOND = [[150, 160, 226], [255, 205, 160]], NACHT = [[63, 88, 160], [128, 154, 214]];
  function lucht(b, uur, op, onder, grijs) {
    const t = uur + 0.5, d = Math.min(t - op, onder - t), dag = grijs ? GRIJS : DAG;
    const [boven, laag] = [0, 1].map(i => d <= 0 ? meng(AVOND[i], NACHT[i], Math.min(1, -d / 1.5)) : meng(AVOND[i], dag[i], Math.min(1, d / 1.5)));
    let s = `<linearGradient id="tb-lucht" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${boven}"/><stop offset="1" stop-color="${laag}"/></linearGradient><rect width="${b}" height="${GROND}" fill="url(#tb-lucht)"/>`;
    if (d > 0) {
      const f = (t - op) / (onder - op), x = 60 + f * (b - 120), y = 205 - Math.sin(Math.PI * f) * 145;
      s += grijs ? `<circle cx="${x}" cy="${y}" r="30" fill="#fff3bf"/>` : `<circle cx="${x}" cy="${y}" r="62" fill="#ffe27a" opacity=".5"/><g stroke="#ffb81f" stroke-width="5" stroke-linecap="round">${reeks(12, i => { const h = i * Math.PI / 6; return `<path d="M${x + Math.cos(h) * 45} ${y + Math.sin(h) * 45}L${x + Math.cos(h) * 58} ${y + Math.sin(h) * 58}"/>`; })}</g><circle cx="${x}" cy="${y}" r="34" fill="#ffce2e"/>`;
    } else s += [[0.05, 60], [0.15, 34], [0.2, 110], [0.62, 40], [0.72, 90], [0.93, 150]].map(([a, y], i) => `<circle cx="${a * b}" cy="${y}" r="${i % 2 ? 3 : 4}" fill="#fff"/>`).join('') + `<path d="M${b * 0.86} 50a32 32 0 1 0 28 47a27 27 0 1 1 -28 -47Z" fill="#fff3bf"/>`;
    if (grijs) s += [[0.05, 90], [0.3, 56], [0.68, 80], [0.86, 150]].map(([a, y]) => `<g fill="#fff"><circle cx="${a * b}" cy="${y}" r="24"/><circle cx="${a * b + 32}" cy="${y - 12}" r="31"/><circle cx="${a * b + 66}" cy="${y}" r="24"/><rect x="${a * b}" y="${y}" width="66" height="24"/></g>`).join('');
    return s + `<path d="M0 ${GROND}V424Q${b * 0.2} 386 ${b * 0.42} 420T${b * 0.8} 408T${b} 418V${GROND}Z" fill="${d > 0 ? '#b5e29a' : '#7db59a'}"/>`;
  }

  // breedte van een tekst bij lettergrootte 1, zodat het strookje eromheen past
  const meter = document.createElement('canvas').getContext('2d');
  const wijd = (t, vet) => { meter.font = `${vet} 100px Inter, system-ui, sans-serif`; return meter.measureText(t).width / 100; };
  /* Een label met cijfer, naam en getal. Op een telefoon valt de naam weg; die staat onder de tekening. */
  function bordje({ x, y, n, naam, tekst, naar, maat, aan, links }) {
    const r = maat * 0.95, wn = naam ? wijd(naam, 400) * maat : 0, wt = tekst ? wijd(tekst, 600) * maat : 0, b = wn + wt + (naam && tekst ? maat * 0.5 : 0);
    const l = links ? x - r - b - maat * 0.9 : x - r, tx = links ? l + maat * 0.6 : x + r + maat * 0.35;
    return `<g class="bordje${aan ? ' aan' : ''}" data-cijfer="${n}">` + (naar ? `<path class="lijntje" d="M${x} ${y}L${naar[0]} ${naar[1]}"/><circle cx="${naar[0]}" cy="${naar[1]}" r="4.500" fill="${INKT}"/>` : '') +
      `<rect class="strook" x="${l}" y="${y - r}" width="${b ? 2 * r + b + maat * 0.9 : 2 * r}" height="${2 * r}" rx="${r}"/>` +
      (naam ? `<text x="${tx}" y="${y}" dy=".35em" style="font-size:${maat}px">${naam}</text>` : '') + (tekst ? `<text class="waarde" x="${tx + (naam ? wn + maat * 0.5 : 0)}" y="${y}" dy=".35em" style="font-size:${maat}px">${tekst}</text>` : '') +
      `<circle class="knop" cx="${x}" cy="${y}" r="${r}"/><text class="nr" x="${x}" y="${y}" dy=".35em" text-anchor="middle" style="font-size:${maat}px">${n}</text></g>`;
  }

  const stroom = (d, soort, kracht) => kracht < 0.03 ? '' : `<path class="baan" d="${d}"/><path class="stroom ${soort}" d="${d}" style="--dik:${(6 + Math.min(kracht, 3) * 2).toFixed(1)}"/>`;
  let vast = '';

  /* q: het uur uit het model; gekozen: welk cijfer is aangeklikt */
  window.tekenHuis = function (svg, { q, uur, grootte, op, onder, grijs, winter, gekozen }) {
    const breed = svg.clientWidth, klein = breed <= 700, S = klein ? SMAL : RUIM, schaal = breed / S.b, aan = uur + 0.5 > onder - 0.7 || uur + 0.5 < op + 0.7;
    const sleutel = [S.b, winter, !!grootte, aan].join();
    if (vast !== sleutel) {
      vast = sleutel;
      svg.setAttribute('viewBox', `0 0 ${S.b} ${H}`);
      svg.innerHTML = '<g id="h-lucht"></g>' + (S.boom ? boom(S.boom, !winter) : '') + mast(S.mast) +
        `<path d="M-5 ${GROND}H${S.b + 5}V${H}H-5Z" fill="#e2bd8c"/><path d="M-5 ${GROND + 66}Q${S.b * 0.3} ${GROND + 50} ${S.b * 0.6} ${GROND + 68}T${S.b + 5} ${GROND + 60}V${H}H-5Z" fill="#d3a671"/><path d="M-5 ${GROND - 3}H${S.b + 5}V${GROND + 12}H-5Z" fill="#6cc46f"/>` +
        woning(S.huis, aan) + schuur(S.schuur, grootte) + '<g id="h-nu"></g>';
    }
    svg.querySelector('#h-lucht').innerHTML = lucht(S.b, uur, op, onder, grijs);
    const h = S.huis, kast = h + 240, sx = S.schuur + 78, diep = 506, maat = Math.max(15.5, 14.5 / schaal);
    const deel = grootte ? q.vol / grootte : 0, hoog = 108 * deel, bx = S.schuur + 45;
    const kw = x => x.toLocaleString('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const vulling = grootte ? vak(bx, 327, 66, 110, '#e6f3f1', 2, 3) + (deel > 0.02 ? `<rect x="${bx + 1}" y="${436 - hoog}" width="64" height="${hoog}" rx="2" fill="#12a37f"/>` : '') + pad(`M${bx} 354.500h66M${bx} 382h66M${bx} 409.500h66`, 'none', 2.4, '#ffffff') + pad(`M${bx + 36} 360l-12 24h9l-4 20l14 -26h-9l5 -18Z`, '#ffd23c', 2) : '';
    const N = klein ? {} : { 1: 'Zonnepanelen', 2: 'Omvormer', 3: 'Meterkast', 4: 'Batterij', 5: 'Stroomnet', 6: 'Apparaten' };
    const L = (n, x, y, tekst, naar, links) => bordje({ n, x, y, tekst, naar, links, maat, naam: N[n], aan: gekozen === n });
    const net = q.naarNet >= 0.05 ? 'krijgt ' + kw(q.naarNet) : 'geeft ' + kw(q.vanNet);
    svg.querySelector('#h-nu').innerHTML = vulling +
      stroom(`M${h + 128} 132V165H${h + 212}M${kast} 194V368`, 'zon', q.zon) +
      stroom(`M${kast} 438V${diep}H${sx}V446`, 'accu', q.erin) + stroom(`M${sx} 446V${diep}H${kast}V438`, 'accu', q.eruit) +
      stroom(`M${S.mast} 350V${diep}H${kast}V438`, 'net', q.vanNet) + stroom(`M${kast} 438V${diep}H${S.mast}V350`, 'zon', q.naarNet) +
      stroom(`M${kast + 26} 400H${h + 290}V308H${h + 304}M${h + 290} 400V432H${h + 304}`, 'huis', q.gebruik) + stroom(`M${kast - 26} 416H${h + 192}`, 'huis', q.gebruik) +
      (klein
        ? L(1, h + 38, 88, kw(q.zon), [h + 98, 124], true) + L(2, h + 318, 172, '', [h + 266, 166]) + L(3, kast, 530, '', [kast, 434]) + L(4, S.b - maat, 214, grootte ? `${kw(q.vol)} van ${grootte}` : 'geen', [sx + 4, 340], true) + L(5, S.mast + 2, 28, kw(Math.max(q.naarNet, q.vanNet)), [S.mast, 140]) + L(6, h + 331, 530, kw(q.gebruik), [h + 331, 446])
        : L(1, h + 66, 66, kw(q.zon), [h + 128, 104], true) + L(2, h + 330, 26, '', [h + 262, 146]) + L(3, kast - 60, 536, '', [kast, 432]) + L(4, S.schuur + 30, 214, grootte ? `${kw(q.vol)} van ${grootte}` : 'geen', [sx + 4, 336]) + L(5, 34, 116, net, [S.mast, 142]) + L(6, h + 350, 536, kw(q.gebruik), [h + 334, 444]));
  };
})();
