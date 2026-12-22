/* Dingen die in meer dan één plaat terugkomen: lucht, mast, boom, kamer, raam en lamp. Laad dit na plaat.js. */
(function () {
  'use strict';
  const { pad, vak, rond, dobbel, donker } = window.Plaat;
  const P = 'var(--papier)', LICHT = 'url(#ets-licht)', HALF = 'url(#ets-half)';

  /* Een kamer met diepte: achterwand, twee zijwanden, vloer met planken en plafond. */
  function kamer(x, y, b, h) {
    const l = x + 20, r = x + b - 20, t = y + 10, o = y + h - 20, u = y + h;
    let s = pad(`M${x} ${y}H${x + b}L${r} ${t}H${l}Z`, HALF, 1) + pad(`M${x} ${y}L${l} ${t}V${o}L${x} ${u}Z`, LICHT, 1) + pad(`M${x + b} ${y}L${r} ${t}V${o}L${x + b} ${u}Z`, HALF, 1) + vak(l, t, r - l, o - t, P, 1);
    s += pad(`M${x} ${u}L${l} ${o}H${r}L${x + b} ${u}Z`, P, 1);
    for (let i = 1; i < 9; i++) s += pad(`M${x + b * i / 9} ${u}L${l + (r - l) * i / 9} ${o}`, 'none', 0.7);
    return s + pad(`M${l} ${o - 5}H${r}`, 'none', 0.7);
  }
  const raam = (x, y, b, h) => vak(x, y, b, h, 'url(#ets-vlak)', 1.6) + pad(`M${x + b / 2} ${y}v${h}M${x} ${y + h * 0.4}h${b}`, 'none', 1.6) +
    pad(`M${x - 8} ${y - 4}h${b + 16}`, 'none', 2.2) + [-7, b - 5].map(d => pad(`M${x + d} ${y - 3}q5 ${h / 2} 0 ${h + 8}h12q-5 ${-h / 2} 0 ${-h - 8}Z`, P, 1) + pad(`M${x + d + 4} ${y}q5 ${h / 2} 0 ${h + 4}M${x + d + 8} ${y}q3 ${h / 2} 0 ${h + 4}`, 'none', 0.6)).join('');
  const hanglamp = (x, y) => pad(`M${x} ${y}v16`, 'none', 1.2) + pad(`M${x - 12} ${y + 28}q2 -12 12 -12t12 12Z`, HALF, 1.3) + rond(x, y + 30, 4, P, 1.2);

  function mast(x, GROND) {
    const breed = y => 7 + (y - 150) / (GROND - 150) * 27, stap = [150, 186, 224, 266, 314, 372, GROND];
    let d = `M${x - 7} 150L${x - 34} ${GROND}M${x + 7} 150L${x + 34} ${GROND}M${x - 7} 150L${x} 122L${x + 7} 150Z`;
    for (let i = 0; i < stap.length - 1; i++) { const a = stap[i], b = stap[i + 1], p = breed(a), q = breed(b); d += `M${x - p} ${a}H${x + p}L${x - q} ${b}M${x - p} ${a}L${x + q} ${b}`; }
    [[162, 40], [206, 40]].forEach(([y, a]) => { d += `M${x - a} ${y}H${x + a}M${x - a} ${y}L${x} ${y - 16}L${x + a} ${y}`; });
    const isolator = [162, 206].map(y => [-38, 38].map(a => pad(`M${x + a} ${y}v14`, 'none', 4.5, 'stroke-dasharray="1.5 3.5" stroke-linecap="butt"')).join('')).join('');
    return `<path d="${d}" fill="none" stroke="${P}" stroke-width="6"/>` + pad(d, 'none', 1.7) + isolator + vak(x - 42, GROND - 5, 16, 14, LICHT) + vak(x + 26, GROND - 5, 16, 14, LICHT);
  }
  function draden(x, eind) {
    const d = [176, 220].map(y => `M-10 ${y - 14}Q${(x - 48) / 2} ${y + 8} ${x - 38} ${y}M${x - 38} ${y}Q${x} ${y + 9} ${x + 38} ${y}Q${(x + eind) / 2} ${y + 74} ${eind} ${y - 6}`).join('');
    return `<path d="${d}" fill="none" stroke="${P}" stroke-width="4.5"/>` + pad(d, 'none', 1.1);
  }

  function boom(x, GROND, blad) {
    const rnd = dobbel(41), M = GROND - 178; let s = '';
    const tak = (x0, y0, hoek, l, dik) => {
      const x1 = x0 + Math.cos(hoek) * l, y1 = y0 + Math.sin(hoek) * l;
      s += pad(`M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}`, 'none', dik);
      if (dik > 0.9) for (const k of [-1, 1]) tak(x1, y1, hoek + k * (0.28 + rnd() * 0.25), l * (0.56 + rnd() * 0.14), dik * 0.62);
    };
    tak(x, GROND, -Math.PI / 2, 84, 11);
    if (!blad) return s;
    let kroon = '';
    [[0, 0, 62], [-34, 34, 40], [34, 30, 42], [-20, -34, 40], [22, -30, 40]].forEach(([a, b, r]) => { kroon += `<circle cx="${x + a}" cy="${M + b}" r="${r}" fill="${P}"/>`; });
    for (let i = 0; i < 230; i++) {
      const h = rnd() * 6.283, r = Math.sqrt(rnd()), a = Math.cos(h) * r * 74, b = Math.sin(h) * r * 72;
      // rechtsonder ligt in de schaduw: daar staan dubbele blaadjes
      const X = (x + a).toFixed(1), Y = (M + b).toFixed(1), schaduw = a + b > 42;
      kroon += pad(`M${X} ${Y}q4 -6 8 0q5 -4 7 2${schaduw ? `M${X} ${+Y + 3}q4 -6 8 0q5 -4 7 2M${X} ${+Y + 6}q5 -5 12 1` : ''}`, 'none', schaduw ? 1.2 : 0.8);
    }
    return s + kroon;
  }

  /* De lucht als gravure: hoe donkerder, hoe dikker de lijnen. Op donker papier andersom. */
  function lucht({ b, grond: GROND, t, op, onder, grijs }) {
    const d = Math.min(t - op, onder - t);
    const zwart = d <= -1.5 ? 1 : d < 1.5 ? 0.12 + 0.88 * (1.5 - d) / 3 : 0.1, nacht = d <= 0;
    let s = '', lijn = '';
    for (let y = 6; y < GROND; y += 6.5) {
      const hoogte = 1 - y / GROND; let k = nacht ? zwart * (0.55 + 0.45 * hoogte) : zwart * (0.3 + hoogte) + (grijs ? 0.16 : 0);
      if (donker()) k = nacht ? 0.05 + 0.1 * (1 - hoogte) : 0.16 + 0.3 * hoogte;
      lijn += `<path d="M0 ${y}H${b}" stroke-width="${Math.min(4.7, 0.25 + k * 4.6).toFixed(2)}"/>`;
    }
    s += `<g stroke="var(--inkt)" fill="none">${lijn}</g>`;
    if (!nacht) {
      const f = (t - op) / (onder - op), zx = 50 + f * (b - 100), zy = 215 - Math.sin(Math.PI * f) * 145;
      let straal = '';
      if (!grijs) for (let i = 0; i < 64; i++) { const h = i / 64 * 6.2832, r1 = 38, r2 = i % 4 === 0 ? 92 : i % 2 ? 58 : 74; straal += `M${(zx + Math.cos(h) * r1).toFixed(1)} ${(zy + Math.sin(h) * r1).toFixed(1)}L${(zx + Math.cos(h) * r2).toFixed(1)} ${(zy + Math.sin(h) * r2).toFixed(1)}`; }
      s += (grijs ? '' : `<circle cx="${zx}" cy="${zy}" r="96" fill="${P}"/>`) + pad(straal, 'none', 1.3) + rond(zx, zy, 30, P, 2) + (grijs ? '' : pad(`M${zx + 8} ${zy + 25}a27 27 0 0 0 18 -20M${zx + 3} ${zy + 21}a22 22 0 0 0 18 -20M${zx} ${zy + 16}a16 16 0 0 0 14 -15`, 'none', 1));
    } else {
      const wit = donker() ? 'var(--inkt)' : P;
      s += [[0.05, 60], [0.14, 40], [0.22, 110], [0.31, 36], [0.63, 48], [0.72, 96], [0.79, 180], [0.93, 150], [0.97, 60]].map(([a, y], i) => { const r = i % 2 ? 6 : 9; return `<path d="M${a * b} ${y - r}l${r * 0.25} ${r * 0.75}l${r * 0.75} ${r * 0.25}l${-r * 0.75} ${r * 0.25}l${-r * 0.25} ${r * 0.75}l${-r * 0.25} ${-r * 0.75}l${-r * 0.75} ${-r * 0.25}l${r * 0.75} ${-r * 0.25}Z" fill="${wit}"/>`; }).join('');
      const mx = b * 0.86;
      s += `<path d="M${mx} 62a30 30 0 1 0 26 44a25 25 0 1 1 -26 -44Z" fill="${wit}"/>`;
    }
    if (grijs) s += [[0.06, 96], [0.3, 60], [0.66, 84], [0.84, 150]].map(([a, y]) => { const x = a * b; return pad(`M${x} ${y + 26}q-20 0 -18 -16t22 -14q4 -26 32 -24q20 0 28 18q26 -8 32 12q18 2 14 16q-2 9 -16 8Z`, P, 1.6) + pad(`M${x + 6} ${y + 20}h84M${x + 28} ${y + 14}h66M${x + 50} ${y + 8}h40M${x + 60} ${y + 2}h22`, 'none', 0.9); }).join('');
    return s;
  }

  window.Huisraad = { kamer, raam, hanglamp, mast, draden, boom, lucht };
})();
