/* Een werkdag van acht uur met onderbrekingen. */
(function () {
  'use strict';
  const { $, GROEN, ROZE, DONKER, INK, zeg, balk, lijn, svg, opnieuw, getal, keuze } = window.Teken, M = window.Model;
  let manier = 'meteen'; const S = ['meteen', 'uur', 'drie'];
  const tijd = m => { m = Math.round(m); return m >= 60 ? `${Math.floor(m / 60)} uur${m % 60 ? ` en ${m % 60} min` : ''}` : `${m} min`; };
  const teken = () => {
    const n = +$('dag-n').value, terug = +$('dag-t').value, d = M.dag({ aantal: n, terug, manier, zaad: 7 }), g = $('p-dag'), b = svg(g, 118), x = m => m / 480 * b;
    $('o-dag-n').textContent = n; $('o-dag-t').textContent = `${terug} min`;
    g.innerHTML = balk(0, 18, b, 60, ROZE) + d.stukken.map(([a, e]) => balk(x(a), 18, x(e) - x(a), 60, e - a >= 25 ? GROEN : '#dcd9e8')).join('') + Array.from({ length: 9 }, (_, i) => lijn(`M${Math.min(b - 1, Math.max(1, x(i * 60)))} 80V88`, INK, 2) + (b > 500 || i % 2 === 0 ? zeg(`${9 + i}u`, x(i * 60), 106, { maat: 14, anker: i === 0 ? 'start' : i === 8 ? 'end' : 'middle' }) : '')).join('');
    $('dag-tekst').textContent = n === 0 ? 'Een dag zonder meldingen. Bijna niemand heeft er zo een, ook doordat mensen zichzelf onderbreken.' : `Het langste ongestoorde stuk is ${tijd(d.langste)}. In stukken van minstens 25 minuten werk je samen ${tijd(d.inLang)}. Terugkomen kost ${tijd(480 - d.werk)}.`;
    const p = M.kansLang(n, 25); $('dag-kans').textContent = `Bij ${n} ${n === 1 ? 'melding op een willekeurig moment' : 'meldingen op willekeurige momenten'} is die kans ${getal(p * 100, p < .1 ? 1 : 0)} procent.`;
  };
  keuze($('dag-manier'), ['Meteen binnen', 'Elk uur een bundel', 'Drie keer per dag'], i => { manier = S[i]; teken(); }, 0);
  ['dag-n', 'dag-t'].forEach(k => $(k).addEventListener('input', teken)); opnieuw(teken);
})();
