/* Gereedschap voor alle proeven. Elke klank heeft op de hele pagina dezelfde kleur, zie KLEUR. */
(function () {
  'use strict';
  const INKT = '#0f3038', KLEUR = { kick: '#f26430', snare: '#c8324f', hat: '#f5b81c', bas: '#0b8a94', sample: '#e85a9b', stem: '#7a4fd8', kras: '#4aa8e8', grijs: '#8a9a9c' }, $ = id => document.getElementById(id);
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  const stil = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function doek(el) { const b = el.clientWidth, h = el.clientHeight, s = Math.min(2, devicePixelRatio || 1); if (el.width !== Math.round(b * s) || el.height !== Math.round(h * s)) { el.width = Math.round(b * s); el.height = Math.round(h * s); } const c = el.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, b, h); return { c, b, h }; }
  const lijn = (c, p, k = INKT, w = 3) => { c.strokeStyle = k; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  const vlak = (c, x, y, b, h, k, r = 4, rand) => { c.fillStyle = k; c.beginPath(); c.roundRect(x, y, Math.max(0, b), Math.max(0, h), Math.min(r, Math.abs(b) / 2, Math.abs(h) / 2)); c.fill(); if (rand) { c.strokeStyle = INKT; c.lineWidth = rand; c.stroke(); } };
  const tekst = (c, t, x, y, k = INKT, uit = 'left', vet = false, m = 15) => { c.fillStyle = k; c.textAlign = uit; c.font = `${vet ? 600 : 400} ${m}px Inter, "Segoe UI", sans-serif`; c.fillText(t, x, y); };
  /* hoogste en laagste waarde per kolom; duur om uit te rekenen, dus bewaar de uitkomst */
  const toppen = (u, n, van = 0, tot = u.length) => Array.from({ length: n }, (_, i) => { const a = Math.floor(van + (tot - van) * i / n), z = Math.max(a + 1, Math.floor(van + (tot - van) * (i + 1) / n)), st = Math.max(1, Math.floor((z - a) / 60)); let m = 0; for (let j = a; j < z; j += st) m = Math.max(m, Math.abs(u[j] || 0)); return m; });
  const klem = (v, a, z) => Math.max(a, Math.min(z, v));
  /* tekent elk beeldje zolang doorgaan() waar is */
  const loop = (f, doorgaan) => { let bezig = false; const rond = () => { if (!doorgaan()) { bezig = false; f(); return; } f(); requestAnimationFrame(rond); }; return () => { if (!bezig) { bezig = true; requestAnimationFrame(rond); } }; };
  /* Een beat als plaat: één ronde is de hele lus. Van buiten naar binnen: hihat, klap, bastrommel, bas, melodie, stem. De naald staat bovenaan. */
  const RING = [['hat', 'hotb'], ['snare', 'scr'], ['kick', 'k'], ['kras', 'zpqm']], TAU = 2 * Math.PI, SOORT = { bas: 'bas', sub: 'bas', moog: 'bas', acht: 'bas', grom: 'bas', zang: 'stem', fluister: 'stem', stem: 'stem' }, lees = window.Klank.noten;
  const ringen = b => { const heel = b.stappen || 32, uit = [], d = {}; RING.forEach(([k, ws]) => { const p = []; for (const w of ws) { const s = b.d && b.d[w] && b.d[w].replace(/[| ]/g, ''); if (s) for (let i = 0; i < heel; i++) { const c = s[i % s.length]; if (c !== '.') p.push([i / heel, c === 'o' ? 0.5 : 1]); } } uit.push([k, p, 'stip']); }); for (const [n, r, , o] of b.l || []) { const k = SOORT[n] || 'sample', L = (o && o.l) || heel, ns = typeof r === 'string' ? lees(r) : r; d[k] = d[k] || []; for (let a = 0; a < heel; a += L) ns.forEach(([t, , len]) => { if (a + t < heel) d[k].push([(a + t) / heel, len / heel]); }); } if (b.los) d.sample = b.los.map(([t, , , len]) => [t / heel, (len || 2) / heel]); ['bas', 'sample', 'stem'].forEach(k => uit.push([k, d[k] || [], 'boog'])); return uit; };
  function plaat(c, x, y, r, R, fase = 0) {
    c.save(); c.translate(x, y); c.fillStyle = INKT; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); const draai = -TAU / 4 - fase * TAU, dik = r * 0.62 / R.length; c.lineCap = 'butt';
    R.forEach(([k, p, vorm], i) => { const q = r * 0.94 - dik * (i + 0.5); c.strokeStyle = '#ffffff24'; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, q, 0, TAU); c.stroke(); p.forEach(([a, w]) => { const h = draai + a * TAU, raak = ((fase - a) % 1 + 1) % 1; c.strokeStyle = c.fillStyle = KLEUR[k]; if (vorm === 'stip') { const g = dik * 0.4 * (0.55 + 0.45 * w) * (raak < 0.03 ? 1.45 : 1); c.beginPath(); c.arc(Math.cos(h) * q, Math.sin(h) * q, g, 0, TAU); c.fill(); } else { c.lineWidth = dik * (raak < w ? 0.85 : 0.5); c.beginPath(); c.arc(0, 0, q, h, h + Math.max(0.03, w * TAU - 0.03)); c.stroke(); } }); });
    c.fillStyle = '#ffc9b0'; c.beginPath(); c.arc(0, 0, r * 0.27, 0, TAU); c.fill(); c.rotate(draai); c.fillStyle = '#fff'; c.fillRect(r * 0.1, -r * 0.018, r * 0.15, r * 0.036); c.fillStyle = INKT; c.beginPath(); c.arc(0, 0, r * 0.035, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = '#fff'; c.lineWidth = Math.max(2, r * 0.018); c.beginPath(); c.moveTo(x, y - r); c.lineTo(x, y - r * 0.3); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - r * 0.05, y - r * 1.04); c.lineTo(x + r * 0.05, y - r * 1.04); c.lineTo(x, y - r * 0.93); c.fill();
  }
  window.Teken = { ringen, plaat, INKT, KLEUR, $, getal, stil, doek, lijn, vlak, tekst, toppen, klem, loop };
})();
