/* Gereedschap voor de tekeningen: hoofden van opzij, uitgeknipt, met binnenin wat je van buiten niet ziet.
   Vaste betekenis van de kleuren: blauw = jij, petrol = de anderen, paars = wat de onderzoeker verandert,
   groen = bleef overeind, geel = bleef deels overeind, rood = bleef niet overeind.
   Elke tekening krijgt de breedte van haar plek als maat, zodat tekst overal even groot blijft. */
(function () {
  'use strict';
  const JIJ = '#2f6fde', ANDER = '#16303a', PAARS = '#8347cf', GROEN = '#23894f', GEEL = '#f0b02a', ROOD = '#c9342b', WIT = '#ffffff', VEL = '#f1f4d3', LIJN = '#a9b38a', BLEEK = '#c5d0c4', INKT = '#16303a';
  const $ = id => document.getElementById(id), f1 = n => Number(n.toFixed(1));
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/^-(?=[0,]+$)/, '').replace('-', '−');
  const reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  // een hoofd van opzij, kijkt naar rechts, in een vak van 100 × 120
  const HOOFD = 'M16 120C20 106 19 96 13 86 1 68 2 36 20 18 40-2 74 0 86 22c5 9 4 17 5 24 1 6 8 14 9 19 1 4-7 4-8 7-1 3 3 5 1 8-1 2-3 2-3 4 0 3 1 4 0 8-2 8-13 8-24 7-2 6-1 14 3 21z';
  const hoofd = (x, y, h, vul, extra = '') => `<path d="${HOOFD}" transform="translate(${f1(x)} ${f1(y)}) scale(${(h / 120).toFixed(3)})" fill="${vul}" ${extra}/>`;
  const tekst = (x, y, t, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" ${o.anker ? `text-anchor="${o.anker}" ` : ''}style="font-size:${o.maat || 15}px;font-weight:${o.vet ? 600 : 400}${o.kleur ? ';fill:' + o.kleur : ''}${o.titel ? ';font-family:var(--titel)' : ''}">${t}</text>`;
  const lijn = (x1, y1, x2, y2, kleur = INKT, dik = 1.5, streep = '') => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${kleur}" stroke-width="${dik}"${streep ? ` stroke-dasharray="${streep}"` : ''} stroke-linecap="round"/>`;
  const vak = (x, y, b, h, vul, r = 0, extra = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(Math.max(0, h))}" rx="${r}" fill="${vul}" ${extra}/>`;
  const rond = (x, y, r, vul, extra = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}" ${extra}/>`;

  const alles = [];
  function zet(id, f) {
    const svg = $(id);
    const teken = () => { const b = Math.round(svg.getBoundingClientRect().width); if (!b) return; const uit = f(b); svg.setAttribute('viewBox', `0 0 ${b} ${uit.h}`); svg.setAttribute('height', uit.h); svg.innerHTML = vak(0, 0, b, uit.h, uit.vel || VEL, 14) + uit.s; };
    alles.push(teken); teken(); return teken;
  }
  let wacht = 0; addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => alles.forEach(t => t())); });
  // koppelt een schuif aan zijn getal
  function schuif(id, toon, na) {
    const s = $(id), o = $('o-' + id), bij = () => { const t = toon(+s.value); o.textContent = t; s.setAttribute('aria-valuetext', t); };
    s.addEventListener('input', () => { bij(); na(); }); bij();
    return { get v() { return +s.value; }, zet(v) { s.value = v; bij(); } };
  }
  // een rij knoppen waarvan er één is ingedrukt
  function keuze(naam, na) {
    const k = [...document.querySelectorAll(`[data-${naam}]`)];
    k.forEach(b => b.addEventListener('click', () => { k.forEach(q => q.setAttribute('aria-pressed', q === b)); na(b.dataset[naam]); }));
  }
  // het dossier: elk proefje legt hier zijn uitslag neer, slot.js zet ze onder elkaar
  const dossier = {}; const noteer = (naam, waarde) => { dossier[naam] = waarde; dispatchEvent(new Event('dossier')); };
  // tijdstip waarop een verandering echt op het scherm staat
  const naBeeld = f => requestAnimationFrame(() => requestAnimationFrame(t => f(Math.max(t, 0))));
  window.T = { JIJ, ANDER, PAARS, GROEN, GEEL, ROOD, WIT, VEL, LIJN, BLEEK, INKT, $, f1, nl, reeks, hoofd, HOOFD, tekst, lijn, vak, rond, zet, schuif, keuze, dossier, noteer, naBeeld };
})();
