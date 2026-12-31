/* De tekeningen als beeldjes: gedraaid hout met matte verf, gevouwen staal en klei, met licht van linksboven.
   Blauw is gedraaid en rond, rood is gevouwen en spits. Dat verschil zie je dus ook zonder kleur.
   Bewust zonder SVG-filters: Safari op een telefoon tekent die traag en onscherp. Licht en schaduw zijn kleurverlopen en losse vormen. */
(function () {
  'use strict';
  const { K, f1, pad, rond, vak, streep } = T;
  const cijfers = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  /* meng een kleur met wit (t > 0) of met diepe aubergine (t < 0) */
  const toon = (h, t) => { const naar = t > 0 ? [255, 255, 255] : [30, 8, 40], q = Math.abs(t); return '#' + cijfers(h).map((v, i) => Math.round(v + (naar[i] - v) * q).toString(16).padStart(2, '0')).join(''); };

  /* per kleur drie verlopen, een keer in de pagina: b = bol, r = rond lijf, g = glazuur op een staaf */
  const potten = new Map(); let kist = null;
  const verf = (soort, kleur) => {
    if (!kist) { document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs id="verf"><radialGradient id="v-schaduw"><stop offset="0" stop-color="#2b1233" stop-opacity=".42"/><stop offset=".55" stop-color="#2b1233" stop-opacity=".2"/><stop offset="1" stop-color="#2b1233" stop-opacity="0"/></radialGradient><linearGradient id="v-wand" x2="0" y2="1"><stop offset="0" stop-color="#fdf9f0"/><stop offset="1" stop-color="#efe5d6"/></linearGradient><linearGradient id="v-plank" x2="0" y2="1"><stop offset="0" stop-color="#e9b981"/><stop offset="1" stop-color="#c98d50"/></linearGradient></defs></svg>'); kist = document.getElementById('verf'); }
    const id = `v-${soort}${kleur.slice(1)}`; if (potten.has(id)) return `url(#${id})`;
    const stop = (o, t) => `<stop offset="${o}" stop-color="${toon(kleur, t)}"/>`;
    kist.insertAdjacentHTML('beforeend', soort === 'b' ? `<radialGradient id="${id}" cx=".5" cy=".5" r=".56" fx=".33" fy=".27">${stop(0, 0.4)}${stop(0.3, 0.2)}${stop(0.62, 0)}${stop(0.92, -0.3)}${stop(1, -0.22)}</radialGradient>`
      : soort === 'r' ? `<linearGradient id="${id}">${stop(0, 0.12)}${stop(0.24, 0.26)}${stop(0.55, 0)}${stop(0.9, -0.32)}${stop(1, -0.24)}</linearGradient>`
      : `<linearGradient id="${id}" x2="0" y2="1">${stop(0, 0.24)}${stop(0.25, 0.14)}${stop(0.6, 0)}${stop(1, -0.2)}</linearGradient>`);
    potten.set(id, 1); return `url(#${id})`;
  };
  verf('b', K.blauw);

  const schaduw = (x, y, rx, ry) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#v-schaduw)" pointer-events="none"/>`;
  const bol = (x, y, r, kleur) => rond(x, y, r, verf('b', kleur));
  /* een gevouwen vorm: links in het licht, rechts in de schaduw */
  const vouw = (top, links, voor, rechts, kleur) => pad(`M${top.map(f1)}L${links.map(f1)}L${voor.map(f1)}Z`, toon(kleur, 0.14)) + pad(`M${top.map(f1)}L${voor.map(f1)}L${rechts.map(f1)}Z`, toon(kleur, -0.36)) + pad(`M${top.map(f1)}L${voor.map(f1)}`, 'none', Math.max(0.6, (rechts[0] - links[0]) * 0.025), toon(kleur, 0.5));
  const ruit = (x, y, r, kleur) => { const v = r * 0.26, m = y + r * 0.12; return pad(`M${f1(x)} ${f1(y - r * 1.12)}L${f1(x - r)} ${f1(y)}L${f1(x + v)} ${f1(m)}Z`, toon(kleur, 0.42)) + pad(`M${f1(x)} ${f1(y - r * 1.12)}L${f1(x + v)} ${f1(m)}L${f1(x + r)} ${f1(y)}Z`, toon(kleur, -0.1)) + pad(`M${f1(x - r)} ${f1(y)}L${f1(x + v)} ${f1(m)}L${f1(x)} ${f1(y + r * 1.12)}Z`, kleur) + pad(`M${f1(x + v)} ${f1(m)}L${f1(x + r)} ${f1(y)}L${f1(x)} ${f1(y + r * 1.12)}Z`, toon(kleur, -0.42)); };

  /* een pion: x midden, y voet, s hoogte; pakt = gevouwen en rood, anders gedraaid en blauw. Een geel hoofd ben jij. */
  const pion = (x, y, s, pakt, jij) => {
    const r = s * 0.17, kop = y - s + r, kleur = pakt ? K.rood : K.blauw, hoofd = jij ? K.geel : kleur;
    let u = schaduw(x + s * 0.06, y, s * 0.4, s * 0.08) + pad(`M${f1(x)} ${f1(y - s * 0.045)}L${f1(x + s * 0.72)} ${f1(y - s * 0.075)}L${f1(x + s * 0.78)} ${f1(y - s * 0.02)}L${f1(x + s * 0.1)} ${f1(y + s * 0.04)}Z`, 'rgb(43 18 51 / .13)');
    if (pakt) u += vouw([x, kop + r * 0.7], [x - s * 0.31, y - s * 0.02], [x + s * 0.09, y + s * 0.045], [x + s * 0.31, y - s * 0.03], kleur) + ruit(x, kop, r * 1.05, hoofd);
    else {
      const b = s * 0.25, v = s * 0.29, d = s * 0.055;
      u += pad(`M${f1(x - v)} ${f1(y - d)}V${f1(y)}A${f1(v)} ${f1(d)} 0 0 0 ${f1(x + v)} ${f1(y)}V${f1(y - d)}Z`, verf('r', kleur)) + `<ellipse cx="${f1(x)}" cy="${f1(y - d)}" rx="${f1(v)}" ry="${f1(d)}" fill="${toon(kleur, 0.3)}"/>`
        + pad(`M${f1(x - b)} ${f1(y - d * 1.2)}C${f1(x - b)} ${f1(y - s * 0.3)} ${f1(x - b * 1.05)} ${f1(y - s * 0.6)} ${f1(x)} ${f1(y - s * 0.63)}C${f1(x + b * 1.05)} ${f1(y - s * 0.6)} ${f1(x + b)} ${f1(y - s * 0.3)} ${f1(x + b)} ${f1(y - d * 1.2)}A${f1(b)} ${f1(d * 0.8)} 0 0 1 ${f1(x - b)} ${f1(y - d * 1.2)}Z`, verf('r', kleur)) + bol(x, kop, r * 1.04, hoofd);
    }
    return `<g>${u}</g>`;
  };
  /* een liggende staaf, mat geverfd */
  const staaf = (x, y, b, h, kleur) => b < 1 ? '' : vak(x + 2, y + 4, b, h, 'rgb(43 18 51 / .2)', Math.min(h, b) / 2) + vak(x, y, b, h, verf('g', kleur), Math.min(h, b) / 2);
  /* de gleuf waar een staaf in ligt */
  const gleuf = (x, y, b, h) => vak(x, y, b, h, '#e4dbe7', h / 2) + pad(`M${f1(x + h / 2)} ${f1(y + 1.5)}H${f1(x + b - h / 2)}`, 'none', 3, '#cbbdd1');
  /* een staand blok met een bovenkant en een zijkant; de voorkant is precies b bij h */
  const zuil = (x, y, b, h, kleur, d = Math.min(9, b * 0.18)) => { if (h < 0.5) return ''; const e = d * 0.62; return schaduw(x + b / 2 + d, y, b * 0.72, 5) + pad(`M${f1(x + b)} ${f1(y - h)}l${f1(d)} ${f1(-e)}V${f1(y - e)}L${f1(x + b)} ${f1(y)}Z`, toon(kleur, -0.38)) + pad(`M${f1(x)} ${f1(y - h)}l${f1(d)} ${f1(-e)}h${f1(b)}l${f1(-d)} ${f1(e)}Z`, toon(kleur, 0.5)) + vak(x, y - h, b, h, kleur) + vak(x, y - h, b * 0.16, h, toon(kleur, 0.22)); };
  /* een gelakte buis die net voor de muur hangt */
  const buis = (x1, y1, x2, y2, kleur, dik = 10) => streep(x1 + 4, y1 + 8, x2 + 4, y2 + 8, dik, 'rgb(43 18 51 / .15)') + streep(x1, y1, x2, y2, dik, toon(kleur, -0.34)) + streep(x1, y1 - dik * 0.1, x2, y2 - dik * 0.1, dik * 0.68, kleur) + streep(x1, y1 - dik * 0.2, x2, y2 - dik * 0.2, dik * 0.22, toon(kleur, 0.26));
  const wand = (x, y, b, h) => vak(x, y, b, h, 'url(#v-wand)', 4);
  const plank = (x, y, b, h = 12) => vak(x + 3, y + 5, b, h, 'rgb(43 18 51 / .16)', 3) + vak(x, y, b, h, 'url(#v-plank)', 2) + pad(`M${f1(x + 2)} ${f1(y + 1)}H${f1(x + b - 2)}`, 'none', 2, '#f7d9b0');
  Object.assign(T, { toon, verf, schaduw, bol, vouw, ruit, pion, staaf, gleuf, zuil, buis, wand, plank });
})();
