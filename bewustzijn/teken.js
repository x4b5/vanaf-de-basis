/* Tekengereedschap. Vol oranjerood = iemand maakt het mee. Hol en gestreept = het brein doet het, maar niemand merkt het. */
(function () {
  'use strict';
  const INK = '#20204a', VOL = '#f4512c', GEEL = '#ffd23f', BLEEK = '#ffefc2', GRIJS = '#b9b4a4', WIT = '#ffffff';
  const $ = id => document.getElementById(id), f = n => Number(n.toFixed(1));
  function svg(el, h) { const b = Math.round(el.getBoundingClientRect().width) || 700; el.setAttribute('viewBox', `0 0 ${b} ${h}`); el.style.height = 'auto'; el.style.aspectRatio = `${b} / ${h}`; return b; }
  const zeg = (t, x, y, o = {}) => `<text x="${f(x)}" y="${f(y)}" text-anchor="${o.anker || 'start'}" style="font-size:${o.maat || 15}px${o.vet ? ';font-weight:600' : ''}${o.kleur ? `;fill:${o.kleur}` : ''}">${t}</text>`;
  const lijn = (d, k = INK, w = 2, meer = '') => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${meer}/>`;
  const vlak = (d, k, rand = 'none', w = 0, meer = '') => `<path d="${d}" fill="${k}" stroke="${rand}" stroke-width="${w}" stroke-linejoin="round" ${meer}/>`;
  const stip = (x, y, r, k, rand = 'none', w = 0, meer = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${k}" stroke="${rand}" stroke-width="${w}" ${meer}/>`;
  const hol = (x, y, r) => stip(x, y, r, WIT, INK, 2, 'stroke-dasharray="4 4"');
  const balk = (x, y, b, h, k, r = 0, meer = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0, b))}" height="${f(Math.max(0, h))}" rx="${r}" fill="${k}" ${meer}/>`;
  const kromme = p => p.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('');
  let wacht; const lijst = [];
  const opnieuw = fn => { lijst.push(fn); fn(); };
  addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => lijst.forEach(fn => fn())); });
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  function keuze(el, opties, kies, begin = -1) { const zet = i => [...el.children].forEach((k, j) => k.setAttribute('aria-pressed', i === j)); el.innerHTML = ''; opties.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.setAttribute('aria-pressed', i === begin); b.addEventListener('click', () => { zet(i); kies(i); }); el.append(b); }); return zet; }
  const schud = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pauze = ms => new Promise(r => setTimeout(r, ms));
  // iets in een tekening aanklikbaar maken, ook met het toetsenbord
  const klik = (el, attr, fn) => { const ga = e => { const d = e.target.closest(`[${attr}]`); if (d && el.contains(d)) { fn(d.getAttribute(attr)); return true; } }; el.addEventListener('click', ga); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const d = e.target.closest(`[${attr}]`); if (ga(e)) { e.preventDefault(); el.querySelector(`[${attr}="${d.getAttribute(attr)}"]`)?.focus(); } } }); };
  window.Teken = { $, f, INK, VOL, GEEL, BLEEK, GRIJS, WIT, svg, zeg, lijn, vlak, stip, hol, balk, kromme, opnieuw, getal, keuze, schud, pauze, klik };

  /* Wat de lezer meet, blijft in de browser. Wie opslag blokkeert, houdt alleen deze ronde. */
  const SLEUTEL = 'bewustzijn-v1'; let staat = {};
  try { staat = JSON.parse(localStorage.getItem(SLEUTEL)) || {}; } catch { staat = {}; }
  window.Bewaar = {
    get: k => staat[k],
    zet(k, v) { staat[k] = v; try { localStorage.setItem(SLEUTEL, JSON.stringify(staat)); } catch { /* geen opslag */ } dispatchEvent(new CustomEvent('gemeten')); },
    wis() { staat = {}; try { localStorage.removeItem(SLEUTEL); } catch { /* geen opslag */ } dispatchEvent(new CustomEvent('gemeten')); }
  };
})();
