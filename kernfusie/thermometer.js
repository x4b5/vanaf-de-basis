/* De thermometer naast het verhaal, en het vat bovenaan. De haltes komen uit de secties in index.html: data-graden en data-naam. */
(function () {
  'use strict';
  const { getal, graden, canvas, loop, rustig, INKT } = window.Neon, $ = id => document.getElementById(id);
  const LAAG = Math.log10(20), HOOG = Math.log10(150e6), deel = t => (Math.log10(t) - LAAG) / (HOOG - LAAG);
  const haltes = [...document.querySelectorAll('.halte')], buis = $('buis'), top = haltes.findIndex(h => h.id === 'reactor');
  haltes.forEach((h, i) => {
    const t = Number(h.dataset.graden), k = document.createElement('button');
    k.type = 'button'; k.className = i <= top ? 'op' : 'neer'; k.setAttribute('aria-label', `${i + 1}. ${h.dataset.naam}, ${graden(t)}`);
    k.innerHTML = `<b>${i + 1}</b><span>${h.dataset.naam}</span>`; k.title = h.dataset.naam;
    // haltes met dezelfde temperatuur staan op de terugweg boven elkaar
    const later = haltes.slice(i + 1).filter(a => a.dataset.graden === h.dataset.graden).length;
    k.style.bottom = `calc(${(deel(t) * 100).toFixed(1)}% + ${i > top ? later * 36 : i === 1 ? -10 : i === 2 ? 14 : 0}px)`;
    k.addEventListener('click', () => { h.scrollIntoView({ behavior: rustig ? 'auto' : 'smooth' }); });
    buis.append(k);
  });
  const knoppen = [...buis.querySelectorAll('button')];

  // koel blauw, dan oranje, dan roze
  const KLEUR = [[0, [216, 234, 255]], [0.35, [255, 226, 178]], [0.8, [255, 200, 222]], [1, [246, 178, 246]]];
  function gloed(f) { const i = Math.max(1, KLEUR.findIndex(([p]) => p >= f)), [a, ka] = KLEUR[i - 1], [b, kb] = KLEUR[i], m = (f - a) / (b - a); return 'rgb(' + ka.map((v, j) => Math.round(v + (kb[j] - v) * m)).join(' ') + ')'; }
  function meet() {
    const lijn = innerHeight * 0.45; let nu = 0, t = LAAG, bij = -1;
    haltes.forEach((h, i) => {
      const r = h.getBoundingClientRect(), tot = Math.log10(h.dataset.graden), vorige = i ? Math.log10(haltes[i - 1].dataset.graden) : LAAG;
      // de meter klimt in het laatste stuk van de vorige halte
      const aanloop = Math.max(0, Math.min(1, 1 - (r.top - lijn) / 420));
      if (aanloop > 0) t = vorige + (tot - vorige) * aanloop;
      if (r.top < lijn) bij = i;
    });
    nu = 10 ** t; const f = Math.max(0, Math.min(1, deel(nu)));
    $('graden').textContent = getal(Number(nu.toPrecision(nu < 100 ? 2 : 3)));
    const v = $('vulling'); v.style.height = `calc(${(f * 100).toFixed(1)}% - 6px)`; v.style.width = innerWidth <= 900 ? `calc(${(f * 100).toFixed(1)}% - 4px)` : '';
    $('meter').style.setProperty('--gloed', gloed(f));
    knoppen.forEach((k, i) => i === bij ? k.setAttribute('aria-current', 'step') : k.removeAttribute('aria-current'));
  }
  let wacht = false; const vraag = () => { if (!wacht) { wacht = true; requestAnimationFrame(() => { wacht = false; meet(); }); } };
  addEventListener('scroll', vraag, { passive: true }); addEventListener('resize', vraag); meet();

  /* het vat bovenaan */
  const MERK = [[20, 'een kamer'], [100, 'kokend water'], [1100, 'lava'], [1540, 'smeltend ijzer'], [5500, 'de buitenkant van de zon'], [30000, 'een bliksemflits'], [15e6, 'het hart van de zon'], [150e6, 'het hart van een fusiereactor']];
  const schuif = $('heet'), el = $('p-heet'), temp = () => 10 ** (LAAG + schuif.value / 1000 * (HOOG - LAAG));
  const D = Array.from({ length: 70 }, (_, i) => ({ x: (i * 0.7549) % 1, y: (i * 0.5698) % 1, h: i * 2.4 }));
  const hoogte = t => { const mm = t / 100; return mm < 10 ? getal(mm, mm < 2 ? 1 : 0) + ' millimeter' : mm < 1000 ? getal(mm / 10, mm < 100 ? 1 : 0) + ' centimeter' : mm < 1e6 ? getal(mm / 1000) + ' meter' : getal(mm / 1e6, 1) + ' kilometer'; };
  function zegHeet() {
    const t = temp(), m = MERK.reduce((a, b) => Math.abs(Math.log(b[0] / t)) < Math.abs(Math.log(a[0] / t)) ? b : a), scheel = t / m[0];
    $('o-heet').textContent = graden(t);
    $('heet-tekst').textContent = `${scheel > 1.25 ? 'Heter dan ' : scheel < 0.8 ? 'Minder heet dan ' : 'Ongeveer de temperatuur van '}${m[1]}. Op een thermometer waar kokend water 1 millimeter hoog staat, staat dit ${hoogte(t)} hoog.`;
  }
  function vat(dt) {
    const { c, b, h } = canvas(el), f = schuif.value / 1000, snel = 0.02 + f * f * 1.1, plasma = Math.max(0, Math.min(1, (f - 0.36) / 0.12));
    const g = c.createLinearGradient(0, 0, 0, h), k = gloed(f); g.addColorStop(0, '#fff'); g.addColorStop(1, k); c.fillStyle = g; c.fillRect(0, 0, b, h);
    c.lineCap = 'round';
    for (const d of D) {
      d.x += Math.cos(d.h) * snel * dt; d.y += Math.sin(d.h) * snel * dt * 2;
      if (d.x < 0 || d.x > 1) { d.h = Math.PI - d.h; d.x = Math.max(0, Math.min(1, d.x)); } if (d.y < 0 || d.y > 1) { d.h = -d.h; d.y = Math.max(0, Math.min(1, d.y)); }
      const x = 16 + d.x * (b - 32), y = 16 + d.y * (h - 32), s = snel * 34, r = 9;
      c.strokeStyle = 'rgb(255 79 200 / .35)'; c.lineWidth = 9; c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(d.h) * s, y - Math.sin(d.h) * s); c.stroke();
      c.lineWidth = 2.5; c.strokeStyle = INKT;
      // eerst zit het elektron om de kern, later vliegt het los
      const los = r + 5 + plasma * 22; let ex = x + Math.cos(d.h * 3 + performance.now() / 260) * los, ey = y + Math.sin(d.h * 3 + performance.now() / 260) * los;
      const w = (p, q) => { const u = ((p + q) % 2 + 2) % 2; return u < 1 ? u : 2 - u; }, nu = performance.now() / 1000;
      ex += (16 + w(d.h, nu * 0.9 * Math.cos(d.h * 5)) * (b - 32) - ex) * plasma; ey += (16 + w(d.h * 1.7, nu * 0.9 * Math.sin(d.h * 5)) * (h - 32) - ey) * plasma;
      c.fillStyle = '#ff4fc8'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#3d8bff'; c.beginPath(); c.arc(ex, ey, 4, 0, 7); c.fill();
    }
  }
  schuif.addEventListener('input', zegHeet); zegHeet(); loop(el, vat);
})();
