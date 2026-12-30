/* Eerst krijgt de lezer zelf een geloot getal (ankeren), daarna een nagebootste cursus: loten tegenover zelf kiezen. */
(function () {
  'use strict';
  const { $, nl, zet, tekst, lijn, vak, rond, schuif, JIJ, PAARS, ANDER, INKT, LIJN, WIT, noteer } = T;
  // het anker
  const ECHT = 456, laag = Math.random() < 0.5, anker = laag ? 100 : 2000;
  $('anker-getal').textContent = nl(anker); let meer = null;
  document.querySelectorAll('[data-anker]').forEach(k => k.addEventListener('click', () => { document.querySelectorAll('[data-anker]').forEach(q => q.setAttribute('aria-pressed', q === k)); meer = k.dataset.anker; $('anker-in').hidden = false; $('anker-schat').focus(); }));
  $('anker-form').addEventListener('submit', e => {
    e.preventDefault(); const g = parseInt($('anker-schat').value.replace(/[^\d]/g, ''), 10);
    if (!g) { $('anker-tekst').textContent = 'Vul een heel getal in.'; return; }
    $('anker-na').hidden = false; noteer('anker', { anker, g });
    $('anker-tekst').textContent = `Jij schatte ${nl(g)}. In 2025 waren het er gemiddeld ${nl(ECHT)} per dag. Het getal ${nl(anker)} in de vraag was geloot: de helft van de lezers krijgt ${nl(laag ? 2000 : 100)} te zien.`;
    dispatchEvent(new Event('resize'));
  });

  // de cursus
  let loten = false, zaad = 11, proef = null, eerder = [];
  const sn = schuif('c-n', n => nl(n) + ' mensen', () => { eerder = []; meet(); }), se = schuif('c-e', n => nl(n, 1) + (n === 1 ? ' punt' : ' punten'), () => { eerder = []; meet(); });
  const plaat = zet('cursusplaat', b => {
    if (!proef) return { h: 260, s: '' };
    const x = v => 16 + (b - 32) * v / 10, r = sn.v > 200 ? 3 : sn.v > 80 ? 4 : 6; let s = '';
    const rij = (y, wel, naam, kleur, m) => {
      const bakjes = {}; s += tekst(16, y - 74, naam, { vet: true });
      proef.mensen.filter(p => p.wel === wel).forEach(p => { const k = Math.round(x(p.y) / (2 * r + 1)); bakjes[k] = (bakjes[k] || 0) + 1; const op = Math.min(bakjes[k] - 1, Math.floor(60 / (2 * r + 1))); s += rond(k * (2 * r + 1), y - r - op * (2 * r + 1), r, kleur, 'opacity=".75"'); });
      s += lijn(x(0), y + 1, x(10), y + 1, LIJN, 2) + lijn(x(m), y - 66, x(m), y + 8, INKT, 3) + tekst(x(m) > b - 90 ? x(m) - 7 : x(m) + 7, y - 56, nl(m, 1), { vet: true, anker: x(m) > b - 90 ? 'end' : 'start' });
    };
    rij(110, true, 'Volgde de cursus', PAARS, proef.wel); rij(218, false, 'Volgde de cursus niet', ANDER, proef.niet);
    s += [0, 5, 10].map(v => tekst(x(v), 242, v, { maat: 14, anker: v === 0 ? 'start' : v === 10 ? 'end' : 'middle' })).join('') + tekst(b / 2, 262, 'Cijfer voor je leven, na afloop', { maat: 14, anker: 'middle' });
    return { h: 274, s };
  });
  const reeksPlaat = zet('eerderplaat', b => {
    const x = v => b / 2 + v / 4 * (b / 2 - 20), h = 96;
    let s = tekst(16, 24, `Gemeten verschil, ${eerder.length === 1 ? 'één keer gemeten' : eerder.length + ' keer gemeten'}`, { vet: true }) + lijn(x(-4), 60, x(4), 60, LIJN, 2);
    s += eerder.map(v => rond(x(Math.max(-4, Math.min(4, v))), 60, 7, loten ? '#23894f' : '#c9342b', 'opacity=".5"')).join('') + lijn(x(se.v), 40, x(se.v), 72, INKT, 3);
    return { h, s: s + tekst(x(se.v), 90, 'echt effect', { maat: 14, anker: 'middle', vet: true }) };
  });
  function meet(keer = 1) {
    for (let i = 0; i < keer; i++) { proef = M.cursus(sn.v, se.v, loten, M.loterij(zaad++)); eerder.push(proef.verschil); }
    eerder = eerder.slice(-60); plaat(); reeksPlaat();
    const g = M.gem(eerder), s = M.sd(eerder);
    $('cursus-tekst').textContent = eerder.length < 5 ? `Gemeten verschil: ${nl(proef.verschil, 1)}. Echt effect van de cursus: ${nl(se.v, 1)}.` + (loten ? ' De munt besliste wie meedeed.' : ' Wie zich al goed voelde, meldde zich vaker aan.')
      : loten ? `Gemiddeld over ${eerder.length} metingen: ${nl(g, 1)}, bij een echt effect van ${nl(se.v, 1)}. Eén meting zit er vaak ${nl(s, 1)} naast, maar de fout heeft geen vaste richting. Meer mensen maken haar kleiner.`
        : `Gemiddeld over ${eerder.length} metingen: ${nl(g, 1)}, bij een echt effect van ${nl(se.v, 1)}. Meer mensen helpt niet. De groepen waren al verschillend voordat de cursus begon.`;
  }
  T.keuze('loten', v => { loten = v === 'ja'; eerder = []; meet(); });
  $('c-weer').addEventListener('click', () => meet()); $('c-veel').addEventListener('click', () => meet(50)); meet();
})();
