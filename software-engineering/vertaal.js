/* Van tekst naar machine. Deel 1 volgt één functie tot in de processor. De bytes komen echt uit gcc 13 (-Og, x86-64) voor:
     int verzendkosten(int bedrag) { if (bedrag >= 5000) return 0; return 495; }
   Deel 2 vergelijkt compiler, interpreter en de mengvorm. De tijden zijn gemeten op 24 december 2026 met C (gcc -O2), Python 3.13 en Node 22. */
(function () {
  'use strict';
  const { reeks } = window.Helder, $ = id => document.getElementById(id), T = '#171b2b', L = '#5a35e0';
  const euro = c => '€\u00a0' + (c / 100).toFixed(2).replace('.', ',').replace(',00', '');
  const vak = (x, y, b, h, vul, r = 6, dik = 2.5) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}" fill="${vul}" stroke="${T}" stroke-width="${dik}"/>`;
  const txt = (x, y, t, maat = 16, meer = '') => `<text x="${x}" y="${y}" style="font-size:${maat}px;${meer}">${t}</text>`;

  /* ---- deel 1: volg één regel ---- */
  const BRON = ['int verzendkosten(int bedrag) {', '  if (bedrag >= 5000) return 0;', '  return 495;', '}'];
  // bytes, betekenis, bij welke regel van de bron hij hoort
  const CODE = [['81 ff 87 13 00 00', 'vergelijk bedrag met 4999', 1], ['7f 06', 'was het groter? spring 6 verder', 1], ['b8 ef 01 00 00', 'zet 495 klaar als antwoord', 2], ['c3', 'klaar, ga terug', 2], ['b8 00 00 00 00', 'zet 0 klaar als antwoord', 1], ['c3', 'klaar, ga terug', 1]];
  let vertaald = false, teller = -1, stand, antwoord, klaar, speel = 0;
  const bedrag = () => $('m-bedrag').value * 500;
  const nul = () => { teller = -1; stand = ''; antwoord = null; klaar = false; };

  function uitleg() {
    const b = bedrag();
    if (!vertaald) return 'Vak 1 bevat tekst. De processor kan er niets mee: voor hem is een letter ook maar een getal, en geen opdracht. Laat de compiler de tekst vertalen.';
    if (teller < 0) return 'De compiler heeft van vier regels tekst zes opdrachten gemaakt. Elke opdracht is een rijtje getallen. De tekst links heb je nu niet meer nodig. Zet de eerste stap.';
    if (klaar) return `De functie is klaar. Het antwoord staat in het vakje: ${antwoord}, dus ${euro(antwoord)}. De processor heeft vier opdrachten uitgevoerd en weet niet dat het over verzending ging.`;
    return [`De processor trekt 4999 van ${b} af en kijkt alleen of de uitkomst boven nul ligt. Dat is ${b > 4999 ? 'zo' : 'niet zo'}, en dat onthoudt hij in één schakelaar.`,
      b > 4999 ? 'De schakelaar staat aan, dus de teller slaat zes getallen over. Dit is wat “als” in het echt is: ergens anders verder lezen.' : 'De schakelaar staat uit, dus er wordt niet gesprongen. De teller gaat gewoon naar de volgende opdracht.',
      'Het getal 495 gaat naar het vakje voor het antwoord. Dat vakje bestaat uit 32 schakelaars.', '', 'Het getal 0 gaat naar het vakje voor het antwoord.', ''][teller];
  }
  function machine() {
    const svg = $('processor'), aan = teller >= 0 && !klaar, bits = teller >= 0 ? parseInt(CODE[teller][0].slice(0, 2), 16).toString(2).padStart(8, '0') : '00000000', b = bedrag();
    const reken = aan && teller === 0, spring = aan && teller === 1, zet = aan && (teller === 2 || teller === 4);
    svg.setAttribute('viewBox', '0 0 380 392');
    svg.innerHTML = reeks(9, i => `<path d="M${44 + i * 36} 4v14M${44 + i * 36} 374v14" stroke="#9aa3b8" stroke-width="7"/>`) + vak(8, 16, 364, 360, '#e6e9f1', 14, 3) +
      vak(24, 30, 332, 92, '#fff', 8) + txt(36, 52, 'Opdracht die nu binnen is', 15, 'font-weight:600') +
      [...bits].map((v, i) => `<g transform="translate(${36 + i * 39} 62)">${vak(0, 0, 32, 30, teller < 0 ? '#fff' : v === '1' ? '#dcff45' : '#c4c9d6', 5, 2)}<path d="M7 ${v === '1' && teller >= 0 ? '15H25' : '15H14L23 6'}" stroke="${T}" stroke-width="3" fill="none" stroke-linecap="round"/>${txt(16, 48, teller < 0 ? '' : v, 14, 'text-anchor:middle')}</g>`).join('') +
      vak(24, 136, 156, 78, spring ? '#ffcf5c' : '#fff', 8, spring ? 5 : 2.5) + txt(36, 158, 'Teller', 15, 'font-weight:600') + txt(36, 194, teller < 0 ? 'wacht' : klaar ? 'klaar' : 'opdracht ' + (teller + 1), 20, 'font-weight:700') +
      vak(200, 136, 156, 78, '#fff', 8) + txt(212, 158, 'Vakje bedrag', 15, 'font-weight:600') + txt(212, 194, b, 22, 'font-weight:700') +
      vak(24, 228, 156, 132, reken ? '#ffcf5c' : '#fff', 8, reken ? 5 : 2.5) + txt(36, 250, 'Rekendeel', 15, 'font-weight:600') + txt(36, 280, stand === '' ? '' : `${b} − 4999`, 18) + `<rect x="36" y="298" width="52" height="26" rx="13" fill="${stand ? '#12b866' : '#c4c9d6'}" stroke="${T}" stroke-width="2"/><circle cx="${stand ? 75 : 49}" cy="311" r="9" fill="#fff" stroke="${T}" stroke-width="2"/>` + txt(98, 317, 'groter?', 15) + txt(36, 348, stand === '' ? '' : stand ? 'ja' : 'nee', 17, 'font-weight:700') +
      vak(200, 228, 156, 132, zet || klaar ? '#dcff45' : '#fff', 8, zet ? 5 : 2.5) + txt(212, 250, 'Vakje antwoord', 15, 'font-weight:600') + txt(212, 312, antwoord === null ? '' : antwoord, 38, 'font-weight:700') + txt(212, 344, antwoord === null ? '' : 'cent', 15);
  }
  function volg() {
    const regel = teller >= 0 ? CODE[teller][2] : -1;
    $('m-bron').innerHTML = BRON.map((r, i) => `<span class="${i === regel ? 'nu' : ''}">${r.replace('>', '&gt;')}</span>`).join('');
    $('m-code').innerHTML = vertaald ? CODE.map(([g, t], i) => `<li class="${i === teller ? 'nu' : ''}"><code>${g}</code><span>${t}</span></li>`).join('') : '<li class="leeg">Nog niets vertaald</li>';
    $('m-stap').textContent = !vertaald ? 'Vertaal' : klaar ? 'Nog een keer' : teller < 0 ? 'Eerste stap' : 'Volgende stap';
    $('m-speel').disabled = !!speel;
    $('o-m-bedrag').textContent = `${euro(bedrag())} = ${bedrag()} cent`;
    $('m-tekst').textContent = uitleg(); machine();
  }
  function zet() {
    if (!vertaald) { vertaald = true; nul(); } else if (klaar) nul();
    else if (teller < 0) { teller = 0; stand = bedrag() > 4999; }
    else if (teller === 1) { teller = stand ? 4 : 2; antwoord = stand ? 0 : 495; }
    else { teller++; if (teller === 3 || teller === 5) klaar = true; }
    volg();
  }
  const stop = () => { clearInterval(speel); speel = 0; };
  $('m-stap').addEventListener('click', () => { stop(); zet(); });
  $('m-speel').addEventListener('click', () => { stop(); if (klaar) nul(); speel = setInterval(() => { zet(); if (klaar) { stop(); volg(); } }, 2400); zet(); });
  $('m-bedrag').addEventListener('input', () => { stop(); nul(); volg(); });
  nul(); volg();

  /* ---- deel 2: drie manieren van vertalen ---- */
  const MANIER = {
    compiler: { naam: 'Compiler', beeld: 'Een vertaler maakt vooraf het hele boek. Daarna leest iedereen de vertaling, en is de vertaler naar huis.',
      stap: n => n === 1 ? ['Eerst wordt alles in één keer vertaald. Pas daarna rekent de processor de eerste bestelling uit.', 4] : ['De processor draait de vertaling die er al ligt. De broncode en de compiler zijn niet meer nodig.', 0] },
    interpreter: { naam: 'Interpreter', beeld: 'Een tolk zit naast je en vertelt zin voor zin wat er staat. Lees je het boek nog eens, dan begint de tolk weer van voren af aan.',
      stap: () => ['De interpreter leest de regels, zoekt bij elke stap zijn eigen kant-en-klare stukje machinetaal en voert dat uit. Dat doet hij bij elke bestelling opnieuw.', 2] },
    jit: { naam: 'Mengvorm', beeld: 'De tolk merkt dat één bladzijde steeds terugkomt. Die laat hij tussendoor alsnog op papier vertalen.',
      stap: n => n < 3 ? ['De interpreter begint meteen, en telt mee hoe vaak deze functie langskomt.', 2] : n === 3 ? ['Deze functie komt vaak terug. Terwijl het programma draait, maakt een compiler er machinetaal van. In het echt gebeurt dat pas na honderden keren.', 4] : ['De processor gebruikt nu de vertaling. Alleen de drukke stukken krijgen die behandeling.', 0] }
  };
  let manier = 'compiler', keer = 0, werk = 0, bol = 0, frame = 0;
  function stroom() {
    const svg = $('stroom'), smal = (svg.clientWidth || 800) < 620, m = manier, W = smal ? 360 : 1000, H = smal ? 520 : 300;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const n = keer, jitNa = m === 'jit' && n > 3, jitNu = m === 'jit' && n === 3;
    // plekken: broncode, bovenste weg (compiler, bestand), onderste weg (interpreter), processor
    const P = smal ? { bron: [100, 8, 160, 96], comp: [8, 150, 160, 74], best: [8, 270, 160, 96], inter: [192, 190, 160, 110], proc: [100, 410, 160, 100] }
      : { bron: [10, 88, 190, 124], comp: [280, 16, 180, 92], best: [530, 12, 190, 100], inter: [370, 182, 240, 100], proc: [800, 84, 190, 132] };
    if (m === 'compiler' && !smal) { P.comp[1] = 104; P.best[1] = 100; }
    if (m === 'interpreter' && !smal) P.inter[1] = 100;
    const mid = ([x, y, b, h]) => [x + b / 2, y + h / 2];
    const weg = (a, b, aan) => { const [x1, y1] = mid(a), [x2, y2] = mid(b); return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${aan ? L : '#c4c9d6'}" stroke-width="${aan ? 9 : 6}" fill="none" ${aan ? '' : 'stroke-dasharray="2 12" stroke-linecap="round"'}/>`; };
    const doos = (p, k, titel, sub, aan) => vak(p[0], p[1], p[2], p[3], k, 10, aan ? 5 : 2.5) + txt(p[0] + p[2] / 2, p[1] + p[3] / 2 + (sub ? -3 : 6), titel, 18, 'text-anchor:middle;font-weight:700') + (sub ? txt(p[0] + p[2] / 2, p[1] + p[3] / 2 + 21, sub, 14.5, 'text-anchor:middle') : '');
    const viaC = m === 'compiler' || jitNa || jitNu, viaI = m === 'interpreter' || m === 'jit' && !jitNa, vertaalt = m === 'compiler' && n === 1 || jitNu;
    let s = '', baan = [];
    if (m !== 'interpreter') s += weg(P.bron, P.comp, vertaalt) + weg(P.comp, P.best, vertaalt) + weg(P.best, P.proc, n > 0 && viaC && !jitNu);
    if (m !== 'compiler') s += weg(P.bron, P.inter, n > 0 && viaI) + weg(P.inter, P.proc, n > 0 && viaI);
    s += doos(P.bron, '#fff', 'Broncode', 'jouw tekst', viaI && n || vertaalt);
    if (m !== 'interpreter') s += doos(P.comp, vertaalt ? '#ffcf5c' : '#fff0b0', 'Compiler', vertaalt ? (m === 'jit' ? 'vertaalt dit stuk' : 'vertaalt alles') : (m === 'jit' ? jitNa : n) ? 'niet meer nodig' : 'nog niet begonnen', vertaalt) + ((m === 'compiler' && n) || (m === 'jit' && n >= 3) ? doos(P.best, '#dcff45', 'Machinetaal', '81 ff 87 13 …', true) : `<g opacity=".55">${doos(P.best, '#f0f2f7', 'Machinetaal', 'nog leeg', false)}</g>`);
    if (m !== 'compiler') s += doos(P.inter, viaI && n ? '#d9ccff' : '#f0ebff', 'Interpreter', jitNa ? 'slaat dit nu over' : 'leest en voert uit', viaI && n);
    s += doos(P.proc, '#bfe0ff', 'Processor', n ? `bestelling ${n} klaar` : 'wacht', n);
    if (vertaalt && !jitNu) baan = [P.bron, P.comp, P.best, P.proc]; else if (viaI) baan = [P.bron, P.inter, P.proc]; else baan = [P.best, P.proc];
    svg.innerHTML = s + (n && bol < 1 ? '<circle id="bol" r="11" fill="#ff7a2f" stroke="#171b2b" stroke-width="3"/>' : '');
    const c = $('bol'); if (c) { const q = baan.map(mid), t = bol * (q.length - 1), i = Math.min(q.length - 2, Math.floor(t)), f = t - i; c.setAttribute('cx', q[i][0] + (q[i + 1][0] - q[i][0]) * f); c.setAttribute('cy', q[i][1] + (q[i + 1][1] - q[i][1]) * f); }
  }
  function toonManier() {
    document.querySelectorAll('[data-manier]').forEach(b => b.setAttribute('aria-pressed', b.dataset.manier === manier));
    $('manier-beeld').textContent = MANIER[manier].beeld;
    $('manier-tekst').textContent = keer ? MANIER[manier].stap(keer)[0] : 'Laat een paar bestellingen langskomen en let op wat er elke keer opnieuw moet.';
    $('manier-tel').textContent = `${keer} ${keer === 1 ? 'bestelling' : 'bestellingen'} berekend, ${werk} keer een regel gelezen`;
    stroom();
  }
  document.querySelectorAll('[data-manier]').forEach(b => b.addEventListener('click', () => { cancelAnimationFrame(frame); manier = b.dataset.manier; keer = 0; werk = 0; bol = 1; toonManier(); }));
  $('bestel').addEventListener('click', () => {
    keer++; werk += MANIER[manier].stap(keer)[1]; cancelAnimationFrame(frame);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { bol = 1; toonManier(); return; }
    bol = 0; toonManier(); let begin = 0;
    const loop = t => { begin = begin || t; bol = Math.min(1, (t - begin) / 1300); stroom(); if (bol < 1) frame = requestAnimationFrame(loop); };
    frame = requestAnimationFrame(loop);
  });

  /* gemeten: vaste tijd vooraf en tijd per keer, in nanoseconden */
  const TIJD = [['Compiler (C)', 7e7, 2.1, '#dcff45'], ['Interpreter (Python)', 0, 195, '#d9ccff'], ['Mengvorm (JavaScript)', 1e5, 2.9, '#ffcf5c']];
  const duur = ns => ns < 1e6 ? 'minder dan 1 ms' : ns < 1e9 ? Math.round(ns / 1e6).toLocaleString('nl-NL') + ' ms' : ns < 9e10 ? (ns / 1e9).toFixed(1).replace('.', ',') + ' s' : Math.round(ns / 6e10) + ' minuten';
  function race() {
    const n = 10 ** $('m-aantal').value, t = TIJD.map(([, a, b]) => a + b * n), max = Math.max(...t), snel = t.indexOf(Math.min(...t));
    $('o-m-aantal').textContent = n.toLocaleString('nl-NL');
    $('race').innerHTML = TIJD.map(([naam, , , k], i) => `<p><b>${naam}</b><span class="staaf"><i style="width:${Math.max(.6, t[i] / max * 100)}%;background:${k}"></i></span><span>${duur(t[i])}</span></p>`).join('');
    $('race-tekst').textContent = n <= 1e5 ? 'Bij weinig werk kost het compileren meer tijd dan het rekenen. De interpreter is dan allang klaar.'
      : snel === 0 ? 'Bij veel werk heeft de compiler zijn tijd vooraf terugverdiend.' : 'De mengvorm hoefde niet te wachten op een compiler vooraf, en draait inmiddels toch bijna even snel.';
  }
  $('m-aantal').addEventListener('input', race); race();
  addEventListener('resize', stroom); bol = 1; toonManier();
})();
