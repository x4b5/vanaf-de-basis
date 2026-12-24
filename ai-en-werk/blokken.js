/* Gereedschap voor de tekeningen: blokken, assen en schuiven. Alle grafieken op deze pagina komen hieruit.
   Een blok heeft een soort: a = AI kan het grotendeels, s = samen, h = mensenwerk, leeg = neutraal. */
(function () {
  'use strict';
  const { f1 } = window.Helder;
  const T = 'var(--ti)', HOUT = '#ffe9cb', NERF = '#eabf85', AI = '#2fc0ae', AI2 = '#1f9c8e', ROOD = '#e8604c';

  // Een blok met een iets donkerder zijkant. Naast de kleur heeft elke soort een teken: twee lijntjes, een halve kleur of een nerf.
  function blok(x, y, b, h, soort, extra = '') {
    const r = Math.min(5, h * 0.18, b * 0.3), z = Math.max(b * 0.09, r), dik = Math.max(1.4, Math.min(2.4, h * 0.06)), ruim = b > h * 0.9;
    let s = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(b)}" height="${f1(h)}" rx="${f1(r)}" fill="${soort === 'a' ? AI : HOUT}"/>`;
    if (soort === 's') s += `<path d="M${f1(x + b * 0.58)} ${f1(y)}H${f1(x + b - r)}q${f1(r)} 0 ${f1(r)} ${f1(r)}V${f1(y + h - r)}q0 ${f1(r)} ${f1(-r)} ${f1(r)}H${f1(x + b * 0.42)}Z" fill="${AI}"/>`;
    else s += `<path d="M${f1(x + b - z)} ${f1(y)}h${f1(z - r)}q${f1(r)} 0 ${f1(r)} ${f1(r)}v${f1(h - 2 * r)}q0 ${f1(r)} ${f1(-r)} ${f1(r)}h${f1(r - z)}Z" fill="${soort === 'a' ? AI2 : NERF}"/>`;
    if (soort === 'a' && ruim) s += `<path d="M${f1(x + b * 0.2)} ${f1(y + h * 0.38)}h${f1(b * 0.5)}M${f1(x + b * 0.2)} ${f1(y + h * 0.64)}h${f1(b * 0.32)}" fill="none" stroke="#fff" stroke-width="${f1(dik * 1.3)}" stroke-linecap="round"/>`;
    if (soort === 'h' && ruim) s += `<path d="M${f1(x + b * 0.16)} ${f1(y + h * 0.36)}q${f1(b * 0.2)} ${f1(-h * 0.2)} ${f1(b * 0.34)} 0t${f1(b * 0.28)} 0M${f1(x + b * 0.24)} ${f1(y + h * 0.7)}q${f1(b * 0.16)} ${f1(-h * 0.18)} ${f1(b * 0.42)} 0" fill="none" stroke="${NERF}" stroke-width="${f1(dik)}" stroke-linecap="round"/>`;
    return `<g ${extra}>${s}<rect x="${f1(x)}" y="${f1(y)}" width="${f1(b)}" height="${f1(h)}" rx="${f1(r)}" fill="none" stroke="${T}" stroke-width="${f1(dik)}"/></g>`;
  }
  const plank = (x, y, b, h = 12) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(b)}" height="${h}" rx="3" fill="#c98b4a" stroke="${T}" stroke-width="2"/>`;
  const woord = (x, y, t, m = 15, o = '') => `<text x="${f1(x)}" y="${f1(y)}" style="font-size:${f1(m)}px" ${o}>${t}</text>`;
  const lijn = (d, kleur = T, dik = 2, o = '') => `<path d="${d}" fill="none" stroke="${kleur}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${o}/>`;
  const punt = (x, y, kleur) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="${kleur}" stroke="${T}" stroke-width="2.6"/>`;
  const pad = p => 'M' + p.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L');

  /* Een assenstelsel op ware grootte: één eenheid is één pixel, dus letters zijn op elk scherm even groot.
     x en y zijn [van, tot]; xs en ys zijn de waarden met een streepje, fx en fy maken er tekst van. */
  function assen(svg, H, { x, y, xs, ys, fx = String, fy = String, xn, yn }) {
    const B = Math.max(280, svg.clientWidth), L = 52, R = 18, O = 44, W = 36, X = v => L + (v - x[0]) / (x[1] - x[0]) * (B - L - R), Y = v => H - O - (v - y[0]) / (y[1] - y[0]) * (H - O - W);
    let s = ys.map(v => lijn(`M${L} ${f1(Y(v))}H${B - R}`, 'color-mix(in srgb, var(--ti) 16%, #fff)', 1.4) + woord(L - 8, Y(v) + 5, fy(v), 14, 'text-anchor="end"')).join('');
    s += xs.map(v => woord(X(v), H - 22, fx(v), 14, 'text-anchor="middle"')).join('') + lijn(`M${L} ${H - O}H${B - R}`) + woord(B - R, H - 4, xn, 14, 'text-anchor="end" class="vet"') + woord(10, 20, yn, 14, 'class="vet"');
    return { X, Y, B, H, s };
  }
  const teken = f => { f(); window.addEventListener('resize', f); };
  const op = (svg, b, h, s) => { svg.setAttribute('viewBox', `0 0 ${f1(b)} ${f1(h)}`); svg.innerHTML = s; };
  const komma = (v, d = 1) => v.toFixed(d).replace('.', ',').replace('-', '−');
  const druk = (vak, f) => vak.addEventListener('click', e => { const b = e.target.closest('button'); if (b) f(b); });
  const kies = (vak, b) => vak.querySelectorAll('button').forEach(k => k.setAttribute('aria-pressed', k === b));

  document.querySelectorAll('[data-blok]').forEach(s => { s.innerHTML = blok(2, 2, 42, 22, s.dataset.blok); });
  window.Blokken = { blok, plank, woord, lijn, punt, pad, assen, teken, op, komma, druk, kies, AI, AI2, ROOD, T, $: id => document.getElementById(id) };
})();
