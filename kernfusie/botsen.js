/* Halte 1: twee kernen op elkaar schieten. */
(function () {
  'use strict';
  const { kern, doek, pad, tekst, graden, rond, rustig, ORANJE, GEEL } = window.Neon, $ = id => document.getElementById(id);
  const svg = $('p-bots'), schuif = $('bots'), H = 270, temp = () => 20 * (400e6 / 20) ** (schuif.value / 1000);
  let bezig = 0;
  function beeld(afstand, na = 0) {
    const b = doek(svg, H), m = b / 2, y = 128; let s = '';
    if (na) {
      const v = Math.min(1, na * 1.2), r = 30 + na * 190;
      s += `<circle cx="${m}" cy="${y}" r="${r}" fill="${GEEL}" opacity="${Math.max(0, 0.9 - na * 0.8)}"/>` + pad(Array.from({ length: 12 }, (_, i) => { const h = i / 12 * 6.283; return `M${m + Math.cos(h) * r * 0.55} ${y + Math.sin(h) * r * 0.45}L${m + Math.cos(h) * r * 0.8} ${y + Math.sin(h) * r * 0.66}`; }).join(''), 'none', 5, ORANJE, `opacity="${Math.max(0.15, 1 - na)}"`);
      const hx = m - 26 - v * b * 0.13, nx = m + 26 + v * b * 0.3;
      s += kern('He', hx, y) + kern('n', nx, y) + tekst(hx, y + 56, 'helium', { vet: 600 }) + tekst(nx, y + 56, 'neutron', { vet: 600 });
    } else {
      const d = 34 + afstand * (b / 2 - 76), duw = 1 - afstand;
      s += [0, 1, 2].map(i => { const w = 14 + i * 12; return pad(`M${m - w} ${y - 42 + i * 6}q-10 ${42 - i * 6} 0 ${84 - i * 12}M${m + w} ${y - 42 + i * 6}q10 ${42 - i * 6} 0 ${84 - i * 12}`, 'none', 3.5, '#ff5a4f', `opacity="${Math.max(0, duw - 0.25 - i * 0.12)}"`); }).join('');
      s += kern('D', m - d, y) + kern('T', m + d, y) + tekst(m - d, y + 56, 'deuterium', { vet: 600 }) + tekst(m + d, y + 56, 'tritium', { vet: 600 });
    }
    s += rond(20, H - 22, 8, '#ff4fc8') + tekst(36, H - 17, 'geladen (proton)', { aan: 'start', maat: 15 }) + rond(b * 0.46 + 14, H - 22, 8, '#fff') + tekst(b * 0.46 + 30, H - 17, 'niet geladen (neutron)', { aan: 'start', maat: b < 420 ? 13 : 15 });
    svg.innerHTML = s;
  }
  function zeg(t) {
    if (t < 1000) return 'Bij kamertemperatuur keren ze al om voor ze bij elkaar in de buurt zijn.';
    if (t < 5e6) return 'De afstoting is nog veel te sterk. De kernen ketsen af.';
    if (t < 50e6) return 'Ze komen dichterbij, maar smelten meestal niet samen. In het hart van de zon, bij 15 miljoen graden, lukt dat maar heel af en toe. Voor een centrale is dat veel te weinig.';
    return 'De kernen smelten samen tot helium. Een neutron vliegt weg met de meeste energie. In werkelijkheid lukt dit ook bij deze temperatuur maar bij een klein deel van de botsingen.';
  }
  function schiet() {
    const t = temp(), raak = t >= 50e6, dicht = raak ? 0 : Math.max(0.06, 0.8 - 0.76 * Math.log(t / 20) / Math.log(50e6 / 20)), duur = 900 - 500 * schuif.value / 1000, beurt = ++bezig, start = performance.now();
    $('bots-tekst').textContent = '';
    const klaar = () => { $('bots-tekst').textContent = zeg(t); };
    if (rustig) { raak ? beeld(0, 1) : beeld(dicht); klaar(); return; }
    (function stap(nu) {
      if (beurt !== bezig) return; const p = (nu - start) / duur;
      if (p < 1) { const e = 1 - (1 - p) ** 2; beeld(1 - (1 - dicht) * (raak ? p : e)); }
      else if (raak && p < 3.2) beeld(0, Math.max(0.01, (p - 1) / 2.2)); else if (!raak && p < 2) beeld(dicht + (1 - dicht) * (p - 1) ** 2);
      else { raak ? beeld(0, 1) : beeld(1); klaar(); return; }
      requestAnimationFrame(stap);
    })(start);
  }
  const zet = () => { bezig++; $('o-bots').textContent = graden(temp()); beeld(1); };
  schuif.addEventListener('input', () => { zet(); $('bots-tekst').textContent = 'Druk op ‘Laat ze botsen’ en kijk hoe dichtbij ze nu komen.'; }); $('schiet').addEventListener('click', schiet); addEventListener('resize', zet); zet();
})();
