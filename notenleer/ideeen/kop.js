/* De kop: één regel Vader Jacob, met telkens één spelregel veranderd. */
(function () {
  'use strict';
  const S = window.Schrift, N = window.Noten, L = window.Leer, B = window.Beeld, K = window.Klank, R = window.Regels, { $ } = S, heel = N.JACOB;
  const LIED = K.rij([[0, 4], [8, 11], [14, 20], [26, 29]].flatMap(([a, z], r) => heel.slice(a, z).map(([g, d]) => ({ g, d, r })))), DUUR = 16;
  const mel = f => LIED.map(n => ({ ...R.toon(f(n)), t: n.t, d: n.d, lied: true, v: 0.9 })), gewoon = n => 72 + N.trap(n.g, { s: 28 }).m - 60;
  const akk = ak => { const g = L.voer(ak, { laag: 53, hoog: 70 }), b = L.bas(ak); return ak.flatMap((_, i) => [...g[i].map((n, k) => ({ ...n, t: i * 2 + 0.02 * (k + 1), d: 2, v: 0.34 })), { ...R.toon(b[i]), t: i * 2, d: 2, v: 0.55 }]); };
  const onder = (f, rij) => LIED.flatMap(n => rij(n).map((m, k) => ({ ...R.toon(m), t: n.t + 0.02 * (k + 1), d: n.d, v: 0.34 }))), P = ['C', 'C', 'C', 'C', 'G:7', 'C', 'C', 'C'];
  const OCTA = [0, 2, 3, 5, 6, 8, 9, 11], uit = (l, i) => l[N.rest(i, 8)] + 12 * Math.floor(i / 8), HI = { '-3': -4, 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 6 }, POOL = [-3, 3, -6, 0];
  const V = {
    gewoon: ['Gewoon', () => [...mel(gewoon), ...akk(P)], 'Zo ken je het. Kies een andere regel.'],
    zuiver: ['Zakkend', () => [...mel(gewoon), ...akk(P)].map(n => ({ ...n, m: n.m - 0.215 * Math.floor(n.t / 4) })), 'Elke regel ligt één komma lager, een vijfde van een halve toon. Aan het eind ben je ruim een halve toets gezakt.'],
    lydisch: ['Lydisch', () => [...mel(n => gewoon(n) + (n.g === 3 ? 1 : 0)), ...akk(['C', 'C', 'D', 'C', 'D', 'C', 'C', 'C'])], 'Eén toon is anders: de f is een fis geworden.'],
    harris: ['Blokken', () => [...mel(gewoon), ...onder(0, n => [2, 4, 6].map(d => 72 + R.trede(R.HARRIS.maj6[1], HI[n.g] - d)))], 'Elke melodietoon krijgt een eigen akkoord, om en om rust en spanning.'],
    messiaen: ['Symmetrisch', () => [...mel(n => 72 + uit(OCTA, n.g)), ...onder(0, n => [3, 5].map(d => 72 + uit(OCTA, n.g - d)))], 'Een ladder van acht tonen, met om en om een hele en een halve stap. Waar is thuis?'],
    bartok: ['Tegenpolen', () => [...mel(n => gewoon(n) + POOL[n.r]), ...akk(['A', 'A', 'Es', 'Es', 'Fis', 'Fis', 'C', 'C'])], 'Elke regel staat in een andere toonsoort: A, Es, Fis en C. Volgens Lendvai doen ze hetzelfde werk.'],
    ritme: ['Tresillo', () => { const g = L.ligging('C', null, 53, 70); return [...mel(gewoon), ...[0, 1, 2, 3].flatMap(m => [[0, 1.5], [1.5, 1.5], [3, 1]].flatMap(([t, d]) => [...g.map((n, k) => ({ ...n, t: m * 4 + t + 0.02 * (k + 1), d: d * 0.6, v: 0.34 })), { ...R.toon(d === 1 ? 43 : 48), t: m * 4 + t, d, v: 0.6 }])), ...Array.from({ length: 32 }, (_, i) => ({ t: i / 2, d: 0.2, m: [0, 3, 6].includes(i % 8) ? 'TIK' : 'tik' }))]; }, 'De melodie blijft, maar de begeleiding valt op drie van de acht tellen, zo eerlijk mogelijk verdeeld.']
  };
  let k = 'gewoon'; const el = $('p-kop'), teken = () => { B.rol(el, V[k][1]().filter(n => typeof n.m === 'number'), DUUR, { h: el.clientWidth < 560 ? 220 : 280 }); $('kop-tekst').textContent = V[k][2]; };
  S.keuze($('kop-keus'), Object.fromEntries(Object.entries(V).map(([a, v]) => [a, v[0]])), a => { k = a; const liep = $('hoor-kop').classList.contains('klinkt'); K.stop(); teken(); if (liep) $('hoor-kop').click(); }, k); S.opnieuw(teken);
  K.knop($('hoor-kop'), () => ({ noten: V[k][1](), bpm: 100, bij: (i, tel) => B.wijzer(el, tel, DUUR) }));
})();
