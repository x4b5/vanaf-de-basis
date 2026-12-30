/* Al het geluid van deze pagina, uitgerekend uit golfvormen. Er zit geen opname in, en geen noot van Morphine zelf: het stuk hieronder is voor
   deze pagina geschreven, met dezelfde bezetting. Alles in dit bestand is gewoon rekenwerk en draait dus ook in Node, om na te meten. */
(function (wereld) {
  'use strict';
  const SR = 24000, BPM = 92, TEL = 60 / BPM, MATEN = 8, DUUR = MATEN * 4 * TEL, N = Math.round(DUUR * SR), hz = m => 440 * 2 ** ((m - 69) / 12);

  /* één periode van een golf, uit een lijst sterktes van boventonen */
  const L = 2048;
  function tabel(sterk) { const t = new Float32Array(L + 1); sterk.forEach((a, k) => { for (let i = 0; i <= L; i++) t[i] += a * Math.sin(2 * Math.PI * (k + 1) * i / L + k * k * 0.7); }); let top = 0; for (const v of t) top = Math.max(top, Math.abs(v)); return t.map(v => v / top); }
  const uit = (t, fase) => { const p = (fase - Math.floor(fase)) * L, i = p | 0; return t[i] + (t[i + 1] - t[i]) * (p - i); };
  const rij = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1));
  const DOF = tabel(rij(8, k => 1 / k ** 2.1)), FEL = tabel(rij(26, k => 1 / k ** 1.05));
  // een saxofoon versterkt boventonen rond een paar vaste hoogtes, welke noot je ook speelt
  const buis = f => (1 / (1 + ((f - 520) / 330) ** 2) + 0.42 / (1 + ((f - 1350) / 480) ** 2) + 0.12 / (1 + ((f - 2600) / 700) ** 2) + 0.05);
  const riet = m => tabel(rij(Math.min(30, Math.floor(9500 / hz(m))), k => buis(k * hz(m)) / k ** 0.35));
  let zaad = 7; const ruis = () => { zaad = (zaad * 16807) % 2147483647; return zaad / 1073741823.5 - 1; };
  // laat door rond f; hoe hoger q, hoe smaller
  function band(f, q) { let a = 0, b = 0; const w = 2 * Math.sin(Math.PI * f / SR); return x => { a += w * b; b += w * (x - a - b / q); return b; }; }

  /* BAS: twee snaren, d en a, met één slide eroverheen. [tel, duur, van, naar]: de slide glijdt van fret naar fret. */
  const A = [[0, 1.5, 0, 0], [1.67, 0.9, 1, 3], [2.67, 1.2, 5, 3], [4, 1.5, 0, 0], [5.67, 0.9, 5, 7], [6.67, 1.25, 5, 3]], B = [[0, 1.5, 3, 5], [1.67, 0.9, 5, 5], [2.67, 1.2, 8, 7], [4, 1.5, 5, 5], [5.67, 0.9, 3, 0], [6.67, 1.25, 3, 1]];
  const RIFF = [[0, A], [8, A], [16, B], [24, A]].flatMap(([t, r]) => r.map(n => [n[0] + t, ...n.slice(1)]));
  function bas() {
    const x = new Float32Array(N);
    for (const [t, d, van, naar] of RIFF) { const b = Math.round(t * TEL * SR), n = Math.round(d * TEL * SR); let p1 = 0, p2 = 0;
      for (let i = 0; i < n && b + i < N; i++) { const s = i / SR, fret = van + (naar - van) * Math.min(1, s / 0.16) ** 0.7 + 0.07 * Math.sin(2 * Math.PI * 5 * s) * Math.min(1, Math.max(0, s - 0.25) * 4);
        p1 += hz(38 + fret) / SR; p2 += hz(45 + fret) / SR; const fel = Math.exp(-s / 0.32) * 0.75, sterk = Math.min(1, s / 0.004) * Math.exp(-s / 1.1) * Math.min(1, (n - i) / (0.03 * SR));
        const y = (uit(DOF, p1) + 0.85 * uit(DOF, p2)) * (1 - fel) + (uit(FEL, p1) + 0.85 * uit(FEL, p2)) * fel; x[b + i] += Math.tanh(1.5 * y * sterk + 0.12) - Math.tanh(0.12); } }
    return x;
  }

  /* SAX: [tel, duur, toets, kracht] */
  const LIJN = [[8, 2.6, 50, 0.7], [10.67, 0.5, 53, 0.7], [11.33, 0.6, 55, 0.8], [12, 1.5, 57, 0.9], [13.67, 0.3, 55, 0.7], [14, 1.7, 53, 0.8],
    [16, 0.55, 55, 0.9], [16.67, 0.3, 57, 0.8], [17, 1.5, 60, 1], [18.67, 0.3, 57, 0.8], [19, 0.9, 55, 0.9], [20, 0.55, 55, 0.9], [20.67, 0.3, 57, 0.8], [21, 0.9, 62, 1], [22, 1.8, 60, 1],
    [24, 1.3, 57, 1], [25.67, 0.3, 56, 0.9], [26, 0.6, 55, 0.9], [26.67, 1.1, 53, 0.9], [28, 3, 50, 0.9]];
  function blaas(x, noten, breed = 1) {
    for (const [t, d, m, k] of noten) { const b = Math.round(t * TEL * SR), n = Math.round(d * TEL * SR), w = riet(m), adem = band(1100, 1.2); let p = 0;
      for (let i = 0; i < n && b + i < x.length; i++) { const s = i / SR, sch = -0.9 * Math.exp(-s / 0.035) + 0.16 * Math.sin(2 * Math.PI * 5.2 * s) * Math.min(1, Math.max(0, s - 0.3) * 3); p += hz(m + sch) / SR;
        const sterk = Math.min(1, s / 0.03) * (0.78 + 0.22 * Math.exp(-s / 0.12)) * Math.min(1, (n - i) / (0.05 * SR)), grom = 1 - 0.22 * k * (0.5 + 0.5 * Math.sin(2 * Math.PI * 31 * s)); x[b + i] += breed * k * (Math.tanh(1.7 * uit(w, p) * sterk * grom) * 0.8 + adem(ruis()) * 0.05 * sterk); } }
    return x;
  }
  const sax = () => blaas(new Float32Array(N), LIJN);

  /* DRUMS zonder bekkens. De trommels staan op d en a, dezelfde tonen als de bas. */
  function drums() {
    const x = new Float32Array(N);
    const slag = (t, soort, k = 1) => { const b = Math.round(t * TEL * SR), f = band(2100, 0.8); let p = 0; const n = Math.round(SR * 0.45);
      for (let i = 0; i < n && b + i < N; i++) { const s = i / SR; let y;
        if (soort === 'groot') { p += (hz(26) + 70 * Math.exp(-s / 0.025)) / SR; y = Math.sin(2 * Math.PI * p) * Math.exp(-s / 0.14) * 1.1; }
        else if (soort === 'snaar') { p += hz(50) * (1 + 0.25 * Math.exp(-s / 0.012)) / SR; y = Math.sin(2 * Math.PI * p) * Math.exp(-s / 0.07) * 0.45 + f(ruis()) * Math.exp(-s / 0.085) * 0.75; }
        else if (soort === 'rand') { y = Math.sin(2 * Math.PI * 1450 * s) * Math.exp(-s / 0.009) * 0.5 + f(ruis()) * Math.exp(-s / 0.012) * 0.3; }
        else { p += hz(soort) * (1 + 0.3 * Math.exp(-s / 0.03)) / SR; y = Math.sin(2 * Math.PI * p) * Math.exp(-s / 0.16) * 0.8; }
        x[b + i] += k * y * Math.min(1, (n - i) / 400); } };
    for (let m = 0; m < MATEN; m++) { const t = m * 4; slag(t, 'groot'); slag(t + 1.67, 'groot', 0.7); slag(t + 2.67, 'groot', 0.85); slag(t + 1, 'snaar', 0.85); slag(t + 3, 'snaar'); [0.67, 2, 2.33].forEach(h => slag(t + h, 'rand', 0.6)); if (m % 4 === 3) { slag(t + 3.33, 45, 0.9); slag(t + 3.67, 38, 0.9); } else slag(t + 3.67, 'rand', 0.6); }
    return x;
  }

  /* De gitaar die er niet was: volle akkoorden met vervorming, door alles heen. */
  function gitaar() {
    const x = new Float32Array(N), grond = [[0, 38], [8, 38], [16, 43], [22, 38], [24, 38], [32, 0]]; let d1 = 0, laag = 0; const w = 1 - Math.exp(-2 * Math.PI * 4200 / SR), h = 1 - Math.exp(-2 * Math.PI * 95 / SR);
    for (let k = 0; k < 64; k++) { const t = Math.floor(k / 2) + (k % 2 ? 0.67 : 0), g = grond.filter(r => r[0] <= t).pop()[1], b = Math.round(t * TEL * SR), n = Math.round((k % 2 ? 0.33 : 0.67) * TEL * SR), st = [0, 7, 12, 15, 19, 24].map(i => hz(g + i) / SR);
      for (let i = 0; i < n && b + i < N; i++) { const s = i / SR; let y = 0; st.forEach((f, j) => { y += uit(FEL, f * i + j * 0.13); }); x[b + i] += Math.tanh(1.4 * y * Math.exp(-s / 0.7) * Math.min(1, s / 0.004) * (k % 2 ? 0.75 : 1) * Math.min(1, (n - i) / 200)); } }
    for (let i = 0; i < N; i++) { d1 += w * (x[i] - d1); laag += h * (d1 - laag); x[i] = d1 - laag; }
    return x;
  }

  /* de sterkte per boventoon, voor de proeven met losse tonen */
  const spectrumRiet = m => rij(24, k => buis(k * hz(m)) / k ** 0.35);

  /* Ruwheid van een stel tonen, naar Plomp en Levelt (1965) met de formule van Sethares (1993). [frequentie, sterkte] */
  function ruw(tonen) { let s = 0; for (let i = 0; i < tonen.length; i++) for (let j = i + 1; j < tonen.length; j++) { const [f, a] = tonen[i][0] < tonen[j][0] ? tonen[i] : tonen[j], [g, b] = tonen[i][0] < tonen[j][0] ? tonen[j] : tonen[i], v = 0.24 / (0.021 * f + 19) * (g - f); s += Math.min(a, b) * (Math.exp(-3.5 * v) - Math.exp(-5.75 * v)); } return s; }
  const boven = (m, n = 7) => rij(n, k => [k * hz(m), 0.8 ** (k - 1)]);
  const erb = f => 24.7 * (4.37 * f / 1000 + 1);

  const K = { SR, BPM, TEL, N, DUUR, hz, RIFF, LIJN, bas, sax, drums, gitaar, spectrumRiet, ruw, boven, erb, rij };
  if (typeof module !== 'undefined' && module.exports) module.exports = K; else wereld.Rekenklank = K;
})(typeof window === 'undefined' ? globalThis : window);
