/* Tekengereedschap. Een herinnering is een draad tussen twee knopen. Overal op de pagina betekent hetzelfde:
   rood, dik = vastgehouden · grijs, gerafeld = kwijt · blauw, gestreept = door je brein zelf ingevuld · geel = nu aan de beurt */
(function () {
  'use strict';
  const INK = '#1b2240', ROOD = '#d42a48', GRIJS = '#a9b3bd', BLAUW = '#3568d4', GEEL = '#ffcf4a', ZEE = '#7fcdbb', BLEEK = '#dff1ec';
  const $ = id => document.getElementById(id), f = n => Number(n.toFixed(1));
  function svg(el, h) { const b = Math.max(260, Math.round(el.getBoundingClientRect().width)) || 700; el.setAttribute('viewBox', `0 0 ${b} ${h}`); el.style.height = 'auto'; el.style.aspectRatio = `${b} / ${h}`; return b; }
  const zeg = (t, x, y, o = {}) => `<text x="${f(x)}" y="${f(y)}" text-anchor="${o.anker || 'start'}" style="font-size:${o.maat || 15}px${o.vet ? ';font-weight:600' : ''}${o.kleur ? `;fill:${o.kleur}` : ''}">${t}</text>`;
  const lijn = (d, k = INK, w = 2, meer = '') => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${meer}/>`;
  const vlak = (d, k, rand = 'none', w = 0, meer = '') => `<path d="${d}" fill="${k}" stroke="${rand}" stroke-width="${w}" stroke-linejoin="round" ${meer}/>`;
  const stip = (x, y, r, k, rand = 'none', w = 0, meer = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${k}" stroke="${rand}" stroke-width="${w}" ${meer}/>`;
  const balk = (x, y, b, h, k, r = 0, meer = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0, b))}" height="${f(Math.max(0, h))}" rx="${r}" fill="${k}" ${meer}/>`;
  const kromme = punten => punten.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('');
  // een gedraaide draad: een dikke lijn met een lichtere streep erin
  const wol = (d, w = 7, k = ROOD, licht = '#ff8a9a') => lijn(d, k, w) + lijn(d, licht, w * 0.36, `stroke-dasharray="${f(w * 0.5)} ${f(w * 0.95)}"`);
  const knoop = (x, y, r = 9, k = INK) => stip(x, y, r, k) + (r >= 7 ? stip(x - r * 0.3, y, r * 0.17, '#fff') + stip(x + r * 0.3, y, r * 0.17, '#fff') : '');
  /* draad van a naar b in een bepaalde staat: 'vast', 'kwijt', 'zelf', 'nu' of 'stil' */
  function draad(a, b, staat, w = 6) {
    const m = (a[0] + b[0]) / 2, d = `M${f(a[0])} ${f(a[1])}C${f(m)} ${f(a[1])} ${f(m)} ${f(b[1])} ${f(b[0])} ${f(b[1])}`;
    if (staat === 'vast') return wol(d, w);
    if (staat === 'nu') return lijn(d, INK, w + 3) + lijn(d, GEEL, w);
    if (staat === 'zelf') return lijn(d, BLAUW, w, `stroke-dasharray="${w * 1.6} ${w * 1.6}"`);
    if (staat === 'stil') return lijn(d, '#c9d6d8', w * 0.6);
    // kwijt: van beide kanten een stukje, met losse vezels aan het eind
    const eind = (p, r) => { const x = p[0] + r * Math.abs(b[0] - a[0]) * 0.16, y = p[1]; return lijn(`M${f(p[0])} ${f(y)}H${f(x)}`, GRIJS, w * 0.7) + [-1, 0, 1].map(k => lijn(`M${f(x)} ${f(y)}l${f(r * 11)} ${k * 7}`, GRIJS, 1.8)).join(''); };
    return eind(a, 1) + eind(b, -1);
  }
  let wacht; const lijst = [];
  const opnieuw = fn => { lijst.push(fn); fn(); };
  addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => lijst.forEach(fn => fn())); });
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  function keuze(el, opties, kies, begin = -1) { const zet = i => [...el.children].forEach((k, j) => k.setAttribute('aria-pressed', i === j)); el.innerHTML = ''; opties.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.setAttribute('aria-pressed', i === begin); b.addEventListener('click', () => { zet(i); kies(i); }); el.append(b); }); return zet; }
  const schud = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pauze = ms => new Promise(r => setTimeout(r, ms));
  /* woorden één voor één tonen in het element; geeft een belofte terug */
  async function toon(el, woorden, ms, leeg = 200) { for (const w of woorden) { el.textContent = w; await pauze(ms); el.textContent = ''; await pauze(leeg); } }
  const stil = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.Teken = { $, f, INK, ROOD, GRIJS, BLAUW, GEEL, ZEE, BLEEK, svg, zeg, lijn, vlak, stip, balk, kromme, wol, knoop, draad, opnieuw, getal, keuze, schud, pauze, toon, stil };

  /* Wat de lezer over zichzelf meet, blijft in de browser. Wie opslag blokkeert, houdt alleen deze ronde. */
  const SLEUTEL = 'geheugen-v1'; let staat = {};
  try { staat = JSON.parse(localStorage.getItem(SLEUTEL)) || {}; } catch { staat = {}; }
  const Bewaar = {
    get: k => staat[k],
    zet(k, v) { staat[k] = v; try { localStorage.setItem(SLEUTEL, JSON.stringify(staat)); } catch { /* geen opslag */ } dispatchEvent(new CustomEvent('gemeten', { detail: k })); },
    wis() { staat = {}; try { localStorage.removeItem(SLEUTEL); } catch { /* geen opslag */ } }
  };
  window.Bewaar = Bewaar;
})();
