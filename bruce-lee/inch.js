/* De stoot van dichtbij. Een eigen rekenmodel, geen meting.
   De vuist (3 kg telt mee) wordt versneld door een kracht die afneemt naarmate hij sneller gaat: F = F0 (1 - v / 9). F0 = 400 N als alles meedoet.
   F0 is zo gekozen dat 50 cm aanloop 7,2 m/s geeft, wat bij ervaren boksers is gemeten.
   Na het raken duwt dezelfde kracht nog een stukje door tegen iemand van 75 kg. */
(function () {
  'use strict';
  const { GEEL, ROOD, INKT, GRIJS, WATER, WIT, BLEEK, HOUDING, nl, tekst, lijn, pad, vak, mens, zet, schuif, rij, $ } = T;
  const M = 3, VM = 9, F0 = 400, L = 75, DEEL = { benen: .25, heup: .2, schouder: .2, arm: .35 }, KANTEL = { staat: .31, breed: 1.2 };
  const aan = { benen: 1, heup: 1, schouder: 1, arm: 1 }; let stand = 'staat', loop = -1, raf = 0, a, d;
  a = schuif('afstand', v => v === 2.5 ? '2,5 cm (één inch)' : `${nl(v, v % 1 ? 1 : 0)} cm`, () => rust()); d = schuif('door', v => `${v} cm`, () => rust());
  function reken() {
    const deel = Object.keys(DEEL).reduce((s, k) => s + (aan[k] ? DEEL[k] : 0), 0), F = F0 * deel, w = F / M * (a.v / 100) / (VM * VM);
    let u = 0, top = .9999; for (let i = 0; i < 50; i++) { const m = (u + top) / 2; if (-m - Math.log(1 - m) < w) u = m; else top = m; }
    const v = u * VM, na = M * v / (M + L), weg = Math.sqrt(na * na + 2 * F * (d.v / 100) / L);
    return { F, v, na, weg, om: weg > KANTEL[stand], bijna: weg > KANTEL[stand] * .6 };
  }
  const teken = zet('inchplaat', b => {
    const r = reken(), smal = b < 600, h = smal ? 400 : 330, y = smal ? 262 : 262, H = smal ? 190 : 215, t = loop < 0 ? 0 : loop, uit = Math.min(1, t * 5), val = Math.max(0, (t - .2) / .8);
    const doel = r.om ? .62 : Math.min(.13, r.weg / KANTEL[stand] * .13), draai = r.om ? doel * Math.min(1, val * val * 1.6) : doel * Math.sin(Math.PI * val);
    const px = H / 172, ax = a.v * px, borst = b * (smal ? .55 : .5), vuistKlaar = borst - ax - 7, pose = {}, van = HOUDING.klaar, naar = HOUDING.stoot;
    // de vuist begint op de gekozen afstand van de borst en gaat er dan doorheen
    const lx = borst - .43 * H - 7 - Math.max(0, ax - 0), rek = .3 + .13 * uit;
    Object.keys(van).forEach(k => { const f = aan[k[0] === 'k' || k[0] === 'v' ? 'benen' : 'heup'] ? uit : 0; pose[k] = van[k].map((q, i) => q + (naar[k][i] - q) * f); });
    const vx = vuistKlaar + (ax + (d.v * px) * Math.min(1, val * 3)) * uit, basis = lx + Math.max(0, ax) * .55; pose.p1 = [Math.min(.6, (vx - basis) / H), .74]; pose.e1 = [(pose.n[0] + pose.p1[0]) / 2, .69 - .05 * (1 - uit)];
    let s = vak(0, y, b, h - y, BLEEK);
    const ox = borst + H * .05, st = ox + H * (stand === 'staat' ? .46 : .62), z = H * .27;
    s += lijn(st - z * .5, y, st - z * .5, y - z, INKT, 5) + lijn(st + z * .5, y, st + z * .5, y - z * 2, INKT, 5) + vak(st - z * .6, y - z - 5, z * 1.2, 9, WATER, 3, INKT, 2.5);
    s += mens(ox, y, H, stand, { zij: -1, vul: GRIJS, draai });
    s += mens(basis, y, H, pose, { vul: GEEL, streep: 1, kop: '#f0c9a0', vuist: uit > .9 && val < .5 ? ROOD : '#f0c9a0', rood: uit > 0 && val < .4 ? Object.keys(aan).filter(k => aan[k]) : [] });
    // twee balken: snelheid van de vuist, vaart van de ander
    const bx = 16, by = smal ? y + 34 : y + 26, bw = smal ? b - 32 : b / 2 - 40, balk = (x, yy, naam, w, kleur, merk, waarde) => tekst(x, yy, naam, { vet: 1 }) + tekst(x + bw, yy, waarde, { vet: 1, anker: 'end' }) + vak(x, yy + 8, bw, 14, WIT, 3, INKT, 2) + vak(x + 1, yy + 9, (bw - 2) * Math.min(1, w), 12, kleur, 2) + (merk ? lijn(x + bw * merk, yy + 3, x + bw * merk, yy + 27, INKT, 3) : '');
    s += balk(bx, by, 'Snelheid van de vuist', r.v / 9, ROOD, 0, `${nl(r.v, 1)} m/s`) + balk(smal ? bx : b / 2 + 24, smal ? by + 52 : by, 'Vaart van de ander', r.weg / 1.6, GEEL, KANTEL[stand] / 1.6, `${nl(r.weg, 1)} m/s`);
    return { h, s };
  });
  function toon() {
    const r = reken(), t = $('inch-tekst'); teken();
    if (loop < 0) { t.textContent = 'Stel de stoot in en laat hem los. De zwarte streep in de gele balk is het punt waarop de ander omvalt.'; return; }
    t.textContent = r.om ? (d.v < 1 ? 'Hij valt.' : `Hij valt in de stoel. De klap zelf gaf hem ${nl(r.na, 2)} meter per seconde mee, het doorduwen de rest.`)
      : d.v < 1 ? 'De vuist raakt en stopt. Dat doet pijn, maar de ander blijft staan: een klap van een lichte vuist brengt een heel lichaam nauwelijks in beweging.'
        : r.bijna ? 'Hij wankelt en blijft staan. Het scheelt niet veel.' : 'Hij voelt een duw en blijft staan.';
  }
  function rust() { cancelAnimationFrame(raf); loop = -1; toon(); }
  $('inch-keten').innerHTML = [['benen', 'Benen'], ['heup', 'Heupen'], ['schouder', 'Schouder']].map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="true">${n}</button>`).join('');
  $('inch-keten').addEventListener('click', e => { const k = e.target.closest('button'); if (k) { aan[k.dataset.k] = aan[k.dataset.k] ? 0 : 1; k.setAttribute('aria-pressed', !!aan[k.dataset.k]); rust(); } });
  rij('inch-stand', [['staat', 'Voeten naast elkaar'], ['breed', 'Eén voet naar achteren']], k => { stand = k; rust(); }, stand);
  $('inch-los').addEventListener('click', () => { cancelAnimationFrame(raf); const t0 = performance.now(); loop = 0; toon(); const stap = nu => { loop = Math.min(1, (nu - t0) / 1000); teken(); if (loop < 1) raf = requestAnimationFrame(stap); }; raf = requestAnimationFrame(stap); });
  toon();
})();
