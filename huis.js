/* Het opengewerkte huis op de voorpagina. Nieuw onderwerp erbij? Zet een regel in PLEKKEN, in dezelfde volgorde als de deuren
   in index.html: het cijfer is de plaats in de rij. id is de naam van de accentkleur in stijl/plaat.css, bij is de plek van het
   cijfer en naar het onderdeel, in punten van de tekening vanaf de linkerkant van huis, schuur of mast (aan). Zit een
   onderwerp op twee plekken, dan staat de tweede in ook en krijgt die hetzelfde cijfer. */
(function () {
  'use strict';
  const PLEKKEN = [
    { id: 'ai', aan: 'huis', bij: [176, 262], naar: [140, 292], naam: 'De computer', vraag: 'Wat doe je als je de regels niet kunt opschrijven?', onderwerp: 'AI', url: 'https://x4b5.github.io/ai-vanaf-de-basis/' },
    { id: 'economie', aan: 'huis', bij: [150, 392], naar: [122, 420], naam: 'De spaarpot', vraag: 'Waar komt nieuw geld vandaan?', onderwerp: 'economie', url: 'https://x4b5.github.io/economie-vanaf-de-basis/' },
    { id: 'energie', aan: 'huis', bij: [54, 122], naar: [95, 134], ook: { aan: 'schuur', bij: [70, 276], naar: [38, 398] }, naam: 'De zonnepanelen en de batterij', vraag: 'Wat is je zonnestroom ’s avonds nog waard?', onderwerp: 'energie', url: 'energie/' },
    { id: 'mcp', aan: 'huis', bij: [404, 402], naar: [437, 434], naam: 'De telefoon aan de lader', vraag: 'Hoe komt AI met één stekker bij al je apps?', onderwerp: 'MCP', url: 'mcp/' },
    { id: 'kortste-dag', aan: 'huis', bij: [482, 322], naar: [452, 290], naam: 'Het slaapkamerraam', vraag: 'Waarom blijft het na de kortste dag ’s ochtends nog donker?', onderwerp: 'de kortste dag', url: 'kortste-dag/' },
    { id: 'ontwikkelingen', aan: 'mast', bij: [0, 84], naar: [0, 122], naam: 'De hoogspanningsmast', vraag: 'Waarom sta je in de rij voor stroom?', onderwerp: 'wat eraan komt', url: 'ontwikkelingen/' },
    { id: 'ai-toepassen', aan: 'huis', bij: [178, 442], naar: [213, 424], naam: 'Het briefje op de koelkast', vraag: 'Hoe werk je een nieuwe collega in die Claude heet?', onderwerp: 'werken met Claude', url: 'ai-toepassen/' },
    { id: 'computerscience', aan: 'huis', bij: [376, 266], naar: [335, 262], naam: 'De lamp', vraag: 'Hoe kan een schakelaar optellen?', onderwerp: 'computer science', url: 'computerscience/' },
    { id: 'git', aan: 'huis', bij: [330, 160], naar: [288, 186], naam: 'De dozen op zolder', vraag: 'Hoe haal je een oude versie terug?', onderwerp: 'Git en GitHub', url: 'git/' },
    { id: 'digitale-veiligheid', aan: 'huis', bij: [560, 396], naar: [516, 440], naam: 'Het slot op de voordeur', vraag: 'Elk account is een deur. Welke staan er bij jou open?', onderwerp: 'digitale veiligheid', url: 'digitale-veiligheid/' }
  ];

  const { pad, vak, rond, doos, label } = window.Plaat, { kamer, raam, hanglamp, mast, draden, boom, lucht } = window.Huisraad;
  const $ = id => document.getElementById(id), GROND = 500, H = 600;
  const P = 'var(--papier)', LICHT = 'url(#ets-licht)', HALF = 'url(#ets-half)', DIEP = 'url(#ets-diep)', STEEN = 'url(#ets-steen)', D = 'var(--ding, var(--papier))';
  // Op een telefoon staan mast, huis en schuur dichter bij elkaar.
  const RUIM = { b: 1180, mast: 118, huis: 262, schuur: 872, boom: 1096 }, SMAL = { b: 812, mast: 44, huis: 102, schuur: 660, boom: 0 };
  const svg = $('huis');
  let gekozen = 3, vast = '';

  // Een ding dat bij een onderwerp hoort: het kleurt mee als je het kiest en je kunt erop klikken.
  const ding = (id, tekening) => `<g class="ding" data-n="${PLEKKEN.findIndex(p => p.id === id) + 1}" data-onderwerp="${id}">${tekening}</g>`;
  const reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const boeken = (x, y, maten) => { let s = '', a = x; maten.forEach(([b, h], i) => { s += vak(a, y - h, b, h, [P, HALF, P, DIEP, LICHT][i % 5], 1); a += b; }); return s + vak(x - 4, y, a - x + 8, 4, P, 1.3); };

  function woning(x) {
    let s = `<g transform="translate(${x})">`;
    s += pad('M-8 506H18V550H28V564H-18V550H-8Z', STEEN, 1.6) + pad('M502 506H528V550H538V564H492V550H502Z', STEEN, 1.6);
    // zolder met spanten
    s += pad('M260 62L520 224H0Z', P, 1.2);
    s += reeks(6, i => { const a = 70 + i * 32; return pad(`M${a} 220V${225 - a * 0.62}M${a + 5} 220V${222 - a * 0.62}M${520 - a} 220V${225 - a * 0.62}M${515 - a} 220V${222 - a * 0.62}`, 'none', 0.8); });
    s += pad('M150 134H370V143H150Z', LICHT, 1.3);
    s += pad('M108 218v-26q0 -9 9 -9h34q9 0 9 9v26Z', P) + pad('M108 196h52M124 184v34M144 184v34', 'none', 1);
    s += ding('git', doos(236, 184, 46, 34, 14, D) + pad('M259 184v34M250 196h18', 'none', 1) + doos(302, 192, 38, 26, 12, D) + pad('M321 192v26', 'none', 1) + doos(244, 158, 32, 26, 12, D) + pad('M260 158v26', 'none', 1));
    // kamers
    s += kamer(14, 230, 242, 126) + kamer(264, 230, 242, 126) + kamer(14, 368, 242, 126) + kamer(264, 368, 242, 126);
    s += vak(0, 228, 14, 272, STEEN, 1.8) + vak(506, 228, 14, 164, STEEN, 1.8) + vak(256, 230, 8, 264, DIEP, 1);
    for (const y of [219, 356]) { s += vak(0, y, 520, 11, P, 1.8) + reeks(21, i => vak(10 + i * 24.4, y + 2, 10, 7, HALF, 0.8)); }
    s += vak(-8, 494, 536, 13, 'url(#ets-zand)', 1.8);

    // werkkamer
    s += hanglamp(80, 239) + boeken(178, 296, [[7, 24], [9, 28], [6, 22], [10, 26], [7, 20], [9, 27]]) + boeken(182, 330, [[9, 22], [6, 25], [8, 19], [11, 24], [7, 26]]);
    s += ding('ai', vak(100, 270, 58, 40, D, 1.8, 2) + vak(105, 275, 48, 29, 'url(#ets-vlak)', 1) + pad('M114 297l14 -14l12 9l10 -12M114 297l26 -5', 'none', 1.4) + rond(114, 297, 2.6) + rond(128, 283, 2.6) + rond(140, 292, 2.6) + pad('M124 310h10l3 8h-16Z', D));
    s += doos(72, 318, 106, 6, 16) + vak(76, 324, 6, 28) + vak(168, 324, 6, 28) + vak(136, 324, 32, 20, LICHT) + pad('M148 334h8', 'none', 1.6) + pad('M100 316h30M104 313h22', 'none', 1.6);
    s += pad('M40 298q-4 -2 -3 6l5 24h26v6H40q-3 0 -4 -4l-6 -26q0 -8 10 -6Z', HALF) + pad('M52 334v14M40 352l12 -5l12 5', 'none', 1.8);

    // slaapkamer
    s += ding('computerscience', pad('M335 240v12', 'none', 1.2) + pad('M318 268q3 -16 17 -16t17 16Z', D, 1.5) + rond(335, 271, 5.5, D, 1.3)) + ding('kortste-dag', raam(432, 262, 44, 42).replace('url(#ets-vlak)', D));
    s += vak(284, 296, 8, 54, HALF) + doos(290, 326, 122, 20, 18) + pad('M292 326q-2 -15 10 -14h24q9 1 8 14Z', P) + pad('M336 326q6 -10 18 -9h64v22h-6v9h-76Z', P) + pad('M346 326l-4 19M360 319l-3 26M376 318v27M394 318l2 26', 'none', 0.8) + pad('M294 346v7M408 346v7', 'none', 3);
    s += vak(372, 284, 34, 24, P, 1.8) + pad('M376 303l8 -10l6 6l5 -7l8 11', LICHT, 1);

    // keuken met spaarpot en koelkast
    s += hanglamp(56, 377) + doos(52, 452, 112, 6, 18) + vak(57, 458, 6, 32) + vak(153, 458, 6, 32) + pad('M150 458v-9q0 -3 4 -3', 'none', 0.1);
    s += ding('economie', pad('M92 446v-6q-8 -3 -8 -11q0 -14 20 -14q8 0 14 3l8 -5v9q4 3 5 7h5v8h-6q-3 5 -8 6v5h-7v-4h-16v4Z', D, 1.6) + pad('M98 420h12M84 428q-7 0 -6 -6q4 -2 4 2', 'none', 1.8) + rond(122, 425, 1.4, 'var(--inkt)', 0.5) + pad('M128 446h12M128 443h12M130 440h12', 'none', 1.8) + rond(104, 408, 5, D, 1.3));
    s += pad('M40 446q-3 0 -3 4l5 24h24v5H40l-6 -29q0 -7 6 -4Z', HALF) + pad('M42 479v13M64 479v13', 'none', 2.4);
    s += doos(196, 404, 40, 84, 14) + pad('M196 440h40M203 412v18M203 448v18', 'none', 1.8) + ding('ai-toepassen', pad('M211 410l17 1l-1 20l-17 -1Z', D, 1.3) + pad('M214 416l10 1M214 420l10 1M214 425l6 .5', 'none', 1.1) + rond(219, 411, 2.2, 'var(--inkt)', 0.5));

    // woonkamer met bank, telefoon aan de lader en voordeur
    s += hanglamp(350, 377) + vak(292, 392, 34, 28, P, 2) + pad('M295 415l8 -11l7 7l6 -9l8 13', LICHT, 1);
    s += pad('M290 452q0 -14 12 -14h74q12 0 12 14v14h-98Z', LICHT) + pad('M339 438v26', 'none', 1) + pad('M282 458q0 -9 9 -9t9 9v7h78v-7q0 -9 9 -9t9 9v26H282Z', P) + pad('M300 471h78M300 478h78M378 465v18', 'none', 0.9) + pad('M288 484v6M390 484v6', 'none', 3);
    s += doos(416, 458, 42, 5, 12) + pad('M436 463v24M426 489h20', 'none', 3) + ding('mcp', pad('M429 455l3 -31q0 -3 4 -3h11q3 0 3 3l-3 31Z', D, 1.6) + pad('M433 450l3 -25h11l-3 25Z', 'url(#ets-vlak)', 0.8) + pad('M440 456q0 24 16 22t18 -26', 'none', 1.8) + vak(469, 438, 11, 14, D, 1.4) + pad('M472 442v4M477 442v4', 'none', 1.4));
    s += ding('digitale-veiligheid', vak(507, 392, 12, 102, D, 1.8) + pad('M513 396v40M513 452v38', 'none', 0.8) + rond(513, 440, 5, D, 1.5) + pad('M513 438v5', 'none', 1.8) + pad('M519 430h8v3h-8', D, 1.2)) + pad('M520 386h26l4 6h-30Z', HALF, 1.4) + pad('M520 494h34v13h-34Z', LICHT, 1.5);

    // dak in doorsnede
    s += pad('M-30 234L260 46L550 234L539 244L260 64L-19 244Z', HALF, 1.8);
    s += reeks(28, i => { const a = 262 + i * 10.2, b = 47.3 + i * 6.61; return pad(`M${a.toFixed(1)} ${(b - 5).toFixed(1)}l11 7l-3 5`, P, 1.2); }) + pad('M251 42q9 -10 18 0l3 7h-24Z', P, 1.6);
    s += vak(384, 52, 32, 74, STEEN, 1.6) + pad('M380 52h40v-7h-40Z', P, 1.6) + pad('M389 45v-9h8v9M403 45v-9h8v9', P, 1.4);
    s += ding('energie', '<g transform="translate(14 192) rotate(-32.95)">' + reeks(4, i => pad(`M${6 + i * 60} 0v10M${48 + i * 60} 0v10`, 'none', 2) + vak(i * 60, -12, 56, 13, D, 1.8) + pad(`M${i * 60 + 14} -12v13M${i * 60 + 28} -12v13M${i * 60 + 42} -12v13M${i * 60} -5.5h56`, 'none', 1.6)) + '</g>');
    return s + '</g>';
  }

  function schuur(x) {
    let s = `<g transform="translate(${x})">` + pad('M-2 506H12V536H-2ZM128 506H142V536H128Z', STEEN, 1.5) + pad('M8 360L70 326L132 360V494H8Z', P, 1.4);
    s += reeks(8, i => pad(`M${21.8 + i * 13.8} ${360 - Math.min(i + 1, 8 - i) * 7.2}V482`, 'none', 0.7)) + pad('M0 494L16 480H124L140 494Z', LICHT, 1);
    s += vak(0, 358, 9, 136, HALF, 1.6) + vak(131, 358, 9, 136, HALF, 1.6) + vak(-4, 494, 148, 13, 'url(#ets-zand)', 1.8) + pad('M-18 362L70 312L158 362L152 370L70 324L-12 370Z', HALF, 1.7);
    s += ding('energie', doos(16, 398, 38, 82, 10, D) + reeks(4, i => vak(21, 405 + i * 18, 28, 13, 'url(#ets-half)', 1)));
    return s + rond(80, 470, 17, 'none', 1.8) + rond(116, 470, 17, 'none', 1.8) + pad('M80 470l9 -24h20l7 24M89 446l9 24H80M109 446l-11 24M85 440h10M109 446l-3 -10h9', 'none', 1.8) + '</g>';
  }

  /* zonsopkomst en zonsondergang in Utrecht op 21 december, in uren */
  const OP = 8.77, ONDER = 16.5;
  const tijd = u => String(Math.floor(u)).padStart(2, '0') + ':' + String(Math.round((u % 1) * 60)).padStart(2, '0');

  function teken() {
    const breed = svg.clientWidth, S = breed > 700 ? RUIM : SMAL, maat = Math.max(17, 15 * S.b / breed), u = Number($('uur').value);
    if (vast !== S.b + '-' + maat) {
      vast = S.b + '-' + maat;
      svg.setAttribute('viewBox', `0 0 ${S.b} ${H}`);
      svg.innerHTML = '<g id="h-lucht"></g>' + draden(S.mast, S.b + 20) + (S.boom ? boom(S.boom, GROND, false) : '') +
        vak(-5, GROND, S.b + 10, H, 'url(#ets-aarde)', 2.4) + `<path d="M-5 ${GROND + 80}Q${S.b * 0.3} ${GROND + 64} ${S.b * 0.55} ${GROND + 82}T${S.b + 5} ${GROND + 74}V${H + 5}H-5Z" fill="url(#ets-zand)" stroke="var(--inkt)" stroke-width="1.4"/>` +
        pad(Array.from({ length: Math.floor(S.b / 9) }, (_, i) => `M${i * 9} ${GROND}l${i % 3 - 1} ${-4 - (i * 7) % 5}`).join(''), 'none', 1) +
        ding('ontwikkelingen', mast(S.mast, GROND)) + woning(S.huis) + schuur(S.schuur) + '<g id="h-nu"></g>' +
        PLEKKEN.flatMap((p, i) => [p, p.ook].filter(Boolean).map(plek => {
          const x0 = S[plek.aan];
          return `<g class="plek" role="button" tabindex="0" data-n="${i + 1}" data-onderwerp="${p.id}" aria-label="${i + 1}. ${p.naam}: ${p.onderwerp}">` +
            label({ x: x0 + plek.bij[0], y: plek.bij[1], n: i + 1, naar: [x0 + plek.naar[0], plek.naar[1]], maat }) + `<circle cx="${x0 + plek.bij[0]}" cy="${plek.bij[1]}" r="${maat * 1.3}" fill="transparent"/></g>`;
        })).join('');
      kleur();
    }
    svg.querySelector('#h-lucht').innerHTML = lucht({ b: S.b, grond: GROND, t: u, op: OP, onder: ONDER, grijs: false });

    const over = Math.min(u - OP, ONDER - u), levert = over > 1.2, x = S.huis;
    // van het dak door de muur en de grond naar de mast, of andersom
    const weg = levert ? `M${x + 46} 180L${x + 7} 208V532H${S.mast}V340` : `M${S.mast} 340V532H${x + 7}V232`;
    const lampen = over < 1.2 ? pad([[80, 273], [335, 282], [56, 411], [350, 411]].map(([a, b]) => [-26, -13, 0, 13, 26].map(d => `M${x + a + d * 0.5} ${b}L${x + a + d} ${b + 20 - Math.abs(d) * 0.3}`).join('')).join(''), 'none', 1.8) : '';
    svg.querySelector('#h-nu').innerHTML = lampen + `<path class="baan" d="${weg}"/><path class="stroom ${levert ? 'zon' : 'net'}" d="${weg}"/>`;
    $('o-uur').textContent = tijd(u);
    $('huis-tekst').textContent = levert ? 'De panelen leveren. Wat je over hebt, stroomt naar buiten.'
      : u < OP ? 'De zon is nog niet op. Alle stroom komt van het net.'
        : u > ONDER ? 'De zon is onder, om half vijf al. Alle stroom komt weer van het net.'
          : 'De zon staat laag. De panelen doen nog bijna niets.';
  }

  function kleur() {
    svg.querySelectorAll('.ding').forEach(g => g.classList.toggle('aan', Number(g.dataset.n) === gekozen));
    svg.querySelectorAll('.plek').forEach(g => { const aan = Number(g.dataset.n) === gekozen; g.setAttribute('aria-pressed', aan); g.firstChild.classList.toggle('aan', aan); });
    [...$('huis-lijst').children].forEach((k, i) => k.setAttribute('aria-pressed', i + 1 === gekozen));
  }
  function kies(n) {
    gekozen = n;
    const p = PLEKKEN[n - 1], kaart = $('huis-kaart');
    kaart.dataset.onderwerp = p.id;
    kaart.innerHTML = '<p class="hk-naam"></p><p class="hk-vraag"></p><a class="knop"></a>';
    kaart.querySelector('.hk-naam').textContent = p.naam;
    kaart.querySelector('.hk-vraag').textContent = p.vraag;
    const a = kaart.querySelector('a');
    a.href = p.url;
    a.textContent = 'Naar ' + p.onderwerp;
    kleur();
  }

  $('huis-lijst').innerHTML = PLEKKEN.map((p, i) => `<button type="button" aria-pressed="false" data-onderwerp="${p.id}"><b>${i + 1}</b>${p.onderwerp[0].toUpperCase() + p.onderwerp.slice(1)}</button>`).join('');
  [...$('huis-lijst').children].forEach((k, i) => k.addEventListener('click', () => kies(i + 1)));
  svg.addEventListener('click', e => { const g = e.target.closest('[data-n]'); if (g) kies(Number(g.dataset.n)); });
  svg.addEventListener('keydown', e => { const g = e.target.closest('.plek'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); kies(Number(g.dataset.n)); } });
  $('uur').addEventListener('input', teken);
  window.addEventListener('resize', teken);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', teken);
  teken();
  kies(gekozen);
})();
