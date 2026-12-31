/* Begrijpen en ingrijpen: veilig begraven bij ebola, en een veldopdracht voor de lezer. */
(function () {
  'use strict';
  const { ROOD, GIFT, INKT, BLEEK, WIT, $, nl, tekst, vak, mens, zet } = T;
  // wat in het protocol van de WHO (november 2014) wel en niet kon
  const DEEL = [['Het gezicht van de dode zien', 'kan', 'De familie mag kijken, zonder aan te raken.'], ['Het lichaam wassen', 'niet', 'Juist dan is het virus het gevaarlijkst. Voor moslims kwam er in overleg met geestelijken een droge reiniging voor in de plaats.'], ['De dode aanraken of kussen', 'niet', 'Antropologen zochten met families naar gebaren die hetzelfde zeggen zonder aanraking.'], ['Bidden bij het graf', 'kan', 'Een geestelijke kan voorgaan.'], ['Zelf de eerste aarde gooien', 'kan', 'Familie mag ook helpen het graf te graven.'], ['Een naam op het graf', 'kan', 'Zo blijft er een plek om terug te komen. Het protocol schrijft de naam voor.']];
  const klaar = {};
  $('ritueel').innerHTML = DEEL.map((d, i) => `<div class="keuze" data-i="${i}"><span>${d[0]}</span><div class="kies"><button type="button" data-a="kan">Kan blijven</button><button type="button" data-a="niet">Te gevaarlijk</button></div><p hidden></p></div>`).join('');
  $('ritueel').addEventListener('click', e => {
    const k = e.target.closest('[data-a]'); if (!k) return; const v = k.closest('.keuze'), d = DEEL[+v.dataset.i], goed = k.dataset.a === d[1];
    v.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === k)); v.classList.toggle('goed', goed); v.classList.toggle('mis', !goed); const p = v.querySelector('p'); p.hidden = false; p.textContent = (goed ? '' : d[1] === 'kan' ? 'Dit kon toch blijven. ' : 'Dit bleek te gevaarlijk. ') + d[2]; klaar[v.dataset.i] = 1;
    const n = Object.keys(klaar).length; $('ritueel-tekst').textContent = n < 6 ? `${n} van de 6 bekeken.` : 'Vier van de zes delen konden blijven. Van de andere twee kon de betekenis blijven en moest de handeling veranderen. Dat onderscheid vind je alleen door te vragen wat een handeling voor iemand doet.';
  });
  const s = T.schuif('veilig', v => v + ' van de 100', () => { tGraf(); graf(); });
  const tGraf = zet('grafplaat', b => {
    const smal = b < 560, n = 100 - s.v, extra = Math.round(n * 2.58), kol = smal ? 18 : 43, r = (b - 40) / kol / 2, y0 = 40; let u = tekst(20, 26, `${nl(extra)} nieuwe besmettingen`, { vet: 1, maat: 17 }); const rijen = Math.ceil(258 / kol);
    for (let i = 0; i < 258; i++) u += mens(20 + r + (i % kol) * 2 * r, y0 + r + Math.floor(i / kol) * 2 * r, r * 0.72, 'x', i < extra ? ROOD : WIT, i < extra ? '#7c1a10' : BLEEK, 1.4);
    return { h: y0 + rijen * 2 * r + 16, s: u };
  });
  function graf() { const n = 100 - s.v; $('veilig-tekst').textContent = n === 100 ? 'Zonder veilige begrafenissen volgen op 100 uitvaarten gemiddeld ongeveer 258 nieuwe besmettingen.' : n ? `${n} families begraven zelf, vaak in het geheim. Daar volgen ongeveer ${nl(Math.round(n * 2.58))} besmettingen uit.` : 'In dit model volgt er geen enkele besmetting meer. Dat lukt alleen als elke familie de ploeg binnenlaat.'; }
  graf();

  const OPDRACHT = ['Ga een kwartier zitten bij de ingang van een supermarkt. Schrijf op waar mensen langzamer gaan lopen, en pas daarna wat je denkt dat het betekent.', 'Let bij de volgende vergadering op wie er begint te lachen en wie er volgt. Teken met pijlen wie op wie reageert.', 'Vraag drie familieleden wie er ‘familie’ is. Vergelijk de lijsten: wie staat er op één lijst wel en op een andere niet?', 'Zoek een regel op je werk of school die nergens staat. Hoe kwam je erachter? Meestal doordat iemand hem brak.', 'Houd een week bij wat je geeft en krijgt: koffie, een lift, een duimpje. Wat verwacht je terug, en wanneer?', 'Kijk bij je eigen voordeur wat er met schoenen gebeurt. Waar ligt de grens tussen buiten en binnen, en wie bewaakt hem?', 'Beschrijf je ochtend in de badkamer alsof je er nog nooit een had gezien. Gebruik geen woord dat een vreemde niet zou kennen.'];
  let o = -1; $('opdracht').addEventListener('click', () => { o = (o + 1) % OPDRACHT.length; $('opdracht-tekst').textContent = OPDRACHT[o]; $('opdracht').textContent = 'Een andere opdracht'; });
})();
