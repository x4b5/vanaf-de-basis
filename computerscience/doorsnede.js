/* Opengewerkte tekeningen: een laptop, een processor en een pakketje die je met een schuif uit elkaar trekt,
   en een transistor in doorsnede. Elk ding bestaat uit platte lagen die schuin naar rechts weglopen. */
(function () {
  'use strict';
  const { pad, vak, rond, label } = window.Plaat;
  const $ = id => document.getElementById(id);
  const PAPIER = 'var(--papier)', VOOR = 'var(--vlak)', LICHT = 'url(#ets-licht)', HALF = 'url(#ets-half)', DIEP = 'url(#ets-diep)', LIGGEND = 'url(#ets-vlak)', ACC = 'url(#ets-accent)', ACCD = 'url(#ets-accent-diep)';
  const reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

  // (u, v) ligt op een laag, d is de diepte. Een negatieve d steekt naar voren uit.
  const P = (u, v, d = 0) => [u * 0.86 + d, v + u * 0.26 - d * 0.2];
  const weg = pts => 'M' + pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L');
  const veel = (pts, vul, dik = 1) => pad(weg(pts.map(([u, v, d]) => P(u, v, d))) + 'Z', vul, dik);
  const lijn = (pts, dik = 1, extra = '') => pad(weg(pts.map(([u, v, d]) => P(u, v, d))), 'none', dik, extra);
  const vlak = (u, v, b, h, vul, dik = 1, d = 0) => veel([[u, v, d], [u + b, v, d], [u + b, v + h, d], [u, v + h, d]], vul, dik);
  const schijf = (u, v, r, vul = PAPIER, dik = 1.2, d = 0) => veel(Array.from({ length: 24 }, (_, i) => [u + Math.cos(i / 24 * 6.283) * r, v + Math.sin(i / 24 * 6.283) * r, d]), vul, dik);
  function blok(u, v, b, h, dik, d, voor = VOOR, zij = HALF, rand = 1.4) {
    return veel([[u + b, v, d], [u + b, v, d + dik], [u + b, v + h, d + dik], [u + b, v + h, d]], zij, rand) +
      veel([[u, v, d], [u, v, d + dik], [u + b, v, d + dik], [u + b, v, d]], PAPIER, rand) + vlak(u, v, b, h, voor, rand, d);
  }
  const op = (u, v, s, maat, d = 0, extra = '') => { const [x, y] = P(u, v, d); return `<text transform="matrix(.86 .26 0 1 ${x.toFixed(1)} ${y.toFixed(1)})" style="font:700 ${maat}px var(--titel)" ${extra}>${s}</text>`; };

  /* o.lagen loopt van voor naar achter. teken(aan) geeft een lijst van [id, tekening, anker (u, v), waar het cijfer hangt (dx, dy)].
     o.ruim en o.smal zeggen waar elke laag ligt als alles open is, op een breed scherm en op een telefoon. */
  function opengewerkt(doel, o) {
    const vakje = $(doel); let gekozen = o.eerst;
    vakje.innerHTML = `<svg role="img" aria-label="${o.label}"></svg><label for="${doel}-open">${o.schuif} <output for="${doel}-open"></output></label><input type="range" id="${doel}-open" min="0" max="100" value="100">` +
      `<div class="cijferlijst" role="group" aria-label="Kies een onderdeel">${o.delen.map((d, i) => `<button type="button" data-id="${d.id}"><b>${i + 1}</b>${d.naam}</button>`).join('')}</div><div class="uitleg" aria-live="polite"></div>`;
    const svg = vakje.querySelector('svg'), schuif = vakje.querySelector('input'), uitleg = vakje.querySelector('.uitleg');
    const nr = id => o.delen.findIndex(d => d.id === id) + 1;
    function teken() {
      if (!svg.clientWidth) return;
      const t = schuif.value / 100, plek = innerWidth <= 700 ? o.smal : o.ruim, schaal = svg.clientWidth / plek.vb[2], maat = Math.max(16, 15 / schaal);
      svg.setAttribute('viewBox', plek.vb.join(' '));
      let lagen = '', cijfers = '';
      for (let i = o.lagen.length - 1; i >= 0; i--) {
        const [ox, oy] = plek.open[i], d = o.lagen[i].dicht, x = plek.dicht[0] + d + (ox - plek.dicht[0] - d) * t, y = plek.dicht[1] - d * 0.2 + (oy - plek.dicht[1] + d * 0.2) * t;
        lagen += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">`;
        o.lagen[i].teken(id => id === gekozen).forEach(([id, s, [u, v, diep], [dx, dy]]) => {
          lagen += `<g class="onderdeel${id === gekozen ? ' aan' : ''}" data-id="${id}">${s}</g>`;
          const [ax, ay] = P(u, v, diep);
          if (t > 0.7) cijfers += `<g data-id="${id}">${label({ x: x + ax + dx, y: y + ay + dy, n: nr(id), naar: [x + ax, y + ay], maat, aan: id === gekozen })}</g>`;
        });
        lagen += '</g>';
      }
      svg.innerHTML = lagen + cijfers;
      vakje.querySelector('output').textContent = t < 0.05 ? 'dicht' : t > 0.95 ? 'helemaal open' : Math.round(t * 100) + '% open';
    }
    function kies(id) {
      gekozen = id; if (schuif.value < 70) schuif.value = 100;
      const d = o.delen.find(q => q.id === id), naar = d.naar ? `<p><a href="#${d.naar}">Lees verder: ${$(d.naar).dataset.naam}</a></p>` : '';
      vakje.querySelectorAll('.cijferlijst button').forEach(k => k.setAttribute('aria-pressed', String(k.dataset.id === id)));
      uitleg.innerHTML = `<h3>${nr(id)}. ${d.naam}</h3><p>${d.tekst}</p>${naar}`; teken();
    }
    vakje.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) kies(g.dataset.id); });
    schuif.addEventListener('input', teken); window.addEventListener('resize', teken); window.addEventListener('blad', teken);
    kies(gekozen);
  }

  const schroef = (u, v) => schijf(u, v, 4, PAPIER, 1.1) + lijn([[u - 2.6, v - 2.6], [u + 2.6, v + 2.6]], 1);

  /* ---------- een laptop, laag voor laag ---------- */
  opengewerkt('d-laptop', {
    label: 'Opengewerkte laptop met acht genummerde onderdelen. De knoppen eronder geven bij elk onderdeel uitleg.', schuif: 'Trek de laptop uit elkaar', eerst: 'processor',
    ruim: { vb: [0, -44, 1064, 400], dicht: [370, 30], open: [[4, 38], [264, 30], [524, 20], [790, 14]] },
    smal: { vb: [0, 0, 620, 790], dicht: [150, 220], open: [[16, 62], [330, 24], [16, 452], [330, 424]] },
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
      { dicht: 0, teken: aan => [['scherm',
        blok(0, 0, 300, 200, 7, 0, VOOR, aan('scherm') ? ACCD : HALF, 1.8) + vlak(5, 5, 290, 190, 'none', 0.7) + schijf(150, 7.5, 1.8, DIEP, 0.8) +
        vlak(12, 14, 276, 168, LIGGEND, 1.6) + schijf(216, 56, 21, aan('scherm') ? ACC : PAPIER, 1.4) + reeks(12, i => { const h = i / 12 * 6.283; return lijn([[216 + Math.cos(h) * 26, 56 + Math.sin(h) * 26], [216 + Math.cos(h) * 34, 56 + Math.sin(h) * 34]], 1.2); }) +
        veel([[12, 140], [58, 74], [84, 104], [118, 52], [164, 112], [186, 92], [232, 146], [232, 182], [12, 182]], PAPIER, 1.4) + veel([[118, 52], [164, 112], [186, 92], [232, 146], [160, 150], [128, 108]], HALF, 0.8) + veel([[58, 74], [84, 104], [104, 146], [70, 118]], HALF, 0.8) +
        veel([[12, 152], [70, 138], [150, 158], [220, 140], [288, 156], [288, 182], [12, 182]], LICHT, 1.2) + reeks(5, i => { const u = 214 + i * 15, v = 150 - (i % 2) * 5; return veel([[u, v - 22], [u + 7, v + 4], [u - 7, v + 4]], DIEP, 1); }) +
        vlak(12, 182, 276, 9, PAPIER, 1) + reeks(6, i => vlak(112 + i * 13, 184, 7, 5, i === 2 ? DIEP : LICHT, 0.7)), [150, 0], [14, -26]]] },
      { dicht: 12, teken: aan => [['toetsen',
        blok(0, 0, 300, 200, 9, 0, VOOR, aan('toetsen') ? ACCD : HALF, 1.8) + vlak(24, 12, 252, 104, DIEP, 1.2) +
        reeks(5, r => reeks(14, k => r === 4 && k > 3 && k < 9 ? (k === 4 ? blok(27 + 4 * 17.7, 14.5 + r * 20, 85, 16, 3, -3, PAPIER, HALF, 0.9) : '') : blok(27 + k * 17.7, 14.5 + r * 20, 14.5, 16, 3, -3, aan('toetsen') && (r + k * 3) % 11 === 5 ? ACC : PAPIER, HALF, 0.9))) +
        vlak(98, 128, 104, 60, PAPIER, 1.4) + vlak(101, 131, 98, 54, 'none', 0.6) + [6, 282].map(u => reeks(16, r => reeks(3, k => schijf(u + 1 + k * 5, 18 + r * 6, 1, DIEP, 0.6)))).join(''), [150, 0], [14, -26]]] },
      { dicht: 26, teken: aan => [
        ['bord', veel([[6, 10, 5], [294, 10, 5], [294, 10], [6, 10]], PAPIER, 1.2) + veel([[294, 10], [294, 10, 5], [294, 126, 5], [294, 126]], aan('bord') ? ACCD : HALF, 1.4) +
          veel([[6, 10], [294, 10], [294, 126], [196, 126], [184, 142], [110, 142], [98, 126], [6, 126]], VOOR, 1.8) +
          reeks(7, i => lijn([[96, 62 + i * 5], [108 - i, 62 + i * 5], [118, 62 + i * 4]], aan('bord') ? 1.6 : 0.9) + lijn([[172, 40 + i * 6], [184 + i, 40 + i * 6], [198, 34 + i * 10]], aan('bord') ? 1.6 : 0.9) + lijn([[126 + i * 6, 88], [126 + i * 6, 104 + i * 3], [116 + i * 9, 132]], aan('bord') ? 1.6 : 0.9)) +
          reeks(5, i => lijn([[62, 26 + i * 4], [84 + i * 3, 26 + i * 4], [104, 38 + i * 4], [118, 38 + i * 4]], 0.9)) +
          reeks(6, i => blok(18 + i * 13, 108, 8, 10, 6, -6, LICHT, DIEP, 1)) + reeks(5, i => blok(206 + i * 15, 106, 10, 12, 8, -8, PAPIER, HALF, 1)) + [[14, 17], [286, 17], [14, 100], [286, 92]].map(([u, v]) => schroef(u, v)).join('') +
          blok(120, 122, 54, 12, 7, -7, HALF, DIEP, 1.1), [147, 141], [10, 40]],
        ['opslag', blok(16, 60, 80, 30, 6, -6, aan('opslag') ? ACC : VOOR, aan('opslag') ? ACCD : HALF) + reeks(3, i => vlak(22 + i * 22, 65, 18, 20, i === 2 ? PAPIER : DIEP, 1, -6)) + lijn([[88, 64, -6], [88, 87, -6]], 3), [34, 90, -6], [-6, 74]],
        ['wifi', blok(22, 22, 40, 26, 6, -6, aan('wifi') ? ACC : VOOR, aan('wifi') ? ACCD : HALF) + vlak(27, 26, 20, 17, LICHT, 0.9, -6) + schijf(54, 29, 2.4, DIEP, 0.9, -6) + schijf(54, 40, 2.4, DIEP, 0.9, -6) + lijn([[54, 29, -6], [70, 8, -10], [58, -6, 0], [20, -4, 0]], 1.6) + lijn([[54, 40, -6], [78, 14, -10], [66, -10, 0], [20, -9, 0]], 1.6), [32, 22, -6], [-14, -52]],
        ['processor', blok(114, 28, 62, 62, 5, -5, PAPIER, HALF) + reeks(8, i => vlak(118 + i * 7, 30.5, 4, 3, DIEP, 0.5, -5) + vlak(118 + i * 7, 84.5, 4, 3, DIEP, 0.5, -5)) + blok(125, 39, 40, 40, 9, -14, aan('processor') ? ACC : LICHT, aan('processor') ? ACCD : DIEP, 1.6) + vlak(132, 46, 26, 26, 'none', 1, -14), [145, 39, -14], [12, -76]],
        ['geheugen', [30, 64].map(v => blok(200, v, 84, 24, 6, -6, aan('geheugen') ? ACC : VOOR, aan('geheugen') ? ACCD : HALF) + reeks(4, i => vlak(205 + i * 19, v + 4, 14, 12, DIEP, 0.9, -6)) + reeks(16, i => lijn([[203 + i * 5, v + 19, -6], [203 + i * 5, v + 23, -6]], 1.2))).join(''), [246, 30, -6], [12, -88]]] },
      { dicht: 44, teken: aan => [['accu',
        blok(0, 0, 300, 200, 9, 0, VOOR, HALF, 1.8) + vlak(7, 7, 286, 186, 'none', 0.8) + reeks(9, i => vlak(74 + i * 17, 16, 11, 5, DIEP, 0.8) + vlak(74 + i * 17, 26, 11, 5, DIEP, 0.8)) + lijn([[14, 118], [286, 118]], 2.4) + lijn([[60, 44], [60, 112]], 0.9) + lijn([[240, 44], [240, 112]], 0.9) + lijn([[60, 78], [240, 78]], 0.9) +
        [[14, 14], [286, 14], [14, 186], [286, 186], [150, 110]].map(([u, v]) => schroef(u, v)).join('') +
        reeks(3, i => blok(24 + i * 86, 126, 80, 56, 12, -12, aan('accu') ? ACC : VOOR, aan('accu') ? ACCD : HALF, 1.6) + vlak(32 + i * 86, 138, 52, 26, PAPIER, 0.9, -12) + op(37 + i * 86, 156, i % 2 ? '+  −' : 'accu', 16, -12)) + lijn([[150, 126, -12], [150, 112, -6], [168, 96, 0], [168, 78, 0]], 2.4), [235, 182, -12], [10, 34]]] }
    ]
  });

  /* ---------- een processor met het deksel eraf ---------- */
  opengewerkt('d-chip', {
    label: 'Opengewerkte processor met zes genummerde onderdelen. De knoppen eronder geven bij elk onderdeel uitleg.', schuif: 'Til het deksel op', eerst: 'besturing',
    ruim: { vb: [0, -46, 940, 420], dicht: [330, 20], open: [[20, 26], [336, 22], [664, 14]] },
    smal: { vb: [0, 0, 566, 810], dicht: [150, 230], open: [[8, 76], [272, 66], [150, 470]] },
    delen: [
      { id: 'besturing', naam: 'Besturing', tekst: 'Leest de volgende opdracht en zet de juiste schakelaars om. De kok die het recept volgt.' },
      { id: 'reken', naam: 'Rekendeel', tekst: 'Hier zitten de optelpoorten uit het vorige hoofdstuk, met tientallen naast elkaar.', naar: 'poorten' },
      { id: 'hand', naam: 'Registers', tekst: 'Een paar piepkleine vakjes voor het getal waar het nu om gaat. In het proefje hieronder heet dit "de hand".' },
      { id: 'cache', naam: 'Cache', tekst: 'Klein, supersnel geheugen vlak naast het rekenwerk. Wat je vaak nodig hebt, ligt op het aanrecht en niet in de kelder.' },
      { id: 'deksel', naam: 'Deksel', tekst: 'Metaal dat de warmte afvoert. Miljarden schakelaars die steeds omgaan, worden samen flink heet.' },
      { id: 'voet', naam: 'Contactpunten', tekst: 'Honderden aansluitingen aan de onderkant. Hier komen stroom en getallen binnen.' }
    ],
    lagen: [
      { dicht: 0, teken: aan => [['deksel', blok(0, 0, 270, 230, 8, 0, VOOR, aan('deksel') ? ACCD : HALF, 1.8) + blok(18, 16, 234, 198, 12, -12, aan('deksel') ? ACC : LICHT, aan('deksel') ? ACCD : DIEP, 1.8) + vlak(62, 78, 146, 74, PAPIER, 1, -12) + op(74, 112, 'PROCESSOR', 21, -12) + lijn([[74, 124, -12], [196, 124, -12]], 1) + lijn([[74, 134, -12], [160, 134, -12]], 1) +
        veel([[26, 206, -12], [44, 206, -12], [26, 188, -12]], DIEP, 1) + [[8, 8], [262, 8], [8, 222], [262, 222]].map(([u, v]) => schijf(u, v, 3, DIEP, 1)).join(''), [135, 16, -12], [14, -44]]] },
      { dicht: 16, teken: aan => [
        ['cache', blok(0, 0, 270, 230, 7, 0, PAPIER, HALF, 1.8) + vlak(6, 6, 258, 218, 'none', 0.7) + reeks(4, r => reeks(9, k => blok(14 + k * 27.2, 132 + r * 22, 23, 17, 5, -5, aan('cache') ? ACC : LICHT, aan('cache') ? ACCD : HALF, 1) + lijn([[18 + k * 27.2, 140 + r * 22, -5], [33 + k * 27.2, 140 + r * 22, -5]], 0.8))) + reeks(6, i => lijn([[60 + i * 5, 104], [60 + i * 5, 132]], 0.9) + lijn([[180 + i * 5, 110], [180 + i * 5, 132]], 0.9)), [190, 215, -5], [12, 50]],
        ['besturing', blok(14, 14, 104, 92, 9, -9, aan('besturing') ? 'var(--vlak)' : PAPIER, aan('besturing') ? ACCD : HALF, 1.6) + reeks(6, i => vlak(22, 22 + i * 13, 88, 8, i === 1 ? (aan('besturing') ? ACC : DIEP) : LICHT, 0.9, -9)) + reeks(5, i => lijn([[30 + i * 18, 22, -9], [30 + i * 18, 95, -9]], 0.7)), [52, 14, -9], [6, -52]],
        ['reken', blok(134, 14, 122, 52, 14, -14, aan('reken') ? 'var(--vlak)' : PAPIER, aan('reken') ? ACCD : HALF, 1.6) + reeks(6, i => veel([[141 + i * 18.5, 20, -14], [155 + i * 18.5, 20, -14], [151 + i * 18.5, 56, -14], [145 + i * 18.5, 56, -14]], aan('reken') ? ACC : DIEP, 1)), [206, 14, -14], [16, -78]],
        ['hand', reeks(4, i => blok(134 + i * 32, 80, 26, 30, 9, -9, aan('hand') ? ACC : VOOR, aan('hand') ? ACCD : HALF, 1.3) + reeks(3, k => lijn([[139 + i * 32, 88 + k * 7, -9], [154 + i * 32, 88 + k * 7, -9]], 1.1))), [252, 95, -9], [44, 46]]] },
      { dicht: 28, teken: aan => [['voet', reeks(13, i => blok(8 + i * 20, 3, 6, 6, 14, 10, PAPIER, aan('voet') ? ACCD : DIEP, 1)) + reeks(11, i => blok(261, 6 + i * 20, 6, 6, 16, 9, PAPIER, aan('voet') ? ACCD : DIEP, 1)) + blok(0, 0, 270, 230, 9, 0, VOOR, HALF, 1.8) +
        reeks(16, i => vlak(10 + i * 16, 8, 9, 11, aan('voet') ? ACC : DIEP, 0.8) + vlak(10 + i * 16, 211, 9, 11, aan('voet') ? ACC : DIEP, 0.8)) + reeks(11, i => vlak(8, 28 + i * 16.5, 11, 9, aan('voet') ? ACC : DIEP, 0.8) + vlak(251, 28 + i * 16.5, 11, 9, aan('voet') ? ACC : DIEP, 0.8)) +
        vlak(62, 52, 146, 126, LICHT, 1.4) + vlak(68, 58, 134, 114, PAPIER, 1) + reeks(9, i => reeks(8, k => schijf(80 + i * 13.7, 69 + k * 13.2, 2.8, DIEP, 0.8))) +
        reeks(12, i => lijn([[14 + i * 21, 20], [70 + i * 12, 52]], 0.8) + lijn([[14 + i * 21, 210], [70 + i * 12, 178]], 0.8)) + reeks(8, i => lijn([[20, 34 + i * 23], [62, 60 + i * 15]], 0.8) + lijn([[250, 34 + i * 23], [208, 60 + i * 15]], 0.8)), [130, 0, 12], [10, -34]]] }
    ]
  });

  /* ---------- een pakketje: envelop in envelop in envelop ---------- */
  opengewerkt('d-pakket', {
    label: 'Opengewerkt pakketje met vier genummerde lagen. De knoppen eronder geven bij elke laag uitleg.', schuif: 'Pak het pakketje uit', eerst: 'tcp',
    ruim: { vb: [0, -46, 1060, 352], dicht: [390, 20], open: [[8, 26], [272, 22], [536, 18], [810, 20]] },
    smal: { vb: [0, 0, 550, 700], dicht: [140, 220], open: [[12, 60], [294, 30], [12, 412], [298, 396]] },
    delen: [
      { id: 'inhoud', naam: 'Inhoud', tekst: 'Een klein stukje van jouw bericht, hooguit zo’n 1.5 tekens. Als je veilig verbonden bent, is dit versleuteld.' },
      { id: 'tcp', naam: 'Volgnummer', tekst: 'Hoort bij TCP. Het nummer zegt waar dit stukje in het geheel past. Er staat ook een controlegetal op, om schade te ontdekken.' },
      { id: 'ip', naam: 'Adressen', tekst: 'Hoort bij IP. Van welk apparaat komt dit, en waar moet het heen? Elke tussenstop leest alleen dit.' },
      { id: 'lokaal', naam: 'Eerstvolgende stop', tekst: 'De buitenste envelop geldt alleen voor het eerste stuk, zoals de wifi tot je router. Bij elke tussenstop komt er een nieuwe omheen.' }
    ],
    lagen: [
      { dicht: 0, teken: aan => [['lokaal', blok(0, 0, 276, 180, 9, 0, VOOR, aan('lokaal') ? ACCD : HALF, 1.8) + lijn([[0, 180], [112, 92]], 1.2) + lijn([[276, 180], [164, 92]], 1.2) + veel([[0, 0], [276, 0], [150, 104], [138, 110], [126, 104]], VOOR, 1.8) + veel([[276, 0], [150, 104], [138, 110], [138, 98], [262, 0]], HALF, 0.8) +
        schijf(138, 98, 17, aan('lokaal') ? ACC : LICHT, 1.6) + schijf(138, 98, 11, PAPIER, 1) + op(80, 160, 'naar de router', 20), [138, 0], [12, -30]]] },
      { dicht: 14, teken: aan => [['ip', blok(0, 0, 276, 180, 9, 0, VOOR, aan('ip') ? ACCD : HALF, 1.8) + vlak(7, 7, 262, 166, 'none', 0.8) + op(18, 32, 'van', 16) + op(18, 54, '192.0.2.7', 22) + vlak(208, 16, 50, 58, aan('ip') ? ACC : LICHT, 1.6) + vlak(215, 23, 36, 44, PAPIER, 1) + op(222, 55, 'IP', 25) +
        reeks(3, i => lijn([[150, 30 + i * 9], [166, 26 + i * 9], [182, 33 + i * 9], [198, 27 + i * 9]], 1)) + op(70, 108, 'naar', 16) + op(70, 138, '198.51.100.4', 27) + lijn([[70, 148], [250, 148]], aan('ip') ? 4 : 1.6, aan('ip') ? 'style="stroke:var(--accent)"' : ''), [138, 0], [12, -30]]] },
      { dicht: 28, teken: aan => [['tcp', blok(0, 0, 276, 180, 9, 0, VOOR, aan('tcp') ? ACCD : HALF, 1.8) + vlak(7, 7, 262, 166, 'none', 0.8) + vlak(16, 18, 116, 92, aan('tcp') ? ACC : LICHT, 1.6) + vlak(24, 26, 100, 76, PAPIER, 1.1) + op(34, 46, 'nummer', 16) + op(58, 93, '3', 50) +
        op(146, 38, 'controlegetal', 16) + reeks(12, i => vlak(146 + i * 9, 48, i % 3 ? 3 : 6, 56, DIEP, 0.8)) + reeks(10, i => vlak(16 + i * 24.6, 128, 20, 32, i === 2 ? (aan('tcp') ? ACC : DIEP) : PAPIER, 1.1)), [138, 0], [12, -30]]] },
      { dicht: 42, teken: aan => [['inhoud', blok(0, 14, 250, 140, 34, 0, VOOR, aan('inhoud') ? ACCD : HALF, 1.8) + vlak(8, 22, 234, 124, aan('inhoud') ? ACC : LICHT, 1.1) + vlak(20, 46, 210, 74, PAPIER, 1.2) + op(66, 98, '␣mij', 46) + lijn([[0, 14, 17], [250, 14, 17], [250, 154, 17]], 2), [130, 14, 20], [12, -40]]] }
    ]
  });

  /* ---------- doorsnede van een transistor ---------- */
  const t = $('d-transistor'), knop = $('d-spanning'), tekst = $('d-ttekst');
  const TDEEL = [['Bron', 'Hier komt de stroom binnen. In dit stukje silicium zitten met opzet andere stofjes, zodat het wel geleidt.'], ['Afvoer', 'Hier gaat de stroom er weer uit, naar de volgende schakelaar.'], ['Stuurplaatje', 'De knop van de schakelaar. Hij wordt niet ingedrukt, er komt alleen spanning op.'], ['Isolatie', 'Een heel dun laagje dat geen stroom doorlaat. De spanning werkt er wel doorheen.'], ['Silicium', 'Gemaakt van zand. Uit zichzelf geleidt het nauwelijks. Met spanning erboven ontstaat er een bruggetje.']];
  let aan = false, deel = 2;
  function tekenT() {
    if (!t.clientWidth) return;
    const maat = Math.max(16, 15 / (t.clientWidth / 760)), W = n => deel === n;
    const put = x => `M${x} 236h190v44q0 34 -34 34h-122q-34 0 -34 -34Z`;
    t.classList.toggle('open', aan);
    t.innerHTML = vak(20, 236, 720, 150, W(4) ? 'var(--accent-licht)' : 'url(#ets-zand)', 2) + (W(4) ? vak(20, 236, 720, 150, 'none', 2) : '') + pad(`M20 236l22 -16H762`, 'none', 0) +
      pad(put(66), W(0) ? ACC : HALF, 1.8) + pad(put(504), W(1) ? ACC : HALF, 1.8) + (aan ? vak(254, 236, 252, 20, ACCD, 1.4) : '') +
      vak(20, 214, 92, 22, LIGGEND, 1.4) + vak(196, 214, 368, 22, W(3) ? ACC : LIGGEND, 1.6) + vak(648, 214, 92, 22, LIGGEND, 1.4) +
      vak(252, 148, 256, 66, aan || W(2) ? ACCD : DIEP, 1.8) + vak(266, 136, 228, 12, PAPIER, 1.4) +
      // metalen aansluitingen en de draad met batterij en lamp
      [[112, 0], [564, 1]].map(([x]) => pad(`M${x} 236V176h-16V152h116v24h-16v60Z`, LICHT, 1.8)).join('') +
      pad('M154 152V46H232M258 46H344M416 46H606V152', 'none', 3) + pad('M232 24v44M258 34v24', 'none', 4) + pad('M380 136V108', 'none', 3) + rond(380, 100, 9, aan ? 'var(--accent)' : PAPIER, 2) + pad('M375 100h10' + (aan ? 'M380 95v10' : ''), 'none', 1.6, aan ? 'style="stroke:var(--op-accent)"' : '') +
      `<path class="stroomlijn" d="M154 46V246H606V46H416M344 46H258M232 46H154"/>` +
      (aan ? `<path d="M380 -2v-10M346 16l-9 -8M414 16l9 -8M340 72l-8 6M420 72l8 6" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round"/>` : '') + rond(380, 40, 33, aan ? 'var(--accent-licht)' : PAPIER, 2) + pad('M352 56l16 -26l8 20l8 -20l8 20l16 -26', 'none', 1.8) +
      [[0, 60, 290, 112, 276], [1, 700, 290, 650, 276], [2, 566, 122, 490, 168], [3, 214, 178, 232, 224], [4, 380, 336, 380, 300]].map(([i, x, y, a, b]) => label({ x, y, n: i + 1, naar: i === 4 ? null : [a, b], maat, aan: W(i) })).join('');
    knop.setAttribute('aria-pressed', String(aan)); knop.textContent = aan ? 'Haal de spanning eraf' : 'Zet spanning op het stuurplaatje';
    tekst.textContent = aan ? 'Aan. De spanning trekt ladingen naar boven. Er ontstaat een bruggetje en de stroom loopt van bron naar afvoer. De lamp brandt.' : 'Uit. Tussen bron en afvoer zit silicium dat niet geleidt. Er loopt geen stroom.';
    $('d-tdeel').textContent = TDEEL[deel][1];
    [...$('d-tdelen').children].forEach((k, i) => k.setAttribute('aria-pressed', String(W(i))));
  }
  $('d-tdelen').innerHTML = TDEEL.map((d, i) => `<button type="button"><b>${i + 1}</b>${d[0]}</button>`).join('');
  [...$('d-tdelen').children].forEach((k, i) => k.addEventListener('click', () => { deel = i; tekenT(); }));
  t.addEventListener('click', e => { const g = e.target.closest('[data-cijfer]'); if (g) { deel = g.dataset.cijfer - 1; tekenT(); } });
  t.setAttribute('viewBox', '0 -18 760 412');
  knop.addEventListener('click', () => { aan = !aan; tekenT(); });
  window.addEventListener('blad', tekenT); window.addEventListener('resize', tekenT);
})();
