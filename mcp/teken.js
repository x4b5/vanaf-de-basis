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
  /* een laptop, midden op (x,y) */
  const app=(x,y)=>vak(x-44,y-38,88,58,'#17473a',2.6,7)+vak(x-37,y-31,74,44,'#e9fff5',0,3)+rond(x-22,y-18,5,'#ffd84a',0)+pad(`M${x-10} ${y-18}h34M${x-26} ${y-5}h50M${x-26} ${y+5}h32`,'none',4,'#7fcdb0')+pad(`M${x-44} ${y+20}h88l10 12h-108Z`,'#c9d8d2',2.6);
  /* de diensten: envelop, twee tekstballonnen, trommel, kalender, map */
  const DING=[
   (x,y)=>vak(x-44,y-30,88,60,'#ffffff',2.6,6)+pad(`M${x-42} ${y+28}l34 -30M${x+42} ${y+28}l-34 -30`,'none',2)+pad(`M${x-43} ${y-28}L${x} ${y+10}L${x+43} ${y-28}Z`,'#ff7a66',2.6),
   (x,y)=>pad(`M${x-44} ${y-32}h60v36h-38l-12 12v-12h-10Z`,'#8a4fe0',2.6)+pad(`M${x-16} ${y-10}h60v36h-8v12l-12 -12h-40Z`,'#ffffff',2.6)+pad(`M${x-6} ${y+3}h40M${x-6} ${y+13}h26`,'none',4,'#c3a5f5'),
   (x,y)=>pad(`M${x-34} ${y-26}v54a34 11 0 0 0 68 0v-54`,'#4b9bf0',2.6)+pad(`M${x+12} ${y+38}v-53a34 11 0 0 0 21 -9v53a34 11 0 0 1 -21 9Z`,'#1c62b8',0)+pad(`M${x-34} ${y-8}a34 11 0 0 0 68 0M${x-34} ${y+10}a34 11 0 0 0 68 0`,'none',2.6,'#ffffff')+pad(`M${x-34} ${y-26}v54a34 11 0 0 0 68 0v-54`,'none',2.6)+`<ellipse cx="${x}" cy="${y-26}" rx="34" ry="11" fill="#b7dbff" stroke="#04261a" stroke-width="2.6"/>`,
   (x,y)=>vak(x-36,y-30,72,66,'#ffffff',2.6,6)+pad(`M${x-36} ${y-13}v-11q0 -6 6 -6h60q6 0 6 6v11Z`,'#f28a00',2.6)+pad(`M${x-20} ${y-38}v14M${x+20} ${y-38}v14`,'none',5)+[0,1,2].map(r=>[0,1,2,3].map(k=>vak(x-28+k*15,y-6+r*13,10,8,r==1&&k==2?'#e5432f':'#ffe0b0',0,2)).join('')).join(''),
   (x,y)=>pad(`M${x-42} ${y+32}v-62h28l8 10h44v52Z`,'#c21f70',2.6)+vak(x-30,y-18,58,36,'#ffffff',2)+pad(`M${x-48} ${y-4}h88l-6 36h-76Z`,'#f66fae',2.6)];
  /* zonder standaard heeft elke koppeling zijn eigen vorm stekker */
  const VORM=[(x,y)=>rond(x,y,8.5),(x,y)=>vak(x-8,y-8,16,16),(x,y)=>pad(`M${x-9} ${y+7}L${x} ${y-9}L${x+9} ${y+7}Z`,'#ffffff'),(x,y)=>pad(`M${x} ${y-10}l10 10l-10 10l-10 -10Z`,'#ffffff'),(x,y)=>vak(x-11,y-6,22,12,'#ffffff',2.4,6)];
  /* volgorde op de kaart */
  const DIENST = [['Mail', LIJN.mail, DING[0]], ['Agenda', LIJN.agenda, DING[3]], ['Bestanden', LIJN.bestanden, DING[4]], ['Slack', LIJN.slack, DING[1]], ['Database', LIJN.data, DING[2]]];
  window.Teken = { pad, vak, rond, lijn, halte, app, DIENST, VORM, LIJN, INKT };
})();
