/* Opengewerkte tekeningen in pixels: een telefoon, een processor en een pakketje die je met een schuif uit elkaar trekt,
   en een transistor in doorsnede. Elk onderdeel is een plat velletje pixels dat dikte krijgt en schuin wordt weggezet. */
(function () {
  'use strict';
  const { Vel, K, bordje } = window.Pixel;
  const $ = id => document.getElementById(id);
  const EENHEID = 4; // de cijfers liggen in een svg over het canvas: vier eenheden per pixel
  const vel = (b, h, f, grond) => { const v = new Vel(b, h, grond); f(v); return v; };
  const stil = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Zet een onderdeel schuin neer: per vier pixels naar rechts zakt het er één, en de dikte loopt naar rechtsboven.
     diep: hoe dik het is. steekt: hoe ver het uit de laag naar voren komt. */
  function zetNeer(doel, wie, X, Y, { v, x, y, diep, boven, zij }, steekt, nr) {
    const vorm = new Vel(doel.b, doel.h);
    for (let z = diep; z >= 0; z--) v.p.forEach((c, i) => {
      if (!c) return;
      const a = i % v.b, b = Math.floor(i / v.b), d = z - steekt;
      vorm.zet(X + x + a + d, Y + y + b + Math.floor((x + a) / 4) - Math.floor(d / 2), z ? (v.pak(a + 1, b) ? boven : zij) : c);
    });
    vorm.rand().p.forEach((c, i) => { if (c) { doel.p[i] = c; wie[i] = nr; } });
  }

  /* o.lagen loopt van voor naar achter; elke laag heeft delen: { id, v, x, y, diep, boven, zij, steekt, punt: [x, y], cijfer: [dx, dy], links }.
     Zonder cijfer hoort het bij het onderdeel met hetzelfde id. o.ruim en o.smal: hoe groot het veld is en waar elke laag ligt als alles open is. */
  function opengewerkt(doel, o) {
    const vakje = $(doel); let gekozen = o.eerst, wie = [], plek = o.ruim, tel = 0;
    vakje.innerHTML = `<div class="plaat veld"><canvas role="img" aria-label="${o.label}"></canvas><svg aria-hidden="true"></svg></div><label for="${doel}-open">${o.schuif} <output for="${doel}-open"></output></label><input type="range" id="${doel}-open" min="0" max="100" value="100">` +
      `<div class="cijferlijst" role="group" aria-label="Kies een onderdeel">${o.delen.map((d, i) => `<button type="button" data-id="${d.id}"><b>${i + 1}</b>${d.naam}</button>`).join('')}</div><div class="uitleg" aria-live="polite"></div>`;
    const canvas = vakje.querySelector('canvas'), svg = vakje.querySelector('svg'), schuif = vakje.querySelector('input'), uitleg = vakje.querySelector('.uitleg');
    const nr = id => o.delen.findIndex(d => d.id === id) + 1;
    function teken() {
      if (!vakje.clientWidth) return;
      const smal = innerWidth <= 700, t = schuif.value / 100; plek = smal ? o.smal : o.ruim;
      const [B, H] = plek.veld, beeld = new Vel(B, H); wie = [];
      let cijfers = '';
      const maat = Math.max(16, 14.5 / (vakje.clientWidth / (B * EENHEID)));
      for (let i = o.lagen.length - 1; i >= 0; i--) {
        const { dicht, delen } = o.lagen[i], [ox, oy] = plek.open[i], [mx, my] = plek.dicht;
        const X = Math.round(mx + dicht + (ox - mx - dicht) * t), Y = Math.round(my - Math.floor(dicht / 2) + (oy - my + Math.floor(dicht / 2)) * t);
        delen.forEach(d => {
          const aan = d.id === gekozen, steekt = (d.steekt || 0) + (aan && d.steekt ? 4 : 0);
          zetNeer(beeld, wie, X, Y, d, steekt, nr(d.id));
          if (!d.punt || t < 0.7) return;
          const px = X + d.punt[0] - steekt, py = Y + d.punt[1] + Math.floor(d.punt[0] / 4) + Math.floor(steekt / 2), [dx, dy] = (smal && d.smal) || d.cijfer;
          cijfers += bordje({ x: (px + dx) * EENHEID, y: (py + dy) * EENHEID, n: nr(d.id), naam: smal ? '' : o.delen[nr(d.id) - 1].naam, naar: [px * EENHEID, py * EENHEID], maat, aan, links: d.links });
        });
      }
      const k = Math.min(8, Math.ceil(vakje.clientWidth * Math.min(2, devicePixelRatio || 1) / B));
      beeld.op(canvas, k); svg.setAttribute('viewBox', `0 0 ${B * EENHEID} ${H * EENHEID}`); svg.innerHTML = cijfers;
      vakje.querySelector('output').textContent = t < 0.05 ? 'dicht' : t > 0.95 ? 'helemaal open' : Math.round(t * 100) + '% open';
    }
    const straks = () => { cancelAnimationFrame(tel); tel = requestAnimationFrame(teken); };
    function kies(id) {
      gekozen = id; if (schuif.value < 70) schuif.value = 100;
      const d = o.delen.find(q => q.id === id), naar = d.naar ? `<p><a href="#${d.naar}">Lees verder: ${$(d.naar).dataset.naam}</a></p>` : '';
      vakje.querySelectorAll('.cijferlijst button').forEach(k => k.setAttribute('aria-pressed', String(k.dataset.id === id)));
      uitleg.innerHTML = `<h3>${nr(id)}. ${d.naam}</h3><p>${d.tekst}</p>${naar}`; teken();
    }
    vakje.querySelector('.cijferlijst').addEventListener('click', e => { const k = e.target.closest('button'); if (k) kies(k.dataset.id); });
    vakje.querySelector('.veld').addEventListener('click', e => {
      const g = e.target.closest('[data-cijfer]'); if (g) return kies(o.delen[g.dataset.cijfer - 1].id);
      const r = canvas.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * plek.veld[0]), y = Math.floor((e.clientY - r.top) / r.height * plek.veld[1]), n = wie[y * plek.veld[0] + x];
      if (n) kies(o.delen[n - 1].id);
    });
    schuif.addEventListener('input', straks); window.addEventListener('resize', straks); window.addEventListener('blad', teken);
    kies(gekozen);
  }

  const schroeven = (v, pts) => pts.forEach(([x, y]) => v.r(x, y, 3, 3, K.g3).r(x, y + 1, 3, 1, K.g4));

  /* ---------- een telefoon, laag voor laag ---------- */
  const PLAAT = [[2, 2], [51, 2], [2, 95], [51, 95]];
  const rondeHoek = (v, b, h) => { for (const [x, y] of [[0, 0], [b - 1, 0], [0, h - 1], [b - 1, h - 1]]) v.zet(x, y, null); return v; };
  opengewerkt('d-telefoon', {
    label: 'Opengewerkte telefoon met acht genummerde onderdelen. De knoppen eronder geven bij elk onderdeel uitleg.', schuif: 'Trek de telefoon uit elkaar', eerst: 'processor',
    ruim: { veld: [348, 152], dicht: [140, 24], open: [[34, 26], [146, 22], [262, 18]] },
    smal: { veld: [204, 176], dicht: [68, 36], open: [[2, 44], [70, 38], [138, 30]] },
    delen: [
      { id: 'scherm', naam: 'Scherm', tekst: 'Miljoenen beeldpunten, elk opgebouwd uit rood, groen en blauw. Onder het glas meet een raster waar een vinger de elektrische lading verandert. Een toetsaanslag is dus eerst een positie op het scherm.', naar: 'bits' },
      { id: 'processor', naam: 'Processor', tekst: 'De processor voert de opdrachten van alle apps uit, miljarden per seconde. Op dezelfde chip zitten meestal ook aparte schakelingen voor beeld en beveiliging.', naar: 'processor' },
      { id: 'geheugen', naam: 'Werkgeheugen', tekst: 'Hier staan de gegevens waar de telefoon nu mee werkt, zoals je bericht. Iets ophalen duurt ongeveer 100 nanoseconden, een tienmiljoenste van een seconde. Zonder stroom gaat de inhoud verloren.', naar: 'processor' },
      { id: 'opslag', naam: 'Opslag', tekst: 'Hier staan je foto’s, apps en contacten. Dit flashgeheugen bewaart gegevens ook zonder stroom, is veel groter dan het werkgeheugen en ongeveer duizend keer zo traag.', naar: 'zoeken' },
      { id: 'radio', naam: 'Antennechip', tekst: 'Deze chip zet gegevens om in radiogolven en omgekeerd. Zo praat je telefoon met de wifi en met het mobiele netwerk.', naar: 'internet' },
      { id: 'bord', naam: 'Moederbord', tekst: 'Op deze plaat zitten alle chips. Koperen baantjes in meerdere lagen verbinden ze met elkaar.', naar: 'poorten' },
      { id: 'accu', naam: 'Accu', tekst: 'De accu neemt de meeste ruimte in. Elke schakelaar die omklapt, kost een klein beetje energie. Hoe sneller de telefoon rekent, hoe eerder de accu leeg is en hoe warmer het toestel wordt.' },
      { id: 'achterkant', naam: 'Achterkant', tekst: 'Hier zitten de camera’s en vaak een spoel voor draadloos laden. Een camera meet op elk punt hoeveel licht er valt. Ook een foto is voor de telefoon dus een lange rij getallen.', naar: 'bits' }
    ],
    lagen: [
      { dicht: 0, delen: [{ id: 'scherm', x: 0, y: 0, diep: 2, boven: K.g3, zij: K.g3, punt: [26, 1], cijfer: [-16, -18], v: rondeHoek(vel(56, 100, v => {
        v.r(3, 3, 50, 94, K.lucht).r(3, 3, 50, 12, K.roze).t(8, 7, 'EVA', K.wit).r(24, 1, 8, 1, K.g3).k(40, 6, 9, 6, K.wit, K.roze);
        v.k(7, 20, 30, 12, K.wit).r(10, 23, 22, 2, K.g3).r(10, 27, 15, 2, K.g3).k(17, 38, 32, 16, K.munt).r(20, 41, 24, 2, K.ti).r(20, 45, 20, 2, K.ti).r(20, 49, 12, 2, K.ti);
        v.r(3, 62, 50, 35, K.g2); for (let r = 0; r < 4; r++) for (let k = 0; k < 8 - (r === 2) * 1; k++) if (r < 3 || (k > 1 && k < 6)) v.r(5 + k * 6 + (r === 2) * 3, 65 + r * 8, 5, 6, K.wit).r(5 + k * 6 + (r === 2) * 3, 70 + r * 8, 5, 1, K.g3); v.r(17, 89, 23, 6, K.wit).k(42, 88, 10, 8, K.roze, K.rozediep);
      }, K.ti), 56, 100) }] },
      { dicht: 4, delen: [
        { id: 'accu', x: 0, y: 0, diep: 3, boven: K.wit, zij: K.g3, v: rondeHoek(vel(56, 100, v => { v.k(3, 3, 50, 94, K.wit, K.g2).r(20, 91, 16, 3, K.g3); schroeven(v, PLAAT); }, K.g1), 56, 100) },
        { id: 'bord', x: 5, y: 6, diep: 2, steekt: 2, boven: K.munt, zij: K.muntdiep, punt: [24, 78], cijfer: [-20, 32], links: true, smal: [-6, 34], v: vel(22, 82, v => {
          for (let i = 0; i < 6; i++) v.r(3 + i * 3, 20, 1, 40, K.geel); for (let i = 0; i < 4; i++) v.r(3, 72 + i * 2, 16, 1, K.geel); v.r(2, 63, 4, 4, K.wit).r(9, 63, 4, 4, K.g4).r(16, 63, 4, 4, K.wit);
        }, K.muntmid) },
        { id: 'accu', x: 30, y: 24, diep: 4, steekt: 4, boven: K.creme, zij: K.groendiep, punt: [44, 82], cijfer: [6, 26], smal: [2, 28], v: vel(21, 66, v => { v.k(4, 14, 13, 38, K.wit, K.groendiep).r(6, 32, 9, 18, K.muntmid).r(8, 6, 5, 2, K.wit).r(8, 22, 5, 2, K.ti).r(10, 20, 1, 6, K.ti).r(8, 58, 5, 2, K.wit); }, K.groen) },
        { id: 'radio', x: 7, y: 8, diep: 2, steekt: 4, boven: K.creme, zij: K.blauwdiep, punt: [16, 11], cijfer: [-24, -20], links: true, smal: [-6, -28], v: vel(18, 10, v => { v.r(4, 2, 10, 1, K.wit).r(6, 4, 6, 1, K.wit).r(8, 6, 2, 1, K.wit); }, K.blauw) },
        { id: 'processor', x: 7, y: 22, diep: 4, steekt: 5, boven: K.rozelicht, zij: K.rozediep, punt: [17, 30], cijfer: [16, -44], smal: [16, -46], v: vel(18, 18, v => { v.k(3, 3, 12, 12, K.rozelicht, K.rozediep).r(5, 5, 6, 2, K.wit); }, K.roze) },
        { id: 'geheugen', x: 7, y: 44, diep: 2, steekt: 4, boven: K.creme, zij: K.paarsdiep, punt: [9, 48], cijfer: [-24, -8], links: true, smal: [-13, -2], v: vel(18, 9, v => { for (let i = 0; i < 3; i++) v.r(2 + i * 5, 2, 4, 5, K.ti); }, K.paars) },
        { id: 'opslag', x: 7, y: 56, diep: 2, steekt: 4, boven: K.creme, zij: K.oranje, punt: [9, 60], cijfer: [-24, 6], links: true, smal: [-13, 14], v: vel(18, 9, v => { v.r(2, 2, 6, 5, K.ti).r(10, 2, 6, 5, K.ti); }, K.geel) },
      ] },
      { dicht: 9, delen: [
        { id: 'achterkant', x: 0, y: 0, diep: 3, boven: K.rozelicht, zij: K.rozediep, punt: [40, 1], cijfer: [-10, -18], v: rondeHoek(vel(56, 100, v => { for (const r of [17, 13, 9]) { v.o(28, 58, r, r, K.oranje).o(28, 58, r - 2, r - 2, '#fba6c9'); } v.r(27, 75, 2, 18, K.oranje); }, '#fba6c9'), 56, 100) },
        { id: 'achterkant', x: 5, y: 5, diep: 3, steekt: 3, boven: K.wit, zij: K.g3, v: vel(34, 20, v => { for (const x of [9, 25]) v.o(x, 10, 6, 6, K.ti).o(x, 10, 4, 4, K.blauwdiep).r(x - 2, 7, 2, 2, K.wit); v.r(16, 3, 2, 2, K.geel); }, K.g1) }] }
    ]
  });

  /* ---------- een processor met het deksel eraf ---------- */
  opengewerkt('d-chip', {
    label: 'Opengewerkte processor met zes genummerde onderdelen. De knoppen eronder geven bij elk onderdeel uitleg.', schuif: 'Til het deksel op', eerst: 'besturing',
    ruim: { veld: [340, 140], dicht: [114, 32], open: [[12, 40], [122, 34], [238, 26]] },
    smal: { veld: [204, 262], dicht: [60, 80], open: [[6, 30], [108, 28], [56, 154]] },
    delen: [
      { id: 'besturing', naam: 'Besturing', tekst: 'Dit deel haalt de opdrachten op, zoekt uit wat ze betekenen en stuurt de juiste onderdelen aan.' },
      { id: 'reken', naam: 'Rekendeel', tekst: 'Hier zitten de schakelingen die optellen, zoals je die bij de vorige halte zag. Ze werken met getallen van 64 bits, en er zitten er meerdere naast elkaar.', naar: 'poorten' },
      { id: 'hand', naam: 'Registers', tekst: 'Enkele tientallen geheugenplaatsen in de rekenkern zelf, bereikbaar binnen één kloktik. In het proefje hieronder is er één.' },
      { id: 'cache', naam: 'Cache', tekst: 'Klein, snel geheugen naast het rekenwerk met kopieën van recent gebruikte gegevens. Toegang kost ongeveer één nanoseconde, tegen honderd voor het werkgeheugen.' },
      { id: 'deksel', naam: 'Deksel', tekst: 'Het deksel voert warmte af. Een processor kan niet steeds sneller werken, vooral omdat hij dan te heet wordt. In een telefoon ontbreekt het deksel meestal.' },
      { id: 'voet', naam: 'Contactpunten', tekst: 'Honderden tot duizenden aansluitingen voor stroom en gegevens.' }
    ],
    lagen: [
      { dicht: 0, delen: [
        { id: 'deksel', x: 0, y: 0, diep: 2, boven: K.wit, zij: K.g3, v: vel(82, 74, () => {}, K.g2) },
        { id: 'deksel', x: 6, y: 5, diep: 5, steekt: 5, boven: K.wit, zij: K.g3, punt: [40, 7], cijfer: [-10, -28], v: vel(70, 64, v => { v.r(2, 2, 66, 1, K.wit).r(2, 2, 1, 60, K.wit).k(14, 20, 42, 23, K.wit, K.g3).t(21, 25, 'CPU', K.ti, 2).r(21, 38, 26, 1, K.g3).v([[4, 60], [4, 50], [14, 60]], K.geel); }, K.g1) }] },
      { dicht: 7, delen: [
        { id: 'cache', x: 0, y: 0, diep: 3, boven: K.wit, zij: K.blauwdiep, v: vel(82, 74, v => { v.k(2, 2, 78, 70, '#e4f6ff', K.blauw); for (let i = 0; i < 4; i++) v.r(18 + i * 3, 34, 1, 10, K.geel).r(52 + i * 3, 34, 1, 10, K.geel); v.r(36, 14, 4, 1, K.geel).r(36, 18, 4, 1, K.geel).r(36, 22, 4, 1, K.geel); }, K.lucht) },
        { id: 'cache', x: 5, y: 43, diep: 3, steekt: 3, boven: K.wit, zij: K.blauwdiep, punt: [56, 66], cijfer: [-12, 21], v: vel(72, 26, v => { for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) v.r(2 + k * 7, 2 + r * 6, 5, 4, (k * 3 + r * 5) % 4 ? K.lucht : K.wit); }, K.blauw) },
        { id: 'besturing', x: 5, y: 6, diep: 4, steekt: 4, boven: K.creme, zij: K.oranjediep, punt: [14, 8], cijfer: [-4, -23], v: vel(31, 29, v => { v.k(3, 3, 25, 23, K.creme, K.oranjediep); for (let i = 0; i < 5; i++) v.r(6, 6 + i * 4, i === 1 ? 19 : 10 + (i * 5) % 9, 2, i === 1 ? K.roze : K.oranje); }, K.oranje) },
        { id: 'reken', x: 40, y: 6, diep: 4, steekt: 4, boven: K.creme, zij: K.muntdiep, punt: [62, 8], cijfer: [-2, -34], v: vel(37, 16, v => { for (let i = 0; i < 4; i++) v.r(3 + i * 8, 3, 7, 10, K.wit).r(4 + i * 8 + 2, 5, 1, 5, K.ti).r(4 + i * 8, 7, 5, 1, K.ti); }, K.muntmid) },
        ...[0, 1, 2, 3].map(i => ({ id: 'hand', x: 40 + i * 9, y: 26, diep: 2, steekt: 2, boven: K.wit, zij: K.paarsdiep, punt: i === 3 && [73, 30], cijfer: [18, 9], smal: [13, 14], v: vel(8, 10, v => { v.r(2, 2, 4, 6, i === 1 ? K.roze : K.wit); }, K.paars) }))] },
      { dicht: 14, delen: [
        ...Array.from({ length: 8 }, (_, i) => ({ id: 'voet', x: 6 + i * 10, y: -1, diep: 5, steekt: -5, boven: K.geel, zij: K.oranje, v: vel(3, 3, () => {}, K.geel) })), ...Array.from({ length: 7 }, (_, i) => ({ id: 'voet', x: 80, y: 4 + i * 10, diep: 5, steekt: -4, boven: K.creme, zij: K.oranje, v: vel(3, 3, () => {}, K.geel) })),
        { id: 'voet', x: 0, y: 0, diep: 3, boven: K.munt, zij: K.muntdiep, punt: [44, 3], cijfer: [-16, -20], v: vel(82, 74, v => {
          for (let i = 0; i < 12; i++) v.r(5 + i * 6, 3, 4, 4, K.geel).r(5 + i * 6, 67, 4, 4, K.geel); for (let i = 0; i < 9; i++) v.r(3, 11 + i * 6, 4, 4, K.geel).r(75, 11 + i * 6, 4, 4, K.geel);
          for (let i = 0; i < 9; i++) v.l(10 + i * 7.5, 8, 24 + i * 4, 20, K.munt).l(10 + i * 7.5, 65, 24 + i * 4, 54, K.munt); for (let i = 0; i < 7; i++) v.l(8, 14 + i * 7, 20, 22 + i * 5, K.munt).l(73, 14 + i * 7, 61, 22 + i * 5, K.munt);
          v.k(20, 18, 42, 38, K.wit, K.muntdiep); for (let y = 0; y < 7; y++) for (let x = 0; x < 8; x++) v.r(23 + x * 5, 21 + y * 5, 2, 2, K.oranje);
        }, K.muntmid) }] }
    ]
  });

  /* ---------- een pakketje: envelop in envelop in envelop ---------- */
  opengewerkt('d-pakket', {
    label: 'Opengewerkt pakketje met vier genummerde lagen. De knoppen eronder geven bij elke laag uitleg.', schuif: 'Pak het pakketje uit', eerst: 'tcp',
    ruim: { veld: [392, 124], dicht: [140, 34], open: [[8, 40], [106, 36], [204, 32], [302, 28]] },
    smal: { veld: [200, 216], dicht: [50, 70], open: [[4, 28], [106, 22], [4, 130], [106, 124]] },
    delen: [
      { id: 'inhoud', naam: 'Inhoud', tekst: 'Een deel van het bericht, in de praktijk tot ongeveer 1.400 bytes. Bij een beveiligde verbinding is dit versleuteld.' },
      { id: 'tcp', naam: 'Volgnummer', tekst: 'Deze laag hoort bij TCP. Het nummer zegt op welke plek dit stuk in het bericht hoort. Met het controlegetal ontdekt de ontvanger de meeste beschadigingen.' },
      { id: 'ip', naam: 'Adressen', tekst: 'Deze laag hoort bij IP. Er staat het adres van de afzender en van de ontvanger op. Tussenstations hebben in principe genoeg aan deze laag om het pakket door te sturen.' },
      { id: 'lokaal', naam: 'Eerstvolgende stop', tekst: 'Op deze laag staat waar het pakket eerst naartoe moet, bijvoorbeeld via de wifi naar je router. Bij elk tussenstation wordt deze laag vervangen.' }
    ],
    lagen: [
      { dicht: 0, delen: [{ id: 'lokaal', x: 0, y: 0, diep: 3, boven: K.wit, zij: K.oranje, punt: [42, 1], cijfer: [-24, -24], v: vel(86, 56, v => { v.l(0, 55, 34, 28, K.oranje).l(85, 55, 51, 28, K.oranje).v([[0, 0], [86, 0], [43, 34]], '#ffe58a').l(0, 0, 43, 33, K.oranje, 2).l(85, 0, 43, 33, K.oranje, 2).o(43, 32, 6, 6, K.roze).o(42, 31, 3, 3, K.rozelicht).t(19, 46, 'NAAR ROUTER', K.ti); }, K.geel) }] },
      { dicht: 6, delen: [{ id: 'ip', x: 0, y: 0, diep: 3, boven: K.wit, zij: K.blauwdiep, punt: [42, 1], cijfer: [-24, -24], v: vel(86, 56, v => { v.r(3, 3, 80, 50, K.wit).t(7, 7, 'VAN', K.blauwdiep).t(7, 15, '192.0.2.7', K.ti).k(66, 7, 13, 15, K.roze).r(69, 10, 7, 9, K.rozelicht).r(50, 9, 13, 1, K.g3).r(50, 12, 13, 1, K.g3).r(50, 15, 13, 1, K.g3).t(20, 30, 'NAAR', K.blauwdiep).t(20, 39, '198.51.100.4', K.ti).r(20, 46, 50, 2, K.roze); }, K.blauw) }] },
      { dicht: 12, delen: [{ id: 'tcp', x: 0, y: 0, diep: 3, boven: K.wit, zij: K.muntdiep, punt: [42, 1], cijfer: [-24, -24], v: vel(86, 56, v => { v.r(3, 3, 80, 50, K.muntlicht).k(7, 7, 30, 28, K.wit).t(11, 10, 'NR', K.ti).t(18, 17, '3', K.rozediep, 3).t(43, 8, 'CONTROLE', K.ti); for (let i = 0; i < 12; i++) v.r(43 + i * 3, 16, i % 3 ? 1 : 2, 19, K.ti); for (let i = 0; i < 10; i++) v.k(7 + i * 7, 40, 6, 9, i === 2 ? K.roze : K.wit); }, K.muntmid) }] },
      { dicht: 18, delen: [{ id: 'inhoud', x: 0, y: 6, diep: 12, boven: K.rozelicht, zij: K.rozediep, punt: [40, 7], cijfer: [-24, -30], v: vel(72, 42, v => { v.k(6, 8, 60, 26, K.wit, K.rozediep).t(17, 14, 'MIJ', K.ti, 3); }, K.roze) }] }
    ]
  });

  /* ---------- doorsnede van een transistor ---------- */
  const t = $('d-transistor'), knop = $('d-spanning'), tekst = $('d-ttekst');
  const TDEEL = [['Source', 'Hier komen de elektronen binnen. Dit silicium bevat met opzet fosfor of arseen en geleidt daardoor goed.'], ['Drain', 'Hier verlaten de elektronen de schakelaar, op weg naar de rest van de schakeling.'], ['Gate', 'De stuurelektrode. Ze raakt het kanaal niet, maar trekt met een elektrisch veld elektronen aan.'], ['Isolatie', 'Een laag van enkele nanometers die geen stroom hoort door te laten. Het veld werkt er wel doorheen.'], ['Silicium', 'Een halfgeleider. Zonder spanning op de gate zijn er te weinig vrije elektronen. Met spanning ontstaat er een dun geleidend kanaal.']];
  // de weg van de stroom, in pixels: vanaf de source door het kanaal en via de lamp terug
  const WEG = []; { const h = [[37, 16], [37, 71], [153, 71], [153, 16], [37, 16]]; for (let i = 0; i < 4; i++) { const [a, b] = h[i], [c, d] = h[i + 1], n = Math.abs(c - a) + Math.abs(d - b); for (let k = 0; k < n; k++) WEG.push([a + Math.sign(c - a) * k, b + Math.sign(d - b) * k]); } }
  let aan = false, deel = 2, stap = 0, klok = 0;
  function beeldT() {
    const v = new Vel(190, 112, K.muntlicht), kies = i => deel === i;
    v.k(4, 66, 182, 42, '#ffe9c4'); for (let i = 0; i < 90; i++) v.r(6 + (i * 37) % 178, 69 + (i * 23) % 36, 1, 1, K.hout);
    for (const [x, i] of [[14, 0], [130, 1]]) v.los(q => q.r(x, 67, 46, 14, kies(i) ? K.blauwdiep : K.blauw).r(x + 3, 81, 40, 3, kies(i) ? K.blauwdiep : K.blauw)).r(x, 67, 46, 1, K.ti);
    if (aan) v.r(60, 67, 70, 7, K.roze).r(60, 74, 70, 1, K.rozediep); else for (let x = 62; x < 128; x += 6) v.r(x, 73, 3, 1, K.hout);
    v.k(4, 60, 23, 7, K.wit).k(47, 60, 96, 7, kies(3) ? K.munt : K.wit).k(163, 60, 23, 7, K.wit);
    v.k(62, 42, 66, 19, aan ? K.roze : K.g3).r(63, 43, 64, 3, aan ? K.rozelicht : K.g2).r(94, 33, 2, 9, K.ti).k(89, 26, 12, 9, aan ? K.roze : K.wit).r(92, 30, 6, 1, aan ? K.wit : K.ti); if (aan) v.r(94, 28, 2, 5, K.wit);
    for (const x of [27, 143]) v.los(q => q.r(x, 46, 20, 8, K.geel).r(x + 4, 54, 12, 13, K.geel)).r(x, 52, 20, 2, K.oranje).r(x + 13, 54, 3, 13, K.oranje);
    v.r(36, 15, 118, 3, K.ti).r(36, 15, 3, 31, K.ti).r(152, 15, 3, 31, K.ti).r(56, 14, 8, 5, K.muntlicht).r(55, 8, 3, 17, K.ti).r(63, 12, 3, 9, K.ti);
    v.los(q => q.o(95, 12, 10, 9, aan ? K.geel : K.wit).r(90, 19, 11, 4, K.g3)).l(91, 15, 94, 9, K.ti).l(94, 9, 97, 15, K.ti).l(97, 15, 100, 9, K.ti); if (aan) for (const [x, y] of [[78, 6], [78, 14], [109, 6], [109, 14]]) v.r(x, y, 4, 2, K.oranje);
    if (aan) for (let i = stap % 8; i < WEG.length; i += 8) { const [x, y] = WEG[i]; if (Math.abs(x - 95) < 13 && y < 30) continue; if (x > 56 && x < 64 && y < 30) continue; v.r(x - 1, y - 1, 3, 3, K.ti).zet(x, y, K.wit).r(x, y - 1, 1, 3, K.wit).r(x - 1, y, 3, 1, K.wit); }
    return v;
  }
  const verf = () => { const c = t.querySelector('canvas'); beeldT().op(c, Math.min(8, Math.ceil(t.clientWidth * Math.min(2, devicePixelRatio || 1) / 190))); };
  function tekenT() {
    if (!t.clientWidth) return;
    const maat = Math.max(16, 14.5 / (t.clientWidth / 760)), smal = t.clientWidth < 480;
    verf();
    t.querySelector('svg').innerHTML = [[76, 372, 100, 310], [660, 372, 640, 310], [470, 140, 440, 184, true], [226, 138, 214, 252], [380, 392]].map(([x, y, a, b], i) => bordje({ x, y, n: i + 1, naam: smal ? '' : TDEEL[i][0], naar: a && [a, b], maat, aan: deel === i, links: i === 1 })).join('');
    knop.setAttribute('aria-pressed', String(aan)); knop.textContent = aan ? 'Haal de spanning eraf' : 'Zet spanning op de gate';
    tekst.textContent = aan ? 'De schakelaar staat aan. De spanning op de gate trekt elektronen aan. Daardoor ontstaat er een geleidend kanaal van source naar drain, en de lamp brandt.' : 'De schakelaar staat uit. Tussen source en drain is geen geleidend kanaal. Er loopt vrijwel geen stroom, en de lamp brandt niet.';
    $('d-tdeel').textContent = TDEEL[deel][1];
    [...$('d-tdelen').children].forEach((k, i) => k.setAttribute('aria-pressed', String(deel === i)));
  }
  function loop() { clearInterval(klok); if (aan && !stil()) klok = setInterval(() => { if (t.clientWidth && !document.hidden) { stap++; verf(); } }, 90); }
  $('d-tdelen').innerHTML = TDEEL.map((d, i) => `<button type="button"><b>${i + 1}</b>${d[0]}</button>`).join('');
  [...$('d-tdelen').children].forEach((k, i) => k.addEventListener('click', () => { deel = i; tekenT(); }));
  t.addEventListener('click', e => { const g = e.target.closest('[data-cijfer]'); if (g) { deel = g.dataset.cijfer - 1; tekenT(); } });
  knop.addEventListener('click', () => { aan = !aan; tekenT(); loop(); });
  window.addEventListener('blad', tekenT); window.addEventListener('resize', tekenT);
})();
