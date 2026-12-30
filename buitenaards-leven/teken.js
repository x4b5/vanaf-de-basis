/* Gereedschap van deze map. Tekenstijl: zekerheid is smal, onzekerheid is breed. Wat gemeten is, is een klein vol vlak;
   wat gegokt is, een brede bleke balk. Vaste kleuren: groen is leven of een mogelijk spoor daarvan, oranje een verklaring zonder leven,
   blauw water, paars wat de lezer zelf kiest, grijs wat niemand weet. */
(function () {
  'use strict';
  const INKT = '#24124f', LEVEN = '#0c8a4d', ZONDER = '#e8590c', WATER = '#2f7fe0', IJS = '#cfe6fb', JIJ = '#8a3ffc', GRIJS = '#a9a3bd', BLEEK = '#f3fbf3', LIJN = '#cfd9d3', STEEN = '#b98d73', WARM = '#ffb347';
  const $ = id => document.getElementById(id), rustig = matchMedia('(prefers-reduced-motion: reduce)').matches, klem = (x, a, b) => Math.max(a, Math.min(b, x));
  const rond = (n, s = 2) => { if (!n) return '0'; const m = Number(n.toPrecision(s)); return m.toLocaleString('nl-NL', { maximumFractionDigits: klem(s - 1 - Math.floor(Math.log10(Math.abs(m))), 0, 12) }); };
  const NAAM = [[1e12, 'biljoen'], [1e9, 'miljard'], [1e6, 'miljoen']];
  const veel = (n, s = 2) => { const t = NAAM.find(([w]) => n >= w * 0.9995); return t ? `${rond(n / t[0], s)} ${t[1]}` : rond(n, s); };
  const HOOG = '⁰¹²³⁴⁵⁶⁷⁸⁹', macht = n => '10' + (n < 0 ? '⁻' : '') + [...String(Math.abs(n))].map(c => HOOG[c]).join('');
  /* 1 op de zoveel, uit een macht van tien die nul of negatief is */
  const eenop = x => x > -0.05 ? 'altijd' : x > -12.5 ? `1 op de ${veel(10 ** -x, x > -1 ? 2 : 1)}` : `1 op de ${macht(Math.round(-x))}`;
  const procent = p => p >= 0.9995 ? 'bijna 100 procent' : p > 0 && p < 0.001 ? 'minder dan 0,1 procent' : `${rond(p * 100, p < 0.1 ? 1 : 2)} procent`;

  const tekst = (x, y, t, { maat = 16, aan = 'middle', vet = 400, kleur = '' } = {}) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${aan}" style="font-size:${maat}px;font-weight:${vet}${kleur ? `;fill:${kleur}` : ''}">${t}</text>`;
  const stip = (x, y, r, vul, extra = '') => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${vul}" ${extra}/>`;
  const vak = (x, y, b, h, vul, r = 0, extra = '') => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0, b).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" rx="${r}" fill="${vul}" ${extra}/>`;
  const lijn = (x1, y1, x2, y2, kleur = INKT, dik = 2, extra = '') => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${kleur}" stroke-width="${dik}" stroke-linecap="round" ${extra}/>`;
  /* een tekening op ware grootte: 1 punt is 1 pixel */
  const doek = (svg, h) => { const b = Math.max(260, Math.round(svg.clientWidth)); svg.setAttribute('viewBox', `0 0 ${b} ${h}`); svg.style.height = h + 'px'; return b; };
  const canvas = el => { const s = Math.min(2, devicePixelRatio || 1), b = el.clientWidth, h = el.clientHeight; el.width = Math.round(b * s); el.height = Math.round(h * s); const c = el.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); return { c, b, h }; };
  /* tekent nu, bij elke schuif en als de breedte verandert */
  const volg = (ids, f) => { ids.forEach(i => $(i).addEventListener('input', f)); let w = 0; addEventListener('resize', () => { cancelAnimationFrame(w); w = requestAnimationFrame(f); }); f(); };

  window.Teken = { INKT, LEVEN, ZONDER, WATER, IJS, JIJ, GRIJS, BLEEK, LIJN, STEEN, WARM, $, rustig, klem, rond, veel, macht, eenop, procent, tekst, stip, vak, lijn, doek, canvas, volg };
})();
