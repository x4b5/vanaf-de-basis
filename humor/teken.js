/* Gereedschap voor de tekeningen. Vaste betekenis van de kleuren:
   blauw = wat je verwacht of wat in orde is, rood = de draai of wat mis is, geel = waar gelachen wordt, bleek = de rest.
   Elke tekening krijgt de breedte van haar plek op het scherm als maat, zodat tekst overal even groot blijft. */
(function () {
  'use strict';
  const BLAUW = '#2f6bff', ROOD = '#ef2b41', GEEL = '#ffe600', INKT = '#1b1464', KAART = '#fff9d6', BLEEK = '#e9e2b8', WIT = '#ffffff', WATER = '#bcd6ff', HUID = '#f6cfae';
  const $ = id => document.getElementById(id), f1 = n => Number(n.toFixed(1));
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const vak = (x, y, b, h, vul, r = 0, extra = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(Math.max(0, h))}" rx="${r}" fill="${vul}" ${extra}/>`;
  const rond = (x, y, r, vul, extra = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}" ${extra}/>`;
  const lijn = (x1, y1, x2, y2, kleur = INKT, dik = 1.5, streep = '') => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${kleur}" stroke-width="${dik}" stroke-linecap="round"${streep ? ` stroke-dasharray="${streep}"` : ''}/>`;
  const pad = (d, vul = 'none', extra = '') => `<path d="${d}" fill="${vul}" ${extra}/>`;
  const tekst = (x, y, t, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" ${o.anker ? `text-anchor="${o.anker}" ` : ''}style="font-size:${o.maat || 15}px;font-weight:${o.vet ? 600 : 400}${o.kleur ? ';fill:' + o.kleur : ''}${o.door ? ';text-decoration:line-through' : ''}${o.titel ? ';font-family:var(--titel);font-weight:400' : ''}">${t}</text>`;
  // tekst die binnen een breedte moet passen, wordt over regels verdeeld
  const regels = (t, breed, maat = 15, vet = 400) => { const uit = ['']; t.split(' ').forEach(w => { const p = uit[uit.length - 1]; if (p && Helder.wijd(p + ' ' + w, vet) * maat > breed) uit.push(w); else uit[uit.length - 1] = p ? p + ' ' + w : w; }); return uit; };
  // een tekstballon met een punt naar (px, py)
  const ballon = (x, y, b, t, px, py, vul = WIT) => { const r = regels(t, b - 28, 15, 600), h = r.length * 21 + 20, onder = py > y + h, m = Math.max(x + 26, Math.min(x + b - 26, px)), k = onder ? y + h - 2 : y + 2;
    return { h, s: vak(x, y, b, h, vul, 14, `stroke="${INKT}" stroke-width="2.5"`) + pad(`M${f1(m - 9)} ${f1(k)}L${f1(px)} ${f1(py)}L${f1(m + 9)} ${f1(k)}Z`, vul, `stroke="${INKT}" stroke-width="2.5" stroke-linejoin="round"`) + vak(m - 10, onder ? k - 5 : k - 1, 20, 6, vul) + r.map((q, i) => tekst(x + 14, y + 26 + i * 21, q, { vet: true })).join('') }; };

  const vis = (x, y, s, kleur, naar = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s * 10) / 1000 * naar} ${f1(s * 10) / 1000})">` + pad('M-46 0L-86 -30Q-76 0 -86 30Z', kleur) + pad('M-10 -30Q8 -56 26 -26Z', kleur) + `<ellipse rx="56" ry="35" fill="${kleur}"/>` + rond(28, -9, 11, WIT) + rond(31, -9, 5.500, INKT) + pad('M36 12Q46 16 53 9', 'none', `stroke="${INKT}" stroke-width="4" stroke-linecap="round"`) + pad('M-12 -4Q-28 14 -6 18Z', INKT, 'opacity=".25"') + '</g>';
  const soldaat = (x, y, s) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s / 100})">` + pad('M-44 84Q-44 38 0 38T44 84Z', '#7d8a63') + rond(0, 8, 30, HUID) + pad('M-38 2Q-38 -40 0 -40T38 2Z', '#5f6d49') + vak(-42, -1, 84, 8, '#5f6d49', 4) + rond(-11, 14, 3.5, INKT) + rond(11, 14, 3.5, INKT) + pad('M-9 26H9', 'none', `stroke="${INKT}" stroke-width="3.500" stroke-linecap="round"`) + '</g>';

  // twee werelden: een vissenbak en een legertank, in een vlak van b breed en h hoog
  function wereld(soort, wie, x, y, b, h) {
    const u = Math.min(b / 300, h / 210), mx = x + b / 2, g = (a, c, s) => `<g transform="translate(${f1(a)} ${f1(c)}) scale(${u.toFixed(3)})">${s}</g>`, vv = wie === 'vissen';
    if (soort === 'water') return g(mx, y + h, vak(-150, -14, 300, 14, BLEEK, 3) + vak(-120, -166, 240, 152, WIT, 6, `stroke="${INKT}" stroke-width="5"`) + vak(-117, -142, 234, 125, WATER) + pad('M-117 -17V-32Q-60 -44 0 -32T117 -34V-17Z', '#e3c88f') + reeks(3, i => pad(`M${82 + i * 11} -32q-12 -24 0 -46t0 ${-22 - i * 7}`, 'none', 'stroke="#58b368" stroke-width="6" stroke-linecap="round"')).join('') + (vv ? vis(-48, -86, 72, BLAUW) + vis(40, -66, 60, '#6d97ff', -1) : soldaat(-46, -92, 84) + soldaat(40, -92, 84)) + rond(-4, -112, 4, WIT) + rond(4, -126, 3, WIT));
    return g(mx, y + h, vak(-150, -8, 300, 8, BLEEK, 3) + (vv ? vis(-36, -146, 48, BLAUW, -1) + vis(28, -146, 48, '#6d97ff') : soldaat(-34, -154, 62) + soldaat(24, -154, 62)) + vak(52, -118, 98, 13, ROOD, 4) + vak(138, -122, 12, 21, ROOD, 3) + pad('M-66 -88L-52 -128H42L64 -88Z', ROOD) + pad('M-128 -56L-104 -90H104L132 -56Z', '#c81e33') + vak(-138, -58, 276, 50, INKT, 25) + reeks(5, i => rond(-104 + i * 52, -33, 16, BLEEK) + rond(-104 + i * 52, -33, 5, INKT)).join('') + vak(-124, -80, 26, 10, GEEL, 3));
  }

  const alles = [];
  function zet(id, f) {
    const svg = $(id);
    const teken = () => { const b = Math.round(svg.getBoundingClientRect().width); if (!b) return; const uit = f(b); svg.setAttribute('viewBox', `0 0 ${b} ${f1(uit.h)}`); svg.setAttribute('height', f1(uit.h)); svg.innerHTML = vak(0, 0, b, uit.h, KAART, 14) + uit.s; };
    alles.push(teken); teken(); return teken;
  }
  let wacht = 0; addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => alles.forEach(t => t())); });
  function schuif(id, toon, na) {
    const s = $(id), o = $('o-' + id), bij = () => { const t = toon(+s.value); o.textContent = t; s.setAttribute('aria-valuetext', t); };
    s.addEventListener('input', () => { bij(); na(); }); bij();
    return { get v() { return +s.value; }, zet(v) { s.value = v; bij(); } };
  }
  // keuzeknoppen: precies één is ingedrukt; de HTML zegt welke het eerst is
  function keuze(naam, na) {
    const k = [...document.querySelectorAll(`[data-${naam}]`)], w = { v: k.find(q => q.getAttribute('aria-pressed') === 'true')?.dataset[naam] };
    w.zet = v => { w.v = v; k.forEach(q => q.setAttribute('aria-pressed', q.dataset[naam] === v)); };
    k.forEach(q => q.addEventListener('click', () => { w.zet(q.dataset[naam]); na(w.v); }));
    return w;
  }
  window.T = { BLAUW, ROOD, GEEL, INKT, KAART, BLEEK, WIT, WATER, HUID, $, f1, nl, reeks, vak, rond, lijn, pad, tekst, regels, ballon, vis, soldaat, wereld, zet, schuif, keuze };
})();
