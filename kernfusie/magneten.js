/* Halte 3: zestig geladen deeltjes in vier vormen. Het gaat om het gedrag (rechtuit, langs de lijn, wegdrijven, blijven), niet om echte snelheden. */
(function () {
  'use strict';
  const { canvas, loop, keuze, INKT, ROZE, BLAUW } = window.Neon, $ = id => document.getElementById(id), el = $('p-magneet'), TAU = 6.2832;
  const TEKST = {
    geen: ['De deeltjes vliegen rechtdoor, tot ze de wand raken. Daar koelen ze meteen af.', 'Alle deeltjes hebben de wand geraakt. Zonder magneten is er geen opsluiting.'],
    buis: ['Opzij kunnen ze niet meer weg. Langs de veldlijnen nog wel.', 'Ze zijn aan de uiteinden ontsnapt. Buig je de buis rond tot een ring, dan zijn er geen uiteinden meer. Probeer die vorm ook.'],
    ring: ['Een ring heeft geen uiteinden. Toch drijven de deeltjes langzaam naar buiten.', 'Aan de binnenkant van de bocht zitten de magneten dichter op elkaar en is het veld sterker. Door dat verschil drijft het plasma naar buiten.'],
    draai: ['De veldlijnen lopen nu als een wenteltrap rond. Een deeltje is afwisselend aan de buitenkant en de binnenkant, en het wegdrijven heft zichzelf op.', 'De deeltjes blijven binnen. Dit is het principe van alle grote fusiemachines met magneten.']
  };
  let vorm = 'geen', deel = [], tijd = 0;
  function begin(v) { vorm = v; tijd = 0; deel = Array.from({ length: 60 }, (_, i) => ({ s: ((i * 0.7549) % 1), r: Math.sqrt(((i * 0.5698) % 1)) * 0.62, a: i * 2.4, g: i * 1.7, k: i % 2 ? 1 : -1, x: (i * 0.7549) % 1 * 0.5 + 0.25, y: (i * 0.5698) % 1 * 0.5 + 0.25, v: 0.8 + (i * 0.27) % 0.5, uit: 0 })); $('magneet-tekst').textContent = TEKST[v][0]; }

  function teken(dt) {
    const { c, b, h } = canvas(el); tijd += dt; c.clearRect(0, 0, b, h); c.lineCap = 'round';
    const mx = b / 2, my = h / 2, R = Math.min(b * 0.31, h * 0.68), w = R * 0.38, plat = Math.min(1, (h * 0.5 - 6) / (R + w + 18)), bol = h * 0.3;
    const lijn = (pad, dik, kl) => { c.beginPath(); pad(); c.lineWidth = dik; c.strokeStyle = kl; c.stroke(); };
    // het vat
    if (vorm === 'geen' || vorm === 'buis') { c.fillStyle = '#ffe3f7'; c.strokeStyle = INKT; c.lineWidth = 4; c.beginPath(); vorm === 'geen' ? c.roundRect(18, 18, b - 36, h - 36, 24) : c.rect(-10, my - bol, b + 20, bol * 2); c.fill(); c.stroke(); }
    else { c.fillStyle = '#ffe3f7'; c.beginPath(); c.ellipse(mx, my, R + w, (R + w) * plat, 0, 0, TAU); c.closePath(); c.moveTo(mx + R - w, my); c.ellipse(mx, my, R - w, (R - w) * plat, 0, 0, TAU); c.fill('evenodd'); c.strokeStyle = INKT; c.lineWidth = 4; c.stroke(); }
    // de magneetspoelen en de lijnen
    if (vorm === 'buis') {
      for (let i = 0; i < 4; i++) lijn(() => { const y = my - bol * 0.66 + i * bol * 0.44; c.moveTo(0, y); c.lineTo(b, y); }, 2, 'rgb(61 139 255 / .45)');
      const n = Math.round(b / 90); for (let i = 0; i < n; i++) for (const [d, k] of [[15, INKT], [9, BLAUW], [2.4, '#fff']]) lijn(() => { const x = (i + 0.5) * b / n; c.moveTo(x, my - bol - 12); c.lineTo(x, my - bol + 5); c.moveTo(x, my + bol - 5); c.lineTo(x, my + bol + 12); }, d, k);
    }
    if (vorm === 'ring' || vorm === 'draai') {
      for (let j = 0; j < 4; j++) lijn(() => { for (let i = 0; i <= 120; i++) { const t = i / 120 * TAU, p = vorm === 'draai' ? Math.cos(t * 3 + j * TAU / 4) * w * 0.7 : -w * 0.66 + j * w * 0.44; c[i ? 'lineTo' : 'moveTo'](mx + Math.cos(t) * (R + p), my + Math.sin(t) * (R + p) * plat); } }, 2, 'rgb(61 139 255 / .5)');
      for (let i = 0; i < 12; i++) { const t = (i + 0.5) / 12 * TAU, q = f => [mx + Math.cos(t) * (R + f), my + Math.sin(t) * (R + f) * plat]; for (const [d, k] of [[14, INKT], [8, BLAUW], [2.2, '#fff']]) for (const [f, g] of [[w - 5, w + 9], [-w - 7, -w + 5]]) lijn(() => { c.moveTo(...q(f)); c.lineTo(...q(g)); }, d, k); }
    }
    let binnen = 0;
    for (const d of deel) {
      if (d.uit) { d.uit += dt; if (d.uit < 0.6) { c.fillStyle = `rgb(255 157 46 / ${1 - d.uit / 0.6})`; c.beginPath(); c.arc(d.px, d.py, 8 + d.uit * 26, 0, 7); c.fill(); } continue; }
      let x, y, weg; d.g += dt * 9 * d.k;
      if (vorm === 'geen') { d.x += Math.cos(d.a) * d.v * dt * 0.28; d.y += Math.sin(d.a) * d.v * dt * 0.28 * b / h; x = 18 + d.x * (b - 36); y = 18 + d.y * (h - 36); weg = d.x < 0.012 || d.x > 0.988 || d.y < 0.03 || d.y > 0.97; }
      else if (vorm === 'buis') { d.s += d.k * d.v * dt * 0.16; x = d.s * b; y = my + Math.sin(d.a) * d.r * bol + Math.sin(d.g) * 9; weg = x < 4 || x > b - 4; }
      else {
        d.s += d.v * dt * 0.11 * d.k; const t = d.s * TAU; let p;
        if (vorm === 'ring') { d.r2 = (d.r2 ?? Math.sin(d.a) * d.r * w) + dt * w * 0.13; p = d.r2; } else p = Math.cos(t * 3 + d.a) * d.r * w;
        x = mx + Math.cos(t) * (R + p) + Math.cos(d.g) * 7; y = my + Math.sin(t) * (R + p) * plat + Math.sin(d.g) * 7; weg = p > w - 9;
      }
      d.px = x; d.py = y; if (weg) { d.uit = 0.001; continue; } binnen++;
      (d.spoor ??= []).push([x, y]); if (d.spoor.length > 14) d.spoor.shift();
      lijn(() => d.spoor.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...q)), 3.5, 'rgb(255 79 200 / .45)');
      c.fillStyle = ROZE; c.strokeStyle = INKT; c.lineWidth = 2.2; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); c.stroke();
    }
    $('binnen').textContent = binnen;
    const slot = vorm === 'draai' ? tijd > 9 : binnen < 8; if (slot && $('magneet-tekst').textContent !== TEKST[vorm][1]) $('magneet-tekst').textContent = TEKST[vorm][1];
  }
  keuze($('vormen'), { geen: 'Geen magneten', buis: 'Rechte buis', ring: 'Ring', draai: 'Ring met gedraaide lijnen' }, begin, 'geen');
  loop(el, teken);
})();
