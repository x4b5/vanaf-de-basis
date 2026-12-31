/* Vier foto's van Dorothea Lange, zelfde plek en zelfde kwartier. Kies er een en lees wat dat kader vertelt. */
(function () {
  'use strict';
  const ZIN = [
    'Hier zie je het meest: de hele tent, de open koffer, vier kinderen. Je begrijpt hoe dit gezin leeft. Maar je oog weet niet waar het heen moet, en de moeder is bijna te klein om op te vallen.',
    'Lange staat nu dichtbij. De tent is alleen nog een doek achter hen. Het kind kijkt nieuwsgierig langs de camera, en daardoor voelt deze foto minder zwaar dan de andere drie.',
    'Het lege bord op de koffer vertelt over honger. Het kind leunt en is moe. Er staan nog een lamp, een paal en een veld in beeld, dus je weet waar je bent.',
    'Dit is de beroemde foto. De tent, de koffer en het veld zijn weg. De kinderen verbergen hun gezicht, dus je kunt maar naar één gezicht kijken. Je weet nu het minst over het gezin, en je voelt het meest.'
  ], knoppen = document.querySelectorAll('[data-reeks]');
  knoppen.forEach(k => k.addEventListener('click', () => {
    knoppen.forEach(q => q.setAttribute('aria-pressed', q === k));
    document.getElementById('reeks-tekst').textContent = ZIN[k.dataset.reeks - 1];
  }));
})();
