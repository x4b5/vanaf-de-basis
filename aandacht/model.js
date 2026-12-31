/* Al het rekenwerk van de pagina, zonder scherm. Werkt ook in Node: require('./model.js'). */
(function (wereld) {
  'use strict';
  const mediaan = a => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  // rechte lijn door punten [x, y], met de kleinste kwadraten
  function helling(p) { const n = p.length, mx = p.reduce((a, q) => a + q[0], 0) / n, my = p.reduce((a, q) => a + q[1], 0) / n, b = p.reduce((a, q) => a + (q[0] - mx) * (q[1] - my), 0) / p.reduce((a, q) => a + (q[0] - mx) ** 2, 0); return { b, a: my - b * mx }; }
  // toevalsgetallen die bij hetzelfde zaadje steeds hetzelfde zijn
  function toeval(zaad) { let s = zaad >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* Acht letters die in een vak van 100 bij 100 rondstuiteren. Geeft per beeldje de plekken en telt de botsingen van de witte. */
  function letters(zaad, { duur = 15, fps = 60, rand = 6 } = {}) {
    const r = toeval(zaad), L = Array.from({ length: 8 }, (_, i) => { const hoek = r() * Math.PI * 2, v = 15 + r() * 9; return { wit: i < 4, soort: i % 2 ? 'T' : 'L', x: rand + 4 + r() * (92 - 2 * rand), y: rand + 4 + r() * (92 - 2 * rand), vx: Math.cos(hoek) * v, vy: Math.sin(hoek) * v }; });
    const film = []; let tel = 0;
    for (let f = 0; f <= duur * fps; f++) {
      film.push(L.map(l => [l.x, l.y]));
      for (const l of L) { l.x += l.vx / fps; l.y += l.vy / fps; let raak = false; if (l.x < rand || l.x > 100 - rand) { l.vx *= -1; l.x = l.x < rand ? 2 * rand - l.x : 2 * (100 - rand) - l.x; raak = true; } if (l.y < rand || l.y > 100 - rand) { l.vy *= -1; l.y = l.y < rand ? 2 * rand - l.y : 2 * (100 - rand) - l.y; raak = true; } if (raak && l.wit) tel++; }
    }
    return { film, tel, letters: L.map(l => ({ wit: l.wit, soort: l.soort })) };
  }

  /* Een werkdag in minuten. Elke onderbreking kost `terug` minuten om weer in het werk te komen.
     manier: 'meteen' (op een willekeurig moment), 'uur' (gebundeld, elk heel uur) of 'drie' (drie vaste momenten). */
  function dag({ aantal, terug, manier, zaad = 1, lengte = 480 }) {
    let m = [];
    if (aantal > 0) { if (manier === 'meteen') { const r = toeval(zaad); for (let i = 0; i < aantal; i++) m.push(r() * lengte); m.sort((a, b) => a - b); } else if (manier === 'uur') for (let t = 60; t < lengte; t += 60) m.push(t); else m = [0, lengte / 2, lengte - terug]; if (m.length > aantal) m = m.slice(0, aantal); }
    const stukken = []; let vrij = 0, weg = [];
    for (const t of m) { if (t > vrij) stukken.push([vrij, t]); const eind = Math.min(lengte, t + terug); if (weg.length && t <= weg[weg.length - 1][1]) weg[weg.length - 1][1] = Math.max(eind, weg[weg.length - 1][1]); else weg.push([t, eind]); vrij = Math.max(vrij, eind); }
    if (vrij < lengte) stukken.push([vrij, lengte]);
    const d = stukken.map(([a, b]) => b - a);
    return { stukken, weg, langste: d.length ? Math.max(...d) : 0, werk: d.reduce((a, b) => a + b, 0), lang: d.filter(x => x >= 25).length, inLang: d.filter(x => x >= 25).reduce((a, b) => a + b, 0) };
  }
  // kans dat een stuk zonder melding minstens t minuten duurt, bij willekeurige meldingen
  const kansLang = (aantal, t, lengte = 480) => Math.exp(-aantal / lengte * t);

  wereld.Model = { mediaan, helling, toeval, letters, dag, kansLang };
  if (typeof module !== 'undefined') module.exports = wereld.Model;
})(typeof window === 'undefined' ? globalThis : window);
