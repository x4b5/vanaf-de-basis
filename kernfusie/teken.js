/* Tekengereedschap voor deze map: neonbuizen. Elke dikke lijn is een glazen buis met een donkere rand, een felle kleur en een witte kern. */
(function () {
  'use strict';
  const INKT = '#2f0b3d', ROZE = '#ff4fc8', BLAUW = '#3d8bff', GROEN = '#2ecf86', ORANJE = '#ff9d2e', GEEL = '#ffe45c', ROOD = '#ff5a4f', GRIJS = '#cfc3dc', BLEEK = '#efe6f6';
  const pad = (d, vul = 'none', dik = 0, lijn = INKT, extra = '') => `<path d="${d}" fill="${vul}" stroke="${dik ? lijn : 'none'}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const buis = (d, kleur, dik = 14, extra = '') => `<g ${extra}>` + pad(d, 'none', dik + 6) + pad(d, 'none', dik, kleur) + pad(d, 'none', Math.max(1.6, dik * 0.24), '#fff') + '</g>';
  const rond = (x, y, r, vul, dik = 3, lijn = INKT) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}"/>`;
  const vak = (x, y, b, h, vul, dik = 3, r = 0) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}" fill="${vul}" stroke="${INKT}" stroke-width="${dik}"/>`;
  const tekst = (x, y, t, { maat = 16, aan = 'middle', vet = 400 } = {}) => `<text x="${x}" y="${y}" text-anchor="${aan}" style="font-size:${maat}px;font-weight:${vet}">${t}</text>`;
  /* een kern: roze is een proton (geladen), wit een neutron (niet geladen) */
  const PLEK = { D: [[-9, 0, 1], [9, 0, 0]], T: [[0, -10, 1], [-10, 7, 0], [10, 7, 0]], He: [[-9, -9, 1], [9, 9, 1], [9, -9, 0], [-9, 9, 0]], n: [[0, 0, 0]] };
  const kern = (soort, x, y, g = 1) => PLEK[soort].map(([a, b, p]) => rond(x + a * g, y + b * g, 12 * g, p ? ROZE : '#fff', 3) + (p ? pad(`M${x + (a - 5) * g} ${y + b * g}h${10 * g}M${x + a * g} ${y + (b - 5) * g}v${10 * g}`, 'none', 2.6) : '')).join('');
  /* maakt een tekening op ware grootte: 1 punt is 1 pixel */
  const doek = (svg, h) => { const b = Math.max(300, Math.round(svg.clientWidth)); svg.setAttribute('viewBox', `0 0 ${b} ${h}`); svg.style.height = h + 'px'; return b; };
  const canvas = el => { const s = Math.min(2, window.devicePixelRatio || 1), b = el.clientWidth, h = el.clientHeight; if (el.width !== Math.round(b * s)) { el.width = Math.round(b * s); el.height = Math.round(h * s); } const c = el.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); return { c, b, h }; };
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  /* 34.123.456 wordt "34 miljoen" */
  const graden = t => t >= 1e6 ? getal(t / 1e6, t < 1e7 ? 1 : 0) + ' miljoen °C' : getal(Number(t.toPrecision(t < 100 ? 2 : 3))) + ' °C';
  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* laat f(dt) alleen lopen zolang het element in beeld is */
  function loop(el, f) {
    let zicht = false, vorig = 0, bezig = false;
    const stap = t => { if (!zicht) { bezig = false; return; } f(Math.min(0.05, (t - vorig) / 1000)); vorig = t; requestAnimationFrame(stap); };
    new IntersectionObserver(([e]) => { zicht = e.isIntersecting; if (zicht && !bezig) { bezig = true; vorig = performance.now(); requestAnimationFrame(stap); } }).observe(el);
  }
  /* een rij keuzeknoppen; geeft de functie terug waarmee je kiest */
  function keuze(el, namen, kies, begin) {
    el.innerHTML = Object.entries(namen).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
    const zet = (k, stil) => { [...el.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); if (k && !stil) kies(k); };
    el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) zet(b.dataset.k); });
    if (begin) zet(begin); else zet(null);
    return zet;
  }
  window.Neon = { INKT, ROZE, BLAUW, GROEN, ORANJE, GEEL, ROOD, GRIJS, BLEEK, pad, buis, rond, vak, tekst, kern, doek, canvas, getal, graden, rustig, loop, keuze };
})();
