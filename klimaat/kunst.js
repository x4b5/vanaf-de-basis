/* De tekeningen als geweven wandkleed: linnen ondergrond, vormen die per steek verspringen, lijnen van getwijnd garen en een franje.
   Kleur blijft temperatuur. Alleen decor verspringt per steek; alles waar je een waarde aan afleest, houdt zijn precieze rand. */
(function () {
  'use strict';
  const K = window.Teken, { f1 } = K, oud = { rond: K.rond, vlek: K.vlek, maat: K.maat }, STEEK = 4, NS = 'http://www.w3.org/2000/svg';
  /* het weefsel: korte dwarsdraden die om en om over de schering liggen, met kleine verschillen in het garen */
  const z = document.createElement('canvas'), m = 96, v = 3; z.width = z.height = m * v; const c = z.getContext('2d'); c.scale(v, v);
  let q = 17; const kans = () => (q = q * 16807 % 2147483647) / 2147483647;
  for (let r = 0; r < m / STEEK; r++) {
    const y = r * STEEK, t = kans(); c.fillStyle = t > .5 ? `rgb(255 255 255 / ${((t - .5) * .22).toFixed(3)})` : `rgb(10 25 45 / ${((.5 - t) * .13).toFixed(3)})`; c.fillRect(0, y, m, STEEK);
    for (let i = -1; i < m / 8; i++) { const x = i * 8 + (r % 2) * 4; c.fillStyle = `rgb(255 255 255 / ${(.13 + kans() * .13).toFixed(3)})`; c.beginPath(); c.ellipse(x + 4, y + 1.5, 3.1, .85, 0, 0, 7); c.fill(); c.fillStyle = 'rgb(10 25 45 / .08)'; c.fillRect(x - .35, y + .5, .8, STEEK - .8); if (!x) c.fillRect(m - .35, y + .5, .8, STEEK - .8); }
    c.fillStyle = 'rgb(10 25 45 / .1)'; c.fillRect(0, y + STEEK - .75, m, .75);
  }
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="weef" width="${m}" height="${m}" patternUnits="userSpaceOnUse"><image href="${z.toDataURL()}" width="${m}" height="${m}"/></pattern></defs></svg>`);

  /* een vorm in steken: klein getekend, en elk beeldpunt dat gevuld is wordt een steek */
  const d = document.createElement('canvas'), k = d.getContext('2d', { willReadFrequently: true }); d.width = 340; d.height = 150;
  function steken(p) {
    k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, 340, 150); k.scale(1 / STEEK, 1 / STEEK); k.fill(new Path2D(p)); const a = k.getImageData(0, 0, 340, 150).data; let uit = '';
    for (let y = 0; y < 150; y++) for (let x = 0; x < 340; x++) { if (a[(y * 340 + x) * 4 + 3] < 128) continue; const x0 = x; while (x < 340 && a[(y * 340 + x) * 4 + 3] >= 128) x++; uit += `M${x0 * STEEK} ${y * STEEK}h${(x - x0) * STEEK}v${STEEK + .3}h${(x0 - x) * STEEK}z`; }
    return uit;
  }
  const kring = (x, y, r) => `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 1 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 1 ${f1(-2 * r)} 0Z`;
  const vlek = (p, vul, o = '') => oud.vlek(steken(p), vul, o);
  const rond = (x, y, r, vul, dik = 0, lijn = K.T) => r < 24 ? oud.rond(x, y, r, vul, dik, lijn) : vul === 'none' ? '' : (dik ? vlek(kring(x, y, r + STEEK), lijn) : '') + vlek(kring(x, y, r), vul);

  /* het weefsel over een hele tekening, met de letters erbovenop */
  function weef(svg) {
    svg.querySelectorAll('.weefsel').forEach(e => e.remove()); const [, , b, h] = (svg.getAttribute('viewBox') || '0 0 300 150').split(' ').map(Number);
    const rechthoek = (x, y, w, u, r = 0) => { const e = document.createElementNS(NS, 'rect'); Object.entries({ x, y, width: w, height: u, rx: r, fill: 'url(#weef)', class: 'weefsel', 'pointer-events': 'none' }).forEach(a => e.setAttribute(...a)); return e; };
    if (svg.id === 'hitte-svg') svg.querySelectorAll(':scope > rect').forEach(e => svg.append(rechthoek(...['x', 'y', 'width', 'height', 'rx'].map(a => e.getAttribute(a)))));
    else svg.append(rechthoek(0, 0, b, svg.dataset.franje ? h - svg.dataset.franje : h));
    svg.querySelectorAll('text').forEach(t => svg.append(t));
  }
  // de code vult een tekening direct nadat ze de maat heeft gevraagd; daarna komt het weefsel eroverheen
  const maat = (svg, h) => { const b = oud.maat(svg, h); if (b) queueMicrotask(() => weef(svg)); return b; };
  // garen: een lijn met een lichte draad eromheen gedraaid
  const garen = (p, dik = 4) => `<path d="${p}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="${dik}" stroke-dasharray="2 5" stroke-linejoin="round"/>`;
  // franje onderaan: per streep twee draden in zijn eigen kleur
  const franje = (kleuren, b, y, l) => { const s = b / kleuren.length; let uit = ''; kleuren.forEach((kl, i) => { const n = Math.max(1, Math.round(s / 3.2)); for (let j = 0; j < n; j++) { const x = (i + (j + .5) / n) * s; uit += `<path d="M${f1(x)} ${y - 1}q${f1((kans() - .5) * 5)} ${l * .5} ${f1((kans() - .5) * 3)} ${f1(l * (.78 + kans() * .2))}" fill="none" stroke="${kl}" stroke-width="${f1(Math.min(2.4, s / n * .85))}" stroke-linecap="round"/>`; } }); return uit; };
  Object.assign(K, { rond, vlek, glad: oud.vlek, steken, kring, weef, maat, garen, franje });
  /* onder elke tekening een zoom met ingeweven ruiten en een linnen franje */
  let zoom = '<rect width="96" height="14" fill="#efe9d8"/><path d="M0 1.2H96M0 12.8H96" stroke="#0d2b45" stroke-width="1.6"/>', draden = '';
  for (let i = 0; i < 4; i++) for (const [dy, w] of [[3, 2], [5, 6], [7, 10], [9, 6], [11, 2]]) zoom += `<rect x="${i * 24 + 12 - w}" y="${dy - 1}" width="${w * 2}" height="2.1" fill="#0d2b45"/>`;
  for (let i = 0; i < 4; i++) zoom += `<rect x="${i * 24 + 9}" y="6" width="6" height="2" fill="#efe9d8"/>`;
  for (let i = 0; i < 24; i++) draden += `<path d="M${i * 4 + 2} 14q${f1((kans() - .5) * 4)} 6 ${f1((kans() - .5) * 2)} ${f1(9 + kans() * 3)}" stroke="${i % 2 ? '#d8ceb2' : '#c9bd9c'}" stroke-width="2" stroke-linecap="round" fill="none"/>`;
  document.documentElement.style.setProperty('--zoom', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="${NS}" width="96" height="27">${draden}${zoom}</svg>`)}")`);
  document.querySelectorAll('.plaat > svg:not(#hitte-svg)').forEach(e => { const r = document.createElement('div'); r.className = 'franje'; e.after(r); });
  // de vaste tekening van de luchtlagen staat in de pagina zelf
  document.querySelectorAll('.plaat svg:not([id])').forEach(weef);
})();
