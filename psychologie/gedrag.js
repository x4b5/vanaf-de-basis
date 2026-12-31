/* Leren als rekensom: de hond van Pavlov, uitdoven, een week wachten, en blokkeren in de verdieping. */
(function () {
  'use strict';
  const { $, nl, zet, tekst, lijn, vak, rond, schuif, reeks, JIJ, PAARS, ANDER, INKT, LIJN, WIT, BLEEK } = T;
  let s = { aan: 0, rem: 0 }, lijst = [{ v: 0, soort: 'begin' }];
  const plaat = zet('hondplaat', b => {
    const h = 280, x0 = 16, y0 = 218, n = Math.max(12, lijst.length), dx = (b - 40) / n, y = v => y0 - v * 168; let u = '';
    u += [0, 0.5, 1].map(v => lijn(x0, y(v), b - 16, y(v), LIJN, 1)).join('') + tekst(x0, y(1) - 10, 'Speeksel bij de bel', { vet: true }) + tekst(b - 16, y(1) - 10, 'volle reactie', { maat: 14, anker: 'end' });
    lijst.forEach((p, i) => {
      const x = x0 + 10 + i * dx;
      if (i) { const q = lijst[i - 1]; u += lijn(x - dx, y(q.v), x, y(p.v), JIJ, 4, p.soort === 'wacht' ? '3 8' : ''); }
      if (p.soort === 'samen') u += rond(x, y0 + 18, Math.min(6, dx / 2.4), PAARS) + rond(x, y0 + 36, Math.min(6, dx / 2.4), '#a97c50');
      if (p.soort === 'bel') u += rond(x, y0 + 18, Math.min(6, dx / 2.4), PAARS);
      if (p.soort === 'wacht') u += vak(x - dx * 0.8, y(1), dx * 0.6, 168, '#ffffff', 0, 'opacity=".7"');
    });
    const l = lijst[lijst.length - 1]; u += rond(x0 + 10 + (lijst.length - 1) * dx, y(l.v), 7, JIJ);
    return { h, s: u };
  });
  function doe(soort) {
    s = M.stap(s, soort, 0.25); const v = Math.max(0, s.aan - s.rem); lijst.push({ v, soort }); if (lijst.length > 40) lijst.splice(1, 1); plaat();
    const p = nl(100 * v) + '%';
    $('hond-tekst').textContent = soort === 'samen' ? `De reactie op alleen de bel zou nu ${p} zijn. ${v > 0.8 ? 'Er valt weinig meer te leren: de hond is niet meer verrast.' : 'Elke keer dat het eten verrast, groeit de verwachting.'}`
      : s.aan === 0 ? 'De hond kent de bel nog niet, dus er komt geen reactie.' : soort === 'bel' ? `Bel zonder eten: de reactie zakt naar ${p}. ${v < 0.15 && s.aan > 0.5 ? 'De bel lijkt weer niets te betekenen. Wacht nu eens een week.' : ''}`
        : `Na een week rust is de reactie ${p}.` + (s.aan > 0.4 && v > 0.1 && s.rem > 0.05 ? ' De reactie is deels terug, zonder één nieuwe les. Het oude spoor was dus niet gewist.' : ' Er was weinig geleerd of weinig afgeleerd, dus er komt ook weinig terug.');
  }
  document.querySelectorAll('[data-hond]').forEach(k => k.addEventListener('click', () => { for (let i = 0; i < +(k.dataset.keer || 1); i++) doe(k.dataset.hond); }));
  $('hond-weg').addEventListener('click', () => { s = { aan: 0, rem: 0 }; lijst = [{ v: 0, soort: 'begin' }]; plaat(); $('hond-tekst').textContent = 'Een nieuwe hond, die nog niets weet van de bel.'; });

  const bij = () => { blok(); const u = M.blokkeren(sf.v, 10, 0.2).pop(); $('blok-tekst').textContent = `Na ${sf.v ? sf.v + ' keer alleen de bel met eten' : 'nul keer de bel vooraf'} en tien keer bel en lamp samen: de reactie op de bel is ${nl(100 * u[0])}%, die op de lamp ${nl(100 * u[1])}%.` + (sf.v > 8 ? ' De lamp voegt niets toe en wordt bijna niet geleerd.' : ''); };
  const sf = schuif('voorsprong', n => n + ' keer', () => bij());
  const blok = zet('blokplaat', b => {
    const u = M.blokkeren(sf.v, 10, 0.2), y = v => 186 - v * 150, x = i => 16 + (b - 90) * i / (u.length - 1);
    let s = lijn(16, y(0), b - 16, y(0), LIJN, 2) + lijn(16, y(1), b - 16, y(1), LIJN, 1);
    if (sf.v) s += lijn(x(sf.v), y(1), x(sf.v), y(0), INKT, 1.5, '4 5') + tekst(x(sf.v) + 6, 24, 'lamp erbij', { maat: 14 });
    const pad = (k, kleur) => `<path d="M${u.map((p, i) => `${x(i).toFixed(1)} ${y(p[k]).toFixed(1)}`).join('L')}" fill="none" stroke="${kleur}" stroke-width="4"/>`;
    const e = u[u.length - 1], dicht = Math.abs(e[0] - e[1]) < 0.12;
    return { h: 206, s: s + pad(0, PAARS) + pad(1, '#d79a00') + tekst(b - 66, y(e[0]) + (dicht ? -8 : 5), 'bel', { vet: true }) + tekst(b - 66, y(e[1]) + (dicht ? 18 : 5), 'lamp', { vet: true }) };
  }); bij();
})();
