/* Tekengereedschap van de tijdpagina. De stijl: de stationsklok. Witte wijzerplaten, dikke zwarte balken, platte vlakken.
   Kleuren betekenen overal hetzelfde:
     rood  = jouw klok, of de klok die op reis gaat      blauw = de andere klok, of wie thuisblijft
     geel  = licht en 'nu'      groen = deeltjes          paars = tijd in je hoofd
   Tekeningen liggen altijd op een licht vlak, ook op een donker scherm, dus hier staan vaste kleuren. */
(function () {
  'use strict';
  const K = { inkt: '#101a2e', rood: '#e5262b', blauw: '#1f6fe0', geel: '#ffc21a', groen: '#12a36b', paars: '#7b3fe4', oranje: '#ffb020', bleek: '#e6ecf5', grijs: '#aab4c6', midden: '#5b6780', wit: '#ffffff', aarde: '#cfe6d4', zee: '#cfe4fb', steen: '#d9dee8' };
  const $ = id => document.getElementById(id), rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f1 = n => Number(n.toFixed(1));

  const pad = (d, vul = 'none', dik = 0, lijn = K.inkt, extra = '') => `<path d="${d}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round"` : ''} ${extra}/>`;
  const streep = (x1, y1, x2, y2, dik = 4, lijn = K.inkt, extra = '') => `<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}" stroke="${lijn}" stroke-width="${dik}" fill="none" ${extra}/>`;
  const rond = (x, y, r, vul, dik = 0, lijn = K.inkt, extra = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}"` : ''} ${extra}/>`;
  const vak = (x, y, b, h, vul, r = 0, dik = 0, lijn = K.inkt, extra = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(h)}" rx="${r}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}"` : ''} ${extra}/>`;
  const tekst = (x, y, t, { maat = 16, aan = 'middle', vet = 400, kleur = '' } = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${aan}" style="font-size:${maat}px;font-weight:${vet}${kleur ? `;fill:${kleur}` : ''}">${t}</text>`;
  /* een tekening op ware grootte: 1 punt is 1 pixel */
  const doek = (svg, h) => { const b = Math.max(120, Math.round(svg.clientWidth)); svg.setAttribute('viewBox', `0 0 ${b} ${h}`); svg.style.height = h + 'px'; return b; };
  const canvas = el => { const s = Math.min(2, devicePixelRatio || 1), b = el.clientWidth, h = el.clientHeight; if (el.width !== Math.round(b * s) || el.height !== Math.round(h * s)) { el.width = Math.round(b * s); el.height = Math.round(h * s); } const c = el.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); return [c, b, h]; };

  /* Een wijzerplaat. draai: stand van de wijzers in rondjes. kleur: rood of blauw, voor de rand. */
  function wijzerplaat(x, y, R, { uur, min, sec, kleur = K.inkt, streepjes = 12 }) {
    let s = rond(x, y, R, K.wit, R * 0.09, kleur);
    for (let i = 0; i < streepjes; i++) { const a = i / streepjes * 2 * Math.PI, dik = streepjes === 60 && i % 5 ? 0.022 : 0.065, lang = streepjes === 60 && i % 5 ? 0.07 : 0.2; s += streep(x + Math.sin(a) * R * 0.88, y - Math.cos(a) * R * 0.88, x + Math.sin(a) * R * (0.88 - lang), y - Math.cos(a) * R * (0.88 - lang), f1(R * dik)); }
    const arm = (t, l, terug, d, k) => { const a = t * 2 * Math.PI; return streep(x - Math.sin(a) * R * terug, y + Math.cos(a) * R * terug, x + Math.sin(a) * R * l, y - Math.cos(a) * R * l, f1(R * d), k); };
    if (uur !== undefined) s += arm(uur, 0.52, 0.14, 0.1, K.inkt);
    if (min !== undefined) s += arm(min, 0.8, 0.14, 0.075, K.inkt);
    if (sec !== undefined) s += arm(sec, 0.82, 0.22, 0.028, K.rood) + rond(x, y, R * 0.05, K.rood);
    return s;
  }

  /* getallen in gewone taal */
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const rondaf = (n, s = 2) => { if (!n) return '0'; const m = Number(n.toPrecision(s)); return m.toLocaleString('nl-NL', { maximumFractionDigits: Math.max(0, Math.min(18, s - 1 - Math.floor(Math.log10(Math.abs(m))))) }); };
  const NAAM = [[1e18, 'triljoen'], [1e15, 'biljard'], [1e12, 'biljoen'], [1e9, 'miljard'], [1e6, 'miljoen']];
  const HOOG = '⁰¹²³⁴⁵⁶⁷⁸⁹', macht = n => '10' + (n < 0 ? '⁻' : '') + [...String(Math.abs(n))].map(c => HOOG[c]).join('');
  const veel = (n, s = 2) => { if (n >= 1e21) return macht(Math.round(Math.log10(n))); const t = NAAM.find(([w]) => n >= w * 0.9995); return t ? `${rondaf(n / t[0], s)} ${t[1]}` : rondaf(n, s); };
  const J = 31557600;
  function duur(t, s = 2) {
    if (t < 1e-6) return `${rondaf(t * 1e9, s)} nanoseconde`; if (t < 1e-3) return `${rondaf(t * 1e6, s)} microseconde`; if (t < 1) return `${rondaf(t * 1e3, s)} milliseconde`;
    if (t < 100) return `${rondaf(t, s)} ${rondaf(t, s) === '1' ? 'seconde' : 'seconden'}`; if (t < 6000) return `${rondaf(t / 60, s)} minuten`; if (t < 172800) return `${rondaf(t / 3600, s)} uur`; if (t < 1.5 * J) return `${rondaf(t / 86400, s)} dagen`;
    return `${veel(t / J, s)} jaar`;
  }
  const afstand = m => m >= 1000 ? `${veel(m / 1000)} kilometer` : m >= 1 ? `${rondaf(m)} meter` : m >= 0.01 ? `${rondaf(m * 100)} centimeter` : `${rondaf(m * 1000)} millimeter`;

  /* roept f(dt) op zolang el in beeld is */
  function loop(el, f) {
    let zicht = false, bezig = false, vorig = 0;
    const stap = t => { if (!zicht) { bezig = false; return; } const dt = Math.max(0, Math.min(0.05, (t - vorig) / 1000)); vorig = t; if (el.clientWidth) f(dt); requestAnimationFrame(stap); };
    new IntersectionObserver(([e]) => { zicht = e.isIntersecting; if (zicht && !bezig) { bezig = true; vorig = performance.now(); requestAnimationFrame(stap); } }).observe(el);
  }
  /* een rij knoppen waarvan er één gekozen is */
  function keuze(el, namen, begin, f) {
    el.innerHTML = Object.entries(namen).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
    const zet = k => { [...el.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); f(k); };
    el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) zet(b.dataset.k); }); zet(begin);
  }
  /* bestaande knoppen met data-…: idem */
  function groep(knoppen, f) { knoppen.forEach(b => b.addEventListener('click', () => { knoppen.forEach(k => k.setAttribute('aria-pressed', k === b)); f(b); })); }
  const opnieuw = f => { f(); addEventListener('resize', f); };

  window.T = { K, $, rustig, f1, pad, streep, rond, vak, tekst, doek, canvas, wijzerplaat, getal, rondaf, veel, duur, afstand, loop, keuze, groep, opnieuw };
})();
