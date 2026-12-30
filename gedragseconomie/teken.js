/* Tekengereedschap. Geel ben jij, blauw is de rekenaar, paars zijn andere mensen, groen is winst, rood is verlies. */
(function () {
  'use strict';
  const INK = '#12303a', JIJ = '#ffcf3f', REKEN = '#2f7fd6', ANDER = '#9a4fb0', WINST = '#1f9a63', VERLIES = '#d8432f', BLEEK = '#ece6d6', GRIJS = '#a9b3b5', WIT = '#ffffff';
  const $ = id => document.getElementById(id), f = n => Number(n.toFixed(1));
  function svg(el, h) { const b = Math.round(el.getBoundingClientRect().width) || 700; el.setAttribute('viewBox', `0 0 ${b} ${h}`); el.style.height = 'auto'; el.style.aspectRatio = `${b} / ${h}`; return b; }
  const zeg = (t, x, y, o = {}) => `<text x="${f(x)}" y="${f(y)}" text-anchor="${o.anker || 'start'}" style="font-size:${o.maat || 15}px${o.vet ? ';font-weight:600' : ''}${o.kleur ? `;fill:${o.kleur}` : ''}">${t}</text>`;
  const lijn = (d, k = INK, w = 2, meer = '') => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${meer}/>`;
  const vlak = (d, k, rand = 'none', w = 0) => `<path d="${d}" fill="${k}" stroke="${rand}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const stip = (x, y, r, k, rand = 'none', w = 0) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${k}" stroke="${rand}" stroke-width="${w}"/>`;
  const balk = (x, y, b, h, k, r = 0, meer = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0, b))}" height="${f(Math.max(0, h))}" rx="${r}" fill="${k}" ${meer}/>`;
  // een prijskaartje dat met zijn punt naar beneden (of naar boven) een plek op een schaal aanwijst
  function kaart(t, x, y, k, o = {}) {
    const m = o.maat || 15, b = Math.max(44, window.Helder.wijd(t, 600) * m + 20), h = m + 15, l = Math.max(2, Math.min((o.max || 1e4) - b - 2, x - b / 2)), op = o.op, t0 = op ? y + 9 : y - 9 - h, wit = k !== JIJ && k !== WIT;
    return vlak(op ? `M${f(x)} ${f(y)}l7 10h-14Z` : `M${f(x)} ${f(y)}l7 -10h-14Z`, k === WIT ? INK : k) + balk(l, t0, b, h, k, 5, k === WIT || k === JIJ ? `stroke="${INK}" stroke-width="2"` : '') + zeg(t, l + b / 2, t0 + h / 2 + m * .35, { anker: 'middle', maat: m, vet: true, kleur: wit ? WIT : INK });
  }
  let wacht; const lijst = [];
  const opnieuw = fn => { lijst.push(fn); fn(); return fn; };
  addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => lijst.forEach(fn => fn())); });
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const euro = n => (n < 0 ? '−' : '') + '€\u00a0' + getal(Math.abs(n));
  function keuze(el, opties, kies, begin = -1) { const zet = i => [...el.children].forEach((k, j) => k.setAttribute('aria-pressed', i === j)); el.innerHTML = ''; opties.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.setAttribute('aria-pressed', i === begin); b.addEventListener('click', () => { zet(i); kies(i); }); el.append(b); }); return zet; }
  // twee of meer prijskaartjes om uit te kiezen; opties: [kop, uitleg]
  function kaartjes(el, opties, kies) { el.innerHTML = opties.map(o => `<button type="button" class="kaartje" aria-pressed="false"><b>${o[0]}</b>${o[1]}</button>`).join(''); [...el.children].forEach((b, i) => b.addEventListener('click', () => { [...el.children].forEach((k, j) => k.setAttribute('aria-pressed', i === j)); kies(i); })); }
  const schuif = (id, toon, bij) => { const s = $(id), o = $(id + '-uit'); const zet = () => { o.textContent = toon(+s.value); }; s.addEventListener('input', () => { zet(); bij(); }); zet(); return { get v() { return +s.value; }, set v(x) { s.value = x; zet(); } }; };
  // liggende balken: [naam, waarde, kleur, tekst]
  function balken(el, rijen, max, o = {}) {
    const rh = o.hoog || 58; const b = svg(el, rijen.length * rh + 6);
    el.innerHTML = rijen.map(([n, v, k, t], i) => { const y = i * rh + 4, br = (b - 76) * v / max; return zeg(n, 0, y + 14, { maat: 15 }) + balk(0, y + 21, b - 76, 22, BLEEK, 3) + balk(0, y + 21, br, 22, k, 3, k === JIJ ? `stroke="${INK}" stroke-width="1.5"` : '') + zeg(t, b, y + 38, { anker: 'end', vet: true, maat: 17 }); }).join('');
  }
  window.Teken = { $, f, INK, JIJ, REKEN, ANDER, WINST, VERLIES, BLEEK, GRIJS, WIT, svg, zeg, lijn, vlak, stip, balk, kaart, opnieuw, getal, euro, keuze, kaartjes, schuif, balken };

  /* Keuzes blijven in de browser. Wie opslag blokkeert, houdt alleen deze ronde. */
  const SLEUTEL = 'gedragseconomie-v1'; let staat = {};
  try { staat = JSON.parse(localStorage.getItem(SLEUTEL)) || {}; } catch { staat = {}; }
  const schrijf = () => { try { localStorage.setItem(SLEUTEL, JSON.stringify(staat)); } catch { /* geen opslag */ } dispatchEvent(new CustomEvent('gekozen')); };
  window.Bewaar = { get: k => staat[k], zet(k, v) { staat[k] = v; schrijf(); }, wis() { staat = {}; try { localStorage.removeItem(SLEUTEL); } catch { /* geen opslag */ } dispatchEvent(new CustomEvent('gekozen')); } };

  /* Het vinkje bovenaan staat vooraf aan. Dat is zelf een duwtje; bij #duwtjes krijgt de lezer dat te horen. */
  const vink = $('vink'), bij = () => { document.documentElement.classList.toggle('zonder-anderen', !vink.checked); };
  if (window.Bewaar.get('anderen') === false) vink.checked = false;
  vink.addEventListener('change', () => { bij(); window.Bewaar.zet('anderen', vink.checked); dispatchEvent(new Event('resize')); }); bij();
})();
