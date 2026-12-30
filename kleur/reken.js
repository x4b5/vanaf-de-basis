/* Al het rekenwerk van de pagina, zonder browser: ook in Node te laden en na te rekenen.
   Licht is een lijst van 61 getallen, een per 5 nanometer van 400 tot 700 (zie gegevens.js). */
(function (w) {
  'use strict';
  const G = w.Gegevens, N = G.golf.length;
  const som = f => { let s = 0; for (let i = 0; i < N; i++) s += f(i); return s; };
  const maal = (M, v) => M.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

  // van licht naar het scherm: XYZ (CIE 1931) en dan sRGB
  const xyz = licht => [G.X, G.Y, G.Z].map(k => som(i => k[i] * licht[i]));
  const NAAR = [[3.2404542, -1.5371385, -0.4985314], [-0.969266, 1.8760108, 0.041556], [0.0556434, -0.2040259, 1.0572252]];
  const VAN = [[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.072175], [0.0193339, 0.119192, 0.9503041]];
  const buig = x => x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
  const recht = x => x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  // Valt een kleur buiten wat een scherm kan, meng dan net genoeg grijs van dezelfde helderheid bij.
  function pas(lin) {
    const y = klem(0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]); let t = 1;
    lin.forEach(c => { if (c < 0) t = Math.min(t, y / (y - c)); if (c > 1) t = Math.min(t, (1 - y) / (c - y)); });
    return lin.map(c => klem(y + t * (c - y)));
  }
  const hex = lin => '#' + pas(lin).map(c => Math.round(255 * buig(c)).toString(16).padStart(2, '0')).join('');
  const lin = h => [1, 3, 5].map(i => recht(parseInt(h.slice(i, i + 2), 16) / 255));
  const naarLin = v => maal(NAAR, v), naarXyz = l => maal(VAN, l);

  // wit van de lamp wegrekenen (Von Kries met de Bradford-kegels)
  const BR = [[0.8951, 0.2664, -0.1614], [-0.7502, 1.7135, 0.0367], [0.0389, -0.0685, 1.0296]];
  const BI = [[0.9869929, -0.1470543, 0.1599627], [0.4323053, 0.5183603, 0.0492912], [-0.0085287, 0.0400428, 0.9684867]];
  const D65 = [0.95047, 1, 1.08883];
  // deel 0: niets wegrekenen, 1: alles
  function wegreken(v, wit, deel = 1) {
    const a = maal(BR, wit).map(x => Math.max(x, 0.02)), b = maal(BR, D65), k = maal(BR, v);
    return maal(BI, k.map((x, i) => x * (1 - deel + deel * b[i] / a[i])));
  }
  /* kleur van een ding onder een lamp. Een wit vel heeft altijd helderheid 1. */
  function onder(ding, lamp, deel = 0) {
    const L = typeof lamp === 'string' ? G.lampen[lamp] : lamp, wit = xyz(L), k = 1 / wit[1];
    const v = xyz(L.map((x, i) => x * ding[i] * k));
    return hex(naarLin(wegreken(v, wit.map(x => x * k), deel)));
  }
  const lab = (v, wit = D65) => { const f = v.map((x, i) => { const t = x / wit[i]; return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; }); return [116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])]; };
  const verschil = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));

  // één zuivere golflengte
  const tussen = (rij, nm, van = 400, stap = 5) => { const t = klem((nm - van) / stap, 0, rij.length - 1), i = Math.min(rij.length - 2, Math.floor(t)); return rij[i] + (t - i) * (rij[i + 1] - rij[i]); };
  function zuiver(nm, kracht = 1) {
    const v = [G.X, G.Y, G.Z].map(k => tussen(k, nm)), l = naarLin(v), o = l.map(c => Math.max(0, c)), top = Math.max(...o);
    const rand = nm < 430 ? 0.35 + 0.65 * (nm - 400) / 30 : nm > 640 ? 0.35 + 0.65 * (700 - nm) / 60 : 1;
    return hex(o.map(c => c / top * Math.max(0.12, rand) * kracht));
  }

  /* Kegels van één waarnemer, volgens CIE 170-1: pigment, gele vlek en lens.
     schuifL en schuifM: het pigment zoveel nanometer opschuiven. gelijk: M krijgt het pigment van L, verschoven. */
  const DIKTE = [0.5, 0.5, 0.4];
  function kegels({ leeftijd = 32, schuifL = 0, schuifM = 0, hybride = false } = {}) {
    const lens = i => (leeftijd <= 60 ? 1 + 0.02 * (leeftijd - 32) : 1.56 + 0.0667 * (leeftijd - 60)) * G.lens1[i] + G.lens2[i];
    return [0, 1, 2].map(k => {
      const pig = G.pigment[k === 1 && hybride ? 0 : k], s = [schuifL, schuifM, 0][k];
      return G.golf.map((nm, i) => nm * (1 - Math.pow(10, -DIKTE[k] * Math.pow(10, tussen(pig, nm - s, 380)))) * Math.pow(10, -0.35 * G.geelvlek[i] - lens(i)));
    });
  }
  const NORM = kegels().map(k => Math.max(...k));
  const vang = (K, licht) => K.map((k, j) => som(i => k[i] * licht[i]) / NORM[j]);
  const vangNm = (K, nm) => K.map((k, j) => tussen(k, nm) / NORM[j]);
  const lensdoor = (nm, leeftijd) => { const d = a => (a <= 60 ? 1 + 0.02 * (a - 32) : 1.56 + 0.0667 * (a - 60)) * tussen(G.lens1, nm); return Math.pow(10, d(20) - d(leeftijd)); };

  /* Meng een rode en een groene lamp tot het gele licht. Geeft het deel rood (0 tot 1) en de sterkte, voor L en M precies goed. */
  function gelijkmaken(K, geel = 589, rood = 670, groen = 546) {
    const g = vangNm(K, geel), r = vangNm(K, rood), h = vangNm(K, groen), det = r[0] * h[1] - r[1] * h[0];
    const a = (g[0] * h[1] - g[1] * h[0]) / det, b = (r[0] * g[1] - r[1] * g[0]) / det;
    return { rood: a, groen: b };
  }

  // kleurenblindheid nabootsen: matrices van Machado e.a. (2009) voor volledige uitval, tussenstappen lineair
  const BLIND = {
    protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
    deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
    tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]]
  };
  function blind(h, soort, mate = 1) { if (!BLIND[soort] || !mate) return h; const a = lin(h), b = maal(BLIND[soort], a); return hex(a.map((x, i) => klem(x + mate * (b[i] - x)))); }

  // tint (0-360) van het scherm naar de golflengte die er het dichtst bij ligt, gezien vanaf wit
  function hsl(h, s = 1, l = 0.5) { const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return '#' + [0, 8, 4].map(n => Math.round(255 * f(n)).toString(16).padStart(2, '0')).join(''); }
  const plek = v => { const s = v[0] + v[1] + v[2]; return [v[0] / s, v[1] / s]; };
  function golflengte(kleur) {
    const W = plek(D65), p = plek(naarXyz(lin(kleur))), hoek = q => Math.atan2(q[1] - W[1], q[0] - W[0]), doel = hoek(p); let best = 0, uit = 0;
    for (let nm = 460; nm <= 620; nm += 0.5) { const d = Math.abs(((hoek(plek([G.X, G.Y, G.Z].map(k => tussen(k, nm)))) - doel + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); if (!uit || d < best) { best = d; uit = nm; } }
    return uit;
  }
  // het licht dat het brein aanneemt wegdelen: per kanaal, in lineaire waarden
  const deel = (kleur, licht) => hex(lin(kleur).map((c, i) => c / licht[i]));

  w.Reken = { G, N, som, xyz, hex, lin, naarLin, naarXyz, onder, lab, verschil, zuiver, tussen, kegels, vang, vangNm, NORM, lensdoor, gelijkmaken, blind, hsl, golflengte, deel, wegreken, klem, D65 };
})(typeof window === 'undefined' ? globalThis.window : window);
