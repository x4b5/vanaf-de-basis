/* Het zonnepaneel uit elkaar halen: zes lagen in schuin aanzicht, met een schuif die ze optilt. */
(function () {
  'use strict';
  const { bordje } = window.Helder, { strook } = window.Papier;
  const pad = (d, kleur, extra = '') => `<path d="${d}" fill="${kleur}" ${extra}/>`;
  const $ = id => document.getElementById(id);
  // per laag: bovenkant, rand linksvoor en rand rechtsvoor
  const TINT = [['#bfe6f5', '#8fcbe3', '#74b6d1'], ['#fff0bd', '#f2d88a', '#e5c56b'], ['#e9f1fb', '#b9cbe2', '#9fb5d1'], ['#fff0bd', '#f2d88a', '#e5c56b'], ['#ffffff', '#cbd7dc', '#b2c2c9'], ['#56707f', '#40545e', '#33454d']];
  const LAGEN = [
    ['Glas', 'Gehard glas. Het laat het licht door en houdt hagel, regen en vuil buiten.'],
    ['Voorste folie', 'Een doorzichtige plakfolie. Die klemt de cellen vast, zodat ze niet breken als het paneel een beetje buigt.'],
    ['Zonnecellen', 'Licht maakt in dunne plakken silicium elektronen los. Een ingebouwd elektrisch veld stuurt die één kant op, en dat is stroom. Zonder licht stopt dat proces direct: een paneel slaat niets op.'],
    ['Achterste folie', 'Dezelfde plakfolie, nu aan de achterkant. De cellen zijn zo aan beide zijden luchtdicht ingesloten.'],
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
  /* een plaat met dikte: de twee zichtbare randen zijn een tint donkerder dan de bovenkant */
  const plaat = (z, d, [boven, rand, diep], u0 = 0, v0 = 0, u1 = 1, v1 = 1) =>
    pad(`M${pt(u0, v1, z)}L${pt(u1, v1, z)}L${pt(u1, v1, z + d)}L${pt(u0, v1, z + d)}Z`, rand, 'class="rand"') +
    pad(`M${pt(u1, v0, z)}L${pt(u1, v1, z)}L${pt(u1, v1, z + d)}L${pt(u1, v0, z + d)}Z`, diep, 'class="rand"') + pad(vlak(u0, v0, u1, v1, z), boven);

  function cellen(z) {
    let s = '';
    for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) {
      const u = a / 6 + .012, v = b / 4 + .02, U = (a + 1) / 6 - .012, V = (b + 1) / 4 - .02;
      s += pad(vlak(u, v, U, V, z), (a + b) % 2 ? '#2f74d8' : '#3d84e6');
      // de twee zilveren banen die de stroom verzamelen
      s += [.33, .67].map(k => strook(`M${pt(u + (U - u) * k, v, z)}L${pt(u + (U - u) * k, V, z)}`, '#d9e8ff', 3.4)).join('');
    }
    return s;
  }

  function laag(i, z) {
    if (i === 5) {
      const h = 26, kabel = [`M${pt(.42, .62, z + h)}q-34 34 -96 26t-120 34`, `M${pt(.52, .62, z + h)}q-22 52 -96 48t-122 36`];
      return strook(kabel[0], '#e8503a', 8) + strook(kabel[1], '#33454d', 8) + plaat(z, h, TINT[5], .36, .34, .62, .64) + pad(vlak(.39, .39, .59, .59, z), '#6f8894');
    }
    let s = plaat(z, DIKTE[i], TINT[i]);
    if (i === 0) s += [[.08, .1, .6, .035], [.14, .1, .45, .02], [.78, .5, .9, .03]].map(([u, v, w, d]) => pad(vlak(u, v, u + d, w, z), '#ffffff')).join('');
    if (i === 2) s += cellen(z);
    if (i === 4) s += pad(vlak(.44, .44, .54, .54, z), '#8da3ad');
    return s;
  }

  function teken() {
    if (!svg.clientWidth) return; // de regel op de rekening staat dicht
    const open = schuif.value / 100, smal = svg.clientWidth < 640;
    const B = smal ? 850 : 1180, x0 = smal ? 165 : 0, maat = Math.max(17, 15 / (svg.clientWidth / B));
    const hoog = [0, 1, 2, 3, 4, 5].map(i => i * (8 + open * 60) + (i > 0 ? 6 : 0) + (i === 5 ? 4 + open * 46 : 0));
    let s = '', l = '';
    /* de onderste laag eerst */
    for (let i = 5; i >= 0; i--) {
      s += `<g class="laag knip${i === gekozen ? ' aan' : ''}" data-i="${i}">${laag(i, hoog[i])}</g>`;
      const p = i === 5 ? punt(.62, .5, hoog[i] + 10) : punt(1, 0, hoog[i] + DIKTE[i] / 2);
      if (open > .4) l += bordje({ naam: smal ? '' : LAGEN[i][0], x: 960 + (smal ? 8 : 40), y: p[1] - 12 - (smal ? 0 : 14) + (i === 5 ? 34 : 0), n: i + 1, naar: i === 5 ? p : [p[0] - 8, p[1]], maat, aan: i === gekozen });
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
    const c = e.target.closest('[data-cijfer]'), g = e.target.closest('.laag');
    if (c) kies(c.dataset.cijfer - 1); else if (g) kies(Number(g.dataset.i));
  });
  schuif.addEventListener('input', teken);
  addEventListener('resize', teken);
  kies(gekozen);
})();
