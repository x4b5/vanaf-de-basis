/* Tekengereedschap van de pagina over sociale dilemma's. De stijl: pionnen op een bord.
   Kleuren en vormen betekenen overal hetzelfde:
     blauw, ronde schouders = houdt zich in, doet mee     rood, spitse driehoek = pakt zijn kans
     geel                   = jij                          groen = wat je samen hebt
   Tekeningen liggen altijd op een licht vlak, dus hier staan vaste kleuren. */
(function () {
  'use strict';
  const K = { inkt: '#2b1233', blauw: '#1f6fd1', rood: '#d93a25', geel: '#ffd23f', groen: '#4f9a2c', gras: '#d6efbd', bleek: '#ece6ee', grijs: '#a79bab', wit: '#ffffff' };
  const $ = id => document.getElementById(id), rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f1 = n => Number(n.toFixed(1)), nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: 0, maximumFractionDigits: d });
  const pad = (d, vul = 'none', dik = 0, lijn = K.inkt, extra = '') => `<path d="${d}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${extra}/>`;
  const streep = (x1, y1, x2, y2, dik = 3, lijn = K.inkt, extra = '') => pad(`M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`, 'none', dik, lijn, extra);
  const rond = (x, y, r, vul, dik = 0, lijn = K.inkt, extra = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}"` : ''} ${extra}/>`;
  const vak = (x, y, b, h, vul, r = 0, dik = 0, lijn = K.inkt, extra = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(Math.max(0, h))}" rx="${r}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}"` : ''} ${extra}/>`;
  const tekst = (x, y, t, { maat = 16, aan = 'middle', vet = 400, kleur = '' } = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${aan}" style="font-size:${f1(maat)}px;font-weight:${vet}${kleur ? `;fill:${kleur}` : ''}">${t}</text>`;
  /* een tekening op ware grootte: 1 punt is 1 pixel */
  const doek = (svg, h) => { const b = Math.max(120, Math.round(svg.clientWidth)); svg.setAttribute('viewBox', `0 0 ${b} ${h}`); svg.style.height = h + 'px'; return b; };

  /* een pion: x midden, y voet, s hoogte; pakt = spitse rode vorm, anders blauw en rond */
  const pion = (x, y, s, pakt, jij) => {
    const r = s * 0.17, kop = y - s + r, l = Math.max(1.5, s * 0.045), h = pakt
      ? `M${f1(x)} ${f1(kop + r * 0.5)}L${f1(x + s * 0.33)} ${f1(y)}H${f1(x - s * 0.33)}Z`
      : `M${f1(x - s * 0.28)} ${f1(y)}V${f1(y - s * 0.34)}A${f1(s * 0.28)} ${f1(s * 0.28)} 0 0 1 ${f1(x + s * 0.28)} ${f1(y - s * 0.34)}V${f1(y)}Z`;
    const kleur = pakt ? K.rood : K.blauw;
    return `<g>${pad(h, kleur, jij ? l * 1.6 : 0)}${rond(x, kop, r, jij ? K.geel : kleur, jij ? l * 1.6 : 0)}</g>`;
  };

  function keuze(el, namen, begin, f) {
    el.innerHTML = Object.entries(namen).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
    const zet = k => { [...el.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); f(k); };
    el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) zet(b.dataset.k); }); zet(begin); return zet;
  }
  function schuif(id, toon, f) {
    const el = $(id), uit = $('o-' + id), lees = () => { uit.textContent = toon(+el.value); return +el.value; };
    el.addEventListener('input', () => { lees(); f(+el.value); }); lees(); return { get v() { return +el.value; }, zet(v) { el.value = v; lees(); } };
  }
  /* klikken en toetsen op onderdelen van een tekening met data-…; na het tekenen blijft de focus staan */
  function tik(svg, sleutel, f) {
    const doe = e => { const g = e.target.closest(`[data-${sleutel}]`); if (!g) return; const w = g.getAttribute(`data-${sleutel}`), had = document.activeElement === g; e.preventDefault(); f(w); if (had) svg.querySelector(`[data-${sleutel}="${w}"]`)?.focus(); };
    svg.addEventListener('click', doe); svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') doe(e); });
  }
  const opnieuw = f => { f(); addEventListener('resize', f); };
  window.T = { K, $, rustig, f1, nl, pad, streep, rond, vak, tekst, doek, pion, keuze, schuif, tik, opnieuw };
})();
