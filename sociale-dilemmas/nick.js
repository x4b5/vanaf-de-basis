/* Golden Balls: een pot van 13.600 pond. In een gewoon spel hangt alles af van de kans dat de ander deelt.
   Na de zin van Nick staat vast dat hij steelt; dan telt alleen nog de kans dat hij achteraf de helft geeft. */
(function () {
  'use strict';
  const { K, $, nl, vak, tekst, doek, schuif, opnieuw } = T, POT = 13600; let nick = false;
  const s = schuif('nick-kans', v => nl(v) + '%', teken);
  function teken() {
    const p = s.v / 100, d = p * POT / 2, r = nick ? 0 : p * POT;
    $('nick-vraag').textContent = nick ? 'Hoeveel kans geef je Nick dat hij achteraf echt de helft geeft?' : 'Hoeveel kans dat de ander deelt?';
    const el = $('p-nick'), b = Math.round(el.getBoundingClientRect().width) || 600; el.setAttribute('viewBox', `0 0 ${b} 176`); el.style.aspectRatio = `${b} / 176`; el.style.height = 'auto';
    const w = b - 100, rij = (y, naam, v, kl) => tekst(0, y, naam, { aan: 'start', vet: 600 }) + vak(0, y + 10, w, 34, K.bleek, 4) + vak(0, y + 10, Math.max(v ? 3 : 0, w * v / POT), 34, kl, 4) + tekst(b, y + 34, '£ ' + nl(Math.round(v)), { aan: 'end', vet: 600, maat: 18 });
    el.innerHTML = rij(22, 'Als jij deelt', d, K.blauw) + rij(108, 'Als jij steelt', r, K.rood);
    $('nick-tekst').textContent = nick
      ? (p === 0 ? 'Geloof je hem voor geen cent, dan is het nul tegen nul. Delen kost je dus nooit iets.' : 'Nick steelt toch. Steel jij ook, dan is er zeker niets. Alleen delen geeft nog een kans. De verleiding is weg.')
      : (p === 0 ? 'Deelt de ander nooit, dan krijg je hoe dan ook niets.' : 'Stelen levert altijd twee keer zoveel op als delen, hoe eerlijk de ander ook is. Daar zit de val.');
  }
  document.querySelectorAll('[data-nick]').forEach(k => k.addEventListener('click', () => { nick = k.dataset.nick === 'nick'; document.querySelectorAll('[data-nick]').forEach(q => q.setAttribute('aria-pressed', q === k)); teken(); }));
  opnieuw(teken);
})();
