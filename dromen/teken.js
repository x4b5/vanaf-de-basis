/* Tekengereedschap en de kijkdoos. Roze = wat het brein opvoert, blauw = het slapende lichaam, geel = weten dat je droomt, groen = wakker en onthouden, rood = angst. */
(function () {
  'use strict';
  const INK = '#35123f', ROZE = '#ff6fa8', BLAUW = '#4a86f0', GEEL = '#ffd23f', GROEN = '#2fa877', ROOD = '#e0383e', KARTON = '#cf9a66', BLEEK = '#efe6ee', GRIJS = '#b8aebb', WIT = '#ffffff';
  const $ = id => document.getElementById(id), f = n => Number(n.toFixed(1));
  function svg(el, h) { const b = Math.round(el.getBoundingClientRect().width) || 700; el.setAttribute('viewBox', `0 0 ${b} ${h}`); el.style.height = 'auto'; el.style.aspectRatio = `${b} / ${h}`; return b; }
  const zeg = (t, x, y, o = {}) => `<text x="${f(x)}" y="${f(y)}" text-anchor="${o.anker || 'start'}" style="font-size:${o.maat || 15}px${o.vet ? ';font-weight:600' : ''}${o.kleur ? `;fill:${o.kleur}` : ''}">${t}</text>`;
  const lijn = (d, k = INK, w = 2, meer = '') => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${meer}/>`;
  const vlak = (d, k, rand = 'none', w = 0, meer = '') => `<path d="${d}" fill="${k}" stroke="${rand}" stroke-width="${w}" stroke-linejoin="round" ${meer}/>`;
  const stip = (x, y, r, k, rand = 'none', w = 0, meer = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${k}" stroke="${rand}" stroke-width="${w}" ${meer}/>`;
  const balk = (x, y, b, h, k, r = 0, meer = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0, b))}" height="${f(Math.max(0, h))}" rx="${r}" fill="${k}" ${meer}/>`;
  const kromme = p => p.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('');

  /* De kijkdoos: 600 bij 380. Alles wat het brein opvoert staat als uitgeknipt karton met een slagschaduw in de doos. */
  const stuk = (binnen, van = 'onder', i = 0) => `<g class="stuk van-${van}" style="--i:${i}"><g transform="translate(5 6)" opacity=".2" style="filter:brightness(0)">${binnen}</g>${binnen}</g>`;
  const mens = (x, y, s, k, extra = '') => `<g transform="translate(${x} ${y}) scale(${s})">${vlak('M-24 0L-20 -66Q-34 -72 -30 -104Q-26 -128 0 -128Q26 -128 30 -104Q34 -72 20 -66L24 0H4L0 -48L-4 0Z', k)}${stip(0, -152, 21, '#f3c9a6')}${extra}</g>`;
  function doos({ lucht = '#ffe9f2', vloer = '#e9b9cf', gordijn = ROZE, stukken = '' }) {
    return balk(4, 4, 592, 372, KARTON, 8) + balk(4, 4, 592, 20, '#b98350', 8) + balk(34, 32, 532, 314, lucht) + vlak('M34 346L104 276H496L566 346Z', vloer) + stukken +
      vlak('M34 32H128Q124 190 34 270Z', gordijn) + vlak('M566 32H472Q476 190 566 270Z', gordijn) + lijn('M62 32Q64 170 34 232M94 32Q94 180 34 252M538 32Q536 170 566 232M506 32Q506 180 566 252', '#35123f', 2, 'opacity=".18"') +
      vlak('M34 32H566V52Q532 74 499 52Q466 74 433 52Q400 74 366 52Q333 74 300 52Q267 74 234 52Q200 74 167 52Q134 74 101 52Q68 74 34 52Z', '#d9447f');
  }
  let wacht; const lijst = [];
  const opnieuw = fn => { lijst.push(fn); fn(); };
  addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => lijst.forEach(fn => fn())); });
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  function keuze(el, opties, kies, begin = -1) { const zet = i => [...el.children].forEach((k, j) => k.setAttribute('aria-pressed', i === j)); el.innerHTML = ''; opties.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.setAttribute('aria-pressed', i === begin); b.addEventListener('click', () => { zet(i); kies(i); }); el.append(b); }); return zet; }
  const schud = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pauze = ms => new Promise(r => setTimeout(r, ms));
  // iets in een tekening aanklikbaar maken, ook met het toetsenbord
  const klik = (el, attr, fn) => { const ga = e => { const d = e.target.closest(`[${attr}]`); if (d && el.contains(d)) { fn(d.getAttribute(attr)); return true; } }; el.addEventListener('click', ga); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const d = e.target.closest(`[${attr}]`); if (ga(e)) { e.preventDefault(); el.querySelector(`[${attr}="${d.getAttribute(attr)}"]`)?.focus(); } } }); };
  window.Teken = { $, f, INK, ROZE, BLAUW, GEEL, GROEN, ROOD, KARTON, BLEEK, GRIJS, WIT, doos, stuk, mens, svg, zeg, lijn, vlak, stip, balk, kromme, opnieuw, getal, keuze, schud, pauze, klik };

  /* Wat de lezer meet, blijft in de browser. Wie opslag blokkeert, houdt alleen deze ronde. */
  const SLEUTEL = 'dromen-v1'; let staat = {};
  try { staat = JSON.parse(localStorage.getItem(SLEUTEL)) || {}; } catch { staat = {}; }
  window.Bewaar = {
    get: k => staat[k],
    zet(k, v) { staat[k] = v; try { localStorage.setItem(SLEUTEL, JSON.stringify(staat)); } catch { /* geen opslag */ } dispatchEvent(new CustomEvent('gemeten')); },
    wis() { staat = {}; try { localStorage.removeItem(SLEUTEL); } catch { /* geen opslag */ } dispatchEvent(new CustomEvent('gemeten')); }
  };
})();
