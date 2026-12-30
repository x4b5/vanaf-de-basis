/* Gereedschap voor de tekeningen: speeltafel met fiches en dobbelstenen. Vaste betekenis van de kleuren:
   rood = raak (het gebeurt echt), wit = niet raak, geel = schijn (toeval dat ergens op lijkt), blauw = jouw gok.
   Elke tekening krijgt de breedte van haar plek op het scherm als maat, zodat tekst overal even groot blijft. */
(function () {
  'use strict';
  const ROOD = '#d3222a', DIEP = '#8f0f1b', WIT = '#ffffff', GEEL = '#ffc928', BLAUW = '#2456d6', INKT = '#17321f', LAKEN = '#dff0cf', RAND = '#8fae7c';
  const $ = id => document.getElementById(id), f1 = n => Number(n.toFixed(1));
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const pct = (p, d = 0) => nl(100 * p, d) + '%';
  // '1 op 342 miljoen': grote getallen in woorden
  const eenOp = x => '1 op ' + (x >= 1e9 ? nl(x / 1e9, x < 1e10 ? 1 : 0) + ' miljard' : x >= 1e6 ? nl(x / 1e6, x < 1e7 ? 1 : 0) + ' miljoen' : nl(x, x < 10 && x % 1 ? 1 : 0));
  const chip = (x, y, r, soort = 'wit') => {
    const vul = { wit: WIT, rood: ROOD, geel: GEEL, blauw: BLAUW, open: WIT, diep: DIEP }[soort], lijn = { wit: RAND, rood: DIEP, geel: INKT, blauw: '#123a9c', open: ROOD, diep: '#5a0710' }[soort];
    return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}" stroke="${lijn}" stroke-width="${soort === 'open' ? Math.max(1.6, r / 3).toFixed(1) : r < 5 ? 0.8 : 1.4}"/>` +
      (r >= 9 && soort !== 'open' ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.68)}" fill="none" stroke="${soort === 'wit' ? RAND : soort === 'geel' ? INKT : WIT}" stroke-width="${f1(r * 0.13)}" stroke-dasharray="${f1(r * 0.36)} ${f1(r * 0.352)}"/>` : '');
  };
  const PIP = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  const steen = (x, y, s, ogen, vul = ROOD, pip = WIT, rand = DIEP) => `<rect x="${f1(x)}" y="${f1(y)}" width="${s}" height="${s}" rx="${f1(s * 0.2)}" fill="${vul}" stroke="${rand}" stroke-width="1.5"/>` +
    PIP[ogen].map(([a, b]) => `<circle cx="${f1(x + s / 2 + a * s * 0.25)}" cy="${f1(y + s / 2 + b * s * 0.25)}" r="${f1(s * 0.092)}" fill="${pip}"/>`).join('');
  const tekst = (x, y, t, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" ${o.anker ? `text-anchor="${o.anker}" ` : ''}style="font-size:${o.maat || 15}px;font-weight:${o.vet ? 600 : 400}${o.kleur ? ';fill:' + o.kleur : ''}">${t}</text>`;
  const lijn = (x1, y1, x2, y2, kleur = INKT, dik = 1.5, streep = '') => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${kleur}" stroke-width="${dik}"${streep ? ` stroke-dasharray="${streep}"` : ''}/>`;
  const vak = (x, y, b, h, vul, r = 0) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(Math.max(0, h))}" rx="${r}" fill="${vul}"/>`;

  // zet(svg, tekenfunctie): roept de functie aan met de breedte, nu en bij elke verandering van het scherm
  const alles = [];
  function zet(id, f) {
    const svg = $(id);
    const teken = () => { const b = Math.round(svg.getBoundingClientRect().width); if (!b) return; const uit = f(b); svg.setAttribute('viewBox', `0 0 ${b} ${uit.h}`); svg.setAttribute('height', uit.h); svg.innerHTML = vak(0, 0, b, uit.h, LAKEN, 14) + uit.s; };
    alles.push(teken); teken(); return teken;
  }
  let wacht = 0; addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => alles.forEach(t => t())); });
  // schuif('n', v => tekst, bijwerken): koppelt een schuif aan zijn getal
  function schuif(id, toon, na) {
    const s = $(id), o = $('o-' + id), bij = () => { const t = toon(+s.value); o.textContent = t; s.setAttribute('aria-valuetext', t); };
    s.addEventListener('input', () => { bij(); na(); }); bij();
    return { get v() { return +s.value; }, zet(v) { s.value = v; bij(); } };
  }
  const reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  window.T = { ROOD, DIEP, WIT, GEEL, BLAUW, INKT, LAKEN, RAND, $, f1, nl, pct, eenOp, chip, steen, tekst, lijn, vak, zet, schuif, reeks };
})();
