/* Een nachtmerrie herschrijven, met een verzonnen voorbeeld. */
(function () {
  'use strict';
  const { $, doos, keuze } = window.Teken, { garage } = window.Scenes;
  const T = ['Je loopt door een parkeergarage. Achter je klinken voetstappen. Als je omkijkt, komt er iemand op je af. Je wilt rennen, maar je benen doen het niet. Dan schrik je wakker.', 'Je loopt door een parkeergarage. Achter je klinken voetstappen. Naast je zit een deur die er eerst niet was. Hij gaat open en je staat buiten, in de zon.', 'Je loopt door een parkeergarage. Achter je klinken voetstappen. Je draait je om. Het is de bewaker, met de tas die je had laten staan.', 'Je loopt door een parkeergarage. Achter je klinken voetstappen. Je draait je om en de figuur krimpt, tot hij niet hoger is dan je knie. Je loopt rustig verder.'];
  const toon = i => { $('p-merrie').innerHTML = doos(garage(i)); $('merrie-tekst').textContent = T[i]; };
  keuze($('merrie-keus'), ['Zoals hij was', 'Er is een uitgang', 'Het is iemand anders', 'Hij wordt klein'], toon, 0); toon(0);
})();
