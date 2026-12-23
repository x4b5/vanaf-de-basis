/* Tekent de plaat bovenaan: links het huis om 13 uur, rechts hetzelfde huis om 21 uur, met het stroomnet en een batterij ertussen. */
(function () {
  'use strict';
  const { bordje, wijd, reeks } = window.Helder, { KLEUR, pad, vak, strook, knip, zon, maan, ster, wolk, huis, mast } = window.Papier;
  const GROND = 420, H = 560, KABEL = 468;
  const NAMEN = ['Zonnepanelen', 'Wasmachine', 'Stroomnet', 'Batterij', 'Fornuis'];
  // Op een telefoon staan de huizen dichter bij elkaar.
  const RUIM = { b: 1180, dag: 130, avond: 830, mast: 514, accu: 660 }, SMAL = { b: 700, dag: 16, avond: 434, mast: 318, accu: 378 };

  /* Gevuld met groen als de stroom er nu doorheen gaat. */
  const accu = (x, vol) => knip(vak(x - 11, GROND - 118, 22, 12, KLEUR.staal, 3) + vak(x - 28, GROND - 108, 56, 106, '#fff', 8)) + vak(x - 20, GROND - 99, 40, 88, '#dbe7e3', 4) +
    (vol ? vak(x - 20, GROND - 80, 40, 69, KLEUR.eigen, 4) : '') + reeks(3, i => vak(x - 20, GROND - 79 + i * 22, 40, 3, '#fff')) + pad(`M${x + 5} ${GROND - 78}l-15 29h10l-4 22l15 -30h-10Z`, vol ? '#fff' : '#9fb3ad');

  /* Elke weg bestaat uit een stuk overdag en een stuk 's avonds. */
  function routes(S) {
    const dak = `M${S.dag + 74} 176`, terug = `H${S.avond + 191}V408`;
    // door de vloer van de zolder naar de muur, en daarlangs de grond in
    const heen = `${dak}V240H${S.dag + 7}V${KABEL}`;
    const net = [`${heen}H${S.mast}V290`, `M${S.mast} 290V${KABEL}${terug}`];
    return { meteen: [`${dak}V350`], salderen: net, winkel: net, batterij: [`${heen}H${S.accu}V406`, `M${S.accu} 406V${KABEL}${terug}`] };
  }
  const SOORT = { meteen: ['zon'], salderen: ['zon', 'zon'], winkel: ['zon', 'net'], batterij: ['zon', 'eigen'] };

  const rustig = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reizend = (d, duur) => rustig.matches ? '' : `<g class="kwh"><rect x="-26" y="-14" width="52" height="28" rx="8"/><text text-anchor="middle" dy=".35em">kWh</text><animateMotion dur="${duur}s" repeatCount="indefinite" path="${d}"/></g>`;
  /* nog geen weg gekozen: de kWh wacht op het dak */
  const wachtend = (x, y, maat) => knip(`<circle cx="${x}" cy="${y - 40}" r="${maat * 1.9}" fill="#fff"/>` + pad(`M${x - 10} ${y - 40 + maat * 1.7}h20l-10 16Z`, '#fff')) + `<text x="${x}" y="${y - 40}" dy=".35em" text-anchor="middle" style="font-size:${maat}px;font-weight:600">1 kWh</text>`;
  /* een kaartje onder de kabel met wat er onderweg gebeurt */
  function kaartje(x, tekst, maat) {
    const b = wijd(tekst, 600) * maat + maat * 1.4;
    return knip(vak(x - b / 2, 494, b, maat * 1.8, '#fff', 7)) + `<text x="${x}" y="${494 + maat * 0.9}" dy=".35em" text-anchor="middle" style="font-size:${maat}px;font-weight:600">${tekst}</text>`;
  }

  /* weg: naam van de weg, of leeg zolang er niets gekozen is; kaartjes: tekst onder het eerste en tweede stuk; gekozen: welk cijfer is aangeklikt */
  window.tekenBrug = function (svg, { weg, kaartjes, gekozen }) {
    if (!svg.clientWidth) return; // de opmaak is nog niet binnen
    const breed = svg.clientWidth, S = breed > 700 ? RUIM : SMAL, ruim = S === RUIM, maat = Math.max(17, 15 * S.b / breed), B = S.b, m = B / 2 + (ruim ? 0 : 4);
    const r = weg ? routes(S)[weg] : [], zx = ruim ? 420 : 250;
    const L = (n, x, y, naar, links) => bordje({ n, x, y, naar, maat, links, naam: ruim ? NAMEN[n - 1] : '', aan: gekozen === n });
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`);
    svg.innerHTML = vak(0, 0, B, H, KLEUR.dag) + zon(zx, 84, ruim ? 42 : 36) + (ruim ? wolk(30, 70, 1.05) : '') +
      // de avond is een blauw vel dat over de dag heen ligt
      knip(pad(`M${m + 14} -9Q${m - 26} 110 ${m + 6} 220T${m} ${GROND + 9}H${B + 9}V-9Z`, KLEUR.schemer)) + knip(pad(`M${m + 50} -9Q${m + 8} 110 ${m + 42} 220T${m + 34} ${GROND + 9}H${B + 9}V-9Z`, KLEUR.nacht)) +
      maan(B - 58, 74, 28) + [[0.1, 60, 9], [0.24, 130, 7], [0.36, 44, 8], [0.5, 90, 6], [0.66, 38, 9], [0.95, 190, 7]].map(([a, y, k]) => ster(m + 50 + a * (B - m - 60), y, k)).join('') +
      knip(pad(`M0 390Q${B * 0.2} 352 ${B * 0.42} 392T${B} 376V${H}H0Z`, KLEUR.gras)) + knip(vak(-9, GROND, B + 18, H, KLEUR.aarde)) + pad(`M0 536Q${B * 0.3} 520 ${B * 0.6} 538T${B} 530V${H}H0Z`, '#dcb581') +
      mast(S.mast, GROND) + huis(S.dag, GROND, 'dag') + huis(S.avond, GROND, 'avond') + accu(S.accu, weg === 'batterij') +
      r.map((d, i) => `<path class="baan" d="${d}"/><path class="stroom ${SOORT[weg][i]}" d="${d}"/>`).join('') +
      (!weg ? wachtend(S.dag + (ruim ? 74 : 116), ruim ? 150 : 126, maat) : weg === 'winkel' ? r.map(d => reizend(d, 4)).join('') : reizend(r[0] + (r[1] || '').replace(/^M\S+ \S+?(?=V)/, ''), r[1] ? 6 : 3)) +
      kaartjes.map((t, i) => t ? kaartje(i ? (S.accu + S.avond + 191) / 2 : (S.dag + S.mast) / 2, t, maat) : '').join('') +
      (ruim ? L(1, S.dag + 20, 146, [S.dag + 40, 178], true) + L(2, S.dag + 100, 306, [S.dag + 78, 346]) + L(3, S.mast - 40, 96, [S.mast, 122]) + L(4, S.accu - 22, 262, [S.accu, 304]) + L(5, S.avond + 58, 300, [S.avond + 174, 338])
        : L(1, S.dag + 24, 120, [S.dag + 48, 172]) + L(2, S.dag + 126, 330, [S.dag + 84, 360]) + L(3, S.mast, 84, [S.mast, 122]) + L(4, S.accu + 2, 256, [S.accu, 304]) + L(5, S.avond + 118, 336, [S.avond + 164, 368]));
  };
})();
