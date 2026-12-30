/* Klein gereedschap voor de proeven: canvas, tekst, getallen en keuzeknoppen. De vaste kleuren staan in KL. */
(function () {
  'use strict';
  const KL = { inkt: '#141b33', denim: '#8fb0da', donker: '#3d5f93', rood: '#e8402a', geel: '#ffc93c', groen: '#1f9d4d', blauw: '#2f6fd0', paars: '#6b35c9', room: '#fff6e0', grijs: '#5b6478' };
  const $ = id => document.getElementById(id), getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  const doek = el => { const s = Math.min(2, devicePixelRatio || 1), b = el.clientWidth, h = el.clientHeight; if (el.width !== Math.round(b * s) || el.height !== Math.round(h * s)) { el.width = Math.round(b * s); el.height = Math.round(h * s); } const c = el.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, b, h); c.lineJoin = c.lineCap = 'round'; return { c, b, h }; };
  const tekst = (c, t, x, y, { kleur = KL.inkt, kant = 'left', vet = 400, maat = 15 } = {}) => { c.fillStyle = kleur; c.textAlign = kant; c.font = `${vet} ${maat}px Inter, sans-serif`; c.fillText(t, x, y); c.textAlign = 'left'; };
  const lijn = (c, p, kleur = KL.inkt, dik = 3) => { c.strokeStyle = kleur; c.lineWidth = dik; c.beginPath(); p.forEach(([x, y]) => c.lineTo(x, y)); c.stroke(); };
  function keuze(el, opties, kies, begin) { el.innerHTML = opties.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join(''); const zet = (k, stil) => { [...el.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(k))); if (!stil) kies(k); }; el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) zet(b.dataset.k); }); zet(begin, true); return zet; }
  const teken = f => { addEventListener('resize', f); f(); };
  const schuif = (id, toon, doe) => { const s = $(id), o = $('o-' + id), f = () => { o.textContent = toon(+s.value); doe(+s.value); }; s.addEventListener('input', f); o.textContent = toon(+s.value); return { get v() { return +s.value; }, zet(v) { s.value = v; f(); }, bij() { o.textContent = toon(+s.value); } }; };
  window.Ger = { KL, $, getal, doek, tekst, lijn, keuze, teken, schuif, stil: matchMedia('(prefers-reduced-motion: reduce)').matches };
})();
