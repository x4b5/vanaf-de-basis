/* Alle rekenmodellen van de pagina over zwermen, zonder browser. In Node: require('./model.js'). */
(function (wereld) {
  'use strict';
  const gooi = zaad => { let a = zaad >>> 0; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; };
  const TAU = Math.PI * 2;

  /* ---- De zwerm: vogels in een plat vlak ----
     Elke vogel telt drie wensen op (afstand, richting, bijeen) en draait daar met een begrensde kracht naartoe.
     soort 'aantal': let op de n dichtstbijzijnde vogels, hoe ver ook. soort 'afstand': let op iedereen binnen `straal`.
     Niemand ziet recht achter zich (blinde hoek). Lengtes in lichaamslengtes, tijd in stappen. */
  const STAND = { soort: 'aantal', n: 7, straal: 6, afstand: 1, richting: 1, bijeen: 1, ruis: .2, snel: .34, traag: .06, dichtbij: 1.7, schrik: 15, nest: .8 };
  function zwerm(aantal, br, ho, zaad = 1, stand = {}) {
    const g = gooi(zaad), z = { b: br, h: ho, g, n: aantal, x: new Float64Array(aantal), y: new Float64Array(aantal), u: new Float64Array(aantal), v: new Float64Array(aantal), bang: new Float64Array(aantal), st: Object.assign({}, STAND, stand), valk: null, stap: 0 };
    const r = Math.sqrt(aantal) * .95, kant = g() * TAU;
    for (let i = 0; i < aantal; i++) { const q = r * Math.sqrt(g()), a = g() * TAU, w = kant + (g() - .5) * .8; z.x[i] = br / 2 + q * Math.cos(a) * 1.3; z.y[i] = ho / 2 + q * Math.sin(a) * .8; z.u[i] = Math.cos(w) * z.st.snel; z.v[i] = Math.sin(w) * z.st.snel; }
    return z;
  }
  // de buren op wie vogel i let: nummers, van dichtbij naar ver
  function buren(z, i, st = z.st) {
    const { x, y, u, v } = z, lijst = [], s = Math.hypot(u[i], v[i]) || 1, max = st.soort === 'aantal' ? Infinity : st.straal * st.straal;
    for (let j = 0; j < z.n; j++) {
      if (j === i) continue; const dx = x[j] - x[i], dy = y[j] - y[i], d = dx * dx + dy * dy; if (d > max) continue;
      if ((dx * u[i] + dy * v[i]) < -.9 * s * Math.sqrt(d)) continue;
      if (st.soort !== 'aantal') { lijst.push([d, j]); continue; }
      if (lijst.length < st.n) { lijst.push([d, j]); lijst.sort((a, b) => a[0] - b[0]); } else if (d < lijst[st.n - 1][0]) { let k = st.n - 1; while (k > 0 && lijst[k - 1][0] > d) { lijst[k] = lijst[k - 1]; k--; } lijst[k] = [d, j]; }
    }
    return lijst;
  }
  // de drie wensen van vogel i, elk als pijl: weg van wie te dichtbij is, dezelfde kant op, naar het midden van de buren
  function wensen(z, i, l = buren(z, i)) {
    const { x, y, u, v, st } = z, s = Math.hypot(u[i], v[i]) || 1, w = { afstand: [0, 0], richting: [0, 0], bijeen: [0, 0] }, m = l.length; if (!m) return w; let sx = 0, sy = 0, rx = 0, ry = 0, bx = 0, by = 0;
    for (const [d2, j] of l) { const d = Math.sqrt(d2) || .01, dx = x[j] - x[i], dy = y[j] - y[i]; if (d < st.dichtbij) { const k = (1 - d / st.dichtbij) / d; sx -= dx * k; sy -= dy * k; } const t = Math.hypot(u[j], v[j]) || 1; rx += u[j] / t; ry += v[j] / t; bx += dx / m; by += dy / m; }
    const r = Math.hypot(rx, ry) || 1, b = Math.hypot(bx, by) || 1, k = 1.1 * Math.min(1, b / 5) / b;
    w.afstand = [st.afstand * sx * 2.2, st.afstand * sy * 2.2]; w.richting = [st.richting * (rx / r - u[i] / s) * 1.1, st.richting * (ry / r - v[i] / s) * 1.1]; w.bijeen = [st.bijeen * bx * k, st.bijeen * by * k]; return w;
  }
  function stap(z) {
    const { x, y, u, v, st, g } = z, n = z.n, ax = new Float64Array(n), ay = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const w = wensen(z, i); let fx = w.afstand[0] + w.richting[0] + w.bijeen[0], fy = w.afstand[1] + w.richting[1] + w.bijeen[1];
      if (z.valk) { const dx = x[i] - z.valk.x, dy = y[i] - z.valk.y, d = Math.hypot(dx, dy); if (d < st.schrik) { const k = 5 * (1 - d / st.schrik) / (d || 1); fx += dx * k; fy += dy * k; z.bang[i] = 1; } }
      if (z.rand !== false) { const dx = (x[i] - z.b / 2) / (z.b / 2), dy = (y[i] - z.h / 2) / (z.h / 2), q = Math.hypot(dx, dy); if (q > st.nest) { const k = Math.min(3, (q - st.nest) * 2.4) / q; fx -= dx * k; fy -= dy * k; } }
      fx += (g() - .5) * st.ruis * 12; fy += (g() - .5) * st.ruis * 12;
      ax[i] = fx; ay[i] = fy;
    }
    for (let i = 0; i < n; i++) {
      const f = Math.hypot(ax[i], ay[i]), k = f > 4 ? 4 / f : 1; u[i] += ax[i] * k * st.traag; v[i] += ay[i] * k * st.traag;
      const s = Math.hypot(u[i], v[i]) || 1, doel = st.snel * (1 + z.bang[i] * .35), s2 = s + (doel - s) * .25; u[i] *= s2 / s; v[i] *= s2 / s; x[i] += u[i]; y[i] += v[i]; z.bang[i] *= .96;
    }
    z.stap++;
  }
  // hoe eensgezind is de groep? 0 is alle kanten op, 1 is allemaal dezelfde kant
  function eens(z) { let a = 0, b = 0; for (let i = 0; i < z.n; i++) { const s = Math.hypot(z.u[i], z.v[i]) || 1; a += z.u[i] / s; b += z.v[i] / s; } return Math.hypot(a, b) / z.n; }
  /* een aanval: de valk vliegt in een rechte lijn door het midden. Geeft het aantal groepen daarna. */
  function valkstart(z, hoek, ver = 34, vaart = .95) { let mx = 0, my = 0, u = 0, v = 0; for (let i = 0; i < z.n; i++) { mx += z.x[i] / z.n; my += z.y[i] / z.n; u += z.u[i] / z.n; v += z.v[i] / z.n; } const t = ver / vaart, a = hoek === undefined ? z.g() * TAU : hoek; z.valk = { x: mx + u * t - Math.cos(a) * ver, y: my + v * t - Math.sin(a) * ver, u: Math.cos(a) * vaart, v: Math.sin(a) * vaart, t: 0, duur: 2 * t }; }
  function valkstap(z) { const f = z.valk; if (!f) return; f.x += f.u; f.y += f.v; if (++f.t > f.duur) z.valk = null; }
  // losse groepen: vogels die via tussenstappen van hooguit d lichaamslengtes aan elkaar vastzitten
  function groepen(z, d = 4.5) {
    const wie = new Int32Array(z.n).fill(-1), maten = [];
    for (let i = 0; i < z.n; i++) { if (wie[i] >= 0) continue; const k = maten.length, rij = [i]; wie[i] = k; let m = 0; while (rij.length) { const a = rij.pop(); m++; for (let j = 0; j < z.n; j++) if (wie[j] < 0 && (z.x[j] - z.x[a]) ** 2 + (z.y[j] - z.y[a]) ** 2 < d * d) { wie[j] = k; rij.push(j); } } maten.push(m); }
    return { wie, maten };
  }

  /* ---- De school: Couzin en anderen (2002), in een plat vlak ----
     Eerst: te dichtbij? weg. Anders: gemiddelde van meedraaien (binnen ro) en naar elkaar toe (tussen ro en ra).
     Eigen toevoeging: wie niemand meer in de buurt heeft, zwemt terug naar het midden. */
  function school(aantal, zaad = 1) { const g = gooi(zaad), z = { n: aantal, g, x: [], y: [], w: [], ro: 1, ra: 14 }; for (let i = 0; i < aantal; i++) { const q = 5 * Math.sqrt(g()), a = g() * TAU; z.x.push(q * Math.cos(a)); z.y.push(q * Math.sin(a)); z.w.push(g() * TAU); } return z; }
  const middel = l => l.slice().sort((a, b) => a - b)[l.length >> 1];
  function schoolstap(z, ro, P = {}) {
    const { ra = 30, blind = 45, draai = 60, snel = 3, fout = .05, dt = .1 } = P, n = z.n, nw = new Array(n), c = Math.cos((180 - blind) * Math.PI / 180), md = draai * Math.PI / 180 * dt, mx = middel(z.x), my = middel(z.y);
    for (let i = 0; i < n; i++) {
      let rx = 0, ry = 0, ox = 0, oy = 0, tx = 0, ty = 0, nr = 0, gezien = 0; const cu = Math.cos(z.w[i]), su = Math.sin(z.w[i]);
      for (let j = 0; j < n; j++) { if (j === i) continue; const dx = z.x[j] - z.x[i], dy = z.y[j] - z.y[i], d = Math.hypot(dx, dy) || .001; if (d < 1) { rx -= dx / d; ry -= dy / d; nr++; continue; } if (d > ra) continue; gezien = 1; if ((dx * cu + dy * su) / d < c) continue; if (d < ro) { ox += Math.cos(z.w[j]); oy += Math.sin(z.w[j]); } else { tx += dx / d; ty += dy / d; } }
      let ex, ey; if (nr) { ex = rx; ey = ry; } else { const a = Math.hypot(ox, oy) || 1, b = Math.hypot(tx, ty) || 1; ex = ox / a + tx / b; ey = oy / a + ty / b; }
      let doel = (ex || ey) ? Math.atan2(ey, ex) : gezien ? z.w[i] : Math.atan2(my - z.y[i], mx - z.x[i]); doel += (z.g() + z.g() + z.g() + z.g() - 2) * 1.73 * fout; let dv = ((doel - z.w[i]) % TAU + TAU * 1.5) % TAU - Math.PI; nw[i] = z.w[i] + Math.max(-md, Math.min(md, dv));
    }
    for (let i = 0; i < n; i++) { z.w[i] = nw[i]; z.x[i] += Math.cos(nw[i]) * snel * dt; z.y[i] += Math.sin(nw[i]) * snel * dt; }
  }
  function schoolmaat(z) { let a = 0, b = 0, cx = 0, cy = 0, m = 0; for (let i = 0; i < z.n; i++) { a += Math.cos(z.w[i]); b += Math.sin(z.w[i]); cx += z.x[i] / z.n; cy += z.y[i] / z.n; } for (let i = 0; i < z.n; i++) { const dx = z.x[i] - cx, dy = z.y[i] - cy, d = Math.hypot(dx, dy) || 1; m += (dx * Math.sin(z.w[i]) - dy * Math.cos(z.w[i])) / d; } return { recht: Math.hypot(a, b) / z.n, rond: Math.abs(m) / z.n, cx, cy }; }

  /* ---- De brug: Goss en Deneubourg ---- kans op een tak = (k + geur)^2, met k = 20.
     Een mier legt bij het oplopen en aflopen van een tak een stip geur. Een mier over de lange tak doet er `ver` keer zo lang over. */
  function brug({ zaad = 1, ver = 2, laat = 0, weg = 0, tempo = .5, kort = 20 } = {}) {
    const g = gooi(zaad), b = { t: 0, geur: [[0, 0], [0, 0]], mieren: [], over: [], laat };
    b.stap = () => {
      b.t++; const open = b.t >= b.laat;
      const kies = kant => { if (!open) return 1; const a = (20 + b.geur[kant][0]) ** 2, c = (20 + b.geur[kant][1]) ** 2; return g() < a / (a + c) ? 0 : 1; };
      const ga = kant => { const tak = kies(kant); b.geur[kant][tak]++; b.mieren.push({ tak, kant, s: 0, duur: kort * (tak ? ver : 1) * (.9 + g() * .2) }); b.over.push(tak); };
      if (g() < tempo) ga(0);
      for (const m of b.mieren) { m.s++; if (m.s >= m.duur && !m.klaar) { m.klaar = 1; b.geur[1 - m.kant][m.tak]++; if (m.kant === 0) m.terug = 6; } if (m.terug && --m.terug === 0) { m.weg = 1; ga(1); } else if (m.klaar && !m.terug) m.weg = 1; }
      b.mieren = b.mieren.filter(m => !m.weg); if (weg) for (const k of b.geur) { k[0] *= 1 - weg; k[1] *= 1 - weg; }
    };
    b.kort = (n = 100) => { const l = b.over.slice(-n); return l.length ? l.filter(q => q === 0).length / l.length : 0; };
    return b;
  }

  /* ---- Vuurvliegjes: Sarfati en anderen (2023) ---- alleen wachten duurt minstens t0 en daarna willekeurig lang.
     Wie het eerst flitst neemt iedereen mee, en dan begint het wachten voor allen opnieuw. */
  function vliegjes(n, duur, zaad = 1, { t0 = 12, gem = 70 } = {}) { const g = gooi(zaad * 7919 + n); for (let i = 0; i < 9; i++) g(); const l = []; let t = -t0; while (t < duur) { let k = Infinity, wie = 0; for (let i = 0; i < n; i++) { const w = t0 - Math.log(1 - g()) * gem; if (w < k) { k = w; wie = i; } } t += k; if (t >= 0 && t < duur) l.push({ t, wie }); } return l; }

  /* ---- Golf door de zwerm ---- */
  const golf = (reactie, afstand, rijen) => afstand * rijen / reactie;
  const uit = { gooi, STAND, zwerm, buren, wensen, stap, eens, groepen, valkstart, valkstap, school, schoolstap, schoolmaat, brug, vliegjes, golf };
  if (typeof module !== 'undefined') module.exports = uit; else wereld.Zwermmodel = uit;
})(this);
