/* De tekeningen als ingelegd steen, zoals oude Italiaanse speeltafels: een blad van groene steen, fiches van rode jaspis, wit marmer, gele steen en blauwe lapis, en een marmeren rand met ruiten.
   De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt leg() er één keer langs. Kleine fiches krijgen elk een net andere tint, zonder extra vormen, zodat duizend stuks vlot blijven. */
(function () {
  'use strict';
  const T = window.T, NS = 'http://www.w3.org/2000/svg', V = 2; let q = 31; const kans = () => (q = q * 16807 % 2147483647) / 2147483647;
  /* steen: wolken en barstjes die doorlopen over de rand van de tegel */
  const steen = (n, wolken, aders) => { const z = document.createElement('canvas'); z.width = z.height = n * V; const c = z.getContext('2d'), rond = f => { for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { c.save(); c.translate(dx, dy); f(); c.restore(); } }; c.scale(V, V);
    for (const [aantal, k, sterk, r0] of wolken) for (let i = 0; i < aantal; i++) { const x = kans() * n, y = kans() * n, r = r0 * (.4 + kans()); rond(() => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgb(${k} / ${sterk})`); g.addColorStop(1, `rgb(${k} / 0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }); }
    for (const [aantal, k, sterk, dik] of aders) for (let i = 0; i < aantal; i++) { let x = kans() * n, y = kans() * n, h = kans() * 7; const p = [[x, y]]; for (let j = 0; j < 9; j++) { h += (kans() - .5) * 1.3; x += Math.cos(h) * n / 11; y += Math.sin(h) * n / 11; p.push([x, y]); } const a = sterk * (.5 + kans() * .7), w = dik * (.4 + kans()); rond(() => { c.strokeStyle = `rgb(${k} / ${a})`; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); p.forEach(m => c.lineTo(...m)); c.stroke(); }); }
    return z.toDataURL(); };
  const S = { blad: steen(260, [[26, '255 255 255', .3, 46], [22, '60 120 70', .13, 40]], [[9, '255 255 255', .55, 1.5], [7, '50 110 65', .22, 1]]), marmer: steen(150, [[14, '120 130 125', .1, 34]], [[8, '110 122 120', .32, 1], [3, '200 160 90', .3, .8]]), kleur: steen(120, [[20, '255 255 255', .22, 20], [18, '40 0 10', .13, 16]], [[5, '255 240 220', .5, .8], [5, '40 0 10', .3, .7]]) }, N = { blad: 260, marmer: 150, kleur: 120 };
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.keys(S).map(k => `<pattern id="k-${k}" width="${N[k]}" height="${N[k]}" patternUnits="userSpaceOnUse"><image href="${S[k]}" width="${N[k]}" height="${N[k]}"/></pattern>`).join('')}</defs></svg>`);
  const kopie = (v, o) => { const z = v.cloneNode(false); z.removeAttribute('stroke'); z.removeAttribute('stroke-width'); z.setAttribute('class', 'inleg'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const TINT = { [T.ROOD]: ['#d3222a', '#c71c27', '#dc3a34', '#bf1d2c'], [T.WIT]: ['#ffffff', '#f7f8f3', '#fdfcf6', '#f1f4ee'], [T.GEEL]: ['#ffc928', '#f9bf1c', '#ffd24a'], [T.BLAUW]: ['#2456d6', '#1f4cc4', '#3465dd'] };
  function leg(svg) {
    if (!svg.firstElementChild || svg.querySelector('.inleg')) return;
    [...svg.querySelectorAll('rect, circle, path')].forEach((v, i) => {
      let kl = v.getAttribute('fill') || 'none'; if (/^#fff$/i.test(kl)) kl = T.WIT; if (i === 0) { v.after(kopie(v, { fill: 'url(#k-blad)' })); return; } if (kl === 'none' || kl === 'transparent' || v.getAttribute('fill-opacity') || v.getAttribute('opacity')) return;
      const rond = v.tagName === 'circle', maat = rond ? 2 * +v.getAttribute('r') : Math.min(+v.getAttribute('width') || 99, +v.getAttribute('height') || 99);
      if (rond && maat < 18) { const t = TINT[kl]; if (t) v.setAttribute('fill', t[(i * 7 + (i >> 3)) % t.length]); return; }
      if (kl === T.LAKEN) { v.after(kopie(v, { fill: 'url(#k-blad)' })); return; } // vlakje achter tekst: loopt door in het blad
      if (maat < 5) return; const z = [kopie(v, { fill: `url(#${kl === T.WIT ? 'k-marmer' : 'k-kleur'})` })];
      if (!v.getAttribute('stroke') && maat < 200) z.push(kopie(v, { fill: 'none', stroke: T.INKT, 'stroke-opacity': .5, 'stroke-width': .9 })); v.after(...z);
    });
  }
  const zet = T.zet; T.zet = (id, f) => zet(id, b => { queueMicrotask(() => leg(T.$(id))); return f(b); });

  /* de rand: wit marmer met ruiten van lapis en jaspis, in elke hoek een bloem */
  const ruit = (x, y, k, d) => `<path d="M${x - (d ? 5 : 8)} ${y}L${x} ${y - (d ? 8 : 5)}L${x + (d ? 5 : 8)} ${y}L${x} ${y + (d ? 8 : 5)}Z" fill="${k}" stroke="#17321f" stroke-width=".6"/>`, stip = (x, y) => `<circle cx="${x}" cy="${y}" r="2" fill="#e0a92a" stroke="#17321f" stroke-width=".5"/>`;
  const zij = (x, y, d) => d ? ruit(x, y + 8, '#2456d6', 1) + stip(x, y + 20) + ruit(x, y + 32, '#c02430', 1) + stip(x, y + 44) : ruit(x + 8, y, '#2456d6') + stip(x + 20, y) + ruit(x + 32, y, '#c02430') + stip(x + 44, y);
  const hoek = (x, y) => `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" fill="#2f6b47" stroke="#17321f" stroke-width=".6"/>${[0, 90, 180, 270].map(h => `<ellipse cx="${x}" cy="${y - 3.4}" rx="1.700" ry="3" fill="#fbf9f0" transform="rotate(${h} ${x} ${y})"/>`).join('')}<circle cx="${x}" cy="${y}" r="1.500" fill="#e0a92a"/>`;
  document.documentElement.style.setProperty('--steenrand', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="84" height="84"><rect width="84" height="84" fill="#f6f4ea"/><path d="M0 14Q20 4 40 12T84 6M0 76Q30 70 50 80T84 74M6 0Q12 40 5 84M78 0Q72 40 80 84" fill="none" stroke="#8b9a94" stroke-opacity=".35" stroke-width=".8"/><rect x=".6" y=".6" width="82.800" height="82.800" fill="none" stroke="#17321f" stroke-width="1.200"/><rect x="17.200" y="17.200" width="49.600" height="49.600" fill="none" stroke="#17321f" stroke-width="1.400"/>${zij(18, 9)}${zij(18, 75)}${zij(9, 18, 1)}${zij(75, 18, 1)}${hoek(9, 9)}${hoek(75, 9)}${hoek(9, 75)}${hoek(75, 75)}</svg>`)}")`);
  document.querySelectorAll('.plaat > svg').forEach(e => { const d = document.createElement('div'); d.className = 'steenlijst'; e.before(d); d.append(e); });
})();
