/* Van wie is een sample? Twee rechten per nummer: op het liedje en op de opname. Per werkwijze welke je raakt. */
(function () {
  'use strict';
  const { $ } = window.Teken, T = {
    lus: ['De plaat gebruiken', 1, 1, 'Je hebt twee keer toestemming nodig: van wie het liedje schreef en van wie de opname bezit. Eén van beide kan weigeren, of alles vragen. Rapper Biz Markie verloor in 1991 een rechtszaak omdat hij een stuk van een plaat zonder toestemming had gebruikt.'],
    na: ['Laten naspelen', 1, 0, 'Een nieuwe opname van dezelfde melodie heet een <i>interpolatie</i>. Het label van de plaat heeft er niets meer over te zeggen, de schrijver wel. Zo werkte Dr. Dre, en zo doen veel hits het nu nog. De Sugarhill Gang liet in 1979 ook naspelen, maar vroeg vooraf geen toestemming en moest de schrijvers later alsnog vermelden.'],
    drum: ['Alleen de drumbreak', 0, 1, 'Een drumpatroon geldt meestal niet als liedje. De opname is wel van iemand, dus het label kan geld vragen. De drummer krijgt vrijwel nooit iets: Clyde Stubblefield, die de veelgebruikte break in ‘Funky Drummer’ van James Brown speelde, was ingehuurd en stond niet als schrijver vermeld.'],
    weg: ['Onherkenbaar maken', 0, 0, 'In de Europese Unie mag een fragment zonder toestemming als het voor het oor niet te herkennen is. Dat bepaalde het Europese Hof in 2019. In Amerika verschilt het per rechtbank: de ene zei in 2005 ‘neem een licentie of sample niet’, een andere vond dat in 2016 onzin.'],
    dialoog: ['Herkenbaar, als antwoord', 0, 0, 'Sinds 14 april 2026 is er in de Europese Unie meer ruimte. Een sample mag als <i>pastiche</i>, wanneer je zichtbaar een artistiek gesprek aangaat met het origineel, bijvoorbeeld als eerbetoon of kritiek. Stiekem lenen valt er niet onder. De Duitse rechter moet nog beslissen of dat ook opgaat voor de twee seconden Kraftwerk waar het om begon.'],
    stem: ['Een stem laten nadoen', 0, 0, 'Een stemgeluid is geen liedje en geen opname, dus deze twee rechten helpen niet altijd. Landen zoeken nog naar regels voor AI-stemmen. Vaak loopt het via andere wegen, zoals portretrecht of de regels van het platform.']
  };
  $('recht-keuze').innerHTML = Object.entries(T).map(([k, t]) => `<button type="button" data-w="${k}">${t[0]}</button>`).join('');
  const kies = k => { const [, a, b, t] = T[k], open = k === 'weg' || k === 'dialoog' || k === 'stem'; [['liedje', a], ['opname', b]].forEach(([n, x]) => { const e = $('recht-' + n); e.className = x ? 'nodig' : open ? 'hangt' : 'vrij'; e.querySelector('span').textContent = x ? 'toestemming nodig' : open ? 'hangt ervan af' : 'niet nodig'; }); $('recht-tekst').innerHTML = t; document.querySelectorAll('[data-w]').forEach(x => x.setAttribute('aria-pressed', x.dataset.w === k)); };
  $('recht-keuze').addEventListener('click', e => { const k = e.target.closest('[data-w]'); if (k) kies(k.dataset.w); }); kies('lus');
})();
