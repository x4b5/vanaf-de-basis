/* Alle rekenmodellen van deze pagina, zonder browser: in Node na te rekenen met require('./model.js').
   Een dier heeft per eigenschap twaalf plekken in het DNA, met op elke plek twee varianten: een van elke ouder. Elke variant telt voor 0 of 1.
   De eigenschap is het aandeel enen (0 tot 1) plus wat toeval van de omgeving. */
(function (wereld) {
  'use strict';
  const EIG = ['kleur', 'oren', 'vacht', 'poten'], PLEKKEN = 12, PER = PLEKKEN * 2, LENGTE = EIG.length * PER;
  const N = 240, JONGEN = 2.6, MUTATIE = .001, RUIS = .05;
  const toeval = Math.random;
  const klok = () => Math.sqrt(-2 * Math.log(1 - toeval())) * Math.cos(2 * Math.PI * toeval());
  const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

  function dier(dna) {
    const z = {};
    EIG.forEach((e, i) => { let s = 0; for (let k = i * PER; k < (i + 1) * PER; k++) s += dna[k]; z[e] = klem(s / PER + RUIS * klok()); });
    return { dna, z, leeft: true };
  }
  const begin = (n = N, p = () => .5) => Array.from({ length: n }, () => { const d = new Uint8Array(LENGTE); for (let k = 0; k < LENGTE; k++) d[k] = toeval() < p(EIG[Math.floor(k / PER)]) ? 1 : 0; return dier(d); });

  // welke waarde past het best: grote oren bij hitte, dikke vacht bij kou, kleur van de grond, lange poten bij veel roofdieren
  const ideaal = o => ({ kleur: o.grond, oren: o.warmte, vacht: 1 - o.warmte, poten: o.jagers });
  const druk = o => ({ kleur: 4 * o.jagers, oren: 1.2, vacht: 2, poten: .4 + 1.2 * o.jagers });
  function kans(d, o) { const i = ideaal(o), s = druk(o); let som = 0; for (const e of EIG) som += s[e] * (d.z[e] - i[e]) ** 2; return .96 * Math.exp(-som); }

  function overleef(pop, o, selectie = true) {
    const w = pop.map(d => kans(d, o)), gem = w.reduce((a, b) => a + b, 0) / (w.length || 1);
    pop.forEach((d, i) => { d.leeft = toeval() < (selectie ? w[i] : gem); });
    return pop;
  }
  function jong(a, b, mutatie) {
    const d = new Uint8Array(LENGTE);
    for (let k = 0; k < LENGTE; k += 2) { d[k] = a.dna[k + (toeval() < .5 ? 1 : 0)]; d[k + 1] = b.dna[k + (toeval() < .5 ? 1 : 0)]; }
    if (mutatie) for (let k = 0; k < LENGTE; k++) if (toeval() < mutatie) d[k] ^= 1;
    return dier(d);
  }
  function voortplant(pop, { n = N, mutatie = MUTATIE, erfelijk = true, bron = null } = {}) {
    const ouders = pop.filter(d => d.leeft);
    if (ouders.length < 2) return [];
    const m = Math.min(n, Math.round(ouders.length * JONGEN)), kies = l => l[Math.floor(toeval() * l.length)];
    return Array.from({ length: m }, () => erfelijk ? jong(kies(ouders), kies(ouders), mutatie) : jong(kies(bron), kies(bron), 0));
  }
  const gemiddeld = pop => { const g = {}; for (const e of EIG) g[e] = pop.reduce((s, d) => s + d.z[e], 0) / (pop.length || 1); return g; };

  /* De berkenspanner: een gen, zwart is dominant. q is het aandeel van de lichte variant, s het nadeel van zwart per jaar. */
  function vlinders(zwart0, s, jaren) {
    let q = Math.sqrt(1 - zwart0); const uit = [zwart0];
    for (let j = 0; j < jaren; j++) { const w = 1 - s * (1 - q * q); q = (q * q + q * (1 - q) * (1 - s)) / w; uit.push(1 - q * q); }
    return uit;
  }

  function trek(n, p) { if (p <= 0) return 0; if (p >= 1) return n; if (n > 400) return Math.round(klem(n * p + klok() * Math.sqrt(n * p * (1 - p)), 0, n)); let t = 0; for (let i = 0; i < n; i++) if (toeval() < p) t++; return t; }
  // toeval: aandeel van een variant die niets uitmaakt, in een groep van n dieren
  function drift(n, p, generaties) { const uit = [p]; for (let g = 0; g < generaties; g++) { p = trek(2 * n, p) / (2 * n); uit.push(p); } return uit; }

  /* Twee dalen. Kleur: twaalf plekken onder selectie, links licht en rechts donker. Daarnaast 300 plekken die in het eigen dal niets
     uitmaken, maar die in een kruising kunnen botsen met een nieuwe variant uit het andere dal (Dobzhansky en Muller). */
  function dalen(n = 100) {
    const K = 12, M = 300, a = new Float64Array(K + M), b = new Float64Array(K + M); a.fill(.5, 0, K); b.fill(.5, 0, K);
    return {
      a, b, gen: 0,
      stap(over) {
        const m = klem(over / n, 0, .5);
        for (let i = 0; i < K + M; i++) {
          let x = a[i] * (1 - m) + b[i] * m, y = b[i] * (1 - m) + a[i] * m;
          if (i < K) { x = x * .97 / (1 - .03 * x); y = y / (y + (1 - y) * .97); }
          if (x > 0 || y > 0) { x = trek(2 * n, x) / (2 * n); y = trek(2 * n, y) / (2 * n); }
          const u = i < K ? .0002 * 2 * n : .025; // kans op een nieuwe variant
          if (toeval() < u) { if (i < K) x = klem(x + (x < .5 ? 1 : -1) / (2 * n)); else if (x === 0) x = 1 / (2 * n); }
          if (toeval() < u) { if (i < K) y = klem(y + (y < .5 ? 1 : -1) / (2 * n)); else if (y === 0) y = 1 / (2 * n); }
          a[i] = x; b[i] = y;
        }
        this.gen++;
      },
      kleur() { const g = r => { let s = 0; for (let i = 0; i < K; i++) s += r[i]; return s / K; }; return [g(a), g(b)]; },
      kruising() { let l = 0, r = 0; for (let i = K; i < K + M; i++) { const v = a[i] - b[i]; if (v > 0) l += v * v; else r += v * v; } return Math.exp(-.004 * l * r); }
    };
  }

  /* Het oog van Nilsson en Pelger (1994): 1.829 stappen van 1 procent, elk goed voor 199 generaties. De lengte van het netvlies blijft gelijk;
     de laag krult van plat naar een halve cirkel (stap 538) en verder dicht tot een gaatje (stap 1.225). Daarna groeit de lens. */
  const generaties = stap => stap * Math.log(1.01) / Math.log(1.00005);
  function oog(stap) {
    const boog = stap < 6 ? .035 : stap < 538 ? Math.PI * stap / 538 : Math.PI * (1 + .72 * Math.min(1, (stap - 538) / 687)), L = 300;
    const R = boog > .02 ? L / boog : 1e4, gat = 2 * R * Math.sin(boog / 2), diep = R * (1 - Math.cos(boog / 2)), lens = klem((stap - 1225) / 604);
    const hoek = 2 * Math.atan2(gat / 2, diep) * 180 / Math.PI; // zo breed kijkt een cel op de bodem
    return { boog, R, gat, diep, lens, hoek: hoek * Math.exp(-3.4 * lens) };
  }

  /* De schaal met antibiotica (Baym en anderen, 2016). banen: welke weerstand elke baan vraagt, 0 tot 4. */
  function schaal(banen, B = 150, H = 60) {
    const cel = new Int8Array(B * H).fill(-1); let rand = [];
    for (let y = 0; y < H; y++) { cel[y * B] = 0; rand.push(y * B); }
    const eis = x => banen[Math.min(banen.length - 1, Math.floor(x / B * banen.length))];
    return {
      cel, B, H, eis, tik: 0,
      stap() {
        const nieuw = [];
        for (const i of rand) {
          const x = i % B, y = (i - x) / B; let vrij = false;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const u = x + dx, v = y + dy; if (u < 0 || v < 0 || u >= B || v >= H) continue; const j = v * B + u; if (cel[j] >= 0) continue;
            vrij = true; if (toeval() > .35) continue;
            const r = Math.min(4, cel[i] + (toeval() < .004 ? 1 : 0)); if (r >= eis(u)) { cel[j] = r; nieuw.push(j); }
          }
          if (vrij) nieuw.push(i);
        }
        rand = nieuw; this.tik++;
      },
      ver() { let m = 0; for (let i = 0; i < cel.length; i++) if (cel[i] >= 0) m = Math.max(m, i % B); return (m + 1) / B; }
    };
  }

  const Model = { EIG, N, begin, overleef, voortplant, gemiddeld, ideaal, kans, vlinders, drift, dalen, oog, generaties, schaal, klem };
  if (typeof module === 'object') module.exports = Model; else wereld.Model = Model;
})(this);
