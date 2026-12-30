/* Tekengereedschap. Alles op deze pagina is een strook geluidsband. Een kleur is altijd een muzikant, op het podium en op de band. */
(function () {
  'use strict';
  const T = '#1c1f3b', K = { thom: '#ff7a3d', jonny: '#ffc21a', colin: '#4b95ff', ed: '#30bd73', philip: '#a36bff', tom: '#ff62a5', tel: '#1c1f3b', extra: '#8fa3b0' }, BLEEK = '#dbeef3', BAND = '#eef5f7';
  const $ = id => document.getElementById(id), f1 = n => Number(n.toFixed(1)), getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  const vak = (x, y, b, h, kleur, r = 0, rand = 0, lijn = T, meer = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(b)}" height="${f1(h)}" rx="${r}" fill="${kleur}"${rand ? ` stroke="${lijn}" stroke-width="${rand}"` : ''} ${meer}/>`;
  const rond = (x, y, r, kleur, rand = 0, lijn = T, meer = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${kleur}"${rand ? ` stroke="${lijn}" stroke-width="${rand}"` : ''} ${meer}/>`;
  const pad = (d, kleur = 'none', rand = 0, lijn = T, meer = '') => `<path d="${d}" fill="${kleur}"${rand ? ` stroke="${lijn}" stroke-width="${rand}" stroke-linecap="round" stroke-linejoin="round"` : ''} ${meer}/>`;
  const tekst = (x, y, t, { kant = 'start', maat = 16, vet, kleur = T, meer = '' } = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${kant}" style="font-size:${maat}px;${vet ? 'font-weight:600;' : ''}fill:${kleur}" ${meer}>${t}</text>`;
  const maat = (svg, h) => { const b = Math.max(280, svg.clientWidth || svg.parentNode.clientWidth || 280); svg.setAttribute('viewBox', `0 0 ${b} ${h}`); svg.style.height = h + 'px'; return b; };
  // een rij knoppen waarvan er één gekozen is
  function keuze(el, namen, kies, begin) { el.innerHTML = (Array.isArray(namen) ? namen : Object.entries(namen)).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join(''); const zet = (k, stil) => { [...el.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(k))); if (!stil) kies(k); }; el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) zet(b.dataset.k); }); zet(begin, true); return zet; }
  // knoppen die los van elkaar aan en uit gaan
  function schakelaars(el, namen, stand, bij) { el.innerHTML = Object.entries(namen).map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${!!stand[k]}">${K[k] ? `<i class="stip" style="background:${K[k]}"></i>` : ''}${n}</button>`).join(''); el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; stand[b.dataset.k] = !stand[b.dataset.k]; b.setAttribute('aria-pressed', stand[b.dataset.k]); bij(); }); }
  const teken = f => { addEventListener('resize', f); f(); return f; };

  /* De band: per muzikant een spoor, met een blokje voor elke toon. lanes: [{ k: kleurnaam, naam, ev }]. Hoogte in het spoor is toonhoogte.
     strepen: tellen waar een maat begint. Geeft zet(tel) terug voor de leeskop. */
  const TROM = { kick: 0, snare: 1, rand: 1, hat: 2, open: 2 };
  function band(svg, { len, lanes, strepen = [], hoog = 44, raster = 1, meer }) {
    const smal = (svg.clientWidth || 600) < 620, links = smal ? 0 : 132, kopje = smal ? 22 : 0, rij = hoog + kopje + 8, H = lanes.length * rij + 26, B = maat(svg, H), b = B - links - 2, x = t => links + t / len * b;
    let s = '';
    lanes.forEach((l, i) => { const y = i * rij + kopje, hg = e => TROM[e.i] ?? e.m ?? 0, ms = l.ev.map(hg), lo = Math.min(...ms), hi = Math.max(...ms), sp = Math.max(1, hi - lo), kleur = K[l.k] || l.k;
      s += tekst(0, smal ? y - 6 : y + hoog / 2 + 6, l.naam, { vet: true, maat: smal ? 15 : 16 }) + vak(links, y, b, hoog, l.uit ? '#f7f9fa' : BAND, 3);
      for (let t = raster; t < len; t += raster) s += pad(`M${f1(x(t))} ${y}v${hoog}`, 'none', 1, '#cfdfe5');
      for (const e of l.ev) { const h = e.vol ? hoog - 8 : Math.max(9, Math.min(16, hoog / 3)), t = ((e.t % len) + len) % len, br = Math.max(4, Math.min(e.d / len * b, B - x(t)) - 2), yy = e.vol || hi === lo ? y + (hoog - h) / 2 : y + 4 + (1 - (hg(e) - lo) / sp) * (hoog - 8 - h); s += vak(x(t) + 1, yy, br, h, e.hol ? '#fff' : kleur, 3, e.hol ? 2.5 : 0, e.hol ? kleur : T, l.uit ? 'opacity=".25"' : ''); } });
    strepen.forEach(t => { s += pad(`M${f1(x(t))} 0V${H - 20}`, 'none', 2.5, T); });
    s += `<g class="kop-lees" style="display:none">${pad(`M0 0V${H - 14}`, 'none', 3, '#d3203a')}${pad(`M-9 ${H}L0 ${H - 16}L9 ${H}Z`, '#d3203a')}</g>` + (meer ? meer(x, H) : ''); svg.innerHTML = s;
    const kop = svg.querySelector('.kop-lees'); return { x, zet(t) { kop.style.display = t < 0 ? 'none' : ''; if (t >= 0) kop.setAttribute('transform', `translate(${f1(x(t % len))} 0)`); } };
  }
  window.Teken = { T, K, BLEEK, BAND, $, f1, getal, vak, rond, pad, tekst, maat, keuze, schakelaars, teken, band };
})();
