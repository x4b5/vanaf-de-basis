/* De plaat bij de regels ‘het net op’ en ‘van het net’: een zonnige dag. Boven de grond de zonnestroom en het verbruik, op de grond hetzelfde huis op drie momenten. */
(function () {
  'use strict';
  const { bordje, wijd } = window.Helder, { KLEUR, pad, vak, strook, knip, zon: zonnetje, maan, ster, wolk, huis: woning, mast } = window.Papier;
  const $ = id => document.getElementById(id);
  const DELEN = [
    ['Te veel', 'Midden op de dag maken de panelen veel meer dan je gebruikt. De dikke lijn is je verbruik. Alles wat de panelen daarboven maken, gaat het stroomnet op.'],
    ['Zelf gebruikt', 'In het groene vlak vallen opwek en verbruik samen. Alleen dan gebruik je je eigen stroom op het moment dat je panelen hem maken.'],
    ['Te weinig', '’s Avonds is het verbruik het hoogst en de opwek nul. Dat tekort komt uit het stroomnet.']
  ];
  const GROND = 500, H = 580, AS = 330;
  let gekozen = 1;

  // t loopt van 0 tot 24 uur; de waarden zijn bedacht, met de vorm van een echte dag
  const zon = t => { const s = (t - 6.2) / 13; return s > 0 && s < 1 ? 225 * Math.sin(Math.PI * s) ** 1.7 : 0; };
  const bult = (t, m, b) => Math.exp(-(((t - m) / b) ** 2));
  const huis = t => 26 + 34 * bult(t, 7.6, 1.3) + 16 * bult(t, 12.5, 2.5) + 104 * bult(t, 19.6, 2.1);

  function teken() {
    if (!$('etmaal').clientWidth) return; // de regel op de rekening staat dicht
    const svg = $('etmaal'), smal = svg.clientWidth < 640, B = smal ? 700 : 1180, schaal = svg.clientWidth / B, maat = Math.max(16, 15 / schaal);
    const x = t => t / 24 * B, y = v => AS - v;
    const reeks = f => { const r = []; for (let t = 0; t <= 24.01; t += .2) r.push([x(t), y(f(t))]); return r; };
    const lijn = r => r.map(([a, b]) => a.toFixed(1) + ' ' + b.toFixed(1)).join('L');
    const vlak = r => `M0 ${AS}L${lijn(r)}L${B} ${AS}Z`;
    // de lucht: blauwe vellen links en rechts zijn de nacht
    let s = vak(0, 0, B, H, KLEUR.dag) + zonnetje(x(12.7), 62, 34) + (smal ? '' : wolk(x(8), 90, .9) + wolk(x(15.8), 60, 1));
    const vel = (t, k) => knip(pad(`M-9 -9H${x(t)}Q${x(t - .9)} ${AS / 2} ${x(t + .3)} ${H}H-9Z`, k)), velR = (t, k) => knip(pad(`M${B + 9} -9H${x(t)}Q${x(t + .9)} ${AS / 2} ${x(t - .3)} ${H}H${B + 9}Z`, k));
    s += vel(6.4, KLEUR.schemer) + vel(5, KLEUR.nacht) + velR(20, KLEUR.schemer) + velR(21.4, KLEUR.nacht);
    s += maan(x(1.7), 74, 26) + [[.6, 170], [3.3, 60], [3.9, 190], [2.6, 214], [22.2, 50], [23.3, 96], [22.8, 176]].map(([t, h], i) => ster(x(t), h, i % 2 ? 6 : 9)).join('');
    // zonnestroom, eigen gebruik en tekort
    const z = reeks(zon), g = reeks(huis), beide = reeks(t => Math.min(zon(t), huis(t)));
    s += knip(pad(vlak(g), KLEUR.net)) + knip(pad(vlak(z), KLEUR.zon)) + pad(vlak(beide), KLEUR.eigen) + `<path class="gebruik" d="M${lijn(g)}"/>`;
    // de grond met het huis op drie momenten
    s += knip(vak(-9, AS, B + 18, H, '#fff4d8')) + knip(pad(`M0 440Q${B * .25} 408 ${B * .5} 436T${B} 424V${H}H0Z`, KLEUR.gras)) + knip(vak(-9, GROND, B + 18, H, KLEUR.aarde));
    const plek = smal ? [30, 275, 530] : [90, 500, 915], f = .47, mx = smal ? 142 : 200;
    s += plek.map((a, i) => mast(a + mx, GROND, f) + woning(a, GROND, ['nacht', 'dag', 'avond'][i], f)).join('');
    const kabel = i => `M${plek[i] + 118} ${GROND - 40}Q${plek[i] + (118 + mx) / 2} ${GROND - 22} ${plek[i] + mx} ${GROND - 52}`, terug = i => `M${plek[i] + mx} ${GROND - 52}Q${plek[i] + (118 + mx) / 2} ${GROND - 22} ${plek[i] + 118} ${GROND - 40}`;
    s += [[kabel(1), 'zon'], [terug(2), 'net'], [terug(0), 'net']].map(([d, k]) => `<path class="baan" d="${d}"/><path class="stroom ${k}" d="${d}"/>`).join('');
    // tijden
    const tijden = smal ? ['nacht', 'middag', 'avond'] : ['nacht', 'middag: stroom het net op', 'avond: stroom uit het net'];
    s += tijden.map((t, i) => { const b = wijd(t, 600) * maat + maat * 1.4, a = plek[i] + (smal ? 58 : 100); return knip(vak(a - b / 2, GROND + 22, b, maat * 1.8, '#fff', 7)) + `<text x="${a}" y="${GROND + 22 + maat * .9}" dy=".35em" text-anchor="middle" style="font-size:${maat}px;font-weight:600">${t}</text>`; }).join('');
    // cijfers
    const l = smal ? [[x(12.7), 208], [x(12.7), AS - 19], [x(19.6), 262]] : [[x(11.4), 196], [x(11.1), AS - 20], [x(18.6), 268]];
    s += l.map(([a, b], i) => bordje({ x: a, y: b, n: i + 1, naam: smal ? '' : DELEN[i][0], maat, aan: i === gekozen })).join('');
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`);
    svg.innerHTML = s;
  }
  function kies(i) {
    gekozen = i;
    $('etmaal-tekst').textContent = DELEN[i][1];
    $('etmaal-lijst').querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    teken();
  }
  DELEN.forEach(([naam], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.innerHTML = `<b>${i + 1}</b>${naam}`;
    b.addEventListener('click', () => kies(i));
    $('etmaal-lijst').append(b);
  });
  $('etmaal').addEventListener('click', e => { const g = e.target.closest('[data-cijfer]'); if (g) kies(g.dataset.cijfer - 1); });
  addEventListener('resize', teken);
  kies(gekozen);
})();
