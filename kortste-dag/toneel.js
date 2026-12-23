/* Het landschap bovenaan. Van links naar rechts loopt de klok van 0 tot 24 uur, omhoog staat hoe hoog de zon komt. Bomen en velden kleuren mee met het jaar. */
(function () {
  'use strict';
  const { pad, rond, dobbel, ster, zon, verloop } = window.Teken, { reeks, f1 } = window.Helder;
  const hex = k => [1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16));
  const meng = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  /* zoekt x op in een rij [x, kleur, kleur, ...] en mengt de twee buren */
  function tussen(rij, x) {
    if (x <= rij[0][0]) return rij[0].slice(1);
    for (let i = 1; i < rij.length; i++) if (x <= rij[i][0]) { const a = rij[i - 1], b = rij[i], t = (x - a[0]) / (b[0] - a[0]); return a.slice(1).map((k, j) => typeof k === 'number' ? k + (b[j + 1] - k) * t : meng(k, b[j + 1], t)); }
    return rij[rij.length - 1].slice(1);
  }
  const LUCHT = [[-14, '#3d55a8', '#7f90dd'], [-5, '#5a6cc4', '#d79bc4'], [0, '#8fa6f2', '#ffb487'], [7, '#8fc3ff', '#ffe0ac'], [20, '#7ec8ff', '#e2f4ff']];
  /* dag van het jaar: veld, blad, hoe vol het blad zit */
  const SEIZOEN = [[0, '#a9c49a', '#b98a5e', 0], [85, '#9fcf7f', '#ffb3cd', 0], [108, '#8fd36a', '#ffb3cd', 1], [128, '#83d160', '#7fce54', 1], [250, '#a6cc5c', '#5fae4a', 1], [292, '#c2c36a', '#ff9a3c', 1], [318, '#b9b878', '#e0702c', .75], [338, '#a9c49a', '#b98a5e', 0], [366, '#a9c49a', '#b98a5e', 0]];

  function boom(x, y, g, blad, vol, soort) {
    if (soort === 'palm') return pad(`M${x} ${y}q${4 * g} ${-26 * g} ${-2 * g} ${-46 * g}`, 'none', 5 * g, '#a8703f') + pad(reeks(6, i => { const h = -2.9 + i * .54, X = x - 2 * g, Y = y - 46 * g; return `M${f1(X)} ${f1(Y)}Q${f1(X + Math.cos(h) * 18 * g)} ${f1(Y + Math.sin(h) * 18 * g - 5 * g)} ${f1(X + Math.cos(h) * 28 * g)} ${f1(Y + Math.sin(h) * 16 * g + 12 * g)}`; }), 'none', 6 * g, '#4fae55');
    return pad(`M${x} ${y}V${y - 24 * g}M${x} ${y - 12 * g}l${-9 * g} ${-14 * g}M${x} ${y - 14 * g}l${10 * g} ${-15 * g}M${x} ${y - 22 * g}l${-5 * g} ${-14 * g}M${x} ${y - 22 * g}l${5 * g} ${-13 * g}`, 'none', 3.4 * g, '#7a5548') +
      (vol > .02 ? `<g opacity="${f1(Math.min(1, vol * 1.3))}">${rond(x - 9 * g, y - 27 * g, 12 * g * vol, blad)}${rond(x + 10 * g, y - 28 * g, 12 * g * vol, blad)}${rond(x, y - 38 * g, 14 * g * vol, blad)}</g>` : '');
  }

  /* Geeft het dorp en de ramen; die ramen worden apart getekend, zodat ze 's nachts blijven stralen */
  function dorp(w, y, g, plek, blad, vol) {
    const rnd = dobbel(23), MUUR = ['#ff8f73', '#ffe9c9', '#ffc061', '#f5b5cf', '#fff6e6'], DAK = ['#8a3b52', '#4a55a8', '#a8452f'];
    let s = '', ramen = '', x = 10, k = 0;
    const nl = plek.land === 'nl', palm = plek.land === 'evenaar';
    while (x < w - 30) {
      const soort = k % 8;
      if (nl && soort === 2) {
        s += pad(`M${x} ${y}l${7 * g} ${-52 * g}h${22 * g}l${7 * g} ${52 * g}Z`, '#fff6e6') + pad(`M${x + 5 * g} ${y - 52 * g}q${13 * g} ${-18 * g} ${26 * g} 0Z`, '#4a55a8') + pad(`M${x + 18 * g} ${y - 55 * g}l${30 * g} ${-26 * g}M${x + 18 * g} ${y - 55 * g}l${-30 * g} ${26 * g}M${x + 18 * g} ${y - 55 * g}l${26 * g} ${30 * g}M${x + 18 * g} ${y - 55 * g}l${-26 * g} ${-30 * g}`, 'none', 5 * g, '#8a3b52');
        ramen += pad(`M${x + 14 * g} ${y - 32 * g}h${8 * g}v${9 * g}h${-8 * g}Z`); x += 66 * g;
      } else if (nl && soort === 5) {
        s += pad(`M${x} ${y}v${-26 * g}l${9 * g} ${-14 * g}h${36 * g}v${40 * g}Z`, '#ffd9b0') + pad(`M${x - 2 * g} ${y - 25 * g}l${11 * g} ${-17 * g}h${36 * g}v${17 * g}Z`, '#8a3b52') + pad(`M${x + 40 * g} ${y}v${-56 * g}h${17 * g}v${56 * g}Z`, '#ffe9c9') + pad(`M${x + 38 * g} ${y - 56 * g}l${10.5 * g} ${-27 * g}l${10.5 * g} ${27 * g}Z`, '#4a55a8');
        ramen += pad(`M${x + 45 * g} ${y - 48 * g}h${7 * g}v${11 * g}h${-7 * g}ZM${x + 10 * g} ${y - 18 * g}h${6 * g}v${11 * g}h${-6 * g}ZM${x + 24 * g} ${y - 18 * g}h${6 * g}v${11 * g}h${-6 * g}Z`); x += 74 * g;
      } else if (soort % 2 && plek.land !== 'noord') {
        s += boom(x + 18 * g, y, g * (.8 + rnd() * .4), blad, vol, palm ? 'palm' : ''); x += 42 * g;
      } else {
        const b = (32 + rnd() * 14) * g, h = (19 + rnd() * 6) * g, m = plek.land === 'noord' ? '#e5533f' : MUUR[k % 5];
        s += pad(`M${f1(x)} ${y}v${f1(-h)}h${f1(b)}v${f1(h)}Z`, m) + pad(`M${f1(x - 3 * g)} ${f1(y - h)}l${f1(b / 2 + 3 * g)} ${f1(-16 * g)}l${f1(b / 2 + 3 * g)} ${f1(16 * g)}Z`, DAK[k % 3]);
        ramen += pad(`M${f1(x + 6 * g)} ${f1(y - h + 5 * g)}h${8 * g}v${8 * g}h${-8 * g}ZM${f1(x + b - 14 * g)} ${f1(y - h + 5 * g)}h${8 * g}v${8 * g}h${-8 * g}Z`); x += b + (plek.land === 'noord' ? 90 : 14) * g + rnd() * 20;
      }
      k++;
    }
    return [s, ramen];
  }

  /* o: dag (nummer), nacht (ms), plek, extra (minuten zomertijd), t (minuten wintertijd), anders (eigen scheve stand), schaduw: [[ms, naam], ...] */
  function teken(svg, o) {
    const w = svg.clientWidth, H = svg.clientHeight, smal = w < 640, grond = H - (smal ? 66 : 92), top = smal ? 104 : 46;
    const x = t => (t + o.extra) / 1440 * w, hoogst = o.plek.breedte > 45 ? 64 : 92, y = a => grond - a / hoogst * (grond - top);
    const baan = (ms, anders) => { const s = window.zon.stand(ms + 432e5, anders); let d = ''; for (let t = -60; t <= 1500; t += 12) d += `${d ? 'L' : 'M'}${f1(x(t))} ${f1(y(window.zon.hoogte(t, o.plek, s)))}`; return d; };
    const nu = window.zon.hoogte(o.t, o.plek, window.zon.stand(o.nacht + 432e5, o.anders)), [l1, l2] = tussen(LUCHT, nu);
    const jaardag = ((o.dag - 31) % 365 + 365) % 365;
    let [veld, blad, vol] = tussen(SEIZOEN, jaardag);
    if (o.plek.land === 'evenaar') { veld = '#83d160'; } if (o.plek.land === 'noord') veld = jaardag < 115 || jaardag > 300 ? '#f3f6ff' : '#a8c07c';
    const donker = Math.max(0, Math.min(1, (2 - nu) / 12)), g = smal ? .72 : 1, zx = x(o.t), zy = Math.min(y(nu), H + 60), rnd = dobbel(11);
    const [huizen, ramen] = dorp(w, grond + (smal ? 12 : 16), g, o.plek, blad, vol);
    const heuvel = (h, a, b, v) => { let d = `M0 ${H}`; for (let i = 0; i <= 40; i++) d += `L${f1(i / 40 * w)} ${f1(grond + h - a * Math.sin(i / b))}`; return pad(d + `L${w} ${H}Z`, v); };
    const uur = [6, 12, 18].map(u => `<text class="uur" x="${f1(u / 24 * w)}" y="${H - 12}" text-anchor="middle">${u} uur</text>`).join('');
    const label = smal ? 54 : 60, lx = Math.max(label / 2 + 4, Math.min(w - label / 2 - 4, zx)), hoog = smal ? 50 : 62, ly = nu > -3 && zy < grond - 6 ? (zy < (smal ? 155 : 82) ? zy + hoog : zy - hoog) : grond - 34;
    svg.parentNode.classList.toggle('nacht', nu < -5);
    svg.setAttribute('viewBox', `0 0 ${w} ${H}`);
    svg.innerHTML = `<defs>${verloop('v-lucht', [[l1, 0], [l2, .85]])}<clipPath id="k-lucht"><rect width="${w}" height="${grond}"/></clipPath></defs><rect width="${w}" height="${H}" fill="url(#v-lucht)"/>` +
      (nu < -4 ? `<g opacity="${f1(Math.min(1, (-3 - nu) / 7))}">${reeks(smal ? 30 : 80, () => { const X = rnd() * w, Y = rnd() * (grond - 30), g = .5 + rnd() * .7; return Y < 160 && X < (smal ? 330 : w * .4) ? '' : ster(X, Y, g); })}</g>` : '') +
      `<g clip-path="url(#k-lucht)">${o.schaduw.map(([ms, naam]) => `<path class="oud" d="${baan(ms)}"/>` + (smal || Math.abs(ms - o.nacht) < 30 * 864e5 ? '' : `<text class="oud-naam" x="${f1(x(870))}" y="${f1(y(window.zon.hoogte(870, o.plek, window.zon.stand(ms))) - 16)}">${naam}</text>`)).join('')}` +
      `<path class="baan-wit" d="${baan(o.nacht, o.anders)}"/><path class="baan-nu" d="${baan(o.nacht, o.anders)}"/></g>${zon(zx, zy, smal ? 17 : 24)}` +
      `<g style="filter:brightness(${f1(1 - donker * .3)}) hue-rotate(${Math.round(donker * 20)}deg)">` + heuvel(-10, smal ? 7 : 12, 5, meng(veld, '#8fb4ff', .35)) + heuvel(4, 4, 8, veld) + huizen + '</g>' +
      `<g fill="${donker > .25 ? '#ffe066' : '#5b6bb5'}">${ramen.replace(/fill="none"/g, '')}</g>${uur}` +
      `<g class="tijdvlag"><rect x="${f1(lx - label / 2)}" y="${f1(ly - 15)}" width="${label}" height="28" rx="14"/><text x="${f1(lx)}" y="${f1(ly + 5)}" text-anchor="middle">${o.klok}</text></g>`;
  }
  window.Toneel = { teken };
})();
