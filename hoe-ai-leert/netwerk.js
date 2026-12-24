/* Een echt neuraal netwerk, zonder bibliotheek: 196 hokjes erin, 20 cellen in het midden, 10 antwoorden eruit.
   Leren gaat per voorbeeld: vooruit rekenen, de fout meten, de schuld terugrekenen en elk gewicht een tikje bijdraaien. */
(function () {
  'use strict';
  const IN = 196, CELLEN = 20, UIT = 10, KRIMP = 1e-3; // KRIMP laat gewichten die niets doen langzaam naar nul zakken

  // Toeval met een vast begin, zodat een netwerk na 'opnieuw' te herhalen is.
  function dobbel(zaad) { let s = zaad % 2147483647 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; }

  function maak(zaad) {
    const r = dobbel(zaad), klok = () => Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r());
    r(); r();
    return {
      W: Float32Array.from({ length: CELLEN * IN }, () => klok() * 0.08), b: new Float32Array(CELLEN),
      V: Float32Array.from({ length: UIT * CELLEN }, () => klok() * 0.2), c: new Float32Array(UIT),
      h: new Float32Array(CELLEN), uit: new Float32Array(UIT), schuld: new Float32Array(CELLEN), gezien: 0
    };
  }
  const kopie = n => ({ ...n, W: n.W.slice(), b: n.b.slice(), V: n.V.slice(), c: n.c.slice(), h: n.h.slice(), uit: n.uit.slice(), schuld: n.schuld.slice() });
  const beste = rij => rij.indexOf(Math.max(...rij));

  function kijk(n, x) {
    const { W, b, V, c, h, uit } = n;
    for (let j = 0; j < CELLEN; j++) {
      let som = b[j];
      for (let i = 0; i < IN; i++) som += W[j * IN + i] * x[i];
      h[j] = som > 0 ? som : 0;
    }
    let top = -Infinity, totaal = 0;
    for (let k = 0; k < UIT; k++) {
      let som = c[k];
      for (let j = 0; j < CELLEN; j++) som += V[k * CELLEN + j] * h[j];
      uit[k] = som; if (som > top) top = som;
    }
    for (let k = 0; k < UIT; k++) totaal += uit[k] = Math.exp(uit[k] - top);
    for (let k = 0; k < UIT; k++) uit[k] /= totaal;
    return beste(uit);
  }

  function leer(n, x, goed, tik) {
    kijk(n, x);
    const { W, b, V, c, h, uit, schuld } = n;
    schuld.fill(0);
    for (let k = 0; k < UIT; k++) {
      const fout = uit[k] - (k === goed ? 1 : 0);
      for (let j = 0; j < CELLEN; j++) { const p = k * CELLEN + j; schuld[j] += fout * V[p]; V[p] -= tik * (fout * h[j] + KRIMP * V[p]); }
      c[k] -= tik * fout;
    }
    for (let j = 0; j < CELLEN; j++) {
      if (h[j] <= 0) continue; // een cel die zweeg, had geen aandeel in de fout
      for (let i = 0; i < IN; i++) { const p = j * IN + i; W[p] -= tik * (schuld[j] * x[i] + KRIMP * W[p]); }
      b[j] -= tik * schuld[j];
    }
    n.gezien++;
  }

  // Het examen: hoeveel voorbeelden goed, in totaal en per cijfer. Hier leert het netwerk niets van.
  function examen(n, set) {
    const goed = new Array(UIT).fill(0), aantal = new Array(UIT).fill(0);
    for (const v of set) { aantal[v.y]++; if (kijk(n, v.x) === v.y) goed[v.y]++; }
    return { deel: goed.reduce((a, g) => a + g, 0) / set.length, per: goed.map((g, k) => g / aantal[k]) };
  }

  /* Een tekening klaarmaken zoals de makers van MNIST dat deden: het cijfer past in 20 bij 20 hokjes, met het zwaartepunt in het
     midden van 28 bij 28. Daarna gaan elke vier hokjes samen in één: 14 bij 14. */
  const groot = document.createElement('canvas'), klein = document.createElement('canvas');
  function lees(doek) {
    const z = doek.width, bron = doek.getContext('2d').getImageData(0, 0, z, z).data;
    let l = z, r = -1, t = z, o = -1, m = 0, mx = 0, my = 0;
    for (let y = 0; y < z; y++) for (let x = 0; x < z; x++) {
      const a = bron[(y * z + x) * 4 + 3];
      if (a < 20) continue;
      if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > o) o = y;
      m += a; mx += a * (x + 0.5); my += a * (y + 0.5);
    }
    if (r < 0) return null;
    const schaal = 20 / Math.max(r - l + 1, o - t + 1), F = 8; // eerst acht keer te groot, dan zelf middelen: elke browser verkleint anders
    groot.width = groot.height = 28 * F;
    const g = groot.getContext('2d', { willReadFrequently: true });
    g.setTransform(schaal * F, 0, 0, schaal * F, (14 - mx / m * schaal) * F, (14 - my / m * schaal) * F);
    g.drawImage(doek, 0, 0);
    const d = g.getImageData(0, 0, 28 * F, 28 * F).data, uit = new Float32Array(IN), B = 2 * F;
    for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) {
      let s = 0;
      for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) s += d[((j * B + y) * 28 * F + i * B + x) * 4 + 3];
      uit[j * 14 + i] = s / (B * B * 255);
    }
    return uit;
  }

  // De voorbeelden staan als één groot vel in een png: rij na rij, en telkens 0 tot en met 9.
  async function laad(adres) {
    const img = new Image();
    img.src = adres;
    await img.decode();
    const kol = img.width / 14, rij = img.height / 14;
    klein.width = img.width; klein.height = img.height;
    const g = klein.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, img.width, img.height).data;
    return Array.from({ length: kol * rij }, (_, n) => {
      const x = new Float32Array(IN), x0 = n % kol * 14, y0 = Math.floor(n / kol) * 14;
      for (let i = 0; i < IN; i++) x[i] = d[((y0 + Math.floor(i / 14)) * img.width + x0 + i % 14) * 4] / 255;
      return { x, y: n % 10 };
    });
  }

  window.Netwerk = { IN, CELLEN, UIT, maak, kopie, kijk, leer, examen, lees, laad, beste, dobbel };
})();
