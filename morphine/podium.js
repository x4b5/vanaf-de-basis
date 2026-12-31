/* Het podium: drie muzikanten die je aan en uit zet, een gitarist die er nooit was, en daaronder waar hun klank zit. */
(function () {
  'use strict';
  const { INKT, KLEUR, $, doek, tekst, teken } = window.Teken, S = window.Speler, svg = $('p-podium'), C = $('p-klank');
  const HUID = '#f0c9a4', STAAL = '#dfe5ee', DOF = '#c6cbd6';
  const lijn = (d, k, w) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, vlak = (d, k) => `<path d="${d}" fill="${k}"/>`, rond = (x, y, r, k, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${k}" ${extra}/>`;
  const hoofd = (x, y, haar) => vlak(`M${x - 7} ${y + 12}h14v20h-14Z`, '#dcb08a') + `<ellipse cx="${x}" cy="${y}" rx="17" ry="21" fill="${HUID}"/>` + vlak(haar, INKT);
  const benen = k => lijn('M-14 -118L-22 -8M14 -118L26 -8', k, 25) + lijn('M-22 -4h-14M26 -4h14', INKT, 11);
  const FIG = {
    // bas: twee snaren, een metalen buisje om de vinger
    bas: () => { const K = KLEUR.bas; return benen('#28335f') + vlak('M-36 -214Q0 -230 36 -214L28 -108H-28Z', '#1c2550') + hoofd(0, -250, 'M-18 -250Q-20 -276 2 -274Q22 -272 18 -246Q12 -262 -4 -261Q-14 -260 -18 -250Z') +
      `<g transform="translate(26 -128) rotate(24)">${vlak('M-44 -30Q-22 -20 0 -31Q30 -44 42 -16Q50 8 30 24Q8 36 -12 25Q-30 18 -46 27Q-58 0 -44 -30Z', K)}${vlak('M-176 -8H4V6H-176Z', '#8a4a24')}${vlak('M-206 -13h34v24h-34q-10 -12 0 -24Z', K)}${lijn('M-190 -4H28M-190 3H28', '#fff', 1.8)}${vlak('M20 -10h8v20h-8Z', STAAL)}</g>` +
      lijn('M-32 -204L-74 -176L-90 -196', '#1c2550', 19) + rond(-92, -200, 9, HUID) + `<g transform="translate(-96 -186) rotate(24)"><rect x="-8" y="-15" width="17" height="30" rx="5" fill="${STAAL}" stroke="${INKT}" stroke-width="3"/></g>` + lijn('M32 -204L62 -164L38 -132', '#1c2550', 19) + rond(34, -128, 9, HUID) +
      lijn('M-52 -2L-46 -224L-24 -238', INKT, 4) + lijn('M-72 -2h40', INKT, 6) + `<rect x="-31" y="-246" width="19" height="13" rx="6" fill="${KLEUR.stem}"/>`; },
    drums: () => { const K = KLEUR.drums; return vlak('M-32 -196Q0 -210 32 -196L26 -90H-26Z', '#4a5170') + hoofd(0, -230, 'M-18 -228Q-22 -256 2 -254Q24 -252 17 -226Q14 -240 0 -240Q-14 -240 -18 -228Z') + lijn('M-28 -186L-58 -146L-62 -118', '#4a5170', 17) + lijn('M28 -186L62 -160L58 -128', '#4a5170', 17) + rond(-62, -114, 9, HUID) + rond(58, -124, 9, HUID) + lijn('M-62 -114L-92 -98M58 -124L92 -112', '#c98f4e', 5) +
      vlak('M-112 -92h64v36h-64Z', K) + vlak('M-112 -96h64v8h-64ZM-112 -60h64v7h-64Z', STAAL) + lijn('M-80 -54V-4M-80 -30L-104 -4M-80 -30L-58 -4', INKT, 4) + vlak('M62 -94h62v64h-62Z', K) + vlak('M62 -98h62v8h-62ZM62 -34h62v7h-62Z', STAAL) + lijn('M70 -28V-4M116 -28V-4', INKT, 4) + rond(0, -56, 56, INKT) + rond(0, -56, 50, K) + rond(0, -56, 40, '#fff3e0') + lijn('M-36 -10L-50 -2M36 -10L50 -2', INKT, 5); },
    // bariton: de buis is zo lang dat hij bovenaan een lus maakt
    sax: () => { const K = KLEUR.sax, D = '#b97a0c'; return benen('#3a3154') + vlak('M-36 -214Q0 -230 36 -214L28 -108H-28Z', '#5c4a7a') + hoofd(0, -250, 'M-18 -252Q-20 -276 2 -274Q22 -272 18 -240Q16 -262 -2 -262Q-14 -262 -18 -252Z') +
      lijn('M14 -238H36Q46 -238 46 -228V-222', D, 6) + lijn('M46 -222Q46 -206 58 -206Q72 -206 72 -224Q72 -242 58 -242Q50 -242 50 -230', K, 10) + vlak('M42 -214L54 -214L62 -66Q64 -40 82 -40Q98 -40 99 -62L101 -118Q102 -136 90 -150H140Q128 -136 127 -116L125 -56Q122 -12 82 -12Q42 -12 39 -58Z', K) + `<ellipse cx="115" cy="-151" rx="26" ry="8" fill="${D}"/>` +
      [-192, -174, -156, -124, -106, -88].map(y => rond(50 - (y + 192) * -0.02, y, 6.5, '#fff0c0', `stroke="${D}" stroke-width="2.5"`)).join('') + rond(113, -92, 9, '#fff0c0', `stroke="${D}" stroke-width="3"`) + rond(82, -26, 7, '#fff0c0', `stroke="${D}" stroke-width="3"`) +
      lijn('M-32 -204L-20 -166L34 -172', '#5c4a7a', 18) + rond(40, -174, 9, HUID) + lijn('M34 -204L76 -168L66 -110', '#5c4a7a', 18) + rond(62, -106, 9, HUID); },
    gitaar: () => { const K = KLEUR.gitaar; return benen('#8f98a5') + vlak('M-36 -214Q0 -230 36 -214L28 -108H-28Z', '#a7afba') + hoofd(0, -250, 'M-18 -240Q-26 -276 2 -276Q26 -274 20 -232Q14 -262 -2 -262Q-14 -262 -18 -240Z').replace(/#12183a/g, '#6d7683') +
      `<g transform="translate(20 -136) rotate(-18) scale(-1 1)">${vlak('M-34 -30Q-14 -14 2 -28Q22 -42 34 -20Q42 4 28 22Q6 34 -10 20Q-24 14 -36 26Q-48 0 -34 -30Z', K)}${vlak('M-138 -7H4V6H-138Z', '#5d6672')}${vlak('M-166 -11h30v20h-30Z', K)}${lijn('M-150 -4H20M-150 -1H20M-150 2H20', '#fff', 1.2)}</g>` + lijn('M34 -204L78 -186L92 -172', '#a7afba', 18) + rond(94, -170, 9, HUID) + lijn('M-32 -204L-50 -160L-2 -136', '#a7afba', 18) + rond(2, -134, 9, HUID) + vlak('M-110 -84h62v80h-62Z', '#6d7683') + rond(-79, -38, 22, '#a7afba') + vlak('M-104 -78h50v10h-50Z', '#dfe3e9'); }
  };
  const NAAM = { bas: 'Bas', drums: 'Drums', sax: 'Baritonsax', gitaar: 'Gitaar' };
  function podium() {
    const smal = svg.clientWidth < 640, B = smal ? 700 : 1120, H = smal ? 366 : 380, G = H - (smal ? 60 : 44), plek = smal ? { bas: [125, 0.9], drums: [308, 0.86], sax: [468, 0.9], gitaar: [622, 0.72] } : { bas: [210, 1.02], drums: [460, 1.02], sax: [690, 1.02], gitaar: [955, 1] };
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`); const m = Math.max(17, 15 * B / svg.clientWidth);
    svg.innerHTML = `<rect width="${B}" height="${H}" rx="6" fill="#dfe4f1"/><path d="M0 ${G - 26}H${B}V${H}H0Z" fill="#c2894d"/><path d="M0 ${G - 26}H${B}v7H0Z" fill="#9b6630"/>` + Object.entries(plek).map(([n, [x, s]]) => { const aan = S.aan[n], w = 74 * s;
      return `<g class="speler" data-s="${n}">${aan ? `<path d="M${x - 16} 0H${x + 16}L${x + w * 1.75} ${G + 4}H${x - w * 1.75}Z" fill="${KLEUR[n]}" opacity=".3"/>` : ''}<ellipse cx="${x}" cy="${G + 4}" rx="${w * 1.75}" ry="13" fill="${aan ? '#ffe9ad' : '#a87439'}"/><g transform="translate(${x} ${G}) scale(${s})"${aan ? '' : ` opacity="${n === 'gitaar' ? 0.3 : 0.38}" style="filter:grayscale(1)"`}>${FIG[n]()}</g><rect x="${x - w * 1.5}" y="0" width="${w * 3}" height="${H}" fill="transparent"/><text x="${x}" y="${H - 9}" text-anchor="middle" style="font-size:${m}px;font-weight:600;fill:#fff">${smal && n === 'sax' ? 'Sax' : NAAM[n]}</text></g>`; }).join('');
  }

  /* waar de klank zit: per spoor de sterkte in banden van een derde octaaf. Stil: het gemiddelde over het hele stuk, nagemeten uit klank.js. */
  const BAND = Array.from({ length: 23 }, (_, i) => 31.5 * 2 ** (i / 3)), GEM = { bas: [-33, -30, -27, -21, -17, -17, -17, -20, -24, -26, -27, -28, -30, -32, -35, -36, -38, -39, -41, -43, -46, -49, -52], sax: [-60, -56, -52, -46, -39, -35, -31, -27, -25, -24, -24, -22, -20, -21, -22, -23, -24, -26, -28, -30, -33, -35, -38], drums: [-25, -20, -22, -22, -23, -25, -27, -28, -33, -37, -39, -42, -44, -45, -44, -42, -38, -37, -38, -37, -36, -35, -34], gitaar: [-40, -37, -35, -31, -28, -25, -23, -20, -19, -20, -20, -23, -23, -25, -26, -26, -27, -28, -29, -31, -32, -34, -36] };
  const nu = {}; let buf;
  function meet(n) { const a = S.kijk[n]; buf = buf || new Float32Array(a.frequencyBinCount); a.getFloatFrequencyData(buf); const stap = a.context.sampleRate / a.fftSize; return BAND.map(f => { let s = 1e-9; for (let i = Math.max(1, Math.round(f * 0.891 / stap)); i <= Math.round(f * 1.122 / stap); i++) s += 10 ** (buf[i] / 10); return 10 * Math.log10(s) + 1; }); }
  const xvan = (f, b) => Math.log(f / 31.5) / Math.log(5080 / 31.5) * b;
  function klank() {
    const { c, b, h } = doek(C), v = h - 26, y = d => Math.max(0, Math.min(1, (d + 52) / 40)) * (v - 26);
    for (const f of [50, 100, 200, 500, 1000, 2000]) { const x = xvan(f, b); c.fillStyle = '#d5dae6'; c.fillRect(x, 0, 1, v); tekst(c, (f >= 1000 ? f / 1000 + ' kHz' : f + (b < 520 ? '' : ' Hz')), x, h - 7, '#4a5170', 'center'); }
    for (const n of ['gitaar', 'drums', 'bas', 'sax']) { if (!S.aan[n]) continue; const r = S.speelt && nu[n] || GEM[n]; c.beginPath(); c.moveTo(0, v); r.forEach((d, i) => { const x = xvan(BAND[i], b), w = xvan(BAND[Math.max(0, i - 1)], b); c.bezierCurveTo((x + w) / 2, v - y(r[Math.max(0, i - 1)]), (x + w) / 2, v - y(d), x, v - y(d)); }); c.lineTo(b, v); c.closePath(); c.globalAlpha = n === 'gitaar' ? 0.5 : 0.32; c.fillStyle = KLEUR[n]; c.fill(); c.globalAlpha = 1; c.strokeStyle = KLEUR[n]; c.lineWidth = 3; c.stroke(); }
    c.fillStyle = INKT; c.fillRect(0, v, b, 2);
    let lx = 4; for (const n of ['bas', 'drums', 'sax', 'gitaar']) if (S.aan[n]) { c.fillStyle = KLEUR[n]; c.fillRect(lx, 4, 13, 13); tekst(c, n === 'sax' ? 'Sax' : NAAM[n], lx + 18, 16, INKT, 'left', true); lx += 34 + c.measureText(n === 'sax' ? 'Sax' : NAAM[n]).width; }
  }
  function loop() { if (!S.speelt) { klank(); return; } for (const n in S.kijk) nu[n] = meet(n); klank(); requestAnimationFrame(loop); }

  const ZIN = {
    '': 'Niemand speelt. Zet iemand aan.', bas: 'Alleen de bas. Hij heeft twee snaren, en de bassist schuift er een metalen buisje overheen. Daardoor glijden de tonen in elkaar over.', sax: 'Alleen de sax. Hij speelt lage tonen, maar bij elke toon klinken ook hogere tonen mee. Die komen tot in het gebied waar een gitaar zou zitten.', drums: 'Alleen de drums, zonder bekkens. De trommels zijn op dezelfde tonen gestemd als de bas.',
    'bas drums': 'Bas en drums samen. De bas is boven 300 hertz niet sterk meer, en juist daar klinkt de sax het hardst. Zet hem aan en je hoort dat hij die ruimte vult.', 'bas sax': 'Zonder drums hoor je hoe weinig noten er eigenlijk gespeeld worden.', 'drums sax': 'Zonder bas mist de sax de lage tonen eronder. Hij speelt een melodie, en niemand begeleidt hem.', 'bas drums sax': 'De hele band. Alle instrumenten spelen laag, maar in de grafiek is elk op een andere plek het sterkst. Daardoor kun je ze uit elkaar houden.' };
  function bij() {
    podium(); if (!S.speelt) klank(); document.querySelectorAll('#wie button').forEach(k => k.setAttribute('aria-pressed', S.aan[k.dataset.s]));
    const s = ['bas', 'drums', 'sax'].filter(n => S.aan[n]).join(' ');
    $('podium-tekst').textContent = S.aan.gitaar ? (S.aan.sax || S.aan.bas ? `De gitaar vult alles tussen 100 en 1000 hertz, en laat geen stilte over. ${S.aan.sax ? 'De sax moet nu tegen hem op.' : 'De bas verdwijnt eronder.'}` : 'Een gitaar met volle akkoorden, dus veel tonen tegelijk. Samen vullen die het hele gebied tussen laag en hoog.') : ZIN[s];
  }
  const om = n => { S.zet(n, !S.aan[n]); bij(); };
  $('wie').addEventListener('click', e => { const k = e.target.closest('[data-s]'); if (k) om(k.dataset.s); }); svg.addEventListener('click', e => { const g = e.target.closest('[data-s]'); if (g) om(g.dataset.s); });
  S.schakel($('hoor-band'), async () => { $('podium-tekst').textContent = 'Het stuk wordt uitgerekend.'; const weg = await S.stuk(); bij(); requestAnimationFrame(loop); return weg; });
  teken(bij);
})();
