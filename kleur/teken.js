/* Gereedschap voor de tekeningen: verfstalen op neutraal grijs. Grijs, omdat elke andere achtergrond de kleur ernaast verandert.
   Vaste kleuren: rood, groen en blauw zijn de drie soorten kegels (L, M en S). Alles wat verder kleur heeft, is een kleur om naar te kijken.
   Elke tekening krijgt de breedte van haar plek op het scherm als maat, zodat tekst overal even groot blijft. */
(function () {
  'use strict';
  const L = '#d92b2b', M = '#168a4a', S = '#2f55dd', INKT = '#241432', GRIJS = '#e9e9e9', MIDDEN = '#b9b9b9', WIT = '#ffffff';
  const $ = id => document.getElementById(id), f1 = n => Number(n.toFixed(1));
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const tekst = (x, y, t, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" ${o.anker ? `text-anchor="${o.anker}" ` : ''}style="font-size:${o.maat || 15}px;font-weight:${o.vet ? 600 : 400}${o.kleur ? ';fill:' + o.kleur : ''}">${t}</text>`;
  const lijn = (x1, y1, x2, y2, kleur = INKT, dik = 1.5, streep = '') => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${kleur}" stroke-width="${dik}" stroke-linecap="round"${streep ? ` stroke-dasharray="${streep}"` : ''}/>`;
  const vak = (x, y, b, h, vul, r = 0, extra = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(Math.max(0, h))}" rx="${r}" fill="${vul}" ${extra}/>`;
  const rond = (x, y, r, vul, extra = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}" ${extra}/>`;
  const pad = (d, vul = 'none', extra = '') => `<path d="${d}" fill="${vul}" ${extra}/>`;
  const groep = (x, y, s, in_) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})">${in_}</g>`;
  // een verfstaal: kaartje met een kleurvlak en een witte strook met de naam
  const staal = (x, y, b, h, kleur, naam, onder = '') => vak(x, y, b, h, WIT, 6, 'stroke="#cfcfcf"') + `<path d="M${f1(x)} ${f1(y + 6)}a6 6 0 0 1 6 -6h${f1(b - 12)}a6 6 0 0 1 6 6v${f1(h - (onder ? 52 : 34))}h${f1(-b)}z" fill="${kleur}"/>` +
    tekst(x + 10, y + h - (onder ? 28 : 11), naam, { vet: 1, maat: 14.5 }) + (onder ? tekst(x + 10, y + h - 9, onder, { maat: 14.5 }) : '');
  // het spectrum als balk
  let nr = 0;
  function spectrum(x, y, b, h, r = 0, van = 400, tot = 700) {
    const id = 'sp' + (++nr);
    return `<defs><linearGradient id="${id}">${reeks(31, i => `<stop offset="${f1(i / 30 * 100)}%" stop-color="${Reken.zuiver(van + (tot - van) * i / 30)}"/>`).join('')}</linearGradient></defs>` + vak(x, y, b, h, `url(#${id})`, r);
  }
  const kurve = p => 'M' + p.map(([a, b]) => f1(a) + ' ' + f1(b)).join('L');

  // zet(id, tekenfunctie): roept de functie aan met de breedte, nu en bij elke verandering van het scherm
  const alles = [];
  function zet(id, f) {
    const svg = $(id);
    const teken = () => { const b = Math.round(svg.getBoundingClientRect().width); if (!b) return; const uit = f(b); svg.setAttribute('viewBox', `0 0 ${b} ${f1(uit.h)}`); svg.setAttribute('height', f1(uit.h)); svg.innerHTML = vak(0, 0, b, uit.h, uit.grond || GRIJS, 14) + uit.s; };
    alles.push(teken); teken(); return teken;
  }
  let wacht = 0; addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => alles.forEach(t => t())); });
  // schuif('n', v => tekst, bijwerken): koppelt een schuif aan zijn getal
  function schuif(id, toon, na) {
    const s = $(id), o = $('o-' + id), bij = () => { const t = toon(+s.value); o.textContent = t; s.setAttribute('aria-valuetext', t); };
    s.addEventListener('input', () => { bij(); na(); }); bij();
    return { get v() { return +s.value; }, zet(v) { s.value = v; bij(); } };
  }
  // keuze('data-lamp', 'dag', na): een rij knoppen waarvan er één gekozen is
  function keuze(naam, begin, na) {
    const k = [...document.querySelectorAll(`[data-${naam}]`)]; let nu = begin;
    const zetNu = v => { nu = v; k.forEach(b => b.setAttribute('aria-pressed', b.dataset[naam] === v)); };
    k.forEach(b => b.addEventListener('click', () => { zetNu(b.dataset[naam]); na(); })); zetNu(begin);
    return { get v() { return nu; }, zet: zetNu };
  }
  window.T = { L, M, S, INKT, GRIJS, MIDDEN, WIT, $, f1, nl, reeks, tekst, lijn, vak, rond, pad, groep, staal, spectrum, kurve, zet, schuif, keuze };
  window.Uitslag = {};
})();
