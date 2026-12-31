/* Zijn leven als een route over de Grote Oceaan: boven de Verenigde Staten, onder Hongkong. */
(function () {
  'use strict';
  const { GEEL, WATER, INKT, ROOD, WIT, tekst, lijn, pad, rond, vak, zet, $ } = T;
  const J = [
    ['1940', 0, 'San Francisco', 'Geboren op tournee', '', 'Op 27 november wordt hij geboren in het Chinese ziekenhuis van San Francisco. Zijn vader, Lee Hoi-chuen, is een bekende speler in de Kantonese opera en treedt op in Amerika. Zijn moeder, Grace Ho, komt uit een rijke familie in Hongkong met Chinese en Europese voorouders. Een paar maanden later ligt hij als baby in de film <i>Golden Gate Girl</i>.'],
    ['1941', 1, 'Hongkong', 'Oorlogskind', 'nog geen jaar', 'In april gaat het gezin terug naar Hongkong, dan een Britse kolonie. In december valt Japan de stad aan en begint een bezetting van bijna vier jaar. Hij is het vierde van vijf kinderen en wordt thuis ‘Mo Si Ting’ genoemd: zit nooit stil.'],
    ['1950', 1, 'Hongkong', 'Kindster', '9 jaar', 'In <i>The Kid</i> speelt hij zijn eerste grote rol, met zijn vader ernaast. Tot zijn achttiende speelt hij in ongeveer twintig films, vaak als straatjongen. Vechtfilms zijn dat niet. Wel leert hij vroeg hoe je voor een camera staat.'],
    ['1953', 1, 'Hongkong', 'Leerling van Ip Man', '12 jaar', 'Na ruzies op straat wil hij leren vechten. Hij komt bij Ip Man, leraar in wing chun: een stijl voor korte afstand, met rechte stoten langs het midden van het lichaam. Bronnen noemen verschillende jaren voor het begin, van 1953 tot 1956.'],
    ['1958', 1, 'Hongkong', 'Boksen en dansen', '17 jaar', 'Hij wint een bokstoernooi tussen scholen en, in hetzelfde jaar, het kampioenschap chachacha van Hongkong. Daarnaast vecht hij op straat en op daken.'],
    ['1959', 0, 'Seattle', 'Opnieuw beginnen', '18 jaar', 'Zijn ouders sturen hem naar zijn geboorteland. Hij woont boven het restaurant van Ruby Chow in Seattle en werkt er als ober. Intussen haalt hij zijn schooldiploma en geeft hij les aan wie maar wil. Zijn eerste leerling is Jesse Glover, een zwarte judoka.'],
    ['1961', 0, 'Seattle', 'Student', '20 jaar', 'Hij gaat naar de Universiteit van Washington. Zijn hoofdvak is drama, en hij volgt ook filosofie en psychologie. In 1963 verschijnt zijn eerste boek, <i>Chinese Gung Fu</i>, en opent hij een echte school bij de campus.'],
    ['1964', 0, 'Oakland', 'Het jaar van alles', '23 jaar', 'Hij stopt met zijn studie en begint met James Lee een school in Oakland. In augustus laat hij op een groot karatetoernooi in Long Beach zijn stoot van dichtbij zien, en trouwt hij met Linda Emery, die bij hem les had. Eind van het jaar vecht hij met Wong Jack Man.'],
    ['1966', 0, 'Los Angeles', 'Kato', '25 jaar', 'Een tv-producent zag filmopnamen van zijn demonstratie in Long Beach. Lee speelt een seizoen lang Kato, chauffeur en vechter naast de held van <i>The Green Hornet</i>. Een jaar eerder, in 1965, werd zoon Brandon geboren en overleed Lees eigen vader.'],
    ['1967', 0, 'Los Angeles', 'Een naam voor zijn manier van vechten', '26 jaar', 'In februari opent hij zijn school in Los Angeles. Op 9 juli schrijft hij in zijn agenda voor het eerst de woorden Jeet Kune Do. Hollywoodsterren betalen hem voor privéles. In 1969 wordt dochter Shannon geboren.'],
    ['1970', 0, 'Los Angeles', 'Plat op zijn rug', '29 jaar', 'Bij een oefening met een halter blesseert hij zijn rug zwaar. Hij moet maanden rust houden en hoort dat hoog trappen misschien niet meer gaat. In die tijd vult hij schriften met aantekeningen over vechten.'],
    ['1971', 1, 'Hongkong', 'Eindelijk de hoofdrol', '30 jaar', 'Hollywood geeft hem geen hoofdrol, het nieuwe bedrijf Golden Harvest wel. <i>The Big Boss</i> verdient in Hongkong meer dan welke film ook daarvoor. Bijna niemand had dat verwacht.'],
    ['1972', 1, 'Hongkong', 'Twee keer een record', '31 jaar', '<i>Fist of Fury</i> breekt in maart het record van <i>The Big Boss</i>. In december volgt <i>The Way of the Dragon</i>, die hij zelf schrijft en regisseert. Daartussen begint hij aan <i>Game of Death</i>.'],
    ['1973', 1, 'Hongkong', 'De laatste maanden', '32 jaar', 'Van februari tot april neemt hij <i>Enter the Dragon</i> op, met Warner Bros. uit Amerika. Op 10 mei zakt hij in elkaar terwijl hij in een studio zijn tekst opnieuw inspreekt. Op 20 juli sterft hij. Een maand later is de film in Los Angeles te zien.']];
  let n = 0;
  $('jaren').innerHTML = J.map((j, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}">${j[0]}</button>`).join('');
  const teken = zet('levenplaat', b => {
    const h = 250, m = b < 560 ? 26 : 50, x = i => m + i * (b - 2 * m) / (J.length - 1), y = i => J[i][1] ? 186 : 64;
    let s = vak(0, 0, b, 100, '#f3e6c0') + vak(0, 96, b, 58, WATER) + vak(0, 150, b, 100, '#f3e6c0');
    for (let k = 0; k < b / 60; k++) s += pad(`M${k * 60 + 8} ${k % 2 ? 116 : 134}q10 -8 20 0t20 0`, 'none', '#9ed3f5', 2.5);
    s += tekst(14, 26, 'Verenigde Staten', { vet: 1, maat: 16 }) + tekst(14, 238, 'Hongkong', { vet: 1, maat: 16 });
    const weg = (a, c) => { let d = `M${x(a)} ${y(a)}`; for (let i = a + 1; i <= c; i++) { const mx = (x(i - 1) + x(i)) / 2; d += `C${mx} ${y(i - 1)} ${mx} ${y(i)} ${x(i)} ${y(i)}`; } return d; };
    s += pad(weg(0, J.length - 1), 'none', INKT, 3, 'stroke-dasharray="2 9"');
    if (n) s += pad(weg(0, n), 'none', INKT, 17) + pad(weg(0, n), 'none', GEEL, 12) + pad(weg(0, n), 'none', INKT, 3);
    for (let i = 0; i < J.length; i++) s += rond(x(i), y(i), i <= n ? 7 : 5, i < n ? INKT : WIT, INKT, 2.5);
    s += rond(x(n), y(n), 13, ROOD, INKT, 3);
    const t = `${J[n][0]}, ${J[n][2]}`, w = Helder.wijd(t, 600) * 16 + 20, tx = Math.min(b - w - 8, Math.max(8, x(n) - w / 2)), ty = J[n][1] ? y(n) - 56 : y(n) + 24;
    s += vak(tx, ty, w, 32, WIT, 4, INKT, 2) + tekst(tx + 10, ty + 22, t, { vet: 1, maat: 16 });
    return { h, s };
  });
  function toon() {
    const j = J[n]; $('jaren').querySelectorAll('button').forEach((k, i) => k.setAttribute('aria-pressed', i === n));
    $('leven-tekst').innerHTML = `<h3>${j[3]}</h3><p class="leeftijd">${j[0]}, ${j[2]}${j[4] ? ', ' + j[4] : ''}</p><p>${j[5]}</p>`; $('leven-door').disabled = n === J.length - 1; teken();
  }
  $('jaren').addEventListener('click', e => { const k = e.target.closest('button'); if (k) { n = +k.dataset.i; toon(); } });
  $('leven-door').addEventListener('click', () => { n = Math.min(J.length - 1, n + 1); toon(); }); toon();
})();
