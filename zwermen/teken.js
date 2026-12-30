/* Gereedschap: een doek dat alleen beweegt als je het ziet, vogels en de valk, en een paar hulpjes voor SVG. */
(function () {
  'use strict';
  const { f1 } = window.Helder, $ = id => document.getElementById(id), T = '#1b2145';
  const K = { afstand: '#e8590c', richting: '#1f6fd6', bijeen: '#1f8a4c', geel: '#ffe03d', valk: '#c4152f', inkt: T };
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches, doeken = [];
  /* hoog(b) geeft de hoogte, stap() één stap van het model, teken(c, b, h) het plaatje. Tempo: stappen per seconde.
     Wie minder beweging wil, begint met een stilstaand beeld en een knop. */
  function doek(id, { hoog, stap, teken, tempo = 60, maat }) {
    const el = $(id), c = el.getContext('2d'), d = { el, b: 0, h: 0, zicht: false, speelt: !rustig, rest: 0 };
    d.meet = () => { const b = el.clientWidth; if (!b) return; const h = Math.round(hoog(b)), p = Math.min(devicePixelRatio || 1, 2); if (b === d.b && h === d.h) return; d.b = b; d.h = h; el.width = b * p; el.height = h * p; el.style.height = h + 'px'; c.setTransform(p, 0, 0, p, 0, 0); if (maat) maat(b, h); d.teken(); };
    d.teken = () => { if (d.b) { c.clearRect(0, 0, d.b, d.h); teken(c, d.b, d.h); } };
    d.loop = dt => { if (!d.zicht || !d.speelt || !d.b) return; d.rest = Math.min(d.rest + dt * tempo, 5); let n = 0; while (d.rest >= 1 && n < 5) { stap(); d.rest--; n++; } if (n) d.teken(); };
    new IntersectionObserver(r => { d.zicht = r[r.length - 1].isIntersecting; }, { rootMargin: '60px' }).observe(el);
    const knop = document.querySelector(`[data-pauze="${id}"]`); if (knop) { const zet = () => { knop.textContent = d.speelt ? 'Pauze' : 'Speel af'; }; knop.addEventListener('click', () => { d.speelt = !d.speelt; zet(); }); d.start = () => { d.speelt = true; zet(); }; zet(); } else d.start = () => { d.speelt = true; };
    doeken.push(d); d.meet(); return d;
  }
  let toen = 0; const loop = nu => { const dt = Math.min((nu - toen) / 1000, .1); toen = nu; doeken.forEach(d => d.loop(dt)); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  const opnieuw = [], bij = f => { opnieuw.push(f); f(); };
  let wacht = 0; addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => { doeken.forEach(d => d.meet()); opnieuw.forEach(f => f()); }); });
  if (document.fonts) document.fonts.ready.then(() => { doeken.forEach(d => d.teken()); opnieuw.forEach(f => f()); });

  function hemel(c, b, h, boven = '#cdd6f3', onder = '#ffe3cf') { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, boven); g.addColorStop(1, onder); c.fillStyle = g; c.fillRect(0, 0, b, h); }
  // een vogel van boven: snavel vooruit, vleugels schuin naar achteren. (hx, hy) is de kant op, s de maat
  const vogelpad = (c, x, y, hx, hy, s) => { const px = -hy, py = hx, p = (a, q) => [x + (hx * a + px * q) * s, y + (hy * a + py * q) * s]; c.moveTo(...p(1, 0)); c.lineTo(...p(.25, .28)); c.lineTo(...p(-.35, 1.05)); c.lineTo(...p(-.2, .25)); c.lineTo(...p(-.9, .2)); c.lineTo(...p(-.9, -.2)); c.lineTo(...p(-.2, -.25)); c.lineTo(...p(-.35, -1.05)); c.lineTo(...p(.25, -.28)); c.closePath(); };
  function zwerm(c, z, k, ox = 0, oy = 0, s = 5, kleur = T) { c.beginPath(); for (let i = 0; i < z.n; i++) { const q = Math.hypot(z.u[i], z.v[i]) || 1; vogelpad(c, ox + z.x[i] * k, oy + z.y[i] * k, z.u[i] / q, z.v[i] / q, s); } c.fillStyle = kleur; c.fill(); }
  function een(c, x, y, hx, hy, s, vul, rand = T, dik = 2) { c.beginPath(); vogelpad(c, x, y, hx, hy, s); c.fillStyle = vul; c.fill(); if (dik) { c.lineWidth = dik; c.strokeStyle = rand; c.lineJoin = 'round'; c.stroke(); } }
  const valk = (c, x, y, u, v, s = 17) => { const q = Math.hypot(u, v) || 1; een(c, x, y, u / q, v / q, s, K.valk, '#fff', 2.5); };
  const tekst = (c, x, y, t, m = 15, a = 'left', vet = 600, kleur = T) => { c.font = `${vet} ${m}px Inter, "Segoe UI", sans-serif`; c.textAlign = a; c.lineWidth = 4; c.lineJoin = 'round'; if (kleur === T) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.strokeText(t, x, y); } c.fillStyle = kleur; c.fillText(t, x, y); };

  const maat = (svg, h) => { const b = svg.clientWidth; if (!b) return 0; svg.setAttribute('viewBox', `0 0 ${b} ${typeof h === 'function' ? h(b) : h}`); return b; };
  const woord = (x, y, t, m = 15, o = '') => `<text x="${f1(x)}" y="${f1(y)}" style="font-size:${f1(m)}px" ${o}>${t}</text>`;
  const pijl = (x, y, dx, dy, kleur, dik = 6) => { const l = Math.hypot(dx, dy); if (l < 5) return ''; const hx = dx / l, hy = dy / l, k = Math.min(dik * 2.4, l * .8), ex = x + dx, ey = y + dy, bx = ex - hx * k, by = ey - hy * k; return `<path d="M${f1(x)} ${f1(y)}L${f1(bx)} ${f1(by)}" stroke="${kleur}" stroke-width="${dik}" fill="none"/><path d="M${f1(ex)} ${f1(ey)}L${f1(bx - hy * k * .55)} ${f1(by + hx * k * .55)}L${f1(bx + hy * k * .55)} ${f1(by - hx * k * .55)}Z" fill="${kleur}"/>`; };
  const vogelsvg = (x, y, hoek, s, vul, lijn = 'none', dik = 0) => { const p = [[1, 0], [.25, .28], [-.35, 1.05], [-.2, .25], [-.9, .2], [-.9, -.2], [-.2, -.25], [-.35, -1.05], [.25, -.28]].map(([a, q]) => { const c = Math.cos(hoek), n = Math.sin(hoek); return f1(x + (c * a - n * q) * s) + ' ' + f1(y + (n * a + c * q) * s); }); return `<path d="M${p.join('L')}Z" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round"/>`; };
  function keuzes(plek, rij, begin, doe) {
    plek.innerHTML = rij.map(r => `<button type="button" data-id="${r[0]}" aria-pressed="${r[0] === begin}">${r[1]}</button>`).join('');
    const zet = id => [...plek.children].forEach(k => k.setAttribute('aria-pressed', k.dataset.id === String(id)));
    plek.addEventListener('click', e => { const k = e.target.closest('button'); if (k) { zet(k.dataset.id); doe(k.dataset.id); } }); return zet;
  }
  const w = id => Number($(id).value);
  // alleen schrijven als de zin anders is, zodat een schermlezer niet elke tel opnieuw begint
  const zeg = (id, t) => { const e = $(id); if (e.dataset.t !== t) { e.dataset.t = t; e.innerHTML = t; } };
  window.Teken = { $, T, K, nl, f1, rustig, doek, bij, hemel, vogelpad, zwerm, een, valk, tekst, maat, woord, pijl, vogelsvg, keuzes, w, zeg };
})();
