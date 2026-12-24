/* De blokkendoos: poppetjes, blokken en dozen. Alle tekeningen op deze pagina komen hieruit.
   Een blok heeft een soort: a = AI doet het grotendeels, s = samen, h = mensenwerk, leeg = nog niet bekeken. */
(function () {
  'use strict';
  const { f1 } = window.Helder;
  const T = 'var(--ti)', HOUT = '#ffe9cb', NERF = '#eabf85', AI = '#2fc0ae', AI2 = '#1f9c8e', WIT = '#ffffff';
  const TRUI = { service: '#ff7f6b', tekst: '#8d7bf0', geld: '#4d9df0', doos: '#f2b01e', fiets: '#56b85a', starter: '#ff8fc4' };

  // Een blok met een iets donkerder zijkant. Naast de kleur heeft elke soort een teken: twee ogen, een halve kleur of een nerf.
  function blok(x, y, b, h, soort, extra = '') {
    const r = Math.min(5, h * 0.18), z = b * 0.09, dik = Math.max(1.4, h * 0.06);
    const vlak = (vul, a = 0, c = b) => `<rect x="${f1(x + a)}" y="${f1(y)}" width="${f1(c)}" height="${f1(h)}" rx="${f1(r)}" fill="${vul}"/>`;
    let s = vlak(soort === 'a' ? AI : HOUT);
    if (soort === 's') s += `<path d="M${f1(x + b * 0.58)} ${f1(y)}H${f1(x + b - r)}q${r} 0 ${r} ${r}V${f1(y + h - r)}q0 ${r} ${-r} ${r}H${f1(x + b * 0.42)}Z" fill="${AI}"/>`;
    else s += `<path d="M${f1(x + b - z)} ${f1(y)}h${f1(z - r)}q${r} 0 ${r} ${r}v${f1(h - 2 * r)}q0 ${r} ${-r} ${r}h${f1(r - z)}Z" fill="${soort === 'a' ? AI2 : NERF}"/>`;
    if (soort === 'a' && b > h * 0.9) s += [0.36, 0.56].map(a => `<circle cx="${f1(x + b * a)}" cy="${f1(y + h / 2)}" r="${f1(Math.min(h * 0.13, b * 0.07))}" fill="${WIT}"/>`).join('');
    if (soort === 'h' && b > h * 0.9) s += `<path d="M${f1(x + b * 0.16)} ${f1(y + h * 0.36)}q${f1(b * 0.2)} ${f1(-h * 0.2)} ${f1(b * 0.34)} 0t${f1(b * 0.28)} 0M${f1(x + b * 0.24)} ${f1(y + h * 0.7)}q${f1(b * 0.16)} ${f1(-h * 0.18)} ${f1(b * 0.42)} 0" fill="none" stroke="${NERF}" stroke-width="${f1(dik)}" stroke-linecap="round"/>`;
    return `<g ${extra}>${s}<rect x="${f1(x)}" y="${f1(y)}" width="${f1(b)}" height="${f1(h)}" rx="${f1(r)}" fill="none" stroke="${T}" stroke-width="${f1(dik)}"/></g>`;
  }

  // Een houten poppetje. (x, y) is het midden van de voet, h de hoogte.
  function pop(x, y, h, trui, weg) {
    const b = h * 0.3, k = h * 0.21, dik = Math.max(1.4, h * 0.022), hy = y - h + k;
    const lijf = `M${f1(x - b)} ${f1(y)}Q${f1(x - b * 0.95)} ${f1(y - h * 0.58)} ${f1(x)} ${f1(y - h * 0.62)}Q${f1(x + b * 0.95)} ${f1(y - h * 0.58)} ${f1(x + b)} ${f1(y)}Z`;
    if (weg) return `<path d="${lijf}" fill="none" stroke="${T}" stroke-width="${f1(dik)}" stroke-dasharray="4 5" opacity=".55"/><circle cx="${f1(x)}" cy="${f1(hy)}" r="${f1(k)}" fill="none" stroke="${T}" stroke-width="${f1(dik)}" stroke-dasharray="4 5" opacity=".55"/>`;
    return `<path d="${lijf}" fill="${trui}" stroke="${T}" stroke-width="${f1(dik)}" stroke-linejoin="round"/><circle cx="${f1(x)}" cy="${f1(hy)}" r="${f1(k)}" fill="#f8d3a2" stroke="${T}" stroke-width="${f1(dik)}"/>` +
      `<circle cx="${f1(x - k * 0.36)}" cy="${f1(hy - k * 0.02)}" r="${f1(k * 0.11)}" fill="${T}"/><circle cx="${f1(x + k * 0.36)}" cy="${f1(hy - k * 0.02)}" r="${f1(k * 0.11)}" fill="${T}"/><path d="M${f1(x - k * 0.3)} ${f1(hy + k * 0.38)}q${f1(k * 0.3)} ${f1(k * 0.26)} ${f1(k * 0.6)} 0" fill="none" stroke="${T}" stroke-width="${f1(dik)}" stroke-linecap="round"/>`;
  }

  const doos = (x, y, m) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(m)}" height="${f1(m * 0.8)}" rx="2" fill="#dca765" stroke="${T}" stroke-width="1.8"/><path d="M${f1(x + m * 0.4)} ${f1(y)}h${f1(m * 0.2)}v${f1(m * 0.34)}h${f1(-m * 0.2)}Z" fill="#fff3df" stroke="${T}" stroke-width="1.4"/>`;
  const plank = (x, y, b, h = 14) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(b)}" height="${h}" rx="4" fill="#c98b4a" stroke="${T}" stroke-width="2"/>`;
  const woord = (x, y, t, m, o = '') => `<text x="${f1(x)}" y="${f1(y)}" style="font-size:${f1(m)}px" ${o}>${t}</text>`;

  // teken opnieuw als de breedte verandert
  const teken = f => { f(); window.addEventListener('resize', f); };
  const op = (svg, b, h, s) => { svg.setAttribute('viewBox', `0 0 ${f1(b)} ${f1(h)}`); svg.innerHTML = s; };
  const komma = (n, d = 1) => n.toFixed(d).replace('.', ',');

  document.querySelectorAll('[data-blok]').forEach(s => { s.innerHTML = blok(2, 2, 42, 22, s.dataset.blok); });
  window.Blokken = { blok, pop, doos, plank, woord, teken, op, komma, TRUI, $: id => document.getElementById(id) };
})();
