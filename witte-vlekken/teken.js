/* Tekengereedschap. Kleuren: wit met stippelrand is onbekend, groen beschermt of komt goed terecht, oranje is nieuw of let op,
   rood is gevaar of verlies, blauw is water of gewoon, geel is wat de lezer kiest. */
(function () {
  'use strict';
  const K = { groen: '#2f9e6e', oranje: '#ff9a55', rood: '#d93a2b', blauw: '#3f7fd6', water: '#a9d4f5', geel: '#ffe066', inkt: '#1c2a4f', grijs: '#8d95a8', licht: '#dde2ec', bleek: '#f0f2f7', wit: '#ffffff', huid: '#eebf9d', haar: '#5a3b2a' };
  const $ = id => document.getElementById(id), f1 = n => Number(n.toFixed(1)), klem = (x, a, b) => Math.min(b, Math.max(a, x));
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−'), euro = n => '€\u00a0' + nl(Math.round(n));
  const tekst = (x, y, t, o = {}) => `<text x="${f1(x)}" y="${f1(y)}"${o.anker ? ` text-anchor="${o.anker}"` : ''} style="font-size:${o.maat || 15}px;font-weight:${o.vet ? 600 : 400}${o.kleur ? `;fill:${o.kleur}` : ''}"${o.rand ? ' paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"' : ''}>${t}</text>`;
  const lijn = (x1, y1, x2, y2, kleur = K.inkt, dik = 2, streep = '') => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${kleur}" stroke-width="${dik}" stroke-linecap="round"${streep ? ` stroke-dasharray="${streep}"` : ''}/>`;
  const pad = (d, vul = 'none', kleur = K.inkt, dik = 2, meer = '') => `<path d="${d}" fill="${vul}" stroke="${kleur}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${meer}/>`;
  const rond = (x, y, r, vul, kleur = 'none', dik = 2, meer = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(Math.max(0, r))}" fill="${vul}" stroke="${kleur}" stroke-width="${dik}" ${meer}/>`;
  const vak = (x, y, b, h, vul, r = 0, kleur = 'none', dik = 2, meer = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(Math.max(0, h))}" rx="${r}" fill="${vul}" stroke="${kleur}" stroke-width="${dik}" ${meer}/>`;
  const regels = (t, breed, m) => { const uit = []; let r = ''; t.split(' ').forEach(w => { if (r && Helder.wijd(r + ' ' + w, 600) * m > breed) { uit.push(r); r = w; } else r = r ? r + ' ' + w : w; }); uit.push(r); return uit; };
  const alles = [];
  function zet(id, f) {
    const svg = $(id);
    const teken = () => { const b = Math.round(svg.getBoundingClientRect().width); if (!b) return; const a = document.activeElement, had = a && svg.contains(a) ? a.getAttribute('data-sleutel') : null, uit = f(b); svg.setAttribute('viewBox', `0 0 ${b} ${f1(uit.h)}`); svg.setAttribute('height', f1(uit.h)); svg.innerHTML = uit.s; if (had) svg.querySelector(`[data-sleutel="${had}"]`)?.focus({ preventScroll: true }); };
    alles.push(teken); teken(); return teken;
  }
  let wacht = 0; addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => alles.forEach(t => t())); });
  const raak = (kenmerk, waarde, naam) => `data-${kenmerk}="${waarde}" data-sleutel="${kenmerk}${waarde}" tabindex="0" role="button" aria-label="${naam}"`;
  function klik(id, kenmerk, f) {
    const doe = e => { const g = e.target.closest(`[data-${kenmerk}]`); if (g) { f(g.getAttribute('data-' + kenmerk)); return true; } };
    $(id).addEventListener('click', doe); $(id).addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && doe(e)) e.preventDefault(); });
  }
  function schuif(id, toon, na = () => {}) {
    const s = $(id), o = $('o-' + id), bij = () => { const t = toon(+s.value); o.textContent = t; s.setAttribute('aria-valuetext', t); };
    s.addEventListener('input', () => { bij(); na(+s.value); }); bij();
    return { get v() { return +s.value; }, set v(x) { s.value = x; bij(); } };
  }
  function rij(id, namen, begin, na) {
    const el = $(id); el.innerHTML = namen.map(([k, n]) => `<button type="button" data-kies="${k}" aria-pressed="${k === begin}">${n}</button>`).join('');
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { el.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); na(b.dataset.kies); } });
  }
  const zeg = (id, html) => { const e = $(id); if (e.innerHTML !== html) e.innerHTML = html; };
  // wat de lezer invulde blijft in deze browser; lukt bewaren niet, dan werkt de pagina gewoon door
  const SLEUTEL = 'witte-vlekken-v1'; let bewaard = {}; try { bewaard = JSON.parse(localStorage.getItem(SLEUTEL)) || {}; } catch (e) { /* geen opslag */ }
  const bewaar = (k, v) => { bewaard[k] = v; try { localStorage.setItem(SLEUTEL, JSON.stringify(bewaard)); } catch (e) { /* geen opslag */ } };
  window.Teken = { K, $, f1, klem, nl, euro, tekst, lijn, pad, rond, vak, regels, zet, raak, klik, schuif, rij, zeg, bewaard, bewaar, stil: matchMedia('(prefers-reduced-motion: reduce)') };
})();
