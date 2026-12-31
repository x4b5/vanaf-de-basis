/* De tekeningen als aquarel: verf in dunne lagen op wit papier, met een donkerder rand waar het water opdroogde en wolkjes pigment ertussen.
   De betekenis blijft: roze is wat het brein opvoert, blauw het slapende lichaam, geel weten dat je droomt, groen wakker, rood de rem. */
(function () {
  'use strict';
  const K = window.Teken, { f, INK, ROZE, KARTON } = K, PAPIER = '#fffefa', WITTEN = ['#fff', '#ffffff'], BLEKE = ['#eaf1ff', '#efe6ee', '#e3d9e6', '#f7f1f6'];
  /* pigment: zachte wolken en fijne korrels, een keer gemaakt en overal als patroon gebruikt */
  let z = 29; const kans = () => (z = z * 16807 % 2147483647) / 2147483647;
  function tegel(id, m, wolken, r0, r1, wit, donker, korrels) {
    const d = document.createElement('canvas'), c = d.getContext('2d'); d.width = d.height = m;
    const vlekje = (x, y, r, kl, a) => { for (const p of [-m, 0, m]) for (const q of [-m, 0, m]) { if (x + p + r < 0 || x + p - r > m || y + q + r < 0 || y + q - r > m) continue; const g = c.createRadialGradient(x + p, y + q, r * .15, x + p, y + q, r); g.addColorStop(0, `rgb(${kl} / ${a})`); g.addColorStop(.72, `rgb(${kl} / ${a * .75})`); g.addColorStop(.9, `rgb(${kl} / ${a * .3})`); g.addColorStop(1, `rgb(${kl} / 0)`); c.fillStyle = g; c.fillRect(x + p - r, y + q - r, 2 * r, 2 * r); } };
    for (let i = 0; i < wolken; i++) vlekje(kans() * m, kans() * m, r0 + kans() * (r1 - r0), i % 2 ? '255 255 255' : '84 62 176', (i % 2 ? wit : donker) * (.5 + kans() * .5));
    for (let i = 0; i < korrels; i++) { c.fillStyle = kans() > .5 ? `rgb(255 255 255 / ${(.2 + kans() * .35).toFixed(2)})` : `rgb(53 18 63 / ${(.04 + kans() * .09).toFixed(2)})`; c.fillRect(kans() * m, kans() * m, 1 + kans(), 1 + kans()); }
    return `<pattern id="${id}" width="${m}" height="${m}" patternUnits="userSpaceOnUse"><image href="${d.toDataURL()}" width="${m}" height="${m}"/></pattern>`;
  }
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${tegel('verf', 220, 26, 14, 46, .4, .085, 900)}${tegel('wassing', 380, 26, 40, 120, .55, .09, 1500)}</defs></svg>`);
  /* een laag verf. Eronder een randje onbeschilderd papier, erboven het pigment en de opgedroogde rand */
  function was(d, k, { rand = 1.6, papier = 3, patroon = 'verf' } = {}) {
    if (k === 'none') return '';
    const wit = WITTEN.includes(k), p = (vul, meer = '') => `<path d="${d}" fill="${vul}" ${meer}/>`;
    return p(PAPIER, papier ? `stroke="${PAPIER}" stroke-width="${papier}" stroke-linejoin="round"` : '') + (wit ? '' : p(k, 'opacity=".86"')) + p(`url(#${patroon})`, wit ? 'opacity=".2"' : BLEKE.includes(k) ? 'opacity=".4"' : '') +
      (rand ? p('none', `stroke="${wit ? '#8f9cc4' : k}" stroke-width="${rand * 1.5}" stroke-opacity=".6" stroke-linejoin="round"`) + p('none', `stroke="${INK}" stroke-width="${rand * .75}" stroke-opacity="${wit ? .3 : .34}" stroke-linejoin="round"`) : '');
  }
  const lijnRand = (d, rand, w, meer) => rand === 'none' || !w ? '' : `<path d="${d}" fill="none" stroke="${rand}" stroke-width="${w * .8}" stroke-opacity=".88" stroke-linejoin="round" ${meer}/>`;
  const vlak = (d, k, rand = 'none', w = 0, meer = '') => was(d, k, { rand: w ? 0 : 1.6 }) + lijnRand(d, rand, w, meer);
  /* een rechthoek uit de losse hand: de zijden staan een haartje bol of hol */
  const doosje = (x, y, b, h, r = 0) => { r = Math.min(r, b / 2, h / 2); const u = Math.min(1.1, b * .02, h * .06), n = Math.round(x * 3 + y * 7 + b) % 2 ? 1 : -1, m = f(b / 2 - r), v = f(h / 2 - r); r = f(r); return `M${f(x + r)} ${f(y)}q${m} ${f(u * n)} ${f(m * 2)} 0q${r} 0 ${r} ${r}q${f(u * n)} ${v} 0 ${f(v * 2)}q0 ${r} ${-r} ${r}q${-m} ${f(-u * n)} ${f(-m * 2)} 0q${-r} 0 ${-r} ${-r}q${f(-u * n)} ${-v} 0 ${f(-v * 2)}q0 ${-r} ${r} ${-r}z`; };
  const balk = (x, y, b, h, k, r = 0, meer = '') => { if (!(b > .5) || !(h > 0)) return ''; const d = doosje(x, y, b, h, r), lijn = /stroke/.test(meer); return `<g${/opacity="/.test(meer) && !lijn ? ' ' + meer : ''}>${was(d, k, { rand: lijn ? 0 : 1.4, papier: h > 20 ? 3 : 0 })}${lijn ? `<path d="${d}" fill="none" ${meer}/>` : ''}</g>`; };
  /* een stip is een druppel, nooit helemaal rond */
  const druppel = (x, y, r) => { const n = Math.round(x * 5 + y * 3) % 7 / 7 * 6.3, p = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 2 * Math.PI, q = r * (1 + .035 * Math.sin(a * 2 + n)); return [x + q * Math.cos(a), y + q * Math.sin(a), a, q]; }), t = r * .265; return p.map((q, i) => { const s = p[(i + 1) % 8]; return `${i ? '' : `M${f(q[0])} ${f(q[1])}`}C${f(q[0] - t * Math.sin(q[2]))} ${f(q[1] + t * Math.cos(q[2]))} ${f(s[0] + t * Math.sin(s[2]))} ${f(s[1] - t * Math.cos(s[2]))} ${f(s[0])} ${f(s[1])}`; }).join('') + 'Z'; };
  const stip = (x, y, r, k, rand = 'none', w = 0, meer = '') => r < 4.5 ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${k}" ${meer}/>` : was(druppel(x, y, r), k, { rand: w ? 0 : Math.min(1.5, r * .14), papier: r > 12 ? 2.5 : 0 }) + lijnRand(druppel(x, y, r), rand, w, meer);
  /* een penseelstreek: een brede natte haal met een drogere kern */
  const lijn = (d, k = INK, w = 2, meer = '') => { const p = (b, a, t = '') => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${f(b)}" stroke-opacity="${a}" stroke-linecap="round" stroke-linejoin="round" ${meer} ${t}/>`; return k === INK || w < 2.2 || WITTEN.includes(k) ? p(w, k === INK ? .9 : 1) : p(w * 1.25, .5) + p(w * .7, .75, `transform="translate(0 ${f(w * .1)})"`); };
  const stuk = (binnen, van = 'onder', i = 0) => `<g class="stuk van-${van}" style="--i:${i}">${binnen}</g>`;
  /* een mens met haar en een plooi in zijn kleren; het gezicht blijft leeg, zoals in veel dromen */
  const mens = (x, y, s, k, extra = '') => `<g transform="translate(${x} ${y}) scale(${s})">${vlak('M-24 0Q-26 -34 -20 -66Q-34 -72 -30 -104Q-26 -128 0 -128Q26 -128 30 -104Q34 -72 20 -66Q26 -34 24 0H4L0 -48L-4 0Z', k)}${`<path d="M-17 -112Q-22 -90 -16 -70M16 -112Q22 -90 15 -68M-12 -54Q-14 -30 -14 -8M13 -54Q15 -30 14 -8" fill="none" stroke="${INK}" stroke-opacity=".22" stroke-width="3.4" stroke-linecap="round"/>`}${stip(0, -152, 21, '#f3c9a6')}${vlak('M-22 -150Q-26 -178 0 -177Q26 -178 22 -150Q16 -166 0 -166Q-15 -166 -22 -150Z', k === '#4b3f63' ? '#35123f' : '#8a5a3c')}${extra}</g>`;
  /* de kijkdoos, geschilderd: een natte lucht, een vloer en gordijnen die naar onderen uitlopen */
  function doos({ lucht = '#ffe9f2', vloer = '#e9b9cf', gordijn = ROZE, stukken = '' }) {
    const plooi = 'M52 32Q58 150 34 222M76 32Q82 170 42 244M104 32Q104 180 50 256M548 32Q542 150 566 222M524 32Q518 170 558 244M496 32Q496 180 550 256';
    return `<rect width="600" height="380" fill="${PAPIER}"/>` + was(doosje(5, 5, 590, 370, 10), KARTON, { patroon: 'wassing' }) + `<path d="M16 14Q200 9 330 15T584 13M14 362Q180 368 340 361T586 365M14 24Q19 180 13 352M587 24Q581 200 587 350" fill="none" stroke="#7a4a20" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/>` +
      was('M34 32H566V346H34Z', lucht, { patroon: 'wassing' }) + was('M34 346Q70 310 104 276Q300 272 496 276Q532 312 566 346Z', vloer, { patroon: 'wassing' }) + stukken +
      was('M34 32H128Q126 190 34 270Z', gordijn) + was('M566 32H472Q474 190 566 270Z', gordijn) + `<path d="${plooi}" fill="none" stroke="#8a1450" stroke-opacity=".26" stroke-width="5" stroke-linecap="round"/><path d="${plooi}" transform="translate(6 0)" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round"/>` +
      was('M34 32H566V52Q532 74 499 52Q466 74 433 52Q400 74 366 52Q333 74 300 52Q267 74 234 52Q200 74 167 52Q134 74 101 52Q68 74 34 52Z', '#e0478a');
  }
  Object.assign(K, { was, vlak, balk, stip, lijn, stuk, mens, doos });
})();
