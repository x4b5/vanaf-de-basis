/* Waterstof: energie van trede n is −13,6057/n² eV. Het licht van een val van n naar m heeft golflengte 1/λ = R (1/m² − 1/n²), R = 1,0967758 · 10⁷ per meter. */
(function () {
  'use strict';
  const { $, K, vak, tekst, streep, pad, golfje, rond, doek, getal, cijfers, kleur, bijMaat, rustig, f1 } = window.Kw, R = 1.0967758e-2;
  let n = 3, vond = new Set(), sprong = null; const golf = (a, b) => 1 / (R * (1 / b ** 2 - 1 / a ** 2));
  const naam = l => l < 380 ? 'ultraviolet, onzichtbaar' : l > 750 ? 'infrarood, onzichtbaar' : l < 420 ? 'violet' : l < 450 ? 'blauwviolet' : l < 500 ? 'blauwgroen' : 'rood';
  function teken(bezig = 1) {
    const svg = $('p-lijnen'), [B, H] = doek(svg, 470), y = k => ({ 1: 306, 2: 202, 3: 144, 4: 104, 5: 74, 6: 46 })[k], l = B * .12, r = B * .7;
    let t = [1, 2, 3, 4, 5, 6].map(k => streep(l, y(k), r, y(k), k === n ? 6 : 4, k === n ? K.inkt : K.lijn) + tekst(l - 12, y(k) + 5, k, 15, 'text-anchor="end" font-weight="600"') + `<rect data-trede="${k}" x="0" y="${f1(y(k) - 13)}" width="${f1(r)}" height="26" fill="transparent" style="cursor:pointer"/>`).join('');
    const x = (l + r) / 2;
    if (sprong) { const g = golf(sprong[0], sprong[1]), kl = g < 380 ? '#7a5cff' : kleur(g), ya = y(sprong[0]), yb = y(sprong[1]), yn = ya + (yb - ya) * bezig; t += streep(x, ya, x, yn, 3, K.stipBleek) + rond(x, yn, 11, K.stip) + (bezig > .6 ? golfje(x + 20, (ya + yb) / 2, B - 14, (ya + yb) / 2, 13 + Math.min(30, g / 40), 8, kl, 4) : ''); } else t += rond(x, y(n), 11, K.stip);
    // het spectrum onderaan
    const s0 = 380, s1 = 700, sx = m => 10 + (m - s0) / (s1 - s0) * (B - 20); t += vak(10, 356, B - 20, 64, '#2a2250', 5) + [...vond].filter(m => m > s0 && m < s1).map(m => vak(sx(m) - 2.5, 356, 5, 64, kleur(m)) + tekst(sx(m), 439, Math.round(m), 14, 'font-weight="600"' + (B < 480 && m < 420 ? ' text-anchor="end" dx="10"' : ''))).join('') + tekst(10, 460, 'gevonden lijnen, in nanometer', 14, 'text-anchor="start"');
    svg.innerHTML = t;
  }
  function val(m) {
    if (m === n) return; if (m > n) { n = m; sprong = null; $('lijnen-tekst').textContent = `Je hebt het elektron opgetild naar trede ${n}. Dat kost energie. Laat het nu vallen.`; return teken(); }
    const g = golf(n, m); sprong = [n, m]; vond.add(g); n = m; const zicht = [...vond].filter(q => q > 380 && q < 700).length;
    $('lijnen-tekst').textContent = `Het licht heeft een golflengte van ${getal(g, g < 1000 ? 1 : 0)} nanometer: ${naam(g)}. ` + (zicht >= 4 ? 'Je hebt nu alle vier de zichtbare lijnen gevonden. Een lamp met waterstof geeft precies deze vier kleuren en geen andere.' : `Je hebt ${zicht} van de vier zichtbare lijnen. ${m === 2 ? 'Vallen op trede 2 geeft zichtbaar licht.' : 'Probeer eens op een andere trede te landen.'}`);
    if (rustig()) return teken(); const b = performance.now(); requestAnimationFrame(function tik(t) { const q = Math.min(1, Math.max(0, (t - b) / 420)); teken(q); if (q < 1) requestAnimationFrame(tik); });
  }
  const knop = k => `<button type="button" data-naar="${k}">${k}</button>`; $('lijnen-knop').innerHTML = [1, 2, 3, 4, 5, 6].map(knop).join('');
  $('lijnen-knop').addEventListener('click', e => { const b = e.target.closest('[data-naar]'); if (b) val(+b.dataset.naar); });
  $('p-lijnen').addEventListener('click', e => { const b = e.target.closest('[data-trede]'); if (b) val(+b.dataset.trede); });
  bijMaat(() => teken());
})();
