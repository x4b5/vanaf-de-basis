/* Een golfpakket van een vrij deeltje, gaussisch, dus met de kleinst mogelijke onzekerheid: Δx · Δp = ħ/2.
   Na tijd t is de breedte σ√(1 + (ħt / 2mσ²)²). De tekening is exact, alleen de golflengte in het pakket is gekozen om hem te kunnen zien. */
(function () {
  'use strict';
  const { $, K, vak, tekst, streep, lijn, pad, doek, getal, cijfers, lengte, macht, keuze, lus, rustig, bijMaat, f1 } = window.Kw, HB = 1.054571817e-34;
  const D = { elektron: { m: 9.1093837e-31, x0: 5e-11, x1: 2e-9, t: 1e-15, eenheid: 'femtoseconde', stap: 20, naam: 'het elektron' }, bacterie: { m: 1e-15, x0: 1e-10, x1: 1e-7, t: 3.15576e7, eenheid: 'jaar', stap: 100, naam: 'de bacterie' } };
  let wie = 'elektron', tijd = 0, vorig = 0, speelt = false;
  const dx = () => { const d = D[wie], q = +$('onz-x').value / 1000; return d.x0 * (d.x1 / d.x0) ** q; };
  const vaart = v => v >= 1000 ? `${getal(+(v / 1000).toPrecision(2))} kilometer per seconde` : v >= 1 ? `${getal(+v.toPrecision(2))} meter per seconde` : v * 3.15576e7 < 1 && v * 3.15576e7 > 1e-4 ? `${getal(+(v * 3.15576e7 * 1000).toPrecision(2), 2)} millimeter per jaar` : `${macht(v)} meter per seconde`;
  function teken() {
    const d = D[wie], s = dx(), dv = HB / 2 / s / d.m, st = s * Math.sqrt(1 + (HB * tijd * d.t / (2 * d.m * s * s)) ** 2), svg = $('p-onz'), [B, H] = doek(svg, 330), q = +$('onz-x').value / 1000;
    const helft = (y0, breed, golven, kl, bleek, kop) => { const h = 104, px = Math.max(3, breed), pts = Array.from({ length: 361 }, (_, i) => { const x = i / 360 * B, u = (x - B / 2) / px; return [x, Math.exp(-u * u / 2)]; }); return pad(`M0 ${y0}L` + pts.map(([x, a]) => `${f1(x)} ${f1(y0 - a * h)}`).join('L') + `L${B} ${y0}Z`, bleek) + (golven ? lijn(pts.map(([x, a]) => [x, y0 - a * h / 2 - Math.sqrt(a) * h / 2 * Math.cos((x - B / 2) / 9)]), kl, 2.5) : lijn(pts.map(([x, a]) => [x, y0 - a * h]), kl, 3)) + streep(0, y0, B, y0, 2.5, K.inkt) + tekst(10, y0 - h - 14, kop, 15, 'text-anchor="start" font-weight="600"'); };
    const wx = 7 * 14 ** q * (st / s), wv = 98 * 14 ** -q;
    svg.innerHTML = helft(152, Math.min(wx, B * 2), true, K.golf, K.golfZacht, 'Waar is het?') + helft(312, wv, false, K.energie, K.energieBleek, 'Hoe snel gaat het, en welke kant op?');
    $('o-onz-x').textContent = lengte(s).replace('0,', '0,'); const g = (1.6 * s);
    $('onz-plek').textContent = lengte(st); $('onz-v').textContent = vaart(dv); $('onz-tijd').textContent = tijd ? `${getal(tijd, 1)} ${d.eenheid}` : 'begin';
    $('onz-tekst').textContent = wie === 'elektron' ? (tijd > 3 ? (st / s > 3 ? `Zonder dat iets het aanraakt, is de plaats van het elektron ${getal(+(st / s).toPrecision(2))} keer zo onzeker geworden. Hoe krapper je begint, hoe sneller dat gaat.` : 'Een pakket dat al breed begint, loopt veel langzamer uit.') : s < 1.1e-10 ? 'Zo krap zit een elektron in een atoom. Dan ligt zijn snelheid maar vast tot op duizend kilometer per seconde. Laat de tijd lopen en kijk wat er gebeurt.' : 'Het elektron heeft hier meer ruimte, en daardoor ligt zijn snelheid preciezer vast. Allebei tegelijk heel precies kan niet.') : `Dezelfde regel, maar een bacterie is een miljard keer een miljoen keer zo zwaar als een elektron. ${tijd ? `Daarom groeit de onzekerheid in haar plaats heel langzaam, hier met ongeveer ${vaart(dv)}. En dat geldt alleen als er al die tijd niets tegen de bacterie botst, wat in het echt voortdurend gebeurt.` : 'Daardoor is de onzekerheid in haar snelheid onmerkbaar klein.'}`;
  }
  const vraag = lus($('p-onz'), t => { if (!speelt) return false; const d = D[wie], dt = Math.min(50, t - vorig || 16); vorig = t; tijd += dt / 5000 * d.stap; if (tijd >= d.stap) { tijd = d.stap; stop(); } teken(); return speelt; });
  const knop = $('onz-loop'), stop = () => { speelt = false; knop.textContent = tijd ? 'Begin opnieuw' : 'Laat los'; };
  knop.addEventListener('click', () => { if (speelt || tijd) { tijd = 0; speelt = false; stop(); teken(); return; } if (rustig()) { tijd = D[wie].stap; stop(); teken(); return; } speelt = true; vorig = 0; knop.textContent = 'Terug naar begin'; vraag(); });
  $('onz-x').addEventListener('input', () => { tijd = 0; stop(); teken(); }); keuze($('onz-wie'), 'wie', w => { wie = w; tijd = 0; stop(); teken(); })('elektron'); bijMaat(teken);
})();
