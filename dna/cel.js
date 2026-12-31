/* De behandeling: twee genen en een rem in een cel in wording, de reis van de stamcellen, en wie een verandering erft. */
(function () {
  'use strict';
  const { bloedcel, pad, vak, rond, INKT, KRAAL, PAARS, toeval, $ } = window.Dna, { bordje, f1, reeks } = window.Helder;
  const BABY = '#ff8a3d', FOUT = PAARS, maatVoor = (svg, b) => Math.max(16, 14.5 / (svg.clientWidth / b));

  /* ---- 4a. twee genen en de rem ---- */
  let geknipt = false, plek = 1;
  const DELEN = {
    1: ['Foetaal gen', 'Codeert voor γ-globine, het deel van foetaal hemoglobine dat na de geboorte wordt vervangen. De sikkelmutatie zit hier niet in.'],
    2: ['De rem', 'Het eiwit BCL11A. Na de geboorte bindt het voor het foetale gen en houdt het dat vrijwel stil. De behandeling zorgt dat rode bloedcellen in wording dit eiwit nauwelijks nog maken.'],
    3: ['Volwassen gen', 'Codeert voor β-globine en neemt het na de geboorte over. Bij sikkelcelziekte zit hier de mutatie, en daardoor kan dit hemoglobine vezels vormen.'],
    4: ['Het mengsel', 'Beide soorten zitten samen in één bloedcel. Zit er genoeg foetaal hemoglobine tussen, dan vormt de rest nauwelijks nog vezels.']
  };
  // een schets van het verloop: hoog bij de geboorte, na een half jaar grotendeels voorbij
  const baby = m => geknipt ? Math.max(0.44, 0.06 + 0.74 * Math.exp(-m / 3.6)) : 0.06 + 0.74 * Math.exp(-m / 3.6);
  // het afschrift (RNA) dat van een gen naar de cel gaat: hoe actiever het gen, hoe meer strengen
  const afschrift = (x, naar, aan, kleur) => reeks(Math.round(aan * 5), i => pad(`M${x + i * 16} 150q-12 18 0 36t${naar} 46`, 'none', 6, kleur));
  function tekenFabriek() {
    const m = Number($('leeftijd').value), f = baby(m), svg = $('fabriek'), maat = maatVoor(svg, 760);
    const smal = svg.clientWidth < 560;
    $('o-leeftijd').textContent = m === 0 ? 'net geboren' : m < 24 ? m + (m === 1 ? ' maand' : ' maanden') : m / 12 + ' jaar';
    let s = vak(0, 0, 760, 420, '#ffe6d3');
    // een stuk chromosoom 11: kralen met daarop de twee genen
    const y0 = 116, q0 = toeval(9);
    s += vak(150, y0 - 32, 190, 64, geknipt || f > 0.3 ? BABY : '#ffd9bb', 20) + vak(500, y0 - 32, 190, 64, FOUT, 20) + pad(`M0 ${y0}H760`, 'none', 4);
    s += reeks(34, i => rond(12 + i * 22.4, y0, 9, KRAAL['ACGT'[Math.floor(q0() * 4)]]));
    // de rem zit vlak voor het foetale gen, of is er na de behandeling niet meer
    s += geknipt ? `<ellipse cx="116" cy="${y0}" rx="34" ry="40" fill="none" stroke="#c22a2a" stroke-width="4" stroke-dasharray="7 8"/>`
      : `<ellipse cx="${f < 0.4 ? 116 : 60}" cy="${f < 0.4 ? y0 : 44}" rx="34" ry="${f < 0.4 ? 40 : 30}" fill="#e0342b"/>`;
    s += afschrift(210, 60, f, '#d9641a') + afschrift(560, -40, 1 - f, FOUT);
    // wat eruit komt valt in de cel
    s += `<ellipse cx="380" cy="330" rx="252" ry="80" fill="#ec5f5f"/><ellipse cx="380" cy="330" rx="230" ry="66" fill="#fbd8d5"/>`;
    const q = toeval(5), n = 44, stil = Math.round(n * f);
    const plekken = Array.from({ length: n }, (_, i) => { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / n); return [380 + Math.cos(a) * r * 208, 330 + Math.sin(a) * r * 54, q()]; });
    const volg = plekken.map((p, i) => [p[2], i]).sort((a, b) => a[0] - b[0]).map(p => p[1]), babys = new Set(volg.slice(0, stil));
    // zonder genoeg foetaal hemoglobine rijgt hemoglobine S zich aaneen tot vezels
    if (f < 0.3) s += reeks(4, k => pad(`M${190 + k * 14} ${300 + k * 20}q190 -26 ${370 - k * 26} 0`, 'none', 13, FOUT));
    s += plekken.map(([x, y], i) => rond(x, y, 11, babys.has(i) ? BABY : FOUT) + rond(x - 3, y - 3, 3.4, '#ffffff99')).join('');
    const los = f >= 0.4 && !geknipt;
    [[1, 268, 34, 268, 90], [2, los ? 122 : 60, los ? 40 : 34, los ? 80 : 108, los ? 44 : 84], [3, 540, 34, 590, 90], [4, 60, 372, 186, 340]].forEach(([c, x, y, a, b]) => {
      s += bordje({ x: x + (smal ? 8 : 0), y, n: c, naam: smal ? '' : DELEN[c][0], naar: [a, b], maat, aan: c === plek });
    });
    svg.innerHTML = s;
    const q2 = toeval(1), lot = Array.from({ length: 19 }, () => q2());
    $('bloed').innerHTML = vak(0, 0, 760, 74, '#ff9f92') + vak(0, 10, 760, 54, '#fff0e6') + reeks(19, i => { const z = lot[i], krom = z > 0.2 + (f - 0.06) * 2; return bloedcel(28 + i * 39, 30 + (i % 3) * 7, 15, krom, krom ? z * 300 : 0); });
    $('fabriek-tekst').textContent = geknipt
      ? (m < 3 ? 'De rem is weg. Op deze leeftijd maakt dat nog niets uit, want het foetale gen staat al aan.' : 'Het foetale gen levert ongeveer 44 procent van het hemoglobine. De mutatie zit er nog, maar bijna alle cellen blijven rond.')
      : f > 0.4 ? 'Het foetale gen levert een groot deel van het hemoglobine. Het kind heeft sikkelcelziekte, maar nog weinig klachten.'
        : f > 0.2 ? 'De rem komt op het foetale gen en het volwassen gen neemt het over. De eerste cellen worden krom.' : 'Bijna al het hemoglobine komt nu van het volwassen gen, met de mutatie. Veel cellen worden krom.';
    $('knip-rem').textContent = geknipt ? 'Zet de rem terug' : 'Schakel de rem uit';
    $('fabriek-deel').innerHTML = `<b>${DELEN[plek][0]}.</b> ${DELEN[plek][1]}`;
    [...$('fabriek-lijst').children].forEach((k, i) => k.setAttribute('aria-pressed', i + 1 === plek));
  }
  $('fabriek-lijst').innerHTML = Object.keys(DELEN).map(n => `<button type="button" data-cijfer="${n}"><b>${n}</b>${DELEN[n][0]}</button>`).join('');
  [$('fabriek'), $('fabriek-lijst')].forEach(el => el.addEventListener('click', e => { const g = e.target.closest('[data-cijfer]'); if (g) { plek = Number(g.dataset.cijfer); tekenFabriek(); } }));
  $('leeftijd').addEventListener('input', tekenFabriek);
  $('knip-rem').addEventListener('click', () => { geknipt = !geknipt; plek = 2; tekenFabriek(); });

  /* ---- 4b. de reis van de stamcellen ---- */
  const REIS = [
    ['Verzamelen', 'In het beenmerg zitten stamcellen, waaruit al je bloedcellen ontstaan. Een medicijn brengt ze in het bloed, en daar worden ze uit gefilterd.'],
    ['Bewerken', 'In een laboratorium schakelt Cas9 de rem uit. Dat gebeurt buiten het lichaam, zodat de cellen kunnen worden gecontroleerd voordat ze teruggaan.'],
    ['Plaatsmaken', 'Chemotherapie met busulfan verwijdert de oude stamcellen uit het merg. Dit is het zwaarste deel. De meeste bijwerkingen komen hiervan, en het kan onvruchtbaar maken.'],
    ['Terug', 'De bewerkte cellen gaan via een infuus terug en nestelen zich in het merg. Van daaruit maken ze nieuw bloed, met het foetale gen aan.']
  ];
  let halte = 0;
  // een doorgezaagd dijbeen met het merg zichtbaar
  const bot = (x, kleuren) => pad(`M${x - 34} 60q-26 -34 6 -44q22 -6 30 12q10 -18 32 -10q28 12 2 44q-10 14 -10 34v72q0 22 14 36q18 30 -8 40q-20 6 -30 -10q-12 16 -34 8q-24 -12 -6 -38q14 -16 14 -36V96q0 -20 -10 -36Z`, '#fff4dc', 4) + vak(x - 14, 84, 30, 100, '#ffb3a8', 14) + kleuren.map((k, i) => rond(x - 5 + (i % 2) * 12, 98 + i * 14, 6.5, k)).join('');
  function tekenReis() {
    const svg = $('reis'), smal = svg.clientWidth < 560, b = smal ? 380 : 760, h = smal ? 430 : 236, maat = maatVoor(svg, b);
    const OUD = PAARS, NIEUW = '#2fae8f', P = smal ? [[95, 0], [285, 0], [95, 215], [285, 215]] : [[95, 0], [285, 0], [475, 0], [665, 0]];
    let s = vak(0, 0, b, h, '#ffe6d3');
    s += P.map(([x, y], i) => i === halte ? vak(x - 87, y + 6, 174, smal ? 203 : 224, '#fff', 18) : '').join('');
    const op = (i, t) => `<g data-cijfer="${i + 1}" class="halte" transform="translate(${P[i][0]} ${P[i][1]}) scale(.86) translate(0 6)"><rect x="-95" y="0" width="190" height="236" fill="transparent"/>${t}</g>`;
    s += op(0, bot(-26, Array(6).fill(OUD)) + pad('M-8 134H26', 'none', 6) + pad('M22 100h40v66q0 10 -10 10h-20q-10 0 -10 -10Z', '#ffc2b8', 4) + [[34, 126], [50, 138], [36, 152], [51, 162]].map(([a, c]) => rond(a, c, 6.5, OUD)).join(''));
    s += op(1, `<ellipse cx="0" cy="158" rx="74" ry="24" fill="#cfeaf5" stroke="var(--ti)" stroke-width="4"/>` + [[-40, 156], [-16, 164], [12, 154], [38, 162]].map(([a, c], i) => rond(a, c, 9, i < 2 ? OUD : NIEUW)).join('') + pad('M-22 52L14 124M22 52L-14 124', 'none', 9, '#5f7486') + rond(-28, 40, 14, 'none', 7, '#8f1d5e') + rond(28, 40, 14, 'none', 7, '#8f1d5e') + rond(0, 88, 5, INKT));
    s += op(2, bot(0, ['#e5d2c8', '#e5d2c8', '#e5d2c8']) + pad('M58 40v28M44 54h28', 'none', 0) + pad('M44 26h34v50q0 8 -8 8h-18q-8 0 -8 -8Z', '#ffe27a', 4) + pad('M61 84v30q0 14 -16 14H18', 'none', 5));
    s += op(3, bot(22, Array(6).fill(NIEUW)) + pad('M-74 56h40v56q0 10 -10 10h-20q-10 0 -10 -10Z', '#ffc2b8', 4) + [[-62, 74], [-46, 84], [-60, 96], [-46, 107]].map(([a, c]) => rond(a, c, 6.5, NIEUW)).join('') + pad('M-54 122v6q0 16 16 16H4', 'none', 5));
    s += P.map(([x, y], i) => bordje({ x: x - 66, y: y + 28, n: i + 1, maat, aan: i === halte })).join('');
    svg.setAttribute('viewBox', `0 0 ${b} ${h}`); svg.innerHTML = s;
    $('reis-tekst').innerHTML = `<b>${REIS[halte][0]}.</b> ${REIS[halte][1]}`;
    [...$('reis-lijst').children].forEach((k, i) => k.setAttribute('aria-pressed', i === halte));
  }
  $('reis-lijst').innerHTML = REIS.map((r, i) => `<button type="button" data-cijfer="${i + 1}"><b>${i + 1}</b>${r[0]}</button>`).join('');
  [$('reis'), $('reis-lijst')].forEach(el => el.addEventListener('click', e => { const g = e.target.closest('[data-cijfer]'); if (g) { halte = Number(g.dataset.cijfer) - 1; tekenReis(); } }));

  $('uitslag').innerHTML = reeks(30, i => { const x = 18 + (i % 15) * 36, y = 20 + Math.floor(i / 15) * 38; return bloedcel(x, y, 14, i === 29, 0); });

  /* ---- 5. wie erft de verandering ---- */
  const CEL = {
    lever: { eigen: 'lever', kop: 'Alleen deze ene persoon', tekst: 'In 2025 werd in Philadelphia een baby behandeld die in het nieuws KJ heet. Door een zeldzame mutatie kon zijn lever het giftige ammoniak niet omzetten. Artsen ontwikkelden binnen een half jaar een middel voor hem alleen: een base editor, die één letter omzet, verpakt in vetdeeltjes die naar de lever gaan. Een jaar later liep en praatte hij. Hij is niet genezen, maar verdraagt meer eiwit en heeft minder medicijnen nodig. Eventuele kinderen erven de verandering naar verwachting niet.' },
    bloed: { eigen: 'bloed', kop: 'Alleen deze ene persoon', tekst: 'Dit is de behandeling van sikkelcelziekte. De verandering zit in de stamcellen in het merg en in het bloed dat daaruit ontstaat, niet in eicellen of zaadcellen. De sikkelmutatie zelf kan dus nog steeds worden doorgegeven.' },
    embryo: { eigen: 'alles', kop: 'Deze persoon, en misschien iedereen erna', tekst: 'Alle cellen van het lichaam komen voort uit het embryo, ook de eicellen of zaadcellen. Is één van de twee kopieën veranderd, dan heeft elk kind een kans van 50 procent om die te erven. In 2018 werd in China een tweeling geboren uit embryo’s die de onderzoeker He Jiankui had bewerkt, met als doel bescherming tegen hiv. De beoogde verandering werd niet bereikt en hij kreeg drie jaar celstraf. In Nederland is dit verboden zodra er een zwangerschap uit volgt.' }
  };
  let cel = 'lever', erft = [];
  const loot = () => { const k = [0, 1, 2].map(() => Math.random() < 0.5); erft = [k, k.flatMap(v => [v && Math.random() < 0.5, v && Math.random() < 0.5])]; };
  function mens(x, y, m, soort) {
    const vol = '#8f1d5e', leeg = '#e3ad8c', k = soort === 'alles' ? vol : leeg;
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${m})">` + rond(0, -58, 17, k) + pad('M-22 -36H22Q30 -36 30 -26V10H20V-18V62H3V18H-3V62H-20V-18V10H-30V-26Q-30 -36 -22 -36Z', k);
    if (soort === 'lever') s += pad('M-13 -14Q0 -22 15 -13Q10 -2 -4 -1Q-14 -2 -13 -14Z', vol);
    if (soort === 'bloed') s += pad('M-11.5 22V54M11.5 22V54M-12 12H12M0 -32V4M-12 -24H12M-25 -26V4M25 -26V4', 'none', 5, vol);
    return s + '</g>';
  }
  function tekenErf() {
    const svg = $('erf'), smal = svg.clientWidth < 560, b = smal ? 400 : 760, alles = cel === 'embryo', X = b / 2, stap = smal ? 130 : 220, half = smal ? 32 : 54;
    let s = vak(0, 0, b, 400, '#ffe6d3');
    const lijn = (x1, y1, x2, y2, aan) => pad(`M${x1} ${y1}V${(y1 + y2) / 2}H${x2}V${y2}`, 'none', aan ? 7 : 4, aan ? '#8f1d5e' : '#d19e7d');
    const kx = [0, 1, 2].map(i => X + (i - 1) * stap), wie = [0, 1, 2].map(i => alles && erft[0][i]), klein = [0, 1, 2, 3, 4, 5].map(i => alles && erft[1][i]);
    [0, 1, 2].forEach(i => { if (!wie[i]) s += lijn(X, 158, kx[i], 194, false); }); [0, 1, 2].forEach(i => { if (wie[i]) s += lijn(X, 158, kx[i], 194, true); });
    klein.forEach((v, i) => { s += lijn(kx[i >> 1], 278, kx[i >> 1] + (i % 2 ? half : -half), 312, v); });
    s += mens(X, 92, 1.06, CEL[cel].eigen) + kx.map((x, i) => mens(x, 232, 0.72, wie[i] ? 'alles' : '')).join('') + klein.map((v, i) => mens(kx[i >> 1] + (i % 2 ? half : -half), 350, 0.56, v ? 'alles' : '')).join('');
    svg.setAttribute('viewBox', `0 0 ${b} 400`); svg.innerHTML = s;
    const n = wie.filter(Boolean).length, o = klein.filter(Boolean).length;
    $('erf-kop').textContent = CEL[cel].kop; $('erf-verhaal').textContent = CEL[cel].tekst;
    $('erf-tekst').textContent = alles ? `Elk kind van iemand met de verandering heeft 50 procent kans om haar te erven. Bij deze loting kregen ${n} van de 3 kinderen en ${o} van de 6 kleinkinderen de verandering.` : 'Kinderen en kleinkinderen erven deze verandering naar verwachting niet.';
    $('erf-weer').hidden = !alles;
    document.querySelectorAll('#cellen button').forEach(k => k.setAttribute('aria-pressed', k.dataset.cel === cel));
  }
  $('cellen').addEventListener('click', e => { const k = e.target.closest('button'); if (k) { cel = k.dataset.cel; tekenErf(); } });
  $('erf-weer').addEventListener('click', () => { loot(); tekenErf(); });
  loot(); while (!erft[1].includes(true)) loot();

  const alles = () => { tekenFabriek(); tekenReis(); tekenErf(); };
  window.addEventListener('resize', alles); alles();
})();
