/* Opengewerkte tekeningen in pixels: een laptop, een processor en een pakketje die je met een schuif uit elkaar trekt,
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

  /* ---------- een laptop, laag voor laag ---------- */
  opengewerkt('d-laptop', {
    label: 'Opengewerkte laptop met acht genummerde onderdelen. De knoppen eronder geven bij elk onderdeel uitleg.', schuif: 'Trek de laptop uit elkaar', eerst: 'processor',
    ruim: { veld: [400, 142], dicht: [136, 38], open: [[6, 44], [102, 38], [200, 38], [300, 30]] },
    smal: { veld: [204, 236], dicht: [44, 70], open: [[4, 28], [106, 26], [4, 146], [106, 134]] },
    delen: [
      { id: 'scherm', naam: 'Scherm', tekst: 'Miljoenen puntjes, elk met een beetje rood, groen en blauw. Voor de computer is het een lange lijst getallen.', naar: 'bits' },
      { id: 'toetsen', naam: 'Toetsenbord', tekst: 'Een toets is een schakelaar. Druk je erop, dan krijgt jouw programma meteen een beurt van de processor.', naar: 'planner' },
      { id: 'processor', naam: 'Processor', tekst: 'Voert opdrachten uit, één voor één en miljarden per seconde. Dit is waar het rekenen gebeurt.', naar: 'processor' },
      { id: 'geheugen', naam: 'Werkgeheugen', tekst: 'Hier ligt waar je nu mee bezig bent. Snel, maar zonder stroom is alles weg. Vergelijk het met je bureau.', naar: 'processor' },
      { id: 'opslag', naam: 'Opslag', tekst: 'Hier staan je foto’s en programma’s, ook als de laptop uit is. Trager dan werkgeheugen, wel veel groter. Vergelijk het met de kast.', naar: 'database' },
      { id: 'wifi', naam: 'Wifi-chip', tekst: 'Maakt van pakketjes radiogolven, en andersom. Je router vangt ze op en stuurt ze verder.', naar: 'internet' },
      { id: 'bord', naam: 'Moederbord', tekst: 'De plaat met koperen baantjes die alles verbindt. Een spoorkaart voor stroompjes.', naar: 'poorten' },
      { id: 'accu', naam: 'Accu', tekst: 'Neemt vaak de meeste ruimte in. Elke schakelaar die omgaat, kost een beetje stroom.' }
    ],
    lagen: [
      { dicht: 0, delen: [{ id: 'scherm', x: 0, y: 0, diep: 3, boven: K.g3, zij: K.g3, punt: [40, 1], cijfer: [-12, -26], v: vel(88, 60, v => {
        v.r(4, 4, 80, 50, K.lucht).o(66, 15, 6, 6, K.geel).r(18, 11, 14, 4, K.wit).r(21, 9, 7, 2, K.wit).v([[4, 46], [24, 20], [38, 38], [48, 26], [66, 46]], K.paars).v([[24, 20], [38, 38], [40, 46], [28, 46]], K.paarsdiep).v([[48, 26], [66, 46], [54, 46]], K.paarsdiep).v([[20, 25], [24, 20], [28, 25]], K.wit);
        v.o(20, 56, 26, 12, K.groen).o(68, 58, 30, 13, K.groendiep).r(4, 48, 80, 6, K.wit); [K.roze, K.blauw, K.geel, K.muntmid, K.oranje].forEach((c, i) => v.r(28 + i * 7, 49, 4, 4, c));
        v.r(0, 0, 88, 4, K.g4).r(0, 54, 88, 6, K.g4).r(0, 0, 4, 60, K.g4).r(84, 0, 4, 60, K.g4).r(43, 1, 2, 2, K.munt).r(38, 56, 12, 2, K.g3);
      }) }] },
      { dicht: 5, delen: [{ id: 'toetsen', x: 0, y: 0, diep: 3, boven: K.wit, zij: K.g3, punt: [40, 1], cijfer: [-12, -26], v: vel(88, 60, v => {
        v.r(4, 4, 80, 32, K.g3); for (let r = 0; r < 5; r++) for (let k = 0; k < 13; k++) if (r < 4 || k < 3 || k > 9) v.r(5 + k * 6, 5 + r * 6, 5, 5, r === 1 && k === 12 ? K.roze : r === 0 ? K.blauw : K.wit).r(5 + k * 6, 9 + r * 6, 5, 1, r === 1 && k === 12 ? K.rozediep : r === 0 ? K.blauwdiep : K.g2);
        v.r(23, 29, 41, 5, K.wit).r(23, 33, 41, 1, K.g2).k(28, 40, 32, 17, K.wit, K.g3); for (let y = 42; y < 56; y += 3) for (const x of [6, 10, 14, 70, 74, 78]) v.zet(x, y, K.g4);
      }, K.g1) }] },
      { dicht: 10, delen: [
        { id: 'bord', x: 0, y: 4, diep: 2, boven: K.munt, zij: K.muntdiep, punt: [58, 41], cijfer: [2, 26], v: vel(88, 42, v => {
          v.r(0, 0, 88, 36, K.muntmid).r(26, 36, 30, 6, K.muntmid); for (let i = 0; i < 5; i++) v.r(24, 12 + i * 3, 12, 1, K.geel).r(52, 8 + i * 4, 10, 1, K.geel).r(37 + i * 3, 26, 1, 12, K.geel); v.r(16, 6, 1, 4, K.geel).r(16, 6, 16, 1, K.geel).r(32, 6, 1, 6, K.geel);
          for (let i = 0; i < 5; i++) v.r(4 + i * 5, 31, 3, 3, K.wit).r(4 + i * 5, 33, 3, 1, K.g3); for (let i = 0; i < 4; i++) v.r(64 + i * 6, 29, 4, 5, K.g4).r(64 + i * 6, 29, 4, 1, K.wit); v.r(32, 38, 20, 3, K.ti).r(33, 39, 18, 1, K.geel); schroeven(v, [[1, 1], [84, 1], [84, 32], [1, 24]]);
        }) },
        { id: 'opslag', x: 3, y: 20, diep: 2, steekt: 2, boven: K.creme, zij: K.oranje, punt: [10, 28], cijfer: [-3, 32], v: vel(24, 9, v => { v.r(2, 2, 6, 5, K.ti).r(10, 2, 6, 5, K.ti).r(18, 2, 4, 5, K.wit); }, K.geel) },
        { id: 'wifi', x: 5, y: 8, diep: 2, steekt: 2, boven: K.creme, zij: K.blauwdiep, punt: [9, 9], cijfer: [-13, -20], smal: [1, -20], v: vel(13, 9, v => { v.r(2, 2, 9, 1, K.wit).r(4, 4, 5, 1, K.wit).r(6, 6, 1, 1, K.wit); }, K.blauw) },
        { id: 'processor', x: 35, y: 9, diep: 4, steekt: 4, boven: K.rozelicht, zij: K.rozediep, punt: [44, 11], cijfer: [-6, -47], smal: [-4, -38], v: vel(19, 19, v => { v.k(3, 3, 13, 13, K.rozelicht, K.rozediep).r(5, 5, 6, 2, K.wit); for (let i = 0; i < 6; i++) v.r(2 + i * 3, 0, 1, 2, K.geel).r(2 + i * 3, 17, 1, 2, K.geel); }, K.roze) },
        { id: 'geheugen', x: 61, y: 9, diep: 2, steekt: 2, boven: K.creme, zij: K.paarsdiep, v: vel(24, 8, v => { for (let i = 0; i < 4; i++) v.r(2 + i * 6, 1, 4, 4, K.ti); for (let i = 0; i < 11; i++) v.r(1 + i * 2, 7, 1, 1, K.geel); }, K.paars) },
        { id: 'geheugen', x: 61, y: 20, diep: 2, steekt: 2, boven: K.creme, zij: K.paarsdiep, punt: [72, 10], cijfer: [-3, -37], smal: [4, -26], v: vel(24, 8, v => { for (let i = 0; i < 4; i++) v.r(2 + i * 6, 1, 4, 4, K.ti); for (let i = 0; i < 11; i++) v.r(1 + i * 2, 7, 1, 1, K.geel); }, K.paars) }] },
      { dicht: 16, delen: [
        { id: 'accu', x: 0, y: 0, diep: 4, boven: K.wit, zij: K.g3, v: vel(88, 60, v => { v.k(3, 3, 82, 54, K.wit, K.g2); for (let i = 0; i < 9; i++) v.r(22 + i * 5, 7, 3, 3, K.g3).r(22 + i * 5, 12, 3, 3, K.g3); v.r(43, 20, 2, 14, K.roze).r(34, 20, 9, 2, K.roze); schroeven(v, [[5, 5], [80, 5], [5, 52], [80, 52]]); }, K.g1) },
        { id: 'accu', x: 6, y: 33, diep: 5, steekt: 5, boven: K.creme, zij: K.groendiep, punt: [52, 50], cijfer: [-24, 18], v: vel(76, 20, v => { v.r(25, 0, 1, 20, K.groendiep).r(50, 0, 1, 20, K.groendiep); for (let i = 0; i < 3; i++) v.k(4 + i * 25, 5, 18, 10, K.wit, K.groendiep); v.r(9, 9, 7, 2, K.ti).r(34, 9, 7, 2, K.ti).r(59, 9, 7, 2, K.ti).r(11, 7, 3, 6, K.ti).r(61, 7, 3, 6, K.ti).r(12, 8, 1, 4, K.ti); }, K.groen) }] }
    ]
  });

  /* ---------- een processor met het deksel eraf ---------- */
  opengewerkt('d-chip', {
    label: 'Opengewerkte processor met zes genummerde onderdelen. De knoppen eronder geven bij elk onderdeel uitleg.', schuif: 'Til het deksel op', eerst: 'besturing',
    ruim: { veld: [340, 140], dicht: [114, 32], open: [[12, 40], [122, 34], [238, 26]] },
    smal: { veld: [204, 262], dicht: [60, 80], open: [[6, 30], [108, 28], [56, 154]] },
    delen: [
      { id: 'besturing', naam: 'Besturing', tekst: 'Leest de volgende opdracht en zet de juiste schakelaars om. De kok die het recept volgt.' },
      { id: 'reken', naam: 'Rekendeel', tekst: 'Hier zitten de optelpoorten uit het vorige hoofdstuk, met tientallen naast elkaar.', naar: 'poorten' },
      { id: 'hand', naam: 'Registers', tekst: 'Een paar piepkleine vakjes voor het getal waar het nu om gaat. In het proefje hieronder heet dit "de hand".' },
      { id: 'cache', naam: 'Cache', tekst: 'Klein, supersnel geheugen vlak naast het rekenwerk. Wat je vaak nodig hebt, ligt op het aanrecht en niet in de kelder.' },
      { id: 'deksel', naam: 'Deksel', tekst: 'Metaal dat de warmte afvoert. Miljarden schakelaars die steeds omgaan, worden samen flink heet.' },
      { id: 'voet', naam: 'Contactpunten', tekst: 'Honderden aansluitingen aan de onderkant. Hier komen stroom en getallen binnen.' }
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
      { id: 'inhoud', naam: 'Inhoud', tekst: 'Een klein stukje van jouw bericht, hooguit zo’n 1.500 tekens. Als je veilig verbonden bent, is dit versleuteld.' },
      { id: 'tcp', naam: 'Volgnummer', tekst: 'Hoort bij TCP. Het nummer zegt waar dit stukje in het geheel past. Er staat ook een controlegetal op, om schade te ontdekken.' },
      { id: 'ip', naam: 'Adressen', tekst: 'Hoort bij IP. Van welk apparaat komt dit, en waar moet het heen? Elke tussenstop leest alleen dit.' },
      { id: 'lokaal', naam: 'Eerstvolgende stop', tekst: 'De buitenste envelop geldt alleen voor het eerste stuk, zoals de wifi tot je router. Bij elke tussenstop komt er een nieuwe omheen.' }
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
  const TDEEL = [['Bron', 'Hier komt de stroom binnen. In dit stukje silicium zitten met opzet andere stofjes, zodat het wel geleidt.'], ['Afvoer', 'Hier gaat de stroom er weer uit, naar de volgende schakelaar.'], ['Stuurplaatje', 'De knop van de schakelaar. Hij wordt niet ingedrukt, er komt alleen spanning op.'], ['Isolatie', 'Een heel dun laagje dat geen stroom doorlaat. De spanning werkt er wel doorheen.'], ['Silicium', 'Gemaakt van zand. Uit zichzelf geleidt het nauwelijks. Met spanning erboven ontstaat er een bruggetje.']];
  // de weg van de stroom, in pixels: vanaf de bron door het kanaal en via de lamp terug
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
    const maat = Math.max(16, 14.5 / (t.clientWidth / 760)), smal = innerWidth <= 700;
    verf();
    t.querySelector('svg').innerHTML = [[76, 372, 100, 310], [660, 372, 640, 310], [470, 140, 440, 184, true], [226, 138, 214, 252], [380, 392]].map(([x, y, a, b], i) => bordje({ x, y, n: i + 1, naam: smal ? '' : TDEEL[i][0], naar: a && [a, b], maat, aan: deel === i, links: i === 1 })).join('');
    knop.setAttribute('aria-pressed', String(aan)); knop.textContent = aan ? 'Haal de spanning eraf' : 'Zet spanning op het stuurplaatje';
    tekst.textContent = aan ? 'Aan. De spanning trekt ladingen naar boven. Er ontstaat een bruggetje en de stroom loopt van bron naar afvoer. De lamp brandt.' : 'Uit. Tussen bron en afvoer zit silicium dat niet geleidt. Er loopt geen stroom.';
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
