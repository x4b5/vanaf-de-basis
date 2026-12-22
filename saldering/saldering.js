/* Rekenhulp: vergelijkt de jaarrekening voor stroom met en zonder salderen. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const getal = x => Math.round(x).toLocaleString('nl-NL');
  const euro = x => (Math.round(x) < 0 ? '−' : '') + '€\u00a0' + getal(Math.abs(x));
  const prijs = x => (x < 0 ? '−' : '') + '€\u00a0' + Math.abs(x).toFixed(2).replace('.', ',');

  function bereken({ opwek, verbruik, zelf, koop, verkoop }) {
    const eigen = Math.min(opwek * zelf / 100, verbruik); // meer dan het huis gebruikt, kan niet
    const terug = opwek - eigen, afname = verbruik - eigen;
    const streep = Math.min(terug, afname);
    return {
      streep,
      met: (afname - streep) * koop - (terug - streep) * verkoop,
      zonder: afname * koop - terug * verkoop
    };
  }

  const rekening = x => Math.round(x) < 0 ? 'je krijgt ' + euro(-x) : euro(x);

  function toon() {
    const in_ = Object.fromEntries(['opwek', 'verbruik', 'zelf', 'koop', 'verkoop'].map(id => [id, Number($(id).value)]));
    const uit = bereken(in_);
    $('o-opwek').textContent = getal(in_.opwek) + ' kWh';
    $('o-verbruik').textContent = getal(in_.verbruik) + ' kWh';
    $('o-zelf').textContent = in_.zelf + '%';
    $('o-koop').textContent = prijs(in_.koop);
    $('o-verkoop').textContent = prijs(in_.verkoop);
    $('met').textContent = rekening(uit.met);
    $('zonder').textContent = rekening(uit.zonder);
    $('verschil').textContent = euro(uit.zonder - uit.met);
    $('uitleg').textContent = uit.streep < 0.5
      ? 'Er valt niets weg te strepen, dus het einde van salderen maakt hier geen verschil.'
      : 'Met salderen streep je ' + getal(uit.streep) + ' kWh weg. Zonder salderen koop je die voor ' + prijs(in_.koop) + ' en verkoop je ze voor ' + prijs(in_.verkoop) + ': ' + prijs(in_.koop - in_.verkoop) + ' verschil per kWh.';
  }

  $('lab').addEventListener('input', toon);
  $('lab').addEventListener('submit', e => e.preventDefault());
  toon();
})();
