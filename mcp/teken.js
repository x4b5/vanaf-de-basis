/* Tekengereedschap voor deze map: een metrokaart. Dikke lijnen, ronde haltes en overal dezelfde donkere omtrek. */
(function () {
  'use strict';
  const INKT = '#04261a';
  const pad = (d, vul = 'none', dik = 2.4, lijn = INKT) => `<path d="${d}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const vak = (x, y, b, h, vul = '#ffffff', dik = 2.4, r = 0, lijn = INKT) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}"/>`;
  const rond = (x, y, r, vul = '#ffffff', dik = 2.4, lijn = INKT) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}"/>`;
  /* Een lijn met een witte rand, zodat je bij een kruising ziet wie er bovenlangs gaat. */
  const lijn = (d, kleur, dik = 10) => pad(d, 'none', dik + 6, '#ffffff') + pad(d, 'none', dik, kleur);
  const halte = (x, y, r = 9) => rond(x, y, r, '#ffffff', 4.5);
  /* elke dienst heeft op de hele pagina zijn eigen lijnkleur */
  const LIJN = { mail: '#e5432f', slack: '#8a4fe0', data: '#1c7be0', agenda: '#f28a00', bestanden: '#e0378c', mcp: '#00a86b' };
  window.Teken = { pad, vak, rond, lijn, halte, LIJN, INKT };
})();
