/* De basis van deze map: natuurconstanten, het gekozen zwarte gat, getallen in gewone taal en tekenhulp.
   Tekenstijl: zeefdruk, zie kunst.js. Blauwe lijnen zijn de ruimte, oranje is licht, roze is wie of wat er valt, en alleen het gat is bijna zwart. */
(function () {
  'use strict';
  const G = 6.6743e-11, C = 299792458, ZON = 1.98847e30, JAAR = 31557600;
  const INKT = '#0d1036', RASTER = '#9db2ff', BLAUW = '#3a55e6', LICHT = '#ff8a00', GEEL = '#ffd257', ROZE = '#e5127d', GROEN = '#0b8f6a', BLEEK = '#e9eeff';
  const $ = id => document.getElementById(id), rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* straal van de horizon in meter, voor een massa in zonnen */
  const straal = zonnen => 2 * G * zonnen * ZON / C ** 2;
  const GATEN = {
    klein: { naam: 'Gaia BH1', kort: 'Gaia BH1', zonnen: 9.62, soort: 'een zwart gat op 1560 lichtjaar. Het weegt bijna tien keer zoveel als onze zon' },
    midden: { naam: 'Sagittarius A*', kort: 'Sgr A*', zonnen: 4.297e6, soort: 'het zwarte gat in het midden van ons Melkwegstelsel. Het weegt 4,3 miljoen keer zoveel als onze zon' },
    groot: { naam: 'M87*', kort: 'M87*', zonnen: 6.5e9, soort: 'een zwart gat in een ander sterrenstelsel, op 55 miljoen lichtjaar. Het weegt 6,5 miljard keer zoveel als onze zon' }
  };
  Object.values(GATEN).forEach(g => { g.rs = straal(g.zonnen); });
  let gekozen = 'midden'; const luister = [];
  const nu = () => GATEN[gekozen];
  const bij = f => { luister.push(f); f(); };
  function kies(k) { gekozen = k; document.querySelectorAll('[data-gat]').forEach(b => b.setAttribute('aria-pressed', b.dataset.gat === k)); luister.forEach(f => f()); }

  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  /* twee of drie cijfers die ertoe doen, zonder nullen achter de komma */
  const rondaf = (n, s = 2) => { if (!n) return '0'; const m = Number(n.toPrecision(s)); return m.toLocaleString('nl-NL', { maximumFractionDigits: Math.max(0, Math.min(18, s - 1 - Math.floor(Math.log10(Math.abs(m))))) }); };
  const HOOG = '⁰¹²³⁴⁵⁶⁷⁸⁹', macht = n => '10' + (n < 0 ? '⁻' : '') + [...String(Math.abs(n))].map(c => HOOG[c]).join('');
  const NAAM = [[1e15, 'biljard'], [1e12, 'biljoen'], [1e9, 'miljard'], [1e6, 'miljoen']];
  const veel = (n, s = 2) => {
    const a = Math.abs(n); if (a >= 1e18 || (a < 1e-6 && a > 0)) { let e = Math.floor(Math.log10(a)), v = Number((n / 10 ** e).toPrecision(s)); if (v >= 10) { v /= 10; e++; } return `${rondaf(v, s)} · ${macht(e)}`; }
    const t = NAAM.find(([w]) => a >= w * 0.9995); return t ? `${rondaf(n / t[0], s)} ${t[1]}` : rondaf(n, s);
  };
  const lengte = (m, s = 2) => m >= 9.46e17 ? `${veel(m / 9.4607e15, s)} lichtjaar` : m >= 1000 ? `${veel(m / 1000, s)} kilometer` : m >= 1 ? `${rondaf(m, s)} meter` : m >= 0.01 ? `${rondaf(m * 100, s)} centimeter` : m >= 1e-4 ? `${rondaf(m * 1000, s)} millimeter` : `${veel(m, s)} meter`;
  const duur = (t, s = 2) => t < 1e-3 ? `${veel(t * 1e6, s)} microseconde` : t < 1 ? `${rondaf(t * 1000, s)} milliseconde` : t < 100 ? `${rondaf(t, s)} seconden` : t < 6000 ? `${rondaf(t / 60, s)} minuten` : t < 172800 ? `${rondaf(t / 3600, s)} uur` : t < 2 * JAAR ? `${rondaf(t / 86400, s)} dagen` : `${veel(t / JAAR, s)} jaar`;

  const pad = (d, vul = 'none', dik = 0, lijn = INKT, extra = '') => `<path d="${d}" fill="${vul}" stroke="${dik ? lijn : 'none'}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const rond = (x, y, r, vul, dik = 0, lijn = INKT, extra = '') => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${vul}" stroke="${dik ? lijn : 'none'}" stroke-width="${dik}" ${extra}/>`;
  const tekst = (x, y, t, { maat = 16, aan = 'middle', vet = 400, kleur = '' } = {}) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${aan}" style="font-size:${maat}px;font-weight:${vet}${kleur ? `;fill:${kleur}` : ';paint-order:stroke;stroke:#fff3da;stroke-width:4px;stroke-linejoin:round'}">${t}</text>`;
  const punten = p => p.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join('');
  /* een tekening op ware grootte: 1 punt is 1 pixel */
  const doek = (svg, h) => { const b = Math.max(120, Math.round(svg.clientWidth)); svg.setAttribute('viewBox', `0 0 ${b} ${h}`); svg.style.height = h + 'px'; return b; };
  const canvas = el => { const s = Math.min(2, devicePixelRatio || 1), b = el.clientWidth, h = el.clientHeight; if (el.width !== Math.round(b * s) || el.height !== Math.round(h * s)) { el.width = Math.round(b * s); el.height = Math.round(h * s); } const c = el.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); c.lineCap = c.lineJoin = 'round'; return { c, b, h }; };
  /* roept f(dt) op zolang el in beeld is */
  function loop(el, f) {
    let zicht = false, bezig = false, vorig = 0;
    const stap = t => { if (!zicht) { bezig = false; return; } const dt = Math.max(0, Math.min(0.05, (t - vorig) / 1000)); vorig = t; if (el.clientWidth) f(dt); requestAnimationFrame(stap); };
    new IntersectionObserver(([e]) => { zicht = e.isIntersecting; if (zicht && !bezig) { bezig = true; vorig = performance.now(); requestAnimationFrame(stap); } }).observe(el);
  }
  function keuze(el, namen, f, begin) {
    el.innerHTML = Object.entries(namen).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
    const zet = (k, stil) => { [...el.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); if (k && !stil) f(k); };
    el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) zet(b.dataset.k); }); zet(begin); return zet;
  }
  const opnieuw = f => { addEventListener('resize', f); };

  document.addEventListener('click', e => { const b = e.target.closest('[data-gat]'); if (b) kies(b.dataset.gat); });
  bij(() => {
    const g = nu(), t = $('gat-tekst'); if (t) t.textContent = `${g.naam} is ${g.soort}. De horizon ligt ${lengte(g.rs)} van het midden. Die afstand noemen we hier één horizonstraal.`;
    document.querySelectorAll('[data-r]').forEach(p => { const r = Number(p.dataset.r); p.textContent = r ? `${rondaf(r)} ${r === 1 ? 'horizonstraal' : 'horizonstralen'} van het midden, bij ${g.naam} ${lengte(r * g.rs)}` : 'Het midden'; });
  });

  window.Gat = { G, C, ZON, JAAR, INKT, RASTER, BLAUW, LICHT, GEEL, ROZE, GROEN, BLEEK, $, rustig, straal, GATEN, nu, bij, kies, getal, rondaf, veel, macht, lengte, duur, pad, rond, tekst, punten, doek, canvas, loop, keuze, opnieuw };
})();
