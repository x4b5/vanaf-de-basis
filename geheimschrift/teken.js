/* Gereedschap voor de tekeningen: letters op strookjes. Vaste betekenis van de kleuren:
   blauw = leesbaar, oranje = geheim, geel = sleutel, groen = gekraakt of herkend, rood = kan niet.
   Elke tekening krijgt de breedte van haar plek op het scherm als maat, zodat tekst overal even groot blijft. */
(function () {
  'use strict';
  const KLAAR = '#cfe0ff', BLAUW = '#1d57c9', GEHEIM = '#ffc9a8', ORANJE = '#d9480f', SLEUTEL = '#ffd23a', GOED = '#a9e3bd', GROEN = '#157a43', ROOD = '#d3202a', INKT = '#1b2333', GRIJS = '#c9cbb0', VEL = '#f3f3dc', WIT = '#ffffff';
  const $ = id => document.getElementById(id), f1 = n => Number(n.toFixed(1)), L = i => String.fromCharCode(65 + i);
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const tekst = (x, y, t, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" ${o.anker ? `text-anchor="${o.anker}" ` : ''}style="font-size:${o.maat || 15}px;font-weight:${o.vet ? 700 : 400}${o.mono ? ';font-family:var(--titel)' : ''}">${t}</text>`;
  const lijn = (x1, y1, x2, y2, kleur = INKT, dik = 1.5, streep = '') => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${kleur}" stroke-width="${dik}"${streep ? ` stroke-dasharray="${streep}"` : ''} stroke-linecap="round"/>`;
  const vak = (x, y, b, h, vul, r = 0, rand = 0) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(Math.max(0, h))}" rx="${r}" fill="${vul}"${rand ? ` stroke="${INKT}" stroke-width="${rand}"` : ''}/>`;
  const rond = (x, y, r, vul, rand = 2) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}" stroke="${INKT}" stroke-width="${rand}"/>`;
  // zet(svg, tekenfunctie): roept de functie aan met de breedte, nu en bij elke verandering van het scherm
  const alles = [];
  function zet(id, f, vel = VEL) {
    const svg = $(id);
    const teken = () => { const b = Math.round(svg.getBoundingClientRect().width); if (!b) return; const uit = f(b); svg.setAttribute('viewBox', `0 0 ${b} ${uit.h}`); svg.setAttribute('height', uit.h); svg.innerHTML = (vel ? vak(0, 0, b, uit.h, vel, 10) : '') + uit.s; };
    alles.push(teken); teken(); return teken;
  }
  let wacht = 0; addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => alles.forEach(t => t())); });
  function schuif(id, toon, na) {
    const s = $(id), o = $('o-' + id), bij = () => { const t = toon(+s.value); o.textContent = t; s.setAttribute('aria-valuetext', t); };
    s.addEventListener('input', () => { bij(); na(); }); bij();
    return { get v() { return +s.value; }, zet(v) { s.value = v; bij(); } };
  }
  // keuze('naam', fn): een rij knoppen met data-naam, waarvan er een ingedrukt is
  function keuze(naam, na) {
    const k = [...document.querySelectorAll(`[data-${naam}]`)];
    k.forEach(b => b.addEventListener('click', () => { k.forEach(x => x.setAttribute('aria-pressed', x === b)); na(b.dataset[naam]); }));
  }
  // strook(element, 'TEKST MET SPATIES', soort)
  function strook(id, t, soort) { const e = typeof id === 'string' ? $(id) : id; e.className = 'strook ' + soort; e.setAttribute('role', 'img'); e.setAttribute('aria-label', t || 'leeg'); e.innerHTML = Array.from(t, c => c === ' ' ? '<span class="spatie"></span>' : `<span>${c}</span>`).join(''); }
  // loop een generator af in stukjes, zodat de pagina blijft reageren
  function loop(gen, onderweg, klaar) {
    let stop = false, laatst;
    (function verder() { if (stop) return; const t = performance.now(); let r; do { r = gen.next(); if (!r.done) laatst = r.value; } while (!r.done && performance.now() - t < 30); if (r.done) klaar(laatst); else { onderweg(laatst); setTimeout(verder); } })();
    return () => { stop = true; };
  }
  window.T = { KLAAR, BLAUW, GEHEIM, ORANJE, SLEUTEL, GOED, GROEN, ROOD, INKT, GRIJS, VEL, WIT, $, f1, L, nl, tekst, lijn, vak, rond, zet, schuif, keuze, strook, loop };
})();
