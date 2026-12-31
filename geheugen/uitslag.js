/* Wat de lezer over zichzelf mat, bij elkaar. */
(function () {
  'use strict';
  const { $, getal } = window.Teken, B = window.Bewaar;
  const REGEL = [['#nu', 'Cijferrij', () => B.get('span') && `${B.get('span')} cijfers na elkaar`], ['#nu', 'Letters', () => B.get('brok') && `${B.get('brok')[0]} in verkeerd geknipte stukken, ${B.get('brok')[1]} in bekende stukken`], ['#aandacht', 'De fiets', () => B.get('fiets') !== undefined && `${B.get('fiets')} van de 3 onderdelen goed`], ['#hoofd', 'Spiegeltekenen', () => B.get('spiegel') && `van ${getal(B.get('spiegel')[0].s)} naar ${getal(B.get('spiegel')[1].s)} seconden`], ['#vergeten', 'Jouw gok over vergeten', () => B.get('gok') !== undefined && `${B.get('gok')}%, het was 34%`], ['#vals', 'Woorden die er niet stonden', () => B.get('lok') !== undefined && `${B.get('lok')} van de 2 herkend`], ['#huis', 'Geheugenpaleis', () => B.get('huis') !== undefined && `${B.get('huis')} van de 8 op hun plek`]];
  const bij = () => { $('uitslag').innerHTML = REGEL.map(([a, n, f]) => { const w = f(); return `<li><a href="${a}">${n}</a><span${w ? '' : ' class="leeg"'}>${w || (n === 'Spiegeltekenen' ? 'nog geen drie rondes gedaan' : 'nog niet gedaan')}</span></li>`; }).join(''); };
  addEventListener('gemeten', bij); bij();
  $('wis').addEventListener('click', () => { B.wis(); location.hash = ''; location.reload(); });
})();
