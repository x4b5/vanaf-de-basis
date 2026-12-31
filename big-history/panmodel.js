/* Een plak vloeistof die van onderen wordt verwarmd (Rayleigh-Bénardconvectie), in twee dimensies en met gladde randen.
   Eindige verschillen op een rooster. De eenheid van lengte is de hoogte, van tijd hoogte²/warmtegeleiding.
   Toets: Rayleigh rekende in 1916 uit dat stroming begint bij Ra = 27π⁴/4 = 657,5. Dit rooster begint daar ook, op een paar procent na. */
(function () {
  'use strict';
  const H = 16, B = 90, h = 1 / H, L = B * h, KRIT = 27 * Math.PI ** 4 / 4, DT = 0.0006, N = H - 1; // binnenrijen 1..H-1
  const S = Array.from({ length: N }, (_, k) => Float64Array.from({ length: N }, (_, j) => Math.sin(Math.PI * (k + 1) * (j + 1) / H)));
  const lam = Array.from({ length: N }, (_, k) => 2 - 2 * Math.cos(Math.PI * (k + 1) / H));
  // een ronde rij vergelijkingen: -x[i-1] + d·x[i] - x[i+1] = f[i], rond in de breedte. De inverse is een vaste, symmetrische kern.
  const kern = lam.map(l => { const d = 2 + l, q = (d - Math.sqrt(d * d - 4)) / 2, u = Float64Array.from({ length: B }, (_, n) => (q ** n + q ** (B - n)) / ((1 / q - q) * (1 - q ** B))); return u; });
  function maak(zaad) {
    let z = zaad; const dob = () => { z = (z * 16807) % 2147483647; return z / 2147483647 - 0.5; };
    const vak = () => Array.from({ length: H + 1 }, () => new Float64Array(B));
    let T = vak(), W = vak(), T2 = vak(), W2 = vak(); const psi = vak(), hat = Array.from({ length: N }, () => new Float64Array(B)), uit = Array.from({ length: N }, () => new Float64Array(B));
    for (let j = 0; j <= H; j++) for (let i = 0; i < B; i++) T[j][i] = 1 - j * h + (j && j < H ? dob() * 0.02 : 0);
    const m = {
      r: 0, H, B, L, T: () => T, psi,
      los() { // stroomfunctie uit de draaiing: -∇²ψ = ω
        for (let k = 0; k < N; k++) { const a = hat[k]; a.fill(0); for (let j = 0; j < N; j++) { const s = S[k][j], w = W[j + 1]; for (let i = 0; i < B; i++) a[i] += s * w[i]; } const u = uit[k], K = kern[k]; for (let i = 0; i < B; i++) { let v = 0; for (let n = 0; n < B; n++) { let c = i - n; if (c < 0) c += B; const g = K[c]; if (g > 1e-7) v += g * a[n]; } u[i] = v; } }
        const f = 2 / H * h * h; for (let j = 0; j < N; j++) { const p = psi[j + 1]; p.fill(0); for (let k = 0; k < N; k++) { const s = S[k][j] * f, u = uit[k]; for (let i = 0; i < B; i++) p[i] += s * u[i]; } }
      },
      stap() {
        m.los(); const Ra = m.r * KRIT, c = DT / (h * h), v = DT / (4 * h * h), g = DT * Ra / (2 * h);
        for (let j = 1; j < H; j++) { const t = T[j], w = W[j], to = T[j - 1], tb = T[j + 1], wo = W[j - 1], wb = W[j + 1], p = psi[j], po = psi[j - 1], pb = psi[j + 1];
          for (let i = 0; i < B; i++) { const l = i ? i - 1 : B - 1, r = i < B - 1 ? i + 1 : 0, uy = pb[i] - po[i], ux = p[r] - p[l];
            // u = ψ_y, w = -ψ_x
            T2[j][i] = t[i] + c * (t[l] + t[r] + to[i] + tb[i] - 4 * t[i]) - v * (uy * (t[r] - t[l]) - ux * (tb[i] - to[i]));
            W2[j][i] = w[i] + c * (w[l] + w[r] + wo[i] + wb[i] - 4 * w[i]) - v * (uy * (w[r] - w[l]) - ux * (wb[i] - wo[i])) + g * (t[r] - t[l]); } }
        T2[0].fill(1); T2[H].fill(0); [T, T2] = [T2, T]; [W, W2] = [W2, W];
      },
      schud() { for (let j = 1; j < H; j++) for (let i = 0; i < B; i++) T[j][i] += dob() * 0.02; },
      snel(x, y) { const i = ((x / h) % B + B) % B, j = Math.max(0.01, Math.min(H - 0.01, y / h)), a = Math.floor(i), b = Math.floor(j), fx = i - a, fy = j - b, r = (a + 1) % B, p = psi; return [((p[b + 1][a] - p[b][a]) * (1 - fx) + (p[b + 1][r] - p[b][r]) * fx) / h, -((p[b][r] - p[b][a]) * (1 - fy) + (p[b + 1][r] - p[b + 1][a]) * fy) / h]; },
      sterk() { let s = 0; for (let j = 1; j < H; j++) for (let i = 0; i < B; i++) s = Math.max(s, Math.abs(psi[j][i])); return s; },
      nu() { let s = 0; for (let i = 0; i < B; i++) s += (-3 * T[0][i] + 4 * T[1][i] - T[2][i]) / (2 * h); return -s / B; }
    };
    m.los(); return m;
  }
  window.Pan = { maak, KRIT, DT };
})();
