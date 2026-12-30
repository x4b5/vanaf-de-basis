/* Is de lange vrede toeval? Naar het derde model van Clauset (2018): elk jaar begint er een oorlog met kans 1 op 1,91,
   en 24 van de 95 oorlogen waren groot. Bevat zo'n reeks van 181 jaar een stuk van 64 jaar met hooguit vijf grote? */
(function () {
  'use strict';
  const { $, K, nl, vak, pad, woord, MIDDEN, EIND, maat, bij } = window.Teken, J = 181, V = 64, KANS = 1 / 1.91 * 24 / 95;
  const speel = () => { const r = []; for (let j = 0; j < J; j++) if (Math.random() < KANS) r.push(j); return r; };
  const rust = r => { let best = [99, 0]; for (let a = 0; a <= J - V; a++) { const n = r.filter(j => j >= a && j < a + V).length; if (n < best[0]) best = [n, a]; } return best; };
  let beurten = 0, raak = 0, laatste = [], svg = $('vrede-svg');
  function doe(n) { for (let i = 0; i < n; i++) { const r = speel(), q = rust(r); beurten++; if (q[0] <= 5) raak++; if (i >= n - 5) laatste.unshift([r, q]); } laatste = laatste.slice(0, 5); teken(); }
  function teken() {
    const b = maat(svg, 330); if (!b) return; const L = 14, x = j => L + j / J * (b - 2 * L);
    svg.innerHTML = laatste.map(([r, q], i) => { const y = 14 + i * 56, ok = q[0] <= 5; return vak(x(0), y + 6, b - 2 * L, 30, '#efe8cc', 0, 6) + vak(x(q[1]), y, x(V) - x(0), 42, ok ? '#a9d9ba' : '#fff', ok ? 0 : 2, 6, '#b9b18f') + r.map(j => vak(x(j) + .5, y + 6, Math.max(3, (b - 2 * L) / J - 1), 30, K.rood, 0, 1)).join('') + vak(x(q[1] + V / 2) - 35, y + 8, 70, 26, '#fff', 0, 13) + woord(x(q[1] + V / 2), y + 26, q[0] + ' groot', 15, MIDDEN + ' class="vet"'); }).join('') + woord(L, 318, 'jaar 1', 14) + woord(b - L, 318, 'jaar 181', 14, EIND);
    $('vrede-tekst').textContent = `${nl(beurten)} keer gespeeld. In ${nl(raak)} daarvan, ${nl(raak / beurten * 100)} procent, zat door toeval een rustige tijd die minstens zo lang en zo kalm was als 1940 tot en met 2003.`;
  }
  $('speel').addEventListener('click', () => doe(1)); $('speel-veel').addEventListener('click', () => doe(500)); doe(5); bij(teken);
})();
