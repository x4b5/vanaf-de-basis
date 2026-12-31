/* Golden Balls: een pot van 13.600 pond. In een gewoon spel hangt alles af van de kans dat de ander deelt.
   Na de zin van Nick staat vast dat hij steelt; dan telt alleen nog de kans dat hij achteraf de helft geeft. */
(function () {
  'use strict';
  const { K, $, nl, vak, tekst, doek, schuif, opnieuw, staaf, gleuf } = T, POT = 13600; let nick = false;
  const s = schuif('nick-kans', v => nl(v) + '%', teken);
  function teken() {
    const p = s.v / 100, d = p * POT / 2, r = nick ? 0 : p * POT;
    $('nick-vraag').textContent = nick ? 'Hoe groot is volgens jou de kans dat Nick je achteraf de helft geeft?' : 'Hoe groot is volgens jou de kans dat de ander deelt?';
    const el = $('p-nick'), b = Math.round(el.getBoundingClientRect().width) || 600; el.setAttribute('viewBox', `0 0 ${b} 176`); el.style.aspectRatio = `${b} / 176`; el.style.height = 'auto';
    const w = b - 100, rij = (y, naam, v, kl) => tekst(0, y, naam, { aan: 'start', vet: 600 }) + gleuf(0, y + 10, w, 32) + staaf(0, y + 10, Math.max(v ? 3 : 0, w * v / POT), 32, kl) + tekst(b, y + 34, '£ ' + nl(Math.round(v)), { aan: 'end', vet: 600, maat: 18 });
    el.innerHTML = rij(22, 'Als jij deelt', d, K.blauw) + rij(108, 'Als jij steelt', r, K.rood);
    $('nick-tekst').textContent = nick
      ? (p === 0 ? 'Geloof je Nick helemaal niet, dan leveren delen en stelen allebei niets op. Delen kost je dus ook dan niets.' : 'Nick zegt dat hij zeker steelt. Steel jij ook, dan krijgen jullie allebei niets. Alleen als jij deelt, heb je nog kans op geld. Stelen is dus niet meer verleidelijk.')
      : (p === 0 ? 'Deelt de ander nooit, dan krijg je hoe dan ook niets.' : 'Stelen levert jou gemiddeld twee keer zoveel op als delen, hoe groot je de kans ook maakt. Maar denkt de ander net zo, dan stelen jullie allebei en krijgt niemand iets.');
  }
  document.querySelectorAll('[data-nick]').forEach(k => k.addEventListener('click', () => { nick = k.dataset.nick === 'nick'; document.querySelectorAll('[data-nick]').forEach(q => q.setAttribute('aria-pressed', q === k)); teken(); }));
  opnieuw(teken);
})();
