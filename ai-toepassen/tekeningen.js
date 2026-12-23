/* De tekeningen van deze pagina: de werkplek zonder dak, de zeven lagen, de vier motoren en de stekker van MCP.
   Stijl: een bureau van boven. Spullen liggen los neer, vlakke kleur zonder omtrek, met een zachte schaduw ernaast.
   Elk hulpmiddel heeft op de hele pagina dezelfde kleur (zie KLEUR). Alleen tekenen, geen gedrag. */
(function () {
  'use strict';
  const { bordje, reeks, f1 } = window.Helder;
  const INKT = '#28164a', WIT = '#ffffff', GRIJS = '#cfc3e8', BLEEK = '#e6dbfb', HOUT = '#f6cf9d', HOUT2 = '#dfa869';
  // per hulpmiddel: [vol, donkere tint, lichte tint]
  const KLEUR = {
    claude: ['#8f62f2', '#6a35c9', '#ddcdff'], regels: ['#ffd034', '#e5a90c', '#fff0b3'], koppeling: ['#1fbfd2', '#0b8c9e', '#c3f1f6'], skill: ['#ff8b3d', '#dc6414', '#ffdcc2'],
    sub: ['#35bd79', '#1b8a53', '#c9f2da'], hook: ['#f24b6e', '#c4284b', '#ffd3dc'], artifact: ['#4482ff', '#2358d3', '#d2e1ff'], gesprek: ['#f58ac4', '#c94f91', '#ffdcef']
  };
  const vlek = (d, vul) => `<path d="${d}" fill="${vul}"/>`;
  const lijn = (d, kleur = INKT, dik = 2) => `<path d="${d}" fill="none" stroke="${kleur}" stroke-width="${dik}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const vak = (x, y, b, h, vul, r = 0) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(b)}" height="${f1(h)}" rx="${r}" fill="${vul}"/>`;
  const rond = (x, y, r, vul) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${vul}"/>`;
  const zet = (x, y, inhoud, s = 1, draai = 0) => `<g transform="translate(${f1(x)} ${f1(y)})${draai ? ` rotate(${draai})` : ''}${s === 1 ? '' : ` scale(${s})`}">${inhoud}</g>`;
  const schaduw = (x, y, b, h, r = 6, d = 6) => `<rect x="${f1(x + d)}" y="${f1(y + d)}" width="${f1(b)}" height="${f1(h)}" rx="${r}" fill="${INKT}" opacity=".13"/>`;
  const toeval = zaad => () => (zaad = (zaad * 16807) % 2147483647) / 2147483647; // vast toeval: elke keer dezelfde rommel

  /* ---------- losse spullen, elk rond of vanaf hun eigen nulpunt ---------- */
  const blad = (b = 30, h = 38, streep = GRIJS) => schaduw(-b / 2, -h / 2, b, h, 3, 3) + vak(-b / 2, -h / 2, b, h, WIT, 3) + lijn(reeks(4, i => `M${-b / 2 + 5} ${f1(-h / 2 + 8 + i * (h - 14) / 3.4)}h${i === 3 ? b - 17 : b - 10}`), streep, 2.4);

  // robot achter een bureau: (0, 0) is het midden van de bureaurand, de handen liggen op het blad
  const robot = ([vol, diep, licht], handen = true) =>
    vak(-58, -62, 116, 60, BLEEK, 26) + vak(-46, -46, 92, 56, diep, 22) + vak(-46, -46, 92, 46, vol, 22) +
    (handen ? lijn('M-42 -14q-14 26 6 44M42 -14q14 26 -6 44', vol, 17) + rond(-35, 31, 10, licht) + rond(35, 31, 10, licht) : '') +
    lijn('M0 -112v-16', diep, 5) + rond(0, -131, 7, '#ffd034') + vak(-50, -92, 12, 24, diep, 5) + vak(38, -92, 12, 24, diep, 5) + vak(-42, -114, 84, 72, diep, 24) + vak(-42, -114, 84, 66, vol, 24) +
    vak(-32, -103, 64, 44, INKT, 15) + vak(-20, -92, 10, 15, WIT, 5) + vak(10, -92, 10, 15, WIT, 5) + lijn('M-8 -70q8 6 16 0', WIT, 3.4);

  const bureau = (b, h) => schaduw(-b / 2, 0, b, h, 14, 9) + vak(-b / 2, 0, b, h, HOUT2, 14) + vak(-b / 2, 0, b, h - 9, HOUT, 14) + lijn(`M${-b / 2 + 22} ${h - 30}h${b * 0.3}M${b * 0.12} ${h - 24}h${b * 0.24}`, '#efbf84', 3);
  const potlood = kleur => vak(-34, -5, 56, 10, kleur, 2) + vak(-40, -5, 9, 10, '#f58ac4', 3) + vlek('M22 -5L38 0L22 5Z', '#ffe6c4') + vlek('M32 -2L38 0L32 2Z', INKT);
  const briefje = () => schaduw(-36, -36, 72, 72, 3, 5) + vlek('M-36 -36H36V20L20 36H-36Z', KLEUR.regels[0]) + vlek('M36 20H20V36Z', KLEUR.regels[1]) + lijn('M-24 -20h34', INKT, 5) + lijn('M-24 -5h46M-24 7h38M-24 19h30', '#a87900', 3) + rond(0, -34, 7, KLEUR.hook[0]) + rond(-2, -36, 2.4, WIT);
  const map = (kleur, b = 112, h = 84) => vlek(`M0 8q0-8 8-8h30l9 11h${b - 55}q8 0 8 8v${h - 27}q0 8-8 8H8q-8 0-8-8Z`, kleur);
  const NAMEN = ['sponsors', 'jubileum', 'notulen', 'toernooi', 'weekbrief'];
  const kast = tekst => reeks(5, i => zet(14, 16 + i * 35, map(i % 2 ? KLEUR.skill[1] : KLEUR.skill[0]) + vak(12, 17, 88, 15, WIT, 3) + (tekst ? `<text x="56" y="29" text-anchor="middle" style="font-size:12.5px">${NAMEN[i]}</text>` : lijn('M20 24.5h50', GRIJS, 4)))) + vak(6, 212, 128, 34, '#b99cf2', 8) + vak(48, 224, 44, 9, WIT, 4);
  const kastbak = () => schaduw(0, 0, 140, 250, 12, 8) + vak(0, 0, 140, 250, '#cfbaf8', 12) + vak(9, 9, 122, 210, '#f7f2ff', 6);
  const openMap = () => schaduw(-52, -34, 104, 70, 6, 5) + vak(-52, -34, 104, 70, KLEUR.skill[1], 6) + vak(-46, -29, 45, 60, WIT, 2) + vak(1, -29, 45, 60, WIT, 2) + lijn('M-38 -17h28M-38 -6h28M-38 5h20M9 -17h28M9 -6h22M9 5h28', GRIJS, 3) + lijn('M-38 17l4 5l8 -9M9 17l4 5l8 -9', KLEUR.skill[1], 4);
  // poort van voren: 120 breed, de voeten staan op y = 0
  const poort = () => vak(-60, -118, 120, 22, KLEUR.hook[1], 8) + vak(-60, -118, 120, 16, KLEUR.hook[0], 8) + [-60, 40].map(x => vak(x, -106, 20, 106, KLEUR.hook[1], 4) + vak(x, -106, 13, 106, KLEUR.hook[0], 4) + reeks(3, i => rond(x + 6.5, -82 + i * 27, 3.4, WIT))).join('');
  const lamp = () => vlek('M-15 -118v-7a15 15 0 0 1 30 0v7Z', 'var(--lamp, #ffd3dc)') + vak(-20, -120, 40, 6, INKT, 3);
  const bord = () => schaduw(-68, -84, 136, 160, 12, 7) + lijn('M-44 70l-8 22M44 70l8 22', KLEUR.artifact[1], 9) + vak(-68, -84, 136, 160, KLEUR.artifact[1], 12) + vak(-68, -84, 136, 153, KLEUR.artifact[0], 12) + vak(-56, -72, 112, 129, WIT, 5) + vak(-46, -61, 62, 10, INKT, 4) + vak(-46, -45, 84, 6, GRIJS, 3) +
    [[24, 'claude'], [46, 'skill'], [34, 'sub'], [66, 'artifact']].map(([h, k], i) => vak(-44 + i * 23, 46 - h, 17, h, KLEUR[k][0], 3)).join('') + lijn('M-48 47h96', INKT, 2.5) + vlek('M30 -72h26v34Z', '#e8f0ff');
  // brievenbus van voren, de voet staat op y = 58
  const bus = () => vak(-6, 20, 12, 40, '#9a86c4', 3) + vlek('M-40 30V-12A30 30 0 0 1 -10 -42H10A30 30 0 0 1 40 -12V30Z', '#9a86c4') + vlek('M-40 24V-12A30 30 0 0 1 -10 -42H10A30 30 0 0 1 40 -12V24Z', WIT) + vak(-25, -14, 50, 9, INKT, 4.5) + zet(0, 8, vak(-19, -8, 38, 24, KLEUR.koppeling[2], 3) + lijn('M-17 -6L0 7L17 -6', KLEUR.koppeling[1], 3)) + lijn('M40 -8h12v-24', INKT, 4) + vak(40, -40, 20, 13, KLEUR.koppeling[0], 2);
  const mens = (trui, haar) => `<ellipse cx="4" cy="6" rx="32" ry="20" fill="${INKT}" opacity=".13"/><ellipse rx="32" ry="19" fill="${trui}"/>` + rond(0, 0, 15, '#f3c19a') + vlek('M-15 1A15 15 0 0 1 15 1Q0 -7 -15 1Z', haar);
  const struik = r => rond(4, 5, r, 'rgb(40 22 74 / .1)') + rond(0, 0, r, '#7ecb62') + [[-0.4, -0.35], [0.38, -0.2], [-0.05, 0.42]].map(([x, y]) => rond(x * r, y * r, f1(r * 0.42), '#9bdc7c')).join('');
  const koker = d => lijn(d, '#0b8c9e', 25) + lijn(d, KLEUR.koppeling[0], 19) + lijn(d, '#e2fafc', 9);

  /* ---------- 1. de werkplek zonder dak ---------- */
  // alle plekken op een breed en op een smal scherm; onder plek staat waar een blaadje langskomt
  const BREED = {
    maat: [1120, 600], kamer: [160, 22, 742, 556], deur: [888, 424, 232, 116], claude: [500, 176, 380, 152], hulp: [420, 442, 240, 104], briefje: [352, 226], kast: [736, 62], poort: [826, 540], bord: [1012, 172], bus: [66, 306],
    koker: 'M108 306H235M235 248V496M235 248H296M235 496H288', potlood: [604, 296, -14], boek: [622, 236], plant: [204, 80], mensen: [[985, 460], [1056, 500], [1068, 424]], struiken: [[40, 60, 34], [96, 96, 22], [60, 520, 38], [118, 556, 20], [946, 566, 24], [1090, 326, 24]],
    een: [428, 268], rommel: [404, 196, 262, 108], rommel2: [312, 452, 200, 66],
    plek: { mail: [66, 306], koker: [235, 306], boven: [235, 248], onder: [235, 496], bureau: [500, 262], hulp: [420, 496], luik: [500, 262], hal: [700, 480], poort: [826, 490], buiten: [985, 482], gleuf: [880, 172], vitrine: [1012, 180] },
    cijfers: [[330, 122, 352, 196], [196, 190, 235, 268], [752, 350, 782, 296], [560, 404, 462, 386], [690, 546, 768, 512], [956, 310, 984, 262]]
  };
  const SMAL = {
    maat: [620, 846], kamer: [14, 14, 592, 632], deur: [434, 634, 126, 212], claude: [268, 170, 296, 142], hulp: [226, 462, 216, 104], briefje: [164, 216], kast: [448, 42], poort: [497, 634], bord: [262, 748], bus: [70, 748],
    koker: 'M70 700V240M70 240H108M70 514H106', potlood: [350, 282, -14], boek: [352, 224], plant: [58, 62], mensen: [[470, 740], [540, 786], [440, 806]], struiken: [[592, 704, 26], [160, 822, 20], [376, 826, 18]],
    een: [220, 280], rommel: [208, 184, 196, 104], rommel2: [130, 474, 180, 66],
    plek: { mail: [70, 748], koker: [70, 640], boven: [70, 240], onder: [70, 514], bureau: [268, 256], hulp: [226, 516], luik: [268, 256], hal: [480, 420], poort: [497, 590], buiten: [470, 760], gleuf: [390, 560], vitrine: [262, 756] },
    cijfers: [[116, 146, 150, 190], [120, 366, 70, 366], [446, 336, 478, 282], [350, 402, 268, 402], [398, 604, 446, 590], [356, 676, 326, 700]]
  };
  const HULP = [['regels', 'CLAUDE.md'], ['koppeling', 'MCP'], ['skill', 'Skill'], ['sub', 'Subagent'], ['hook', 'Hook'], ['artifact', 'Artifact']];

  function werkplek(svg, smal) {
    const o = smal ? SMAL : BREED, [B, H] = o.maat, schaal = (svg.clientWidth || (smal ? 358 : 1100)) / B, maat = Math.max(16, 14.5 / schaal);
    const [kx, ky, kb, kh] = o.kamer, [cx, cy, cb, ch] = o.claude, [hx, hy, hb, hh] = o.hulp, los = (p, inhoud) => zet(p[0], p[1], inhoud, 1, p[2]);
    // aan: het ding zelf. uit: alleen de plek waar het hoort, als stippellijn
    const deel = (id, inhoud, plek) => `<g class="deel uit" id="d-${id}"><g class="ding">${inhoud}</g><g class="plek">${plek}</g></g>`;
    const stip = (x, y, b, h, r = 10) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}"/>`;
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`);
    svg.innerHTML =
      vak(0, 0, B, H, '#d3f0bd') + o.struiken.map(([x, y, r]) => zet(x, y, struik(r))).join('') +
      // de kamer: muur, vloer, kleed en de deur naar buiten
      schaduw(kx, ky, kb, kh, 16, 10) + vak(kx, ky, kb, kh, '#a889ea', 16) + vak(kx + 13, ky + 13, kb - 26, kh - 26, '#f3ecff', 6) +
      lijn(reeks(Math.floor((kh - 40) / 46), i => `M${kx + 14} ${ky + 58 + i * 46}h${kb - 28}`), '#e8dcfd', 2) + vak(...o.deur, '#fbe7c6') + vak(cx - cb / 2 - 24, cy - 74, cb + 48, ch + 108, '#dccbff', 26) +
      zet(o.plant[0], o.plant[1], rond(5, 6, 26, 'rgb(40 22 74 / .12)') + rond(0, 0, 25, '#ff9d76') + struik(20)) +
      o.mensen.map(([x, y], i) => zet(x, y, mens(['#ffb14a', '#7aa5ff', '#f58ac4'][i], ['#6b3f1d', '#2b2140', '#b8651f'][i]))).join('') +
      deel('koppeling', koker(o.koker), `<path d="${o.koker}"/>`) + zet(o.bus[0], o.bus[1], bus()) +
      zet(cx, cy, bureau(cb, ch)) + `<g id="d-ai">${zet(cx, cy, robot(KLEUR.claude))}</g>` + zet(cx, cy + 74, blad(52, 64)) + los(o.potlood, potlood(KLEUR.artifact[0])) +
      deel('regels', zet(o.briefje[0], o.briefje[1], briefje(), 1, -6), stip(o.briefje[0] - 36, o.briefje[1] - 36, 72, 72, 4)) +
      `<g id="d-stapel"></g><g id="d-open" hidden>${zet(o.boek[0], o.boek[1], openMap(), 1, 5)}</g>` +
      zet(o.kast[0], o.kast[1], kastbak()) + deel('skill', zet(o.kast[0], o.kast[1], kast(!smal)), stip(o.kast[0] + 18, o.kast[1] + 18, 104, 192)) +
      deel('sub', zet(hx, hy, bureau(hb, hh)) + `<g id="d-hulp">${zet(hx, hy, robot(KLEUR.sub), 0.86)}</g>` + zet(hx, hy + 58, blad(44, 54)), stip(hx - hb / 2, hy, hb, hh, 14) + stip(hx - 36, hy - 98, 72, 90, 22)) + '<g id="d-stapel2"></g>' +
      '<g id="d-vel" hidden>' + blad(38, 48, KLEUR.claude[0]) + '</g>' +
      deel('hook', zet(o.poort[0], o.poort[1], poort() + `<g id="d-lamp">${lamp()}</g>`), stip(o.poort[0] - 60, o.poort[1] - 118, 120, 118, 8) + stip(o.poort[0] - 40, o.poort[1] - 96, 80, 96, 2)) +
      `<g id="d-alarm" hidden>${zet(o.poort[0], o.poort[1], lijn('M-30 -134l-14 -8M-20 -148l-8 -13M0 -153v-15M20 -148l8 -13M30 -134l14 -8', KLEUR.hook[0], 5))}</g>` +
      deel('artifact', zet(o.bord[0], o.bord[1], bord()), stip(o.bord[0] - 68, o.bord[1] - 84, 136, 160, 12)) +
      HULP.map(([id, naam], i) => { const [x, y, nx, ny] = o.cijfers[i]; return bordje({ x, y, n: i + 1, naam: smal ? '' : naam, naar: [nx, ny], maat }).replace('<g ', `<g id="d-n-${id}" `); }).join('');
    return o;
  }

  // één samenvatting op een vaste plek, of n mails slordig neergelegd binnen [x, y, b, h]
  function rommel(n, [x, y, b, h]) {
    const r = toeval(7 + n);
    return b === undefined ? zet(x, y, blad(40, 50, KLEUR.sub[0]), 1, -7) : reeks(n, () => zet(x + 14 + r() * (b - 28), y + 14 + r() * (h - 28), blad(28, 35, KLEUR.koppeling[0]), 1, Math.round(r() * 70 - 35)));
  }

  /* ---------- 2. motoren in doorsnede: meer cilinders is een groter model ---------- */
  function blok(n) {
    const b = 34 * n + 20, x = 100 - b / 2; let uit = '';
    for (let k = 0; k < n; k++) {
      const cx = x + 27 + k * 34, hoog = k % 2 ? 58 : 42, kruk = cx + (k % 2 ? 7 : -7);
      uit += vak(cx - 13, 28, 26, 68, WIT, 3) + vak(cx - 13, 28, 26, hoog - 26, '#ffe28a', 3) + vak(cx - 3, 10, 6, 24, INKT, 2) + vak(cx - 7, 13, 14, 8, '#ffd034', 2) +
        lijn(`M${cx} ${hoog + 12}L${kruk} 117`, '#8e97b5', 7) + vak(cx - 12, hoog, 24, 19, KLEUR.claude[1], 4) + lijn(`M${cx - 9} ${hoog + 6}h18`, KLEUR.claude[2], 2.4) + rond(kruk, 117, 9, INKT) + rond(kruk, 117, 4, WIT);
    }
    return lijn(reeks(5, i => `M${x - 5} ${36 + i * 12}h${b + 10}`), KLEUR.claude[1], 5) + vak(x, 22, b, 80, KLEUR.claude[0], 9) + vlek(`M${x - 6} 98h${b + 12}l-8 38q-2 6 -8 6h${-b + 4}q-6 0 -8 -6Z`, KLEUR.claude[1]) + vlek(`M${x + 6} 104h${b - 12}l-6 28h${-b + 24}Z`, '#efe6ff') +
      lijn(`M${x - 14} 117h${b + 28}`, INKT, 6) + uit + vak(x - 24, 94, 11, 46, '#ffd034', 5);
  }
  const motor = n => `<svg viewBox="0 0 200 150" aria-hidden="true">${blok(n)}</svg>`;

  /* ---------- 3. zeven lagen ---------- */
  // elke laag is een schuin blad in zijn eigen kleur, met de spullen er rechtop op. (0, 0) is het midden van het blad
  const vloer = (x, y, b) => `<ellipse cx="${x}" cy="${y}" rx="${b}" ry="${f1(b * 0.24)}" fill="${INKT}" opacity=".15"/>`;
  const sta = (x, y, s, voet, inhoud, breed) => vloer(x, y, breed) + zet(x, y - voet * s, inhoud, s);
  const LAAG = {
    resultaat: ['artifact', () => sta(0, 16, 0.6, 90, bord(), 48) + sta(96, 8, 0.8, 14, rond(0, 0, 18, KLEUR.sub[0]) + lijn('M-8 0l6 7l11 -13', WIT, 5), 16)],
    grenzen: ['hook', () => sta(-26, 20, 0.72, 0, poort() + lamp(), 52) + sta(80, 12, 0.9, 16, lijn('M-12 -14v-10a12 12 0 0 1 24 0v10', INKT, 6) + vak(-21, -16, 42, 34, '#ffd034', 7) + rond(0, -2, 5, INKT) + lijn('M0 -2v9', INKT, 4), 22)],
    ploeg: ['sub', () => [[-76, 2, 0.44], [76, 2, 0.44], [0, 24, 0.56]].map(([x, y, s], i) => sta(x, y, s, 8, robot(i === 2 ? KLEUR.claude : KLEUR.sub, false), 58 * s)).join('')],
    handen: ['koppeling', () => sta(-48, 22, 0.86, 84, `<g transform="translate(-56 0)">${map(KLEUR.skill[1])}${vlek('M0 26q0-8 8-8h96q8 0 8 8v50q0 8-8 8H8q-8 0-8-8Z', KLEUR.skill[0])}${vak(22, 36, 68, 18, WIT, 4)}${lijn('M30 45h42', GRIJS, 4)}</g>`, 50) +
      zet(82, -2, lijn('M-14 0q-28 4 -30 20', KLEUR.koppeling[1], 8) + vak(-16, -20, 38, 40, KLEUR.koppeling[1], 10) + vak(-16, -20, 38, 34, KLEUR.koppeling[0], 10) + lijn('M24 -9h16M24 7h16', INKT, 6))],
    geheugen: ['regels', () => sta(-44, 18, 0.95, 38, briefje(), 36) + sta(56, 16, 0.9, 40, vak(-32, -44, 68, 84, KLEUR.claude[1], 7) + vak(-28, -44, 64, 80, KLEUR.claude[0], 7) + vak(-12, -26, 34, 18, WIT, 4) + reeks(5, i => vak(-37, -36 + i * 16, 13, 6, INKT, 3)), 36)],
    gesprek: ['gesprek', () => zet(-30, 6, blad(56, 66, KLEUR.gesprek[0]), 1, -8) + zet(-84, 8, potlood(KLEUR.artifact[0]), 0.9, -64) + zet(50, -22, vlek('M-40 -22q0-12 12-12h56q12 0 12 12v22q0 12-12 12h-34l-16 16v-16h-6q-12 0-12-12Z', INKT) + [-20, 0, 20].map(x => rond(x, -11, 5.5, WIT)).join(''))],
    model: ['claude', () => vloer(4, 17, 58) + zet(-64, -76, blok(3), 0.66)]
  };
  function lagen(svg, ids, gekozen) {
    const schaal = (svg.clientWidth || 480) / 520, maat = Math.max(17, 14.5 / schaal), stap = 132, X = 226, A = 204, C = 50;
    svg.setAttribute('viewBox', `0 0 520 ${ids.length * stap + 48}`);
    const ruit = (dy, vul) => vlek(`M0 ${-C + dy}L${A} ${dy}L0 ${C + dy}L${-A} ${dy}Z`, vul);
    let uit = `<path d="M${X} 80V${ids.length * stap}" stroke="${GRIJS}" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/>`;
    for (let i = ids.length - 1; i >= 0; i--) {
      const aan = gekozen.includes(ids[i]), [k, spul] = LAAG[ids[i]], [vol, diep, licht] = KLEUR[k], y = 104 + i * stap;
      uit += `<g class="laag${aan ? ' aan' : ''}" data-laag="${ids[i]}"><g class="schuif"><g transform="translate(${X} ${y})">` +
        vlek(`M${-A} 0L0 ${C}L${A} 0V11L0 ${C + 11}L${-A} 11Z`, diep) + ruit(0, aan ? vol : licht) + spul() + '</g>' + bordje({ x: 500 - maat, y: y - 2, n: i + 1, naar: [X + A - 18, y - 2], maat, aan }) + '</g></g>';
    }
    svg.innerHTML = uit;
  }

  /* ---------- 4. de stekker van MCP ---------- */
  function stekker(svg, pennen) {
    const schaal = (svg.clientWidth || 1000) / 860, klein = schaal < 0.7, maat = Math.max(16, 14.5 / schaal), T = Math.max(17, 13 / schaal), [vol, diep, licht] = KLEUR.koppeling, y = i => 122 + i * 46;
    const tandwiel = (cx, cy, r, n, vul) => vlek('M' + Array.from({ length: n * 4 }, (_, k) => { const a = k / (n * 4) * 6.283, q = k % 4 < 2 ? r : r * 0.78; return f1(cx + Math.cos(a) * q) + ' ' + f1(cy + Math.sin(a) * q); }).join('L') + 'Z', vul) + rond(cx, cy, f1(r * 0.3), WIT);
    svg.innerHTML = vak(0, 0, 860, 330, '#f3ecff') +
      // het programma, opengezaagd: Claude zit erin
      schaduw(14, 84, 182, 220, 18, 7) + vak(14, 84, 182, 220, '#a889ea', 18) + vak(27, 97, 156, 194, '#f7f2ff', 8) + zet(105, 236, bureau(140, 54)) + zet(105, 236, robot(KLEUR.claude), 0.82) +
      // het snoer en het stekkerhuis
      lijn('M196 194q22 14 60 0', diep, 17) + lijn('M196 192q22 14 60 0', vol, 11) + schaduw(250, 92, 96, 204, 18, 7) + vak(250, 92, 96, 204, diep, 18) + vak(250, 92, 96, 197, vol, 18) + vak(263, 105, 70, 171, '#e2fafc', 8) +
      // de server, opengezaagd
      schaduw(408, 84, 266, 220, 18, 7) + vak(408, 84, 266, 220, diep, 18) + vak(421, 97, 240, 194, licht, 8) + tandwiel(626, 134, 26, 10, KLEUR.skill[0]) + tandwiel(622, 190, 28, 12, KLEUR.claude[0]) + tandwiel(628, 250, 26, 10, KLEUR.regels[0]) +
      pennen.map((p, i) => vak(400, y(i) - 13, 40, 26, WIT, 5) + `<g class="pen" id="pen-${i}"><g class="ding">` + lijn(`M278 ${y(i)}H350`, KLEUR.regels[1], 6) + rond(278, y(i), 8, KLEUR.regels[1]) + vak(340, y(i) - 9, 94, 18, KLEUR.regels[1], 9) + vak(340, y(i) - 9, 94, 13, KLEUR.regels[0], 6) +
        `</g><g class="plek"><rect x="340" y="${y(i) - 9}" width="94" height="18" rx="9"/></g><text x="448" y="${y(i)}" dy=".34em" style="font-size:${f1(T)}px">${p}</text></g>`).join('') +
      // de dienst: een brievenbus
      lijn('M674 194h52', diep, 17) + lijn('M674 192h52', vol, 11) + vak(700, 296, 160, 34, '#d3f0bd') + zet(762, 212, bus(), 1.45) +
      [[1, 105, [105, 100], 'Programma'], [2, 262, [298, 100], 'Client'], [3, 520, [540, 94], 'MCP-server'], [4, 392, [392, 114], 'Tools'], [5, 740, [762, 154], 'Dienst']].map(([n, x, naar, naam]) => bordje({ x: klein ? naar[0] : x - 30, y: 38, n, naam: klein ? '' : naam, naar, maat })).join('');
  }

  window.Tekening = { werkplek, rommel, lagen, motor, stekker };
})();
