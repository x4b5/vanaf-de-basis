/* De platen van deze pagina: de opengewerkte werkplek, de zeven lagen, de vier motoren en de stekker van MCP.
   Alleen tekenen, geen gedrag. Lijnen en arcering komen uit ../stijl/plaat.js. */
(function () {
  'use strict';
  const { pad, vak, rond, doos, label, dobbel } = window.Plaat;
  const P = 'var(--papier)', I = 'var(--inkt)', L = 'url(#ets-licht)', H = 'url(#ets-half)', D = 'url(#ets-diep)', V = 'url(#ets-vlak)', A = 'url(#ets-accent)', AD = 'url(#ets-accent-diep)';
  const reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const groep = (id, inhoud, klasse = 'deel') => `<g class="${klasse}" id="${id}">${inhoud}</g>`;
  const blad = (x, y, b = 26, h = 34) => vak(x, y, b, h, P, 1.4) + pad(`M${x + 5} ${y + 8}h${b - 10}M${x + 5} ${y + 14}h${b - 10}M${x + 5} ${y + 20}h${b - 14}M${x + 5} ${y + 26}h${b - 11}`, 'none', 0.9);

  /* Een mechanische klerk: ketel met klinknagels, kop met twee lenzen. x is het midden, y de bovenkant van het bureau. */
  const klerk = (x, y, id, romp, schaduw) => `<g id="${id}">` +
    pad(`M${x - 40} ${y}v-20q0-22 24-24h32q24 2 24 24v20z`, romp, 1.6) + pad(`M${x + 12} ${y - 44}h4q24 2 24 24v20h-16v-18q0-16-12-26z`, schaduw, 1) +
    rond(x, y - 20, 12, P, 1.4) + pad(`M${x} ${y - 20}l6-6M${x - 8} ${y - 20}h2M${x + 6} ${y - 20}h2M${x} ${y - 28}v2`, 'none', 1.2) +
    [[-32, -10], [-32, -24], [-24, -36], [32, -10], [24, -36]].map(([a, b]) => rond(x + a, y + b, 1.7, P, 0.8)).join('') +
    vak(x - 8, y - 52, 16, 9, D, 1.2) + vak(x - 26, y - 94, 52, 43, P, 1.6, 10) + pad(`M${x + 14} ${y - 93}q12 1 12 10v23q0 8-10 9q6-20-2-42z`, H, 0.8) +
    vak(x - 31, y - 80, 6, 16, H, 1.1, 2) + vak(x + 25, y - 80, 6, 16, D, 1.1, 2) +
    [-11, 11].map(d => rond(x + d, y - 75, 8.5, P, 1.6) + rond(x + d, y - 75, 4, I, 0) + rond(x + d - 1.5, y - 76.5, 1.3, P, 0)).join('') +
    pad(`M${x - 9} ${y - 58}h18M${x - 6} ${y - 61}v6M${x} ${y - 61}v6M${x + 6} ${y - 61}v6`, 'none', 0.9) +
    pad(`M${x} ${y - 94}v-10`, 'none', 1.6) + rond(x, y - 107, 4, P, 1.4) +
    pad(`M${x - 38} ${y - 6}q-14-2-24 4M${x + 38} ${y - 6}q14-2 24 4`, 'none', 5) + '</g>';

  // bureau: blad met dikte, laden rechts, poot links
  const bureau = (x, y, b, vloer) => pad(`M${x} ${y}l10-7h${b - 4}l-6 7z`, P, 1.2) + vak(x, y, b, 9, L, 1.5) + vak(x + b - 62, y + 9, 52, vloer - y - 9, P, 1.4) + vak(x + b - 10, y + 9, 5, vloer - y - 9, H, 1) +
    reeks(3, i => { const h = (vloer - y - 13) / 3; return vak(x + b - 58, y + 12 + i * h, 44, h - 3, i % 2 ? L : P, 0.9) + rond(x + b - 36, y + 12 + i * h + h / 2 - 1.5, 1.8, I, 0); }) +
    pad(`M${x + 12} ${y + 9}v${vloer - y - 9}h7v${y + 9 - vloer}z`, H, 1.2);

  // een kamer in doorsnede: achterwand, zijwanden, plafond en planken vloer
  function kamer(x, y, b, h, behang) {
    const d = 20, a = 10, x2 = x + b, y2 = y + h, v = 16;
    return vak(x, y, b, h, P, 0) + pad(`M${x} ${y}l${d} ${a}h${b - 2 * d}L${x2} ${y}z`, L, 0.8) + pad(`M${x} ${y}l${d} ${a}V${y2 - v}L${x} ${y2}z`, L, 0.8) + pad(`M${x2} ${y}l${-d} ${a}V${y2 - v}l${d} ${v}z`, P, 0.8) +
      reeks(Math.floor((b - 2 * d) / behang), i => pad(`M${x + d + (i + 0.5) * behang} ${y + a + 5}V${y2 - v - 7}`, 'none', 0.35)) + pad(`M${x + d} ${y2 - v - 7}h${b - 2 * d}`, 'none', 0.8) +
      reeks(9, i => pad(`M${x + d + (b - 2 * d) * i / 8} ${y2 - v}L${x + b * i / 8} ${y2}`, 'none', 0.7)) + pad(`M${x + d} ${y2 - v}h${b - 2 * d}`, 'none', 1) + vak(x, y, b, h, 'none', 1.8);
  }

  const mens = (x, y, h, vul, hoed) => { // staat met de voeten op y en kijkt naar links
    const s = h / 100;
    return `<g transform="translate(${x} ${y}) scale(${s})">` + pad('M-9 0l3-42h14l4 42h-7l-4-34-4 34z', D, 1.6) + pad('M-13-40q-2-34 8-40h12q10 6 8 40z', vul, 1.8) + pad('M4-80h3q10 6 8 40h-8q2-26-3-40z', H, 0.8) +
      pad('M-8-72q-14 10-22 8M-8-66q-10 12-20 8', 'none', 4) + rond(0, -90, 9.5, P, 1.8) + (hoed ? pad('M-13-95h26M-9-95v-8q9-5 18 0v8z', D, 1.6) : pad('M-9-92q2-10 11-9q9 2 8 14q-4-8-19-5z', D, 1.2)) + '</g>';
  };
  function boom(x, y, h, zaad) {
    const r = dobbel(zaad); let uit = pad(`M${x - 5} ${y}q4-${h * 0.3} 1-${h * 0.55}h8q-2 ${h * 0.25} 4 ${h * 0.55}z`, H, 1.4);
    for (let i = 0; i < 26; i++) {
      const a = r() * 6.28, q = Math.sqrt(r()), cx = x + Math.cos(a) * q * h * 0.26, cy = y - h * 0.7 + Math.sin(a) * q * h * 0.24, m = h * (0.06 + r() * 0.04);
      uit += pad(`M${cx - m} ${cy}q0-${m} ${m}-${m}q${m} 0 ${m} ${m}q-${m * 0.2} ${m * 0.8}-${m} ${m * 0.7}q-${m * 0.9} 0-${m}-${m * 0.7}z`, cx > x + 4 ? H : L, 0.8);
    }
    return uit;
  }

  /* ---------- 1. de werkplek ---------- */
  // de bouwput is altijd dezelfde; op een breed scherm zie je ook de straat ernaast
  function werkplek(svg, smal) {
    const schaal = (svg.clientWidth || 1100) / (smal ? 720 : 1180), maat = Math.max(16, 15 / schaal);
    svg.setAttribute('viewBox', smal ? '0 -4 720 630' : '-230 -4 1180 630');
    const vulling = [D, H, P, L, H, P, D, L, P, H];
    const mappen = [146, 206, 266].map((y, r) => reeks(6, i => vak(520 + i * 15, y + ((i * 5 + r) % 3) * 2, 13, 44 - ((i * 5 + r) % 3) * 2, vulling[(i * 3 + r * 4) % 10], 1.1) + vak(523 + i * 15, y + 10, 7, 11, P, 0.7))).join('');
    const balk = (x1, x2) => vak(x1, 326, x2 - x1, 14, P, 1.4) + reeks(Math.floor((x2 - x1) / 30), i => vak(x1 + 6 + i * 30, 329, 14, 8, D, 0.8));
    const pannen = (x1, y1, x2, y2, n) => reeks(n, i => { const t = i / n, u = (i + 1) / n; return pad(`M${x1 + (x2 - x1) * t} ${y1 + (y2 - y1) * t}L${x1 + (x2 - x1) * u} ${y1 + (y2 - y1) * u}v-11l${-(x2 - x1) / n} ${-(y2 - y1) / n}z`, i % 2 ? H : L, 1); });

    svg.innerHTML =
      // lucht, wolken, heuvels en grond
      vak(-240, -10, 1200, 590, V, 0) + pad('M-240 470q160-60 330-22M640 452q150-52 320-4', 'none', 0.9) +
      [[-120, 90, 1], [800, 70, 1.25], [40, 60, 0.8]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">` + pad('M-60 20q-22-2-14-20q4-14 22-10q8-24 34-16q12-16 30-4q24-4 26 16q24 2 16 22q-4 12-20 12z', P, 1) + pad('M-8 10q10 10 30 4M30-2q10 4 20-2M-44 8q8 6 18 2', 'none', 0.8) + '</g>').join('') +
      vak(-240, 566, 1200, 70, 'url(#ets-aarde)', 0) + pad('M-240 566H960', 'none', 2) + pad('M-240 608q300-14 600-4t600-2V640H-240z', 'url(#ets-zand)', 0.9) +
      // de straat ernaast, alleen op een breed scherm in beeld
      boom(-150, 566, 230, 7) + boom(890, 566, 190, 23) +
      pad('M-66 566V404', 'none', 3) + pad('M-66 404q0-18 16-18', 'none', 2) + pad('M-60 386h20l5 20h-30z', L, 1.3) + rond(-50, 410, 6, P, 1.2) + vak(-73, 556, 14, 10, H, 1.2) +
      mens(762, 566, 118, L, true) + mens(818, 566, 96, P, false) +
      // fundering, dak en zolder
      vak(112, 552, 548, 20, H, 1.6) + reeks(4, i => vak(130 + i * 160, 572, 34, 24, D, 1.4)) +
      pad('M126 96L386 24L646 96z', P, 1.6) + reeks(15, i => { const x = 166 + i * 31.4, y = 96 - (260 - Math.abs(x - 386)) * 72 / 260 + 5; return pad(`M${x} 94V${y}`, 'none', 0.6); }) +
      doos(300, 68, 34, 22, 12, L) + doos(352, 60, 42, 30, 14, P) + pad('M352 70h42M366 70v7h14v-7', 'none', 0.9) + rond(446, 76, 14, P, 1.4) + rond(446, 76, 9, H, 0.8) + rond(446, 76, 2.5, P, 1) +
      pannen(106, 102, 386, 24, 14) + pannen(386, 24, 666, 102, 14) + vak(376, 6, 20, 14, H, 1.3) +
      // muren van baksteen, in doorsnede
      vak(126, 96, 520, 456, 'url(#ets-steen)', 1.8) + kamer(142, 104, 488, 222, 16) + kamer(142, 340, 262, 212, 16) + kamer(414, 340, 216, 212, 16) + balk(130, 446) + balk(490, 642) +
      // het luik met een ladder, de deur naar buiten en de gleuf naar de vitrine
      vak(446, 324, 44, 18, P, 0) + pad('M446 324v18M490 324v18', 'none', 1.6) + pad('M428 342V548M440 342V548' + reeks(12, i => `M428 ${354 + i * 17}h12`), 'none', 1.5) +
      vak(628, 446, 20, 106, P, 0) + pad('M628 446h18v106', 'none', 1.6) + pad('M646 446l34 14v106l-34-14z', H, 1.5) + rond(673, 512, 2.6, P, 1.2) +
      vak(628, 108, 20, 18, P, 0) + pad('M628 108h18M628 126h18', 'none', 1.6) +
      // raam en klok boven
      vak(394, 122, 62, 70, L, 1.4) + vak(398, 126, 26, 62, P, 1) + vak(427, 126, 25, 62, P, 1) + pad('M398 156h54M402 146l14-16M431 182l16-20', 'none', 0.8) + pad('M388 194h74', 'none', 3) +
      // beneden: archiefkast en lamp in de hal
      vak(160, 424, 30, 112, P, 1.3) + pad('M190 424l8-6v112l-8 6z', H, 1.1) + pad('M160 424l8-6h30l-8 6z', P, 1.1) + reeks(4, i => vak(163, 428 + i * 27, 24, 23, i % 2 ? P : L, 0.9) + pad(`M171 ${441 + i * 27}h8`, 'none', 1.6)) +
      pad('M556 350v18', 'none', 1.2) + pad('M544 380q0-12 12-12t12 12z', H, 1.2) +
      // 2: brievenbus en buizenpost
      pad('M44 566V470h9v96z', H, 1.4) + pad('M18 470v-34a20 20 0 0 1 20-20h40v54z', P, 1.7) + pad('M58 470v-34a20 20 0 0 1 20-20v54z', H, 1.1) + pad('M26 440h22M30 440v5h14v-5', 'none', 1.6) + pad('M66 416v-18h-14v9h14', P, 1.4) +
      groep('d-koppeling', vak(78, 430, 74, 28, P, 1.6) + pad('M78 451h74', 'none', 1) + vak(78, 446, 74, 12, H, 0.6) + vak(148, 142, 28, 398, P, 1.6, 12) + vak(166, 150, 10, 382, H, 0.6, 4) +
        [196, 312, 356, 500].map(y => vak(144, y, 36, 8, D, 1.2)).join('') + vak(96, 426, 8, 36, D, 1.2) + pad('M176 226h22l8 12h-30z', H, 1.4) + pad('M176 462h22l8 12h-30z', H, 1.4) + vak(155, 262, 12, 24, A, 1.2, 4)) +
      // 1: het briefje
      groep('d-regels', '<g transform="rotate(-3 246 150)">' + vak(207, 121, 82, 66, H, 0) + vak(204, 116, 82, 66, P, 1.4) + pad('M213 131h34', 'none', 2.6) + pad('M213 143h62M213 152h54M213 161h64M213 170h40', 'none', 1) + rond(245, 117, 4, 'var(--accent)', 1) + '</g>') +
      // 3: de kast met mappen
      pad('M508 132l9-7h108l-5 7z', P, 1.2) + vak(508, 132, 112, 192, L, 1.7) + [140, 200, 260].map(y => vak(516, y, 96, 52, P, 1.1) + pad(`M516 ${y}h96v7h-96z`, H, 0.6)).join('') + groep('d-skill', mappen) +
      // Claude, zijn stoel en zijn bureau
      pad('M296 262v-62q0-10 10-10h68q10 0 10 10v62z', L, 1.3) + klerk(340, 262, 'd-ai', A, AD) +
      '<g id="d-stapel"></g><g id="d-open" hidden>' + pad('M392 262l4-15h26l5 5 5-5h26l4 15z', P, 1.5) + pad('M427 252v10M400 252h18M400 257h20M436 252h18M436 257h16', 'none', 0.9) + '</g>' +
      pad('M448 262v-34l-16-14', 'none', 2) + pad('M418 214l20-10 6 12-18 8z', H, 1.3) + vak(440, 256, 18, 6, D, 1) + bureau(196, 262, 286, 326) +
      // 4: de subagent
      groep('d-sub', klerk(300, 494, 'd-hulp', L, H) + bureau(204, 494, 184, 552)) + '<g id="d-stapel2"></g>' +
      // 5: het poortje met een bel
      groep('d-hook', vak(516, 440, 14, 112, L, 1.5) + vak(524, 440, 6, 112, H, 0.6) + vak(584, 440, 14, 112, L, 1.5) + vak(592, 440, 6, 112, D, 0.6) + vak(510, 428, 94, 14, P, 1.5) + reeks(6, i => pad(`M${516 + i * 15} 442l8-14`, 'none', 1)) +
        [462, 490, 518].map(y => rond(523, y, 2.6, P, 1) + rond(591, y, 2.6, P, 1)).join('') + '<g id="d-lamp">' + pad('M545 426q0-16 12-16t12 16z', P, 1.5) + pad('M561 411q8 3 8 15h-8z', H, 0.6) + pad('M540 427h34', 'none', 2.4) + '</g>') +
      '<g id="d-alarm" hidden>' + pad('M538 412l-12-8M536 422l-14-1M576 412l12-8M578 422l14-1M557 402v-12', 'none', 2.4) + '</g>' +
      // 6: de vitrine
      groep('d-artifact', pad('M640 196h80l-8-16h-66z', H, 1.4) + reeks(5, i => pad(`M${648 + i * 15} 196l${2 - i} -16`, 'none', 0.9)) + vak(646, 198, 70, 104, L, 1.7) + vak(653, 205, 56, 90, P, 1.3) + pad('M659 214h26M659 221h18', 'none', 1.6) +
        pad('M660 284v-20h8v20zM672 284v-36h8v36zM684 284v-26h8v26zM696 284v-46h8v46z', A, 1) + pad('M657 284h50', 'none', 1.2) + pad('M650 302l-4 14M712 302l4 14', 'none', 2)) +
      // wat er rondgaat
      '<g id="d-vel" hidden>' + blad(-13, -17) + '</g>' +
      [[1, 318, 128, [276, 142], 'regels'], [2, 104, 372, [112, 426], 'koppeling'], [3, 480, 146, [517, 164], 'skill'], [4, 228, 384, [276, 420], 'sub'], [5, 484, 392, [519, 434], 'hook'], [6, 690, 146, [682, 184], 'artifact']]
        .map(([n, x, y, naar, h]) => label({ x, y, n, naar, maat }).replace('<g ', `<g id="d-n-${h}" `)).join('');
  }

  /* ---------- 2. zeven lagen ---------- */
  // schuine projectie: a loopt naar rechtsvoor, b naar linksvoor, z omhoog
  const iso = (a, b, z = 0) => [(a - b) * 0.95, (a + b) * 0.215 - z];
  const vorm = (pts, vul, dik = 1.3) => pad('M' + pts.map(q => iso(...q).map(n => n.toFixed(1)).join(' ')).join('L') + 'z', vul, dik);
  const kist = (a, b, z, la, lb, h, links = P, rechts = H, boven = P, dik = 1.3) =>
    vorm([[a, b, z + h], [a + la, b, z + h], [a + la, b + lb, z + h], [a, b + lb, z + h]], boven, dik) +
    vorm([[a, b + lb, z], [a + la, b + lb, z], [a + la, b + lb, z + h], [a, b + lb, z + h]], links, dik) + vorm([[a + la, b, z], [a + la, b + lb, z], [a + la, b + lb, z + h], [a + la, b, z + h]], rechts, dik);
  const lijn3 = (pts, dik = 1) => { const q = pts.map(p => iso(...p).map(n => n.toFixed(1)).join(' ')); return pad('M' + q.join('L'), 'none', dik); };
  const bus = (a, b, z, r, h, vul = P) => { const [x, y] = iso(a, b, z); return pad(`M${x - r} ${y - h}v${h}a${r} ${r * 0.3} 0 0 0 ${2 * r} 0v${-h}z`, vul, 1.3) + pad(`M${x + r * 0.3} ${y - h}v${h + r * 0.28}q${r * 0.6}-1 ${r * 0.7}-${r * 0.28}v${-h}z`, H, 0.6) + `<ellipse cx="${x}" cy="${y - h}" rx="${r}" ry="${r * 0.3}" fill="${P}" stroke="${I}" stroke-width="1.3"/>`; };
  const pop = (a, b, vul, s) => { const [x, y] = iso(a, b); return `<g transform="translate(${x} ${y}) scale(${s})">${klerk(0, 0, '', vul, vul === A ? AD : H).replace(' id=""', '')}</g>`; };
  const OP = [
    // resultaat: vitrine met een vel erin, waterpas ernaast
    () => kist(-34, -34, 0, 68, 68, 8, L, H) + kist(-28, -28, 8, 56, 56, 50, 'none', 'none', 'none', 1.2) + lijn3([[-28, -28, 8], [-28, -28, 58]], 0.6) + `<g transform="translate(-16 -46)">${blad(0, 0, 32, 38)}</g>` + pad('M-23-34l10-14M14-20l12-18', 'none', 0.8) + kist(52, 10, 0, 54, 9, 12, P, H) + (([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="3" fill="${A}" stroke="${I}"/>`)(iso(79, 14, 12)),
    // grenzen: slagboom tussen twee zuilen, hangslot
    () => kist(-60, 14, 0, 16, 16, 40, 'url(#ets-steen)', H) + kist(-63, 11, 40, 22, 22, 6, P, H) + kist(40, 14, 0, 16, 16, 40, 'url(#ets-steen)', H) + kist(37, 11, 40, 22, 22, 6, P, H) + reeks(6, i => kist(-44 + i * 14, 18, 22, 14, 6, 8, i % 2 ? P : D, H, i % 2 ? P : D, 1)) +
      '<g transform="translate(96 10)">' + pad('M-10-16v-12a10 10 0 0 1 20 0v12', 'none', 4) + vak(-15, -17, 30, 24, A, 1.5, 3) + rond(0, -7, 3.5, I, 0) + pad('M0-7v8', 'none', 2.4) + '</g>',
    // ploeg: drie klerken
    () => pop(-42, 22, P, 0.52) + pop(42, -22, P, 0.52) + pop(34, 34, A, 0.62),
    // handen: gereedschapskist en een stekker aan een snoer
    () => kist(-46, -16, 0, 72, 40, 26, L, D) + kist(-49, -19, 26, 78, 46, 5, P, H) + lijn3([[-32, 4, 31], [-32, 4, 48], [12, 4, 48], [12, 4, 31]], 4) + kist(-16, 23, 8, 12, 2, 9, P, H) +
      '<g transform="translate(92 2)">' + pad('M-6 6q-40 30-66 12', 'none', 3) + pad('M-8-12h22a12 12 0 0 1 0 24h-22z', A, 1.5) + pad('M26-5h16M26 5h16', 'none', 3.4) + '</g>',
    // geheugen: kaartenbak met laden en drie boeken
    () => kist(-56, -20, 0, 66, 44, 46, P, H) + reeks(3, r => reeks(2, k => vorm([[-53 + k * 32, 24, 3 + r * 15], [-24 + k * 32, 24, 3 + r * 15], [-24 + k * 32, 24, 15 + r * 15], [-53 + k * 32, 24, 15 + r * 15]], (r + k) % 2 ? L : P, 0.9) + (([x, y]) => rond(x, y, 1.8, I, 0))(iso(-38 + k * 32, 24, 9 + r * 15)))) +
      kist(34, -14, 0, 11, 34, 42, A, AD) + kist(47, -14, 0, 9, 34, 36, P, H) + kist(58, -14, 0, 13, 34, 46, V, H) + [44, 71].map(a => lijn3([[a, 20, 8], [a - 8, 20, 8]], 1)).join(''),
    // gesprek: bureau met vellen en een lamp
    () => [[-60, 24], [52, 24], [52, -30]].map(([a, b]) => kist(a, b, 0, 6, 6, 26, P, H)).join('') + kist(-64, -34, 26, 126, 68, 5, L, H) + reeks(5, i => kist(-40 + (i % 2) * 2, -12, 31 + i * 3, 34, 28, 3, P, H, P, 0.8)) + kist(8, 0, 31, 30, 24, 1, P, H, A, 1) +
      (([x, y]) => pad(`M${x} ${y}v-22l-14-10`, 'none', 2) + pad(`M${x - 28} ${y - 30}l18-9 6 11-16 8z`, H, 1.2))(iso(44, -22, 31)),
    // model: motorblok met drie cilinders en een vliegwiel
    () => kist(-52, -26, 0, 92, 52, 26, A, AD) + reeks(3, i => vorm([[-46 + i * 29, 26, 4], [-24 + i * 29, 26, 4], [-24 + i * 29, 26, 21], [-46 + i * 29, 26, 21]], P, 1)) + reeks(3, i => bus(-36 + i * 28, 0, 26, 12, 20, V)) +
      '<g transform="translate(84 -6)">' + `<ellipse cx="5" cy="2" rx="22" ry="25" fill="${D}" stroke="${I}" stroke-width="1.3"/>` + `<ellipse rx="22" ry="25" fill="${P}" stroke="${I}" stroke-width="1.6"/><ellipse rx="16" ry="19" fill="${L}" stroke="${I}"/><ellipse rx="5" ry="6" fill="${P}" stroke="${I}" stroke-width="1.4"/>` + pad('M0-19v13M0 6v13M-16 0h11M5 0h11', 'none', 2.4) + '</g>'
  ];
  function lagen(svg, ids, gekozen) {
    const schaal = (svg.clientWidth || 480) / 520, maat = Math.max(19, 15 / schaal), stap = 124;
    svg.setAttribute('viewBox', `0 0 520 ${ids.length * stap + 62}`);
    const M = 118; // halve plaat
    let uit = pad(`M236 70V${ids.length * stap}`, 'none', 1.2, 'stroke-dasharray="3 6"');
    for (let i = ids.length - 1; i >= 0; i--) {
      const aan = gekozen.includes(ids[i]), y = 78 + i * stap, plaat = [[-M, -M], [M, -M], [M, M], [-M, M]];
      uit += `<g class="laag${aan ? ' aan' : ''}" data-laag="${ids[i]}"><g class="schuif"><g transform="translate(236 ${y})">` +
        vorm([[-M, M, 0], [M, M, 0], [M, M, -11], [-M, M, -11]], L, 1.4) + vorm([[M, -M, 0], [M, M, 0], [M, M, -11], [M, -M, -11]], H, 1.4) + vorm(plaat, 'var(--laagvlak)', 1.6) +
        vorm(plaat.map(q => q.map(n => n * 0.94)), 'none', 0.6) + OP[i]() + '</g>' + label({ x: 484 - maat, y: y - 8, n: i + 1, naar: [236 + 180, y - 1], maat, aan }) + '</g></g>';
    }
    svg.innerHTML = uit;
  }

  /* ---------- 3. motoren in doorsnede: meer cilinders is een groter model ---------- */
  function motor(n) {
    const b = 34 * n + 20, x = 100 - b / 2; let uit = '';
    for (let k = 0; k < n; k++) {
      const cx = x + 27 + k * 34, hoog = k % 2 ? 58 : 42, kruk = cx + (k % 2 ? 7 : -7);
      uit += vak(cx - 13, 28, 26, 66, P, 1.3) + pad(`M${cx - 13} 28h26v${hoog - 28}h-26z`, 'url(#ets-zand)', 0.6) + vak(cx - 11, hoog, 22, 18, A, 1.4) + pad(`M${cx - 11} ${hoog + 4}h22M${cx - 11} ${hoog + 8}h22`, 'none', 1) +
        pad(`M${cx - 3} ${hoog + 14}L${kruk - 4} 116h8L${cx + 3} ${hoog + 14}z`, L, 1.2) + rond(kruk, 117, 7, P, 1.5) + vak(cx - 5, 10, 10, 14, P, 1.2) + vak(cx - 7, 15, 14, 4, D, 1) + pad(`M${cx} 24v8`, 'none', 1.6);
    }
    return `<svg viewBox="0 0 200 156" aria-hidden="true">` + vak(x, 24, b, 74, H, 1.6, 4) + reeks(6, i => pad(`M${x - 6} ${32 + i * 10}h6M${x + b} ${32 + i * 10}h6`, 'none', 2)) + pad(`M${x - 4} 98h${b + 8}l-8 42h${-b + 8}z`, L, 1.6) + pad(`M${x + 6} 104h${b - 12}l-5 28h${-b + 22}z`, P, 1) +
      pad(`M${x - 14} 117h${b + 28}`, 'none', 4) + uit + vak(x - 22, 96, 9, 42, D, 1.4, 3) + '</svg>';
  }

  /* ---------- 4. de stekker van MCP ---------- */
  function stekker(svg, pennen) {
    const schaal = (svg.clientWidth || 1000) / 860, maat = Math.max(18, 15 / schaal), T = Math.max(19, 13.5 / schaal);
    const y = i => 122 + i * 44;
    const tandwiel = (cx, cy, r, n) => pad('M' + Array.from({ length: n * 4 }, (_, k) => { const a = k / (n * 4) * 6.283, q = k % 4 < 2 ? r : r * 0.8; return (cx + Math.cos(a) * q).toFixed(1) + ' ' + (cy + Math.sin(a) * q).toFixed(1); }).join('L') + 'z', L, 1.2) + rond(cx, cy, r * 0.3, P, 1.2);
    svg.innerHTML =
      // het programma, opengezaagd: Claude zit erin
      doos(14, 90, 176, 200, 26, 'url(#ets-steen)') + vak(28, 104, 148, 172, P, 1.3) + reeks(8, i => pad(`M${40 + i * 18} 108v148`, 'none', 0.35)) + klerk(98, 246, 'st-klerk', A, AD) + bureau(38, 246, 128, 276) +
      // snoer en stekkerhuis
      pad('M190 196q22 0 30-4t30-2', 'none', 13) + `<path d="M190 196q22 0 30-4t30-2" fill="none" stroke="${P}" stroke-width="7"/>` + pad('M196 192l6 7M206 192l6 6M216 189l6 6M226 187l6 6M236 186l6 6', 'none', 1) +
      doos(250, 96, 92, 188, 18, H) + vak(262, 108, 68, 164, P, 1.2) +
      // de server, opengezaagd
      doos(408, 90, 262, 200, 26, 'url(#ets-steen)') + vak(422, 104, 234, 172, P, 1.3) + tandwiel(628, 138, 22, 10) + tandwiel(626, 188, 26, 12) + tandwiel(630, 242, 22, 10) +
      pennen.map((p, i) => `<g class="pen" id="pen-${i}">` + pad(`M272 ${y(i)}h${70}`, 'none', 3) + vak(268, y(i) - 6, 10, 12, D, 1) + vak(342, y(i) - 9, 76, 18, A, 1.5, 3) + pad(`M348 ${y(i) + 5}h64`, 'none', 1) + pad(`M418 ${y(i)}h22`, 'none', 3) + rond(444, y(i), 5, P, 1.4) + `<text x="456" y="${y(i)}" dy=".34em" style="font-size:${T}px">${p}</text></g>`).join('') +
      // de dienst: een brievenbus, half open
      pad('M684 190h34', 'none', 13) + `<path d="M680 190h40" stroke="${P}" stroke-width="7"/>` +
      pad('M758 236h28v70h-28z', H, 1.5) + pad('M720 240v-84a38 38 0 0 1 38-38h50a38 38 0 0 1 38 38v84z', P, 1.7) + pad('M796 240v-84a38 38 0 0 0-30-37h42a38 38 0 0 1 38 38v83z', H, 1.2) + pad('M728 232v-74a29 29 0 0 1 58 0v74z', D, 1.3) +
      [[734, 196], [740, 186], [732, 206]].map(([a, b]) => vak(a, b, 40, 27, P, 1.2) + pad(`M${a} ${b}l20 14 20-14`, 'none', 1)).join('') + pad('M832 120v-26h-18v13h18', P, 1.4) + pad('M690 306h166', 'none', 1.6) +
      [[1, 98, [98, 112]], [2, 300, [300, 112]], [3, 540, [540, 108]], [4, 380, [380, 118]], [5, 772, [772, 122]]].map(([n, x, naar]) => label({ x, y: 40, n, naar, maat })).join('');
  }

  window.Tekening = { werkplek, lagen, motor, stekker };
})();
