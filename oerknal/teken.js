/* Gereedschap van deze map: vaste kleuren, getallen in gewone taal en tekenhulp.
   Tekenstijl: stippen. Alles bestaat uit korrels met een vaste kleur, en de achtergrond heeft de kleur van de hitte. */
(function () {
  'use strict';
  const INKT = '#2b0f3f', PROTON = '#e0245e', NEUTRON = '#2b5fd9', ELEKTRON = '#0b8f6a', LICHT = '#ff9a00', DONKER = '#7a3fc9', BLEEK = '#fff7e6', LIJN = '#d9cbb8', GRIJS = '#7d6b86';
  const $ = id => document.getElementById(id), rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { JAAR, LJ } = window.Heelal, AE = 1.495978707e11;

  /* twee of drie cijfers die ertoe doen */
  const rondaf = (n, s = 2) => { if (!n) return '0'; const m = Number(n.toPrecision(s)); return m.toLocaleString('nl-NL', { maximumFractionDigits: Math.max(0, Math.min(18, s - 1 - Math.floor(Math.log10(Math.abs(m))))) }); };
  const vast = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const HOOG = '⁰¹²³⁴⁵⁶⁷⁸⁹', macht = n => '10' + (n < 0 ? '⁻' : '') + [...String(Math.abs(n))].map(c => HOOG[c]).join('');
  const NAAM = [[1e15, 'biljard'], [1e12, 'biljoen'], [1e9, 'miljard'], [1e6, 'miljoen']];
  const veel = (n, s = 2) => {
    const a = Math.abs(n); if (a >= 1e18) { let e = Math.floor(Math.log10(a)), v = Number((n / 10 ** e).toPrecision(s)); if (v >= 10) { v /= 10; e++; } return `${rondaf(v, s)} · ${macht(e)}`; }
    const t = NAAM.find(([w]) => a >= w * 0.9995); return t ? `${rondaf(n / t[0], s)} ${t[1]}` : rondaf(n, s);
  };
  const duur = t => { const j = t / JAAR; if (t < 0.9e-9) return `${veel(t * 1e12, 2)} biljoenste seconde`; if (t < 0.9e-6) return `${veel(t * 1e9, 2)} miljardste seconde`; if (t < 0.9e-3) return `${veel(t * 1e6, 2)} miljoenste seconde`; if (t < 0.9) return `${rondaf(t * 1000)} duizendste seconde`; if (t < 100) return `${rondaf(t)} ${Number(t.toPrecision(2)) === 1 ? 'seconde' : 'seconden'}`; if (t < 5400) return `${rondaf(t / 60)} minuten`; if (t < 172800) return `${rondaf(t / 3600)} uur`; if (t < 1.5 * JAAR) return `${rondaf(t / 86400)} dagen`; return `${veel(j, j > 1e10 ? 3 : 2)} jaar`; };
  const warmte = T => T > 1000 ? `${veel(T)} graden` : T > 270 ? `${vast(T - 273.15)} graden Celsius` : `${T < 10 ? vast(T, 1) : vast(T)} graden boven het absolute nulpunt`;
  const lengte = m => m >= 0.3 * LJ ? `${veel(m / LJ)} lichtjaar` : m >= 0.3 * AE ? `${rondaf(m / AE)} keer de afstand aarde–zon` : m >= 1000 ? `${veel(m / 1000)} kilometer` : m >= 1 ? `${rondaf(m)} meter` : m >= 0.01 ? `${rondaf(m * 100)} centimeter` : `${rondaf(m * 1000)} millimeter`;

  const meng = (a, b, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - f) + parseInt(b.substr(i, 2), 16) * f).toString(16).padStart(2, '0')).join('');
  /* de kleur van iets dat gloeit bij T kelvin (benadering van Tanner Helland), en een lichte tint daarvan als achtergrond */
  function gloeikleur(T) { const t = Math.max(1000, Math.min(40000, T)) / 100, k = v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0'); const r = t <= 66 ? 255 : 329.7 * (t - 60) ** -0.1332, g = t <= 66 ? 99.47 * Math.log(t) - 161.1 : 288.1 * (t - 60) ** -0.0755, b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5 * Math.log(t - 10) - 305; return '#' + k(r) + k(g) + k(b); }
  const NACHT = '#b9bdea';
  const achtergrond = T => T >= 1000 ? meng(gloeikleur(T), '#ffffff', 0.45) : meng(NACHT, meng(gloeikleur(1000), '#ffffff', 0.45), Math.max(0, Math.log(T / 60) / Math.log(1000 / 60)));

  const tekst = (x, y, t, { maat = 16, aan = 'middle', vet = 400, kleur = '' } = {}) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${aan}" style="font-size:${maat}px;font-weight:${vet}${kleur ? `;fill:${kleur}` : ''}">${t}</text>`;
  const stip = (x, y, r, vul, extra = '') => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${vul}" ${extra}/>`;
  const lijn = (p, kleur, dik = 3, extra = '') => `<path d="${p.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join('')}" fill="none" stroke="${kleur}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  /* een tekening op ware grootte: 1 punt is 1 pixel */
  const doek = (svg, h) => { const b = Math.max(120, Math.round(svg.clientWidth)); svg.setAttribute('viewBox', `0 0 ${b} ${h}`); svg.style.height = h + 'px'; return b; };
  const canvas = el => { const s = Math.min(2, devicePixelRatio || 1), b = el.clientWidth, h = el.clientHeight; if (el.width !== Math.round(b * s) || el.height !== Math.round(h * s)) { el.width = Math.round(b * s); el.height = Math.round(h * s); } const c = el.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); c.lineCap = c.lineJoin = 'round'; return { c, b, h }; };
  const bol = (c, x, y, r, vul, rand) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (vul) { c.fillStyle = vul; c.fill(); } if (rand) { c.strokeStyle = rand; c.stroke(); } };
  /* roept f(dt) op zolang el in beeld is */
  function loop(el, f) {
    let zicht = false, bezig = false, vorig = 0;
    const stap = t => { if (!zicht) { bezig = false; return; } const dt = Math.max(0, Math.min(0.05, (t - vorig) / 1000)); vorig = t; if (el.clientWidth) f(dt); requestAnimationFrame(stap); };
    new IntersectionObserver(([e]) => { zicht = e.isIntersecting; if (zicht && !bezig) { bezig = true; vorig = performance.now(); requestAnimationFrame(stap); } }).observe(el);
  }
  /* toeval dat elke keer hetzelfde uitvalt */
  const dobbel = z => () => { z |= 0; z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const schuif = (id, f) => { $(id).addEventListener('input', f); addEventListener('resize', f); f(); };
  const zet = (id, v) => { $(id).value = v; $(id).dispatchEvent(new Event('input')); };
  const klem = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), glad = (x, a, b) => { const f = klem((x - a) / (b - a)); return f * f * (3 - 2 * f); };

  window.Korrel = { INKT, PROTON, NEUTRON, ELEKTRON, LICHT, DONKER, BLEEK, LIJN, GRIJS, $, rustig, rondaf, vast, macht, veel, duur, warmte, lengte, meng, gloeikleur, achtergrond, tekst, stip, lijn, doek, canvas, bol, loop, dobbel, schuif, zet, klem, glad };
})();
