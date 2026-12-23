/* De plaat bovenaan: een zonnige dag. Boven de grond de zonnestroom en het verbruik, op de grond hetzelfde huis op drie momenten. */
(function () {
  'use strict';
  const { pad, vak, rond, label, dobbel } = window.Plaat;
  const P = 'var(--papier)', LICHT = 'url(#ets-licht)', HALF = 'url(#ets-half)', DIEP = 'url(#ets-diep)';
  const $ = id => document.getElementById(id);
  const DELEN = [
    ['Te veel', 'Midden op de dag maken de panelen veel meer dan je gebruikt. Alles boven de dikke lijn gaat het stroomnet op.'],
    ['Zelf gebruikt', 'Alleen hier, onder de dikke lijn en onder de zon, gebruik je je eigen stroom op het moment dat hij gemaakt wordt.'],
    ['Te weinig', '’s Avonds kook je, brandt het licht en is de zon weg. Wat je dan nodig hebt, komt uit het stroomnet.']
  ];
  const GROND = 470, H = 560, AS = 330;
  let gekozen = 1;

  // t loopt van 0 tot 24 uur; de waarden zijn bedacht, met de vorm van een echte dag
  const zon = t => { const s = (t - 6.2) / 13; return s > 0 && s < 1 ? 235 * Math.sin(Math.PI * s) ** 1.7 : 0; };
  const bult = (t, m, b) => Math.exp(-(((t - m) / b) ** 2));
  const huis = t => 26 + 34 * bult(t, 7.6, 1.3) + 16 * bult(t, 12.5, 2.5) + 104 * bult(t, 19.6, 2.1);

  /* het huisje op de grond; stand 0 nacht, 1 middag, 2 avond */
  function woning(x, stand) {
    const y = GROND, donker = stand !== 1, ruit = stand === 2 ? P : DIEP;
    let s = pad(`M${x - 46} ${y}V${y - 52}L${x} ${y - 92}L${x + 46} ${y - 52}V${y}Z`, donker ? HALF : P, 1.6);
    s += pad(`M${x} ${y - 92}L${x + 46} ${y - 52}V${y}H${x + 26}V${y - 60}Z`, donker ? DIEP : LICHT, 1);
    s += pad(`M${x + 20} ${y - 76}V${y - 100}H${x + 32}V${y - 64}`, donker ? HALF : P, 1.4);
    s += pad(`M${x - 56} ${y - 46}L${x} ${y - 95}L${x + 56} ${y - 46}`, 'none', 3.4);
    // panelen op het linkerdak
    s += pad(`M${x - 49} ${y - 61}L${x - 9} ${y - 96}L${x - 5} ${y - 101}L${x - 53} ${y - 60}Z`, 'var(--accent)', 1.4);
    s += vak(x - 34, y - 42, 20, 20, ruit, 1.4) + pad(`M${x - 24} ${y - 42}v20M${x - 34} ${y - 32}h20`, 'none', 1);
    s += vak(x - 4, y - 34, 16, 34, donker ? DIEP : HALF, 1.4) + rond(x + 9, y - 16, 1.4, P, 1);
    if (stand === 2) s += pad(`M${x + 26} ${y - 104}q-7 -9 1 -16q8 -8 1 -17M${x + 31} ${y - 106}q-4 -8 3 -14`, 'none', 1.1) + pad(`M${x - 38} ${y - 18}l-10 9M${x - 24} ${y - 16}v13`, 'none', 0.8);
    return s;
  }
  function mastje(x) {
    const y = GROND;
    return pad(`M${x - 11} ${y}L${x - 3} ${y - 104}h6L${x + 11} ${y}M${x - 9} ${y - 26}L${x + 6} ${y - 60}M${x + 9} ${y - 26}L${x - 6} ${y - 60}M${x - 6} ${y - 60}L${x + 4} ${y - 90}M${x + 6} ${y - 60}L${x - 4} ${y - 90}M${x - 22} ${y - 82}h44M${x - 17} ${y - 98}h34M${x - 22} ${y - 82}v7M${x + 22} ${y - 82}v7M${x - 17} ${y - 98}v7M${x + 17} ${y - 98}v7`, 'none', 1.4);
  }

  function teken() {
    const svg = $('etmaal'), smal = svg.clientWidth < 640, B = smal ? 700 : 1180, schaal = svg.clientWidth / B, maat = Math.max(16, 15 / schaal);
    const x = t => t / 24 * B, y = v => AS - v, rnd = dobbel(7);
    const reeks = f => { const r = []; for (let t = 0; t <= 24.01; t += .2) r.push([x(t), y(f(t))]); return r; };
    const lijn = r => r.map(([a, b]) => a.toFixed(1) + ' ' + b.toFixed(1)).join('L');
    const vlak = r => `M0 ${AS}L${lijn(r)}L${B} ${AS}Z`;
    let s = '';
    // de lucht: dichte arcering is nacht
    s += `<rect width="${B}" height="${GROND}" fill="${P}"/>`;
    s += `<path d="M0 0H${x(5)}Q${x(4.2)} ${AS / 2} ${x(5.4)} ${GROND}H0Z" fill="${HALF}"/><path d="M${x(5)} 0H${x(6.6)}Q${x(5.7)} ${AS / 2} ${x(7)} ${GROND}H${x(5.4)}Q${x(4.2)} ${AS / 2} ${x(5)} 0Z" fill="${LICHT}"/>`;
    s += `<path d="M${B} 0H${x(21.4)}Q${x(22.2)} ${AS / 2} ${x(21)} ${GROND}H${B}Z" fill="${HALF}"/><path d="M${x(21.4)} 0H${x(19.8)}Q${x(20.7)} ${AS / 2} ${x(19.4)} ${GROND}H${x(21)}Q${x(22.2)} ${AS / 2} ${x(21.4)} 0Z" fill="${LICHT}"/>`;
    // maan en sterren
    const maan = x(1.7); s += rond(maan, 74, 25, P, 1.6) + pad(`M${maan - 8} 51a25 25 0 1 0 28 38a24 24 0 0 1 -28 -38Z`, DIEP, 1.2);
    for (let i = 0; i < 14; i++) { const t = i % 2 ? 22 + rnd() * 1.8 : rnd() * 4, h = 30 + rnd() * 150; if (Math.abs(x(t) - maan) > 40 || h > 120) s += `<path d="M${x(t)} ${h - 6}l1.6 4.4 4.4 1.6 -4.4 1.6 -1.6 4.4 -1.6 -4.4 -4.4 -1.6 4.4 -1.6Z" fill="${P}" stroke="var(--inkt)" stroke-width=".7"/>`; }
    // de zon met stralen
    const zx = x(12.7); let stralen = '';
    for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832, r1 = 38, r2 = i % 2 ? 50 : 64; stralen += `M${(zx + Math.cos(a) * r1).toFixed(1)} ${(58 + Math.sin(a) * r1).toFixed(1)}L${(zx + Math.cos(a) * r2).toFixed(1)} ${(58 + Math.sin(a) * r2).toFixed(1)}`; }
    s += pad(stralen, 'none', 1) + rond(zx, 58, 32, P, 1.6) + pad(`M${zx + 8} 28a32 32 0 0 1 -4 61a40 40 0 0 0 4 -61Z`, LICHT, .8);
    // zonnestroom, eigen gebruik en tekort
    const z = reeks(zon), g = reeks(huis), beide = reeks(t => Math.min(zon(t), huis(t)));
    s += `<path d="${vlak(g)}" fill="${P}"/><path class="tekort" d="${vlak(g)}"/><path d="${vlak(z)}" fill="${P}"/><path class="berg" d="${vlak(z)}"/><path d="${vlak(beide)}" fill="${P}"/><path class="zelf" d="${vlak(beide)}"/>`;
    s += `<path d="M${lijn(g)}" fill="none" stroke="${P}" stroke-width="8"/><path class="gebruik" d="M${lijn(g)}"/>` + pad(`M0 ${AS}H${B}`, 'none', 1.6);
    for (let t = 0; t <= 24; t++) s += pad(`M${x(t)} ${AS}v${t % 6 ? 5 : 11}`, 'none', 1);
    // de grond met het huis op drie momenten
    s += `<rect y="${GROND}" width="${B}" height="${H - GROND}" fill="url(#ets-aarde)"/>` + pad(`M0 ${GROND}H${B}`, 'none', 2);
    const plek = smal ? [90, 335, 590] : [150, 560, 985], af = smal ? 78 : 128;
    s += plek.map((a, i) => woning(a, i) + mastje(a + af)).join('');
    const boog = (a, b) => `M${a} ${GROND - 74}Q${(a + b) / 2} ${GROND - 58} ${b} ${GROND - 80}`;
    const uit = [plek[1] + 58, plek[1] + af - 24], van = [plek[2] + af - 24, plek[2] + 58];
    s += [[uit, 1], [van, -1]].map(([[a, b], k]) => `<path d="${boog(a, b)}" fill="none" stroke="${P}" stroke-width="9"/><path class="pijl" d="${boog(a, b)}"/>`).join('');
    // tijden
    const tijden = smal ? [['nacht', 0], ['middag', 1], ['avond', 2]] : [['nacht', 0], ['middag: stroom het net op', 1], ['avond: stroom uit het net', 2]];
    s += tijden.map(([t, i]) => { const a = smal ? plek[i] : plek[i] + 60, b = t.length * maat * .5 + 20; return `<rect x="${a - b / 2}" y="${GROND + 26}" width="${b}" height="${maat * 1.7}" fill="${P}" stroke="var(--inkt)"/><text x="${a}" y="${GROND + 26 + maat * 1.17}" text-anchor="middle" style="font-size:${maat}px">${t}</text>`; }).join('');
    // cijfers
    const l = [[x(10), 200, [x(11.4), 218]], [x(12.7), AS - 21, null], [x(smal ? 21.3 : 21.4), 150, [x(20), 236]]];
    s += l.map(([a, b, naar], i) => label({ x: a, y: b, n: i + 1, naar, maat, aan: i === gekozen })).join('');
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
  $('etmaal').addEventListener('click', e => { const g = e.target.closest('.cijfer'); if (g) kies(g.dataset.cijfer - 1); });
  addEventListener('resize', teken);
  kies(gekozen);
})();
