/* Het zonnepaneel uit elkaar halen: zes lagen in schuin aanzicht, met een schuif die ze optilt. */
(function () {
  'use strict';
  const { pad, label } = window.Plaat;
  const $ = id => document.getElementById(id);
  const P = 'var(--papier)', LICHT = 'url(#ets-licht)', HALF = 'url(#ets-half)', DIEP = 'url(#ets-diep)', VLAK = 'var(--laagvlak)';
  const LAGEN = [
    ['Glas', 'Gehard glas. Het laat het licht door en houdt hagel, regen en vogelpoep buiten.'],
    ['Voorste folie', 'Een doorzichtige plakfolie. Die klemt de cellen vast, zodat ze niet breken als het paneel een beetje buigt.'],
    ['Zonnecellen', 'Hier gebeurt het. Licht maakt in dunne plakjes silicium elektronen los, en dat is stroom. Geen licht, geen stroom. Daarom doet het paneel ’s avonds niets.'],
    ['Achterste folie', 'Dezelfde plakfolie, nu aan de achterkant. De cellen zitten ertussen als beleg tussen twee boterhammen.'],
    ['Achterkant', 'Een stevige witte plaat. Die houdt vocht tegen en zorgt dat je de stroom niet kunt aanraken.'],
    ['Aansluitdoos', 'Hier komen de draadjes van alle cellen samen in twee kabels. Die gaan naar de omvormer, die er stroom voor je stopcontact van maakt.']
  ];
  const DIKTE = [12, 5, 5, 5, 8];
  const svg = $('paneel'), schuif = $('open');
  let gekozen = 2;

  /* van plat vlak (0 tot 1) naar schuin aanzicht, z is naar beneden */
  const punt = (u, v, z) => [520 + u * 440 - v * 310, 44 + u * 96 + v * 150 + z];
  const pt = (u, v, z) => punt(u, v, z).map(n => n.toFixed(1)).join(' ');
  const vlak = (u0, v0, u1, v1, z) => `M${pt(u0, v0, z)}L${pt(u1, v0, z)}L${pt(u1, v1, z)}L${pt(u0, v1, z)}Z`;
  /* een plaat met dikte: linksvoor in halve, rechtsvoor in diepe schaduw */
  const plaat = (z, d, boven, u0 = 0, v0 = 0, u1 = 1, v1 = 1) =>
    pad(`M${pt(u0, v1, z)}L${pt(u1, v1, z)}L${pt(u1, v1, z + d)}L${pt(u0, v1, z + d)}Z`, HALF, 1.2) +
    pad(`M${pt(u1, v0, z)}L${pt(u1, v1, z)}L${pt(u1, v1, z + d)}L${pt(u1, v0, z + d)}Z`, DIEP, 1.2) + pad(vlak(u0, v0, u1, v1, z), boven, 1.6);

  function cellen(z, aan) {
    let s = '';
    for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) {
      const u = a / 6 + .012, v = b / 4 + .02, U = (a + 1) / 6 - .012, V = (b + 1) / 4 - .02;
      s += pad(vlak(u, v, U, V, z), aan ? 'url(#ets-accent-diep)' : 'url(#ets-accent)', 1.2);
      // de fijne zilveren draadjes en de twee dikkere banen die de stroom verzamelen
      s += [.33, .67].map(k => `<path d="M${pt(u + (U - u) * k, v, z)}L${pt(u + (U - u) * k, V, z)}" stroke="${P}" stroke-width="3.4"/>`).join('');
    }
    // de lintjes die de cellen aan elkaar knopen
    return s + [0, 1, 2, 3, 4, 5].map(a => [.33, .67].map(k => pad(`M${pt((a + .07 + k * .86) / 6, .0, z)}L${pt((a + .07 + k * .86) / 6, 1, z)}`, 'none', .8)).join('')).join('');
  }
  const glans = (z, r) => pad(r.map(([u, v, w]) => `M${pt(u, v, z)}L${pt(u, w, z)}`).join(''), 'none', .9);

  function laag(i, z) {
    if (i === 5) {
      const h = 26;
      return pad(`M${pt(.42, .62, z + h)}q-34 34 -96 26t-120 34M${pt(.52, .62, z + h)}q-22 52 -96 48t-122 36`, 'none', 7) +
        `<path d="M${pt(.42, .62, z + h)}q-34 34 -96 26t-120 34M${pt(.52, .62, z + h)}q-22 52 -96 48t-122 36" fill="none" stroke="${P}" stroke-width="3.6"/>` +
        plaat(z, h, VLAK, .36, .34, .62, .64) + pad(vlak(.39, .39, .59, .59, z), 'none', .8) + [[.375, .36], [.605, .36], [.375, .62], [.605, .62]].map(([u, v]) => { const [a, b] = punt(u, v, z); return `<ellipse cx="${a}" cy="${b}" rx="4" ry="2.4" fill="${P}" stroke="var(--inkt)"/>`; }).join('');
    }
    const boven = i === 1 || i === 3 ? LICHT : VLAK;
    let s = plaat(z, DIKTE[i], boven);
    if (i === 0) s += glans(z, [[.1, .1, .6], [.13, .1, .48], [.16, .1, .3], [.78, .5, .9], [.81, .62, .9]]) + pad(vlak(.015, .02, .985, .98, z), 'none', .7);
    if (i === 1 || i === 3) s += pad(vlak(.03, .04, .97, .96, z), 'none', .7) + pad(`M${pt(1, 0, z)}q-26 -10 -44 -9`, 'none', 1);
    if (i === 2) s += cellen(z, gekozen === 2);
    if (i === 4) s += pad(vlak(.44, .44, .54, .54, z), DIEP, 1.2) + pad(vlak(.02, .03, .98, .97, z), 'none', .7);
    return s;
  }

  function teken() {
    const open = schuif.value / 100, smal = svg.clientWidth < 640;
    const B = smal ? 850 : 1180, x0 = smal ? 165 : 0, maat = Math.max(17, 15 / (svg.clientWidth / B));
    const hoog = [0, 1, 2, 3, 4, 5].map(i => i * (8 + open * 60) + (i > 0 ? 6 : 0) + (i === 5 ? 4 + open * 46 : 0));
    let s = '', l = '';
    /* de onderste laag eerst */
    for (let i = 5; i >= 0; i--) {
      s += `<g class="laag${i === gekozen ? ' aan' : ''}" data-i="${i}">${laag(i, hoog[i])}</g>`;
      const p = i === 5 ? punt(.62, .5, hoog[i] + 10) : punt(1, 0, hoog[i] + DIKTE[i] / 2);
      if (open > .4) l += label({ x: i === 5 ? 960 + (smal ? 8 : 40) : 960 + (smal ? 8 : 40), y: p[1] - 12 - (smal ? 0 : 14) + (i === 5 ? 34 : 0), n: i + 1, naar: i === 5 ? p : [p[0] - 8, p[1]], maat, aan: i === gekozen });
    }
    const top = smal ? 40 : 10;
    svg.setAttribute('viewBox', `${x0} ${20 - top + 24} ${B} ${310 + hoog[5] + top}`);
    svg.innerHTML = s + l;
    $('o-open').textContent = open === 0 ? 'dicht' : open === 1 ? 'helemaal open' : Math.round(open * 100) + '% open';
  }
  function kies(i) {
    gekozen = i;
    $('laag-naam').textContent = `${i + 1}. ${LAGEN[i][0]}`;
    $('laag-tekst').textContent = LAGEN[i][1];
    $('lagen').querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    teken();
  }
  LAGEN.forEach(([naam], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.innerHTML = `<b>${i + 1}</b>${naam}`;
    b.addEventListener('click', () => { if (schuif.value < 50) schuif.value = 100; kies(i); });
    $('lagen').append(b);
  });
  svg.addEventListener('click', e => {
    const c = e.target.closest('.cijfer'), g = e.target.closest('.laag');
    if (c) kies(c.dataset.cijfer - 1); else if (g) kies(Number(g.dataset.i));
  });
  schuif.addEventListener('input', teken);
  addEventListener('resize', teken);
  kies(gekozen);
})();
