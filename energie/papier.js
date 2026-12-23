/* De tekenstijl van het thema energie: knipwerk. Lagen gekleurd papier over elkaar, zonder omtrek, met een klein schaduwrandje.
   Gebruikt door energie/ en saldering/. Laad dit na ../stijl/helder.js.
   Geel is altijd zon, rood is stroom die je van het net koopt, groen is wat je zelf bewaart of meteen gebruikt. */
(function () {
  'use strict';
  const { reeks, f1 } = window.Helder;
  const KLEUR = {
    zon: '#ffc21f', zonlicht: '#ffe48a', net: '#e8503a', eigen: '#1f9d63',
    dag: '#d3edf6', schemer: '#a9c6ee', nacht: '#6f92d3', wolk: '#ffffff', ster: '#fff0b0',
    gras: '#8ccb8d', grasdiep: '#69b375', aarde: '#e9c99b', muur: '#eab987', dak: '#2d6b4c', staal: '#56707f'
  };
  const pad = (d, kleur) => `<path d="${d}" fill="${kleur}"/>`;
  const vak = (x, y, b, h, kleur, r = 0) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(b)}" height="${f1(h)}" rx="${r}" fill="${kleur}"/>`;
  const rond = (x, y, r, kleur) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${kleur}"/>`;
  const strook = (d, kleur, dik) => `<path d="${d}" fill="none" stroke="${kleur}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round"/>`;
  /* één laag papier: alles erin krijgt samen een schaduwrandje */
  const knip = inhoud => `<g class="knip">${inhoud}</g>`;

  const zon = (x, y, r) => knip(rond(x, y, r * 2.1, '#fff6d2')) + knip(rond(x, y, r * 1.55, KLEUR.zonlicht)) + knip(rond(x, y, r, KLEUR.zon));
  const maan = (x, y, r) => knip(pad(`M${x} ${y - r}a${r} ${r} 0 1 0 ${r} ${r * 1.25}a${r * 0.82} ${r * 0.82} 0 0 1 ${-r} ${-r * 1.25}Z`, KLEUR.ster));
  const ster = (x, y, r) => pad(`M${f1(x)} ${f1(y - r)}l${r * 0.28} ${r * 0.72}l${r * 0.72} ${r * 0.28}l${-r * 0.72} ${r * 0.28}l${-r * 0.28} ${r * 0.72}l${-r * 0.28} ${-r * 0.72}l${-r * 0.72} ${-r * 0.28}l${r * 0.72} ${-r * 0.28}Z`, KLEUR.ster);
  const wolk = (x, y, s = 1) => knip(`<g transform="translate(${f1(x)} ${y}) scale(${s})">` + pad('M0 30a17 17 0 0 1 6 -33a27 27 0 0 1 50 -6a20 20 0 0 1 32 14a13 13 0 0 1 0 25Z', KLEUR.wolk) + '</g>');

  /* Een doorgesneden huis, 250 breed en 306 hoog. (x, y) is linksonder op de grond; uur is dag, avond of nacht. */
  function huis(x, y, uur, schaal = 1) {
    const avond = uur === 'avond', kamer = { dag: '#fff3d3', avond: '#ffe59c', nacht: '#b3c4e8' }[uur];
    return `<g transform="translate(${f1(x)} ${y}) scale(${schaal})">` +
      knip(pad('M125 -296L252 -182H-2Z', '#f7dfb4') + vak(0, -188, 250, 188, KLEUR.muur)) + vak(14, -172, 222, 166, kamer, 2) +
      (avond ? pad('M125 -138L62 -6H188Z', '#fff3c0') : '') +
      strook('M125 -172V-146', KLEUR.staal, 3) + knip(pad('M103 -138a22 20 0 0 1 44 0Z', '#ff9a5c')) + (avond ? rond(125, -137, 7, '#fff') : '') +
      // wasmachine
      knip(vak(28, -76, 62, 70, '#fff', 5)) + vak(28, -76, 62, 13, '#cfdde3', 5) + rond(80, -69.5, 3.5, KLEUR.eigen) + rond(59, -35, 21, '#a9bcc6') + rond(59, -35, 15, '#56b4e0') + pad('M44 -33q7 -7 15 0t15 0a15 15 0 0 1 -30 0Z', '#2f8fc4') +
      // fornuis met pan
      knip(vak(160, -66, 62, 60, '#f4f1ea', 5)) + vak(169, -45, 44, 29, '#40545e', 4) + vak(169, -57, 44, 5, '#a9bcc6', 2) + (avond ? pad('M173 -20h36q-4 -16 -18 -16t-18 16Z', '#ff9a5c') : '') +
      (avond ? knip(vak(172, -88, 36, 22, '#d9702f', 4) + vak(206, -84, 17, 6, '#d9702f', 3)) + reeks(3, i => strook(`M${180 + i * 10} -96q5 -6 0 -12t0 -11`, '#fff', 4)) : '') +
      knip(vak(-12, -7, 274, 13, '#c89a68', 2)) +
      // dak met panelen
      knip(pad('M-28 -178L125 -310L278 -178L264 -162L125 -282L-14 -162Z', KLEUR.dak)) +
      `<g transform="translate(-20 -190) rotate(-40.8)">` + knip(reeks(3, i => vak(4 + i * 58, -15, 54, 14, uur === 'dag' ? '#2f74d8' : '#3f5f9c', 2))) + reeks(3, i => reeks(2, k => vak(20 + i * 58 + k * 18, -15, 2.5, 14, '#bcd8ff'))) + '</g></g>';
  }

  /* Een hoogspanningsmast, 86 breed en 300 hoog, met de voet op (x, y). */
  const mast = (x, y, schaal = 1) => `<g transform="translate(${f1(x)} ${y}) scale(${schaal})">` + knip(
    strook('M-32 0L-7 -262L0 -298L7 -262L32 0M-27 -52L20 -116M27 -52L-20 -116M-20 -116L14 -178M20 -116L-14 -178M-14 -178L10 -232M14 -178L-10 -232', KLEUR.staal, 6) +
    strook('M-43 -248H43M-35 -206H35', KLEUR.staal, 8)) + reeks(2, i => reeks(2, k => vak((k ? 1 : -1) * (i ? 32 : 40) - 3.5, (i ? -206 : -248) + 3, 7, 15, KLEUR.net, 3))) + '</g>';

  window.Papier = { KLEUR, pad, vak, rond, strook, knip, zon, maan, ster, wolk, huis, mast };
})();
