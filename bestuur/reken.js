/* Alle rekenwerk, zonder browser, dus ook in Node na te rekenen. */
(function (wereld) {
  'use strict';
  /* Zetels verdelen zoals de Kieswet het doet: eerst volle kiesdelers, dan de restzetels één voor één naar het grootste gemiddelde
     (stemmen gedeeld door zetels plus één). drempel is een deel van de geldige stemmen; wie eronder zit, doet niet mee. */
  function verdeel(uitslag, zetels = 150, drempel = 0) {
    const totaal = uitslag.reduce((s, p) => s + p[1], 0), deler = totaal / zetels, grens = Math.max(deler, drempel * totaal);
    const mee = uitslag.map(p => p[1] >= grens), uit = uitslag.map((p, i) => mee[i] ? Math.floor(p[1] / deler) : 0);
    const vol = uit.slice(); let rest = zetels - uit.reduce((a, b) => a + b, 0); const restzetels = rest;
    while (rest-- > 0) { let b = -1; uitslag.forEach((p, i) => { if (mee[i] && (b < 0 || p[1] / (uit[i] + 1) > uitslag[b][1] / (uit[b] + 1))) b = i; }); uit[b]++; }
    return { zetels: uit, vol, restzetels, deler, totaal, weg: uitslag.reduce((s, p, i) => s + (mee[i] ? 0 : p[1]), 0) / totaal };
  }
  /* Macht tellen: alle combinaties van fracties langs. Een fractie is beslissend als de combinatie zonder haar de meerderheid verliest. */
  function macht(gewicht, nodig) {
    const n = gewicht.length, tel = new Array(n).fill(0); let win = 0, krap = 0;
    const som = new Int16Array(1 << n);
    for (let m = 1; m < 1 << n; m++) {
      const laag = 31 - Math.clz32(m & -m); som[m] = som[m & (m - 1)] + gewicht[laag];
      if (som[m] < nodig) continue;
      win++; let alle = true;
      for (let i = 0; i < n; i++) if (m >> i & 1) { if (som[m] - gewicht[i] < nodig) tel[i]++; else alle = false; }
      if (alle) krap++;
    }
    const samen = tel.reduce((a, b) => a + b, 0);
    return { beslissend: tel, aandeel: tel.map(t => t / samen), win, krap, alles: (1 << n) - 1 };
  }
  // Stemmen in een vlak: een fractie stemt voor als het voorstel dichter bij haar wens ligt dan haar speelruimte
  const afstand = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const steun = (fracties, punt) => fracties.map(f => afstand(f.wens, punt) <= f.ruimte);
  wereld.Reken = { verdeel, macht, afstand, steun };
})(typeof window === 'undefined' ? module.exports : window);
