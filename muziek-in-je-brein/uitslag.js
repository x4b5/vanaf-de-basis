/* Wat je over jezelf meet, staat onderaan bij elkaar. Het blijft in je eigen browser. */
(function () {
  'use strict';
  const SLEUTEL = 'muziek-in-je-brein-v1', { $ } = window.Teken; let stand = {}; try { stand = JSON.parse(localStorage.getItem(SLEUTEL)) || {}; } catch (e) { /* opslag uit: dan onthouden we het alleen tot je weggaat */ }
  const PROEVEN = [['hoog', 'Je hoogste toon', 'oor'], ['grond', 'Grondtoon of boventonen', 'grondtoon'], ['stromen', 'Eén rij of twee', 'stromen'], ['toonsoort', 'Je gevoel voor toonsoort', 'verwacht'], ['droevig', 'Tempo of toonladder', 'droevig'], ['tel', 'De tel in gelijke tikken', 'beat'], ['groove', 'Zin om te bewegen', 'beat'], ['stilte', 'Doorzingen in stilte', 'oorwurm'], ['tempo', 'Tempo uit je hoofd', 'oorwurm'], ['herhaling', 'Het effect van herhalen', 'oorwurm']];
  function teken() {
    $('uitslag').innerHTML = PROEVEN.map(([id, naam, plek]) => `<li${stand[id] ? '' : ' class="leeg"'}><b>${naam}</b><span></span>${stand[id] ? '' : `<a href="#${plek}">Doe de proef</a>`}</li>`).join('');
    [...$('uitslag').children].forEach((li, i) => { li.querySelector('span').textContent = stand[PROEVEN[i][0]] || 'Nog niet gemeten.'; });
    const n = PROEVEN.filter(p => stand[p[0]]).length; $('uitslag-tel').textContent = n ? `Je hebt ${n} van de ${PROEVEN.length} proeven gedaan.` : 'Je hebt nog geen proeven gedaan. Wat je meet, verschijnt hier.'; $('wis').hidden = !n;
  }
  const bewaar = () => { try { localStorage.setItem(SLEUTEL, JSON.stringify(stand)); } catch (e) { /* zie boven */ } };
  $('wis').addEventListener('click', () => { stand = {}; bewaar(); teken(); });
  window.Uitslag = { zet(id, tekst) { stand[id] = tekst; bewaar(); teken(); } }; teken();
})();
