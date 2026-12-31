/* Varen over de Rijn: waar houdt de ene taal op? De grenzen komen uit de Rijnse waaier (Rheinischer Fächer). */
(function () {
  'use strict';
  const { KLEI, KLEIDONKER, GEKOZEN, INKT, ROOD, GRIJS, $, tekst, lijn, pad, vak, zet, klik, raak } = T;
  const PLAATS = ['Nijmegen', 'Kleef', 'Düsseldorf', 'Keulen', 'Koblenz', 'Mainz', 'Karlsruhe'];
  const NOORD = ['ik', 'maken', 'dorp', 'dat', 'appel'], ZUID = ['ich', 'machen', 'dorf', 'das', 'apfel'], VANAF = [2, 3, 4, 5, 6]; // eerste plaats met de zuidelijke vorm
  const VERVANG = ['#bcd0ff', KLEI, '#bfe3c6', '#f6b8ad', '#dcc8f2', '#ffe08a', '#c9ccd6'];
  const knip = new Set();
  const teken = zet('rijnplaat', b => {
    const smal = b < 620, rh = 62, top = 40, h = top + rh * 7 + 6, x0 = smal ? 96 : 170, kb = (b - x0 - 12) / 5, mt = smal ? 13.5 : 16; let s = '', taal = 0;
    s += pad(`M26 0C10 ${h * 0.2} 44 ${h * 0.35} 24 ${h * 0.55}S38 ${h * 0.85} 22 ${h}`, 'none', '#8fc4ea', 16);
    PLAATS.forEach((p, i) => {
      if (i && knip.has(i)) taal++; const y = top + i * rh;
      s += vak(x0, y + 7, b - x0 - 8, rh - 14, VERVANG[taal], 8) + tekst(smal ? 6 : 50, y + rh / 2 + 5, p, { vet: 1, maat: smal ? 14 : 16 });
      NOORD.forEach((w, k) => { const z = i >= VANAF[k]; s += tekst(x0 + kb * (k + 0.5), y + rh / 2 + 5, z ? ZUID[k] : w, { anker: 'middle', maat: mt, vet: z }); });
    });
    for (let i = 1; i < 7; i++) { const y = top + i * rh, aan = knip.has(i); s += `<g ${raak('knip', i, `Taalgrens tussen ${PLAATS[i - 1]} en ${PLAATS[i]}`, aan)}>` + vak(0, y - 13, b, 26, 'transparent') + (aan ? lijn(x0 - 14, y, b - 4, y, ROOD, 5) : lijn(x0, y, b - 8, y, GRIJS, 1.5, '2 7')) + '</g>'; }
    s += tekst(b - 10, 24, smal ? 'tik tussen twee plaatsen' : 'tik tussen twee plaatsen om een taalgrens te trekken', { anker: 'end', maat: 14 });
    return { h, s };
  });
  klik('rijnplaat', 'knip', i => { i = +i; knip.has(i) ? knip.delete(i) : knip.add(i); bij(); });
  function bij() {
    teken(); const n = knip.size + 1, een = [...knip][0];
    $('rijn-tekst').textContent = !knip.size ? 'Zonder grens is het één taal, van Nijmegen tot Karlsruhe. Toch verstaan mensen uit die twee steden elkaars streektaal slecht.' :
      knip.has(1) ? `Je hebt ${n} talen. Tussen Nijmegen en Kleef loopt de staatsgrens. Toch zijn de vijf woorden aan beide kanten gelijk: deze grens komt van de landen en niet van de streektaal.` :
      n === 2 ? `Twee talen, met de grens tussen ${PLAATS[een - 1]} en ${PLAATS[een]}. Het verschil tussen die twee buren is één woord van de vijf.` :
      n < 6 ? `Je hebt nu ${n} talen. Overal waar je knipt, verschillen de buren maar één woord van elkaar.` : 'Elk verschil is nu een taalgrens. Zo kun je doorgaan tot ieder dorp zijn eigen taal heeft.';
  }
  $('rijn-staat').addEventListener('click', () => { knip.clear(); knip.add(1); bij(); }); $('rijn-wis').addEventListener('click', () => { knip.clear(); bij(); }); bij();
})();
