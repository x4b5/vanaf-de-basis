/* Het rekenwerk achter de band, zonder browser en zonder geluid, dus ook in Node na te rekenen.
   Tijd telt in tellen (kwartnoten), een toon is een toetsnummer (60 = middelste c). Alles staat in F.
   Een noot is { t, d, m, v, i, rol }: begin, duur, toets, sterkte, instrument en rol (solo, twee, akk, bas, slag). */
(function () {
  'use strict';
  const NAAM = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'], PC = { C: 0, Db: 1, D: 2, Eb: 3, E: 4, F: 5, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
  /* per soort akkoord: de basistonen, wat een pianist erbij speelt, en de ladder die erbij past */
  const SOORT = {
    '': { kern: [0, 4, 7], kleur: [], ladder: [0, 2, 4, 5, 7, 9, 11] }, '7': { kern: [0, 4, 7, 10], kleur: [2, 9], ladder: [0, 2, 4, 5, 7, 9, 10] },
    'maj7': { kern: [0, 4, 7, 11], kleur: [2, 9], ladder: [0, 2, 4, 5, 7, 9, 11] }, 'm7': { kern: [0, 3, 7, 10], kleur: [2], ladder: [0, 2, 3, 5, 7, 9, 10] },
    'm7♭5': { kern: [0, 3, 6, 10], kleur: [], ladder: [0, 1, 3, 5, 6, 8, 10] }, 'dim7': { kern: [0, 3, 6, 9], kleur: [], ladder: [0, 2, 3, 5, 6, 8, 9, 11] },
    '7♯9': { kern: [0, 4, 7, 10], kleur: [3], ladder: [0, 2, 3, 4, 5, 7, 9, 10] }, 'sus': { kern: [0, 5, 7, 10], kleur: [2], ladder: [0, 2, 3, 5, 7, 9, 10] }
  };
  /* twaalf maten; een maat met een streepje heeft twee akkoorden */
  const SCHEMA = {
    kaal: 'F F F F7 Bb Bb F F C7 C7 F F', blues: 'F7 Bb7 F7 F7 Bb7 Bb7 F7 F7 C7 Bb7 F7 C7', swing: 'F7 Bb7 F7 F7 Bb7 Bdim7 F7 D7 Gm7 C7 F7/D7 Gm7/C7',
    bop: 'Fmaj7 Em7♭5/A7 Dm7/G7 Cm7/F7 Bb7 Bbm7/Eb7 Am7/D7 Abm7/Db7 Gm7 C7 F7/D7 Gm7/C7', modaal: 'Fm7 Fm7 Fm7 Fm7 Bbm7 Bbm7 Fm7 Fm7 Dbmaj7 Csus Fm7 Fm7',
    bossa: 'Fmaj7 Bb7 Fmaj7 Cm7/F7 Bbmaj7 Bbm7/Eb7 Am7 D7 Gm7 C7 Fmaj7/D7 Gm7/C7', funk: 'F7♯9 F7♯9 F7♯9 F7♯9 Bb7 Bb7 F7♯9 F7♯9 Db7 C7♯9 F7♯9 F7♯9',
    nu: 'Fm7 Bbm7 Fm7 Fm7 Bbm7 Eb7 Abmaj7 Dbmaj7 Gm7♭5 C7♯9 Fm7 C7♯9', lus: 'Fm7 Bb7 Fm7 Bb7 Fm7 Bb7 Fm7 Bb7 Fm7 Bb7 Fm7 Bb7', vlak: 'Fsus Fsus Fsus Fsus Bbsus Bbsus Fsus Fsus Dbmaj7 Ebsus Fsus Fsus'
  };
  const akk = s => { const [, g, k] = /^([A-G]b?)(.*)$/.exec(s), r = PC[g]; return { naam: NAAM[r] + k, r, k, ...SOORT[k], pcs: SOORT[k].kern.map(x => (x + r) % 12), lad: SOORT[k].ladder.map(x => (x + r) % 12) }; };
  const rooster = Object.fromEntries(Object.entries(SCHEMA).map(([n, s]) => [n, s.split(' ').map(b => b.split('/').map(akk))]));
  const bij = (sch, t) => { const b = sch[Math.floor(((t % 48) + 48) % 48 / 4)]; return b.length > 1 && ((t % 4) + 4) % 4 >= 2 ? b[1] : b[0]; };
  const wissels = sch => sch.flatMap((b, i) => b.map((a, j) => ({ a, t: i * 4 + j * 2, d: 4 / b.length })));

  const kans = zaad => () => { zaad = zaad + 0x6D2B79F5 | 0; let t = Math.imul(zaad ^ zaad >>> 15, 1 | zaad); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // de tweede helft van de tel verschuift: s = 0,5 is recht, 0,667 is precies twee tegen een
  const zwaai = (t, s) => { const h = Math.floor(t + 1e-9), f = t - h; return h + (f < 0.5 ? f * 2 * s : s + (f - 0.5) * 2 * (1 - s)); };
  const terug = (t, s) => { const h = Math.floor(t), f = t - h; return h + (f < s ? f / s / 2 : 0.5 + (f - s) / (1 - s) / 2); };
  const dichtbij = (pcs, m, lo = 0, hi = 127) => { let b = m, d = 99; for (let n = Math.max(lo, m - 11); n <= Math.min(hi, m + 11); n++) if (pcs.includes((n % 12 + 12) % 12) && Math.abs(n - m) < d) { d = Math.abs(n - m); b = n; } return b; };
  const stap = (pcs, m, r) => { do m += r; while (!pcs.includes((m % 12 + 12) % 12)); return m; };
  const grijp = (a, mid = 60, n = 4) => { const p = [...a.kern.slice(1), ...a.kleur, 0].slice(0, n).map(x => (x + a.r) % 12); return p.map(x => dichtbij([x], mid)).sort((x, y) => x - y); };

  /* Het liedje van deze pagina: een eigen riff van twaalf maten. [tel, duur, toets] */
  const RIFF = [[0.5, .5, 72], [1, .5, 74], [1.5, .9, 77], [2.5, .5, 80], [3, .5, 77], [3.5, .5, 74], [4, 1.4, 77], [6.5, .5, 72]], RIFF2 = [...RIFF.slice(0, 6), [4, 1.8, 72]];
  const op = (n, dt) => n.map(([t, d, m]) => [t + dt, d, m]);
  const SLOT = [[32, 1, 79], [33.5, .5, 77], [34, 1, 74], [35.5, .5, 72], [36, 1, 70], [37.5, .5, 72], [38, .5, 74], [38.5, .9, 72], [40, .5, 72], [40.5, .5, 74], [41, 2, 77]];
  const LIED = [...RIFF, ...op(RIFF2, 8), ...op(RIFF, 16), ...op(RIFF2, 24), ...SLOT];

  /* Een solo volgens regels. Zinnen met rust ertussen; op de tel mikt de lijn op een toon van het akkoord, daartussen loopt hij langs de ladder of schuift er een halve toon naartoe.
     o: ruimte (0..1), volgt (kans dat een zware tel een akkoordtoon is), schuif (kans op een halve toon naar het doel), herhaal (kans dat een zin op de vorige lijkt),
        snel (kans op achtsten in plaats van langere noten), sprong (kans dat hij het akkoord openbreekt), lo, hi, lad (vaste ladder) */
  function solo(sch, r, o, van = 0, tot = 48) {
    const { ruimte = .3, volgt = .8, schuif = .4, herhaal = .2, snel = .8, sprong = .2, lo = 62, hi = 84, lad } = o, uit = []; let t = van + (r() < .5 ? .5 : 0), m = Math.round((lo + hi) / 2), kant = r() < .5 ? 1 : -1, vorig = null;
    while (t < tot - 1) {
      const begin = t, zin = []; let vorm = null;
      if (vorig && r() < herhaal) vorm = vorig; const lang = vorm ? vorm.length : Math.max(3, Math.round((3 + r() * 13) * (1.25 - ruimte * .8)));
      for (let k = 0; k < lang && t < tot - .4; k++) {
        const zwaar = Math.abs(t - Math.round(t)) < .01, a = bij(sch, t), L = lad || a.lad; let d = vorm ? vorm[k].d : r() < snel ? .5 : r() < .6 ? 1 : 1.5; if (!vorm && !zwaar && d === 1.5) d = .5;
        if (m > hi - 3) kant = -1; else if (m < lo + 3) kant = 1; else if (r() < .16) kant = -kant;
        let n, s = 'ladder';
        if (vorm && k) n = dichtbij(zwaar && r() < volgt ? a.pcs : L, m + vorm[k].sprong, lo, hi);
        else if (zwaar && r() < volgt) { const doel = m + kant * (1 + Math.floor(r() * 3)); n = dichtbij(a.pcs, doel, lo, hi); if (n === m) n = stap(a.pcs, m, kant); }
        else if (r() < sprong) n = stap(a.pcs, m, kant);
        else { const straks = t + d; if (Math.abs(straks - Math.round(straks)) < .01 && r() < schuif) { const doel = dichtbij(bij(sch, straks).pcs, m + kant * 2, lo, hi); n = doel + (r() < .6 ? -1 : 1); if (n === m) n = stap(L, m, kant); } else n = stap(L, m, kant); }
        n = Math.max(lo - 1, Math.min(hi + 1, n)); s = a.pcs.includes(n % 12) ? 'akkoord' : L.includes(n % 12) ? 'ladder' : 'buiten';
        zin.push({ t, d: d * (d > .5 ? .9 : .98), m: n, v: zwaar ? .8 : .92, s, sprong: k ? n - m : 0 }); zin[k].d0 = d; m = n; t += d;
      }
      uit.push(...zin); vorig = zin.map(n => ({ d: n.d0, sprong: n.sprong })); if (t === begin) t += .5;
      t += ruimte < .05 ? 0 : Math.round((.5 + r() * (1 + ruimte * 7)) * 2) / 2;
    }
    return uit;
  }

  window.Leer = { NAAM, SOORT, rooster, bij, wissels, kans, zwaai, terug, dichtbij, stap, grijp, LIED, solo, akk };
})();
