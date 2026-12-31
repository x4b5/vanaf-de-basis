/* Alle rekenmodellen van de slijmzwam, zonder browser, dus ook in Node na te rekenen.
   Het hart is het buizenmodel van Tero e.a. (2007, 2010): een buis waar veel doorheen stroomt wordt dikker, een stille buis verdwijnt. */
(function (wereld) {
  'use strict';
  const gooi = zaad => { let a = zaad >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

  /* ---- twee routes: precies uit te rekenen ----
     Zelfde drukverschil over beide buizen, dus de stroom verdeelt zich naar D/L. dD/dt = |Q|^g − D, met Q1 + Q2 = 1. */
  function tweeRoutes(L1, L2, g, voorsprong, T = 40, dt = .02) {
    let D1 = .5, D2 = .5 * (1 + voorsprong); const rij = [];
    for (let t = 0, i = 0; t <= T + 1e-9; t += dt, i++) {
      const a = D1 / L1, b = D2 / L2, q1 = a / (a + b), q2 = 1 - q1;
      if (i % 5 === 0) rij.push([t, D1, D2, q1]);
      D1 += dt * (Math.pow(q1, g) - D1); D2 += dt * (Math.pow(q2, g) - D2);
    }
    return rij;
  }

  /* ---- een net van buizen ---- */
  class Net {
    constructor(knopen, randen, { zaad = 1, g = 1.8, I0 = 2, dt = .05, weg = .012, oud = 60, plafond = true } = {}) {
      this.x = knopen.map(k => k[0]); this.y = knopen.map(k => k[1]); this.n = knopen.length; this.r = gooi(zaad);
      this.a = randen.map(r => r[0]); this.b = randen.map(r => r[1]); this.m = randen.length;
      this.L = randen.map(([a, b]) => Math.hypot(this.x[a] - this.x[b], this.y[a] - this.y[b]));
      const gem = this.L.reduce((s, v) => s + v, 0) / this.m; this.gem = gem; this.l = this.L.map(v => v / gem);
      this.D = new Float64Array(this.m); this.leeft = new Uint8Array(this.m); this.tijd = new Int32Array(this.m); this.was = new Uint8Array(this.n); this.hier = new Uint8Array(this.n); this.dicht = new Uint8Array(this.n);
      this.buur = Array.from({ length: this.n }, () => []); randen.forEach(([a, b], e) => { this.buur[a].push([b, e]); this.buur[b].push([a, e]); });
      this.voer = []; this.nieuw = []; Object.assign(this, { g, I0, dt, weg, oud, plafond }); this.stap = 0;
    }
    naast(x, y) { let k = -1, w = Infinity; for (let i = 0; i < this.n; i++) { if (this.dicht[i]) continue; const d = (this.x[i] - x) ** 2 + (this.y[i] - y) ** 2; if (d < w) { w = d; k = i; } } return k; }
    begin(i) { this.hier[i] = this.was[i] = 1; if (!this.voer.includes(i)) this.voer.push(i); }
    leg(i) { if (this.voer.includes(i) || this.nieuw.includes(i)) return; if (this.hier[i]) this.voer.push(i); else this.nieuw.push(i); }
    leef(e, D = 1) { this.leeft[e] = 1; this.D[e] = D; this.tijd[e] = this.stap; this.hier[this.a[e]] = this.hier[this.b[e]] = this.was[this.a[e]] = this.was[this.b[e]] = 1; }
    vul(ruis = 0) { for (let e = 0; e < this.m; e++) if (!this.dicht[this.a[e]] && !this.dicht[this.b[e]]) { const z = Math.sqrt(-2 * Math.log(1 - this.r())) * Math.cos(6.2832 * this.r()); this.leef(e, Math.exp(ruis * z)); } }
    // de rand schuift op; geur van voedsel dat nog niet gevonden is trekt
    groei(kans = .3) {
      const klaar = !this.nieuw.length && this.voer.length > 1; if (klaar) return 0;
      const erbij = [];
      for (let e = 0; e < this.m; e++) {
        const a = this.a[e], b = this.b[e], A = this.hier[a], B = this.hier[b]; if (this.dicht[a] || this.dicht[b] || this.leeft[e] || (!A && !B)) continue;
        const van = A ? a : b, naar = A ? b : a; let trek = 0;
        for (const v of this.nieuw) { const d0 = Math.hypot(this.x[van] - this.x[v], this.y[van] - this.y[v]) / this.gem, d1 = Math.hypot(this.x[naar] - this.x[v], this.y[naar] - this.y[v]) / this.gem; trek = Math.max(trek, (d0 - d1) * 6 / (3 + d0)); }
        if (this.r() < kans * (A && B ? .5 : 1) * Math.exp(1.6 * trek - (this.was[naar] && !this.hier[naar] ? 1 : 0))) erbij.push(e);
      }
      erbij.forEach(e => this.leef(e));
      this.nieuw = this.nieuw.filter(v => { if (this.hier[v]) { this.voer.push(v); return false; } return true; });
      return erbij.length;
    }
    druk(s, t) { // drukken bij een bron in s en een put in t, met toegevoegde gradiënten
      const { n, m, a, b, l, D, leeft } = this, C = this.C || (this.C = new Float64Array(m)), d = new Float64Array(n), p = new Float64Array(n), r = new Float64Array(n), z = new Float64Array(n), q = new Float64Array(n), Aq = new Float64Array(n);
      for (let e = 0; e < m; e++) { C[e] = leeft[e] ? D[e] / l[e] : 0; d[a[e]] += C[e]; d[b[e]] += C[e]; }
      // druk in t is nul
      r[s] = this.I0; let rz = 0;
      for (let i = 0; i < n; i++) if (i !== t && d[i] > 0) { z[i] = r[i] / d[i]; q[i] = z[i]; rz += r[i] * z[i]; }
      const doel = this.I0 * this.I0 * 1e-7;
      for (let k = 0; k < 600; k++) {
        Aq.fill(0); for (let e = 0; e < m; e++) if (C[e]) { const v = C[e] * (q[a[e]] - q[b[e]]); Aq[a[e]] += v; Aq[b[e]] -= v; } Aq[t] = 0;
        let pAp = 0; for (let i = 0; i < n; i++) pAp += q[i] * Aq[i]; if (!(pAp > 0)) break;
        const al = rz / pAp; let rr = 0, nz = 0; for (let i = 0; i < n; i++) { if (i === t) continue; p[i] += al * q[i]; r[i] -= al * Aq[i]; rr += r[i] * r[i]; if (d[i] > 0) { z[i] = r[i] / d[i]; nz += r[i] * z[i]; } }
        if (rr < doel) break; const be = nz / rz; rz = nz; for (let i = 0; i < n; i++) if (i !== t) q[i] = z[i] + be * q[i];
      }
      return p;
    }
    vast(s, t) { const z = new Uint8Array(this.n), st = [s]; z[s] = 1; while (st.length) { const u = st.pop(); if (u === t) return true; for (const [v, e] of this.buur[u]) if (this.leeft[e] && !z[v]) { z[v] = 1; st.push(v); } } return false; }
    hecht(s, t) { // een los eind groeit langs de kortste weg weer aan
      const van = new Int32Array(this.n).fill(-1), via = new Int32Array(this.n), q = [s]; van[s] = s;
      for (let i = 0; i < q.length && van[t] < 0; i++) for (const [v, e] of this.buur[q[i]]) if (van[v] < 0 && !this.dicht[v]) { van[v] = q[i]; via[v] = e; q.push(v); }
      if (van[t] < 0) return; for (let u = t; u !== s; u = van[u]) if (!this.leeft[via[u]]) this.leef(via[u], .4);
    }
    stroom() {
      this.stap++; if (this.voer.length < 2) return;
      const k = this.voer.length, i = Math.floor(this.r() * k), j = (i + 1 + Math.floor(this.r() * (k - 1))) % k, s = this.voer[i], t = this.voer[j]; if (!this.vast(s, t)) { this.hecht(s, t); return; }
      const p = this.druk(s, t), { a, b, g, dt } = this;
      for (let e = 0; e < this.m; e++) if (this.leeft[e]) {
        const Q = Math.pow(Math.abs(this.C[e] * (p[a[e]] - p[b[e]])), g); this.D[e] += dt * ((this.plafond ? Q / (1 + Q) : Q) - this.D[e]);
        if (this.D[e] < this.weg && this.stap - this.tijd[e] > this.oud) { this.leeft[e] = 0; this.D[e] = 0; }
      }
      if (this.stap % 10 === 0) { this.hier.fill(0); for (let e = 0; e < this.m; e++) if (this.leeft[e]) this.hier[a[e]] = this.hier[b[e]] = 1; this.voer.forEach(v => { this.hier[v] = 1; }); }
    }
    lijst(drempel = 0) { const r = []; for (let e = 0; e < this.m; e++) if (this.leeft[e] && this.D[e] > drempel) r.push([this.a[e], this.b[e], this.L[e]]); return r; }
  }

  /* ---- maten voor een net tussen steden, zoals in Tero e.a. (2010) ----
     lengte en gemiddelde afstand tegenover het kortste net (opspannende boom); kwetsbaar: deel van de lengte dat bij één breuk een stad afsnijdt */
  function afstanden(n, lijst, van) { // Dijkstra
    const buur = Array.from({ length: n }, () => []); lijst.forEach(([a, b, l]) => { buur[a].push([b, l]); buur[b].push([a, l]); });
    return van.map(s => { const d = new Float64Array(n).fill(Infinity); d[s] = 0; const hoop = [[0, s]];
      while (hoop.length) { const [du, u] = hoop[0], eind = hoop.pop(); if (hoop.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= hoop.length) break; if (c + 1 < hoop.length && hoop[c + 1][0] < hoop[c][0]) c++; if (hoop[c][0] >= eind[0]) break; hoop[i] = hoop[c]; i = c; } hoop[i] = eind; }
        if (du > d[u]) continue; for (const [v, l] of buur[u]) if (du + l < d[v]) { d[v] = du + l; let i = hoop.length; hoop.push([d[v], v]); while (i) { const o = (i - 1) >> 1; if (hoop[o][0] <= hoop[i][0]) break; [hoop[o], hoop[i]] = [hoop[i], hoop[o]]; i = o; } } }
      return van.map(t => d[t]); });
  }
  function kortsteNet(d) { const n = d.length, uit = [], in_ = [0], open = new Set(Array.from({ length: n - 1 }, (_, i) => i + 1)); while (open.size) { let w = Infinity, a, b; for (const i of in_) for (const j of open) if (d[i][j] < w) { w = d[i][j]; a = i; b = j; } if (w === Infinity) break; uit.push([a, b, w]); in_.push(b); open.delete(b); } return uit; }
  function gemiddeld(d) { let s = 0, k = 0; for (let i = 0; i < d.length; i++) for (let j = i + 1; j < d.length; j++) { s += d[i][j]; k++; } return s / k; }
  function kwetsbaar(n, lijst, steden) { // bruggen in het net, met diepte-eerst zonder recursie
    const buur = Array.from({ length: n }, () => []); lijst.forEach(([a, b], e) => { buur[a].push([b, e]); buur[b].push([a, e]); });
    const tel = new Int32Array(n), nr = new Int32Array(n).fill(-1), laag = new Int32Array(n); steden.forEach(s => { tel[s]++; });
    let t = 0, brug = 0, alles = 0, nuttig = steden.length; const st = [[steden[0], -1, 0]]; nr[steden[0]] = laag[steden[0]] = t++;
    while (st.length) { const top = st[st.length - 1], [u, pe] = top; if (top[2] < buur[u].length) { const [v, e] = buur[u][top[2]++]; if (e === pe) continue; if (nr[v] >= 0) laag[u] = Math.min(laag[u], nr[v]); else { nr[v] = laag[v] = t++; st.push([v, e, 0]); } }
      else { st.pop(); if (st.length) { const o = st[st.length - 1][0]; laag[o] = Math.min(laag[o], laag[u]); if (laag[u] > nr[o] && tel[u] > 0 && tel[u] < nuttig) brug += lijst[pe][2]; tel[o] += tel[u]; } } }
    lijst.forEach(r => { alles += r[2]; }); return alles ? brug / alles : 1;
  }
  function maten(n, lijst, steden, ijk) { const d = afstanden(n, lijst, steden), g = gemiddeld(d); return { lengte: lijst.reduce((s, r) => s + r[2], 0) / ijk.lengte, afstand: g / ijk.afstand, kwetsbaar: g === Infinity ? null : kwetsbaar(n, lijst, steden) }; }
  function ijkpunt(n, lijst, steden) { const d = afstanden(n, lijst, steden), boom = kortsteNet(d); const lengte = boom.reduce((s, r) => s + r[2], 0), k = steden.length; return { boom, lengte, afstand: gemiddeld(afstanden(k, boom, steden.map((_, i) => i))) }; }

  // rooster van driehoekjes met een beetje willekeur, binnen een vorm
  function rooster(b, h, stap, mag, zaad = 7) {
    const r = gooi(zaad), k = [], nr = {}, e = [], dy = stap * .866;
    for (let j = 0, y = stap * .4; y < h; j++, y += dy) for (let i = 0, x = stap * (j % 2 ? .9 : .4); x < b; i++, x += stap) { const X = x + (r() - .5) * stap * .62, Y = y + (r() - .5) * stap * .62; if (mag(X, Y)) { nr[i + ',' + j] = k.length; k.push([X, Y]); } }
    for (const s in nr) { const [i, j] = s.split(',').map(Number), o = j % 2 ? [[i + 1, j], [i, j + 1], [i + 1, j + 1]] : [[i + 1, j], [i - 1, j + 1], [i, j + 1]]; o.forEach(([a, c]) => { const v = nr[a + ',' + c]; if (v !== undefined) { const u = nr[s]; if (mag((k[u][0] + k[v][0]) / 2, (k[u][1] + k[v][1]) / 2)) e.push([u, v]); } }); }
    return [k, e];
  }

  /* ---- doolhof op hokjes ---- */
  function hofnet(hok, opties) { const nr = {}, k = [], e = []; hok.forEach((rij, y) => rij.forEach((v, x) => { if (v) { nr[x + ',' + y] = k.length; k.push([x, y]); } })); k.forEach(([x, y], i) => { [[x + 1, y], [x, y + 1]].forEach(([a, b]) => { const j = nr[a + ',' + b]; if (j !== undefined) e.push([i, j]); }); }); const net = new Net(k, e, opties); net.nr = nr; return net; }
  function stappen(net, s, t) { const d = new Int32Array(net.n).fill(-1); d[s] = 0; const q = [s]; for (let i = 0; i < q.length; i++) for (const [v, e] of net.buur[q[i]]) if (net.leeft[e] && d[v] < 0) { d[v] = d[q[i]] + 1; q.push(v); } return d[t]; }

  /* ---- slijmspoor en de val ----
     Een topje dat over een rooster schuifelt. Het ruikt het doel en mijdt slijm. Overal slijm: dan zegt het eigen spoor niets meer. */
  const VAL = { b: 31, h: 21, start: [5, 10], doel: [27, 10], muur: (x, y) => (x === 18 && y >= 5 && y <= 15) || ((y === 5 || y === 15) && x >= 11 && x <= 18) };
  function valstap(s, bekleed, r) {
    const buren = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => [s.x + a, s.y + b, a, b]).filter(([x, y]) => x >= 0 && y >= 0 && x < VAL.b && y < VAL.h && !VAL.muur(x, y) && !(VAL.muur(x, s.y) && VAL.muur(s.x, y)));
    const w = buren.map(([x, y, a, b]) => { const dx = VAL.doel[0] - s.x, dy = VAL.doel[1] - s.y, L = Math.hypot(dx, dy) || 1, mee = (a * dx + b * dy) / L / Math.hypot(a, b), door = (a * s.vx + b * s.vy) / Math.hypot(a, b) / (Math.hypot(s.vx, s.vy) || 1); return Math.exp(.45 * mee + .5 * door - (bekleed ? 0 : .5 * Math.min(6, s.spoor[y * VAL.b + x]))); });
    let q = r() * w.reduce((a, b) => a + b, 0), k = 0; while ((q -= w[k]) > 0 && k < w.length - 1) k++;
    [s.x, s.y, s.vx, s.vy] = buren[k]; s.spoor[s.y * VAL.b + s.x]++; s.pad.push([s.x, s.y]); s.klaar = Math.hypot(s.x - VAL.doel[0], s.y - VAL.doel[1]) < 1.6; return s;
  }
  const valbegin = () => { const s = { x: VAL.start[0], y: VAL.start[1], vx: 1, vy: 0, spoor: new Float32Array(VAL.b * VAL.h), pad: [VAL.start.slice()], klaar: false }; s.spoor[s.y * VAL.b + s.x] = 1; return s; };
  const VALTIJD = 700;
  function valrit(bekleed, r) { const s = valbegin(); while (!s.klaar && s.pad.length < VALTIJD) valstap(s, bekleed, r); return s; }

  /* ---- wennen ----
     w is gewenning (0 tot 1). Elke dag op de vieze brug haalt een deel van het verschil weg, elke dag rust geeft een deel terug.
     Vastgelegd op Boisseau e.a. (2016): dag 1 ruim 2,5 uur wachten en 4 uur oversteken bij kinine, 1 en 1 uur bij schoon. */
  const STOF = { schoon: { wacht: 1, over: 1, kwijt: 1 }, kinine: { wacht: 2.5, over: 4, kwijt: .72 }, cafeine: { wacht: 5, over: 1, kwijt: .32 } };
  function brug(w, stof) { const s = STOF[stof], v = 1 - .85 * (w[stof] || 0); return { wacht: 1 + (s.wacht - 1) * v, over: 1 + (s.over - 1) * v }; }
  function nadag(w, stof) { const n = {}; ['kinine', 'cafeine'].forEach(k => { n[k] = k === stof ? w[k] + (1 - w[k]) * .42 : w[k] * (1 - STOF[k].kwijt); }); return n; }

  /* ---- waarom een buis: tijd om over L te komen ---- */
  const zwerf = L => L * L / (2 * 5e-10), stroomtijd = L => L / 1e-3; // meter, seconde; D = 500 µm²/s, stroming 1 mm/s

  wereld.Slijm = { gooi, tweeRoutes, Net, afstanden, kortsteNet, gemiddeld, kwetsbaar, maten, ijkpunt, rooster, hofnet, stappen, VAL, VALTIJD, valbegin, valstap, valrit, STOF, brug, nadag, zwerf, stroomtijd };
  if (typeof module !== 'undefined') module.exports = wereld.Slijm;
})(typeof window === 'undefined' ? globalThis : window);
