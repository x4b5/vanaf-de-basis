/* Milgram: eerst gokken, dan de spanning opdraaien, dan de varianten. */
(function () {
  'use strict';
  const { $, nl, zet, tekst, lijn, vak, hoofd, schuif, reeks, JIJ, PAARS, ANDER, INKT, LIJN, WIT, BLEEK, noteer } = T;
  const gok = schuif('m-gok', v => v + ' van de 40', () => {});
  $('m-na').hidden = true;
  const open = v => { $('m-na').hidden = false; $('m-in').hidden = true; if (v !== null) { noteer('milgram', v); $('m-gokt').textContent = `Jij gokte ${v} van de 40. Psychologiestudenten van Yale dachten vooraf dat gemiddeld 1 op de 100 tot het eind zou gaan.`; } else $('m-gokt').textContent = 'Psychologiestudenten van Yale dachten vooraf dat gemiddeld 1 op de 100 tot het eind zou gaan.'; dispatchEvent(new Event('resize')); $('m-gokt').focus({ preventScroll: true }); };
  $('m-vast').addEventListener('click', () => open(gok.v)); $('m-zonder').addEventListener('click', () => open(null));
  const LABEL = [[15, 'lichte schok'], [75, 'matige schok'], [135, 'sterke schok'], [195, 'zeer sterke schok'], [255, 'intense schok'], [315, 'uiterst intense schok'], [375, 'gevaar: ernstige schok'], [435, 'alleen nog XXX']];
  const label = v => LABEL.filter(l => l[0] <= v).pop()[1];
  const sv = schuif('volt', v => nl(v) + ' volt', () => bij());
  const plaat = zet('veertig', b => {
    const n = M.over(sv.v), kol = b < 560 ? 8 : 20, w = (b - 24) / kol, hh = Math.min(w * 1.05, 62), rijen = 40 / kol;
    let s = tekst(16, 28, `Op het apparaat: ${label(sv.v)}`, { vet: true });
    s += reeks(40, i => hoofd(12 + (i % kol) * w + (w - hh * 0.84) / 2, 46 + Math.floor(i / kol) * (hh + 12), hh, i < n ? ANDER : WIT, i < n ? '' : `stroke="${LIJN}" stroke-width="4"`)).join('');
    return { h: 52 + rijen * (hh + 12), s };
  });
  function bij() {
    const v = sv.v, n = M.over(v); plaat();
    $('volt-tekst').textContent = `${n} van de 40 geven de schok van ${nl(v)} volt. ` + (v < 300 ? 'Niemand is gestopt.' : v < 315 ? 'De man in de andere kamer bonst nu op de muur en geeft geen antwoord meer.' : v < 330 ? 'Hij bonst nog één keer. Daarna blijft het stil. Vijf mensen zijn gestopt.' : v < 450 ? 'Uit de andere kamer komt niets meer.' : 'Dit is de laatste schakelaar.');
  } bij();
  const VAR = [['Een ander haalt de hendel over', 92.5], ['Man onzichtbaar in andere kamer', 65], ['Vervallen kantoor in plaats van Yale', 47.5], ['Zelf zijn hand op de schokplaat duwen', 30], ['Onderzoeker belt vanaf elders', 20.5], ['Gewone man geeft de opdracht', 20], ['Twee anderen weigeren eerst', 10]];
  zet('varplaat', b => {
    const smal = b < 640, x0 = smal ? 16 : 300, rij = smal ? 58 : 42, x = p => x0 + (b - x0 - 70) * p / 100;
    return { h: VAR.length * rij + 24, s: VAR.map(([n, p], i) => { const y = 18 + i * rij + (smal ? 18 : 0); return tekst(16, smal ? y - 5 : y + 18, n) + vak(x0, y, x(100) - x0, 24, WIT, 4) + vak(x0, y, x(p) - x0, 24, i === 1 ? ANDER : PAARS, 4) + tekst(x(p) + 8, y + 18, nl(p, p % 1 ? 1 : 0) + '%', { vet: true }); }).join('') };
  });
})();
