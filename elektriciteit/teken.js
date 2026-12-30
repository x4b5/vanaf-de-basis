/* Tekengereedschap. Kleur betekent overal hetzelfde: rood is plus of hoge spanning, blauw is min of de nuldraad, geel met een
   donkere rand is een elektron, groen is de aardedraad, paars is magnetisme, oranje is licht en warmte, bruin is koper of hout. */
(function () {
  'use strict';
  const K = { rood: '#e0452c', blauw: '#2b6cd4', geel: '#ffe14a', groen: '#2f9e52', paars: '#8a4fd0', oranje: '#ff9d2e', koper: '#c4703d', bruin: '#8a5a38', inkt: '#14233f', grijs: '#8b94a5', licht: '#dfe5ee', bleek: '#eef2f7', wit: '#ffffff', huid: '#f1c9a8', glas: '#d3ecf5' };
  const $ = id => document.getElementById(id), f1 = n => Number(n.toFixed(1)), klem = (x, a, b) => Math.min(b, Math.max(a, x));
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  // getal met twee cijfers die ertoe doen, zoals 0,042 of 3,5 of 180
  const rond2 = n => { if (!n) return '0'; const e = Math.floor(Math.log10(Math.abs(n))), d = Math.max(0, 1 - e); return n.toLocaleString('nl-NL', { maximumFractionDigits: d, maximumSignificantDigits: Math.abs(n) < 100 ? 2 : 3 }); };
  const maat = (n, reeks) => { const [f, naam] = reeks.find(r => Math.abs(n) >= r[0]) || reeks[reeks.length - 1]; return rond2(n / f) + '\u00a0' + naam; };
  const tekst = (x, y, t, o = {}) => `<text x="${f1(x)}" y="${f1(y)}"${o.anker ? ` text-anchor="${o.anker}"` : ''} style="font-size:${o.maat || 15}px;font-weight:${o.vet ? 600 : 400}${o.kleur ? `;fill:${o.kleur}` : ''}"${o.rand ? ' paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"' : ''}>${t}</text>`;
  const lijn = (x1, y1, x2, y2, kleur = K.inkt, dik = 2, streep = '') => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${kleur}" stroke-width="${dik}" stroke-linecap="round"${streep ? ` stroke-dasharray="${streep}"` : ''}/>`;
  const pad = (d, vul = 'none', kleur = K.inkt, dik = 2, meer = '') => `<path d="${d}" fill="${vul}" stroke="${kleur}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${meer}/>`;
  const rond = (x, y, r, vul, kleur = K.inkt, dik = 2, meer = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(Math.max(0, r))}" fill="${vul}" stroke="${kleur}" stroke-width="${dik}" ${meer}/>`;
  const vak = (x, y, b, h, vul, r = 0, kleur = 'none', dik = 2) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(Math.max(0, h))}" rx="${r}" fill="${vul}" stroke="${kleur}" stroke-width="${dik}"/>`;
  const elektron = (x, y, r = 6) => rond(x, y, r, K.geel, K.inkt, 1.6) + lijn(x - r * .45, y, x + r * .45, y, K.inkt, 1.6);
  const plus = (x, y, r = 7) => rond(x, y, r, K.rood, K.inkt, 1.4) + lijn(x - r * .5, y, x + r * .5, y, '#fff', 2) + lijn(x, y - r * .5, x, y + r * .5, '#fff', 2);
  const pijl = (x, y, u, v, kleur = K.inkt, dik = 4) => { const l = Math.hypot(u - x, v - y); if (l < 4) return ''; const a = (u - x) / l, b = (v - y) / l, k = Math.min(dik * 2.6, l * .7), p = (s, z) => f1(u - a * s - b * z) + ' ' + f1(v - b * s + a * z); return lijn(x, y, u - a * k * .8, v - b * k * .8, kleur, dik) + `<path d="M${p(0, 0)}L${p(k, k * .6)}L${p(k, -k * .6)}Z" fill="${kleur}"/>`; };
  // een peertje met de fitting onder of boven; licht loopt van 0 tot 1
  function lamp(x, y, r, licht = 0, op = 1) {
    const g = klem(licht, 0, 1.4), gloed = g > .01 ? [2.6, 1.9, 1.45].map(m => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * (1 + (m - 1) * Math.min(1, .35 + g * .65)))}" fill="${K.oranje}" opacity="${f1(Math.min(.26, .04 + g * .2) * 100) / 100}"/>`).join('') : '';
    return gloed + vak(x - r * .42, op > 0 ? y + r * .8 : y - r * 1.55, r * .84, r * .75, K.grijs, 3, K.inkt, 2) + rond(x, y, r, g > .01 ? `rgb(255,${Math.round(244 - 26 * Math.min(1, g))},${Math.round(232 - 150 * Math.min(1, g))})` : '#fff', K.inkt, 2.2) +
      pad(`M${f1(x - r * .3)} ${f1(y + op * r * .8)}L${f1(x - r * .38)} ${f1(y)}l${f1(r * .19)} ${f1(-r * .28)}l${f1(r * .19)} ${f1(r * .28)}l${f1(r * .19)} ${f1(-r * .28)}l${f1(r * .19)} ${f1(r * .28)}L${f1(x + r * .3)} ${f1(y + op * r * .8)}`, 'none', g > .01 ? '#d1540a' : K.grijs, 2);
  }
  // breekt een zin af op een breedte in pixels
  function regels(t, breed, m) { const uit = []; let r = ''; t.split(' ').forEach(w => { if (r && Helder.wijd(r + ' ' + w, 400) * m > breed) { uit.push(r); r = w; } else r = r ? r + ' ' + w : w; }); uit.push(r); return uit; }

  // zet(id, f): f(breedte) geeft { h, s }; tekent nu, op verzoek en bij elke verandering van het scherm
  const alles = [];
  function zet(id, f) {
    const svg = $(id);
    const teken = () => { const b = Math.round(svg.getBoundingClientRect().width); if (!b) return; const a = document.activeElement, had = a && svg.contains(a) ? a.getAttribute('data-sleutel') : null, uit = f(b); svg.setAttribute('viewBox', `0 0 ${b} ${f1(uit.h)}`); svg.setAttribute('height', f1(uit.h)); svg.innerHTML = uit.s; if (had) svg.querySelector(`[data-sleutel="${had}"]`)?.focus({ preventScroll: true }); };
    alles.push(teken); teken(); return teken;
  }
  let wacht = 0; addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => alles.forEach(t => t())); });

  // doek(id, hoogte, f): canvas dat alleen beweegt als het in beeld is. f(c, b, h, dt) geeft false terug om stil te vallen.
  function doek(id, hoogte, f) {
    const el = $(id), c = el.getContext('2d'); let b = 0, h = 0, aan = false, vorig = 0, loopt = false;
    const pas = () => { b = el.clientWidth; if (!b) return; h = typeof hoogte === 'function' ? hoogte(b) : hoogte; const d = Math.min(2, devicePixelRatio || 1); el.style.height = h + 'px'; el.width = b * d; el.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); };
    const tik = t => { if (!aan || !b) { loopt = false; return; } const dt = Math.min(.05, (t - vorig) / 1000 || .016); vorig = t; c.clearRect(0, 0, b, h); if (f(c, b, h, dt) === false) { loopt = false; return; } requestAnimationFrame(tik); };
    const start = () => { if (!loopt) { loopt = true; vorig = performance.now(); requestAnimationFrame(tik); } };
    const her = () => { pas(); if (b) { c.clearRect(0, 0, b, h); f(c, b, h, 0); start(); } };
    alles.push(her); her(); new IntersectionObserver(r => { aan = r[r.length - 1].isIntersecting; if (aan) { if (el.clientWidth !== b) pas(); start(); } }).observe(el);
    return start;
  }
  const schrijf = (c, x, y, t, o = {}) => { c.font = `${o.vet ? 600 : 400} ${o.maat || 15}px Inter, "Segoe UI", sans-serif`; c.textAlign = o.anker || 'left'; c.textBaseline = 'alphabetic'; if (o.rand) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeText(t, x, y); } c.fillStyle = o.kleur || K.inkt; c.fillText(t, x, y); };
  const bol = (c, x, y, r, vul, rand = K.inkt, dik = 1.6) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fillStyle = vul; c.fill(); if (dik) { c.strokeStyle = rand; c.lineWidth = dik; c.stroke(); } };
  const bolmin = (c, x, y, r) => { bol(c, x, y, r, K.geel); c.beginPath(); c.moveTo(x - r * .45, y); c.lineTo(x + r * .45, y); c.stroke(); };

  // klik(id, kenmerk, f): vangt klik en Enter of spatie op een onderdeel van een tekening
  function klik(id, kenmerk, f) {
    const doe = e => { const g = e.target.closest(`[data-${kenmerk}]`); if (g) { f(g.getAttribute('data-' + kenmerk)); return true; } };
    $(id).addEventListener('click', doe); $(id).addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && doe(e)) e.preventDefault(); });
  }
  const raak = (kenmerk, waarde, naam) => `data-${kenmerk}="${waarde}" data-sleutel="${kenmerk}${waarde}" tabindex="0" role="button" aria-label="${naam}"`;
  function schuif(id, toon, na = () => {}) {
    const s = $(id), o = $('o-' + id), bij = () => { const t = toon(+s.value); o.textContent = t; s.setAttribute('aria-valuetext', t); };
    s.addEventListener('input', () => { bij(); na(+s.value); }); bij();
    return { get v() { return +s.value; }, set v(x) { s.value = x; bij(); }, bij };
  }
  // een rij knoppen waarvan er één gekozen is
  function rij(id, namen, begin, na) {
    const el = $(id); el.innerHTML = namen.map(([k, n]) => `<button type="button" data-kies="${k}" aria-pressed="${k === begin}">${n}</button>`).join('');
    const zetK = k => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.kies === k));
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { zetK(b.dataset.kies); na(b.dataset.kies); } }); return zetK;
  }
  const zeg = (id, html) => { const e = $(id); if (e.innerHTML !== html) e.innerHTML = html; };
  const stil = matchMedia('(prefers-reduced-motion: reduce)');
  window.Teken = { K, $, f1, klem, nl, rond2, maat, tekst, lijn, pad, rond, vak, elektron, plus, pijl, lamp, regels, zet, doek, schrijf, bol, bolmin, klik, raak, schuif, rij, zeg, stil };
})();
