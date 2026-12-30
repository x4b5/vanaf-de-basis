/* Waar houdt groen op en begint blauw? Zes tot acht keer kiezen, steeds tussen de vorige grenzen. */
(function () {
  'use strict';
  const { vak, pad, tekst, lijn, zet, $, reeks, INKT, WIT } = T;
  let laag = 140, hoog = 210, nu = 180, beurt = 0, klaar = false; const BEURT = 8;
  const kleur = h => Reken.hsl(h, 0.9, 0.42);
  const plaat = zet('grensplaat', b => {
    const h = b < 560 ? 160 : 200; if (!klaar) return { h, s: vak(0, 0, b, h, kleur(nu), 14) };
    const x0 = 20, br = b - 40, x = t => x0 + br * (t - 140) / 70, y = 56, g = (laag + hoog) / 2; let s = reeks(70, i => vak(x(140 + i), y, br / 70 + 0.6, 60, kleur(140.5 + i))).join('');
    s += lijn(x(g), y - 12, x(g), y + 72, INKT, 5) + tekst(x(g), y - 22, 'jouw grens', { anker: g > 198 ? 'end' : g < 152 ? 'start' : 'middle', vet: 1 }) + lijn(x(174), y + 60, x(174), y + 82, INKT, 3) + tekst(x(174), y + 102, 'de middelste bezoeker van ismy.blue', { anker: 'middle', maat: 14.5 });
    return { h: 180, s };
  });
  function kies(blauw) {
    if (blauw) hoog = nu; else laag = nu; beurt++;
    if (beurt >= BEURT || hoog - laag < 1.5) { klaar = true; const g = Math.round((laag + hoog) / 2); Uitslag.grens = g; dispatchEvent(new Event('uitslag')); $('grens-tekst').textContent = `Jouw grens ligt bij tint ${g} op de kleurencirkel van het scherm. ` + (g < 171 ? 'Turkoois noem je dus al snel blauw.' : g > 177 ? 'Turkoois is voor jou nog groen.' : 'Dat is vrijwel dezelfde plek als bij de middelste bezoeker van ismy.blue.'); $('grens-weer').hidden = false; $('groenkeus').hidden = $('blauwkeus').hidden = true; }
    else { nu = (laag + hoog) / 2 + (Math.random() - 0.5) * (hoog - laag) * 0.2; $('grens-tekst').textContent = `Kleur ${beurt + 1}. Kies snel, zonder te twijfelen.`; }
    plaat();
  }
  $('groenkeus').addEventListener('click', () => kies(false)); $('blauwkeus').addEventListener('click', () => kies(true));
  $('grens-weer').addEventListener('click', () => { laag = 140; hoog = 210; nu = 165 + Math.random() * 20; beurt = 0; klaar = false; $('grens-weer').hidden = true; $('groenkeus').hidden = $('blauwkeus').hidden = false; $('grens-tekst').textContent = 'Kleur 1. Kies snel, zonder te twijfelen.'; plaat(); });

  zet('talen', b => {
    const smal = b < 620, x0 = smal ? 16 : 130, br = b - x0 - 16, bh = 40; let y = 16, s = '';
    s += reeks(60, i => { const t = i / 60, h = 95 + 150 * t; return vak(x0 + br * t, y, br / 60 + 0.6, 34, Reken.hsl(h, 0.75, 0.42 + 0.14 * Math.sin(t * 5))); }).join(''); y += 34 + 14;
    [['Nederlands', [[0, 0.52, 'groen'], [0.52, 1, 'blauw']]], ['Russisch', [[0, 0.5, 'zeljonyj'], [0.5, 0.74, 'goloeboj'], [0.74, 1, 'sinij']]], ['Himba', [[0, 1, 'burou']]]].forEach(([taal, d]) => {
      if (smal) { s += tekst(x0, y + 14, taal, { vet: 1 }); y += 22; } else s += tekst(16, y + 26, taal, { vet: 1 });
      d.forEach(([a, c, w]) => { s += vak(x0 + br * a + 2, y, br * (c - a) - 4, bh, WIT, 8, `stroke="${INKT}" stroke-width="2"`) + tekst(x0 + br * (a + c) / 2, y + 26, w, { anker: 'middle' }); }); y += bh + 12;
    });
    return { h: y + 4, s };
  });
})();
