/* Tekent de plaat bovenaan: links het huis om 13 uur, rechts hetzelfde huis om 21 uur, met het stroomnet en een batterij ertussen. */
(function () {
  'use strict';
  const { pad, vak, rond, doos, label } = window.Plaat, { kamer, raam, hanglamp, mast, lucht } = window.Huisraad;
  const GROND = 420, H = 560, KABEL = 468;
  const P = 'var(--papier)', LICHT = 'url(#ets-licht)', HALF = 'url(#ets-half)', DIEP = 'url(#ets-diep)', STEEN = 'url(#ets-steen)';
  // Op een telefoon staan de huizen dichter bij elkaar.
  const RUIM = { b: 1180, dag: 110, avond: 820, mast: 530, accu: 625 }, SMAL = { b: 700, dag: 14, avond: 436, mast: 312, accu: 368 };

  function huis(x, avond) {
    let s = `<g transform="translate(${x})">` + pad(`M-6 ${GROND + 6}H16V${GROND + 32}H-6ZM234 ${GROND + 6}H256V${GROND + 32}H234Z`, STEEN, 1.5);
    s += pad('M125 128L250 236H0Z', P, 1.2) + [0, 1, 2].map(i => pad(`M${50 + i * 24} 232V${198 - i * 21}M${200 - i * 24} 232V${198 - i * 21}`, 'none', 0.8)).join('');
    s += kamer(12, 246, 226, 170) + vak(0, 236, 12, GROND - 236, STEEN, 1.8) + vak(238, 236, 12, GROND - 236, STEEN, 1.8) + vak(0, 236, 250, 10, P, 1.6) + vak(-6, GROND - 6, 262, 12, 'url(#ets-zand)', 1.8);
    s += pad('M-24 244L125 114L274 244L264 254L125 132L-14 254Z', HALF, 1.8);
    s += '<g transform="translate(-8 218) rotate(-41.1)">' + [0, 1, 2].map(i => pad(`M${6 + i * 52} 0v9M${40 + i * 52} 0v9`, 'none', 2) + vak(i * 52, -11, 48, 12, avond ? DIEP : 'url(#ets-accent)', 1.8) + pad(`M${i * 52 + 16} -11v12M${i * 52 + 32} -11v12`, 'none', 1.5)).join('') + '</g>';
    s += raam(66, 282, 40, 38) + hanglamp(150, 256);
    if (avond) s += pad([-26, -13, 0, 13, 26].map(d => `M${150 + d * 0.5} 292L${150 + d} ${312 - Math.abs(d) * 0.3}`).join(''), 'none', 1.8);
    // wasmachine links, fornuis met pan rechts
    s += doos(40, 354, 42, 46, 14) + rond(61, 381, 14, HALF, 1.8) + rond(61, 381, 8.5, P, 1.1) + pad('M40 363h42M45 359h12', 'none', 1);
    s += doos(160, 362, 48, 38, 14) + vak(167, 374, 34, 20, DIEP) + pad('M167 370h34', 'none', 2);
    if (avond) s += pad('M170 353h28v-12h-28ZM198 344h13', HALF, 1.4) + pad('M177 336q4 -6 0 -11M184 336q4 -6 0 -11M191 336q4 -6 0 -11', 'none', 1);
    return s + '</g>';
  }
  const accu = (x, aan) => vak(x - 34, GROND - 6, 78, 8, STEEN, 1.3) + doos(x - 27, 322, 54, 92, 15) + vak(x - 21, 330, 42, 76, P, 1.1) +
    (aan ? `<path d="M${x - 20} 350q5 -4 10 0t10 0t10 0t10 0V405h-40Z" fill="var(--accent)"/>` : '') + pad([1, 2, 3].map(i => `M${x - 21} ${330 + i * 19}h42`).join(''), 'none', 1);

  /* Elke weg bestaat uit een stuk overdag en een stuk 's avonds. */
  function routes(S) {
    const dak = `M${S.dag + 74} 178`, eind = S.avond + 184;
    // door de vloer van de zolder naar de muur, en daarlangs de grond in
    const heen = `${dak}V241H${S.dag + 6}V${KABEL}`, terug = `H${eind}V404`;
    return {
      meteen: [`${dak}V381H${S.dag + 62}`],
      salderen: [`${heen}H${S.mast}V300`, `M${S.mast} 300V${KABEL}${terug}`],
      winkel: [`${heen}H${S.mast}V300`, `M${S.mast} 300V${KABEL}${terug}`],
      batterij: [`${heen}H${S.accu}V400`, `M${S.accu} 400V${KABEL}${terug}`]
    };
  }

  const rustig = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reizend = (d, duur) => rustig.matches ? '' : `<g class="kwh"><rect x="-23" y="-12" width="46" height="24" rx="3"/><text text-anchor="middle" dy=".33em">kWh</text><animateMotion dur="${duur}s" repeatCount="indefinite" path="${d}"/></g>`;
  /* een kaartje onder de kabel met wat er onderweg gebeurt */
  function kaartje(x, tekst, maat) {
    const b = tekst.length * maat * 0.5 + maat;
    return vak(x - b / 2, 494, b, maat * 1.7, P, 1.4) + `<text class="vet" x="${x}" y="${494 + maat * 0.85}" dy=".34em" text-anchor="middle" style="font-size:${maat}px">${tekst}</text>`;
  }

  /* weg: naam van de weg; kaartjes: tekst onder het eerste en tweede stuk; gekozen: welk cijfer is aangeklikt */
  window.tekenBrug = function (svg, { weg, kaartjes, gekozen }) {
    const breed = svg.clientWidth, S = breed > 700 ? RUIM : SMAL, maat = Math.max(17, 15 * S.b / breed), m = S.b / 2;
    const r = routes(S)[weg], L = (n, x, y, naar) => label({ n, x, y, naar, maat, aan: gekozen === n });
    svg.setAttribute('viewBox', `0 0 ${S.b} ${H}`);
    svg.innerHTML =
      `<defs><clipPath id="helft"><path d="M0 0H${m}V${GROND}H0Z"/></clipPath></defs><g clip-path="url(#helft)">${lucht({ b: m, grond: GROND, t: 13, op: 6, onder: 20, grijs: false })}</g>` +
      `<g transform="translate(${m})"><g clip-path="url(#helft)">${lucht({ b: m, grond: GROND, t: 22, op: 6, onder: 20, grijs: false })}</g></g>` + pad(`M${m} 0V${GROND}`, 'none', 1.6) +
      vak(-5, GROND, S.b + 10, H, 'url(#ets-aarde)', 2.4) + mast(S.mast, GROND) + huis(S.dag, false) + huis(S.avond, true) + accu(S.accu, weg === 'batterij') +
      r.map((d, i) => `<path class="baan" d="${d}"/><path class="stroom ${i && weg === 'winkel' ? 'net' : 'zon'}" d="${d}"/>`).join('') +
      (weg === 'winkel' ? r.map(d => reizend(d, 4)).join('') : reizend(r[0] + (r[1] || '').replace(/^M\S+ \S+?(?=V)/, ''), r[1] ? 6 : 3)) +
      kaartjes.map((t, i) => t ? kaartje(i ? (S.accu + S.avond + 184) / 2 : (S.dag + 74 + S.mast) / 2, t, maat) : '').join('') +
      L(1, S.dag + 24, 116, [S.dag + 42, 166]) + L(2, S.dag + 118, 340, [S.dag + 72, 384]) + L(3, S.mast, 84, [S.mast, 122]) +
      L(4, S.accu + 4, 262, [S.accu + 4, 322]) + L(5, S.avond + 118, 350, [S.avond + 164, 382]);
  };
})();
