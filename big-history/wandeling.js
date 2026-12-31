/* De wandeling langs de muur van Stephen Jay Gould: 2000 soorten die per stap even vaak eenvoudiger als ingewikkelder worden. */
(function () {
  'use strict';
  const { INKT, $, tekst, vak, lijn, doek, nl, schuif, keuze, dobbel } = window.Boor, AANTAL = 2000, STAPPEN = 1000, PER = 20, VAK = 9, KOL = 25;
  function loop(duw) { const d = dobbel(12), x = new Int16Array(AANTAL), uit = []; for (let t = 0; t <= STAPPEN; t++) { if (t % PER === 0) { const v = new Array(KOL).fill(0); let max = 0, som = 0; for (const q of x) { v[Math.min(KOL - 1, Math.floor(q / VAK))]++; max = Math.max(max, q); som += q; } uit.push({ v, max, gem: som / AANTAL }); } for (let i = 0; i < AANTAL; i++) x[i] = Math.max(0, x[i] + (d() < .5 + duw ? 1 : -1)); } return uit; }
  const R = { niet: loop(0), wel: loop(.05) }; let duw = 'niet';
  function teken() {
    const t = +$('stap').value, q = R[duw][t], svg = $('p-loop'), H = 320, b = doek(svg, H), L = 26, o = H - 46, w = (b - L - 10) / KOL; let s = vak(6, 20, 14, o - 20, INKT) + vak(6, o, b - 12, 3, INKT);
    const top = Math.max(...q.v), i0 = q.v.indexOf(top);
    q.v.forEach((n, i) => { if (n) s += vak(L + i * w + 1, o - Math.max(3, Math.sqrt(n / AANTAL) * (o - 40)), w - 2, Math.max(3, Math.sqrt(n / AANTAL) * (o - 40)), i === i0 ? '#3f9d4f' : '#a7d3ae', 'rx="2"'); });
    const mx = L + Math.min(KOL - .5, q.max / VAK + .5) * w; s += lijn([[mx, o - 6], [mx, 60]], '#d8334a', 3) + tekst(mx, 50, 'ingewikkeldste', { aan: mx > b * .6 ? 'end' : mx < 70 ? 'start' : 'middle', kleur: '#a81f35', vet: 600 });
    s += tekst(6, o + 24, 'eenvoudig', { maat: 15 }) + tekst(b - 6, o + 24, 'ingewikkeld', { aan: 'end', maat: 15 }); svg.innerHTML = s; $('o-stap').textContent = `${nl(t * PER)} stappen`;
    $('loop-tekst').textContent = t === 0 ? 'Alle tweeduizend soorten beginnen tegen de muur: eenvoudiger kan niet. Laat de tijd lopen.' : duw === 'niet' ? `Niets stuurt deze soorten omhoog, en toch wordt de ingewikkeldste steeds ingewikkelder. ${i0 === 0 ? 'Bij de muur is het nog steeds het drukst.' : 'Het drukst is het nog steeds dicht bij de muur.'}` : i0 > 1 ? 'Nu is er een voorkeur voor ingewikkeld. De hele berg schuift op en bij de muur wordt het leeg. Zo ziet het leven op aarde er niet uit: de meeste levende wezens zijn nog steeds bacteriën.' : 'Met een voorkeur voor ingewikkeld begint de hele berg te schuiven. Laat de tijd verder lopen.';
  }
  keuze('loop-duw', [['niet', 'Puur toeval'], ['wel', 'Voorkeur voor ingewikkeld']], duw, k => { duw = k; teken(); }); schuif('stap', teken);
})();
