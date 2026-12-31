/* De tekeningen op gemarmerd papier: verf die op water drijft en in slierten wordt getrokken. De vlakken krijgen aders in hun eigen kleur, de rand is een gekamd patroon.
   De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt marmer() er één keer langs. Punten, strepen en randen waar je iets aan afleest, blijven precies. */
(function () {
  'use strict';
  const T = window.Teken, NS = 'http://www.w3.org/2000/svg', W = 2 * Math.PI;
  /* een tegel die naadloos aansluit: alle golven passen een heel aantal keer. Drie keer verschuiven geeft de draaiingen van verf op water */
  const doek = (n, f) => { const z = document.createElement('canvas'); z.width = z.height = n; const c = z.getContext('2d'), d = c.createImageData(n, n); for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) { const k = f(x / n, y / n); d.data[i] = k[0]; d.data[i + 1] = k[1]; d.data[i + 2] = k[2]; d.data[i + 3] = k[3]; } c.putImageData(d, 0, 0); return z; };
  const draai = (x, y, q) => { const a = x + .11 * Math.sin(W * (y + q)) + .05 * Math.sin(W * (2 * y - x + q * 3)), b = y + .12 * Math.sin(W * (a * 2 + q * 2)) + .04 * Math.cos(W * (3 * x + q)); return [a + .06 * Math.sin(W * (2 * b + q)), b + .05 * Math.sin(W * (3 * a - b))]; };
  /* elke baan verf is aan één kant scherp en loopt aan de andere kant weg, met een dunne witte ader ertussen */
  const aders = (q, banen, sterk) => doek(420, (x, y) => { const [a, b] = draai(x, y, q), v = b * banen + a + .35 * Math.sin(W * (a * 2 - b)), t = v - Math.floor(v), om = Math.floor(v) & 1, wit = Math.max(0, 1 - Math.abs(t - .06) / (.035 + .03 * Math.sin(W * a) ** 2)), fijn = Math.max(0, 1 - Math.abs(t - .62) / .025);
    if (wit > .02) return [255, 255, 255, 240 * wit * sterk]; if (fijn > .02) return [255, 255, 255, 130 * fijn * sterk]; return t < .5 ? [58, 22, 110, 92 * sterk * (1 - t * 2) ** 1.6 * (om ? 1 : .6)] : [255, 255, 255, 74 * sterk * (t - .5) * 2]; });
  const A = [aders(.13, 6, 1), aders(.57, 4, .95), aders(.81, 8, .85)], url = A.map(z => z.toDataURL());
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${url.map((u, i) => `<pattern id="k-marmer${i}" width="${[230, 260, 200][i]}" height="${[150, 130, 120][i]}" patternUnits="userSpaceOnUse"><image href="${u}" width="${[230, 260, 200][i]}" height="${[150, 130, 120][i]}" preserveAspectRatio="none"/></pattern>`).join('')}</defs></svg>`);
  const kopie = (v, o) => { const z = v.cloneNode(false); z.removeAttribute('stroke'); z.removeAttribute('stroke-width'); z.setAttribute('class', 'ader'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };

  function marmer(svg) {
    if (!svg.firstElementChild || svg.querySelector('.ader')) return; let nr = 0;
    [...svg.querySelectorAll('path, rect, circle, ellipse')].forEach(v => {
      const kl = v.getAttribute('fill') || ''; if (v.closest('[data-cijfer]') || !kl || kl === 'none' || kl === 'transparent' || /^#fff(fff)?$/i.test(kl) || v.getAttribute('stroke-dasharray') || kl === T.INKT) return;
      if (v.tagName === 'circle' && +v.getAttribute('r') < 20) { const r = +v.getAttribute('r'); if (r >= 5.5) v.after(kopie(v, { r: r * .5, fill: 'none', stroke: '#fff', 'stroke-width': r * .2, 'stroke-opacity': .7 })); return; }
      const bb = v.getBBox(); if (Math.min(bb.width, bb.height) < 9) return; v.after(kopie(v, { fill: `url(#k-marmer${nr++ % 3})`, ...(svg.id === 'puls-svg' ? { opacity: .35 } : {}) }));
    });
  }
  ['p-terug', 'p-lat', 'p-wereld', 'p-boor', 'p-lucht', 'p-niets', 'puls-svg', 'p-kans', 'p-breed'].forEach(id => { const svg = T.$(id), k = new MutationObserver(() => { marmer(svg); k.takeRecords(); }); k.observe(svg, { childList: true }); });

  /* de Melkweg: dezelfde verf, maar dan in een draaikolk getrokken */
  let kolk = null;
  T.kolk = (c, x, y, R) => { kolk ??= doek(560, (u, v) => { const X = u * 2 - 1, Y = v * 2 - 1, r = Math.hypot(X, Y); if (r > 1 || r < .1) return [0, 0, 0, 0]; const h = Math.atan2(Y, X) / W + .62 * Math.log(r) + .02 * Math.sin(r * 19), b = h * 9 + .5 * Math.sin(W * (h * 2 + r * 1.5)), t = b - Math.floor(b), a = Math.max(0, 1 - Math.abs(t - .5) * 9), rand = Math.min(1, (1 - r) * 30); return a > .02 ? [255, 255, 255, 190 * a * rand] : [110, 70, 190, 46 * Math.sin(t * W / 2) * rand]; }); c.drawImage(kolk, x - R, y - R, 2 * R, 2 * R); };

  /* de rand: strepen verf waar een kam doorheen is gehaald */
  const V = ['#fbf3e4', '#8a5fd6', '#fbf3e4', '#ffc46b', '#f08a4b', '#fbf3e4', '#7fc79b', '#2f9d66', '#fbf3e4', '#a9cdf5', '#4b8fe0', '#e6dcf8'].map(k => [1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16)));
  const kam = doek(480, (x, y) => { const p = x * 10, t = p - Math.floor(p), neer = Math.pow(Math.abs(2 * t - 1), 1.7), w = y * 2 + .17 * neer + .035 * Math.sin(W * x * 2) + .02 * Math.sin(W * (y * 3 + x)), q = (w - Math.floor(w)) * V.length, i = Math.floor(q), f = Math.min(1, (q - i) * 5), a = V[(i + V.length - 1) % V.length], b = V[i]; return [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * f).concat(255); });
  const S = document.documentElement.style; S.setProperty('--kam', `url("${kam.toDataURL()}")`); S.setProperty('--marmer', `url("${url[1]}")`);
  document.querySelectorAll('.proef svg, .proef canvas').forEach(e => { if (!e.id) return; const d = document.createElement('div'); d.className = 'marmerlijst'; e.before(d); d.append(e); });
})();
