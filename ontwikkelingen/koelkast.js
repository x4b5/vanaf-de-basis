/* De opengewerkte koelkast van een quantumcomputer: vijf platen, van kamertemperatuur tot vlak boven het absolute nulpunt. */
(function () {
  'use strict';
  const { pad, vak, rond, label } = window.Plaat;
  const P = 'var(--papier)', LICHT = 'url(#ets-licht)', HALF = 'url(#ets-half)', DIEP = 'url(#ets-diep)';
  // y: hoogte in de tekening, b: halve breedte van de plaat
  const PLATEN = [
    { naam: 'Kamer', c: '20 °C', y: 40, b: 0, tekst: 'Hier staan gewone computers. Die sturen signalen naar beneden en lezen het antwoord uit.' },
    { naam: 'Eerste plaat', c: '−223 °C', y: 150, b: 186, tekst: 'Een koelmachine doet het grove werk. Kouder dan de koudste plek op aarde is het hier al.' },
    { naam: 'Tweede plaat', c: '−269 °C', y: 246, b: 162, tekst: 'Zo koud dat helium bijna vloeibaar is. Hier worden de zwakke signalen van de chip versterkt.' },
    { naam: 'Derde plaat', c: '−272,4 °C', y: 338, b: 138, tekst: 'Kouder dan de lege ruimte tussen de sterren: daar is het ongeveer −270 °C.' },
    { naam: 'Vierde plaat', c: '−273,05 °C', y: 422, b: 114, tekst: 'Een mengsel van twee soorten helium haalt de laatste restjes warmte weg.' },
    { naam: 'De chip', c: '−273,13 °C', y: 500, b: 90, tekst: 'Helemaal onderin zitten de rekendeeltjes. Nog twee honderdste graad kouder en je bent bij het absolute nulpunt: kouder bestaat niet.' }
  ];
  const $ = id => document.getElementById(id), svg = $('koelkast'), schuif = $('diepte');
  const M = 270, DIK = 13;

  /* een ronde koperen plaat: bovenkant licht, rand in de schaduw, met gaten waar de draden doorheen gaan */
  function plaat({ y, b }, aan) {
    const h = b * .17, rand = `M${M - b} ${y}v${DIK}a${b} ${h} 0 0 0 ${2 * b} 0v${-DIK}a${b} ${h} 0 0 1 ${-2 * b} 0Z`;
    return pad(rand, aan ? 'var(--accent)' : HALF, 1.4) + (aan ? '' : pad(`M${M + b * .3} ${y + h * .954}v${DIK}A${b} ${h} 0 0 0 ${M + b} ${y + DIK}v${-DIK}A${b} ${h} 0 0 1 ${M + b * .3} ${y + h * .954}Z`, DIEP, .8)) +
      `<ellipse cx="${M}" cy="${y}" rx="${b}" ry="${h}" fill="${aan ? 'url(#ets-accent)' : P}" stroke="var(--inkt)" stroke-width="1.6"/>` +
      `<ellipse cx="${M}" cy="${y}" rx="${b * .9}" ry="${h * .86}" fill="none" stroke="var(--inkt)" stroke-width=".7"/>` +
      Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.283 + .26; return `<ellipse cx="${M + Math.cos(a) * b * .95}" cy="${y + Math.sin(a) * h * .93}" rx="2" ry="1.2" fill="var(--inkt)"/>`; }).join('');
  }
  const stang = (x, y1, y2, b = 9) => vak(x - b / 2, y1, b, y2 - y1, P, 1.3) + vak(x + b * .05, y1, b * .45, y2 - y1, DIEP, .4);
  /* een draad met een lus erin, zodat hij kan krimpen in de kou */
  const draad = (x, y1, y2, k) => {
    const m = (y1 + y2) / 2, r = 8 * k, d = `M${x} ${y1}V${m - 10}C${x} ${m - 2} ${x + r * 2.2} ${m - 6} ${x + r * 2.2} ${m + 3}S${x - r} ${m + 11} ${x} ${m + 1}V${y2}`;
    return `<path d="${d}" fill="none" stroke="var(--inkt)" stroke-width="4.6"/><path d="${d}" fill="none" stroke="${P}" stroke-width="2.2"/>`;
  };

  function teken() {
    const n = Number(schuif.value), smal = svg.clientWidth < 560, B = smal ? 610 : 720, H = 690, maat = Math.max(16, 15 / ((svg.clientWidth || B) / B));
    // het vat: buitenwand, vacuüm, en een tweede wand die straling tegenhoudt. De voorkant is weggesneden.
    let s = pad(`M${M - 234} 84V560Q${M - 234} 668 ${M} 668T${M + 234} 560V84H${M + 220}V556Q${M + 220} 654 ${M} 654T${M - 220} 556V84Z`, DIEP, 1.6) +
      pad(`M${M - 220} 84V556Q${M - 220} 654 ${M} 654T${M + 220} 556V84Z`, LICHT, 1.2) +
      pad(`M${M - 204} 100V548Q${M - 204} 636 ${M} 636T${M + 204} 548V100Z`, P, 1.6) + pad(`M${M - 198} 106V546Q${M - 198} 630 ${M} 630T${M + 198} 546V106`, 'none', .7);
    // van onder naar boven, zodat elke plaat over de draden eronder valt
    for (let i = 5; i >= 1; i--) {
      const p = PLATEN[i], q = PLATEN[i + 1];
      s += `<g data-i="${i}">`;
      if (i === 5) {
        // de chip in zijn koperen houder
        s += stang(M - 26, 512, 548, 8) + stang(M + 26, 512, 548, 8) + vak(M - 46, 546, 92, 66, HALF, 1.6, 4) + vak(M - 34, 554, 68, 50, P, 1.4, 2);
        for (let a = 0; a < 5; a++) for (let c = 0; c < 3; c++) s += vak(M - 28 + a * 12, 559 + c * 15, 8, 9, n === 5 ? 'var(--accent)' : 'var(--inkt)', .6) + (a < 4 ? pad(`M${M - 20 + a * 12} ${563.5 + c * 15}h4`, 'none', 1) : '') + (c < 2 ? pad(`M${M - 24 + a * 12} ${568 + c * 15}v6`, 'none', 1) : '');
      } else {
        const onder = p.y + DIK + p.b * .1;
        s += [-1, 1].map(k => stang(M + k * q.b * .88, onder - 4, q.y, 11)).join('');
        for (let k = -3; k <= 3; k++) s += draad(M + k * q.b * .23, onder + 4, q.y, k % 2 ? 1 : -1);
        // versterkers onder de tweede plaat, mengvat onder de vierde
        if (i === 2) s += [-2, 0, 2].map(k => vak(M + k * q.b * .23 - 10, onder + 7, 20, 13, HALF, 1.3, 2)).join('');
        if (i === 4) s += vak(M - 18, onder + 6, 36, 28, HALF, 1.5, 5);
      }
      s += plaat(p, i === n) + '</g>';
    }
    // deksel, koelmachine en de kabels naar de kamer
    s += `<g data-i="0">` + [-1, 1].map(k => stang(M + k * 160, 98, 146, 11)).join('') + stang(M - 92, 98, 143, 30);
    for (let k = -3; k <= 3; k++) s += draad(M + 40 + k * 14, 98, 150, k % 2 ? .5 : -.5);
    s += vak(M - 250, 72, 500, 26, n === 0 ? 'url(#ets-accent)' : HALF, 1.7, 3) + [-220, -150, 150, 220].map(x => vak(M + x - 6, 66, 12, 6, P, 1.2)).join('');
    s += vak(M - 116, 26, 48, 46, P, 1.5, 4) + vak(M - 92, 26, 24, 46, HALF, .8, 4) + pad(`M${M - 116} 38h48M${M - 116} 50h48M${M - 116} 62h48`, 'none', .9);
    for (let k = -3; k <= 3; k++) { const x = M + 40 + k * 14, d = `M${x} 72V${46 - k * 5}Q${x} ${30 - k * 5} ${x + 18} ${30 - k * 5}H${B}`; s += `<path d="${d}" fill="none" stroke="var(--inkt)" stroke-width="4.6"/><path d="${d}" fill="none" stroke="${P}" stroke-width="2.2"/>`; }
    s += '</g>';
    // de thermometer zakt mee
    const t = n === 0 ? 52 : n === 5 ? 580 : PLATEN[n].y + 6, tx = M - 212;
    s += pad(`M${tx} 8V${t}`, 'none', 9) + `<path d="M${tx} 8V${t}" stroke="${P}" stroke-width="6" stroke-linecap="round"/><path d="M${tx} 14V${t}" stroke="var(--accent)" stroke-width="2.6"/>` + rond(tx, t, 10, 'var(--accent)', 1.6);
    // de temperaturen naast de platen
    const lx = smal ? 412 : 552;
    s += PLATEN.map((p, i) => label({ x: i ? lx : lx - (smal ? 0 : 0), y: i === 0 ? 84 : i === 5 ? 540 : p.y + 6, n: i + 1, tekst: p.c, naar: i === 0 ? null : i === 5 ? [M + 40, 580] : [M + p.b * .94, p.y + 6], maat, aan: i === n })).join('');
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
    const c = e.target.closest('.cijfer'), g = e.target.closest('[data-i]');
    if (!c && !g) return;
    schuif.value = c ? c.dataset.cijfer - 1 : g.dataset.i;
    teken();
  });
  addEventListener('resize', teken);
  teken();
})();
