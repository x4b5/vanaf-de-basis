/* De tekeningen als linosnede: vlakken in een paar inkten, met de guts uitgestoken strepen in water, ijs en hout,
   een zwarte lijn die net naast de kleur ligt en een rafelige rand waar het blok ophoudt.
   De betekenis blijft: oranje is de ploeg van Shackleton, paars de Rosszee-ploeg, bruin hout, geel de zon, rood gevaar. */
(function () {
  'use strict';
  const { f1, INKT, HOUT, LICHTHOUT, ORANJE, PAARS, ROOD, WIT } = T, oud = { zet: T.zet, pad: T.pad, vak: T.vak };
  const ZEE = '#86cbd9', DIEP = '#2f86a5', IJS = '#fbfdf9', LAND = '#dcd3a4', PAPIER = '#fcf6e8';
  const loting = z => () => (z = z * 16807 % 2147483647) / 2147483647;
  /* een tegel met gutsen: spitse streepjes die aan beide kanten dun uitlopen, en naadloos aansluiten */
  function tegel(id, m, n, zaad, f) {
    const d = document.createElement('canvas'), k = loting(zaad); d.width = d.height = m * 2; const c = d.getContext('2d'); c.scale(2, 2);
    for (let i = 0; i < n; i++) { const { x, y, l, dik, buig = 0, kleur, hoek = 0 } = f(k, i); for (const p of [-m, 0, m]) for (const q of [-m, 0, m]) { c.save(); c.translate(x + p, y + q); c.rotate(hoek); c.fillStyle = kleur; c.beginPath(); c.moveTo(-l / 2, 0); c.quadraticCurveTo(0, buig - dik, l / 2, 0); c.quadraticCurveTo(0, buig + dik, -l / 2, 0); c.fill(); c.restore(); } }
    return `<pattern id="${id}" width="${m}" height="${m}" patternUnits="userSpaceOnUse"><image href="${d.toDataURL()}" width="${m}" height="${m}"/></pattern>`;
  }
  // verdeel de strepen over rijen, zodat ze als golven of nerf lezen en niet als ruis
  const rijen = (m, n, per) => i => ({ x: (i % per + (Math.floor(i / per) % 2) * 0.5) * m / per, y: Math.floor(i / per) * m / Math.ceil(n / per) });
  const zee = rijen(168, 48, 4), diep = rijen(168, 48, 4), hout = rijen(120, 36, 2);
  document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    tegel('l-zee', 168, 48, 5, (k, i) => { const p = zee(i); return { x: p.x + (k() - .5) * 16, y: p.y + (k() - .5) * 5, l: 18 + k() * 24, dik: 1.3 + k() * 1.5, buig: i % 2 ? 5 : -5, kleur: k() > .3 ? 'rgb(255 255 255 / .62)' : 'rgb(30 110 140 / .4)' }; }) +
    tegel('l-diep', 168, 48, 9, (k, i) => { const p = diep(i); return { x: p.x + (k() - .5) * 18, y: p.y + (k() - .5) * 5, l: 20 + k() * 28, dik: 1.2 + k() * 1.5, buig: i % 2 ? 5 : -5, kleur: k() > .4 ? 'rgb(150 215 228 / .55)' : 'rgb(16 60 86 / .4)' }; }) +
    tegel('l-ijs', 140, 26, 14, k => ({ x: k() * 140, y: k() * 140, l: 9 + k() * 20, dik: .9 + k() * 1.2, buig: 1, hoek: -.55 + (k() - .5) * .3, kleur: k() > .3 ? 'rgb(120 190 208 / .55)' : 'rgb(80 140 170 / .5)' })) +
    tegel('l-land', 120, 34, 21, k => ({ x: k() * 120, y: k() * 120, l: 7 + k() * 13, dik: .9 + k(), buig: 1, hoek: .7 + (k() - .5) * .4, kleur: k() > .4 ? 'rgb(110 100 50 / .35)' : 'rgb(255 255 255 / .6)' })) +
    tegel('l-hout', 120, 36, 33, (k, i) => { const p = hout(i); return { x: p.x + (k() - .5) * 26, y: p.y + (k() - .5) * 3, l: 30 + k() * 40, dik: .7 + k() * 1.1, buig: (k() - .5) * 5, kleur: k() > .45 ? 'rgb(255 236 206 / .5)' : 'rgb(50 22 8 / .4)' }; }) +
    tegel('l-lucht', 168, 26, 41, (k, i) => ({ x: (i % 3) * 56 + k() * 40, y: Math.floor(i / 3) * 18.7 + k() * 6, l: 20 + k() * 36, dik: .8 + k() * 1.2, buig: 0, kleur: 'rgb(255 255 255 / .75)' })) + '</defs></svg>');
  const STRUCTUUR = { [ZEE]: 'l-zee', [DIEP]: 'l-diep', [IJS]: 'l-ijs', [LAND]: 'l-land', [HOUT]: 'l-hout', [LICHTHOUT]: 'l-hout', '#dcebee': 'l-ijs', '#dcecf3': 'l-lucht', '#e4f0f2': 'l-lucht', '#cfe6ee': 'l-lucht', '#8f9aa0': 'l-land', '#b9a98a': 'l-land' };
  /* de kleur ligt anderhalve punt naast de zwarte lijn, zoals bij twee drukgangen */
  const pad = (d, vul = 'none', kleur = INKT, dik = 2, meer = '') => { const s = STRUCTUUR[vul]; return vul === 'none' || dik < 1.4 || kleur === 'none' && !s ? oud.pad(d, vul, kleur, dik, meer) : `<g transform="translate(1.5 1.5)" fill="${vul}"><path d="${d}"/>${s ? `<path d="${d}" fill="url(#${s})"/>` : ''}</g>` + (kleur === 'none' ? '' : oud.pad(d, 'none', kleur, dik * 1.25, meer)); };
  const vak = (x, y, b, h, vul, r = 0, kleur = 'none', dik = 2) => oud.vak(x, y, b, h, vul, r, kleur, dik * 1.2) + (STRUCTUUR[vul] ? oud.vak(x, y, b, h, `url(#${STRUCTUUR[vul]})`, r) : '');
  /* kust: eerst witte lijnen in het water die de kustlijn herhalen, dan het land */
  const kust = (lijst, p, vul = LAND, kleur = INKT, dik = 1.8, golf = vul !== '#dcebee') => {
    const d = lijst.map(k => 'M' + k.map(q => p(q[0], q[1]).map(f1).join(' ')).join('L') + 'Z').join('');
    const rand = (k, w) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linejoin="round"/>`, s = STRUCTUUR[vul];
    return (golf ? rand('#eafafa', 21) + rand(ZEE, 17.5) + rand('#eafafa', 11.5) + rand(ZEE, 7.5) : '') + `<path d="${d}" fill="${vul}"/>${s ? `<path d="${d}" fill="url(#${s})"/>` : ''}` + rand(vul === '#dcebee' ? '#5e9db0' : INKT, dik);
  };
  /* een route in kleur krijgt een zwarte rand, zodat hij als een gesneden lint op de kaart ligt */
  const route = (r, p, kleur = ORANJE, dik = 4, streep = '') => { const d = 'M' + r.map(q => p(q[0], q[1]).map(f1).join(' ')).join('L'), m = streep ? `stroke-dasharray="${streep}"` : '', bont = [ORANJE, PAARS, ROOD].includes(kleur); return (bont ? oud.pad(d, 'none', INKT, dik + 3.4, m) : '') + oud.pad(d, 'none', kleur, dik, m); };
  const bol = (x, y, kleur = ORANJE, r = 8) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r + 3)}" fill="${PAPIER}"/><circle cx="${f1(x + 0.8)}" cy="${f1(y + 0.8)}" r="${f1(r)}" fill="${kleur}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="none" stroke="${INKT}" stroke-width="2.4"/>` + (r > 6 ? `<path d="M${f1(x - r * .5)} ${f1(y - r * .05)}Q${f1(x - r * .4)} ${f1(y - r * .55)} ${f1(x + r * .1)} ${f1(y - r * .55)}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>` : '');
  /* de rand van het blok: nergens helemaal recht */
  function rafel(b, h) {
    const k = loting(Math.round(b + h) + 3), m = 5, p = [], n = (l, f) => { for (let i = 0; i < l; i += 9 + k() * 12) f(i, m + k() * 2.6); };
    n(b - m, (i, d) => p.push([Math.max(m, i), d])); n(h - m, (i, d) => p.push([b - d, Math.max(m, i)])); n(b - m, (i, d) => p.push([b - Math.max(m, i), h - d])); n(h - m, (i, d) => p.push([d, h - Math.max(m, i)]));
    return `<path d="M-1 -1H${f1(b + 1)}V${f1(h + 1)}H-1ZM${p.map(q => q.map(f1).join(' ')).join('L')}Z" fill="${PAPIER}" fill-rule="evenodd" pointer-events="none"/>`;
  }
  let nr = 0;
  const raam = (b, h, s, vul = ZEE) => `<clipPath id="b${++nr}"><rect width="${b}" height="${f1(h)}"/></clipPath><g clip-path="url(#b${nr})">${vak(0, 0, b, h, vul === '#7fbad0' ? ZEE : vul)}${s}</g>`;
  const zet = (id, f) => oud.zet(id, b => { const { h, s } = f(b); return { h, s: s + rafel(b, h) }; });
  Object.assign(T, { ZEE, DIEP, IJS, LAND, PAPIER, pad, vak, kust, route, bol, raam, zet });
})();
