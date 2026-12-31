/* Alle rekenmodellen van de pagina, zonder browser. In Node na te rekenen: node -e "global.window={};require('./model.js');…" */
(function (w) {
  'use strict';

  /* De zaal. staat[i] is waar als de persoon op rij i staat; rij 0 zit vooraan.
     Zicht: 0 = niets, 1 = goed. Staan kost een halve punt (zere benen). Alleen wie achter een staande persoon zit, wint er dus iets mee om zelf op te staan. */
  const zicht = (staat, i) => staat[i] || !staat.slice(0, i).some(Boolean) ? 1 : 0;
  const waarde = (staat, i) => zicht(staat, i) - (staat[i] ? 0.5 : 0);
  const zouStaan = (staat, i) => { const a = staat.slice(), b = staat.slice(); a[i] = true; b[i] = false; return waarde(a, i) > waarde(b, i); };

  /* De pot: n mensen met elk 10 euro. Wat in de pot gaat, wordt verdrievoudigd en gelijk verdeeld.
     k = hoeveel anderen inleggen. h = kans op een volgende ronde, waarin wie inlegt alleen doorgaat als jij ook inlegt.
     f = boete die je gemiddeld verwacht, g = wat meedoen je waard is. Uitkomst: euro per ronde. */
  const POT = { n: 10, inleg: 10, keer: 3 };
  const mee = (k, { g = 0 } = {}, n = POT.n) => POT.inleg * POT.keer * (k + 1) / n + g;
  const pak = (k, { h = 0, f = 0 } = {}, n = POT.n) => POT.inleg + POT.inleg * POT.keer * k / n * (1 - h) - f;
  /* vanaf hoeveel anderen meedoen loont; Infinity = nooit */
  const kantel = r => { for (let k = 0; k < POT.n; k++) if (mee(k, r) > pak(k, r)) return k; return Infinity; };
  /* elke ronde past één speler zijn keuze aan; geeft de rij van aantallen die meedoen */
  function loop(start, r) {
    let m = start; const rij = [m];
    for (let i = 0; i < POT.n; i++) {
      const erbij = m < POT.n && mee(m, r) > pak(m, r), eraf = m > 0 && pak(m - 1, r) > mee(m - 1, r);
      if (eraf) m--; else if (erbij) m++; rij.push(m);
    }
    return rij;
  }

  /* Prisoner's dilemma, in punten: [jij, ander] */
  const PUNT = { mm: 3, mp: 0, pm: 5, pp: 1 };
  /* Strategieën met geheugen van één ronde: kans om mee te werken na (ik m, jij m), (m,p), (p,m), (p,p); en de eerste zet */
  const STRAT = {
    trouw: { naam: 'Altijd samenwerken', eerst: 1, p: [1, 1, 1, 1] },
    pakker: { naam: 'Altijd verraden', eerst: 0, p: [0, 0, 0, 0] },
    echo: { naam: 'Lik op stuk', eerst: 1, p: [1, 0, 1, 0] },
    mild: { naam: 'Vergevend', eerst: 1, p: [1, 1 / 3, 1, 1 / 3] },
    wrok: { naam: 'Eén kans', eerst: 1, p: [1, 0, 0, 0] },
  };
  /* gemiddelde punten per ronde voor a tegen b, exact uitgerekend; fout = kans dat een zet andersom uitvalt */
  function duel(a, b, rondes, fout) {
    const ruis = x => x * (1 - fout) + (1 - x) * fout, W = [PUNT.mm, PUNT.mp, PUNT.pm, PUNT.pp], paar = (x, y) => [x * y, x * (1 - y), (1 - x) * y, (1 - x) * (1 - y)];
    let s = paar(ruis(a.eerst), ruis(b.eerst)), som = 0;
    for (let r = 0; r < rondes; r++) {
      som += s.reduce((t, x, i) => t + x * W[i], 0);
      const v = [0, 0, 0, 0];
      s.forEach((x, i) => { const ander = [0, 2, 1, 3][i]; paar(ruis(a.p[i]), ruis(b.p[ander])).forEach((q, j) => { v[j] += x * q; }); });
      s = v;
    }
    return som / rondes;
  }
  /* de bevolking: wie boven het gemiddelde scoort, groeit. Geeft per generatie de aandelen */
  function toernooi(rondes, fout, gen = 80) {
    const S = Object.values(STRAT), M = S.map(a => S.map(b => duel(a, b, rondes, fout)));
    let x = S.map(() => 1 / S.length); const uit = [x];
    for (let g = 0; g < gen; g++) {
      const f = M.map(rij => rij.reduce((t, v, j) => t + v * x[j], 0)), gem = f.reduce((t, v, i) => t + v * x[i], 0);
      x = x.map((v, i) => v * f[i] / gem); const som = x.reduce((a, b) => a + b, 0); x = x.map(v => v / som); uit.push(x);
    }
    return uit;
  }

  /* Belastingrace: zes landen, bedrijven verdelen zich naar tarief (gevoeligheid A per procentpunt). Winst te verdelen: 600. */
  const RACE = { n: 6, winst: 600, A: 0.12, begin: 30, rondes: 8 };
  const deel = t => { const e = t.map(x => Math.exp(-RACE.A * x)), s = e.reduce((a, b) => a + b, 0); return e.map(x => x / s); };
  const opbrengst = t => deel(t).map((d, i) => d * RACE.winst * t[i] / 100);
  function beste(t, i, bodem = 0) { let b = bodem, m = -1; for (let x = bodem; x <= 40; x += 0.5) { const u = t.slice(); u[i] = x; const o = opbrengst(u)[i]; if (o > m + 1e-9) { m = o; b = x; } } return b; }
  /* de buren schuiven elke ronde hooguit vier procentpunt naar wat hun het meeste oplevert */
  const volgendeRonde = (t, bodem = 0) => t.map((x, i) => { if (!i) return x; const d = beste(t, i, bodem) - x; return Math.max(bodem, x + Math.max(-4, Math.min(4, d))); });

  /* Veel partijen: kans dat iedereen zich eraan houdt */
  const allen = (n, p) => Math.pow(p, n);
  /* een extra koe: 1 voor jou, 2 schade gedeeld door iedereen */
  const koe = n => 1 - 2 / n;

  w.M = { zicht, waarde, zouStaan, POT, mee, pak, kantel, loop, PUNT, STRAT, duel, toernooi, RACE, deel, opbrengst, beste, volgendeRonde, allen, koe };
})(window);
