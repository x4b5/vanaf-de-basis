/* Wie gaat erover? En: wie mocht er stemmen? */
(function () {
  'use strict';
  const { $, altijd, breed, zet, t, zetel, VEL, INKT } = Teken, L = ['Gemeente', 'Waterschap', 'Provincie', 'Rijk', 'EU'];
  const V = [
    ['Je wilt een dakkapel bouwen', 0, 'De gemeente beslist over bouwen, met regels die ze zelf in een omgevingsplan zet.'],
    ['Het riool stroomt over na een hoosbui', 0, 'Inzamelen van afvalwater en regen is van de gemeente. Pas bij de zuivering neemt het waterschap het over.'],
    ['Het rioolwater moet schoon de rivier in', 1, 'Zuiveren doet het waterschap. Daar betaal je een aparte heffing voor.'],
    ['De sloten staan te hoog voor de boeren', 1, 'Het waterschap stelt per gebied het waterpeil vast. Natuur, huizen en landbouw willen vaak iets anders.'],
    ['De streekbus komt nog maar eens per uur', 2, 'Provincies besteden het streekvervoer aan. In de grote stadsregio’s is dat overgedragen aan een samenwerking van gemeenten.'],
    ['Een boer vraagt een natuurvergunning aan', 2, 'De provincie beslist meestal, binnen grenzen die Rijk en EU stellen.'],
    ['De AOW moet omhoog', 3, 'Uitkeringen en belastingen regelt het Rijk, bij wet. Beide Kamers moeten dus instemmen.'],
    ['Op Chinese auto’s komt een invoerheffing', 4, 'Handel met de rest van de wereld is van de EU alleen. Een lidstaat mag geen eigen heffing instellen.'],
  ];
  $('lagenlijst').innerHTML = V.map((v, i) => `<div class="laag" data-v="${i}"><p>${v[0]}</p><div class="kies">${L.map((l, k) => `<button type="button" data-k="${k}">${l}</button>`).join('')}</div><p class="waarom" aria-live="polite" hidden></p></div>`).join('');
  let goed = 0, gedaan = 0;
  $('lagenlijst').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const r = b.closest('.laag'), v = V[r.dataset.v], raak = +b.dataset.k === v[1]; if (r.dataset.klaar) return;
    r.dataset.klaar = 1; gedaan++; goed += raak; if (!raak) b.classList.add('fout'); r.querySelector(`[data-k="${v[1]}"]`).classList.add('goed');
    const w = r.querySelector('.waarom'); w.hidden = false; w.textContent = `${raak ? 'Klopt' : `Niet goed, het juiste antwoord is: ${L[v[1]]}`}. ${v[2]}`;
    $('lagen-tekst').textContent = gedaan === V.length ? `${goed} van de ${V.length} goed. In de praktijk gaan er vaak meerdere lagen tegelijk over iets: de ene stelt de regels, de andere voert ze uit.` : `${goed} van de ${gedaan} goed.`;
  });

  // honderd volwassenen, vijftig mannen en vijftig vrouwen: wie heeft kiesrecht? m en v zijn aantallen van de vijftig
  const K = [[1850, 5, 0, 'Ongeveer 11% van de mannen van 23 jaar en ouder mag stemmen: wie genoeg directe belasting betaalt. Twee jaar eerder was de Grondwet herschreven onder leiding van Thorbecke. Sindsdien leggen ministers verantwoording af aan de Kamer en niet meer aan de Koning.'], [1890, 7, 0, 'Na de verruiming van 1887 gaat het om ongeveer 14% van de mannen. De Grondwet eist nu ‘kentekenen van geschiktheid en maatschappelijke welstand’: een kiezer moet laten zien dat hij bekwaam is en genoeg bezit.'], [1900, 25, 0, 'De Kieswet van 1896 telt ook spaargeld, loon, huur en examens mee. Ongeveer de helft van de mannen mag stemmen. De leeftijd gaat naar 25 jaar.'], [1913, 33, 0, 'Lonen stijgen, en daarmee het aantal kiezers: 65% van de mannen.'], [1917, 50, 0, 'Alle mannen vanaf 25 jaar krijgen kiesrecht. Vrouwen mogen worden gekozen, maar zelf nog niet stemmen.'], [1919, 50, 50, 'De initiatiefwet van Kamerlid Marchant geeft ook vrouwen het kiesrecht. Daarna zakt de leeftijd: 23 jaar in 1946, 21 in 1965, 18 in 1972.']];
  function wie() {
    const [jaar, m, v, zin] = K[+$('jaar').value], el = $('kiesplaat'), w = breed(el), helft = w / 2, kol = 10, st = Math.min(30, (helft - 28) / kol), h = 5 * st + 62; let s = `<rect width="${w}" height="${h}" rx="12" fill="${VEL}"/>`;
    [['50 mannen', m, 0], ['50 vrouwen', v, helft]].forEach(([naam, n, x]) => { const x0 = x + (helft - kol * st) / 2; for (let i = 0; i < 50; i++) s += zetel(x0 + st * (i % 10 + .5), 48 + st * (Math.floor(i / 10) + .5), st * .4, i < n); s += t(x0, 32, `${naam}: ${n} met stem`, { a: 'start', m: w < 480 ? 13.5 : 16, v: 1 }); });
    zet(el, w, h, s); $('o-jaar').textContent = jaar; $('kies-tekst').textContent = zin;
  }
  $('jaar').addEventListener('input', wie); altijd(wie);
})();
