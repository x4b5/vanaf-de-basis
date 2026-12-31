/* De tekeningen als glas in lood: stukken gekleurd glas, elk net anders van tint, gevat in donker lood.
   De betekenis blijft: geel glas is licht en aandacht, donkerpaars is zwaarte en macht, rood een breuk, groen een wortel. */
(function () {
  'use strict';
  const { f1, LOOD, LICHT, GROEN, WIT } = T, oudZet = T.zet, RAND = '#2a2342', GLANS = '#7f76a6';
  const hex = k => [1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16));
  const toon = (k, n) => { const doel = n > 0 ? 255 : 0; return '#' + hex(k).map(v => Math.round(v + (doel - v) * Math.abs(n)).toString(16).padStart(2, '0')).join(''); };
  const loting = z => () => (z = z * 16807 % 2147483647) / 2147483647;
  /* de structuur in het glas: slierten en luchtbelletjes, een keer gemaakt */
  const d = document.createElement('canvas'); d.width = d.height = 240; const c = d.getContext('2d'), k = loting(23);
  for (let i = 0; i < 90; i++) { const x = k() * 240, y = k() * 240, l = 30 + k() * 90; c.strokeStyle = k() > 0.45 ? `rgb(255 255 255 / ${(0.04 + k() * 0.1).toFixed(2)})` : `rgb(50 35 100 / ${(0.01 + k() * 0.035).toFixed(2)})`; c.lineWidth = 1 + k() * 4; c.lineCap = 'round'; for (const [p, q] of [[0, 0], [-240, 0], [0, -240], [-240, -240]]) { c.beginPath(); c.moveTo(x + p, y + q); c.quadraticCurveTo(x + p + l * 0.5, y + q - 12 + k() * 2, x + p + l, y + q + 5); c.stroke(); } }
  for (let i = 0; i < 46; i++) { c.fillStyle = 'rgb(255 255 255 / .5)'; c.beginPath(); c.ellipse(k() * 240, k() * 240, 0.7 + k() * 1.5, 0.5 + k(), 0.5, 0, 7); c.fill(); }
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="ruit" width="240" height="240" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)"><image href="${d.toDataURL()}" width="240" height="240"/></pattern></defs></svg>`);
  const lood = (p, dik = 4) => `<path d="${p}" fill="none" stroke="${RAND}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round"/><path d="${p}" fill="none" stroke="${GLANS}" stroke-width="${f1(dik * 0.24)}" stroke-linejoin="round" stroke-linecap="round" transform="translate(${f1(-dik * 0.12)} ${f1(-dik * 0.14)})"/>`;
  /* een stuk glas in zijn loden rand */
  const glas = (p, kleur, dik = 4) => `<path d="${p}" fill="${kleur}"/><path d="${p}" fill="url(#ruit)"/>${dik ? lood(p, dik) : ''}`;
  const vier = (x, y, b, h) => `M${f1(x)} ${f1(y)}h${f1(b)}v${f1(h)}h${f1(-b)}Z`, kring = (x, y, r) => `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 1 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 1 ${f1(-2 * r)} 0Z`;
  /* een veld van scheve ruiten; elke ruit krijgt een tint uit de lijst */
  function veld(b, h, tinten, maat = 74, zaad = 7, dik = 2.4) {
    const r = loting(zaad), n = Math.max(2, Math.round(b / maat)), m = Math.max(2, Math.round(h / maat)), p = [];
    for (let j = 0; j <= m; j++) { p.push([]); for (let i = 0; i <= n; i++) p[j].push([i / n * b + (i && i < n ? (r() - 0.5) * maat * 0.62 : 0), j / m * h + (j && j < m ? (r() - 0.5) * maat * 0.62 : 0)]); }
    let s = '', l = ''; const punt = q => q.map(f1).join(' ');
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const q = [p[j][i], p[j][i + 1], p[j + 1][i + 1], p[j + 1][i]], delen = r() > 0.42 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 2, 3]];
      delen.forEach(e => { const pad = 'M' + e.map(o => punt(q[o])).join('L') + 'Z'; s += `<path d="${pad}" fill="${tinten[Math.floor(r() * tinten.length)]}"/>`; l += pad; });
    }
    return s + `<path d="${vier(0, 0, b, h)}" fill="url(#ruit)"/><path d="${l}" fill="none" stroke="#8c83ad" stroke-width="${dik}" stroke-linejoin="round"/>`;
  }
  const LUCHT = ['#eceafb', '#e3e6fa', '#f3eef9', '#e6dff4', '#f7f3fb', '#dfe8f8'];
  /* een bundel licht: smalle stukken geel glas die uit een punt komen */
  function bundel(x, y0, y1, b0, b1, n = 4) {
    const G = ['#ffe36a', '#ffd322', '#ffec94', '#ffda3e', '#ffe57a']; let s = '';
    for (let i = 0; i < n; i++) { const a = i / n * 2 - 1, e = (i + 1) / n * 2 - 1, breuk = 0.42 + (i % 2) * 0.2, t = q => b0 + (b1 - b0) * q, y = q => y0 + (y1 - y0) * q; [[0, breuk], [breuk, 1]].forEach(([p, q], j) => { s += glas(`M${f1(x + a * t(p))} ${f1(y(p))}L${f1(x + e * t(p))} ${f1(y(p))}L${f1(x + e * t(q))} ${f1(y(q))}L${f1(x + a * t(q))} ${f1(y(q))}Z`, G[(i * 2 + j) % 5], 2.4); }); }
    return s;
  }
  /* een mens: hoofd, schouderdoek en een kleed van vier banen */
  function figuur(x, y, h, vul = '#9db7ea') {
    const p = (a, b) => `${f1(x + a * h)} ${f1(y - b * h)}`, dik = Math.max(1.8, Math.min(4, h * 0.028));
    const basis = vul === WIT ? '#a9bdf0' : vul;
    return glas(`M${p(-0.2, 0)}L${p(-0.13, 0.42)}L${p(-0.03, 0.36)}L${p(-0.05, 0)}Z`, toon(basis, -0.12), dik) + glas(`M${p(-0.05, 0)}L${p(-0.03, 0.36)}L${p(0.05, 0.4)}L${p(0.08, 0)}Z`, toon(basis, 0.3), dik) + glas(`M${p(0.08, 0)}L${p(0.05, 0.4)}L${p(0.13, 0.42)}L${p(0.2, 0)}Z`, basis, dik) +
      glas(`M${p(-0.13, 0.42)}L${p(-0.15, 0.58)}Q${p(0, 0.76)} ${p(0.15, 0.58)}L${p(0.13, 0.42)}L${p(0.05, 0.4)}L${p(-0.03, 0.36)}Z`, toon(basis, 0.52), dik) + glas(kring(x, y - h * 0.84, h * 0.125), '#fff3df', dik);
  }
  /* een zittende hond, naar links kijkend */
  function hond(x, y, h, k = '#c9a06a') {
    const p = (a, b) => `${f1(x + a * h)} ${f1(y - b * h)}`, dik = Math.max(1.8, h * 0.03);
    return glas(`M${p(0.3, 0.06)}Q${p(0.56, 0.1)} ${p(0.5, 0.4)}L${p(0.42, 0.36)}Q${p(0.42, 0.18)} ${p(0.26, 0.2)}Z`, toon(k, -0.15), dik) + glas(`M${p(0.32, 0)}Q${p(0.42, 0.36)} ${p(0.02, 0.62)}L${p(-0.02, 0)}Z`, k, dik) + glas(`M${p(-0.02, 0)}L${p(0.02, 0.62)}L${p(-0.2, 0.56)}L${p(-0.18, 0)}Z`, toon(k, 0.45), dik) +
      glas(`M${p(0.06, 0.6)}L${p(0.08, 0.86)}L${p(-0.16, 0.92)}L${p(-0.44, 0.74)}L${p(-0.42, 0.62)}L${p(-0.2, 0.55)}Z`, toon(k, 0.2), dik) + glas(`M${p(0.08, 0.88)}L${p(0.2, 0.6)}L${p(0.04, 0.62)}L${p(-0.04, 0.88)}Z`, toon(k, -0.3), dik);
  }
  /* een stralenkrans achter een hoofd */
  function krans(x, y, r, n = 10) { let s = ''; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, e = (i + 1) / n * 2 * Math.PI; s += glas(`M${f1(x)} ${f1(y)}L${f1(x + r * Math.cos(a))} ${f1(y + r * Math.sin(a))}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r * Math.cos(e))} ${f1(y + r * Math.sin(e))}Z`, i % 2 ? '#ffe57a' : LICHT, 2); } return s; }
  /* een geslepen steentje, voor een plek op de kaart of een klap */
  const steen = (x, y, r, kleur = LOOD, dik = 2.5) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${kleur}" stroke="${RAND}" stroke-width="${dik}"/><path d="M${f1(x - r * 0.55)} ${f1(y - r * 0.1)}A${f1(r * 0.6)} ${f1(r * 0.6)} 0 0 1 ${f1(x + r * 0.05)} ${f1(y - r * 0.6)}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="${f1(r * 0.2)}" stroke-linecap="round"/>`;
  /* het raam: een veld achter de tekening en een loden lijst eromheen */
  const zet = (id, f) => oudZet(id, b => { const { h, s, kaal } = f(b); return { h, s: (kaal ? '' : veld(b, h, LUCHT, b < 560 ? 74 : 104, id.length * 31 + 5)) + s + `<rect x="2.5" y="2.5" width="${f1(b - 5)}" height="${f1(h - 5)}" rx="4" fill="none" stroke="${RAND}" stroke-width="5" pointer-events="none"/><rect x="2" y="2" width="${f1(b - 4)}" height="${f1(h - 4)}" rx="4" fill="none" stroke="${GLANS}" stroke-width="1" pointer-events="none"/>` }; });
  /* letters staan op een rustige strook, zodat er geen lood doorheen loopt */
  const strook = (x, y, b, h, kleur = '#fbf8ee') => glas(vier(x, y, b, h), kleur, 3);
  Object.assign(T, { RAND, toon, lood, glas, vier, kring, veld, bundel, figuur, hond, krans, steen, zet, strook });
})();
