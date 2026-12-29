/* Klein gereedschap voor alle proeven op deze pagina: tekenen op canvas en in SVG, getallen en keuzeknoppen. Elk spoor heeft overal dezelfde kleur, zie SPOREN in klank.js. */
(function () {
  'use strict';
  const INKT = '#1c1a3a', GROEN = '#35c759', GEEL = '#ffcf33', ROOD = '#e5342b', BLEEK = '#e9e8f1', $ = id => document.getElementById(id);
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  const plus = (n, d = 0) => (n > 0 ? '+' : '') + getal(Math.abs(n) < 0.5 * 10 ** -d ? 0 : n, d);
  const doek = el => { const s = Math.min(2, devicePixelRatio || 1), b = el.clientWidth, h = el.clientHeight; if (el.width !== Math.round(b * s) || el.height !== Math.round(h * s)) { el.width = Math.round(b * s); el.height = Math.round(h * s); } const c = el.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, b, h); c.font = '400 15px Inter, sans-serif'; c.lineJoin = 'round'; return { c, b, h }; };
  const svg = (el, h) => { const b = Math.max(280, Math.round(el.clientWidth)); el.setAttribute('viewBox', `0 0 ${b} ${h}`); el.style.height = h + 'px'; return b; };
  /* golfvorm als dichte band rond een middellijn */
  function golf(c, g, x, y, b, h, kleur, top = 1) { c.fillStyle = kleur; c.beginPath(); const n = g.length; for (let i = 0; i < n; i++) c.lineTo(x + b * i / (n - 1), y - Math.max(0.7, Math.min(1, g[i] / top) * h / 2)); for (let i = n - 1; i >= 0; i--) c.lineTo(x + b * i / (n - 1), y + Math.max(0.7, Math.min(1, g[i] / top) * h / 2)); c.fill(); }
  const lijn = (c, punten, kleur, dik = 3) => { c.strokeStyle = kleur; c.lineWidth = dik; c.beginPath(); punten.forEach(([x, y]) => c.lineTo(x, y)); c.stroke(); };
  function keuze(el, namen, kies, begin) {
    el.innerHTML = Object.entries(namen).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
    const zet = (k, stil) => { [...el.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(k))); if (!stil) kies(k); };
    el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) zet(b.dataset.k); }); if (begin !== undefined) zet(begin, true); return zet;
  }
  // roept f aan bij het begin, na het openen van een blok en als het venster van maat verandert
  const teken = f => { addEventListener('resize', f); f(); };
  // pas uitvoeren als het even stil is
  const rust = (f, ms = 160) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };
  const stil = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // laat f elke beeldverversing lopen zolang het element zichtbaar is
  function loop(el, f) { let zicht = false, bezig = false; const stap = t => { if (!zicht) { bezig = false; return; } f(t); requestAnimationFrame(stap); }; new IntersectionObserver(([e]) => { zicht = e.isIntersecting; if (zicht && !bezig) { bezig = true; requestAnimationFrame(stap); } }).observe(el); }
  window.Teken = { INKT, GROEN, GEEL, ROOD, BLEEK, $, getal, plus, doek, svg, golf, lijn, keuze, teken, rust, stil, loop };
})();
