/* Tekengereedschap voor deze map: een maquette. Schuine blokken met drie tinten per blok, zonder omtrek, als speelgoed op tafel. */
(function () {
  'use strict';
  const INKT = '#3a160b';
  const pad = (d, vul = 'none', dik = 0, lijn = 'none', extra = '') => `<path d="${d}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const vak = (x, y, b, h, vul, r = 0, dik = 0, lijn = 'none') => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}"/>`;
  const rond = (x, y, r, vul, dik = 0, lijn = 'none') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}"/>`;
  const getal = k => [1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16));
  const meng = (a, b, t) => '#' + getal(a).map((v, i) => Math.round(v + (getal(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
  const licht = (k, t = .42) => meng(k, '#ffffff', t), diep = (k, t = .26) => meng(k, INKT, t);
  /* Een blok schuin van voren: de voorkant in de kleur zelf, de bovenkant lichter, de zijkant donkerder. (x, y) is linksboven op de voorkant. */
  const blok = (x, y, b, h, d, k) => pad(`M${x} ${y}l${d * .7} ${-d * .45}h${b}l${-d * .7} ${d * .45}Z`, licht(k)) + pad(`M${x + b} ${y}l${d * .7} ${-d * .45}v${h}l${-d * .7} ${d * .45}Z`, diep(k)) + vak(x, y, b, h, k);
  /* elke ontwikkeling heeft op de hele pagina haar eigen kleur */
  const KLEUR = { ai: '#8a5cf0', stroom: '#ffab1a', batterijen: '#2bb673', afslanken: '#f0559a', quantum: '#2f86e8', portemonnee: '#ff6b45', kiosk: '#3f62e0', bouwput: '#b98a5e' };

  /* De zes modellen. (0, 0) is het midden van de voet; elk past in ongeveer 140 bij 150. */
  const MODEL = {
    ai: () => blok(-46, -14, 78, 14, 34, '#5a5470') + blok(-38, -72, 62, 56, 30, KLEUR.ai) + vak(-28, -58, 42, 26, '#ffffff', 4) + vak(-22, -50, 7, 11, '#ffe27a', 1) + vak(-11, -43, 7, 4, '#ffe27a', 1) + vak(0, -53, 7, 14, '#ffe27a', 1) +
      blok(-62, -64, 14, 36, 14, KLEUR.ai) + blok(46, -78, 14, 36, 14, KLEUR.ai) + blok(-30, -124, 48, 40, 26, KLEUR.ai) + rond(-17, -106, 7.5, '#ffffff') + rond(5, -106, 7.5, '#ffffff') + rond(-15, -105, 3.4, INKT) + rond(7, -105, 3.4, INKT) + pad('M-16 -92h22', 'none', 4, '#ffffff') + pad('M3 -130v-14', 'none', 4, INKT) + rond(3, -147, 6, '#ffe27a'),
    stroom: () => pad('M-52 0L-24 -128M4 0L-24 -128M-46 -28L-4 -28M-38 -64H-10M-46 -28L-10 -64M-4 -28L-38 -64M-38 -64L-17 -96M-10 -64L-31 -96', 'none', 5.5, '#8a6f63') + pad('M-62 -96H14M-54 -116H6', 'none', 6.5, '#8a6f63') + [[-60, -96], [12, -96], [-52, -116], [4, -116]].map(([x, y]) => vak(x - 3.5, y, 7, 14, '#ff6b45', 2)).join('') +
      blok(20, -48, 42, 48, 26, KLEUR.stroom) + pad('M44 -42l-14 20h10l-4 16l15 -22h-10l6 -14Z', '#ffffff') + pad('M12 -84Q34 -58 44 -58', 'none', 3.4, INKT),
    batterijen: () => blok(-16, -128, 26, 14, 14, '#7b8b88') + blok(-42, -114, 70, 114, 34, KLEUR.batterijen) + vak(-34, -104, 54, 94, '#eafff3', 5) + vak(-29, -34, 44, 20, '#ffab1a', 3) + vak(-29, -58, 44, 20, '#ffc933', 3) + vak(-29, -82, 44, 20, '#ffe27a', 3) + pad('M-9 -98h4v0M-7 -100v4', 'none', 3, KLEUR.batterijen),
    afslanken: () => blok(-58, -46, 74, 46, 36, '#ffffff'.replace('ffffff', 'ffe3ef')) + vak(-50, -34, 40, 6, KLEUR.afslanken, 3) + vak(-50, -22, 26, 6, '#f7a6c9', 3) +
      `<g transform="translate(26 -8) rotate(-68)">${blok(-6, -11, 74, 22, 12, KLEUR.afslanken)}${vak(10, -5, 26, 10, '#ffffff', 2)}${blok(68, -9, 24, 18, 10, '#ffffff'.replace('ffffff', 'dfe6ee'))}${pad('M92 0h20', 'none', 3, '#8b98a6')}</g>` + pad('M-36 -62a11 11 0 0 1 11 -11h9v22h-9a11 11 0 0 1 -11 -11Z', KLEUR.afslanken) + pad('M-16 -73h9a11 11 0 0 1 0 22h-9Z', '#ffffff', 1.5, '#f7a6c9'),
    quantum: () => pad('M-26 -70V-98A26 27 0 0 1 26 -98V-78', 'none', 15, '#8fa2b8') + pad('M-29 -72V-98A28 29 0 0 1 14 -121', 'none', 5, '#d6e0ea') + blok(-48, -78, 80, 78, 32, KLEUR.quantum) + rond(-8, -46, 12, '#ffffff') + pad('M-13 -44h10l5 28h-20Z', '#ffffff'),
    portemonnee: () => blok(-40, -128, 62, 128, 16, '#5b3b30') + vak(-34, -120, 50, 108, '#fff6ef', 4) + vak(-28, -110, 38, 26, KLEUR.portemonnee, 4) + rond(-18, -100, 5.5, '#ffffff') + pad('M-27 -87q9 -12 18 0Z', '#ffffff') + pad('M-6 -102h11M-6 -94h8', 'none', 3, '#ffffff') + vak(-28, -76, 38, 20, '#2bb673', 4) + pad('M-15 -66l5 5l9 -10', 'none', 4, '#ffffff') +
      rond(44, -24, 25, '#d98b00') + rond(39, -24, 25, '#ffc933') + rond(39, -24, 18, '#ffe27a') + pad('M47 -33a10 11 0 1 0 0 18M27 -27h13M27 -21h12', 'none', 3.6, '#b46b00'),
    kiosk: () => blok(-52, -92, 92, 92, 34, KLEUR.kiosk) + vak(-44, -70, 76, 36, '#22336b', 3) + pad('M-58 -92h104l8 18h-120Z', '#ffffff') + pad('M-58 -92h17l-3 18h-22ZM-24 -92h17v18h-17ZM11 -92h17l5 18h-20Z', '#ff6b45') + rond(-20, -56, 9, '#f2b98c') + pad('M-34 -34q0 -14 14 -14t14 14Z', '#ffe27a') + vak(-50, -34, 90, 7, '#ffffff', 1) +
      [-42, -14, 14].map(x => vak(x, -25, 22, 22, '#ffffff', 1) + pad(`M${x + 4} -19h14M${x + 4} -13h14M${x + 4} -8h8`, 'none', 2.4, INKT)).join('') + blok(-30, -128, 56, 20, 12, '#ffe27a') + pad('M-18 -118h30', 'none', 5, INKT),
    bouwput: () => pad('M-70 0L-52 -26H64L50 0Z', '#a8704f') + pad('M-56 -4L-44 -20H50L40 -4Z', '#7a4a33') + pad('M-34 -10V-138M-22 -10V-138M-34 -22l12 -16l-12 -16l12 -16l-12 -16l12 -16l-12 -16l12 -16', 'none', 4, '#ffab1a') + pad('M-60 -138H74M-28 -156L74 -138M-28 -156L-60 -138M-28 -156v18', 'none', 5, '#ffab1a') + blok(-62, -134, 20, 16, 8, '#8b98a6') + pad('M52 -138v46', 'none', 3, INKT) + `<g opacity=".95">${pad('M34 -92h36v30h-36Z', '#ffffff', 2.6, INKT, 'stroke-dasharray="1 6"')}</g>` + vak(-16, -50, 82, 36, '#ffffff', 3, 2.5, INKT) + '<text x="25" y="-26" text-anchor="middle" style="font:800 18px var(--titel)">nog niet</text>'
  };
  window.Teken = { pad, vak, rond, blok, licht, diep, KLEUR, MODEL, INKT };
})();
