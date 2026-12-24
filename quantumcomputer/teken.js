/* Tekengereedschap voor deze map: rimpels in water. Ringen en bulten in twee kleuren, zonder omtrek.
   Oranje is overal een golf omhoog, paars een golf omlaag. */
(function () {
  'use strict';
  const { f1 } = window.Helder;
  const OP = ['#ffd9b8', '#ffa45c', '#f26a0a'], NEER = ['#ddccff', '#a67bf7', '#6a2be8'], INKT = '#2b1252', BLEEK = '#f3e9f7', STIL = '#cbb8dc', GEEL = '#ffe14d';
  const pad = (d, vul = 'none', dik = 0, lijn = 'none', extra = '') => `<path d="${d}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const vak = (x, y, b, h, vul, r = 0, extra = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(Math.max(0, h))}" rx="${r}" fill="${vul}" ${extra}/>`;
  const rond = (x, y, r, vul, dik = 0, lijn = 'none') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(Math.max(0, r))}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}"/>`;
  const tekst = (x, y, t, maat = 16, extra = '') => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" style="font-size:${maat}px" ${extra}>${t}</text>`;
  const sleutel = (x, y, s) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s * 100) / 100})">` + rond(0, -13, 11, 'none', 7, GEEL) + pad('M0 -2V24M0 14H10M0 23H8', 'none', 7, GEEL) + '</g>';

  /* Eén kluisje. stand: 'dicht', 'leeg' of 'sleutel'. */
  function kluis(x, y, b, h, nr, stand) {
    const m = Math.min(b, h), r = m * .1;
    let s = vak(x, y, b, h, INKT, r);
    if (stand === 'dicht') {
      const cx = x + b / 2, cy = y + h * .62, q = m * .17;
      return s + vak(x + b * .06, y + h * .05, b * .88, h * .9, NEER[1], r * .8) + vak(x + b * .06, y + h * .05, b * .88, h * .12, '#bb98fb', r * .8) +
        rond(cx, cy, q, '#fff') + rond(cx, cy, q * .55, INKT) + pad(`M${f1(cx)} ${f1(cy)}V${f1(cy - q)}`, 'none', q * .3, INKT) + tekst(cx, y + h * .36, nr, Math.max(14, m * .24), 'font-weight="700"');
    }
    s += vak(x + b * .06, y + h * .05, b * .88, h * .9, '#4a2a80', r * .8) + vak(x + b * .06, y + h * .05, b * .12, h * .9, NEER[1], r * .5);
    if (stand === 'sleutel') return s + rond(x + b * .56, y + h * .52, m * .36, '#7a4fc4') + sleutel(x + b * .56, y + h * .5, m / 78);
    return s + pad(`M${f1(x + b * .42)} ${f1(y + h * .42)}l${f1(m * .28)} ${f1(m * .28)}m0 ${f1(-m * .28)}l${f1(-m * .28)} ${f1(m * .28)}`, 'none', m * .06, '#a98fd6');
  }
  // Een bult water: hoogte positief is oranje en omhoog, negatief paars en omlaag.
  function bult(x, y, b, hoogte) {
    return (hoogte >= 0 ? OP : NEER).map((k, i) => {
      const w = b / 2 * (1 - i * .27), h = hoogte * (1 - i * .27);
      return pad(`M${f1(x - w)} ${f1(y)}C${f1(x - w * .45)} ${f1(y)} ${f1(x - w * .5)} ${f1(y - h)} ${f1(x)} ${f1(y - h)}S${f1(x + w * .45)} ${f1(y)} ${f1(x + w)} ${f1(y)}Z`, k);
    }).join('');
  }
  const rustig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Laat een getal van 0 naar 1 lopen en roep stap(t) aan; daarna klaar().
  function loop(ms, stap, klaar = () => {}) {
    if (rustig()) { stap(1); klaar(); return; }
    const begin = performance.now();
    requestAnimationFrame(function tik(nu) {
      const t = Math.min(1, Math.max(0, (nu - begin) / ms)); stap(t * t * (3 - 2 * t));
      if (t < 1) requestAnimationFrame(tik); else klaar();
    });
  }
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { maximumFractionDigits: d });
  window.Teken = { pad, vak, rond, tekst, kluis, sleutel, bult, loop, rustig, getal, OP, NEER, INKT, BLEEK, STIL, GEEL };
})();
