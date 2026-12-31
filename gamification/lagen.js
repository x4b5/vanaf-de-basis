/* Zes voorbeelden: haal het spel eraf en kijk wat er overblijft. Goud is het spel, blauw is wat het echt doet. */
(function () {
  'use strict';
  const { $, GOUD, BLAUW, INKT, WIT, BLEEK, RAND, ROOD, reeks, vak, rond, lijn, tekst, ster, zegel, pop, zet } = G;
  // tekening op een vlak van 100 bij 100, het midden op (0, 0)
  const beker = `<path d="M-26 -22h44v34q0 14-14 14h-16q-14 0-14-14z" fill="${WIT}" stroke="${INKT}" stroke-width="3"/><path d="M18 -12h8q9 0 9 11t-9 11h-8" fill="none" stroke="${INKT}" stroke-width="3"/><path d="M-14 -30q-5-6 0-12M0 -30q-5-6 0-12" fill="none" stroke="${INKT}" stroke-width="3" stroke-linecap="round"/>`;
  const IETS = {
    koffie: { naam: 'Spaarkaart van de koffiebar', wat: 'Bij elke kop koffie krijg je een stempel. Na tien stempels krijg je een kop gratis.', goed: 'laag', kern: beker, rest: 'Koffie', uitleg: 'Gamification. De koffie smaakt zonder kaart hetzelfde. De stempels sturen alleen wáár je je koffie koopt.' },
    taal: { naam: 'Taalapp met punten en dagreeksen', wat: 'Korte oefeningen, met punten, een ranglijst en een teller van dagen op rij.', goed: 'laag', kern: `<path d="M-36 -26h48v32h-26l-12 12v-12h-10z" fill="${WIT}" stroke="${INKT}" stroke-width="3" stroke-linejoin="round"/><path d="M36 -8v30h-8v10l-10-10h-22" fill="none" stroke="${INKT}" stroke-width="3" stroke-linejoin="round"/><text x="-12" y="-4" text-anchor="middle" style="font-size:17px;font-weight:600">¿?</text>`, rest: 'Oefeningen', uitleg: 'Gamification. Haal de punten en de dagreeks weg en je houdt een schrift met oefeningen over. Of je leert, hangt van die oefeningen af.' },
    vlucht: { naam: 'Vluchtsimulator voor piloten', wat: 'Een nagebouwde cockpit die reageert als het echte toestel.', goed: 'geen', kern: `<path d="M-38 24q0-46 38-46t38 46z" fill="${WIT}" stroke="${INKT}" stroke-width="3"/><path d="M-26 2h52" stroke="${INKT}" stroke-width="3"/>${rond(-14, 13, 7, BLAUW)}${rond(6, 13, 7, BLAUW)}${rond(24, 13, 5, BLAUW)}<path d="M0 -4l-14 4h28z" fill="${INKT}"/>`, rest: 'Nagebootst vliegen', uitleg: 'Geen van beide, strikt genomen. Er valt niets te winnen: het is een simulatie. Zet er een opdracht, een tegenstander en een eindstand bij en het wordt een serious game. De grens is vaag.' },
    krieg: { naam: 'Kriegsspiel, Pruisen, 1824', wat: 'Officieren verplaatsen troepen over een kaart. Een scheidsrechter en dobbelstenen beslissen.', goed: 'spel', kern: `${vak(-38, -26, 76, 52, WIT, 3, `stroke="${INKT}" stroke-width="3"`)}<path d="M-36 6q24-22 40-4t32-12" fill="none" stroke="${RAND}" stroke-width="5"/>${vak(-26, -16, 18, 8, BLAUW)}${vak(-22, 14, 18, 8, BLAUW)}${vak(12, -18, 18, 8, ROOD)}${vak(14, 8, 18, 8, ROOD)}`, rest: 'Niets', heel: true, uitleg: 'Een serious game. Zonder spel is er geen les: de les zit in het kiezen, het wachten op bericht en het verliezen.' },
    foldit: { naam: 'Foldit, eiwitten vouwen', wat: 'Een puzzel waarin je een eiwit, een lange keten in het lichaam, opvouwt tot de vorm waarin het het stevigst in elkaar zit. Wetenschappers gebruiken de oplossingen.', goed: 'spel', kern: `<path d="M-34 14c4-40 20-40 22-14s16 30 20 2 18-30 26-6" fill="none" stroke="${BLAUW}" stroke-width="8" stroke-linecap="round"/>${rond(-34, 14, 6, INKT)}${rond(34, -4, 6, INKT)}`, rest: 'Niets', heel: true, uitleg: 'Een serious game. Het vouwen zelf ís het spel, en de uitkomst telt buiten het spel. In 2011 vonden spelers in drie weken een bruikbaar model van een eiwit van een aan hiv verwant virus, waar onderzoekers al meer dan tien jaar op vastliepen.' },
    leger: { naam: 'America’s Army, 2002', wat: 'Een gratis schietspel, gemaakt door het Amerikaanse leger.', goed: 'spel', kern: `${vak(-38, -26, 76, 46, INKT, 5)}${vak(-33, -21, 66, 36, WIT, 2)}${rond(0, -3, 12, 'none', `stroke="${ROOD}" stroke-width="3"`)}${lijn(0, -20, 0, 14, ROOD, 2.5)}${lijn(-17, -3, 17, -3, ROOD, 2.5)}${vak(-14, 20, 28, 7, INKT)}`, rest: 'Niets', heel: true, uitleg: 'Een serious game, en meteen de lastigste. ‘Serious’ betekent alleen dat er een doel achter zit. Hier was dat doel: soldaten werven. Dat was nuttig voor het leger, maar daarom nog niet voor de speler.' }
  };
  const rij = Object.keys(IETS); let nu = 0, gekozen = null, goed = 0, gedaan = 0;
  const teken = zet('laagplaat', b => {
    const d = IETS[rij[nu]], h = 230, k = Math.min(1.5, b / 330), open = gekozen !== null, uit = open && !d.heel, weg = open && d.heel;
    const xk = open ? b * 0.28 : b / 2, xs = b * 0.72, Z = 100 * k;
    const spel = (x, y) => zegel(x - Z / 2 - 14, y - Z / 2 - 4, Z + 28, Z + 8, GOUD);
    let s = '';
    if (!open) s += spel(b / 2, 116) + `<g transform="translate(${b / 2} 116) scale(${k})">${d.kern}</g>`;
    else {
      s += tekst(xk, 30, 'Zonder spel', { anker: 'middle', vet: true }) + tekst(xs, 30, d.goed === 'geen' ? 'Het spel' : weg ? 'Het spel is het geheel' : 'De spellaag', { anker: 'middle', vet: true });
      if (weg) s += vak(xk - Z / 2 - 8, 120 - Z / 2, Z + 16, Z, 'none', 8, `stroke="${RAND}" stroke-width="2.5" stroke-dasharray="7 7"`) + spel(xs, 120) + `<g transform="translate(${xs} 120) scale(${k})">${d.kern}</g>`;
      else s += `<g transform="translate(${xk} 120) scale(${k})">${d.kern}</g>` + (d.goed === 'geen' ? vak(xs - Z / 2 - 8, 120 - Z / 2, Z + 16, Z, 'none', 8, `stroke="${RAND}" stroke-width="2.5" stroke-dasharray="7 7"`) : spel(xs, 120) + ster(xs, 120, Z * 0.34, WIT));
      s += tekst(xk, 212, d.rest, { anker: 'middle', maat: 16 });
    }
    return { h, s };
  });
  function toon() {
    const d = IETS[rij[nu]]; gekozen = null;
    $('laag-nr').textContent = `${nu + 1} van ${rij.length}`; $('laag-naam').textContent = d.naam; $('laag-wat').textContent = d.wat;
    $('laag-tekst').textContent = 'Is dit gamification, een serious game of geen van beide? Bedenk wat er overblijft zonder het spel.'; $('laag-verder').hidden = true;
    document.querySelectorAll('[data-laag]').forEach(k => { k.disabled = false; k.setAttribute('aria-pressed', false); }); teken();
  }
  document.querySelectorAll('[data-laag]').forEach(k => k.addEventListener('click', () => {
    const d = IETS[rij[nu]]; gekozen = k.dataset.laag; gedaan++; if (gekozen === d.goed) goed++;
    document.querySelectorAll('[data-laag]').forEach(q => { q.disabled = true; q.setAttribute('aria-pressed', q === k); });
    $('laag-tekst').textContent = d.uitleg + (nu === rij.length - 1 ? ` Je deelde er ${goed} van de ${gedaan} in zoals wij.` : '');
    const v = $('laag-verder'); v.hidden = false; v.textContent = nu === rij.length - 1 ? 'Opnieuw' : 'Volgende'; teken(); v.focus({ preventScroll: true });
  }));
  $('laag-verder').addEventListener('click', () => { nu = (nu + 1) % rij.length; if (!nu) goed = gedaan = 0; toon(); });
  toon();
})();
