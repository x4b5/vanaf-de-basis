/* De rekenregels van de harmonie: akkoorden met de juiste spelling, stemvoering, spiegelen, het Tonnetz en de drie omklappingen.
   Geen browser nodig, dus ook in Node na te rekenen. Bouwt op ../theorie.js.
   Een akkoord schrijf je als 'G:7' of 'Des:maj7'. Een toon is { s, m, alt } zoals in theorie.js. */
(function (wereld) {
  'use strict';
  const N = typeof module !== 'undefined' ? require('../theorie.js') : wereld.Noten, rest = N.rest;
  // per soort: [witte toetsen omhoog, halve tonen omhoog]
  const SOORT = {
    '': [[0, 0], [2, 4], [4, 7]], m: [[0, 0], [2, 3], [4, 7]], dim: [[0, 0], [2, 3], [4, 6]], aug: [[0, 0], [2, 4], [4, 8]],
    7: [[0, 0], [2, 4], [4, 7], [6, 10]], maj7: [[0, 0], [2, 4], [4, 7], [6, 11]], m7: [[0, 0], [2, 3], [4, 7], [6, 10]], 'm7♭5': [[0, 0], [2, 3], [4, 6], [6, 10]], dim7: [[0, 0], [2, 3], [4, 6], [6, 9]],
    6: [[0, 0], [2, 4], [4, 7], [5, 9]], m6: [[0, 0], [2, 3], [4, 7], [5, 9]], 9: [[0, 0], [2, 4], [4, 7], [6, 10], [1, 14]], '7♭9': [[0, 0], [2, 4], [4, 7], [6, 10], [1, 13]], '7♭13': [[0, 0], [2, 4], [5, 8], [6, 10]], '7♯11': [[0, 0], [2, 4], [3, 6], [6, 10]], '7alt': [[0, 0], [2, 4], [5, 8], [6, 10], [1, 13]], maj9: [[0, 0], [2, 4], [4, 7], [6, 11], [1, 14]]
  };
  const ALT = { '': 0, is: 1, es: -1, s: -1 };
  const wortel = t => { const [, l, a] = /^([A-G])(is|es|s)?$/.exec(t); return { s: 28 + N.LETTERS.indexOf(l), alt: ALT[a || ''] }; };
  // de tonen van een akkoord, met hun spelling, vanaf de grondtoon omhoog
  function tonen(naam) { const [g, k = ''] = naam.split(':'), w = wortel(g), m0 = N.wit(w.s) + w.alt; return SOORT[k].map(([ds, dm]) => { const s = w.s + ds + (dm > 12 ? 7 : 0), m = m0 + dm; return { s, m, alt: m - N.wit(s) }; }); }
  const kl = m => rest(m, 12), toonnaam = n => N.naam(N.letter(n.s), n.alt);
  const schrijf = naam => naam.replace(':', ''); // 'G:7' wordt G7
  const klassen = naam => [...new Set(tonen(naam).map(n => kl(n.m)))];

  // een akkoord zoeken bij een groep tonen met spelling; de eerste soort in deze volgorde wint
  const RIJ = ['', 'm', '7', 'maj7', 'm7', 'm7♭5', 'dim7', 'dim', 'aug', '9', '7♭9'];
  function herken(groep) { const doel = [...new Set(groep.map(n => kl(n.m)))].sort((a, b) => a - b).join(); for (const k of RIJ) for (const g of groep) { const pc = SOORT[k].map(([, d]) => kl(g.m + d)); if ([...new Set(pc)].sort((a, b) => a - b).join() === doel) return toonnaam(g) + (k && ':' + k); } return null; }

  /* Stemvoering. Zoekt voor vier stemmen de ligging die samen de minste halve tonen hoeft te bewegen. Bij een drieklank klinkt één toon dubbel.
     vorig: gesorteerde rij toetsen, of niets voor het eerste akkoord. */
  function ligging(naam, vorig, laag = 55, hoog = 78) {
    let t = tonen(naam); if (t.length === 5) t = t.slice(1); // bij vijf tonen speelt de bas de grondtoon
    const sets = t.length === 3 ? t.map(x => [...t, x]) : [t], plekken = x => { const r = []; for (let m = laag; m <= hoog; m++) if (kl(m) === kl(x.m)) r.push(m); return r; };
    let beste, score = 1e9;
    for (const set of sets) { const loop = (i, tot) => { if (i === set.length) { const g = [...tot].sort((a, b) => a.m - b.m); if (g.some((n, k) => k && n.m === g[k - 1].m)) return; const v = vorig ? g.reduce((a, n, k) => a + Math.abs(n.m - vorig[k]), 0) : Math.abs(g[0].m - 60) * 2 + Math.abs(g[3].m - 71); const straf = v + (g[3].m - g[0].m > 17 ? 6 : 0) + (g[1].m - g[0].m === 1 ? 0.5 : 0); if (straf < score) { score = straf; beste = g; } return; } for (const m of plekken(set[i])) loop(i + 1, [...tot, { m, alt: set[i].alt, s: set[i].s + 7 * Math.round((m - set[i].m) / 12) }]); }; loop(0, []); }
    return beste;
  }
  function voer(namen, o = {}) { let v; return namen.map(n => { const g = ligging(n, o.blok ? null : v, o.laag, o.hoog); v = g.map(x => x.m); return g; }); }
  // hoeveel halve tonen er samen bewegen tussen twee liggingen
  const weg = (a, b) => a.reduce((t, n, i) => t + Math.abs(n.m - b[i].m), 0);
  // de kortste weg tussen twee akkoorden, los van ligging: elke toon mag naar elke andere, allebei worden helemaal gebruikt
  function kortste(a, b) { const A = klassen(a), B = klassen(b), af = (x, y) => Math.min(rest(x - y, 12), rest(y - x, 12)); let best = 1e9; const loop = (i, over, som) => { if (som >= best) return; if (i === A.length) { best = som; return; } over.forEach((y, k) => loop(i + 1, over.filter((_, j) => j !== k), som + af(A[i], y))); }; if (A.length !== B.length) return null; loop(0, B, 0); return best; }

  // de bas: de grondtoon, zo dicht mogelijk bij de vorige
  function bas(namen) { let v = 45; return namen.map(n => { const w = tonen(n)[0], o = [0, 1, 2].map(k => 36 + kl(w.m) + 12 * k - 12).filter(m => m >= 34 && m <= 53); return v = o.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a); }); }

  /* Spiegelen om de as tussen grondtoon en kwint. In C valt C op G, D op F, E op Es. De spelling spiegelt mee:
     letters tellen vanaf de grondtoon omhoog worden letters tellen vanaf de kwint omlaag. */
  const spiegelToon = (n, thuis = { s: 28, alt: 0 }) => { const m0 = N.wit(thuis.s) + thuis.alt, s = 2 * thuis.s + 4 - n.s, m = 2 * m0 + 7 - n.m; return { ...n, s, m, alt: m - N.wit(s) }; };
  // liever Des dan een dubbelkruis: een toon met de eenvoudigste spelling
  const gewoon = n => { if (Math.abs(n.alt) < 2) return n; const s = n.s + Math.sign(n.alt); return { ...n, s, alt: n.m - N.wit(s) }; };
  const spiegel = (naam, thuis) => herken(tonen(naam).map(n => gewoon(spiegelToon(n, thuis))));
  const omlaag = (naam, thuis) => tonen(naam).map(n => gewoon(spiegelToon(n, thuis)));

  // Tonnetz: knoop (q, r) is q kwinten en r grote tertsen vanaf C. Een driehoek is { q, r, mineur }.
  const PC = ['C', 'Des', 'D', 'Es', 'E', 'F', 'Fis', 'G', 'As', 'A', 'Bes', 'B'];
  const knoop = (q, r) => kl(7 * q + 4 * r), hoeken = d => d.mineur ? [[d.q + 1, d.r], [d.q, d.r + 1], [d.q + 1, d.r + 1]] : [[d.q, d.r], [d.q + 1, d.r], [d.q, d.r + 1]];
  const drieNaam = d => PC[d.mineur ? knoop(d.q, d.r + 1) : knoop(d.q, d.r)] + (d.mineur ? ':m' : '');
  const klap = { P: d => d.mineur ? { q: d.q, r: d.r + 1 } : { q: d.q, r: d.r - 1, mineur: true }, L: d => ({ q: d.q, r: d.r, mineur: !d.mineur }), R: d => d.mineur ? { q: d.q + 1, r: d.r } : { q: d.q - 1, r: d.r, mineur: true } };

  // gemeten: hoe goed luisteraars elke toon vonden passen na een toonsoort (Krumhansl en Kessler, 1982), schaal 1 tot 7
  const PAST = { majeur: [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], mineur: [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17] };
  function samenhang(a, b) { const g = x => x.reduce((p, q) => p + q, 0) / x.length, ma = g(a), mb = g(b); let t = 0, u = 0, v = 0; a.forEach((x, i) => { t += (x - ma) * (b[i] - mb); u += (x - ma) ** 2; v += (b[i] - mb) ** 2; }); return t / Math.sqrt(u * v); }

  const H = { SOORT, tonen, klassen, kl, toonnaam, schrijf, wortel, herken, ligging, voer, weg, kortste, bas, spiegelToon, spiegel, omlaag, gewoon, PC, knoop, hoeken, drieNaam, klap, PAST, samenhang };
  if (typeof module !== 'undefined') module.exports = H; else wereld.Leer = H;
})(typeof window === 'undefined' ? globalThis : window);
