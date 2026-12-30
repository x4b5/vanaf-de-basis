/* Ben ik dit? Een stip volgt je hand, soms meteen en soms te laat. */
(function () {
  'use strict';
  const { $, INK, VOL, svg, zeg, lijn, stip, balk, opnieuw, getal, schud } = window.Teken;
  const V = [0, 80, 160, 240, 360, 500], vlakje = $('wie-vlak'), punt = $('wie-stip'), tekst = $('wie-tekst'), start = $('wie-start'), knop = [$('wie-ja'), $('wie-nee')]; $('wie-vlak').querySelector('p').textContent = 'Druk op Begin';
  let rij = [], nr = -1, spoor = [], aan = false, ant = [], uit = window.Bewaar.get('wie') || null, weg = 0;
  vlakje.addEventListener('pointermove', e => {
    if (!aan) return; const r = vlakje.getBoundingClientRect(), n = performance.now(), p = [n, e.clientX - r.left, e.clientY - r.top - (e.pointerType === 'touch' ? 70 : 0)], v = spoor[spoor.length - 1];
    if (v) weg += Math.hypot(p[1] - v[1], p[2] - v[2]); spoor.push(p); if (spoor.length > 400) spoor.shift(); if (weg > 500) knop.forEach(k => { k.disabled = false; });
  });
  vlakje.addEventListener('pointerdown', e => { try { vlakje.setPointerCapture(e.pointerId); } catch { /* mag mislukken */ } });
  function teken() { if (!aan) return; const t = performance.now() - rij[nr]; let p = null; for (let i = spoor.length - 1; i >= 0; i--) if (spoor[i][0] <= t) { p = spoor[i]; break; } if (p) { punt.hidden = false; punt.style.transform = `translate(${p[1]}px, ${p[2]}px)`; } requestAnimationFrame(teken); }
  function volgende() {
    nr++; spoor = []; weg = 0; punt.hidden = true; knop.forEach(k => { k.disabled = true; });
    if (nr >= rij.length) { aan = false; uit = V.map(v => ant.filter(a => a[0] === v && a[1]).length / 2); window.Bewaar.zet('wie', uit); start.disabled = false; start.textContent = 'Nog een keer'; vlakje.querySelector('p').textContent = 'Klaar'; slot(); graf(); return; }
    vlakje.querySelector('p').textContent = ''; tekst.textContent = `Ronde ${nr + 1} van ${rij.length}. Maak rondjes in het donkere vlak. Voelt de stip als jouw beweging?`; if (!aan) { aan = true; requestAnimationFrame(teken); }
  }
  knop.forEach((k, i) => k.addEventListener('click', () => { ant.push([rij[nr], i === 0]); volgende(); }));
  start.addEventListener('click', () => { rij = schud([...V, ...V]); nr = -1; ant = []; start.disabled = true; volgende(); });
  function slot() { if (!uit) return; const om = V.find((v, i) => uit[i] < .5); tekst.textContent = om === undefined ? 'De stip bleef voor jou bij elke vertraging van jou.' : om === 0 ? 'Zelfs zonder vertraging voelde de stip vaak niet als van jou.' : `Bij jou ging het gevoel verloren rond ${om} milliseconden. Je wist elke ronde dat alleen jouw hand de stip kon bewegen. Het gevoel trekt zich daar niets van aan.`; }
  function graf() { const el = $('p-wie'), h = 170, B = svg(el, h), bw = B / 6; el.innerHTML = V.map((v, i) => balk(i * bw + 6, 12, bw - 12, 110, '#fff', 0, `stroke="${INK}" stroke-width="2" stroke-dasharray="4 4"`) + (uit ? balk(i * bw + 6, 12 + 110 * (1 - uit[i]), bw - 12, 110 * uit[i], VOL) : '') + zeg(v, i * bw + bw / 2, 142, { anker: 'middle' })).join('') + zeg('vertraging in milliseconden, vol is “dit ben ik”', B / 2, 164, { anker: 'middle', maat: 14 }); }
  opnieuw(graf); slot();
})();
