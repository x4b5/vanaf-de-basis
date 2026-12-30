/* De kubus van Necker: één tekening, twee kubussen. */
(function () {
  'use strict';
  const { $, INK, VOL, GEEL, GRIJS, svg, zeg, lijn, vlak, balk, opnieuw, getal, keuze } = window.Teken;
  let tijden = [], vorig = 0, begin = 0, klok = 0, hulp = 0;
  opnieuw(() => {
    const el = $('p-kubus'), B = svg(el, 300), z = 150, d = 62, x = B / 2 - (z + d) / 2, y = 34, a = [[x, y + d], [x + z, y + d], [x + z, y + d + z], [x, y + d + z]], b = a.map(p => [p[0] + d, p[1] - d]), v = q => 'M' + q.map(p => p.join(' ')).join('L') + 'Z';
    el.innerHTML = (hulp ? vlak(v(hulp === 1 ? a : b), VOL, 'none', 0, 'opacity=".55"') : '') + lijn(v(a), INK, 4) + lijn(v(b), INK, 4) + a.map((p, i) => lijn(`M${p.join(' ')}L${b[i].join(' ')}`, INK, 4)).join('');
  });
  keuze($('kubus-hulp'), ['Geen hulp', 'Kleur het vlak linksonder', 'Kleur het vlak rechtsboven'], i => { hulp = i; dispatchEvent(new Event('resize')); }, 0);
  function balken() {
    const el = $('p-tijden'), h = 96, B = svg(el, h); let t = 0;
    el.innerHTML = zeg('Jouw minuut: elke kleur is een van de twee kubussen', 0, 16) + balk(1, 30, B - 2, 40, '#fff', 0, `stroke="${INK}" stroke-width="2" stroke-dasharray="5 5"`) + tijden.map((d, i) => { const s = balk(t / 60 * B, 30, d / 60 * B, 40, i % 2 ? GEEL : VOL, 0, `stroke="${INK}" stroke-width="2"`); t += d; return s; }).join('') + zeg('0', 0, 90) + zeg('60 seconden', B, 90, { anker: 'end' });
  }
  opnieuw(balken);
  const knop = $('kubus-om'), tekst = $('kubus-tekst');
  function klaar() {
    clearInterval(klok); const nu = performance.now(); tijden.push(Math.max(0, 60 - (vorig - begin) / 1000)); begin = 0; balken(); knop.disabled = true; $('kubus-start').disabled = false; $('kubus-start').textContent = 'Nog een minuut';
    const n = tijden.length - 1; window.Bewaar.zet('kubus', n); const mid = tijden.slice(0, -1).sort((a, b) => a - b);
    tekst.textContent = n < 1 ? 'Bij jou sprong hij niet om. Gebruik de hulpkleur om beide kubussen een keer te zien, en probeer het dan opnieuw.' : `Hij sprong bij jou ${n} keer om in een minuut. ${n > 2 ? `De kortste periode duurde ${getal(mid[0], 1)} seconden, de langste ${getal(mid[mid.length - 1], 1)}.` : ''} De tekening is al die tijd dezelfde gebleven.`;
  }
  $('kubus-start').addEventListener('click', e => { e.currentTarget.disabled = true; tijden = []; begin = vorig = performance.now(); knop.disabled = false; knop.focus({ preventScroll: true }); tekst.textContent = 'Kijk naar het midden. Druk elke keer dat de kubus omspringt.'; balken(); klok = setInterval(() => { if (performance.now() - begin >= 60000) klaar(); }, 100); });
  knop.addEventListener('click', () => { if (!begin) return; const nu = performance.now(); tijden.push((nu - vorig) / 1000); vorig = nu; balken(); });
  opnieuw(() => {
    const el = $('p-cellen'), rijen = [['V1, eerste halte van het beeld', 18], ['MT, beweging', 20], ['V4, vorm en kleur', 25], ['IT en STS, gezichten en dingen', 90]], h = rijen.length * 58 + 6, B = svg(el, h);
    el.innerHTML = rijen.map(([n, p], i) => { const y = i * 58; return zeg(n, 0, y + 16) + balk(1, y + 24, B - 62, 20, '#fff', 0, `stroke="${INK}" stroke-width="2" stroke-dasharray="4 4"`) + balk(1, y + 24, (B - 62) * p / 100, 20, VOL) + zeg(p + '%', B, y + 40, { anker: 'end', vet: 1 }); }).join('');
  });
})();
