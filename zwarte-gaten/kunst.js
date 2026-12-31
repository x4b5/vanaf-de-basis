/* De tekeningen als zeefdruk: een paar vaste inkten op roomwit papier, met stippen waar een kleur uitloopt en inkt die net naast de lijn ligt.
   De stippen betekenen iets: blauw om het gat is kromme ruimte, dichter op elkaar is krommer. Oranje om het gat is licht. */
(function () {
  'use strict';
  const G = window.Gat, { pad, RASTER, BLAUW, INKT } = G, PAPIER = '#fff3da', LIJN = '#c3cdf6';
  /* de stippen: een raster onder 45 graden, van r0 (dicht) naar r1 (niets); vorm(x, y) mag plekken overslaan */
  function rij(cx, cy, r0, r1, stap = 7, vol = 0.62, vorm) {
    const p = [], n = Math.ceil(r1 / stap * 1.5), q = stap * Math.SQRT1_2; if (!(r1 > r0)) return p;
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const x = (i - j) * q, y = (i + j) * q, r = Math.hypot(x, y); if (r > r1 || r < r0 - stap || (vorm && !vorm(cx + x, cy + y))) continue; const d = stap * vol * Math.min(1, Math.sqrt((r1 - r) / (r1 - r0))) * (r < r0 ? 1 : 1 - 0.35 * (r - r0) / (r1 - r0)); if (d > 0.45) p.push([cx + x, cy + y, d]); }
    return p;
  }
  const alsPad = p => p.map(([x, y, d]) => `M${(x - d).toFixed(1)} ${y.toFixed(1)}a${d.toFixed(1)} ${d.toFixed(1)} 0 1 1 ${(2 * d).toFixed(1)} 0a${d.toFixed(1)} ${d.toFixed(1)} 0 1 1 ${(-2 * d).toFixed(1)} 0`).join('');
  const stippen = (cx, cy, r0, r1, kleur = BLAUW, stap, vol, vorm) => `<path d="${alsPad(rij(cx, cy, r0, r1, stap, vol, vorm))}" fill="${kleur}" pointer-events="none"/>`;
  /* hetzelfde op een canvas; het pad blijft bewaard zolang de maten gelijk blijven */
  const kast = new Map();
  const stipDoek = (c, cx, cy, r0, r1, kleur = BLAUW, stap) => { const k = [cx, cy, r0, r1, stap].map(v => v === undefined ? '' : Math.round(v)).join(); if (!kast.has(k)) { if (kast.size > 60) kast.clear(); kast.set(k, new Path2D(alsPad(rij(cx, cy, r0, r1, stap)))); } c.fillStyle = kleur; c.fill(kast.get(k)); };
  /* spikkels waar de inkt het papier niet raakte; een keer gemaakt, daarna als patroon over elke druk */
  const d = document.createElement('canvas'); d.width = d.height = 180; const x = d.getContext('2d'); let z = 11; const kans = () => (z = z * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 620; i++) { x.fillStyle = `rgb(255 243 218 / ${(0.25 + kans() * 0.6).toFixed(2)})`; const m = 0.5 + kans() ** 4 * 1.9; x.beginPath(); x.ellipse(kans() * 180, kans() * 180, m, m * (0.5 + kans() * 0.5), kans() * 3, 0, 7); x.fill(); }
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="inkt" width="180" height="180" patternUnits="userSpaceOnUse"><image href="${d.toDataURL()}" width="180" height="180"/></pattern></defs></svg>`);
  const korrel = (b, h) => `<rect width="${b}" height="${h}" fill="url(#inkt)" pointer-events="none"/>`;
  /* een hele druk: spikkels over de vormen, maar nooit over de letters */
  const druk = (s, b, h) => { const t = []; const beeld = s.replace(/<text[\s\S]*?<\/text>/g, m => { t.push(m); return ''; }); return beeld + korrel(b, h) + t.join(''); };
  const korrelDoek = (c, b, h) => { c.save(); c.fillStyle = c.createPattern(d, 'repeat'); c.fillRect(0, 0, b, h); c.restore(); };
  /* het gat zelf: bijna zwart, met een oranje rand die net naast de vorm is gedrukt */
  const gat = (cx, cy, r, rand = Math.max(3, Math.min(6, r * 0.12))) => G.rond(cx - rand * 0.5, cy - rand * 0.35, r + rand, G.LICHT) + G.rond(cx, cy, r, INKT);
  Object.assign(G, { PAPIER, LIJN, stippen, stipDoek, korrel, druk, korrelDoek, gat });
})();
