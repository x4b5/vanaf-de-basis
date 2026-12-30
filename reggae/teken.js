/* Gereedschap voor alle tekeningen. Elke laag van een riddim heeft op de hele pagina dezelfde kleur en dezelfde plek, zie LAAG.
   riddimbaan: twee maten van links naar rechts, met een rij per laag. stapel: een sound system, waarin elke laag een eigen luidspreker is. */
(function () {
  'use strict';
  const INKT = '#0c2a1c', $ = id => document.getElementById(id), TAU = 2 * Math.PI, stil = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LAAG = { hoog: ['Hihat en rammelaar', '#4bb8f0'], slag: ['Gitaar en piano op “en”', '#ffc400'], orgel: ['Orgel en vulling', '#ff8a1f'], wijs: ['Zang of blazer', '#e85aa8'], trom: ['Trommels', '#2f62e0'], bas: ['Bas', '#e0312b'] };
  const SOORT = { h: 'hoog', H: 'hoog', o: 'hoog', z: 'hoog', g: 'hoog', skank: 'slag', piano: 'slag', banjo: 'slag', synth: 'slag', orgel: 'orgel', gitaar: 'orgel', strijk: 'orgel', demp: 'orgel', bas: 'bas', contrabas: 'bas', rumba: 'bas', digbas: 'bas', sub: 'bas', koper: 'wijs', melodica: 'wijs', fluit: 'wijs', zang: 'wijs', praat: 'wijs' };
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−'), klem = (v, a, z) => Math.max(a, Math.min(z, v));
  function doek(el) { const b = el.clientWidth, h = el.clientHeight, s = Math.min(2, devicePixelRatio || 1); if (el.width !== Math.round(b * s) || el.height !== Math.round(h * s)) { el.width = Math.round(b * s); el.height = Math.round(h * s); } const c = el.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, b, h); return { c, b, h }; }
  const lijn = (c, p, k = INKT, w = 3) => { c.strokeStyle = k; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  const vlak = (c, x, y, b, h, k, r = 4, rand) => { c.fillStyle = k; c.beginPath(); c.roundRect(x, y, Math.max(0, b), Math.max(0, h), Math.max(0, Math.min(r, b / 2, h / 2))); c.fill(); if (rand) { c.strokeStyle = INKT; c.lineWidth = rand; c.stroke(); } };
  const rond = (c, x, y, r, k, rand) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); if (k) { c.fillStyle = k; c.fill(); } if (rand) { c.strokeStyle = INKT; c.lineWidth = rand; c.stroke(); } };
  const tekst = (c, t, x, y, k = INKT, uit = 'left', vet = false, m = 15) => { c.fillStyle = k; c.textAlign = uit; c.font = `${vet ? 600 : 400} ${m}px Inter, "Segoe UI", sans-serif`; c.fillText(t, x, y); };
  const loop = (f, doorgaan) => { let bezig = false; const om = () => { if (!doorgaan()) { bezig = false; f(); return; } f(); requestAnimationFrame(om); }; return () => { if (!bezig) { bezig = true; requestAnimationFrame(om); } }; };

  /* uit een riddim: per laag een lijst van [plek 0..1, lengte 0..1, sterkte, toon] */
  function lagen(r) {
    const heel = 16 * (r.m || 2), uit = {}; Object.keys(LAAG).forEach(k => { uit[k] = []; });
    for (const w in r.d || {}) { const p = r.d[w].replace(/[| ]/g, ''); for (let s = 0; s < heel; s++) { const c = p[s % p.length]; if (c && c !== '.') uit[SOORT[w] || 'trom'].push([s / heel, .55 / heel, c === 'o' && SOORT[w] !== 'hoog' ? .5 : 1, 'kKBm'.includes(w) ? -1 : 1]); } }
    for (const [naam, ns] of r.l || []) if (naam !== 'demp') { const k = SOORT[naam] || 'orgel'; (typeof ns === 'string' ? window.Klank.noten(ns) : ns).forEach(([t, a, d]) => { if (t < heel) uit[k].push([t / heel, d / heel, 1, a[a.length - 1]]); }); }
    return uit;
  }
  const VOLG = ['hoog', 'slag', 'orgel', 'wijs', 'trom', 'bas'];
  /* de baan; optie: smal (geen namen), fase, uit (lagen die zwijgen), maten */
  function riddimbaan(c, x, y, b, h, R, fase = -1, o = {}) {
    const rijen = (o.rijen || VOLG).filter(k => R[k].length || o.alles), kop = o.klein ? 0 : 26, rh = (h - kop) / rijen.length, heel = 16 * (o.maten || 2), S = i => x + b * i / heel;
    vlak(c, x, y, b, h, '#fff', 6); for (let i = 0; i < heel; i += 16) { c.fillStyle = '#fff1a6'; c.fillRect(S(i), y, b / heel * 4, h); }
    for (let i = 0; i <= heel; i += 4) lijn(c, [[S(i), y + kop], [S(i), y + h]], i % 16 ? '#d3e0d8' : INKT, i % 16 ? 1.5 : 2.5);
    if (kop) for (let i = 0; i < heel; i += 4) { tekst(c, String(i / 4 % 4 + 1), S(i) + b / heel * .5 + 1, y + 19, INKT, 'left', i % 16 === 0, 16); if (b / heel > 15) tekst(c, 'en', S(i + 2) + 1, y + 19, '#4c6357', 'left', false, 14); }
    rijen.forEach((k, r) => {
      const y0 = y + kop + r * rh, dof = o.uit && o.uit.includes(k), tn = R[k].map(n => n[3]), laag = Math.min(...tn), hoogst = Math.max(...tn); if (r) lijn(c, [[x, y0], [x + b, y0]], '#e6eee9', 1);
      R[k].forEach(([t, d, v, n]) => { const nu = fase >= 0 && ((fase - t + 1) % 1) < Math.max(d, .02), p = hoogst > laag ? (n - laag) / (hoogst - laag) : .5, dik = k === 'bas' || k === 'wijs' ? rh * .34 : k === 'trom' ? rh * .42 : rh * .56, yy = y0 + rh * .1 + (rh * .8 - dik) * (1 - p), br = k === 'hoog' || k === 'trom' ? Math.max(5, b / heel * .62) : Math.max(5, d * b - 2); vlak(c, x + t * b + 1, yy + dik * (1 - v) / 2, br, dik * v, dof ? '#d7ddd9' : LAAG[k][1], 4, nu && !dof ? 2.5 : 0); });
    });
    if (fase >= 0) { const f = x + fase * b; lijn(c, [[f, y], [f, y + h]], INKT, 2.5); }
    return rijen.map((k, r) => [k, y + kop + (r + .5) * rh, rh]);
  }
  /* hoe hard een laag op dit moment duwt: 1 op de aanslag, daarna zakt het */
  const duw = (ns, fase, duur) => { let m = 0; if (fase < 0) return 0; for (const [t, d, v] of ns) { const s = ((fase - t + 1) % 1) * duur; m = Math.max(m, v * Math.exp(-s / Math.max(.09, d * duur * .45))); } return m; };
  function luidspreker(c, x, y, r, kleur, stoot, dof) { rond(c, x, y, r, '#17382a', 0); rond(c, x, y, r * .9, dof ? '#cfd6d1' : kleur, 0); const q = 1 + stoot * .13; rond(c, x, y, r * .62 * q, dof ? '#e3e8e5' : '#fff'); rond(c, x, y, r * .54 * q, dof ? '#cfd6d1' : kleur); rond(c, x, y, r * .24 * q, INKT); if (stoot > .05) { c.globalAlpha = stoot; c.strokeStyle = '#fff'; c.lineWidth = r * .08; c.beginPath(); c.arc(x, y, r * .42 * q, 0, TAU); c.stroke(); c.globalAlpha = 1; } }
  /* een beschilderde stapel kasten; geeft de vakken terug zodat je erop kunt klikken */
  function stapel(c, x, y, b, h, R, fase, duur, uit = []) {
    const H = [.17, .2, .27, .36], hout = '#17382a', vak = [], kast = (k, X, Y, B, HH, n, vorm) => {
      const dof = uit.includes(k), st = dof ? 0 : duw(R[k], fase, duur); vlak(c, X, Y, B, HH, hout, 5); vlak(c, X + 4, Y + 4, B - 8, HH - 8, dof ? '#8fa197' : '#f7ecc9', 4);
      if (vorm === 'hoorn') { for (let i = 0; i < n; i++) { const w = (B - 24) / n, xx = X + 12 + i * w; vlak(c, xx + 3, Y + 12, w - 6, HH - 24, hout, 5); vlak(c, xx + 3 + w * .12, Y + 12 + (HH - 24) * .16, (w - 6) * (1 - .24), (HH - 24) * .68, dof ? '#cfd6d1' : LAAG[k][1], 4); vlak(c, xx + w * .5 - w * (.13 + st * .1), Y + HH / 2 - HH * (.08 + st * .07), w * (.26 + st * .2), HH * (.16 + st * .14), dof ? '#fff' : '#fff', 3); } }
      else { const w = (B - 14) / n, r = Math.min(w / 2 - 4, HH / 2 - 9); for (let i = 0; i < n; i++) luidspreker(c, X + 7 + (i + .5) * w, Y + HH / 2, r, LAAG[k][1], st, dof); }
      vak.push([k, X, Y, B, HH]);
    };
    let Y = y; const g = 5; kast('hoog', x + b * .14, Y, b * .72, h * H[0] - g, 5); Y += h * H[0]; kast('slag', x + b * .05, Y, b * .45 - g / 2, h * H[1] - g, 2, 'hoorn'); kast('orgel', x + b * .5 + g / 2, Y, b * .45 - g / 2, h * H[1] - g, 2, 'hoorn'); Y += h * H[1]; kast('wijs', x + b * .02, Y, b * .48 - g / 2, h * H[2] - g, 2); kast('trom', x + b * .5 + g / 2, Y, b * .48 - g / 2, h * H[2] - g, 2); Y += h * H[2]; kast('bas', x, Y, b, h * H[3], 2); return vak;
  }
  const legenda = el => { el.innerHTML = VOLG.map(k => `<span><i style="background:${LAAG[k][1]}"></i>${LAAG[k][0]}</span>`).join(''); };
  document.querySelectorAll('[data-legenda]').forEach(legenda);
  window.Teken = { INKT, LAAG, VOLG, $, getal, klem, stil, doek, lijn, vlak, rond, tekst, loop, lagen, riddimbaan, stapel, luidspreker, duw };
})();
