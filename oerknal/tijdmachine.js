/* De tijdmachine bovenaan: een doos heelal van een biljoenste seconde tot nu. Tijd, warmte en maat zijn berekend in heelal.js.
   De korrels zijn een schema: ze laten zien wat er bestond, niet hoeveel of hoe groot. */
(function () {
  'use strict';
  const K = window.Korrel, H = window.Heelal, { $, klem, glad, bol } = K, J = H.JAAR, r = K.dobbel(7);
  const EIND = Math.log10(H.bijWarmte(H.T0).t), vanSchuif = v => 10 ** (-12 + v / 1000 * (EIND + 12)), naarSchuif = t => (Math.log10(t) + 12) / (EIND + 12) * 1000;
  const HALTES = [
    [1e-12, 'Soep', 'De bouwstenen van protonen, de <b>quarks</b>, zwerven los rond tussen licht en elektronen. Zo heet kunnen deeltjesversnellers het nog net namaken.'],
    [2.2e-5, 'Protonen', 'Het is genoeg afgekoeld. Quarks klonteren per drie samen tot <b>protonen en neutronen</b>.'],
    [1, 'Eén seconde', 'Neutrino’s, heel lichte deeltjes die bijna nergens op reageren, botsen niet meer en vliegen voortaan ongestoord door. Het aantal neutronen ligt bijna vast: ongeveer één op de zes kerndeeltjes is een neutron, de rest zijn protonen.'],
    [216, 'Helium', 'Protonen en neutronen plakken aan elkaar tot <b>heliumkernen</b>. Na een kwartier is het voorbij.'],
    [372000 * J, 'Licht vrij', 'Elektronen gaan om de kernen draaien. De eerste <b>atomen</b> bestaan, de mist trekt op en het licht vliegt weg.'],
    [6e7 * J, 'Donker', 'Er is gas, maar er zijn nog bijna nergens sterren die licht geven. Zwaartekracht trekt het gas langzaam naar de plekken waar net iets meer is. Na ruwweg honderd miljoen jaar ontstaan daar de eerste sterren.'],
    [2.8e8 * J, 'Sterrenstelsels', 'Waar veel gas samenkomt, ontstaan steeds meer sterren bij elkaar. Zo groeien de eerste sterrenstelsels. Het verste stelsel waarvan de afstand echt gemeten is, heet MoM-z14. We zien het zoals het was toen het heelal 280 miljoen jaar oud was.'],
    [9.22e9 * J, 'De aarde', 'In een van de sterrenstelsels ontstaat uit gas en stof de zon, met planeten eromheen.'],
    [10 ** EIND, 'Nu', 'De gloed van het begin is er nog, afgekoeld tot 2,7 graden boven het absolute nulpunt. Dat is de laagst mogelijke temperatuur, ruim 273 graden onder nul.']
  ];
  const N = 144, P = Array.from({ length: N }, (_, i) => ({ x: r(), y: r(), f: r() * 6.28, g: r() * 6.28, v: 0.6 + r() * 0.8, n: i % 8 === 7, q: [0, 1, 2].map(() => [r() - 0.5, r() - 0.5]), ex: r(), ey: r() }));
  /* kernen: groepjes van twee neutronen en twee protonen */
  const neutr = P.filter(p => p.n), los = P.filter(p => !p.n); for (let i = 0; i < neutr.length; i += 2) { const g = [neutr[i], neutr[i + 1], los[i], los[i + 1]], k = { x: r(), y: r() }; g.forEach((p, j) => { p.kern = k; p.plek = [[-1, -1], [1, 1], [1, -1], [-1, 1]][j]; }); }
  const LICHTEN = Array.from({ length: 34 }, () => ({ x: r(), y: r(), a: r() * 6.28 })), KNOPEN = [[0.13, 0.3], [0.3, 0.62], [0.46, 0.26], [0.57, 0.72], [0.71, 0.4], [0.88, 0.68], [0.9, 0.2], [0.1, 0.82]].map(([x, y], i) => ({ x, y, s: 0.8 + (i * 37 % 10) / 16, a: i * 1.3 }));
  P.forEach(p => { const q = p.thuis = p.kern || p; p.knoop = KNOPEN.reduce((b, k) => Math.hypot(k.x - q.x, (k.y - q.y) * 0.6) < Math.hypot(b.x - q.x, (b.y - q.y) * 0.6) ? k : b); });
  let stand = H.bijTijd(1e-12), klok = 0, wacht = 0;

  function teken(dt = 0) {
    const el = $('machine'), { c, b, h } = K.canvas(el), T = stand.T, m = b < 600 ? 0.75 : 1, lg = Math.log10(T); klok += dt * klem(lg / 6, 0.12, 2.2);
    c.fillStyle = K.achtergrond(T); c.fillRect(0, 0, b, h);
    const los3 = glad(lg, 12, 12.9), kern = 1 - glad(lg, 8.94, 9.25), atoom = 1 - glad(T, 2900, 4200), klont = 1 - glad(lg, 1.45, 2.4), ster = 1 - glad(lg, 1.6, 1.95), stelsel = 1 - glad(lg, 1.1, 1.62);
    const plek = p => {
      const w = 0.012 + 0.03 * klem(lg / 12); let x = p.x + Math.sin(klok * p.v + p.f) * w, y = p.y + Math.cos(klok * p.v * 0.9 + p.g) * w * 1.6;
      if (p.kern && kern) { const kx = p.kern.x + Math.sin(klok * 0.7 + p.kern.y * 9) * w, ky = p.kern.y + Math.cos(klok * 0.6 + p.kern.x * 9) * w * 1.6; x += (kx + p.plek[0] * 4.2 * m / b - x) * kern; y += (ky + p.plek[1] * 4.2 * m / h - y) * kern; }
      if (klont) { const k = p.knoop, f = klont * 0.86; const dx = p.kern ? p.plek[0] * 2.4 * m / b : 0, dy = p.kern ? p.plek[1] * 2.4 * m / h : 0; x += (k.x + (p.thuis.x - k.x) * 0.25 + dx - x) * f; y += (k.y + (p.thuis.y - k.y) * 0.25 + dy - y) * f; }
      return [x * b, y * h];
    };
    /* licht: gebroken weg in de mist, rechte lijnen daarna, en steeds langere golven */
    const golf = klem(3 + (1 - klem(lg / 5)) * 22, 3, 25) * m, zichtbaar = lg > 2.2 ? 1 : 0.35; c.lineWidth = 2.6 * m; c.strokeStyle = K.LICHT; c.globalAlpha = zichtbaar;
    LICHTEN.forEach(l => { const v = dt * 0.16; if (atoom < 0.5 && Math.random() < dt * 5) l.a = Math.random() * 6.28; l.x += Math.cos(l.a) * v; l.y += Math.sin(l.a) * v * b / h; l.x -= Math.floor(l.x); l.y -= Math.floor(l.y); c.save(); c.translate(l.x * b, l.y * h); c.rotate(l.a); c.beginPath(); const n = 26 * m; for (let i = -n; i <= n; i += 2) { const y = Math.sin(i / golf * 2.2) * 5 * m; i === -n ? c.moveTo(i, y) : c.lineTo(i, y); } c.stroke(); c.restore(); });
    c.globalAlpha = 1;
    P.forEach(p => {
      const [x, y] = plek(p), R = (klont ? 5.4 - 2.6 * klont : 5.4) * m;
      if (los3 > 0.02) p.q.forEach(([qx, qy], i) => bol(c, x + qx * los3 * 0.16 * b, y + qy * los3 * 0.3 * h, 2.7 * m, (p.n ? i > 0 : i > 1) ? K.NEUTRON : K.PROTON));
      if (los3 < 0.98) { c.globalAlpha = 1 - los3; bol(c, x, y, R, p.n ? K.NEUTRON : K.PROTON); c.globalAlpha = 1; }
      if (p.n) return; // evenveel elektronen als protonen
      const ho = klok * 3 * p.v + p.f, ax = x + Math.cos(ho) * 11 * m, ay = y + Math.sin(ho) * 11 * m, ex = (p.ex + Math.sin(klok * p.v * 1.7 + p.g) * 0.06) * b, ey = (p.ey + Math.cos(klok * p.v * 1.5 + p.f) * 0.1) * h;
      if (klont < 0.6) { if (atoom > 0.6) { c.lineWidth = 1; c.globalAlpha = (1 - klont / 0.6) * 0.5; bol(c, x, y, 11 * m, null, K.ELEKTRON); } c.globalAlpha = 1 - klont / 0.6; bol(c, ex + (ax - ex) * atoom, ey + (ay - ey) * atoom, 2.6 * m, K.ELEKTRON); c.globalAlpha = 1; }
    });
    if (ster) KNOPEN.forEach(k => { const x = k.x * b, y = k.y * h; c.save(); c.translate(x, y); c.rotate(k.a + klok * 0.4); c.globalAlpha = ster;
      if (stelsel) { c.scale(1, 0.55); for (let i = 0; i < 90; i++) { const q = i / 90, R = (6 + q * 46 * k.s) * m * (0.45 + 0.55 * stelsel), a = q * 5.4 + (i % 2) * Math.PI + Math.sin(i * 7.7) * 0.22; bol(c, Math.cos(a) * R, Math.sin(a) * R, (i % 5 === 0 ? 3 : 1.9) * m, i % 5 === 0 ? '#fff' : i % 3 ? '#ffc53d' : K.LICHT); } bol(c, 0, 0, 7 * m * k.s, '#fff3c4'); }
      else { for (let i = 0; i < 5; i++) { const a = i * 1.26, R = i ? 12 * m : 0; bol(c, Math.cos(a) * R, Math.sin(a) * R, 4.6 * m, '#fff'); bol(c, Math.cos(a) * R, Math.sin(a) * R, 3 * m, '#ffc53d'); } } c.restore(); });
    c.globalAlpha = 1;
  }

  function zet() {
    const t = vanSchuif(+$('tijd').value); stand = H.bijTijd(t);
    $('o-tijd').textContent = t > 13.7e9 * J ? '13,8 miljard jaar' : K.duur(t); $('m-warm').textContent = K.warmte(stand.T); $('m-maat').textContent = K.lengte(stand.a * 2 * H.STRAAL * H.LJ);
    let i = HALTES.length - 1; while (i && t < HALTES[i][0] * 0.55) i--; $('m-tekst').innerHTML = HALTES[i][2];
    document.querySelectorAll('#m-haltes button').forEach((k, j) => k.setAttribute('aria-pressed', j === i)); teken();
  }
  $('m-haltes').innerHTML = HALTES.map(([, n], i) => `<button type="button" data-i="${i}" aria-pressed="false">${n}</button>`).join('');
  $('m-haltes').addEventListener('click', e => { const k = e.target.closest('[data-i]'); if (!k) return; const van = +$('tijd').value, naar = naarSchuif(HALTES[k.dataset.i][0]); cancelAnimationFrame(wacht); if (K.rustig) { $('tijd').value = naar; return zet(); } const s0 = performance.now(); const stap = s => { const f = klem((s - s0) / 900); $('tijd').value = van + (naar - van) * f * f * (3 - 2 * f); zet(); if (f < 1) wacht = requestAnimationFrame(stap); }; wacht = requestAnimationFrame(stap); });
  $('tijd').addEventListener('input', () => { cancelAnimationFrame(wacht); zet(); }); addEventListener('resize', () => teken()); zet();
  if (!K.rustig) K.loop($('machine'), teken);

  /* de maatbalk bij elke halte in de tekst: tijd en warmte uit hetzelfde model */
  document.querySelectorAll('[data-t]').forEach(p => { const s = H.bijTijd(Number(p.dataset.t)); p.style.setProperty('--gloed', K.achtergrond(s.T)); const w = p.querySelector('.warm'); if (w) w.textContent = K.warmte(s.T); });
})();

/* de tijdlijn die in beeld blijft: welke halte lees je nu */
(function () {
  'use strict';
  const links = [...document.querySelectorAll('.strip a')], haltes = links.map(a => document.querySelector(a.hash)), balk = document.querySelector('.strip .kolom'); let vorig = -1;
  const kijk = () => { let nu = -1; haltes.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * 0.4) nu = i; }); if (nu === vorig) return; vorig = nu; links.forEach((a, i) => i === nu ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); if (nu >= 0) balk.scrollLeft = links[nu].offsetLeft - balk.clientWidth / 2 + links[nu].offsetWidth / 2; };
  addEventListener('scroll', kijk, { passive: true }); kijk();
})();
