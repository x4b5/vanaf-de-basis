/* De offerte: verdient de batterij zich terug? Het rekenwerk zelf staat in model.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const B = window.Batterij;
  const getal = (x, n = 0) => x.toLocaleString('nl-NL', { minimumFractionDigits: n, maximumFractionDigits: n });
  const euro = x => (Math.round(x) < 0 ? '−' : '') + '€\u00a0' + getal(Math.abs(Math.round(x)));
  const prijs = x => (x < 0 ? '−' : '') + '€\u00a0' + getal(Math.abs(x), 2);

  const VELDEN = ['opwek', 'verbruik', 'grootte', 'perkwh', 'koop', 'verkoop'];
  const PROEF = { opwek: 4000, verbruik: 3600, grootte: 5, perkwh: 700, koop: 0.31, verkoop: 0 };
  const LEEFTIJD = [10, 15], EIND = 25;

  function tekenJaren(aanschaf, perJaar) {
    if (!$('jaren').clientWidth) return; // het moment staat dicht
    const w = $('jaren').clientWidth, h = $('jaren').clientHeight, l = 8, r = w - 8, boven = 30, onder = h - 28;
    const hoog = Math.max(aanschaf * 0.6, perJaar * EIND - aanschaf), laag = -aanschaf + Math.min(0, perJaar * EIND);
    const x = j => l + j / EIND * (r - l), y = v => boven + (hoog - v) / (hoog - laag) * (onder - boven);
    const terug = perJaar > 0 ? aanschaf / perJaar : Infinity;
    $('jaren').setAttribute('viewBox', `0 0 ${w} ${h}`);
    $('jaren').innerHTML =
      `<rect class="leeftijd" x="${x(LEEFTIJD[0])}" y="${boven}" width="${x(LEEFTIJD[1]) - x(LEEFTIJD[0])}" height="${onder - boven}"/>` +
      `<text x="${x(12.5)}" y="20" text-anchor="middle">verwacht einde</text>` +
      `<path class="nul" d="M${l} ${y(0)}H${r}"/><text class="vet" x="${l}" y="${y(0) - 8}">terugverdiend</text>` +
      `<path class="stand" d="M${x(0)} ${y(-aanschaf)}L${x(EIND)} ${y(perJaar * EIND - aanschaf)}"/>` +
      (terug <= EIND ? `<circle class="punt" cx="${x(terug)}" cy="${y(0)}" r="7"/>` : '') +
      [0, 5, 10, 15, 20, 25].map(j => `<text x="${x(j)}" y="${h - 8}" text-anchor="${j === 0 ? 'start' : j === EIND ? 'end' : 'middle'}">${j === 0 ? 'nu' : w < 500 && j < EIND ? j : j + ' jaar'}</text>`).join('');
  }

  function toonSom() {
    const i = Object.fromEntries(VELDEN.map(id => [id, Number($(id).value)]));
    const uit = B.bespaar(i), aanschaf = i.grootte * i.perkwh, terug = uit.euro > 0 ? aanschaf / uit.euro : Infinity;
    $('o-opwek').textContent = getal(i.opwek) + ' kWh';
    $('o-verbruik').textContent = getal(i.verbruik) + ' kWh';
    $('o-grootte').textContent = i.grootte + ' kWh';
    $('o-perkwh').textContent = euro(i.perkwh);
    $('o-koop').textContent = prijs(i.koop);
    $('o-verkoop').textContent = prijs(i.verkoop);
    $('aanschaf').textContent = euro(aanschaf);
    $('zelf').textContent = `${getal(uit.zelfZonder * 100)}% → ${getal(uit.zelfMet * 100)}%`;
    $('perjaar').textContent = euro(uit.euro);
    $('terug').textContent = uit.euro <= 0 ? 'nooit' : terug > 50 ? 'meer dan 50 jaar' : getal(terug) + ' jaar';
    $('oordeel').textContent = terug < LEEFTIJD[0] ? 'Met deze getallen is hij terugverdiend binnen de verwachte levensduur.'
      : terug <= LEEFTIJD[1] ? 'Met deze getallen is de batterij pas terugverdiend rond de tijd dat hij waarschijnlijk versleten is.'
      : 'Met deze getallen is de batterij waarschijnlijk versleten voordat hij is terugverdiend.';
    tekenJaren(aanschaf, uit.euro);
  }

  $('lab').addEventListener('input', toonSom);
  $('lab').addEventListener('submit', e => e.preventDefault());
  $('proef-knop').addEventListener('click', () => { VELDEN.forEach(id => { $(id).value = PROEF[id]; }); toonSom(); });

  window.addEventListener('resize', toonSom);
  toonSom();
})();
