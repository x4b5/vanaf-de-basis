/* Hoe druk ontstaat: vier campagnes langs dezelfde vijf schakels. De dikte (0 tot 3) is onze eigen weging, geen meting. */
(function () {
  'use strict';
  const { GEEL, BLAUW, GROEN, INKT, BLEEK, GRIJS, WIT, tekst, pad, vak, regels, zet, $ } = T;
  const S = ['Wie doet mee', 'Wat valt stil', 'Hoe slaat de stad terug', 'Wie kijkt mee', 'Wat beweegt er'], KL = [GEEL, GEEL, '#f29a8e', '#a9c9ea', '#9bd6ae'];
  const D = {
    montgomery: [['Bijna alle zwarte inwoners, meer dan een jaar', 'Het busbedrijf mist elke dag tienduizenden ritten', 'Ruim 80 leiders aangeklaagd, bommen op huizen', 'Eerst de stad, na de aanklachten het hele land', 'De rechter schaft de regel af'], [3, 3, 2, 2], 'Eén regel, één bedrijf, en klanten die het bedrijf niet kon missen. De winst kwam uiteindelijk van de rechter. Zonder de boycot was er geen reden geweest om te kijken.'],
    albany: [['Honderden mensen gaan de cel in', 'Van alles een beetje: bus, winkels, bibliotheek, stembus', 'Nette arrestaties, cellen in de hele omtrek', 'Weinig beelden, en rust ziet eruit als orde', 'Niets getekend. King vertrekt'], [2, 1, 1, 0], 'Evenveel moed, minder druk. Het doel was de hele stad tegelijk, en politiechef Laurie Pritchett had King gelezen. Hij verspreidde de gevangenen, zodat zijn cellen nooit vol raakten. Zelf wilden de mensen in Albany het geen mislukking noemen: twee jaar later schrapte de stad haar scheidingsregels.'],
    birmingham: [['Eerst te weinig, dan duizenden scholieren', 'De winkels in het centrum, vlak voor Pasen', '1.200 mensen in een gevangenis voor 900, honden en brandslangen', 'Foto’s en televisie, tot in het buitenland', 'Winkeliers tekenen op 10 mei. Kennedy kondigt een wet aan'], [3, 3, 3, 3], 'King had zijn les uit Albany getrokken: richt je op winkeliers, want die kunnen zelf een bordje weghalen. De politiecommissaris deed de rest. Dat er geweld nodig was om het land te laten kijken, wisten de organisatoren. Daar zit het ongemak van deze methode.'],
    selma: [['Inwoners die al jaren proberen zich in te schrijven', 'De brug en de snelweg naar de hoofdstad', 'Knuppels, traangas en paarden, op 7 maart 1965', 'Miljoenen mensen, dezelfde avond op televisie', 'Acht dagen later vraagt de president om een kieswet'], [3, 2, 3, 3], 'Eén eis, die iedereen snapte: stemmen. Lokale mensen en jonge organisatoren van SNCC werkten er al twee jaar, voordat King kwam.']
  };
  let wie = 'montgomery';
  const teken = zet('drukplaat', b => {
    const [t, k] = D[wie], smal = b < 760, m = 10; let u = '';
    if (smal) { const h = 66, g = 26; t.forEach((z, i) => { const y = m + i * (h + g); u += vak(m, y, b - 2 * m, h, KL[i], 2, INKT, 2.5) + tekst(m + 12, y + 20, S[i], { vet: 1, maat: 14.5 }); regels(z, b - 2 * m - 24, 14.5).forEach((r, j) => { u += tekst(m + 12, y + 39 + j * 18, r, { maat: 14.5 }); }); if (i < 4) u += pijl(b / 2, y + h + 2, k[i], 1); }); return { h: m * 2 + 5 * h + 4 * g, s: u }; }
    const g = 38, w = (b - 2 * m - 4 * g) / 5, h = 186; t.forEach((z, i) => { const x = m + i * (w + g); u += vak(x, 14, w, h, KL[i], 2, INKT, 2.5); let y = 38; regels(S[i], w - 26, 16.5).forEach(r => { u += tekst(x + 12, y, r, { vet: 1, maat: 16 }); y += 20; }); y += 6; regels(z, w - 24, 15).forEach(r => { u += tekst(x + 12, y, r, { maat: 15 }); y += 19; }); if (i < 4) u += pijl(x + w + 2, 14 + h / 2, k[i], 0); });
    return { h: h + 28, s: u };
  });
  // een pijl van 0 (druk lekt weg) tot 3 (volle druk)
  function pijl(x, y, d, neer) {
    const l = neer ? 22 : 34, q = [3, 9, 17, 27][d]; if (!d) return neer ? pad(`M${x} ${y}v${l}`, 'none', GRIJS, 3, 'stroke-dasharray="3 6"') : pad(`M${x} ${y}h${l}`, 'none', GRIJS, 3, 'stroke-dasharray="3 6"');
    return neer ? pad(`M${x - q / 2} ${y}h${q}v${l * .45}h${q * .3 + 3}L${x} ${y + l}L${x - q * .8 - 3} ${y + l * .45}h${q * .3 + 3}z`, INKT, INKT, 0) : pad(`M${x} ${y - q / 2}v${q}h${l * .5}v${q * .3 + 4}L${x + l} ${y}L${x + l * .5} ${y - q * .8 - 4}v${q * .3 + 4}z`, INKT, INKT, 0);
  }
  T.rij('druk-kies', [['montgomery', 'Montgomery 1955'], ['albany', 'Albany 1962'], ['birmingham', 'Birmingham 1963'], ['selma', 'Selma 1965']], k => { wie = k; teken(); $('druk-tekst').textContent = D[k][2]; }, wie); $('druk-tekst').textContent = D[wie][2];
})();
