/* Leest hoever iemand is op de sites met hoofdstukken. Dat kan omdat ze onder hetzelfde hoofdadres staan
   (x4b5.github.io) en dus dezelfde browseropslag delen. Hier wordt alleen gelezen, nooit geschreven. */
(function () {
  'use strict';
  // Aantal toetsvragen per hoofdstuk: een hoofdstuk is af als ze allemaal goed zijn. Moet gelijk lopen met quiz.js van de site.
  const SITES = {
    ai: {
      opslag: 'ai-vanaf-de-basis-v1',
      adres: 'https://x4b5.github.io/ai-vanaf-de-basis/',
      vragen: { 'regels-of-leren': 4, model: 4, leren: 5, neuron: 4, netwerk: 4, backpropagation: 5, generaliseren: 4, tokens: 4,
        embeddings: 4, 'volgend-woord': 4, attention: 7, training: 5, context: 5, rag: 5, agents: 5, overzicht: 3 }
    },
    economie: {
      opslag: 'economie-vanaf-de-basis-v1',
      adres: 'https://x4b5.github.io/economie-vanaf-de-basis/',
      vragen: { geld: 4, prijzen: 4, inflatie: 4, rente: 4, banken: 4, crises: 4, aandeel: 4, koers: 4, risico: 4, 'rente-op-rente': 4,
        spreiden: 4, gedrag: 4, 'digitaal-geld': 4, blockchain: 4, mining: 4, 'crypto-risico': 4, 'sparen-beleggen': 4, box3: 4,
        pensioen: 4, lenen: 4, overzicht: 4 }
    },
    cs: {
      opslag: 'computerscience-vanaf-de-basis-v1',
      adres: 'computerscience/',
      eenheid: 'haltes',
      vragen: { bits: 3, poorten: 3, processor: 3, planner: 3, programma: 3, zoeken: 3, sorteren: 3, kluisjes: 3, route: 3, internet: 3,
        database: 3, grenzen: 3 }
    }
  };

  function lees(sleutel) {
    try { return JSON.parse(localStorage.getItem(sleutel)); }
    catch (e) { return null; } // opslag uit of onleesbaar: dan tonen we de deur gewoon zonder voortgang
  }

  function toon(deur, site) {
    const stand = lees(site.opslag);
    if (!stand || !stand.quiz) return;
    const ids = Object.keys(site.vragen);
    const af = ids.filter(id => Array.from({ length: site.vragen[id] }, (_, i) => stand.quiz[id + ':' + i]).every(Boolean)).length;
    const begonnen = ids.includes(stand.laatst);
    if (!af && !begonnen) return;
    deur.querySelector('.stand').textContent = af + ' van ' + ids.length + ' ' + (site.eenheid || 'hoofdstukken') + ' af';
    deur.querySelector('.balk').hidden = false;
    deur.querySelector('.balk span').style.transform = 'scaleX(' + af / ids.length + ')';
    if (begonnen) {
      const knop = deur.querySelector('.knop');
      knop.textContent = 'Verder waar je was';
      knop.href = site.adres + '#' + stand.laatst;
    }
  }

  document.querySelectorAll('.deur[data-site]').forEach(deur => toon(deur, SITES[deur.dataset.site]));
})();
