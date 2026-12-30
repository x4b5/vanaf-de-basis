/* Twee taken na elkaar of om en om. Wat kost het omschakelen? In de lijn van Jersild (1927) en Rogers en Monsell (1995). */
(function () {
  'use strict';
  const { $, GROEN, zeg, balk, stift, svg, opnieuw, getal, pauze } = window.Teken, M = window.Model;
  const kaart = $('wissel-kaart'), tekst = $('wissel-tekst'), start = $('wissel-start'), L = $('wissel-l'), R = $('wissel-r'); let open = null, bezig = false;
  const druk = k => { if (open) { const o = open; open = null; o(k); } };
  L.addEventListener('click', () => druk(0)); R.addEventListener('click', () => druk(1));
  addEventListener('keydown', e => { if (bezig && open && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); druk(e.key === 'ArrowLeft' ? 0 : 1); } });
  const CIJFERS = [1, 2, 3, 4, 6, 7, 8, 9];
  async function reeks(taken) {
    const t = []; let fout = 0, vorig = 0;
    for (const s of taken) { let c; do c = CIJFERS[Math.floor(Math.random() * 8)]; while (c === vorig); vorig = c; kaart.className = s ? 'maat' : 'even'; kaart.innerHTML = `<small>${s ? 'kleiner of groter dan 5?' : 'even of oneven?'}</small>${c}`; const t0 = performance.now(), k = await new Promise(r => { open = r; }), goed = s ? (c > 5 ? 1 : 0) : c % 2; if (k === goed) t.push(performance.now() - t0); else { fout++; kaart.classList.add('mis'); await pauze(350); } kaart.innerHTML = ''; await pauze(180); }
    return { t: t.slice(1), fout };
  }
  start.addEventListener('click', async () => {
    bezig = true; start.disabled = true; L.disabled = R.disabled = false;
    tekst.textContent = 'Eerst alleen even of oneven, twaalf keer.'; const a = await reeks(Array(12).fill(0));
    tekst.textContent = 'Nu alleen kleiner of groter dan 5, twaalf keer.'; const b = await reeks(Array(12).fill(1));
    tekst.textContent = 'En nu om en om, vierentwintig keer.'; const c = await reeks(Array.from({ length: 24 }, (_, i) => i % 2));
    bezig = false; start.disabled = false; L.disabled = R.disabled = true; start.textContent = 'Nog een keer'; kaart.className = '';
    if (a.t.length + b.t.length < 8 || c.t.length < 8) { tekst.textContent = 'Er gingen te veel antwoorden mis om iets te meten. Doe het rustiger aan en probeer het nog eens.'; return; }
    window.Bewaar.zet('wissel', [Math.round(M.mediaan([...a.t, ...b.t])), Math.round(M.mediaan(c.t)), a.fout + b.fout, c.fout]); uit();
  });
  const uit = () => { const v = window.Bewaar.get('wissel'), g = $('p-wissel'), b = svg(g, 140), w = b - 84, max = v ? Math.max(1200, v[0], v[1]) : 1200; g.innerHTML = [['na elkaar', 0], ['om en om', 1]].map(([n, i]) => { const y = 26 + i * 66; return zeg(n + (v ? `, ${v[2 + i]} fout` : ''), 0, y - 7) + balk(0, y, w, 28, '#e9e7f1') + (v ? stift(0, y, w * v[i] / max, 28, i ? '#ff8fcf' : GROEN) + zeg(`${getal(v[i])} ms`, w + 8, y + 20, { vet: 1 }) : ''); }).join(''); if (v && !bezig) { const d = v[1] - v[0]; tekst.textContent = d > 20 ? `Om en om kostte je per cijfer ${getal(d)} milliseconden extra. De sommen waren precies even moeilijk, alleen de afwisseling kwam erbij.` : 'Bij jou kostte het wisselen deze keer bijna niets. Je was aan het eind ook geoefender dan aan het begin, en dat werkt het verschil tegen.'; } };
  opnieuw(uit);
})();
