/* Rekenmodellen van de verdieping: batch, scheve verdeling en groei tegen zuinigheid. */
(function () {
  'use strict';
  const { $, vak, pad, woord, maat, bij, f1 } = window.Teken, C = window.Cijfers;
  const op = (ids, f) => { ids.forEach(id => $(id).addEventListener('input', f)); bij(f); };
  op(['d-n', 'd-b'], () => {
    const n = Number($('d-n').value), b = Number($('d-b').value), wh = 1.1 * 7000 * n / (b * 30) / 3600;
    $('o-d-n').textContent = C.nl(n, 0) + ' tokens'; $('o-d-b').textContent = b;
    $('d-uit').textContent = `E = 1,1 · 7.000 · ${C.nl(n, 0)} / (${b} · 30) = ${C.nl(wh * 3600, 0)} joule, dus ${C.nl(wh, 2)} wattuur. ` + (b < 8 ? 'Bijna de hele server wacht op één of enkele gesprekken. Dat is erg onzuinig.' : wh < 0.6 && wh > 0.15 ? 'Dat ligt in de buurt van de gepubliceerde 0,24 tot 0,34.' : wh > 3 ? 'Lange antwoorden, zoals bij modellen die eerst nadenken, tellen recht evenredig door.' : '');
  });
  // cumulatieve normale verdeling (Abramowitz en Stegun 7.1.26)
  const phi = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2), e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x / 2); return x >= 0 ? (1 + e) / 2 : (1 - e) / 2; };
  op(['d-s'], () => {
    const s = Number($('d-s').value), med = 0.297, gem = med * Math.exp(s * s / 2), deel = phi(s - 1.28155), svg = $('scheef'), b = maat(svg, 240);
    $('o-d-s').textContent = C.nl(s, 2);
    if (b) {
      const max = 3, X = w => 20 + (b - 40) * w / max, f = w => Math.exp(-(Math.log(w / med) ** 2) / (2 * s * s)) / (w * s), P = []; let top = 0;
      for (let i = 1; i <= 300; i++) { const w = i / 300 * max, y = f(w); P.push([w, y]); top = Math.max(top, y); }
      const Y = v => 190 - v / top * 130, d = P.map(([w, v], i) => (i ? 'L' : 'M') + f1(X(w)) + ' ' + f1(Y(v))).join('');
      const streep = (w, t, h, k) => w > max ? '' : pad(`M${f1(X(w))} 190V${h}`, 'none', 2.5, k) + woord(X(w) + 6, h + 12, t, 14.5, 'class="vet"');
      svg.innerHTML = pad(d + `L${f1(X(max))} 190L${f1(X(0.01))} 190Z`, '#c8cdff', 2, C.KLEUR.ai) + pad(`M20 190H${b - 20}`) + streep(med, 'mediaan', 18, 'var(--ti)') + streep(gem, 'gemiddelde', 44, '#d8434e') + [0, 1, 2, 3].map(w => woord(X(w), 212, w, 14.5, 'text-anchor="middle"')).join('') + woord(b - 20, 232, 'wattuur per vraag', 14.5, 'text-anchor="end"');
    }
    $('s-uit').textContent = `Mediaan 0,30 en gemiddelde ${C.nl(gem, 2)} wattuur. De zwaarste tien procent van de vragen gebruikt ${C.nl(deel * 100, 0)} procent van de stroom.`;
  });
  op(['d-g', 'd-z'], () => {
    const g = Number($('d-g').value), z = Number($('d-z').value), r = g / z, svg = $('groei'), b = maat(svg, 250), W = [0, 1, 2, 3, 4, 5].map(t => 155 * r ** t), eind = W[5], max = Math.max(600, Math.min(eind, 4000));
    $('o-d-g').textContent = C.nl(g, 1) + ' keer'; $('o-d-z').textContent = C.nl(z, 1) + ' keer';
    if (b) {
      const br = (b - 30) / 6, Y = w => Math.min(w, max * 1.04) / max * 170;
      svg.innerHTML = `<clipPath id="gk"><rect width="${b}" height="250"/></clipPath><g clip-path="url(#gk)">` + pad(`M10 ${f1(210 - Y(465))}H${b - 10}`, 'none', 2, '#d8434e', 'stroke-dasharray="6 5"') + W.map((w, i) => vak(15 + i * br + 5, 210 - Y(w), br - 10, Y(w), C.KLEUR.ai, 2) + woord(15 + i * br + br / 2, Math.max(203 - Y(w), 16), w < 1000 ? C.nl(w, 0) : C.grof(w), 14.5, 'text-anchor="middle" class="vet"') + woord(15 + i * br + br / 2, 230, 2025 + i, 14.5, 'text-anchor="middle"')).join('') + '</g>';
    }
    $('g-uit').textContent = `Het totaal verandert elk jaar met een factor ${C.nl(r, 2)}. In 2030 is dat ${eind < 1000 ? C.nl(eind, 0) : C.grof(eind)} terawattuur. ` + (r > 1.02 ? 'Het gebruik wint van de zuinigheid.' : r < 0.98 ? 'De zuinigheid wint van het gebruik.' : 'Ze houden elkaar in evenwicht.') + ' De rode stippellijn is de verwachting van het IEA.';
  });
})();
