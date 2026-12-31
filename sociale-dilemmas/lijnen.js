/* Eén tekening, vier namen; en verderop dezelfde tekening met regels die je kunt veranderen. */
(function () {
  'use strict';
  const { K, $, f1, nl, pad, streep, rond, vak, tekst, doek, pion, keuze, schuif, opnieuw, bol, buis, wand, plank, verf } = T;

  /* ---------- de grafiek met twee lijnen ---------- */
  /* o: n anderen, M en P functies van k, kies = 'mee' | 'pak' | null, k, max, namen, extra(tekenhulp) */
  function grafiek(svg, o) {
    const smal = svg.clientWidth < 520, H = smal ? 330 : 380, b = doek(svg, H), L = 14, R = 14, y0 = H - 82, y1 = 46, g = b - L - R - 24, X = k => L + 12 + g * k / o.n, Y = v => y0 - (y0 - y1) * v / o.max;
    let u = wand(L, y1 - 14, b - L - R, y0 - y1 + 56) + streep(L + 6, y0, b - R - 6, y0, 1.5, '#b9a88f') + plank(L, y0 + 40, b - L - R, 9);
    u += o.onder ? o.onder(X, Y, g) : '';
    const lijn = (f, kl) => buis(X(0), Y(f(0)), X(o.n), Y(f(o.n)), kl);
    u += lijn(o.P, K.rood) + lijn(o.M, K.blauw);
    u += tekst(L, 20, o.as, { aan: 'start', vet: 600, maat: 15 });
    // de anderen als pionnen onder de as
    const s = Math.min(38, g / o.n * 0.95, 46), stap = g / o.n; for (let i = 0; i < o.n; i++) u += pion(X(0) + stap * (i + 0.5), y0 + 40, Math.max(9, s), i >= o.k);
    u += tekst(b / 2, H - 14, o.n === 1 ? (o.k ? 'De ander houdt zich in' : 'De ander pakt zijn kans') : `${o.k} van de ${o.n} anderen houden zich in`, { maat: 15 });
    if (o.boven) u += o.boven(X, Y);
    // de twee punten bij de gekozen k
    const ym = Y(o.M(o.k)), yp = Y(o.P(o.k)), x = X(o.k);
    u += streep(x, y0, x, Math.min(ym, yp), 2, K.inkt, 'stroke-dasharray="2 6"') + bol(x, ym, o.kies === 'mee' ? 14 : 9, o.kies === 'mee' ? K.geel : K.blauw) + bol(x, yp, o.kies === 'pak' ? 14 : 9, o.kies === 'pak' ? K.geel : K.rood);
    svg.innerHTML = u;
  }

  /* ---------- vier namen ---------- */
  const rood = x => 24 + 58 * x, blauw = x => 6 + 58 * x;
  const G = {
    twee: { naam: 'Prisoner’s dilemma', n: 1, mee: 'Zwijgen', pak: 'De ander verraden', wat: 'Twee verdachten worden apart verhoord. Wie de ander verraadt, krijgt strafvermindering, wat die ander ook zegt. Verraden ze elkaar allebei, dan zitten ze allebei langer dan wanneer ze hadden gezwegen.' },
    meent: { naam: 'Tragedie van de meent', n: 9, mee: 'Geen koe erbij', pak: 'Een koe erbij', wat: 'Tien boeren delen één weide. De melk van een extra koe is voor jou. Het gras dat zij opeet, missen jullie met z’n tienen.' },
    race: { naam: 'Race to the bottom', n: 5, mee: 'Tarief zo houden', pak: 'Iets eronder gaan', wat: 'Zes landen willen dezelfde bedrijven. Wie zijn belasting iets verlaagt, trekt er een paar aan. Daarna doen de buren hetzelfde, en begint het opnieuw.' },
    velen: { naam: 'Multipolar trap', n: 19, mee: 'Niet bezuinigen op veiligheid', pak: 'Bezuinigen op veiligheid', wat: 'Twintig bedrijven strijden om dezelfde klanten. Wie bezuinigt op veiligheid, kan goedkoper verkopen. Wie dat niet doet terwijl bijna alle anderen het wel doen, zakt onder de liggende stippellijn en gaat failliet. Zo blijven alleen bedrijven over die bezuinigen.' },
    hert: { naam: 'Ter vergelijking: hertenjacht', n: 4, mee: 'Op het hert wachten', pak: 'Zelf een haas vangen', M: x => 4 + 80 * x, P: () => 34, wat: 'Vijf jagers kunnen samen een hert vangen. Hoe meer er op hun post blijven, hoe beter dat lukt. Een haas vang je in je eentje, maar daar zit minder vlees aan. Hier kruisen de lijnen: wachten er minstens twee anderen op het hert, dan is wachten ook voor jou het beste. Je hoeft er dus alleen op te vertrouwen dat zij blijven.' },
  };
  let soort = 'twee', kies = 'mee', k = 1;
  const svg = $('p-namen'), schK = schuif('anderen', v => `${v} van ${G[soort].n}`, v => { k = v; teken(); });
  function teken() {
    const g = G[soort], M = x => (g.M || blauw)(x / g.n), P = x => (g.P || rood)(x / g.n);
    grafiek(svg, { n: g.n, M, P, k, kies, max: 92, as: '↑ Hoe goed het met jou gaat', onder: (X, Y) => soort === 'velen' ? streep(X(0), Y(21), X(g.n), Y(21), 2, K.inkt, 'stroke-dasharray="7 6"') : '' });
    const m = M(k), p = P(k), hier = kies === 'mee' ? m : p, daar = kies === 'mee' ? p : m; let t;
    if (hier < daar) t = `Je zou er nu op vooruitgaan met ‘${kies === 'mee' ? g.pak : g.mee}’.`; else t = `Je hebt geen reden om te wisselen: ‘${kies === 'mee' ? g.pak : g.mee}’ is hier slechter voor jou.`;
    if (k === 0 && kies === 'pak') t += soort === 'hert' ? ' Niemand wacht op het hert, dus wachten heeft geen zin. Zo kan een groep ook hier vastzitten.' : ' Iedereen redeneert zo, en iedereen staat hier lager dan rechts op de blauwe lijn. In je eentje kom je daar niet.';
    else if (k === g.n && kies === 'mee') t += soort === 'hert' ? ' Iedereen wacht op het hert, en niemand heeft een reden om weg te gaan.' : ' Dit punt is voor iedereen samen het beste, en toch loont het voor elk apart om eruit te stappen.';
    $('namen-tekst').textContent = t;
  }
  const kiesKnop = () => { const g = G[soort]; keuze($('eigen'), { mee: g.mee, pak: g.pak }, kies, v => { kies = v; if (klaar) teken(); }); };
  let klaar = false; const oud = $('eigen');
  keuze($('namen'), Object.fromEntries(Object.entries(G).map(([a, g]) => [a, g.naam])), 'twee', v => {
    soort = v; const g = G[v], nieuw = oud.cloneNode(false); $('eigen').replaceWith(nieuw);
    $('anderen').max = g.n; k = g.n; schK.zet(k); kies = 'mee'; klaar = false; kiesKnop(); klaar = true; $('namen-wat').textContent = g.wat; teken();
  });
  opnieuw(teken);

  /* ---------- regels veranderen ---------- */
  const P = $('p-regels'); let start = 4, loopt = null, tik = 0;
  const regels = () => ({ h: sH.v / 100, f: sF.v / 2, g: sG.v / 2 });
  const her = () => { clearTimeout(tik); loopt = null; $('regel-start').disabled = false; tekenR(); };
  const eur = v => v ? `€ ${nl(v / 2, 1)}` : 'niets';
  const sH = schuif('weer', v => v ? `${v}%` : 'nooit', her), sF = schuif('boete', eur, her), sG = schuif('eer', eur, her), sB = schuif('begin', v => `${v} van 10`, v => { start = v; her(); });
  function tekenR() {
    const r = regels(), m = loopt === null ? start : loopt, kk = M.kantel(r), laag = 12;
    /* de as toont de negen anderen; de stand toont alle tien */
    const smal = P.clientWidth < 520, H = smal ? 340 : 390, b = doek(P, H), L = 46, y0 = H - 96, y1 = 40, g = b - L - 30, X = k => L + 8 + g * k / 9, Y = v => y0 - (y0 - y1) * (v + laag) / (44 + laag);
    let u = wand(L, y1 - 12, b - L - 8, y0 - y1 + 12);
    if (kk > 0 && kk < 10) { const c = cross(r); u += vak(X(c), y1 - 12, b - 8 - X(c), y0 - y1 + 12, '#d9e8fb'); } else if (kk === 0) u += vak(L, y1 - 12, b - L - 8, y0 - y1 + 12, '#d9e8fb', 4);
    [0, 10, 20, 30, 40].forEach(v => { u += streep(L, Y(v), b - 8, Y(v), 1, '#cfc6d3') + tekst(L - 8, Y(v) + 5, v, { aan: 'end', maat: 14 }); });
    u += tekst(8, 18, 'Euro per ronde, voor jou', { aan: 'start', vet: 600, maat: 15 });
    u += buis(X(0), Y(M.pak(0, r)), X(9), Y(M.pak(9, r)), K.rood) + buis(X(0), Y(M.mee(0, r)), X(9), Y(M.mee(9, r)), K.blauw);
    u += tekst(X(0), y0 + 20, '0 anderen leggen in', { aan: 'start', maat: 14 }) + tekst(X(9), y0 + 20, smal ? '9' : '9 anderen leggen in', { aan: 'end', maat: 14 });
    const s = Math.min(44, (b - 20) / 11); u += plank(4, H - 10, b - 8, 8); for (let i = 0; i < 10; i++) u += pion(b / 2 + (i - 4.5) * s * 1.02, H - 10, s, i >= m);
    P.innerHTML = u;
    let t = kk === 0 ? 'De blauwe lijn ligt nu overal boven de rode. Inleggen is voor ieder het beste, wat de rest ook doet. De val is weg.'
      : M.mee(9, r) === M.pak(9, r) && !r.h ? 'De lijnen vallen precies samen. Inleggen en je geld houden leveren jou nu evenveel op. Maak de boete of de waarde van meedoen iets hoger, en de val is weg.'
      : kk === Infinity ? 'De rode lijn ligt overal boven de blauwe. Dit is de val: wat de rest ook doet, je houdt je geld liever zelf.'
      : `De lijnen kruisen nu. Is het aantal anderen dat inlegt ${kk} of hoger, dan is inleggen ook voor jou het beste. Beginnen er minstens ${kk + 1} van de tien met inleggen, dan doet uiteindelijk iedereen mee.`;
    if (loopt !== null && M.loop(m, r).every(v => v === m)) t += m === 10 ? ' Afloop: iedereen legt in, 30 euro voor ieder.' : m === 0 ? ' Afloop: niemand legt in. Ieder houdt 10 euro over, terwijl het 30 euro had kunnen zijn als allen hadden ingelegd.' : ` Afloop: het aantal mensen dat inlegt, blijft op ${m} staan.`;
    $('regel-tekst').textContent = t;
  }
  const cross = r => { const d = k => M.mee(k, r) - M.pak(k, r), a = d(0), c = d(9); return 9 * -a / (c - a); };
  $('regel-start').addEventListener('click', () => {
    clearTimeout(tik); const rij = M.loop(start, regels()); let i = 0; $('regel-start').disabled = true;
    const stap = () => { loopt = rij[i++]; tekenR(); if (i < rij.length && rij[i] !== loopt) tik = setTimeout(stap, T.rustig ? 0 : 420); else $('regel-start').disabled = false; }; stap();
  });
  opnieuw(tekenR);
})();
