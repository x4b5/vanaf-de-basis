/* Tekengereedschap in de stijl van een uithangbord: vlakke verf op planken. Elke speler heeft overal dezelfde kleur. */
(function () {
  'use strict';
  const INKT = '#20182b', KLEUR = { stem: '#d63f2a', harp: '#17926b', gitaar: '#f0a714', toets: '#8a4fc4', blaas: '#ee6c96', bas: '#2559c9', slag: '#94602f', blauw: '#3f8ff0' }, NAAM = { stem: 'Stem', harp: 'Mondharmonica', gitaar: 'Gitaar', toets: 'Toetsen', blaas: 'Blazers', bas: 'Bas', slag: 'Slagwerk' }, HOUT = ['#f7e8cf', '#f1dfc1'], $ = id => document.getElementById(id);
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−'), stil = matchMedia('(prefers-reduced-motion: reduce)').matches, klem = (v, a, z) => Math.max(a, Math.min(z, v));
  function doek(el) { const b = el.clientWidth, h = el.clientHeight, s = Math.min(2, devicePixelRatio || 1); if (el.width !== Math.round(b * s) || el.height !== Math.round(h * s)) { el.width = Math.round(b * s); el.height = Math.round(h * s); } const c = el.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, b, h); return { c, b, h }; }
  const lijn = (c, p, k = INKT, w = 3) => { c.strokeStyle = k; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  const vlak = (c, x, y, b, h, k, r = 2) => { c.fillStyle = k; c.beginPath(); c.roundRect(x, y, Math.max(0, b), Math.max(0, h), Math.max(0, Math.min(r, b / 2, h / 2))); c.fill(); };
  const rond = (c, x, y, r, k, rand) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = k; c.fill(); if (rand) { c.strokeStyle = INKT; c.lineWidth = rand; c.stroke(); } };
  const tekst = (c, t, x, y, k = INKT, uit = 'left', vet = 0, m = 15) => { c.fillStyle = k; c.textAlign = uit; c.font = `${vet ? 600 : 400} ${m}px Inter, "Segoe UI", sans-serif`; c.fillText(t, x, y); c.textAlign = 'left'; };
  /* een wand van planken met spijkers; de naden liggen vast, zodat de tekening niet flikkert */
  function planken(c, b, h, n = 5) { const p = h / n; for (let i = 0; i < n; i++) { c.fillStyle = HOUT[i % 2]; c.fillRect(0, i * p, b, p + 1); c.fillStyle = '#ddc49c'; c.fillRect(0, (i + 1) * p - 2, b, 2); const x = ((i * 137) % 7 + 2) / 10 * b; c.fillRect(x, i * p, 2, p); c.fillStyle = '#b3946a'; for (const q of [x - 9, x + 11]) for (const z of [.25, .72]) { c.beginPath(); c.arc(q, (i + z) * p, 1.8, 0, 7); c.fill(); } } }
  const teken = f => { addEventListener('resize', f); document.fonts?.ready.then(f); f(); };
  function keuze(el, namen, kies, begin) { if (typeof el === 'string') el = $(el); el.innerHTML = Object.entries(namen).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join(''); const zet = k => [...el.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(k))); el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { zet(b.dataset.k); kies(b.dataset.k); } }); zet(begin); return zet; }
  const schuif = (id, toon, f) => { const el = $(id), o = $('o-' + id), zet = () => { if (o) o.textContent = toon(+el.value); el.setAttribute('aria-valuetext', toon(+el.value)); }; el.addEventListener('input', () => { zet(); f(+el.value); }); zet(); return el; };
  window.Teken = { INKT, KLEUR, NAAM, $, getal, stil, klem, doek, lijn, vlak, rond, tekst, planken, teken, keuze, schuif };
})();
