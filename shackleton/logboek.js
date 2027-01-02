/* Het logboek: onthoudt zolang de pagina open is wat de lezer koos, en legt dat onderaan naast wat zij deden. Er wordt niets verstuurd of bewaard.
   Een proef meldt een keuze met Logboek.zet('lopen', 'tekst van de keuze', zelfde als zij). */
(function () {
  'use strict';
  const R = [['banjo', 'Twee pond bagage: gaat de banjo mee?', 'Ja. Shackleton maakte er een uitzondering voor.', 'pak-dingen'],
    ['lopen', 'Lopen over het ijs of blijven?', 'Eerst lopen, na drie dagen een kamp.', 'keuze-lopen'],
    ['doel', 'Waarheen vanaf Elephant Island?', 'Naar Zuid-Georgië, het verste doel.', 'doel-kies'],
    ['mee', 'Wie gaat er mee in de boot?', 'Onder anderen McNish, de timmerman die een bevel weigerde.', 'keuze-mee'],
    ['wacht', 'Een etmaal in de boot', 'Ze hielden de boot drijvend, en gooiden er riemen en slaapzakken voor overboord.', 'dag-knoppen'],
    ['landing', 'Waar richt je op?', 'Op de lege westkust.', 'keuze-landing'],
    ['glijden', 'Boven aan de vierde pas', 'Zitten en glijden.', 'keuze-glijden']];
  const gekozen = {}, lijf = () => document.getElementById('log-lijf');
  function teken() {
    const e = lijf(); if (!e) return; const n = Object.keys(gekozen).length, gelijk = Object.values(gekozen).filter(k => k[1]).length;
    e.innerHTML = R.map(([k, v, zij, naar]) => `<tr><th scope="row">${v}</th><td data-kop="Jij">${gekozen[k] ? gekozen[k][0] : `<a href="#${naar}">Nog niet gekozen</a>`}</td><td data-kop="Zij">${zij}</td></tr>`).join('');
    document.getElementById('log-tekst').textContent = !n ? 'Je hebt nog niets gekozen. De links brengen je naar de plek waar dat kan.' : `Je hebt ${n} van de ${R.length} keuzes gemaakt. Bij ${gelijk} daarvan kwam je uit waar zij ook uitkwamen.`;
  }
  window.Logboek = { zet(k, tekst, gelijk) { gekozen[k] = [tekst, !!gelijk]; teken(); }, teken };
  document.addEventListener('DOMContentLoaded', teken);
})();
