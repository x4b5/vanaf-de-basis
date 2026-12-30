/* Volhouden: druk bij elk cijfer, behalve bij de 3. Naar Robertson e.a. (1997), ingekort tot 72 cijfers. */
(function () {
  'use strict';
  const { $, INK, GROEN, zeg, lijn, stip, svg, opnieuw, schud, pauze, keuze } = window.Teken, M = window.Model;
  const scherm = $('dwaal-scherm'), tekst = $('dwaal-tekst'), start = $('dwaal-start'), knop = $('dwaal-druk'); let nu = null, bezig = false;
  const druk = () => { if (nu && nu.rt === null) nu.rt = performance.now() - nu.t0; };
  knop.addEventListener('pointerdown', druk); knop.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); druk(); } });
  function volgorde() { let r; do r = schud([...Array(8).fill(3), ...Array.from({ length: 64 }, (_, i) => [1, 2, 4, 5, 6, 7, 8, 9][i % 8])]); while (r.slice(0, 5).includes(3) || r.some((c, i) => c === 3 && r[i + 1] === 3)); return r; }
  start.addEventListener('click', async () => {
    bezig = true; start.disabled = true; knop.disabled = false; knop.focus({ preventScroll: true }); $('dwaal-vraag').innerHTML = ''; tekst.textContent = 'Druk bij elk cijfer zo snel als je kunt, maar niet bij de 3.'; const log = []; await pauze(1200);
    for (const c of volgorde()) { nu = { c, rt: null, t0: performance.now() }; scherm.textContent = c; scherm.style.fontSize = `${[2.6, 3.4, 4.4, 5.2][Math.floor(Math.random() * 4)]}rem`; await pauze(250); scherm.textContent = '⊗'; scherm.style.fontSize = '4rem'; await pauze(900); log.push([c, nu.rt === null ? null : Math.round(nu.rt)]); }
    nu = null; scherm.textContent = ''; bezig = false; start.disabled = false; knop.disabled = true; start.textContent = 'Nog een keer';
    const mis = log.filter(l => l[0] === 3 && l[1] !== null).length, over = log.filter(l => l[0] !== 3 && l[1] === null).length;
    tekst.textContent = `Je drukte ${mis} van de 8 keer bij een 3${over ? `, en liet ${over} gewone cijfers voorbijgaan` : ''}.`; window.Bewaar.zet('dwaal', { mis, over, log });
    $('dwaal-vraag').innerHTML = '<p><b>Waar was je met je gedachten?</b></p><div class="rij"></div>'; keuze($('dwaal-vraag').lastChild, ['De hele tijd bij de cijfers', 'Een paar keer ergens anders', 'Vaak ergens anders'], i => { const v = window.Bewaar.get('dwaal'); window.Bewaar.zet('dwaal', { ...v, weg: i }); tekst.textContent = i ? 'Dat heeft bijna iedereen, ook in anderhalve minuut. Je merkte het waarschijnlijk pas toen je weer terug was.' : 'Knap, of je hebt het niet gemerkt. Afdwalen valt meestal pas op als het voorbij is.'; });
    uit();
  });
  const uit = () => { const g = $('p-dwaal'), v = window.Bewaar.get('dwaal'), b = svg(g, 170), x = i => 40 + i / 71 * (b - 56), y = t => 136 - Math.min(1000, t) / 1000 * 116; g.innerHTML = [0, 500, 1000].map(t => lijn(`M40 ${y(t)}H${b - 12}`, '#d9d6e4', 1.5) + zeg(t / 1000 === .5 ? '0,5 s' : `${t / 1000} s`, 34, y(t) + 5, { anker: 'end', maat: 13 })).join('') + (v ? v.log.map(([c, rt], i) => c === 3 ? (rt === null ? stip(x(i), 146, 5, GROEN, INK, 2) : lijn(`M${x(i) - 6} 140l12 12m0 -12l-12 12`, '#c2187a', 4)) : rt === null ? '' : stip(x(i), y(rt), 3.4, INK)).join('') : zeg('Hier komt elke druk als een stip', b / 2, 80, { anker: 'middle' })); };
  opnieuw(uit);
})();
