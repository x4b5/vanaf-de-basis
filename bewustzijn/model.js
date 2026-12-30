/* Alles wat hier rekent, staat los van de pagina en draait ook in Node. */
(function (wereld) {
  'use strict';
  // vaste toevalsgetallen, zodat hetzelfde netwerk altijd hetzelfde antwoord geeft (mulberry32)
  function toeval(zaad) { let a = zaad >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const klok = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

  /* Ontsteking. Eén groep cellen met terugkoppeling: tau dx/dt = -x + S(w x + I). De prikkel I staat aan tot het masker komt.
     Zonder terugkoppeling (w = 0) groeit het antwoord geleidelijk mee; met genoeg terugkoppeling springt het over een drempel. */
  const S = u => 1 / (1 + Math.exp(-(u - 3) / 0.5));
  function ontsteking(duur, w = 6, { I = 3.1, tau = 40, tot = 400, dt = 1 } = {}) {
    let x = 0; const spoor = [], rust = S(0); x = rust;
    for (let t = 0; t <= tot; t += dt) { spoor.push(x); x += dt / tau * (-x + S(w * x + (t < duur ? I : 0))); }
    return { spoor, piek: Math.max(...spoor), eind: spoor[spoor.length - 1] };
  }
  function drempel(w = 6) { for (let d = 1; d <= 200; d++) if (ontsteking(d, w).eind > 0.5) return d; return Infinity; }

  /* Echo in een netwerk. Gebieden liggen op een schijf en zijn verbonden met hun buren en een paar verre gebieden.
     samen (0..1): hoe sterk de verbindingen zijn. eigen (0..1): hoe verschillend de gebieden reageren. */
  function net(n = 60, zaad = 7) {
    const r = toeval(zaad), punt = Array.from({ length: n }, (_, i) => { const s = Math.sqrt((i + 0.5) / n), h = i * 2.399963; return [s * Math.cos(h), s * Math.sin(h)]; });
    const buren = punt.map((p, i) => { const op = punt.map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1]), j]).sort((a, b) => a[0] - b[0]).slice(1, 6).map(x => x[1]); for (let k = 0; k < 2; k++) { const j = Math.floor(r() * n); if (j !== i && !op.includes(j)) op.push(j); } return op; });
    return { n, punt, buren, aard: punt.map(() => r() * 2 - 1), aard2: punt.map(() => r() * 2 - 1) };
  }
  function echo(g, samen, eigen, begin = 0, T = 50) {
    const x = g.punt.map(() => 0), v = g.punt.map(() => 0), uit = [];
    for (let t = 0; t < T; t++) {
      for (let k = 0; k < 4; k++) { // vier kleine rekenstappen per beeld
        const h = 0.25, kr = x.map((_, i) => {
          let s = 0; g.buren[i].forEach((j, m) => { s += Math.tanh(x[j]) * (1 - eigen + eigen * (((i * 7 + j * 13 + m) % 5) / 2 - 1)); });
          const w = 0.55 * (1 + 0.75 * eigen * g.aard[i]);
          return -w * w * x[i] - (0.16 + 0.05 * eigen * g.aard2[i]) * v[i] + samen * 0.34 * s + (i === begin && t < 2 ? 1.6 : 0) + (g.buren[begin].includes(i) && t < 2 ? 0.7 : 0);
        });
        for (let i = 0; i < x.length; i++) { v[i] += h * kr[i]; x[i] += h * v[i]; }
      }
      uit.push(x.map(a => (Math.abs(a) > 0.25 ? 1 : 0)));
    }
    return uit;
  }
  /* Lempel-Ziv (1976): in hoeveel nieuwe stukjes valt een rij nullen en enen uiteen? */
  function lz(s) {
    const n = s.length; let i = 0, c = 1, l = 1, k = 1, kmax = 1;
    if (n < 2) return n;
    for (;;) {
      if (s[i + k - 1] === s[l + k - 1]) { k++; if (l + k > n) { c++; break; } }
      else { if (k > kmax) kmax = k; i++; if (i === l) { c++; l += kmax; if (l + 1 > n) break; i = 0; k = 1; kmax = 1; } else k = 1; }
    }
    return c;
  }
  function rijkdom(beeld) { const s = beeld.map(r => r.join('')).join(''), L = s.length; return s.includes('1') ? lz(s) * Math.log2(L) / L : 0; }

  /* Geïntegreerde informatie, oefenversie in de geest van IIT. Elk van de n cellen wordt 1 als een oneven aantal van zijn invoerlijnen 1 is.
     lijn[i][j] = 1: cel i stuurt naar cel j. We knippen in één richting tussen twee groepen, vervangen de geknipte lijnen door ruis,
     en kijken hoeveel bits over het vorige moment verdwijnen. De uitkomst is de goedkoopste knip. */
  function bits(lijn, geknipt = () => false) {
    const n = lijn.length, N = 1 << n;
    // een cel met een geknipte lijn wordt een zuivere munt; de rest is een vaste functie van de vorige toestand
    const vast = []; for (let j = 0; j < n; j++) { let ruis = false; for (let i = 0; i < n; i++) if (lijn[i][j] && geknipt(i, j)) ruis = true; if (!ruis) vast.push(j); }
    const tel = new Map(); for (let s = 0; s < N; s++) { const u = vast.map(j => { let p = 0; for (let i = 0; i < n; i++) if (lijn[i][j]) p ^= (s >> i) & 1; return p; }).join(''); tel.set(u, (tel.get(u) || 0) + 1); }
    let H = 0; tel.forEach(k => { H -= k / N * Math.log2(k / N); }); return H;
  }
  function phi(lijn) {
    const n = lijn.length, heel = bits(lijn); let best = null;
    for (let m = 1; m < (1 << n) - 1; m++) { const verlies = heel - bits(lijn, (i, j) => ((m >> i) & 1) === 1 && ((m >> j) & 1) === 0); if (!best || verlies < best.verlies - 1e-9) best = { verlies, groep: m }; }
    return { heel, phi: best.verlies, van: best.groep };
  }

  /* Hersenscan in blokken van 30 seconden: denken, rusten. Geeft per 3 seconden een meting voor twee gebieden. */
  function scan(antwoord, rondes, r, sterkte = 1, ruis = 1.5) {
    const N = rondes * 20, glad = (doel) => { let y = 0; return Array.from({ length: N }, (_, i) => { y += 0.45 * ((doel && i % 20 < 10 ? sterkte : 0) - y); return y + ruis * klok(r) * 0.6; }); };
    return { bewegen: glad(antwoord === 'ja'), plek: glad(antwoord === 'nee') };
  }
  // verschil tussen denkblokken en rustblokken, gedeeld door de meetfout; de eerste twee metingen van elk blok tellen niet mee
  function verschil(rij) {
    const a = [], b = []; rij.forEach((y, i) => { const k = i % 20; if (k % 10 < 2) return; (k < 10 ? a : b).push(y); });
    const gem = v => v.reduce((s, y) => s + y, 0) / v.length, va = v => { const m = gem(v); return v.reduce((s, y) => s + (y - m) ** 2, 0) / (v.length - 1); };
    return (gem(a) - gem(b)) / Math.sqrt(va(a) / a.length + va(b) / b.length);
  }

  // helft van de keren gezien: rechte lijn tussen de twee tijden waar de grens tussen ligt
  function helft(tijden, deel) { for (let i = 1; i < deel.length; i++) if (deel[i - 1] < 0.5 && deel[i] >= 0.5) return tijden[i - 1] + (0.5 - deel[i - 1]) / (deel[i] - deel[i - 1]) * (tijden[i] - tijden[i - 1]); return null; }

  const uit = { toeval, klok, ontsteking, drempel, net, echo, lz, rijkdom, bits, phi, scan, verschil, helft };
  if (typeof module !== 'undefined') module.exports = uit; else wereld.Model = uit;
})(typeof window === 'undefined' ? globalThis : window);
