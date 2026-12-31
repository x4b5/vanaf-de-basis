/* De tekeningen als Japanse houtsnede: vlakke kleuren die aan de rand uitlopen, een zwarte lijn uit een apart blok, de nerf van het hout in de inkt, en papier met een rode stempel eromheen.
   De tekencode zelf blijft gelijk. De luchten komen hiervandaan, SVG's krijgen hun lijn zodra ze klaar zijn, en de nerf ligt als één laag over de hele prent, zodat bewegen niets extra kost. */
(function () {
  'use strict';
  const D = window.Teken, T = D.T, NS = 'http://www.w3.org/2000/svg', V = 2;
  let q = 23; const kans = () => (q = q * 16807 % 2147483647) / 2147483647;
  const blad = (b, h, f, s = V) => { const z = document.createElement('canvas'); z.width = Math.round(b * s); z.height = Math.round(h * s); const c = z.getContext('2d'); c.scale(s, s); f(c, b, h); return z; };

  /* de nerf: lange, bijna evenwijdige lijnen die om een paar kwasten buigen. Links en rechts sluiten ze op elkaar aan, boven en onder ook */
  const kwast = [[95, 60, 15], [300, 165, 19], [215, 20, 9]], NB = 400, NH = 220;
  const nerf = blad(NB, NH, c => {
    for (let i = 0; i < 55; i++) {
      const y0 = i * 4 + kans() * 1.2, donker = i % 3 !== 0, dik = .6 + kans() * .9, f = kans() * 6.3; c.strokeStyle = donker ? 'rgb(30 30 70 / .08)' : 'rgb(255 255 255 / .16)'; c.lineWidth = dik;
      for (const dy of [-NH, 0, NH]) { c.beginPath(); for (let x = 0; x <= NB; x += 5) { let y = y0 + Math.sin(x / NB * 6.2832 + 1) * 5 + Math.sin(x / NB * 12.566 + f * .1) * 1.6; for (const [kx, ky, r] of kwast) { let d = y0 - ky; if (d > NH / 2) d -= NH; if (d < -NH / 2) d += NH; const u = (x - kx) / (r * 2.6); y += (d < 0 ? -1 : 1) * r * Math.exp(-u * u) * Math.exp(-Math.abs(d) / (r * 1.7)); } c[x ? 'lineTo' : 'moveTo'](x, y + dy); } c.stroke(); }
    }
  });
  /* papier: warm wit met losse vezels */
  const washi = blad(160, 160, (c, m) => { c.fillStyle = '#f6eedb'; c.fillRect(0, 0, m, m); for (let i = 0; i < 70; i++) { const x = kans() * m, y = kans() * m, h = kans() * 6.3, l = 5 + kans() * 12, k = kans() * 4 - 2; c.strokeStyle = i % 3 ? 'rgb(150 120 70 / .2)' : 'rgb(255 255 255 / .8)'; c.lineWidth = .7; for (const dx of [-m, 0, m]) for (const dy of [-m, 0, m]) { c.beginPath(); c.moveTo(x + dx, y + dy); c.quadraticCurveTo(x + dx + Math.cos(h) * l / 2 + k, y + dy + Math.sin(h) * l / 2 - k, x + dx + Math.cos(h) * l, y + dy + Math.sin(h) * l); c.stroke(); } } });
  const stempel = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2 2.6L21.5 2L22 21.600L2.5 22Z" fill="#c8321f"/><g fill="#f6eedb"><path d="M12 4l1.6 4.600l6 1.800l-5.6 1l-1 4.200h-2l-1-4.200l-5.6-1l6-1.800Z"/><path d="M6 17.500q3-2 6 0t6 0v1.700q-3 2-6 0t-6 0Z"/></g></svg>`;
  const zet = (n, w) => document.documentElement.style.setProperty(n, w);
  zet('--nerf', `url(${nerf.toDataURL()})`); zet('--washi', `url(${washi.toDataURL()})`); zet('--stempel', `url("data:image/svg+xml,${encodeURIComponent(stempel)}")`);
  document.querySelectorAll('.lucht > canvas, .plaat > canvas, .plaat > svg').forEach(e => { const d = document.createElement('div'); d.className = 'prent'; e.before(d); d.append(e); });

  /* de lucht: een donkerblauwe rand die naar beneden uitloopt, warm bij de horizon, met stroken nevel. Eén keer drukken per maat, daarna alleen neerleggen */
  const prenten = new Map(), VER = new Set(['lucht', 'spel']); let huidig = '';
  function wolk(c, x, y, b, n, k) { c.fillStyle = k; c.beginPath(); for (let i = 0; i < n; i++) { const l = b * [1, .7, .45][i], o = [0, b * .24, -b * .1][i], d = 11; c.roundRect(x + o, y + i * d * 1.02, l, d, d / 2); } c.fill(); }
  function berg(c, b, h, voet, hoog, k, z) { c.beginPath(); c.moveTo(-5, h + 5); const n = 60; for (let i = 0; i <= n; i++) { const x = i / n; c.lineTo(x * b, h - voet - hoog * (.5 + .5 * Math.sin(x * 5.2 + z) * Math.cos(x * 2.1 + z * 2)) - Math.abs(Math.sin(x * 17 + z)) * hoog * .1); } c.lineTo(b + 5, h + 5); const g = c.createLinearGradient(0, h - voet - hoog, 0, h); g.addColorStop(0, k); g.addColorStop(1, 'rgb(255 236 214 / .9)'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgb(27 33 69 / .35)'; c.lineWidth = 1.2; c.stroke(); }
  D.hemel = (c, b, h, boven, onder) => {
    const s = Math.min(devicePixelRatio || 1, 2), sleutel = [b, h, boven, onder, VER.has(huidig)].join(); let p = prenten.get(sleutel);
    if (!p) {
      if (prenten.size > 24) prenten.clear();
      p = blad(b, h, c => {
        const g = c.createLinearGradient(0, 0, 0, h);
        if (boven) { g.addColorStop(0, boven); g.addColorStop(1, onder); } else [[0, '#3f6fae'], [.07, '#5f8dc4'], [.22, '#a9c6e4'], [.46, '#dbe6ee'], [.7, '#fbe8d2'], [.92, '#f9c7a4'], [1, '#f2a888']].forEach(k => g.addColorStop(...k));
        c.fillStyle = g; c.fillRect(0, 0, b, h); if (boven) return;
        const m = Math.min(1.4, Math.max(.8, b / 500)), w = 'rgb(255 252 244 / .62)'; c.save(); c.scale(m, m); wolk(c, b / m * .56, h / m * .2, 150, 3, w); wolk(c, -30, h / m * .4, 120, 2, w); wolk(c, b / m * .7, h / m * .62, 130, 2, w); c.restore();
        if (VER.has(huidig)) { berg(c, b, h, h * .05, h * .13, '#a9bfd6', 1.2); berg(c, b, h, 0, h * .09, '#a7c6b4', 3.4); }
      }, s); prenten.set(sleutel, p);
    }
    c.drawImage(p, 0, 0, b, h);
  };
  const doek = D.doek; D.doek = (id, o) => { const f = o.teken; return doek(id, { ...o, teken(c, b, h) { huidig = id; f(c, b, h); } }); };

  /* SVG: het lijnblok. Elke kleur krijgt een zwarte omtrek, een haar verschoven, zoals bij een druk van meer blokken. Waar je iets afleest ligt hij precies goed */
  const RECHT = new Set(['golf-schaal']);
  function druk(svg) {
    if (!svg.firstElementChild || svg.querySelector('.lijnblok')) return; const u = RECHT.has(svg.id) ? 0 : 1.1; svg.firstElementChild.classList.add('lijnblok');
    svg.querySelectorAll('path, rect, circle, ellipse').forEach((v, i) => {
      if (!i) return; const kl = v.getAttribute('fill'), l = v.getAttribute('stroke'); if (!kl || kl === 'none' || v.getAttribute('opacity') || v.getAttribute('fill-opacity') || kl === T || l === T) return;
      const bb = v.getBBox(); if (Math.max(bb.width, bb.height) < 10) return; if (l && l !== 'none' && v.tagName !== 'rect') return;
      const z = v.cloneNode(false); z.removeAttribute('data-j'); z.setAttribute('fill', 'none'); z.setAttribute('stroke', T); z.setAttribute('stroke-width', l ? 1.2 : 1.6); z.setAttribute('stroke-linejoin', 'round'); z.setAttribute('pointer-events', 'none'); if (u) z.setAttribute('transform', `translate(${u} ${-u * .7}) ${v.getAttribute('transform') || ''}`); v.after(z);
    });
  }
  const maat = D.maat; D.maat = (svg, h) => { const b = maat(svg, h); if (b) queueMicrotask(() => druk(svg)); return b; };
  D.druk = druk;
})();
