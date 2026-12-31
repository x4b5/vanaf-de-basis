/* De kop: water neemt elke vorm aan en vangt een klap op, ijs niet. */
(function () {
  'use strict';
  const { WATER, INKT, BLEEK, WIT, ROOD, GEEL, pad, vak, lijn, tekst, mens, HOUDING, zet, rij, $ } = T;
  // elke vorm: buitenlijn (open van boven) rond x = 0, bodem op y = 0; vol = hoogte van het water; mond = breedte van de opening
  const V = {
    kom: { naam: 'Kom', d: 'M-85 -100Q-80 0 -30 0L30 0Q80 0 85 -100', vol: 72, mond: 170 },
    fles: { naam: 'Fles', d: 'M-17 -190L-17 -140Q-48 -118 -48 -92L-48 -8Q-48 0 -40 0L40 0Q48 0 48 -8L48 -92Q48 -118 17 -140L17 -190', vol: 104, mond: 34 },
    pot: { naam: 'Theepot', d: 'M-34 -118Q-78 -96 -78 -52Q-78 0 -40 0L40 0Q70 0 77 -34L122 -96L104 -104L74 -66Q66 -104 34 -118', vol: 76, mond: 68 }
  };
  let vorm = 'kom', stof = 'water', klap = -1, kapot = false, raf = 0;
  const wat = $('water-tekst');
  const teken = zet('waterplaat', b => {
    const h = 318, smal = b < 560, cx = smal ? b * .64 : b * .56, y = 284, v = V[vorm], bezig = klap >= 0 && klap < 1, uit = bezig ? Math.sin(Math.PI * Math.min(1, klap * 2.2)) : 0;
    let s = vak(0, y, b, h - y, BLEEK) + `<defs><clipPath id="vat"><path d="${v.d}Z"/></clipPath></defs>`;
    const van = HOUDING.klaar, naar = HOUDING.stoot, pose = {}; Object.keys(van).forEach(k => { pose[k] = van[k].map((q, i) => q + (naar[k][i] - q) * Math.max(0, uit)); });
    const mx = cx - (smal ? 166 : 195);
    s += mens(mx, y, smal ? 180 : 210, pose, { vul: GEEL, streep: 1, kop: '#f0c9a0', vuist: uit > .8 ? ROOD : '#f0c9a0' });
    s += `<g transform="translate(${T.f1(cx)} ${y - 2})">`;
    if (stof === 'water') {
      const t = Math.max(0, klap), amp = klap >= .2 && klap < 1 ? 15 * (1 - t) : 0; let g = `M-140 20L-140 ${-v.vol}`;
      for (let i = 0; i <= 40; i++) { const x = -140 + i * 7; g += `L${x} ${T.f1(-v.vol + amp * Math.sin(x / 17 - t * 26))}`; }
      s += `<g clip-path="url(#vat)">${pad(g + 'L140 20Z', WATER, 'none', 0)}</g>`;
      if (amp > 4) for (let i = 0; i < 7; i++) { const a = -2.5 + i * .33, r = 40 + 70 * t; s += `<circle cx="${T.f1(Math.cos(a) * r)}" cy="${T.f1(-v.vol - 20 + Math.sin(a) * r)}" r="${T.f1(6 * (1 - t) + 2)}" fill="${WATER}"/>`; }
    } else {
      const past = v.mond > 100, z = 74, by = past ? -8 : -(vorm === 'fles' ? 190 : 119);
      if (kapot) s += [[-52, 0, 30], [-8, 0, 36], [44, 0, 26], [-26, -28, 20], [18, -32, 24]].map(([x, yy, m]) => pad(`M${x - m / 2} ${by + yy * (past ? 1 : .2)}l${m * .3} ${-m * .9}l${m * .8} ${m * .25}l${-m * .1} ${m * .65}Z`, '#c4e6fa', INKT, 2)).join('');
      else s += vak(-z / 2, by - z, z, z, '#c4e6fa', 5, INKT, 2.5) + lijn(-22, by - 56, -4, by - 56, WIT, 5);
    }
    s += pad(v.d, 'none', INKT, 4) + '</g>';
    s += tekst(14, 26, stof === 'water' ? 'Water' : 'IJs', { vet: 1, maat: 18 });
    return { h, s };
  });
  function toon() {
    wat.textContent = klap >= 0 && stof === 'water' ? 'De klap maakt golven. Een tel later ligt het water weer stil, en er is niets stuk.'
      : klap >= 0 ? 'IJs is harder dan water, en juist daarom breekt het.'
        : stof === 'water' ? `Water wordt een ${V[vorm].naam.toLowerCase()} zonder dat het ophoudt water te zijn.` : V[vorm].mond > 100 ? 'Het blok past in de kom, maar blijft een blok. Naast het ijs blijft de kom leeg.' : 'Het blok past niet door de opening. Het heeft maar één vorm.';
    teken();
  }
  const weer = () => { cancelAnimationFrame(raf); klap = -1; kapot = false; toon(); };
  rij('water-vorm', Object.entries(V).map(([k, v]) => [k, v.naam]), k => { vorm = k; weer(); }, vorm);
  rij('water-stof', [['water', 'Water'], ['ijs', 'IJs']], k => { stof = k; weer(); }, stof);
  $('water-sla').addEventListener('click', () => {
    cancelAnimationFrame(raf); kapot = false; const t0 = performance.now(); klap = 0;
    const stap = nu => { klap = Math.min(1, (nu - t0) / 1100); if (klap > .2) kapot = stof === 'ijs'; teken(); if (klap < 1) raf = requestAnimationFrame(stap); };
    toon(); raf = requestAnimationFrame(stap);
  });
  toon(); wat.textContent = 'Kies een vorm, wissel tussen water en ijs, en sla erop.';
})();
