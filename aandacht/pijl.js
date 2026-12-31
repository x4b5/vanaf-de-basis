/* Aandacht verplaatsen zonder je ogen te bewegen. Naar Posner (1980): de pijl klopt in vier van de vijf rondes. */
(function () {
  'use strict';
  const { $, INK, GROEN, zeg, lijn, stip, balk, stift, svg, opnieuw, getal, schud, pauze } = window.Teken, M = window.Model;
  const el = $('p-pijl'), tekst = $('pijl-tekst'), start = $('pijl-start'), nu = $('pijl-nu'); let t0 = 0, open = null, bezig = false;
  const beeld = (pijl = 0, licht = 0) => { el.innerHTML = [-1, 1].map(z => balk(350 + z * 240 - 45, 65, 90, 90, '#fff', 4, 'stroke="#a9a5bb" stroke-width="3"') + (licht === z ? stip(350 + z * 240, 110, 24, INK) : '')).join('') + (pijl ? lijn(`M${350 - pijl * 22} 110H${350 + pijl * 22}M${350 + pijl * 8} 96L${350 + pijl * 22} 110L${350 + pijl * 8} 124`, INK, 6) : lijn('M340 110H360M350 100V120', INK, 4)); };
  function druk() { if (open) { const o = open; open = null; o(performance.now() - t0); } else if (bezig) tekst.textContent = 'Te vroeg. Wacht tot de zwarte stip er is.'; }
  nu.addEventListener('pointerdown', druk); nu.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); druk(); } });
  start.addEventListener('click', async () => {
    bezig = true; start.disabled = true; nu.disabled = false; nu.focus({ preventScroll: true }); const rondes = [true, true, true, ...schud([...Array(25).fill(true), ...Array(7).fill(false)])], goed = [], fout = [];
    for (let i = 0; i < rondes.length; i++) {
      tekst.textContent = `Ronde ${i + 1} van ${rondes.length}. Kijk naar het midden.`; const kant = Math.random() < .5 ? -1 : 1, klopt = rondes[i];
      beeld(); await pauze(500); beeld(kant); await pauze(350 + Math.random() * 450); beeld(kant, klopt ? kant : -kant); t0 = performance.now();
      const rt = await Promise.race([new Promise(r => { open = r; }), pauze(1500).then(() => null)]); open = null; beeld(); if (rt && rt > 130 && i > 2) (klopt ? goed : fout).push(rt); await pauze(250);
    }
    bezig = false; start.disabled = false; nu.disabled = true; start.textContent = 'Nog een keer';
    if (goed.length < 8 || fout.length < 3) { tekst.textContent = 'Er waren te weinig bruikbare metingen. Probeer het nog eens.'; return; }
    window.Bewaar.zet('pijl', [Math.round(M.mediaan(goed)), Math.round(M.mediaan(fout))]); uit();
  });
  const uit = () => { const v = window.Bewaar.get('pijl'), g = $('p-pijltijd'), b = svg(g, 130), max = v ? Math.max(500, ...v) : 500, w = b - 70; g.innerHTML = [['pijl klopte', 0], ['pijl klopte niet', 1]].map(([n, i]) => { const y = 24 + i * 62; return zeg(n, 0, y - 6) + balk(0, y, w, 26, '#e9e7f1') + (v ? stift(0, y, w * v[i] / max, 26, i ? '#ff8fcf' : GROEN) + zeg(`${v[i]} ms`, w + 8, y + 19, { vet: 1 }) : ''); }).join(''); if (v && !bezig) { const d = v[1] - v[0]; tekst.textContent = d > 5 ? `Met een verkeerde pijl was je ${getal(d)} milliseconden trager. Je aandacht was al naar de kant van de pijl gegaan en moest eerst terug.` : 'Bij jou maakte de pijl deze keer weinig uit. Een paar rondes meer, en het verschil komt meestal wel tevoorschijn.'; } };
  beeld(); opnieuw(uit);
})();
