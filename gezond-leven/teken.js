/* Tekengereedschap: beeldstatistiek zoals Otto Neurath en Gerd Arntz die maakten. Eén poppetje staat altijd voor evenveel mensen,
   en een groter getal is een langere rij, nooit een groter poppetje. Vlakke kleuren zonder omtrek. Elke gewoonte heeft één kleur. */
(function () {
  'use strict';
  const { f1, reeks } = window.Helder;
  const C = {
    inkt: '#1d2b45', wit: '#ffffff', grond: '#fff6dd', bleek: '#ecdfbd', stil: '#d9c996', lijn: '#8b7f5e',
    roken: '#56606e', bewegen: '#1f8a5b', voeding: '#e07b12', alcohol: '#8a2f6b', rust: '#2f74c0', bloeddruk: '#c8281e', lucht: '#7a8f2a', pil: '#0f8f93', geld: '#a0672a', huid: '#e8b48c', bus: '#c8281e', busD: '#8f1810'
  };
  const $ = id => document.getElementById(id);
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const vak = (x, y, b, h, vul, r = 0, meer = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(Math.max(0, h))}" rx="${r}" fill="${vul}" ${meer}/>`;
  const rond = (x, y, r, vul, meer = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}" ${meer}/>`;
  const vlek = (d, vul, meer = '') => `<path d="${d}" fill="${vul}" ${meer}/>`;
  const streek = (d, kleur = C.inkt, dik = 3, meer = '') => `<path d="${d}" fill="none" stroke="${kleur}" stroke-width="${dik}" stroke-linecap="round" stroke-linejoin="round" ${meer}/>`;
  const tekst = (x, y, t, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" ${o.licht ? 'class="licht" ' : ''}${o.anker ? `text-anchor="${o.anker}" ` : ''}style="font-size:${o.maat || 15}px;font-weight:${o.vet ? 600 : 400}">${t}</text>`;

  /* Het poppetje: 10 breed en 26 hoog, met de voeten op y. Wie er niet meer is, wordt een lichte omtrek. */
  const LIJF = 'M-3.6 -18.4H3.6Q5 -18.4 5 -17V-9H3.3V0H.45V-8H-.45V0H-3.3V-9H-5V-17Q-5 -18.4 -3.6 -18.4Z';
  const mens = (x, y, h, kleur, soort = '') => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(h / 26).toFixed(3)})">` + (soort === 'weg'
    ? `<circle cx="0" cy="-22.6" r="3" fill="none" stroke="${C.stil}" stroke-width="1"/><path d="${LIJF}" fill="none" stroke="${C.stil}" stroke-width="1"/>`
    : `<circle cx="0" cy="-22.6" r="3.4" fill="${kleur}"/><path d="${LIJF}" fill="${kleur}"/>` + (soort === 'gestopt' ? '<path d="M-5 -13.5L5 -17.5V-14.5L-5 -10.5Z" fill="#fff"/>' : '')) + '</g>';

  // zet(id, tekenfunctie): de functie krijgt de breedte op het scherm en geeft { s, h }. Tekent opnieuw als het scherm verandert.
  const alles = [];
  function zet(id, f) {
    const svg = $(id);
    const teken = () => { const b = Math.round(svg.getBoundingClientRect().width); if (!b) return; const uit = f(b), w = uit.b || b; svg.setAttribute('viewBox', `0 0 ${w} ${f1(uit.h)}`); svg.innerHTML = vak(0, 0, w, uit.h, C.grond) + uit.s; };
    alles.push(teken); teken(); return teken;
  }
  let wacht = 0; addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => alles.forEach(t => t())); });
  function schuif(id, toon, na) {
    const s = $(id), o = $('o-' + id), bij = () => { const t = toon(+s.value); o.textContent = t; s.setAttribute('aria-valuetext', t); };
    s.addEventListener('input', () => { bij(); na(); }); bij();
    return { get v() { return +s.value; } };
  }
  // één knop tegelijk aan binnen een groep: keuze('data-iets', waarde => ...)
  function keuze(attr, na) {
    const knoppen = [...document.querySelectorAll(`[${attr}]`)];
    const zetAan = w => { knoppen.forEach(k => k.setAttribute('aria-pressed', k.getAttribute(attr) === w)); na(w); };
    knoppen.forEach(k => k.addEventListener('click', () => zetAan(k.getAttribute(attr)))); return zetAan;
  }
  window.T = { C, $, nl, f1, reeks, vak, rond, vlek, streek, tekst, mens, zet, schuif, keuze };
})();
