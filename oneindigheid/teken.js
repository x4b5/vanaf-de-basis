/* Tekengereedschap van de pagina over oneindigheid. De stijl: een hotel uit de jaren dertig. Boogdeuren, tapijtrood, koper en turkoois.
   Kleuren betekenen overal hetzelfde:
     rood     = wie er al was, het gewone tellen 1, 2, 3      goud  = wie erbij komt, de partner in een paar
     turkoois = kamers, plekken in een lijst                  paars = wat in geen enkele lijst past
   Tekeningen liggen altijd op een licht vlak, dus hier staan vaste kleuren. */
(function () {
  'use strict';
  const K = { inkt: '#3b0d24', rood: '#c4244c', goud: '#f8b62d', deur: '#2a9490', bleek: '#dcf2ef', paars: '#6b3fd4', grijs: '#a99aa2', licht: '#efe7ea', wit: '#ffffff' };
  const $ = id => document.getElementById(id), rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f1 = n => Number(n.toFixed(1)), getal = (n, d = 0) => n.toLocaleString('nl-NL', { maximumFractionDigits: d });

  const pad = (d, vul = 'none', dik = 0, lijn = K.inkt, extra = '') => `<path d="${d}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${extra}/>`;
  const streep = (x1, y1, x2, y2, dik = 3, lijn = K.inkt, extra = '') => pad(`M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`, 'none', dik, lijn, extra);
  const rond = (x, y, r, vul, dik = 0, lijn = K.inkt, extra = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}"` : ''} ${extra}/>`;
  const vak = (x, y, b, h, vul, r = 0, dik = 0, lijn = K.inkt, extra = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(h)}" rx="${r}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}"` : ''} ${extra}/>`;
  const tekst = (x, y, t, { maat = 16, aan = 'middle', vet = 400, kleur = '' } = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${aan}" style="font-size:${f1(maat)}px;font-weight:${vet}${kleur ? `;fill:${kleur}` : ''}">${t}</text>`;
  /* een tekening op ware grootte: 1 punt is 1 pixel */
  const doek = (svg, h) => { const b = Math.max(120, Math.round(svg.clientWidth)); svg.setAttribute('viewBox', `0 0 ${b} ${h}`); svg.style.height = h + 'px'; return b; };

  /* een boogdeur, onderkant op y; open laat de verlichte kamer zien */
  const boog = (x, y, b, h) => `M${f1(x)} ${f1(y)}V${f1(y - h + b / 2)}A${f1(b / 2)} ${f1(b / 2)} 0 0 1 ${f1(x + b)} ${f1(y - h + b / 2)}V${f1(y)}Z`;
  const kamer = (x, y, b, h, leeg) => pad(boog(x, y, b, h), leeg ? K.wit : K.bleek, b > 24 ? 3 : 1.5, leeg ? K.grijs : K.deur, leeg ? 'stroke-dasharray="4 5"' : '');
  /* een gast: een figuur zonder gezicht, met een nummer op de borst; x midden, y voeten, s hoogte */
  const gast = (x, y, s, kleur, naam = '') => `<g>${pad(`M${f1(x - s * 0.27)} ${f1(y)}V${f1(y - s * 0.38)}A${f1(s * 0.27)} ${f1(s * 0.27)} 0 0 1 ${f1(x + s * 0.27)} ${f1(y - s * 0.38)}V${f1(y)}Z`, kleur)}${rond(x, y - s * 0.82, s * 0.17, kleur)}${naam !== '' && s > 30 ? tekst(x, y - s * 0.16, naam, { maat: Math.min(17, s * (String(naam).length > 4 ? 0.17 : String(naam).length > 2 ? 0.21 : 0.29)), vet: 600, kleur: kleur === K.goud ? K.inkt : '#fff' }) : ''}</g>`;

  /* een rij knoppen waarvan er één gekozen is */
  function keuze(el, namen, begin, f) {
    el.innerHTML = Object.entries(namen).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
    const zet = k => { [...el.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); f(k); };
    el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) zet(b.dataset.k); }); zet(begin);
  }
  /* klikken en toetsen op onderdelen van een tekening met data-…; na het tekenen blijft de focus staan */
  function tik(svg, sleutel, f) {
    const doe = e => { const g = e.target.closest(`[data-${sleutel}]`); if (!g) return; const w = g.getAttribute(`data-${sleutel}`), had = document.activeElement === g; e.preventDefault(); f(w); if (had) svg.querySelector(`[data-${sleutel}="${w}"]`)?.focus(); };
    svg.addEventListener('click', doe); svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') doe(e); });
  }
  const opnieuw = f => { f(); addEventListener('resize', f); };

  window.T = { K, $, rustig, f1, getal, pad, streep, rond, vak, tekst, doek, boog, kamer, gast, keuze, tik, opnieuw };
})();
