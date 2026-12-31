/* Hoe lang een energieovergang duurt, en waarom een kromme zo slecht te voorspellen is. */
(function () {
  'use strict';
  const { K, $, getal, pad, streep, rond, tekst, kromme, doek, keuze, opnieuw } = T, S = Smil, O = S.OVERGANG;
  const KL = { kolen: K.kolen, olie: K.diesel, gas: K.gas, zonwind: K.wind }; let open = false, nieuw = false;
  function assen(b, h, L, x, y, xs, ys, fx, fy) { return ys.map(v => streep(L, y(v), b - 8, y(v), 1, '#c9d6dc') + tekst(L - 8, y(v) + 5, fy(v), { aan: 'end', maat: 15 })).join('') + xs.map(v => tekst(x(v), h - 8, fx(v), { maat: 15 })).join(''); }
  function overgang() {
    const svg = $('p-overgang'), b = doek(svg, 360), L = 44, B = 330, x = j => L + j / 62 * (b - L - 14), y = p => B - p / 55 * (B - 14), j = Number($('jaren').value);
    let uit = assen(b, 360, L, x, y, [0, 10, 20, 30, 40, 50, 60], [0, 10, 20, 30, 40, 50], v => v, v => v + '%'), rij = [];
    for (const k in O) {
      if (k === 'zonwind' ? !nieuw : !open) continue; const o = O[k], tot = o.p.filter(p => p[0] <= j), w = S.tussen(o.p, j), eind = o.p[o.p.length - 1], pt = tot.concat(w === null ? [] : [[j, w]]);
      uit += kromme(o.p.map(p => [x(p[0]), y(p[1])]), 2, KL[k], 'opacity=".28"') + kromme(pt.map(p => [x(p[0]), y(p[1])]), k === 'kolen' ? 11 : 5, KL[k], k === 'zonwind' ? 'stroke-dasharray="9 8"' : '') + tot.map(p => rond(x(p[0]), y(p[1]), 5, k === 'zonwind' ? '#fff' : KL[k], 2.5, KL[k])).join('');
      const [lx, ly] = { kolen: [58, 53], olie: [53, 31], gas: [55, 20], zonwind: [10, 21] }[k]; uit += tekst(x(lx), y(ly), k === 'zonwind' ? 'Zon en wind' : o.naam, { vet: 600, maat: 17, kleur: k === 'zonwind' ? '#1a6598' : KL[k] === K.diesel ? '#a3520a' : KL[k], aan: k === 'zonwind' ? 'middle' : 'middle' });
      rij.push(w === null ? `${o.naam}: ${eind[0] > 9.9 ? 'geen later getal' : `in 2025, na ${getal(eind[0], 1)} jaar, ${getal(eind[1])}%`}` : `${o.naam}: ${getal(w)}%`);
    }
    if (open) uit += streep(x(j), 10, x(j), B, 2, '#a63a12'); else uit += tekst((b + L) / 2, 170, 'Doe eerst een gok', { maat: 22, vet: 600 });
    svg.innerHTML = uit; $('o-jaren').textContent = j + ' jaar'; $('jaren').disabled = !open; $('zonwind').disabled = !open;
    $('overgang-tekst').textContent = open ? `Het aandeel ${j} jaar nadat de brandstof 5 procent haalde. ${rij.join('. ')}.` : 'Kolen haalden rond 1840 vijf procent van alle energie in de wereld. Wanneer was het de helft?';
  }
  $('gok').addEventListener('input', () => { $('o-gok').textContent = $('gok').value + ' jaar'; });
  $('toon').addEventListener('click', () => { open = true; const g = Number($('gok').value), v = g - 60; $('gok-tekst').textContent = `Het duurde 60 jaar, tot ongeveer 1900. ${Math.abs(v) <= 5 ? 'Je zat er dichtbij.' : v < 0 ? `Jij gokte ${g}. De meeste mensen verwachten dat het sneller ging.`.replace('De meeste mensen verwachten dat het sneller ging.', 'Het ging dus trager dan je dacht.') : `Jij gokte ${g}. Het ging dus sneller dan je dacht.`}`; overgang(); });
  $('jaren').addEventListener('input', overgang);
  $('zonwind').addEventListener('click', () => { nieuw = !nieuw; $('zonwind').setAttribute('aria-pressed', nieuw); $('zonwind-tekst').hidden = !nieuw; overgang(); });
  opnieuw(overgang);

  const JAREN = [1996, 1997, 1998, 1999, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015];
  let toonEcht = false, vorm = 'beide';
  function groei() {
    const svg = $('p-groei'), b = doek(svg, 380), L = 44, B = 346, x = j => L + (j - 1990) / 45 * (b - L - 12), y = v => B - Math.min(v, 220) / 200 * (B - 16), t = JAREN[Number($('knip').value)], e = S.essen(t), v = S.verdubbel(t);
    let uit = `<clipPath id="kader"><rect x="${L}" y="6" width="${b - L}" height="${B - 4}"/></clipPath>` + assen(b, 380, L, x, y, b < 460 ? [1990, 2010, 2030] : [1990, 2000, 2010, 2020, 2030], [0, 50, 100, 150, 200], q => q, q => q);
    const lijn = f => { const p = []; for (let j = t - 9; j <= 2035; j += .5) { const w = f(j); p.push([x(j), y(w)]); if (w > 210) break; } return p; }; let kr = '';
    if (vorm !== 'verdubbel') { const n = e.goed.length, stap = Math.max(1, Math.floor(n / 9)); for (let i = 0; i < n; i += stap) kr += kromme(lijn(e.goed[i].f), 2, K.wind, 'opacity=".55"'); kr += kromme(lijn(e.goed[n - 1].f), 2, K.wind, 'opacity=".55"'); }
    if (vorm !== 's') kr += kromme(lijn(v), 4, K.diesel);
    uit += `<g clip-path="url(#kader)">${kr}</g>` + streep(x(t), 10, x(t), B, 2, '#a63a12') + S.MOBIEL.filter(p => p[0] >= 1990 && (p[0] <= t || toonEcht)).map(p => rond(x(p[0]), y(p[1]), 4.5, p[0] <= t ? K.inkt : '#fff', 2.2)).join('');
    svg.innerHTML = uit; $('o-knip').textContent = t;
    const boven = e.open ? 'er zit geen bovengrens aan' : `hooguit ${getal(e.hoog)}`;
    $('groei-tekst').textContent = `Het is ${t}. Groeit het door met een vast percentage, dan heeft iedereen in 2025 ${v(2025) > 100000 ? 'meer dan duizend' : getal(v(2025) / 100)} abonnementen. De S-krommen die even goed passen, vlakken af bij minstens ${getal(e.laag)} per 100 mensen, en ${boven}.${toonEcht ? ` In werkelijkheid waren het er in 2025 ${getal(111.5, 1)} per 100 mensen.${e.hoog < 111.5 ? ' Alle getekende S-krommen kwamen dus te laag uit.' : ''}` : ''}`;
  }
  $('knip').addEventListener('input', groei); $('echt').addEventListener('click', () => { toonEcht = !toonEcht; $('echt').setAttribute('aria-pressed', toonEcht); groei(); });
  keuze($('vorm'), { beide: 'Beide', verdubbel: 'Vast percentage', s: 'S-krommen' }, 'beide', k => { vorm = k; groei(); }); opnieuw(groei);
})();
