/* Gereedschap: de ritmering (de hoes van een stijl) en wat canvashulp. Een ring is één maat: boven begint hij, met de klok mee, zestien stappen.
   Van buiten naar binnen: bastrom, snare, hihat, percussie, bas, akkoorden, melodie, textuur. Vier strepen op een kruis = een bastrom op elke tel. */
(function () {
  'use strict';
  const K = window.Klank, T = window.STIJLEN, $ = id => document.getElementById(id), f1 = n => +n.toFixed(1);
  const VOLG = ['kick', 'snare', 'hat', 'perc', 'bas', 'akk', 'lijn', 'sfeer'];
  const punt = (r, a) => [50 + r * Math.sin(a), 50 - r * Math.cos(a)].map(f1).join(' '), HOEK = 2 * Math.PI / 16;
  /* een stuk van een ring, van stap a tot b */
  const boog = (r1, r2, a, b) => { const s = 0.05, x = a * HOEK + s, y = b * HOEK - s, g = y - x > Math.PI ? 1 : 0; if (b - a >= 15.9) return `M50 ${50 - r2}A${r2} ${r2} 0 1 1 49.99 ${50 - r2}ZM50 ${50 - r1}A${r1} ${r1} 0 1 0 50.01 ${50 - r1}Z`; return `M${punt(r2, x)}A${r2} ${r2} 0 ${g} 1 ${punt(r2, y)}L${punt(r1, y)}A${r1} ${r1} 0 ${g} 0 ${punt(r1, x)}Z`; };
  /* welke stukjes van een laag vallen in maat m? geeft [van, tot, sterkte] */
  function stukken(st, k, m = 0) {
    const l = st.lagen[k], van = m * 16; if (!l) return [];
    if (Array.isArray(l)) { const h = new Array(16).fill(0); l.forEach(([, p, v = 1]) => { for (let i = 0; i < 16; i++) { const c = p[(van + i) % p.length]; if (c !== '.' && v > 0) h[i] = Math.max(h[i], c === 'o' ? 0.45 : 1); } }); return h.map((v, i) => [i, i + 1, v]).filter(x => x[2]); }
    const { noten, lengte } = K.lees(l.n, l.t), S = Math.max(16, lengte), uit = []; for (let q = 0; q * lengte < van + 16; q++) noten.forEach(n => { const a = n.s + q * lengte - van, b = a + n.d; if (b > 0 && a < 16) uit.push([Math.max(0, a), Math.min(16, b), 1]); }); return S && uit;
  }
  function ring(st, { groot = false, maat = 0 } = {}) {
    const ks = VOLG.filter(k => st.lagen[k]), r0 = 48, rk = groot ? 13 : 12, dik = (r0 - rk) / Math.max(5, ks.length), kleur = T.FAMILIE[st.fam] ? T.FAMILIE[st.fam][1] : '#fff';
    let s = `<circle cx="50" cy="50" r="49.5" fill="#15122b"/>`; for (let i = 0; i < 16; i += 4) s += `<path d="M50 50L${punt(49, i * HOEK)}" stroke="#4a4570" stroke-width=".8"/>`;
    ks.forEach((k, i) => { const r2 = r0 - i * dik, r1 = r2 - dik * 0.8;
      if (groot) for (let q = 0; q < 16; q++) if (Array.isArray(st.lagen[k])) s += `<path class="vakje" data-l="${k}" data-i="${q}" d="${boog(r1, r2, q, q + 1)}" fill="${q % 4 ? '#262148' : '#342d61'}"/>`;
      stukken(st, k, maat).forEach(([a, b, v]) => { s += `<path data-l="${k}"${groot && Array.isArray(st.lagen[k]) ? ` class="vakje vol" data-i="${a}"` : ' class="toon"'} d="${boog(r1, r2, a, b)}" fill="${T.KLEUR[k]}"${v < 1 ? ' opacity=".55"' : ''}/>`; }); });
    return s + `<circle cx="50" cy="50" r="${rk - 1.5}" fill="${kleur}"/><circle cx="50" cy="50" r="1.4" fill="#15122b"/>`;
  }
  const hoes = (st, extra = '') => `<svg viewBox="0 0 100 100" aria-hidden="true">${ring(st)}${extra}</svg>`;
  const doek = el => { const s = Math.min(2, devicePixelRatio || 1), b = el.clientWidth, h = el.clientHeight; if (el.width !== Math.round(b * s) || el.height !== Math.round(h * s)) { el.width = Math.round(b * s); el.height = Math.round(h * s); } const c = el.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, b, h); c.font = '600 15px Inter, sans-serif'; c.lineCap = c.lineJoin = 'round'; return { c, b, h }; };
  const teken = f => { addEventListener('resize', f); f(); };
  /* roept f elke beeldverversing aan, zolang het element in beeld is én er iets klinkt */
  const loop = (el, f) => { let zicht = false; const D = window.Draai; const stap = () => { if (zicht && D.bezig) f(); requestAnimationFrame(stap); }; new IntersectionObserver(([e]) => { zicht = e.isIntersecting; }).observe(el); requestAnimationFrame(stap); };
  const keuze = (el, namen, kies, begin) => { el.innerHTML = Object.entries(namen).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join(''); const zet = (k, stil) => { [...el.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(k))); if (!stil) kies(k); }; el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) zet(b.dataset.k); }); zet(begin, true); return zet; };
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  window.Teken = { $, ring, hoes, stukken, boog, punt, HOEK, VOLG, doek, teken, loop, keuze, getal };
})();
