/* De opengewerkte koelkast van een quantumcomputer: vijf platen, van kamertemperatuur tot vlak boven het absolute nulpunt. */
(function () {
  'use strict';
  const { pad, vak, rond, blok, licht, diep, INKT } = window.Teken, { bordje } = window.Helder;
  // y: hoogte in de tekening, b: halve breedte van de plaat
  const PLATEN = [
    { naam: 'Kamer', kleur: '#ff6b45', c: '20 °C', y: 40, b: 0, tekst: 'Hier staan gewone computers. Die sturen signalen naar beneden en lezen het antwoord uit.' },
    { naam: 'Eerste plaat', kleur: '#ff9a3c', c: '−223 °C', y: 150, b: 186, tekst: 'Een koelmachine haalt de meeste warmte weg. Het is hier al kouder dan waar ook in de natuur op aarde.' },
    { naam: 'Tweede plaat', kleur: '#ffc933', c: '−269 °C', y: 246, b: 162, tekst: 'Bij deze temperatuur wordt helium vloeibaar, het gas dat je kent van ballonnen. Hier worden de zwakke signalen van de chip versterkt.' },
    { naam: 'Derde plaat', kleur: '#5cc9a0', c: '−272,4 °C', y: 338, b: 138, tekst: 'Kouder dan de lege ruimte tussen de sterren: daar is het ongeveer −270 °C.' },
    { naam: 'Vierde plaat', kleur: '#3fa7ea', c: '−273,05 °C', y: 422, b: 114, tekst: 'Een mengsel van twee soorten helium haalt de laatste restjes warmte weg.' },
    { naam: 'De chip', kleur: '#3f62e0', c: '−273,13 °C', y: 500, b: 90, tekst: 'Onderin zitten de qubits. Nog twee honderdste graad kouder en je bent bij het absolute nulpunt, de laagst mogelijke temperatuur.' }
  ];
  const $ = id => document.getElementById(id), svg = $('koelkast'), schuif = $('diepte');
  const M = 270, DIK = 13;

  /* een ronde plaat: bovenkant licht, rand donker; hoe kouder, hoe blauwer */
  function plaat({ y, b, kleur }, aan) {
    const h = b * .17, rand = `M${M - b} ${y}v${DIK}a${b} ${h} 0 0 0 ${2 * b} 0v${-DIK}Z`;
    return (aan ? pad(rand + `M${M - b} ${y}a${b} ${h} 0 0 1 ${2 * b} 0`, INKT, 9, INKT) : '') + pad(rand, kleur) + pad(`M${M + b * .3} ${y}v${h * .954 + DIK}A${b} ${h} 0 0 0 ${M + b} ${y + DIK}v${-DIK}Z`, diep(kleur)) +
      `<ellipse cx="${M}" cy="${y}" rx="${b}" ry="${h}" fill="${licht(kleur)}"/><ellipse cx="${M}" cy="${y}" rx="${b * .86}" ry="${h * .8}" fill="${licht(kleur, .58)}"/>`;
  }
  const stang = (x, y1, y2, b = 9) => vak(x - b / 2, y1, b, y2 - y1, '#c4cfdb') + vak(x + b * .05, y1, b * .45, y2 - y1, '#93a5b8');
  /* een draad met een lus erin, zodat hij kan krimpen in de kou */
  const draad = (x, y1, y2, k) => {
    const m = (y1 + y2) / 2, r = 8 * k;
    return pad(`M${x} ${y1}V${m - 10}C${x} ${m - 2} ${x + r * 2.2} ${m - 6} ${x + r * 2.2} ${m + 3}S${x - r} ${m + 11} ${x} ${m + 1}V${y2}`, 'none', 4, '#e09a1a');
  };

  function teken() {
    const n = Number(schuif.value), smal = svg.clientWidth < 560, B = smal ? 610 : 830, H = 690, maat = Math.max(16, 14.5 / ((svg.clientWidth || B) / B));
    // het vat: buitenwand, luchtledige ruimte, en een tweede wand die straling tegenhoudt. De voorkant is weggesneden.
    let s = pad(`M${M - 234} 84V560Q${M - 234} 668 ${M} 668T${M + 234} 560V84Z`, '#9fb2c6') + pad(`M${M} 668T${M + 234} 560V84H${M + 220}V556Q${M + 220} 654 ${M} 654Z`, '#7d93aa') + pad(`M${M - 220} 84V556Q${M - 220} 654 ${M} 654T${M + 220} 556V84Z`, '#e3ebf3') +
      pad(`M${M - 204} 92V548Q${M - 204} 636 ${M} 636T${M + 204} 548V92Z`, '#ffffff', 5, '#c4cfdb');
    // van onder naar boven, zodat elke plaat over de draden eronder valt
    for (let i = 5; i >= 1; i--) {
      const p = PLATEN[i], q = PLATEN[i + 1];
      s += `<g data-i="${i}">`;
      if (i === 5) {
        // de chip in zijn houder
        s += stang(M - 26, 512, 548, 8) + stang(M + 26, 512, 548, 8) + (n === 5 ? vak(M - 51, 541, 102, 77, INKT, 8) : '') + blok(M - 46, 546, 92, 66, 12, '#e09a1a') + vak(M - 35, 554, 70, 50, '#1d2f7a', 4);
        for (let a = 0; a < 5; a++) for (let c = 0; c < 3; c++) s += (a < 4 ? pad(`M${M - 20 + a * 12} ${563.5 + c * 15}h4`, 'none', 2, '#9fc4ff') : '') + (c < 2 ? pad(`M${M - 24 + a * 12} ${568 + c * 15}v6`, 'none', 2, '#9fc4ff') : '') + vak(M - 28.5 + a * 12, 559 + c * 15, 9, 9, '#ffe27a', 2);
      } else {
        const onder = p.y + DIK + p.b * .1;
        s += [-1, 1].map(k => stang(M + k * q.b * .88, onder - 4, q.y, 11)).join('');
        for (let k = -3; k <= 3; k++) s += draad(M + k * q.b * .23, onder + 4, q.y, k % 2 ? 1 : -1);
        // versterkers onder de tweede plaat, mengvat onder de vierde
        if (i === 2) s += [-2, 0, 2].map(k => vak(M + k * q.b * .23 - 11, onder + 6, 22, 14, '#8a5cf0', 3)).join('');
        if (i === 4) s += vak(M - 19, onder + 5, 38, 30, '#8a5cf0', 7);
      }
      s += plaat(p, i === n) + '</g>';
    }
    // deksel, koelmachine en de kabels naar de kamer
    s += `<g data-i="0">` + [-1, 1].map(k => stang(M + k * 160, 98, 146, 11)).join('') + stang(M - 92, 98, 143, 30);
    for (let k = -3; k <= 3; k++) s += draad(M + 40 + k * 14, 98, 150, k % 2 ? .5 : -.5);
    s += (n === 0 ? vak(M - 255, 67, 510, 36, INKT, 7) : '') + blok(M - 250, 72, 500, 26, 14, '#ff6b45') + blok(M - 120, 24, 48, 44, 16, '#ffab1a') + pad(`M${M - 114} 38h36M${M - 114} 48h36M${M - 114} 58h36`, 'none', 3, '#ffffff');
    for (let k = -3; k <= 3; k++) { const x = M + 40 + k * 14; s += pad(`M${x} 70V${46 - k * 5}Q${x} ${30 - k * 5} ${x + 18} ${30 - k * 5}H${B}`, 'none', 4, '#e09a1a'); }
    s += '</g>';
    // de thermometer zakt mee en krijgt de kleur van de verdieping
    const t = n === 0 ? 52 : n === 5 ? 580 : PLATEN[n].y + 6, tx = M - 212;
    s += pad(`M${tx} 10V${t}`, 'none', 15, INKT) + pad(`M${tx} 10V${t}`, 'none', 10, '#ffffff') + pad(`M${tx} 18V${t}`, 'none', 5, PLATEN[n].kleur) + rond(tx, t, 13, PLATEN[n].kleur, 3, INKT);
    // de temperaturen naast de platen
    const lx = smal ? 412 : 552;
    s += PLATEN.map((p, i) => bordje({ x: lx, y: i === 0 ? 86 : i === 5 ? 540 : p.y + 6, n: i + 1, naam: smal ? '' : p.naam, tekst: p.c, naar: i === 0 ? null : i === 5 ? [M + 34, 580] : [M + p.b * .94, p.y + 6], maat, aan: i === n })).join('');
    svg.setAttribute('viewBox', `${smal ? 12 : 0} 4 ${B} ${H - 14}`);
    svg.innerHTML = s;
    $('o-diepte').textContent = PLATEN[n].naam.toLowerCase();
    $('graden').textContent = PLATEN[n].c.replace('−', '-'); // het minteken van de titelletter is te lang
    $('koel-tekst').textContent = PLATEN[n].tekst;
    $('koel-lijst').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === n));
  }
  PLATEN.forEach((p, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.innerHTML = `<b>${i + 1}</b>${p.naam}`;
    b.addEventListener('click', () => { schuif.value = i; teken(); });
    $('koel-lijst').append(b);
  });
  schuif.addEventListener('input', teken);
  svg.addEventListener('click', e => {
    const c = e.target.closest('[data-cijfer]'), g = e.target.closest('[data-i]');
    if (!c && !g) return;
    schuif.value = c ? c.dataset.cijfer - 1 : g.dataset.i;
    teken();
  });
  window.Koelkast = { teken };
})();
