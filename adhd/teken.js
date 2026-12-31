/* Tekengereedschap van de pagina over ADHD. De kunstvorm is de mobile: platen van geverfd metaal aan zwarte draden,
   voor een lichte muur waarop alles een schaduw werpt. Kleuren betekenen overal hetzelfde:
     oranje = met ADHD          blauw = zonder ADHD        geel = je taak, of wat jij kiest
     groen = houdt stand, klopt of helpt                   bleek = valt weg of helpt niet
   Bewust zonder SVG-filters (traag en onscherp in Safari): een schaduw is dezelfde vorm, verschoven. */
(function () {
  'use strict';
  const K = { inkt: '#17171c', oranje: '#f0561d', blauw: '#2563c9', geel: '#ffcb1f', groen: '#2f9a5a', paars: '#7a3fa8', turkoois: '#0f97a3', bleek: '#d9d3c7', wit: '#ffffff', muur: '#f5f1e8' };
  const $ = id => document.getElementById(id), rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f1 = n => Number(n.toFixed(1)), nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: 0, maximumFractionDigits: d });
  const tekst = (x, y, t, { maat = 16, aan = 'middle', vet = 400, kleur = '' } = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${aan}" style="font-size:${f1(maat)}px;font-weight:${vet}${kleur ? `;fill:${kleur}` : ''}">${t}</text>`;
  const cijfers = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const toon = (h, t) => { const naar = t > 0 ? [255, 255, 255] : [20, 16, 30], q = Math.abs(t); return '#' + cijfers(h).map((v, i) => Math.round(v + (naar[i] - v) * q).toString(16).padStart(2, '0')).join(''); };

  /* vormen rond (0, 0), straal ongeveer 1, met het ophanggaatje bij (0, -1) */
  const VORM = {
    blad: 'M0 -1.08C.72 -.8 .98 0 .36 .98C-.12 1.12 -.78 .52 -.72 -.15C-.66 -.68 -.36 -.98 0 -1.08Z',
    nier: 'M-.06 -1.06C.78 -1.08 1.06 -.3 .76 .25C.52 .7 .12 .46 -.14 .82C-.5 1.15 -1 .6 -.9 -.05C-.82 -.62 -.6 -1.02 -.06 -1.06Z',
    vin: 'M0 -1.08C.36 -.58 1.02 .2 .82 .86C.36 .7 -.5 .96 -.86 .46C-.76 -.12 -.36 -.64 0 -1.08Z',
    schijf: 'M0 -1.06A1.06 1.06 0 1 1 -.001 -1.06Z',
    druppel: 'M0 -1.1C.24 -.5 .74 -.12 .7 .4C.64 1.16 -.64 1.16 -.7 .4C-.74 -.12 -.24 -.5 0 -1.1Z'
  };
  const SOORTEN = ['blad', 'nier', 'vin', 'druppel'];
  /* één verfpot per kleur: links iets lichter, rechts iets dieper, mat */
  const potten = new Set(); let kist = null;
  const verf = kleur => {
    if (!kist) { document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs id="verf"></defs></svg>'); kist = $('verf'); }
    const id = 'verf' + kleur.slice(1); if (!potten.has(id)) { potten.add(id); kist.insertAdjacentHTML('beforeend', `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${toon(kleur, 0.16)}"/><stop offset=".5" stop-color="${kleur}"/><stop offset="1" stop-color="${toon(kleur, -0.17)}"/></linearGradient>`); }
    return `url(#${id})`;
  };

  /* een tafereel verzamelt eerst alles, en zet de schaduwen samen onder de platen */
  function tafereel({ dx = 9, dy = 13 } = {}) {
    let sch = '', lijf = '';
    const t = {
      draad(d, dik = 2, kleur = K.inkt) { sch += `<path d="${d}" fill="none" stroke="#000" stroke-width="${dik}" stroke-linecap="round"/>`; lijf += `<path d="${d}" fill="none" stroke="${kleur}" stroke-width="${dik}" stroke-linecap="round"/>`; return t; },
      /* x, y = midden; r = straal; breed = 1 recht van voren, 0 op zijn kant */
      plaat({ x, y, r, kleur, vorm = 'blad', draai = 0, breed = 1, hol = false, ring = false, extra = '', op = '' }) {
        const b = Math.max(0.05, Math.abs(breed)), tr = `translate(${f1(x)} ${f1(y)}) rotate(${f1(draai)} 0 ${f1(-r)}) scale(${(r * b * (breed < 0 ? -1 : 1)).toFixed(3)} ${r.toFixed(3)})`, d = VORM[vorm];
        if (!hol) sch += `<path d="${d}" transform="${tr}"/>`;
        lijf += `<g ${extra}>` + (hol ? `<path d="${d}" transform="${tr}" fill="#fff" fill-opacity=".5" stroke="${K.inkt}" stroke-width="2" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/>`
          : `<path d="${d}" transform="${tr}" fill="${verf(kleur)}"${ring ? ` stroke="${K.inkt}" stroke-width="4" vector-effect="non-scaling-stroke"` : ''}/>`) + op + '</g>';
        return t;
      },
      vorm(d, kleur, tr = '', extra = '', rand = 0) { sch += `<path d="${d}" transform="${tr}"/>`; lijf += `<path d="${d}" transform="${tr}" fill="${verf(kleur)}"${rand ? ` stroke="${K.inkt}" stroke-width="${rand}" stroke-linejoin="round" vector-effect="non-scaling-stroke"` : ''} ${extra}/>`; return t; },
      los(s) { lijf += s; return t; },
      uit: () => `<g transform="translate(${dx} ${dy})" opacity=".13" pointer-events="none">${sch}</g>${lijf}`
    };
    return t;
  }
  /* een gebogen arm met een oogje aan elk eind */
  const arm = (x1, y1, x2, y2, bol = 0.12) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - Math.abs(x2 - x1) * bol; return `M${f1(x1)} ${f1(y1)}Q${f1(mx)} ${f1(my)} ${f1(x2)} ${f1(y2)}`; };
  const recht = (x1, y1, x2, y2) => `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`;

  /* honderd platen in een raster; kleur(i) en vorm per stuk */
  function honderd(x0, y0, b, kolommen, kleur, extra = () => '') {
    const t = tafereel({ dx: 3, dy: 5 }), s = b / kolommen, rijen = Math.ceil(100 / kolommen);
    for (let r = 0; r < rijen; r++) t.draad(recht(x0, y0 + r * s, x0 + b, y0 + r * s), 1.2);
    for (let i = 0; i < 100; i++) t.plaat({ x: x0 + (i % kolommen + 0.5) * s, y: y0 + (Math.floor(i / kolommen) + 0.5) * s, r: s * 0.4, kleur: kleur(i), vorm: SOORTEN[(i * 7) % 4], extra: extra(i) });
    return { svg: t.uit(), h: rijen * s };
  }
  const doek = (svg, h) => { const b = Math.max(120, Math.round(svg.clientWidth)); svg.setAttribute('viewBox', `0 0 ${b} ${h}`); svg.style.height = h + 'px'; return b; };

  function keuze(el, namen, begin, f) {
    el.innerHTML = Object.entries(namen).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
    const zet = k => { [...el.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); f(k); };
    el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) zet(b.dataset.k); }); zet(begin); return zet;
  }
  function schuif(id, toonAls, f) {
    const el = $(id), uit = $('o-' + id), lees = () => { uit.textContent = toonAls(+el.value); };
    el.addEventListener('input', () => { lees(); f(+el.value); }); lees(); return { get v() { return +el.value; } };
  }
  /* een klik op een plaat doet hetzelfde als de knop eronder; de knoppen zijn er voor het toetsenbord */
  const tik = (svg, sleutel, f) => svg.addEventListener('click', e => { const g = e.target.closest(`[data-${sleutel}]`); if (g) f(g.getAttribute(`data-${sleutel}`)); });
  const opnieuw = f => { f(); addEventListener('resize', f); };
  window.T = { K, $, rustig, f1, nl, tekst, toon, verf, tafereel, arm, recht, honderd, SOORTEN, doek, keuze, schuif, tik, opnieuw };
})();
