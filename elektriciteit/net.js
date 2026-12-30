/* Rekent een schakeling door met de wetten van Ohm en Kirchhoff (knooppuntmethode).
   delen: [{ a, b, R, U }] van knoop a naar knoop b; U is de bronspanning, met de plus bij b. Geeft spanning per knoop en stroom per deel (van a naar b). */
window.Net = (function () {
  'use strict';
  return function (n, delen) {
    const G = Array.from({ length: n }, () => new Float64Array(n + 1));
    for (let i = 0; i < n; i++) G[i][i] = 1e-9; // een spoortje lek naar aarde, zodat losse stukken een antwoord hebben
    delen.forEach(({ a, b, R, U = 0 }) => { const g = 1 / R; G[a][a] += g; G[b][b] += g; G[a][b] -= g; G[b][a] -= g; G[a][n] -= U * g; G[b][n] += U * g; });
    for (let i = 0; i < n; i++) {
      let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(G[j][i]) > Math.abs(G[p][i])) p = j;
      [G[i], G[p]] = [G[p], G[i]];
      for (let j = 0; j < n; j++) if (j !== i) { const f = G[j][i] / G[i][i]; if (f) for (let k = i; k <= n; k++) G[j][k] -= f * G[i][k]; }
    }
    const V = G.map((rij, i) => rij[n] / rij[i]);
    return { V, I: delen.map(({ a, b, R, U = 0 }) => (V[a] - V[b] + U) / R) };
  };
})();
