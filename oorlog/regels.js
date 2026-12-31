/* Zes gevallen, getoetst aan het humanitair oorlogsrecht. */
(function () {
  'use strict';
  const { $ } = window.Teken, KEUZE = ['Mag', 'Mag niet', 'Hangt ervan af'];
  const G = [
    ['Soldaten slapen in hun kazerne. De vijand bombardeert het gebouw.', 0, 'Dit mag. Soldaten zijn een wettig doelwit, ook als ze slapen. Pas als iemand zich overgeeft of te gewond is om te vechten, vervalt dat.'],
    ['Een soldaat legt zijn wapen neer en steekt zijn handen op. Hem gevangennemen kost tijd en eten. Mag je hem doodschieten?', 1, 'Doden mag niet. Wie zich overgeeft, moet worden gespaard, ook als dat lastig uitkomt. Een gevangene heeft recht op eten, zorg en bescherming, en gaat na de oorlog naar huis.'],
    ['In een ziekenhuis liggen patiënten, en in de kelder bewaart de tegenstander munitie. Mag je het ziekenhuis aanvallen?', 2, 'Een ziekenhuis is beschermd. Dat vervalt pas als het voor de strijd wordt gebruikt. Dan nog moet er eerst een waarschuwing komen met tijd om te vertrekken. En de schade voor patiënten mag niet buiten verhouding zijn. Bij twijfel mag er niet worden aangevallen.'],
    ['Over een brug rijden tanks naar het front, en ook bussen met burgers. Mag je de brug bombarderen?', 2, 'De brug kan een militair doel zijn. De aanvaller moet dan wel een moment en een wapen kiezen die burgers zoveel mogelijk sparen. Is de verwachte schade voor burgers te groot voor het voordeel, dan mag het niet. Over die afweging zijn juristen het vaak oneens.'],
    ['Een stad wordt omsingeld. De belegeraar houdt voedsel tegen tot zij opgeeft.', 1, 'Burgers uithongeren als manier van oorlog voeren is verboden. Een leger omsingelen mag wel. Burgers moeten weg kunnen, en hulp voor wie blijft mag niet willekeurig worden tegengehouden.'],
    ['De tegenstander vermoordt gevangenen. Mag jij dat nu ook doen?', 1, 'Nee. De regels gelden ook als de ander ze breekt. Zonder die afspraak zou één schending genoeg zijn om alles los te laten.']];
  $('gevallen').innerHTML = G.map((g, i) => `<div class="geval"><p><b>${g[0]}</b></p><div class="keuzerij">${KEUZE.map((k, j) => `<button type="button" data-g="${i}" data-k="${j}" aria-pressed="false">${k}</button>`).join('')}</div><p class="antwoord" aria-live="polite" hidden></p></div>`).join('');
  $('gevallen').addEventListener('click', e => { const k = e.target.closest('button'); if (!k) return; const v = k.closest('.geval'), [, goed, uitleg] = G[k.dataset.g], p = v.querySelector('.antwoord'); v.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === k)); p.hidden = false; p.innerHTML = `<b>${+k.dataset.k === goed ? 'Zo ziet het recht het ook.' : `Het recht zegt: ${KEUZE[goed].toLowerCase()}.`}</b> ${uitleg}`; });
})();
