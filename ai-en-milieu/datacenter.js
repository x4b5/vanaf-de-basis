/* Het opengewerkte datacenter met de verdeling van 0,24 wattuur (Google, 2025), en de taken als vierkanten op schaal. */
(function () {
  'use strict';
  const { $, T, vak, pad, rond, woord, maat, bij, keuzes, knopTik, f1 } = window.Teken, { bordje } = window.Helder, C = window.Cijfers;
  const GEEL = '#ffc21f', HEET = '#e8483f', WATER = '#58bdf0', AI = C.KLEUR.ai;
  const DELEN = [
    { n: 1, naam: 'Stroomnet', tekst: 'Een groot datacenter kan evenveel vermogen vragen als een stad, en dat dag en nacht. Een transformator maakt de spanning lager. Welke centrales de stroom maken, bepaalt de uitstoot.' },
    { n: 2, naam: 'Rekenchips', wh: 0.14, kleur: AI, tekst: 'De grafische chips doen de vermenigvuldigingen van het model. Meer dan de helft van alle energie gaat hierheen. In deze chips ontstaat ook de meeste warmte.' },
    { n: 3, naam: 'Processor en geheugen', wh: 0.06, kleur: '#9aa4ff', tekst: 'De gewone processor en het werkgeheugen regelen het verkeer: vragen verdelen, gegevens klaarzetten, antwoorden versturen. Samen een kwart van het verbruik.' },
    { n: 4, naam: 'Reserve', wh: 0.02, kleur: '#c9b6a3', tekst: 'Een deel van de machines staat klaar voor drukke momenten of storingen. Ook stilstaand gebruiken ze stroom. Veel metingen laten dit deel weg.' },
    { n: 5, naam: 'Koeling en verlies', wh: 0.02, kleur: '#ff9a8f', tekst: 'Dit is de stroom voor pompen en ventilatoren, en het verlies bij het omzetten van stroom. Bij Google is dit nog maar 8 procent. In oudere datacenters kan het veel meer zijn.' },
    { n: 6, naam: 'Water', tekst: 'In de koeltoren verdampt water en dat voert warmte af. Google komt op 0,26 milliliter per vraag, ongeveer vijf druppels. Er bestaan ook gesloten systemen. Die verdampen bijna niets, maar gebruiken vaak meer stroom.' },
    { n: 7, naam: 'Noodstroom', tekst: 'Dieselgeneratoren nemen het over als het net uitvalt. Ze draaien weinig, maar moeten wel geregeld worden getest. Dat geeft lokaal uitlaatgassen.' },
  ];
  let deel = 2;

  function rek(x, y, soort) {
    let s = vak(x, y, 46, 128, soort === 'reserve' ? '#ece2d8' : '#33415c', 2.4, 4);
    for (let i = 0; i < 7; i++) s += vak(x + 6, y + 8 + i * 16.5, 34, 11, soort === 'reserve' ? '#fff' : i % 3 === 2 ? '#9aa4ff' : AI, 1.4, 2) + (soort === 'reserve' ? '' : rond(x + 35, y + 13.5 + i * 16.5, 1.8, '#ffe066', 0));
    return s;
  }
  const zone = (n, d, inhoud) => `<g class="zone${deel === n ? ' aan' : ''}" data-cijfer="${n}">${inhoud}<path class="gloed" d="${d}"/></g>`;
  const doos = (x, y, b, h) => `M${x} ${y}h${b}v${h}h${-b}Z`;

  function hal(klein, m) {
    // gebouw: x 190-740, grond op y 400. Klein: het net staat dichter bij de hal
    const g = klein ? 128 : 190, w = klein ? 470 : 560, r = g + w;
    let s = vak(-20, 400, 1300, klein ? 34 : 200, '#e4c9ae', 0) + pad('M-20 400H1300', 'none', 3);
    s += vak(g, 170, w, 230, '#fffaf5', 4) + vak(g, 158, w, 16, '#d9dee3', 3) + vak(g + 4, 380, w - 8, 18, '#cdd5dc', 2);
    // stroom onder de vloer
    s += pad(`M${klein ? 70 : 118} 389H${r - 30}`, 'none', 7, T) + pad(`M${klein ? 70 : 118} 389H${r - 30}`, 'none', 4, GEEL);
    // mast en transformator
    const a = klein ? 38 : 62;
    s += zone(1, doos(a - 34, 178, klein ? 116 : 130, 220), pad(`M${a - 22} 400L${a - 5} 190h10L${a + 22} 400M${a - 17} 340L${a + 11} 262M${a + 17} 340L${a - 11} 262M${a - 30} 214h60M${a - 26} 240h52`, 'none', 4) + vak(a + 34, 346, 42, 50, GEEL, 3, 3) + pad(`M${a + 42} 346v-14M${a + 55} 346v-14M${a + 68} 346v-14M${a + 57} 354l-8 16h10l-6 16`, 'none', 3) + pad(`M${a + 30} 214q12 80 14 116`, 'none', 2.4));
    // rekken
    const n = klein ? 5 : 6; let rekken = ''; for (let i = 0; i < n; i++) rekken += rek(g + 34 + i * 54, 250);
    s += rekken;
    // warme lucht omhoog
    for (let i = 0; i < n - 1; i += 2) s += pad(`M${g + 60 + i * 54} 242q-10 -14 0 -26t0 -26M${g + 54 + i * 54} 196l6 -8l6 8`, 'none', 4, HEET);
    s += zone(4, doos(g + 26 + n * 54, 242, 108, 144), rek(g + 34 + n * 54, 250, 'reserve') + rek(g + 88 + n * 54, 250, 'reserve'));
    // koeling op het dak
    const k = g + (klein ? 60 : 90);
    s += pad(`M${k + 50} 176v-26`, 'none', 9, HEET) + pad(`M${k + 150} 150v70H${k + 210}`, 'none', 9, T) + pad(`M${k + 150} 150v70H${k + 210}`, 'none', 5, WATER);
    s += zone(5, doos(k - 8, 74, 118, 82), vak(k, 92, 102, 58, '#e9eef2', 3, 3) + rond(k + 28, 121, 19, '#fff', 3) + rond(k + 74, 121, 19, '#fff', 3) + [28, 74].map(c => pad(`M${k + c} 121l0 -15M${k + c} 121l13 8M${k + c} 121l-13 8`, 'none', 4, HEET)).join(''));
    s += zone(6, doos(k + 116, 20, 104, 136), pad(`M${k + 130} 150l10 -72h56l10 72Z`, WATER, 3) + pad(`M${k + 134} 124h68M${k + 137} 102h62`, 'none', 2) + [0, 1, 2].map(i => pad(`M${k + 150 + i * 18} 68q-8 -10 0 -18t0 -18`, 'none', 5, '#a8d8f2')).join(''));
    s += zone(7, doos(r - 108, 92, 96, 64), vak(r - 100, 112, 80, 38, '#a3adb8', 3, 3) + pad(`M${r - 34} 112v-18M${r - 90} 122v18M${r - 78} 122v18M${r - 66} 122v18`, 'none', 4));
    return { s, g, r, k, n, a };
  }
  function server(x, y) {
    let s = vak(x, y, 372, 250, '#fffaf5', 4, 8) + vak(x + 12, y + 12, 348, 226, '#dfe5ea', 2, 4);
    let chips = ''; for (let i = 0; i < 8; i++) { const cx = x + 26 + (i % 4) * 58, cy = y + 28 + Math.floor(i / 4) * 100; chips += vak(cx, cy, 46, 82, '#b8c2cc', 2, 3) + vak(cx + 7, cy + 24, 32, 34, AI, 2.4, 3) + pad(`M${cx + 12} ${cy + 8}v10M${cx + 23} ${cy + 8}v10M${cx + 34} ${cy + 8}v10M${cx + 12} ${cy + 64}v10M${cx + 23} ${cy + 64}v10M${cx + 34} ${cy + 64}v10`, 'none', 3); }
    s += zone(2, doos(x + 18, y + 20, 238, 198), chips);
    s += zone(3, doos(x + 262, y + 20, 92, 198), vak(x + 272, y + 30, 72, 66, '#9aa4ff', 3, 4) + vak(x + 288, y + 45, 40, 36, '#fff', 2, 2) + [0, 1, 2, 3, 4].map(i => vak(x + 272 + i * 15, y + 114, 10, 94, '#9aa4ff', 2, 1)).join(''));
    return s;
  }
  function tekenHal() {
    const svg = $('hal'), breed = svg.clientWidth, klein = breed <= 700, B = klein ? 610 : 1210, H = klein ? 760 : 470; if (!breed) return;
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`);
    const m = Math.max(16, 14.5 / (breed / B)), h = hal(klein, m), sx = klein ? 119 : 806, sy = klein ? 482 : 108;
    // lens van het tweede rek naar de server
    const lens = klein ? `M${h.g + 88} 378L${sx} ${sy}H${sx + 372}L${h.g + 134} 378Z` : `M${h.g + 34 + 5 * 54 + 46} 250L${sx} ${sy}V${sy + 250}L${h.g + 34 + 5 * 54 + 46} 378Z`;
    const naam = n => klein ? '' : DELEN[n - 1].naam, lab = (n, x, y, naar, links) => bordje({ x, y, n, naam: naam(n), naar, maat: m, aan: deel === n, links });
    let l = klein
      ? lab(1, 38, 160, [38, 192]) + lab(5, h.k + 24, 56, [h.k + 40, 94]) + lab(6, h.k + 236, 50, [h.k + 192, 90]) + lab(7, h.r - 60, 60, [h.r - 60, 114]) + lab(4, h.r - 34, 222, [h.r - 70, 262]) + lab(2, 70, 600, [150, 600]) + lab(3, 545, 600, [450, 600])
      : lab(1, 26, 150, [62, 196]) + lab(5, 210, 56, [h.k + 40, 96]) + lab(6, 520, 40, [h.k + 192, 84]) + lab(7, 620, 80, [h.r - 60, 116]) + lab(4, 560, 214, [h.g + 120 + 6 * 54, 254]) + lab(2, 840, 68, [880, 160]) + lab(3, 990, 410, [sx + 310, sy + 180]);
    svg.innerHTML = h.s + pad(lens, '#3a4cff22', 2, AI, 'stroke-dasharray="6 5"') + server(sx, sy) + l;
  }
  function tekenBalk() {
    const svg = $('hal-balk'), b = maat(svg, 96); if (!b) return;
    let x = 1, s = '';
    for (const d of DELEN.filter(d => d.wh)) { const br = (b - 2) * d.wh / 0.24; s += `<g data-cijfer="${d.n}" style="cursor:pointer">` + vak(x, 14, br, 44, d.kleur, d.n === deel ? 5 : 2) + woord(x + br / 2, 42, d.n, 15, `text-anchor="middle" class="vet ${d.n === 2 ? 'wit' : 'donker'}"`) + '</g>'; x += br; }
    svg.innerHTML = s + `<text x="0" y="84" style="font-size:15px;fill:var(--inkt)">Samen 0,24 wattuur voor één gemiddelde vraag</text>`;
  }
  function kies(n) {
    deel = n; const d = DELEN[n - 1];
    $('deel').innerHTML = `<h3>${d.naam}</h3><p>${d.wh ? `<b>${C.nl(d.wh)} wattuur, ${{ 2: 58, 3: 25, 4: 10, 5: 8 }[n]} procent.</b> ` : ''}${d.tekst}</p>`;
    [...$('hal-lijst').children].forEach((k, i) => k.setAttribute('aria-pressed', i + 1 === n));
    tekenHal(); tekenBalk();
  }
  $('hal-lijst').innerHTML = DELEN.map(d => `<button type="button" aria-pressed="false" data-cijfer="${d.n}"><b>${d.n}</b>${d.naam}</button>`).join('');
  ['hal', 'hal-lijst', 'hal-balk'].forEach(id => $(id).addEventListener('click', e => { const g = e.target.closest('[data-cijfer]'); if (g) kies(Number(g.dataset.cijfer)); }));
  bij(() => { tekenHal(); tekenBalk(); }); kies(2);

  /* de taken als vierkanten */
  let taak = 'kort';
  function ladder() {
    const svg = $('ladder'), b = svg.clientWidth; if (!b) return;
    const klein = b < 760; let px = (klein ? 128 : 178) / Math.sqrt(321); const zij = wh => Math.sqrt(wh) * px, volgorde = ['kort', 'beeld', 'lang', 'denk', 'video', 'agent', 'sessie'].map(id => C.TAKEN.find(t => t.id === id));
    const rijen = klein ? [volgorde.slice(0, 4), volgorde.slice(4, 5), volgorde.slice(5, 6), volgorde.slice(6)] : [volgorde];
    // past de rij niet, dan alles evenveel kleiner
    for (const rij of rijen) while (!(klein && rij.length > 1) && rij.reduce((a, t) => a + Math.max(zij(t.tot), klein ? 74 : 84), 0) > b - 36 - 12 * (rij.length - 1) && px > 1) px *= 0.98;
    let y = 0, s = '';
    for (const rij of rijen) {
      const top = Math.max(...rij.map(t => zij(t.tot))) + 28, bodem = y + Math.min(top, klein ? 268 : 372); let x = klein ? 16 : 20;
      const vast = rij.reduce((a, t) => a + Math.max(zij(t.tot), klein ? 74 : 84), 0), kier = Math.max(6, (b - 2 * x - vast) / Math.max(1, rij.length - 1));
      for (const t of rij) {
        const z = zij(t.wh), zt = zij(t.tot), br = Math.max(zt, klein ? 74 : 84), aan = t.id === taak;
        s += `<g data-kies="${t.id}" role="button" tabindex="0" aria-label="${t.naam}: ${C.nl(t.wh)} wattuur" aria-pressed="${aan}" style="cursor:pointer">` + vak(x - 4, bodem - Math.max(zt, 30) - 4, br + 8, Math.max(zt, 30) + 54, aan ? '#ffe066' : 'transparent', 0, 8) + vak(x, bodem - zt, zt, zt, '#dfe2ff', 1.6, 0, AI, 'stroke-dasharray="5 4"') + vak(x, bodem - z, z, z, AI, z > 14 ? 2.4 : 0) +
          woord(x, bodem + 21, { denk: 'Nadenken', kort: 'Kort', lang: 'Lang', agent: 'Agent', video: 'Video', sessie: 'Programmeren', beeld: 'Beeld' }[t.id], 15, 'class="vet"') + woord(x, bodem + 40, C.nl(t.wh) + ' Wh', 14.5) + '</g>';
        x += br + (klein && rij.length === 1 ? 0 : kier);
      }
      y = bodem + 56;
    }
    svg.setAttribute('viewBox', `0 0 ${b} ${f1(y + 4)}`); svg.innerHTML = s;
  }
  function kiesTaak(id) {
    taak = id; zetTaak(id); const t = C.TAKEN.find(x => x.id === id);
    $('ladder-tekst').innerHTML = `<b>${t.naam}: ongeveer ${C.nl(t.wh)} wattuur</b> (schattingen van ${C.nl(t.van)} tot ${C.nl(t.tot)}). Dat is ${id === 'kort' ? '' : `${C.grof(t.wh / 0.34)} keer zoveel als een kort antwoord, en `}genoeg om een ledlamp van 8 watt ${duur(t.wh / 8 * 60)} te laten branden. ${t.uitleg}`;
    ladder();
  }
  const duur = min => min >= 60 ? C.nl(min / 60, min < 600 ? 1 : 0) + ' uur' : C.nl(min, min < 10 ? 1 : 0) + ' minuten';
  const zetTaak = keuzes($('ladder-knoppen'), C.TAKEN, taak, kiesTaak);
  knopTik($('ladder'), kiesTaak); kiesTaak('kort'); bij(ladder);
})();
