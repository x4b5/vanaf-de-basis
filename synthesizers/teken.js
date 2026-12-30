/* Gereedschap voor alle proeven op deze pagina. Elk onderdeel van de synthesizer heeft overal dezelfde kleur, zie KLEUR. */
(function () {
  'use strict';
  const INKT = '#1b1b22', KLEUR = { osc: '#ff8a1f', filter: '#2f86ff', verloop: '#ff4f9a', lfo: '#8f5bff', versterker: '#1fb872', stap: '#ffe100', rood: '#e23a1c' }, $ = id => document.getElementById(id);
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  const hertz = f => f < 10 ? getal(f, 1) + ' Hz' : f < 1000 ? getal(Math.round(f)) + ' Hz' : getal(f / 1000, f < 10000 ? 1 : 0).replace(',0', '') + ' kHz', sec = t => t < 1 ? getal(Math.round(t * 1000)) + ' ms' : getal(t, 1) + ' s';
  const doek = el => { const s = Math.min(2, devicePixelRatio || 1), b = el.clientWidth, h = el.clientHeight; if (el.width !== Math.round(b * s) || el.height !== Math.round(h * s)) { el.width = Math.round(b * s); el.height = Math.round(h * s); } const c = el.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, b, h); c.font = '400 15px Inter, sans-serif'; c.lineJoin = c.lineCap = 'round'; return { c, b, h }; };
  const lijn = (c, p, kleur = INKT, dik = 3) => { c.strokeStyle = kleur; c.lineWidth = dik; c.beginPath(); p.forEach(([x, y]) => c.lineTo(x, y)); c.stroke(); };
  const vlak = (c, p, kleur) => { c.fillStyle = kleur; c.beginPath(); p.forEach(([x, y]) => c.lineTo(x, y)); c.fill(); };
  const tekst = (c, t, x, y, kleur = INKT, kant = 'left', vet) => { c.fillStyle = kleur; c.textAlign = kant; c.font = `${vet ? 600 : 400} 15px Inter, sans-serif`; c.fillText(t, x, y); c.textAlign = 'left'; };
  function keuze(el, namen, kies, begin) {
    el.innerHTML = Object.entries(namen).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
    const zet = (k, stil) => { [...el.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(k))); if (!stil) kies(k); };
    el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) zet(b.dataset.k); }); zet(begin, true); return zet;
  }
  // tekent nu, en opnieuw als het venster van maat verandert of een blok opengaat
  const teken = f => { addEventListener('resize', f); f(); };
  const stil = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // roept f elke beeldverversing aan zolang het element in beeld is
  function loop(el, f) { let zicht = false, bezig = false; const stap = t => { if (!zicht) { bezig = false; return; } f(t); requestAnimationFrame(stap); }; new IntersectionObserver(([e]) => { zicht = e.isIntersecting; if (zicht && !bezig) { bezig = true; requestAnimationFrame(stap); } }).observe(el); }
  // sterkte van de eerste n boventonen in één periode
  const spectrum = (x, n) => Array.from({ length: n }, (_, k) => { let s = 0, c = 0; x.forEach((v, i) => { const w = 2 * Math.PI * (k + 1) * i / x.length; s += v * Math.sin(w); c += v * Math.cos(w); }); return 2 * Math.hypot(s, c) / x.length; });
  /* Een draaiknop: sleep omhoog of naar rechts, of gebruik de pijltjes. waarde loopt van 0 tot 1. */
  function knop(el, { naam, sub = '', waarde, toon, zet, kleur = KLEUR.rood }) {
    let v = waarde, van = null; el.className = 'draai'; el.innerHTML = `<div class="knopvlak" role="slider" tabindex="0" aria-label="${naam}" aria-valuemin="0" aria-valuemax="100"><svg viewBox="0 0 80 80" aria-hidden="true"><path class="spoor" d="M19.5 65.5A33 33 0 1 1 60.5 65.5"/><path class="stand" style="stroke:${kleur}" pathLength="100" d="M19.5 65.5A33 33 0 1 1 60.5 65.5"/><circle cx="40" cy="40" r="24"/><path class="streep" d="M40 34V19"/></svg></div><b>${naam}</b>${sub ? `<small>${sub}</small>` : ''}<span></span>`;
    const k = el.firstChild, stand = el.querySelector('.stand'), streep = el.querySelector('.streep');
    const teken = () => { stand.style.strokeDasharray = `${v * 100} 200`; streep.setAttribute('transform', `rotate(${-141 + v * 282} 40 40)`); k.setAttribute('aria-valuenow', Math.round(v * 100)); const t = toon(v); k.setAttribute('aria-valuetext', t); el.lastChild.textContent = t; };
    const naar = (n, stilte) => { v = Math.max(0, Math.min(1, n)); teken(); if (!stilte) zet(v); };
    k.addEventListener('pointerdown', e => { van = [e.clientX, e.clientY, v]; k.setPointerCapture(e.pointerId); k.focus({ preventScroll: true }); e.preventDefault(); });
    k.addEventListener('pointermove', e => { if (van) naar(van[2] + (e.clientX - van[0] - e.clientY + van[1]) / 170); }); ['pointerup', 'pointercancel'].forEach(s => k.addEventListener(s, () => { van = null; }));
    k.addEventListener('keydown', e => { const d = { ArrowUp: 0.04, ArrowRight: 0.04, ArrowDown: -0.04, ArrowLeft: -0.04, PageUp: 0.2, PageDown: -0.2, Home: -1, End: 1 }[e.key]; if (d) { e.preventDefault(); naar(v + d); } });
    teken(); return naar;
  }
  window.Teken = { INKT, KLEUR, $, getal, hertz, sec, doek, lijn, vlak, tekst, keuze, teken, stil, loop, spectrum, knop };
})();
