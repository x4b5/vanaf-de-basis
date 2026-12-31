/* Het lampje. Twee taken tegelijk: het doffe lampje zoeken en de hoogte bewaken. De hoogte blijft eerst staan en zakt daarna langzaam.
   Bij 1.750 voet ging in het echte toestel een waarschuwing af; hier verschijnt dan kort een notenteken, zonder geluid. */
(function () {
  'use strict';
  const { $, INK, GROEN, ROZE, WIT, svg, zeg, lijn, balk, vlak, opnieuw, getal } = Teken, N = 24, VAL = 95;
  const bord = $('lamp-bord'), start = $('lamp-start'), op = $('lamp-op'), uit = $('lamp-tekst');
  bord.innerHTML = Array.from({ length: N }, (_, i) => `<button type="button" aria-label="Lampje ${i + 1}" disabled></button>`).join('');
  const lampen = [...bord.children]; let bezig = false, t0 = 0, wacht = 0, hoogte = 2000, dof = -1, goed = 0, loop = 0;
  function teken() {
    const el = $('p-lamp'), b = svg(el, 92), w = Math.min(b - 4, 560), x = 2 + w * hoogte / 2200, tik = v => lijn(`M${2 + w * v / 2200} 44V58`, INK, 2) + zeg(getal(v), 2 + w * v / 2200, 78, { anker: v ? 'middle' : 'start' });
    el.innerHTML = zeg('hoogte in voet', 0, 16) + balk(2, 28, w, 16, WIT, 3, `stroke="${INK}" stroke-width="2"`) + balk(2, 28, w * hoogte / 2200, 16, hoogte < 1000 ? ROZE : GROEN, 3) + vlak(`M${x} 46l7 -22h-14Z`, INK) + [0, 1000, 2000].map(tik).join('') + (bezig && hoogte < 1750 && hoogte > 1640 ? zeg('♪', Math.min(w - 10, x + 20), 20, { maat: 20, vet: true }) : '');
  }
  function kies() { lampen.forEach(l => l.classList.remove('dof')); let n; do n = Math.floor(Math.random() * N); while (n === dof); dof = n; lampen[n].classList.add('dof'); }
  function stop(reden) {
    bezig = false; cancelAnimationFrame(loop); lampen.forEach(l => { l.disabled = true; l.classList.remove('dof'); }); op.disabled = true; start.disabled = false; start.textContent = 'Nog een keer'; teken();
    const h = getal(Math.round(hoogte / 10) * 10), l = `${goed} ${goed === 1 ? 'lampje' : 'lampjes'}`;
    uit.textContent = reden === 'grond' ? `Je vond ${l}, en intussen zakte de meter naar nul. Dat duurde ruim twintig seconden.`
      : hoogte > 1900 ? `Je greep in op ${h} voet, met ${l} gevonden. Jij wist vooraf dat de hoogte kon zakken. De bemanning wist dat niet en dacht dat de automatische piloot de hoogte vasthield.`
      : `Je merkte het op ${h} voet, met ${l} gevonden. ${hoogte < 1750 ? 'Op 1.750 stond er kort een muzieknootje bij de meter. Zag je dat? In het echt was het een toon.' : 'Net op tijd: op 1.750 klonk in het echt een waarschuwing.'}`;
  }
  function stap(nu) {
    const s = (nu - t0) / 1000; hoogte = Math.max(0, 2000 - Math.max(0, s - wacht) * VAL); teken();
    if (hoogte <= 0) return stop('grond'); loop = requestAnimationFrame(stap);
  }
  start.addEventListener('click', () => { bezig = true; goed = 0; hoogte = 2000; wacht = 3 + Math.random() * 5; t0 = performance.now(); start.disabled = true; op.disabled = false; lampen.forEach(l => { l.disabled = false; }); uit.textContent = 'Zoek het donkere lampje.'; kies(); loop = requestAnimationFrame(stap); });
  lampen.forEach((l, i) => l.addEventListener('click', () => { if (!bezig) return; if (i === dof) { goed++; uit.textContent = 'Goed. Zoek het volgende.'; kies(); } else uit.textContent = 'Dat is hem niet.'; }));
  op.addEventListener('click', () => { if (!bezig) return; if (hoogte >= 2000) { uit.textContent = 'De hoogte is nog goed. Zoek verder.'; return; } stop('op'); });
  opnieuw(teken);
})();
