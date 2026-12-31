/* De grafieken in de ingeklapte verdieping van de overzichtspagina. De assen en lijnen staan in grafiek.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), teken = window.tekenGrafiek, RENDEMENT = window.Batterij.RENDEMENT;
  const getal = (x, n = 0) => x.toLocaleString('nl-NL', { minimumFractionDigits: n, maximumFractionDigits: n }).replace('-', '−');
  const GEEL = '#f0a000', GROEN = '#1f8a4c', ROOD = '#e8503a';

  /* ---- De waarde van een kWh per route, tegen de verkoopprijs ---- */
  function waarde() {
    const koop = Number($('koop').value), nu = Number($('verkoop').value), kruis = koop * RENDEMENT, top = Math.max(35, Math.ceil(koop / 10) * 10 + 5);
    teken($('g-waarde'), { x: [-5, 50], y: [-5, top], xas: [0, 10, 20, 30, 40, 50].map(v => [v, v]), yas: [0, 10, 20, 30, 40, 50].filter(v => v <= top).map(v => [v, v]), xnaam: 'verkoopprijs in cent per kWh', ynaam: 'waarde in cent',
      lijnen: [{ f: () => koop, kleur: GEEL, naam: 'zelf gebruiken', bij: [-4, koop + 1.6] }, { f: () => kruis, kleur: GROEN, naam: 'batterij', bij: [-4, kruis - 3.4] }, { pt: [[-5, -5], [Math.min(50, top), Math.min(50, top)]], kleur: ROOD, naam: 'verkopen', bij: [9, 4] }], punten: [{ x: nu, y: nu, kleur: ROOD }, { x: kruis, y: kruis, kleur: '#fff' }] });
    $('g-waarde-tekst').textContent = `Bij een koopprijs van ${koop} cent ligt het omslagpunt op ${getal(kruis, 1)} cent, de witte stip. De rode stip is de ingestelde verkoopprijs van ${getal(nu)} cent. ${Math.abs(nu - kruis) < 0.05 ? 'Bewaren en verkopen leveren dan evenveel op.' : nu < kruis ? 'Bewaren is dan de betere keuze.' : 'Verkopen is dan beter dan bewaren.'}`;
  }

  /* ---- De frequentie direct na een tekort, zonder dat iemand bijregelt ---- */
  const NET = 220; // gigawatt
  function frequentie() {
    const tekort = Number($('tekort').value), T = Number($('massa').value), helling = 50 / T * tekort / NET, tot49 = 1 / helling;
    $('o-tekort').textContent = getal(tekort, 1) + ' gigawatt'; $('o-massa').textContent = T + ' seconden';
    teken($('g-freq'), { x: [0, 20], y: [48.4, 50.2], xas: [0, 5, 10, 15, 20].map(v => [v, v]), yas: [48.5, 49, 49.5, 50].map(v => [v, getal(v, 1)]), xnaam: 'seconden na het tekort', ynaam: 'frequentie in hertz',
      lijnen: [{ f: () => 49, kleur: ROOD, stippel: true, naam: 'afschakelen van wijken', bij: [0.4, 48.8] }, { f: t => 50 - helling * t, kleur: GROEN }] });
    $('g-freq-tekst').textContent = !tekort ? 'Zonder tekort blijft de frequentie op 50 hertz.' : `De frequentie daalt met ${getal(helling, 2)} hertz per seconde. Zonder ingrijpen is de grens van 49 hertz na ${getal(tot49, tot49 < 10 ? 1 : 0)} seconden bereikt.`;
  }

  for (const id of ['koop', 'verkoop']) $(id).addEventListener('input', waarde);
  for (const id of ['tekort', 'massa']) $(id).addEventListener('input', frequentie);
  const alles = () => { waarde(); frequentie(); };
  addEventListener('resize', alles);
  alles();
})();
