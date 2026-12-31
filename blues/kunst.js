/* De tekeningen als beschilderd uithangbord dat jaren buiten hing: planken met nerf en kwasten, verf die in schilfers loslaat, en een lijst van ruw hout met roestige spijkers.
   Geladen na teken.js: planken(), vlak() en doek() worden hier ingepakt, de tekencode zelf blijft gelijk. De nerf wordt één keer getekend; de slijtage ligt als stilstaande laag boven het doek, dus die kost niets tijdens het spelen. */
(function () {
  'use strict';
  const T = window.Teken, S = 2; let q = 53; const kans = () => (q = q * 16807 % 2147483647) / 2147483647;
  const tegel = (b, h, f) => { const z = document.createElement('canvas'); z.width = b * S; z.height = h * S; const c = z.getContext('2d'); c.scale(S, S); f(c); return z; };
  /* nerf: lange golvende lijnen die om een kwast heen buigen; past links en rechts aan elkaar */
  const nerf = (b, h, kleur, sterk, kwasten) => c => { const K = Array.from({ length: kwasten }, () => [b * (.15 + kans() * .7), h * (.15 + kans() * .7), 5 + kans() * 6]);
    const buig = (x, y) => { let d = 2.2 * Math.sin(x / b * 2 * Math.PI + y * .05) + .9 * Math.sin(x / b * 6 * Math.PI + y * .13); for (const [kx, ky, r] of K) { const w = Math.exp(-(((x - kx) / (r * 3.2)) ** 2)); d += w * r * 1.1 * Math.sign(y - ky || 1) * Math.exp(-Math.abs(y - ky) / (r * 2.4)); } return y + d; };
    for (let y = -4; y < h + 4; y += 1.7 + kans() * 1.9) { c.strokeStyle = `rgb(${kleur} / ${sterk * (.35 + kans() * .8)})`; c.lineWidth = .5 + kans() * 1.1; c.beginPath(); for (let x = 0; x <= b; x += 5) c.lineTo(x, buig(x, y)); c.stroke(); }
    for (const [x, y, r] of K) for (let i = 0; i < 4; i++) { c.strokeStyle = `rgb(${kleur} / ${sterk * 1.7})`; c.fillStyle = `rgb(${kleur} / ${sterk * .8})`; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y, r * (1.05 - i * .25), r * (.62 - i * .15), 0, 0, 7); c.stroke(); if (i > 1) c.fill(); } };
  const plank = tegel(420, 184, nerf(420, 184, '122 78 32', .2, 4)), vat = new WeakMap(), patroon = c => { let p = vat.get(c); if (!p) { p = c.createPattern(plank, 'repeat'); p.setTransform(new DOMMatrix().scale(1 / S)); vat.set(c, p); } return p; };
  const HOUT = new Set(['#f7e8cf', '#f1dfc1', '#f8ead3', '#d9b98a']), vlak = T.vlak;
  T.vlak = (c, x, y, b, h, k, r = 2) => { vlak(c, x, y, b, h, k, r); if (HOUT.has(k) && b > 60) { c.fillStyle = patroon(c); c.fillRect(x, y, b, h); } else if (b > 9 && h > 9 && !r) return; else if (b > 9 && h > 9 && /^#[0-9a-f]{6}$/i.test(k)) { c.fillStyle = '#ffffff38'; c.fillRect(x + 2, y + 1, b - 4, 1.6); c.fillStyle = '#3a1c0830'; c.fillRect(x + 2, y + h - 2, b - 4, 1.6); } };
  /* de wand van planken staat per maat klaar op een eigen doek */
  const wand = new Map(), planken = T.planken;
  T.planken = (c, b, h, n = 5) => { const m = `${b}x${h}x${n}`; let z = wand.get(m); if (!z) { if (wand.size > 12) wand.clear(); const s = Math.min(2, devicePixelRatio || 1); z = document.createElement('canvas'); z.width = Math.round(b * s); z.height = Math.round(h * s); const d = z.getContext('2d'); d.scale(s, s); planken(d, b, h, n); d.fillStyle = patroon(d); d.fillRect(0, 0, b, h); for (let i = 0; i < n; i++) { d.fillStyle = i % 3 ? '#8a5a2812' : '#fff8'; d.fillRect(0, i * h / n, b, i % 3 ? h / n : 1); d.fillStyle = '#7a4e2055'; d.fillRect(0, (i + 1) * h / n - 1, b, 1.4); } wand.set(m, z); } c.drawImage(z, 0, 0, b, h); };
  const lijst = el => { if (el.parentElement.className === 'uithang') return; const d = document.createElement('div'); d.className = 'uithang'; el.before(d); d.append(el); }, doek = T.doek;
  T.doek = el => { lijst(el); return doek(el); }; lijst(T.$('p-riet'));

  /* slijtage: haarfijne barsten met de nerf mee, en schilfers waar het hout doorheen komt */
  const sleet = tegel(360, 300, c => { for (let i = 0; i < 46; i++) { const x = kans() * 360, y = kans() * 300, l = 20 + kans() * 90; c.strokeStyle = `rgb(110 66 26 / ${.1 + kans() * .16})`; c.lineWidth = .4 + kans() * .5; for (const d of [0, -360]) { c.beginPath(); c.moveTo(x + d, y); c.quadraticCurveTo(x + d + l / 2, y + kans() * 3 - 1.5, x + d + l, y + 1); c.stroke(); } }
    for (let i = 0; i < 34; i++) { const x = 8 + kans() * 344, y = 8 + kans() * 284, r = .8 + kans() ** 3 * 4.6; c.fillStyle = kans() > .3 ? '#e9d2a8d0' : '#c79f68b0'; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * Math.PI, m = r * (.55 + kans() * .7); c.lineTo(x + Math.cos(a) * m * 1.9, y + Math.sin(a) * m * .7); } c.fill(); c.strokeStyle = '#6b3f1a40'; c.lineWidth = .5; c.stroke(); } });
  const ruw = tegel(360, 120, c => { c.fillStyle = '#a9713f'; c.fillRect(0, 0, 360, 120); nerf(360, 120, '66 32 10', .42, 5)(c); for (let i = 0; i < 40; i++) { c.fillStyle = `rgb(255 226 180 / ${.05 + kans() * .12})`; c.fillRect(kans() * 300, kans() * 120, 20 + kans() * 60, 1); } });
  const st = document.documentElement.style; st.setProperty('--sleet', `url("${sleet.toDataURL()}")`); st.setProperty('--ruw', `url("${ruw.toDataURL()}")`);
})();
