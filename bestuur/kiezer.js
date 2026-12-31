/* Jij bent de ambtenaar van 1883. Uitkomst volgens de Hoge Raad, 18 mei 1883 (ECLI:NL:HR:1883:1). */
(function () {
  'use strict';
  const knoppen = document.querySelectorAll('[data-kiezer]'), zin = document.getElementById('kiezer-tekst');
  const NA = ' Aletta Jacobs stapte naar de rechter, maar verloor. Volgens de Hoge Raad, de hoogste rechter, kon met ‘Nederlander’ in deze wet alleen de Nederlandse man bedoeld zijn. Had de wetgever vrouwen willen laten stemmen, dan had dat er duidelijk moeten staan.';
  knoppen.forEach(k => k.addEventListener('click', () => {
    knoppen.forEach(q => q.setAttribute('aria-pressed', q === k));
    zin.textContent = (k.dataset.kiezer === 'ja' ? 'Jij leest wat er staat. Zo las Aletta Jacobs de wet ook.' : 'Jij leest wat de schrijvers bedoelden. Zo deed het stadsbestuur het ook.') + NA;
  }));
})();
