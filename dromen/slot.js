/* Gemeten, theorie of klopt niet? En wat de lezer onderweg heeft gedaan. */
(function () {
  'use strict';
  const { $, keuze } = window.Teken, B = window.Bewaar, N = ['Gemeten', 'Theorie', 'Klopt niet'], C = ['gemeten', 'theorie', 'fout'];
  const Q = [
    ['Je droomt alleen in de REM-slaap.', 2, 'Wie uit andere slaap wordt gewekt, vertelt gemiddeld in 43 procent van de gevallen ook iets.'],
    ['Een slaper kan een som beantwoorden zonder wakker te worden.', 0, 'Het is in vier laboratoria gelukt. Wel zelden: 29 van de 158 pogingen waren goed.'],
    ['Een tand verliezen in je droom kondigt een sterfgeval aan.', 2, 'Drie beroemde uitleggers gaven drie verschillende betekenissen. In een onderzoek onder 210 studenten hing zo’n droom vooral samen met gespannen kaken bij het wakker worden.'],
    ['We dromen om te oefenen met gevaar.', 1, 'Een serieus idee, maar niemand heeft aangetoond dat het oefenen helpt.'],
    ['Wie vaak dromen onthoudt, ligt ’s nachts langer wakker.', 0, 'Gemiddeld 30 minuten tegen 14 bij mensen die bijna nooit iets onthouden. Dat waren wel maar 36 mensen.'],
    ['Een droom duurt in het echt maar een paar tellen.', 2, 'Slapers die met hun ogen aangaven wanneer ze begonnen en klaar waren met tellen, deden er ongeveer even lang over als wakker, of iets langer.'],
    ['Een terugkerende nachtmerrie kun je overdag herschrijven.', 0, 'Het is de behandeling met het sterkste advies van Amerikaanse slaapartsen. Bij veel mensen neemt het aantal nachtmerries af, niet bij iedereen.']];
  const g = {};
  $('stellingen').innerHTML = Q.map((q, i) => `<div class="stelling"><p><b>${q[0]}</b></p><div class="rij" role="group" aria-label="Wat is dit?" id="st-${i}"></div><p class="na" id="sn-${i}" aria-live="polite" hidden></p></div>`).join('');
  Q.forEach((q, i) => keuze($('st-' + i), N, k => { if (g[i] === undefined) g[i] = k; const p = $('sn-' + i); p.hidden = false; p.innerHTML = `<span class="soort ${C[q[1]]}">${N[q[1]].toLowerCase()}</span> ${q[2]}`; if (Object.keys(g).length === Q.length) B.zet('slot', Q.filter((x, j) => x[1] === g[j]).length); }));
  const R = [['test', 'De droom van bovenaan', '#vergeten', v => `${v.vrij} scènes zonder hulp, ${v.goed} met de lijst erbij.`], ['thema', 'De bekende thema’s', '#stof', v => `Gemiddeld ${v} procentpunt ernaast.`], ['uitleg', 'De droomuitlegger', '#uitleg', v => `Je gaf hem een ${v} van de 5.`], ['oog', 'De slapers', '#praten', v => `${v} van de 5 oogsporen goed gelezen.`], ['slot', 'De zeven uitspraken', '#vast', v => `${v} van de 7 goed ingeschat.`]];
  const toon = () => { $('uitslag').innerHTML = R.map(([k, n, a, f]) => { const v = B.get(k); return `<li><b><a href="${a}">${n}</a></b><span${v === undefined ? ' class="leeg"' : ''}>${v === undefined ? 'Nog niet gedaan' : f(v)}</span></li>`; }).join(''); };
  addEventListener('gemeten', toon); toon(); $('wis').addEventListener('click', () => { B.wis(); $('wis').textContent = 'Gewist'; });
})();
