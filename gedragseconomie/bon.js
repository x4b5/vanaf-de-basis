/* De kassabon: alle keuzes van de lezer bij elkaar. */
(function () {
  'use strict';
  const { $, getal } = window.Teken;
  const R = [
    ['munt', 'Muntje', '#begin', v => `Hooguit € ${v.stop} op het spel voor € 100 winst.`],
    ['samen', 'Twee keuzes', '#verlies', v => v === 'AD' ? 'A en D, tien euro slechter dan B en C.' : v === 'BC' ? 'B en C, tien euro beter dan de meesten.' : `${v[0]} en ${v[1]}.`],
    ['beker', 'Beker of reep', '#bezit', v => v[1] ? 'Geruild.' : `De ${v[0] ? 'beker' : 'reep'} gehouden.`],
    ['camera', 'De camera', '#anker', v => `Eerst ${['€ 170', '€ 240'][v[0]]}, met een derde erbij ${['€ 170', '€ 240', '€ 470'][v[1]]}.`],
    ['later', 'Een maand wachten', '#later', v => { const t = n => (n > 200 ? 'meer dan € 200' : `€ ${n}`); return `Om een maand langer te wachten op € 100 wilde je ${t(v[0])}. Begon die maand pas over een jaar, dan wilde je ${t(v[1])}.`; }],
    ['delen', 'Tien munten', '#delen', v => `${v[0]} geboden, ${v[2]} gegeven toen de ander niets kon doen. Bod van 2 ${v[1] ? 'aangenomen' : 'geweigerd'}.`],
    ['pot', 'De pot', '#delen', v => `Gemiddeld ${v} van de 20 ingelegd zonder boetes.`],
    ['potboete', 'De pot, met boetes', '#delen', v => `Gemiddeld ${v} van de 20 ingelegd.`],
    ['anderen', 'Het vinkje', '#duwtjes', v => v ? 'Je liet het vakje over andere mensen aangevinkt.' : 'Je zette het vakje over andere mensen uit.'],
    ['duwtje', 'Een duwtje', '#duwtjes', v => `Je schatte dat er op elke 100 mensen ${v} extra meedoen. Gemiddeld waren het er 1,4.`],
    ['teller', 'Verzonnen cijfers', '#fraude', v => v ? 'Herkend.' : 'Niet herkend.']
  ];
  const toon = () => { $('bon').innerHTML = R.map(([k, n, a, f]) => { let v = window.Bewaar.get(k); if (k === 'anderen' && v === undefined) v = $('vink').checked; return `<li><b><a href="${a}">${n}</a></b><br><span${v === undefined ? ' class="leeg"' : ''}>${v === undefined ? 'Nog niet gekozen' : f(v)}</span></li>`; }).join(''); };
  addEventListener('gekozen', toon); toon(); $('wis').addEventListener('click', () => window.Bewaar.wis());
})();
