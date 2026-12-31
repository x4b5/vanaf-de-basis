/* De strook onder de tekening: jouw etmaal, van zeven uur 's ochtends tot zeven uur de volgende ochtend.
   Hij tekent wat het model uitrekent: de slaapdruk, de twee drempels, de cafeïne in je bloed en het blok slaap. */
(function () {
  'use strict';
  const T = window.Teken, C = T.C, f1 = T.f1, M = window.Model;
  const BR = 1000, HG = 250, L = 64, R = 16, BO = 20, ON = 50;
  let eind = 31; // de strook loopt tot zeven uur, of tot de wekker als die later gaat
  const x = u => L + (u - 7) / (eind - 7) * (BR - L - R);
  const y = v => BO + (1 - v) * (HG - BO - ON);

  function teken(n, opt = {}) {
    const rij = n.rij; eind = Math.max(31, rij[rij.length - 1].t);
    let s = '';
    // het blok slaap, als donkere band achter de lijnen
    let begin = null;
    rij.forEach((p, i) => {
      if (p.slaapt && begin === null) begin = p.t;
      if ((!p.slaapt || i === rij.length - 1) && begin !== null) {
        s += T.vak(x(begin), BO, Math.max(1, x(p.t) - x(begin)), HG - BO - ON, C.nacht, 'none', 0, 3).replace('fill=', 'fill-opacity=".16" fill=');
        begin = null;
      }
    });
    // de uren
    s += T.pad(`M${L} ${HG - ON}H${BR - R}`, 'none', C.inkt, 2.5);
    for (let u = 8; u <= eind; u += 2) {
      s += T.pad(`M${f1(x(u))} ${HG - ON}v7`, 'none', C.lijn, 2);
      if (u % 4 === 0) s += T.tekst(x(u), HG - ON + 34, (u % 24) + 'u', 24, 600, 'middle', C.inkt);
    }
    const lijn = (f, kleur, dik = 4, stip = '') =>
      T.pad('M' + rij.filter((_, i) => i % 6 === 0).map(p => `${f1(x(p.t))} ${f1(y(f(p)))}`).join('L'), 'none', kleur, dik) .replace('stroke-linecap', (stip ? `stroke-dasharray="${stip}" stroke-linecap` : 'stroke-linecap'));
    // drempels, slaapdruk, sein en cafeïne
    s += lijn(p => p.boven, C.klokD, 3, '2 9') + lijn(p => p.onder, C.klokD, 3, '2 9');
    s += lijn(p => p.S, C.drukL, 7) + lijn(p => p.sein, C.druk, 4.5);
    if (rij.some(p => p.c > 0.05)) s += lijn(p => p.blok, C.caf, 4.5);
    // waar je in bed stapt en waar je eruit komt
    if (n.inslaap !== null) s += T.pad(`M${f1(x(n.inslaap))} ${BO}v${HG - BO - ON}`, 'none', C.inkt, 2.5, 2) + T.tekst(x(n.inslaap), BO - 3, 'in slaap', 23, 600, 'middle', C.inkt);
    if (opt.nu !== undefined) s += T.pad(`M${f1(x(opt.nu))} ${BO}v${HG - BO - ON}`, 'none', C.fout, 3.5);
    s += T.tekst(L - 10, y(0.62) + 8, 'hoog', 23, 600, 'end', C.drukD) + T.tekst(L - 10, y(0.08) + 8, 'laag', 23, 600, 'end', C.lijn);
    return `<svg viewBox="0 0 ${BR} ${HG}" role="img" aria-label="${opt.alt || 'Jouw etmaal: de slaapdruk loopt overdag op en zakt tijdens de slaap.'}">${s}</svg>`;
  }
  window.Nacht = { teken, x, y };
})();
