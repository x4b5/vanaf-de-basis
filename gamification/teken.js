/* Gereedschap voor de tekeningen: een spaarkaart met zegels. Vaste betekenis van de kleuren:
   goud = beloning (punten, sterren, vangst), blauw = wat je echt doet of leert, rood = wat het kost of kapotmaakt, bleek = de rest.
   Elke tekening krijgt de breedte van haar plek op het scherm als maat, zodat tekst overal even groot blijft. */
(function () {
  'use strict';
  const GOUD = '#ffcf2e', BLAUW = '#1f5fe0', ROOD = '#d92546', INKT = '#170f3d', KAART = '#f1edff', RAND = '#a99bd6', BLEEK = '#d8cff5', WIT = '#ffffff';
  const $ = id => document.getElementById(id), f1 = n => Number(n.toFixed(1));
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const vak = (x, y, b, h, vul, r = 0, extra = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(Math.max(0, h))}" rx="${r}" fill="${vul}" ${extra}/>`;
  const rond = (x, y, r, vul, extra = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}" ${extra}/>`;
  const lijn = (x1, y1, x2, y2, kleur = INKT, dik = 1.5, streep = '') => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${kleur}" stroke-width="${dik}" stroke-linecap="round"${streep ? ` stroke-dasharray="${streep}"` : ''}/>`;
  const tekst = (x, y, t, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" ${o.anker ? `text-anchor="${o.anker}" ` : ''}style="font-size:${o.maat || 15}px;font-weight:${o.vet ? 600 : 400}${o.kleur ? ';fill:' + o.kleur : ''}${o.titel ? ';font-family:var(--titel);font-weight:400' : ''}">${t}</text>`;
  const ster = (x, y, r, vul = GOUD, rand = INKT) => `<path d="M${reeks(10, i => { const s = i % 2 ? r * 0.45 : r, a = -Math.PI / 2 + i * Math.PI / 5; return f1(x + s * Math.cos(a)) + ' ' + f1(y + s * Math.sin(a)); }).join('L')}Z" fill="${vul}" stroke="${rand}" stroke-width="${f1(Math.max(1, r * 0.1))}" stroke-linejoin="round"/>`;
  // een zegel met tandjes: de rand is een stippellijn in de kleur van de ondergrond
  const zegel = (x, y, b, h, vul, grond = KAART) => { const n = Math.round(2 * (b + h) / 9), stap = 2 * (b + h) / n; return vak(x, y, b, h, vul) + `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(b)}" height="${f1(h)}" fill="none" stroke="${grond}" stroke-width="4.6" stroke-linecap="round" stroke-dasharray="0 ${stap.toFixed(3)}"/>`; };
  const pop = (x, y, s, kleur) => rond(x, y - s * 0.72, s * 0.26, kleur) + `<path d="M${f1(x - s * 0.36)} ${f1(y)}Q${f1(x - s * 0.36)} ${f1(y - s * 0.44)} ${f1(x)} ${f1(y - s * 0.44)}T${f1(x + s * 0.36)} ${f1(y)}Z" fill="${kleur}"/>`;

  const alles = [];
  function zet(id, f) {
    const svg = $(id);
    const teken = () => { const b = Math.round(svg.getBoundingClientRect().width); if (!b) return; const uit = f(b); svg.setAttribute('viewBox', `0 0 ${b} ${uit.h}`); svg.setAttribute('height', uit.h); svg.innerHTML = vak(0, 0, b, uit.h, KAART, 14) + uit.s; };
    alles.push(teken); teken(); return teken;
  }
  let wacht = 0; addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => alles.forEach(t => t())); });
  function schuif(id, toon, na) {
    const s = $(id), o = $('o-' + id), bij = () => { const t = toon(+s.value); o.textContent = t; s.setAttribute('aria-valuetext', t); };
    s.addEventListener('input', () => { bij(); na(); }); bij();
    return { get v() { return +s.value; }, zet(v) { s.value = v; bij(); } };
  }
  // keuzeknoppen: precies één is ingedrukt
  function keuze(naam, na) {
    const k = [...document.querySelectorAll(`[data-${naam}]`)];
    const kies = w => { k.forEach(q => q.setAttribute('aria-pressed', q.dataset[naam] === w)); };
    k.forEach(q => q.addEventListener('click', () => { kies(q.dataset[naam]); na(q.dataset[naam]); }));
    return kies;
  }
  window.G = { GOUD, BLAUW, ROOD, INKT, KAART, RAND, BLEEK, WIT, $, f1, nl, reeks, vak, rond, lijn, tekst, ster, zegel, pop, zet, schuif, keuze };
})();
