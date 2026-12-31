/* Duwtjes: het vinkje dat al aanstond, het donorregister, en raden hoeveel een duwtje oplevert. */
(function () {
  'use strict';
  const { $, INK, JIJ, REKEN, ANDER, WINST, BLEEK, GRIJS, WIT, svg, zeg, stip, balk, opnieuw, keuze, balken } = window.Teken;
  const vink = $('vink'), bij = () => { $('vink-uit').textContent = vink.checked ? 'Het staat nog aan. Misschien wilde je dat, of misschien heb je het vakje niet gezien. Aan het vinkje alleen kan niemand zien welke van de twee het was.' : 'Je hebt het uitgezet. Daarmee hoor je bij de mensen die wel even naar de standaard kijken.'; }; vink.addEventListener('change', bij); bij();

  const V = [['Je bent geen donor, tenzij je je aanmeldt', 42], ['Je bent donor, tenzij je je afmeldt', 82], ['Er staat niets ingevuld, je moet zelf kiezen', 79]]; let gezien = new Set();
  const kies = keuze($('donor-keus'), V.map(v => v[0]), i => { gezien.add(i); $('donor-tekst').textContent = [`Met dit formulier werd 42% van de mensen donor.`, 'Een andere groep kreeg dezelfde vraag, maar met een andere standaard: daar werd 82% donor.', 'Zonder standaard koos 79% ervoor om donor te zijn. Dat is bijna evenveel als bij het formulier waarop je je moet afmelden.'][i]; staaf(); });
  const staaf = opnieuw(() => balken($('p-donor'), V.map(([n, p], i) => [['Aanmelden', 'Afmelden', 'Zelf kiezen'][i], gezien.has(i) ? p : 0, ANDER, gezien.has(i) ? p + '%' : '?']), 100)); void kies;

  opnieuw(() => { // het donorregister op 1 januari 2026
    const el = $('p-register'), b = svg(el, 106), D = [['ja', 34, WINST, WIT], ['geen bezwaar', 24.5, '#a8dcc0', INK], ['een ander beslist', 11, BLEEK, INK], ['nee', 30.5, '#3d5963', WIT]]; let x = 0;
    el.innerHTML = D.map(([n, p, k, t], i) => { const br = b * p / 100, s = balk(x, 30, br - 2, 44, k, 3) + zeg(['34%', '25%', '11%', '31%'][i], x + br / 2, 58, { anker: 'middle', vet: true, maat: b < 420 ? 15 : 18, kleur: t }) + zeg(n, x + br / 2, i === 2 ? 98 : 20, { anker: 'middle', maat: 15 }); x += br; return s; }).join('') ;
  });

  // honderd mensen: hoeveel erbij door een duwtje?
  const el = $('p-honderd'), O = [0, 1, 3, 9, 20]; let gok = null;
  const punten = opnieuw(() => {
    const breed = Math.round(el.getBoundingClientRect().width) || 700, per = 25, w = breed / per, r = Math.min(11, w * .38), h = Math.min(30, w), blok = 30 + 4 * h + 22, b = svg(el, gok === null ? blok - 16 : 2 * blok - 16), rij = (y0, basis, extra, kleur) => { let s = ''; for (let i = 0; i < 100; i++) s += stip((i % per + .5) * w, y0 + Math.floor(i / per) * h + r, r, i < basis ? '#5e7a84' : i < basis + extra ? kleur : BLEEK, i >= basis && i < basis + extra ? INK : 'none', 2); return s; };
    el.innerHTML = gok === null ? zeg('Zonder duwtje doen er 17 mee', 0, 18, { vet: true }) + rij(30, 17, 0, JIJ) : zeg(`Jouw schatting: ${gok} erbij`, 0, 18, { vet: true }) + rij(30, 17, gok, JIJ) + zeg('Alle proeven van twee duwteams: 1 à 2 erbij', 0, blok + 18, { vet: true }) + rij(blok + 30, 17, 1, ANDER);
  });
  keuze($('honderd-keus'), O.map(o => o === 0 ? 'Niemand' : `${o} erbij`), i => { gok = O[i]; punten(); $('honderd-tekst').textContent = 'Het gemiddelde was 1,4 erbij, over 126 proeven met samen 23 miljoen mensen. In vaktijdschriften stond gemiddeld 8,7.' + (gok >= 9 ? ' Je schatting past bij wat er gepubliceerd werd.' : gok >= 1 && gok <= 3 ? ' Je schatting zit dicht bij wat er echt uitkwam.' : ''); window.Bewaar.zet('duwtje', gok); });
})();
