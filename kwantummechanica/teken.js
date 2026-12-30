/* Tekengereedschap voor deze map. Vaste kleuren: een harde roze stip is iets wat gemeten is, zacht blauw is de golf uit de theorie,
   oranje is energie, donkerpaars is wand en apparaat, groen is wat klopt. */
(function () {
  'use strict';
  const f1 = window.Helder.f1, $ = id => document.getElementById(id);
  const K = { stip: '#e0125f', stipBleek: '#ffc9dc', golf: '#2f62f0', golfBleek: '#c9d8ff', golfZacht: '#e6edff', inkt: '#1d0f4a', energie: '#ff8a00', energieBleek: '#ffe0b8', bleek: '#f3f6ea', lijn: '#c6c9dc', groen: '#0a8f5b', scherm: '#f3ffe2', grijs: '#5b5478' };
  const pad = (d, vul = 'none', dik = 0, lijn = 'none', extra = '') => `<path d="${d}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const vak = (x, y, b, h, vul, r = 0, extra = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(Math.max(0, h))}" rx="${r}" fill="${vul}" ${extra}/>`;
  const rond = (x, y, r, vul, dik = 0, lijn = 'none', extra = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(Math.max(0, r))}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" ${extra}/>`;
  const streep = (x1, y1, x2, y2, dik, lijn, extra = '') => pad(`M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`, 'none', dik, lijn, extra);
  const tekst = (x, y, t, maat = 15, extra = '') => `<text x="${f1(x)}" y="${f1(y)}" ${extra.includes('text-anchor') ? '' : 'text-anchor="middle"'} style="font-size:${maat}px" ${extra}>${t}</text>`;
  const lijn = (punten, kleur, dik = 3, extra = '') => pad('M' + punten.map(p => `${f1(p[0])} ${f1(p[1])}`).join('L'), 'none', dik, kleur, extra);
  // een golfje langs een rechte lijn, voor licht
  function golfje(x1, y1, x2, y2, lengte, hoog, kleur, dik = 3) {
    const l = Math.hypot(x2 - x1, y2 - y1), n = Math.max(8, Math.round(l / 2)), ux = (x2 - x1) / l, uy = (y2 - y1) / l;
    return lijn(Array.from({ length: n + 1 }, (_, i) => { const s = l * i / n, a = Math.sin(s / lengte * 2 * Math.PI) * hoog * Math.min(1, 4 * i / n, 4 * (1 - i / n)); return [x1 + ux * s - uy * a, y1 + uy * s + ux * a]; }), kleur, dik);
  }
  const rustig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { maximumFractionDigits: d }).replace('-', '−');
  const cijfers = (n, s = 2) => n.toLocaleString('nl-NL', { maximumSignificantDigits: s }).replace('-', '−');
  const HOOG = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const macht = (n, s = 2) => { if (!n) return '0'; let e = Math.floor(Math.log10(Math.abs(n)) + 1e-9), m = n / 10 ** e; m = +m.toPrecision(s); if (m >= 10) { m /= 10; e++; } return e >= -3 && e < 6 ? cijfers(n, s) : `${cijfers(m, s)} · 10${String(e).replace(/./g, c => HOOG[c])}`; };
  const lengte = m => { const L = [[1e-9, 1e-12, 'picometer'], [1e-6, 1e-9, 'nanometer'], [1e-3, 1e-6, 'micrometer'], [1, 1e-3, 'millimeter'], [1e3, 1, 'meter']]; if (m < 1e-13) return macht(m) + ' meter'; const [, d, w] = L.find(l => m < l[0] * 0.9995) || L[4]; return `${cijfers(m / d, 2)} ${w}`; };
  function doek(svg, H) { const B = svg.clientWidth || 600, h = typeof H === 'function' ? H(B) : H; svg.setAttribute('viewBox', `0 0 ${B} ${h}`); svg.style.height = h + 'px'; return [B, h]; }
  // canvas op schermscherpte; geeft [pen, breedte, hoogte] in gewone pixels
  function vlak(el, H) { const B = el.clientWidth || 600, h = typeof H === 'function' ? H(B) : H, d = Math.min(2, devicePixelRatio || 1); el.style.height = h + 'px'; const b = Math.round(B * d), hh = Math.round(h * d); if (el.width !== b || el.height !== hh) { el.width = b; el.height = hh; } const p = el.getContext('2d'); p.setTransform(d, 0, 0, d, 0, 0); p.clearRect(0, 0, B, h); return [p, B, h]; }
  // één keuze uit een rij knoppen
  function keuze(rij, eig, f) { const k = [...rij.querySelectorAll('button')], zet = w => { k.forEach(b => b.setAttribute('aria-pressed', b.dataset[eig] === w)); f(w); }; k.forEach(b => b.addEventListener('click', () => zet(b.dataset[eig]))); return zet; }
  // lus die alleen loopt als het onderdeel in beeld is
  function lus(el, stap) { let zicht = false, id = 0; const tik = t => { id = 0; if (!zicht) return; if (stap(t) !== false) vraag(); }; const vraag = () => { if (!id && zicht) id = requestAnimationFrame(tik); }; new IntersectionObserver(([e]) => { zicht = e.isIntersecting; vraag(); }).observe(el); return vraag; }
  // kleur van licht bij een golflengte in nanometer, bij benadering
  function kleur(nm) {
    let r = 0, g = 0, b = 0; if (nm < 380) return '#7a5cff'; if (nm > 750) return '#7d0a1c';
    if (nm < 440) { r = (440 - nm) / 60 * .7; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
    const d = nm < 420 ? .65 + .35 * (nm - 380) / 40 : nm > 690 ? .6 + .4 * (750 - nm) / 60 : 1, h = v => Math.round(255 * (v * d) ** .8).toString(16).padStart(2, '0'); return '#' + h(r) + h(g) + h(b);
  }
  const bijMaat = f => { addEventListener('resize', f); f(); };
  window.Kw = { $, f1, K, pad, vak, rond, streep, tekst, lijn, golfje, rustig, getal, cijfers, macht, lengte, doek, vlak, keuze, lus, kleur, bijMaat };
})();
