/* Twee dalen met een berg ertussen: hoeveel dieren steken er over? */
(function () {
  'use strict';
  const { $, nl, mix, pad, vak, woord, maat, bij, keuzes, beest, grafiek, omrand } = window.Teken, M = window.Model, EIND = 4000;
  let d, lijn, over = 0, loop = 0;
  const begin = () => { d = M.dalen(); lijn = [[0, 1]]; };
  function teken() {
    const svg = $('dal-svg'), smal = svg.clientWidth < 700, h = smal ? 250 : 300, b = maat(svg, h); if (!b) return; const [l, r] = d.kleur(), m = b / 2, k = b * .17, n = smal ? 3 : 6;
    let s = vak(0, 0, b, h, '#d9ecf4') + pad(`M0 ${h * .45}Q${m * .5} ${h * .36} ${m} ${h * .5}V${h}H0Z`, '#f3dfab') + pad(`M${b} ${h * .45}Q${m * 1.5} ${h * .36} ${m} ${h * .5}V${h}H${b}Z`, '#6d4a39') + pad(`M${m - k} ${h}L${m - k * .35} ${h * .3}L${m} ${h * .1}L${m + k * .4} ${h * .34}L${m + k} ${h}Z`, '#9aa6a5') + pad(`M${m - k * .24} ${h * .24}L${m} ${h * .1}L${m + k * .24} ${h * .23}L${m + k * .08} ${h * .3}L${m - k * .06} ${h * .24}Z`, '#fff');
    if (over) { const dik = over >= 10 ? 9 : over >= 1 ? 5 : 2.5; s += pad(`M${m - k * 1.05} ${h * .8}Q${m} ${h * .42} ${m + k * 1.05} ${h * .8}`, 'none', dik, '#ffcf4a', dik < 3 ? 'stroke-dasharray="4 9"' : ''); }
    const z = p => ({ kleur: p, oren: .4, vacht: .35, poten: .5 }), breed = m - k; for (let i = 0; i < n; i++) { const x = breed * ((i % 3 + .5) / 3) * .98, y = h * (n > 3 ? (i < 3 ? .66 : .94) : .9), t = (i * .37 % 1 - .5) * .1, sc = smal ? .5 : .72; s += beest(x, y, sc, z(Math.max(0, l + t))) + beest(b - x - 8, y, sc, z(Math.min(1, r + t))); }
    svg.innerHTML = s;
    grafiek($('dal-lijn'), { h: 240, x: [0, EIND], y: [0, 1], links: 48, rechts: 20, tx: [0, 1000, 2000, 3000, 4000].filter(v => !smal || v % 2000 === 0).map(v => [v, nl(v)]), ty: [[0, '0%'], [.5, '50%'], [1, '100%']], onder: 'generatie', boven: 'Kans dat een jong van beide dalen gezond is', reeksen: [{ punten: lijn, kleur: '#a33c0c', dik: 4 }] });
    const p = lijn[lijn.length - 1][1], ver = r - l; $('dal-tekst').innerHTML = !d.gen ? 'Links ligt lichte grond, rechts donkere. De dieren zijn nu nog gelijk. Kies hoeveel er oversteken en laat de tijd lopen.' :
      `<b>Generatie ${nl(d.gen)}.</b> ` + (p < .1 ? 'Een kruising levert vrijwel nooit meer een gezond jong op. Dit zijn twee soorten geworden.' : p < .9 ? 'Kruisingen mislukken vaker. De groepen zijn onderweg naar twee soorten, maar samensmelten kan ook nog.' : 'Kruisen gaat nog prima. Het is één soort.') + (ver > .4 ? ' De kleur verschilt wel duidelijk.' : d.gen > 300 ? ' Door al dat verkeer blijft het verschil in kleur klein.' : '');
  }
  const stop = () => { clearInterval(loop); loop = 0; $('dal-loop').textContent = d.gen >= EIND ? 'Opnieuw' : 'Laat lopen'; };
  $('dal-loop').addEventListener('click', () => { if (loop) { stop(); return; } if (d.gen >= EIND) begin(); $('dal-loop').textContent = 'Stop'; loop = setInterval(() => { for (let i = 0; i < 40; i++) d.stap(over); lijn.push([d.gen, d.kruising()]); if (d.gen >= EIND) stop(); teken(); }, 60); });
  $('dal-weer').addEventListener('click', () => { begin(); stop(); teken(); });
  keuzes($('dal-over'), [{ id: '0', naam: 'Geen' }, { id: '0.1', naam: 'Eén per 10 generaties' }, { id: '1', naam: 'Eén per generatie' }, { id: '10', naam: 'Tien per generatie' }], '0', id => { over = Number(id); teken(); });
  begin(); bij(teken);
})();
