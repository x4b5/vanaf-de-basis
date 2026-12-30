/* Al het rekenwerk, zonder browser, dus ook in Node na te rekenen: het slakkenhuis, de proeven en de gepubliceerde waarden waarmee je jezelf vergelijkt. */
(function (wereld) {
  'use strict';
  const klem = (x, a, b) => Math.min(b, Math.max(a, x));
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  /* Greenwood (1990): x is de plek op het basilair membraan, 0 bij de top (laag), 1 bij het begin (hoog). */
  const LENGTE = 33; // mm; gemiddeld 33,3 bij zeven gemeten slakkenhuizen
  const plek = f => klem(Math.log10(f / 165.4 + 0.88) / 2.1, 0, 1);
  const bijPlek = x => 165.4 * (10 ** (2.1 * x) - 0.88);
  // Glasberg en Moore (1990): breedte van een gehoorfilter in hertz, en hoeveel van een toon door het filter rond fc komt
  const erb = f => 24.7 * (4.37 * f / 1000 + 1);
  const filter = (f, fc) => { const p = 4 * fc / erb(fc), g = Math.abs(f - fc) / fc; return (1 + p * g) * Math.exp(-p * g); };

  // Krumhansl en Kessler (1982): hoe goed elke toon past na een toonsoort, op een schaal van 1 tot 7
  const PROFIEL = { groot: [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], klein: [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17] };
  const gem = a => a.reduce((s, x) => s + x, 0) / a.length;
  function samenhang(a, b) { const ma = gem(a), mb = gem(b); let t = 0, x = 0, y = 0; a.forEach((v, i) => { t += (v - ma) * (b[i] - mb); x += (v - ma) ** 2; y += (b[i] - mb) ** 2; }); return x && y ? t / Math.sqrt(x * y) : null; }

  // autocorrelatie van een klank uit boventonen: hoe goed de golf op zichzelf past na een verschuiving van tau seconden
  const zelfgelijk = (fs, tau) => gem(fs.map(f => Math.cos(2 * Math.PI * f * tau)));

  /* Van Noorden (1975): boven de bovenste grens hoor je altijd twee rijen, onder de onderste altijd een. T in ms, uitkomst in halve tonen.
     De formule 0,15 (T - 100) geldt voor ongeveer 110 tot 400 ms; daaronder loopt de grens vrijwel vlak, iets boven de onderste. */
  const samenGrens = T => Math.max(2, 0.15 * (T - 100)), splitsGrens = () => 1;

  // gewicht van elke zestiende in een maat van 4/4, naar Longuet-Higgins en Lee (1984)
  const GEWICHT = [0, -4, -3, -4, -2, -4, -3, -4, -1, -4, -3, -4, -2, -4, -3, -4];
  // een aanslag gevolgd door stilte op een zwaardere tel telt mee, met het verschil in gewicht
  function syncopen(slagen) {
    const n = slagen.length; let som = 0;
    for (let i = 0; i < n; i++) { if (!slagen[i]) continue; let zwaarst = -Infinity;
      for (let k = 1; k < n && !slagen[(i + k) % n]; k++) zwaarst = Math.max(zwaarst, GEWICHT[(i + k) % 16]);
      if (zwaarst > GEWICHT[i % 16]) som += zwaarst - GEWICHT[i % 16]; }
    return som;
  }

  // proef met twee keer twee: het hoofdeffect is het verschil tussen de gemiddelden
  function effecten(antwoorden) { const g = (k, v) => gem(antwoorden.filter(a => a[k] === v).map(a => a.cijfer)); return { tempo: g('snel', true) - g('snel', false), ladder: g('groot', true) - g('groot', false) }; }

  // tempo uit tikken: de middelste tussentijd, zodat een misser weinig uitmaakt. Half of dubbel tempo telt als hetzelfde.
  function tempo(tijden) { const d = tijden.slice(1).map((t, i) => t - tijden[i]).sort((a, b) => a - b), k = d.length >> 1; return 60 / (d.length % 2 ? d[k] : (d[k - 1] + d[k]) / 2); }
  function naast(bpm, echt) { let b = bpm; while (b < echt / Math.SQRT2) b *= 2; while (b > echt * Math.SQRT2) b /= 2; return { bpm: b, procent: (b / echt - 1) * 100 }; }

  const M = { klem, hz, LENGTE, plek, bijPlek, erb, filter, PROFIEL, gem, samenhang, zelfgelijk, samenGrens, splitsGrens, GEWICHT, syncopen, effecten, tempo, naast };
  if (typeof module !== 'undefined') module.exports = M; else wereld.Meten = M;
})(this);
