/* Gereedschap voor de tekeningen: het stembiljet. Een zetel is een rondje; rood potlood = doet mee of stemt voor, leeg = niet.
   Elke tekening krijgt de breedte van haar plek op het scherm als maat, zodat tekst overal even groot blijft. */
(function () {
  'use strict';
  const { FRACTIES } = Data, INKT = '#1c2340', ROOD = '#d3202f', LIJN = '#8d97ab', VEL = '#f4fbf9';
  const $ = id => document.getElementById(id), f1 = n => Number(n.toFixed(1)), nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const breed = el => Math.max(280, Math.round(el.clientWidth || el.parentNode.clientWidth || 600));
  const zet = (el, w, h, s) => { el.setAttribute('viewBox', `0 0 ${w} ${h}`); el.innerHTML = s; };
  const t = (x, y, s, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.a || 'middle'}" style="font-size:${o.m || 15}px${o.v ? ';font-weight:600' : ''}${o.k ? ';fill:' + o.k : ''}">${s}</text>`;
  // een zetel; aan = met rood potlood ingekleurd
  const zetel = (x, y, r, aan, extra = '', leeg = '#fff') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${leeg}" stroke="${aan ? '#8f1220' : LIJN}" stroke-width="1.4"${extra}/>` + (aan ? `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r * .86)}" ry="${f1(r * .7)}" transform="rotate(-38 ${f1(x)} ${f1(y)})" fill="${ROOD}" pointer-events="none"/><path d="M${f1(x - r * .5)} ${f1(y + r * .25)}L${f1(x + r * .3)} ${f1(y - r * .5)}M${f1(x - r * .1)} ${f1(y + r * .55)}L${f1(x + r * .55)} ${f1(y - r * .1)}" stroke="#f08a93" stroke-width="${f1(r * .16)}" pointer-events="none"/>` : '');

  // plekken in een halve cirkel, van links naar rechts
  function halfrond(n, rijen, cx, cy, binnen, buiten) {
    const stralen = Array.from({ length: rijen }, (_, i) => binnen + (buiten - binnen) * i / (rijen - 1)), som = stralen.reduce((a, b) => a + b, 0);
    const per = stralen.map(r => Math.round(n * r / som)); per[rijen - 1] += n - per.reduce((a, b) => a + b, 0);
    return stralen.flatMap((r, i) => Array.from({ length: per[i] }, (_, k) => { const h = Math.PI * (1 - k / (per[i] - 1)); return { x: cx + r * Math.cos(h), y: cy - r * Math.sin(h), h, r }; })).sort((a, b) => b.h - a.h || a.r - b.r);
  }
  /* Een zaal vol zetels. lijst = [{id, naam, n}], aan = verzameling van ids. Het grote getal is het aantal rode zetels.
     Klikken op een zetel: luister op [data-fractie]. */
  function zaal(el, lijst, aan, nodig) {
    const w = breed(el), n = lijst.reduce((s, f) => s + f.n, 0), marge = w < 420 ? 12 : Math.min(74, w * .1), R = Math.min((w - 2 * marge) / 2, 330), cx = w / 2, cy = R + (marge > 12 ? 34 : 14), rijen = n > 100 ? 7 : 5, binnen = R * .42;
    const plek = halfrond(n, rijen, cx, cy, binnen, R), r = Math.min((R - binnen) / (rijen - 1) * .43, Math.PI * R / (n * R / (rijen * (binnen + R) / 2)) * .44);
    let i = 0, s = `<rect width="${w}" height="${cy + 18}" rx="12" fill="${VEL}"/>`, rood = 0;
    lijst.forEach((f, k) => {
      const stuk = plek.slice(i, i + f.n), ja = aan.has(f.id); i += f.n; if (ja) rood += f.n;
      s += `<g data-fractie="${f.id}" ${f.tk === 0 ? '' : ' style="cursor:pointer"'}><title>${f.naam}: ${f.n} ${f.n === 1 ? 'zetel' : 'zetels'}</title>${stuk.map(p => zetel(p.x, p.y, r, ja, '', k % 2 ? '#dfe5ee' : '#fff')).join('')}</g>`;
      if (marge > 12 && f.n >= n / 22) { const h = stuk.reduce((a, p) => a + p.h, 0) / f.n, q = R + r + 11, c = Math.cos(h); if (Math.abs(c) * q + Helder.wijd(f.kort || f.naam, 600) * 14 < w / 2 || Math.abs(c) < .2) s += t(cx + q * c, cy - q * Math.sin(h) + 4, f.kort || f.naam, { m: 14, v: ja, a: c < -.2 ? 'end' : c > .2 ? 'start' : 'middle' }); }
    });
    // de streep waar de meerderheid begint, precies in het midden
    s += `<path d="M${cx} ${f1(cy - R - r - 3)}V${f1(cy - binnen + r + 4)}" stroke="${INKT}" stroke-width="2" stroke-dasharray="5 4"/>`;
    s += t(cx, cy - binnen * .2, rood, { m: Math.max(30, binnen * .52), v: 1, k: rood >= nodig ? '#b0182a' : INKT }) + t(cx, cy + 6, `nodig: ${nodig}`, { m: 14 });
    zet(el, w, cy + 18, s); return rood;
  }
  // de regels van het stembiljet
  function biljet(el, lijst, aan, kies, vast = {}) {
    el.innerHTML = lijst.map(f => `<button type="button" data-fractie="${f.id}" aria-pressed="${aan.has(f.id)}"${vast[f.id] ? ' disabled' : ''}><i></i><span>${f.kort || f.naam}</span><small>${vast[f.id] || f.bij}</small></button>`).join('');
    el.onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) kies(b.dataset.fractie); };
  }
  const op = (key, toen = {}) => FRACTIES.map(f => ({ id: f.id, naam: f.naam, kort: f.kort, n: toen[f.id] || f[key] })).filter(f => f.n).sort((a, b) => b.n - a.n);
  const teken = []; let wacht;
  const altijd = f => { teken.push(f); f(); };
  let oud = innerWidth; addEventListener('resize', e => { clearTimeout(wacht); wacht = setTimeout(() => { oud = innerWidth; teken.forEach(f => f()); }, 80); });
  // kies-één-knoppen
  const groep = (el, f) => el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; el.querySelectorAll('button').forEach(k => k.setAttribute('aria-pressed', k === b)); f(b); });
  window.Teken = { $, nl, f1, breed, zet, t, zetel, zaal, biljet, op, altijd, groep, INKT, ROOD, LIJN, VEL };
})();
