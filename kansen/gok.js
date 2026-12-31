/* Eerst gokken, dan kijken. Zes keer legt de lezer een schatting vast; onderaan staan ze naast de uitkomst.
   Zonder JavaScript blijft alles gewoon zichtbaar, want de pagina verbergt de antwoorden pas hier. */
(function () {
  'use strict';
  const { $, nl, pct, zet, lijn, vak, tekst, chip, INKT, BLAUW, ROOD, RAND, WIT } = T;
  const stenen = K.binMinstens(30, 9, 1 / 6);
  // buiten: meer dan 1 procentpunt ernaast bij 1.000 mensen, precies uitgerekend
  let mis = 0; for (let i = 0; i <= 1000; i++) if (Math.abs(i - 200) > 10) mis += K.bin(1000, i, 0.2);
  const VRAGEN = {
    reeks: { kort: 'Zes keer dezelfde kant in 100 worpen', uit: 100 * K.reeksKans(100, 6) },
    jarig: { kort: 'Een gedeelde verjaardag bij 23 mensen', uit: 100 * K.verjaardag(23) },
    test: { kort: 'Borstkanker na een doorverwijzing', uit: 32 },
    peil: { kort: 'Peiling zit er ruim een punt naast', uit: 100 * mis },
    worst: { kort: 'Extra darmkanker per 100 mensen', uit: 100 * (1 / 12 + 1 / 15) / 2 * 0.18, getal: true },
    zoek: { kort: 'Vals alarm bij 20 eerlijke dobbelstenen', uit: 100 * (1 - Math.pow(1 - stenen, 20)) }
  };
  const gokken = {};
  const eenheid = (v, n) => v.getal ? nl(n, n < 5 && n % 1 ? 1 : 0) : nl(n) + '%';

  function strook(b, v, gok) {
    const x = n => 14 + (b - 28) * n / 100, y = 40;
    let s = lijn(x(0), y, x(100), y, RAND, 6) + [0, 25, 50, 75, 100].map(n => tekst(x(n), y + 34, v.getal ? n : n + '%', { anker: n === 0 ? 'start' : n === 100 ? 'end' : 'middle', maat: 14 })).join('');
    if (gok !== undefined) s += lijn(x(gok), y, x(v.uit), y, INKT, 3) + chip(x(gok), y, 11, 'blauw');
    return s + chip(x(v.uit), y, 11, 'rood');
  }
  function open(naam, scroll) {
    const na = document.querySelector(`[data-na="${naam}"]`); na.hidden = false;
    const blok = document.querySelector(`[data-gok="${naam}"]`), v = VRAGEN[naam], g = gokken[naam];
    blok.querySelector('.inleg').hidden = true;
    const uit = blok.querySelector('.uitkomst'); uit.hidden = false;
    const verschil = g === undefined ? 0 : Math.round(g - v.uit);
    blok.querySelector('.zin').innerHTML = `<span class="munt rood"></span>Uitkomst: <b>${eenheid(v, v.getal ? v.uit : Math.round(v.uit))}</b>.` + (g === undefined ? '' : ` <span class="munt blauw"></span>Jouw gok: <b>${eenheid(v, g)}</b>. ` + (Math.abs(g - v.uit) <= (v.getal ? 1 : 5) ? 'Dat is dichtbij.' : `Dat is ${Math.abs(verschil)}${v.getal ? '' : ' procentpunt'} te ${verschil > 0 ? 'hoog' : 'laag'}.`));
    zet('strook-' + naam, b => ({ h: 88, s: strook(b, v, g) }));
    dispatchEvent(new Event('resize')); slot();
    if (scroll) blok.querySelector('.zin').focus({ preventScroll: true });
  }
  document.querySelectorAll('[data-gok]').forEach(blok => {
    const naam = blok.dataset.gok, v = VRAGEN[naam];
    document.querySelector(`[data-na="${naam}"]`).hidden = true;
    blok.insertAdjacentHTML('beforeend', `<div class="inleg"><label for="gok-${naam}">Jouw gok <output id="o-gok-${naam}" for="gok-${naam}"></output></label><input type="range" class="blauw" id="gok-${naam}" min="0" max="100" value="50">
      <div class="kies"><button type="button" class="hoofd">Leg mijn gok vast</button><button type="button" class="stil">Toon het zonder te gokken</button></div></div>
      <div class="uitkomst" hidden><svg id="strook-${naam}" role="img" aria-label="Schaal van 0 tot 100 met de uitkomst en jouw gok"></svg><p class="zin" tabindex="-1"></p></div>`);
    const s = T.schuif('gok-' + naam, n => v.getal ? nl(n) + ' van de 100' : n + '%', () => {});
    const [vast, zonder] = blok.querySelectorAll('.inleg button');
    vast.addEventListener('click', () => { gokken[naam] = s.v; open(naam, true); });
    zonder.addEventListener('click', () => open(naam, true));
  });
  $('sla-over').hidden = false;
  $('sla-over').addEventListener('click', () => { Object.keys(VRAGEN).forEach(n => { if (document.querySelector(`[data-na="${n}"]`).hidden) open(n); }); $('sla-over').hidden = true; });

  // het slot: alle gokken naast de uitkomsten
  let tekenSlot = null;
  function slot() {
    const namen = Object.keys(VRAGEN), klaar = namen.filter(n => gokken[n] !== undefined);
    if (tekenSlot) tekenSlot();
    const t = $('slot-tekst');
    if (!klaar.length) { t.textContent = 'Je hebt nog niets gegokt. De rode fiches zijn de uitkomsten; jouw gokken komen er in blauw naast.'; return; }
    const af = n => gokken[n] - VRAGEN[n].uit, gem = klaar.reduce((s, n) => s + Math.abs(af(n)), 0) / klaar.length;
    const laag = klaar.filter(n => af(n) < -5 && ['reeks', 'jarig', 'peil', 'zoek'].includes(n)).length, hoog = klaar.filter(n => af(n) > (VRAGEN[n].getal ? 1 : 5) && ['test', 'worst'].includes(n)).length;
    t.textContent = `Je zat er bij ${klaar.length === 1 ? 'één gok' : klaar.length + ' gokken'} gemiddeld ${nl(gem)} punten naast.` +
      (laag >= 2 ? ` Bij ${laag} vragen over toeval gokte je te laag: het aantal kansen was groter dan het voelde.` : '') +
      (hoog ? ` ${hoog === 2 ? 'Bij de test en de worst' : af('test') > 5 ? 'Bij de test' : 'Bij de worst'} gokte je te hoog: de ziekte komt vooraf bij weinig mensen voor, en dat stond niet in de vraag.` : '') +
      (laag < 2 && !hoog ? ' Een vaste richting zit er niet in.' : '');
  }
  tekenSlot = zet('slot-plaat', b => {
    const smal = b < 640, links = smal ? 16 : 330, rij = smal ? 72 : 50, x = n => links + 12 + (b - links - 34) * n / 100, h = Object.keys(VRAGEN).length * rij + 48;
    let s = [0, 25, 50, 75, 100].map(n => lijn(x(n), 16, x(n), h - 32, RAND, 1) + tekst(x(n), h - 12, n, { anker: 'middle', maat: 14 })).join('');
    Object.entries(VRAGEN).forEach(([n, v], i) => {
      const y = 38 + i * rij + (smal ? 26 : 0), g = gokken[n];
      s += (smal ? vak(12, y - 34, Helder.wijd(v.kort) * 15 + 8, 20, T.LAKEN) : '') + tekst(16, smal ? y - 19 : y + 5, v.kort, { maat: 15 }) + lijn(x(0), y, x(100), y, RAND, 3);
      if (g !== undefined) s += lijn(x(g), y, x(v.uit), y, INKT, 3) + chip(x(g), y, 10, 'blauw');
      s += chip(x(v.uit), y, 10, 'rood');
    });
    return { h, s };
  });
  slot();
  window.Gok = { VRAGEN, gokken };
})();
