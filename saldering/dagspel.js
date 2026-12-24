/* Een zonnige dag van 24 uur. Je zet drie apparaten op een uur en ziet wat er het net op en af gaat.
   Per uur gerekend: wat je tegelijk opwekt en gebruikt telt als zelf gebruikt. */
(function () {
  'use strict';
  const KOOP = .3, VERKOOP = .03;
  const APPARATEN = [
    { id: 'was', naam: 'Wasmachine', kwh: 1, duur: 2 },
    { id: 'vaat', naam: 'Vaatwasser', kwh: 1, duur: 2 },
    { id: 'auto', naam: 'Auto laden', kwh: 8, duur: 4 },
  ];
  const ZON = Array.from({ length: 24 }, (_, u) => { const t = (u + .5 - 6) / 15; return t > 0 && t < 1 ? 2.6 * Math.sin(Math.PI * t) ** 1.6 : 0; });
  const BASIS = Array.from({ length: 24 }, (_, u) => u < 6 ? .15 : u < 9 ? .4 : u < 17 ? .25 : u < 19 ? 1 : u < 23 ? .5 : .2);
  const svg = document.getElementById('dagspel');
  const euro = n => (n < 0 ? '-' : '') + '€\u00a0' + Math.abs(n).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const kwh = n => n.toLocaleString('nl-NL', { maximumFractionDigits: 1 });

  function reken(starts) {
    const huis = BASIS.slice();
    const los = APPARATEN.map((a, i) => { const r = Array(24).fill(0); for (let k = 0; k < a.duur; k++) r[(starts[i] + k) % 24] = a.kwh / a.duur; return r; });
    los.forEach(r => r.forEach((v, u) => { huis[u] += v; }));
    let zelf = 0, van = 0, naar = 0;
    huis.forEach((v, u) => { const z = Math.min(v, ZON[u]); zelf += z; van += v - z; naar += ZON[u] - z; });
    return { los, huis, zelf, van, naar, zonder: van * KOOP - naar * VERKOOP, met: (van - naar) * KOOP };
  }
  /* de laagste rekening die met deze drie apparaten kan */
  let besten = Infinity;
  for (let a = 0; a < 24; a++) for (let b = 0; b < 24; b++) for (let c = 0; c < 24; c++) besten = Math.min(besten, reken([a, b, c]).zonder);

  const invoer = APPARATEN.map(a => document.getElementById('u-' + a.id));
  function toon() {
    if (!svg.clientWidth) return; // de regel op de rekening staat dicht
    const starts = invoer.map(i => Number(i.value)), r = reken(starts);
    APPARATEN.forEach((a, i) => { document.getElementById('o-' + a.id).textContent = `${starts[i]} tot ${(starts[i] + a.duur) % 24} uur`; });
    const B = svg.clientWidth, H = svg.clientHeight, x = u => 2 + u * (B - 4) / 24, stap = (B - 4) / 24, hoogte = (H - 40) / 4.6, y = v => H - 32 - v * hoogte;
    let s = [1, 2, 3, 4].map(v => `<path class="rooster" d="M0 ${y(v)}H${B}"/><text x="2" y="${y(v) - 5}">${v} kWh</text>`).join('');
    s += `<path class="d-zon" d="M${x(0)} ${y(0)}${ZON.map((v, u) => `L${x(u + .5)} ${y(v)}`).join('')}L${x(24)} ${y(0)}Z"/>`;
    for (let u = 0; u < 24; u++) {
      let v = 0;
      [['d-basis', BASIS[u]], ...APPARATEN.map((a, i) => ['d-' + a.id, r.los[i][u]])].forEach(([k, w]) => {
        if (w > 0) { s += `<rect class="${k}" x="${x(u) + stap * .1}" y="${y(v + w)}" width="${stap * .8}" height="${w * hoogte}"/>`; v += w; }
      });
    }
    s += `<path class="as" d="M0 ${y(0)}H${B}"/>`;
    [0, 6, 12, 18, 24].forEach(u => { s += `<text x="${x(u)}" y="${H - 8}" text-anchor="${u === 0 ? 'start' : u === 24 ? 'end' : 'middle'}">${u} uur</text>`; });
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`);
    svg.innerHTML = s;
    document.getElementById('d-zelf').textContent = kwh(r.zelf) + '\u00a0kWh';
    document.getElementById('d-naar').textContent = kwh(r.naar) + '\u00a0kWh';
    document.getElementById('d-van').textContent = kwh(r.van) + '\u00a0kWh';
    document.getElementById('d-met').textContent = euro(r.met);
    document.getElementById('d-zonder').textContent = euro(r.zonder);
    const over = r.zonder - besten;
    document.getElementById('d-oordeel').textContent = over < .005 ? 'Dit is het laagste bedrag dat met deze drie apparaten haalbaar is. Een deel van de opwek blijft over en wordt verkocht.'
      : `Het kan nog ${euro(over)} goedkoper. ${over > 1 ? 'De auto heeft het grootste effect, omdat die het meeste gebruikt.' : 'Het resterende verschil is klein.'}`;
  }
  invoer.forEach(i => i.addEventListener('input', toon));
  addEventListener('resize', toon);
  toon();
})();
