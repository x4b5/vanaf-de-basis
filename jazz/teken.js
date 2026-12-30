/* Gereedschap voor de proeven: keuzeknoppen, een doek op ware pixelmaat, en de rol waarop je ziet wat de band speelt. */
(function () {
  'use strict';
  const { KLEUR, T } = window.Instrument, $ = id => document.getElementById(id), stil = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  const doek = el => { const s = Math.min(2, devicePixelRatio || 1), b = el.clientWidth, h = el.clientHeight; if (el.width !== Math.round(b * s) || el.height !== Math.round(h * s)) { el.width = Math.round(b * s); el.height = Math.round(h * s); } const c = el.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, b, h); return { c, b, h }; };
  const tekst = (c, t, x, y, kleur = T, kant = 'left', vet = 0, maat = 15) => { c.fillStyle = kleur; c.textAlign = kant; c.font = `${vet ? 600 : 400} ${maat}px Inter, sans-serif`; c.fillText(t, x, y); c.textAlign = 'left'; };
  function keuze(el, namen, kies, begin) {
    el.innerHTML = Object.entries(namen).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
    const zet = (k, zacht) => { [...el.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(k))); if (!zacht) kies(k); };
    el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) zet(b.dataset.k); }); zet(begin, true); return zet;
  }
  const teken = f => { addEventListener('resize', f); document.fonts?.ready.then(f); f(); };
  const schuif = (id, f) => { const el = $(id); el.addEventListener('input', () => f(+el.value)); return el; };

  /* De rol: twaalf maten op drie regels van vier, zoals de vorm van een blues. Hoogte is toonhoogte, slagwerk staat als streepjes onderaan.
     zet({ noten, sch, kleur, lo, hi }) tekent de achtergrond, tel(t) zet de loper. */
  function rol(el) {
    let N = [], sch = null, kleur = n => KLEUR[n.rol], lo = 28, hi = 90, nu = -1, laag = document.createElement('canvas'), slagen = true;
    const maat = () => { const b = el.clientWidth, h = el.clientHeight; return { b, h, H: h / 3, x: t => (t % 16) / 16 * b, r: t => Math.floor(t / 16) }; };
    const kop = 24, voet = () => slagen ? 14 : 4;
    const vak = (n, m) => { const y0 = m.r(n.t) * m.H + kop, hh = m.H - kop - voet() - 6, dik = Math.max(4, hh / (hi - lo) * 1.5); if (n.rol === 'slag') return [m.x(n.t), (m.r(n.t) + 1) * m.H - voet() - 2, 2.5, 4 + 8 * n.v]; return [m.x(n.t), y0 + (hi - n.m) / (hi - lo) * hh - dik / 2, Math.max(3, Math.min(n.d, 16 - n.t % 16) / 16 * m.b - 1.5), dik]; };
    function achter() {
      const m = maat(); if (!m.b) return; const s = Math.min(2, devicePixelRatio || 1); laag.width = Math.round(m.b * s); laag.height = Math.round(m.h * s); const c = laag.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, m.b, m.h);
      for (let k = 0; k < 12; k++) { const x = (k % 4) * m.b / 4, y = Math.floor(k / 4) * m.H; c.fillStyle = k % 2 ^ Math.floor(k / 4) % 2 ? '#faf5dd' : '#f3ebc4'; c.fillRect(x + 1, y + 1, m.b / 4 - 2, m.H - 3); if (sch) { const w = sch[k], mt = m.b < 480 ? 13 : 15; w.forEach((a, i) => tekst(c, a.naam, x + 7 + i * m.b / 8, y + 17, T, 'left', 1, w.length > 1 && m.b < 480 ? 11 : mt)); } }
      N.forEach(n => { const [x, y, b, h] = vak(n, m); c.globalAlpha = n.rol === 'slag' ? .55 : n.bleek ? .3 : 1; c.fillStyle = kleur(n); c.beginPath(); c.roundRect(x, y, b, h, Math.min(3, h / 2)); c.fill(); }); c.globalAlpha = 1;
    }
    function beeld() { const { c, b, h } = doek(el); if (!b) return; if (!laag.width || Math.abs(laag.height / laag.width - h / b) > .01) achter(); c.drawImage(laag, 0, 0, b, h); if (nu < 0 || nu >= 48) return; const m = maat(); N.forEach(n => { if (n.t <= nu && nu < n.t + Math.max(n.d, .15)) { const [x, y, w, hh] = vak(n, m); c.fillStyle = kleur(n); c.strokeStyle = T; c.lineWidth = 2; c.beginPath(); c.roundRect(x - 1.5, y - 1.5, w + 3, hh + 3, 4); c.fill(); c.stroke(); } }); c.fillStyle = T; c.fillRect(m.x(nu) - 1.5, m.r(nu) * m.H + 2, 3, m.H - 5); }
    addEventListener('resize', () => { achter(); beeld(); }); document.fonts?.ready.then(() => { achter(); beeld(); });
    return { zet(o) { N = o.noten || N; if ('sch' in o) sch = o.sch; if (o.kleur) kleur = o.kleur; if (o.lo) lo = o.lo; if (o.hi) hi = o.hi; if ('slagen' in o) slagen = o.slagen; achter(); beeld(); }, tel(t) { nu = t; beeld(); }, get noten() { return N; } };
  }
  /* een plaatje een tikje geven als het instrument een noot begint */
  const tik = (el, k = 1) => { if (!stil && el) el.animate([{ transform: 'none' }, { transform: `translateY(${-7 * k}px) rotate(${1.5 * k}deg)` }, { transform: 'none' }], { duration: 170, easing: 'ease-out' }); };
  /* de begeleidingsband per maat: piano, bas en drums. druk (0..1) zegt hoe vol zij spelen. */
  function begeleid(sch, r, druk = .4, zonder = {}) { const S = window.Stijlen, L = window.Leer; return maat => { const b = maat % 12, d = typeof druk === 'function' ? druk() : druk, van = n => n.filter(x => x.t >= b * 4 && x.t < b * 4 + 4).map(x => ({ ...x, t: L.zwaai(x.t, .64) - b * 4, d: x.d * .95 })); return van([...(zonder.akk ? [] : S.leggen(sch, r, 'piano', .4 + .3 * d, .55 + .45 * d)), ...(zonder.bas ? [] : S.loop(sch, r, 'bas', .8)), ...S.ride(.35 + .25 * d), ...S.hh(.45), ...S.bommen(r, .3 + .6 * d, .04 + .3 * d)]); }; }
  window.Teken = { $, getal, doek, tekst, keuze, teken, schuif, rol, tik, begeleid, stil, KLEUR, T };
})();
