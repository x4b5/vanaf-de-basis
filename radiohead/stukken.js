/* Eigen muziek voor deze pagina: één motief van vier akkoorden en vijf tonen, telkens in een andere aanpak. Geen melodie of partij van de band.
   Wat wel van de band komt, is de werkwijze: maatsoort, instrumenten, knippen, herhalen. */
(function () {
  'use strict';
  // akkoorden: Em9, Cmaj7, G, D met fis in de bas
  const AK = [[40, 55, 59, 66], [36, 55, 59, 64], [43, 55, 59, 62], [42, 57, 62, 64]], WIJS = [71, 74, 73, 71, 66];
  const n = (spoor, i, t, d, m, v = 1, meer) => ({ spoor, i, t, d, m, v, ...meer });
  const slag = (spoor, i, tt, v = 1, meer) => tt.map(t => n(spoor, i, t, 0.25, 0, v, meer)), stap = (van, tot, s) => Array.from({ length: Math.round((tot - van) / s) }, (_, i) => van + i * s);
  const per = f => AK.flatMap((a, i) => f(a, i)), SP = (k, naam, ev) => ({ k, naam, ev });

  const TIJDEN = {
    1993: { naam: '1993', bpm: 92, len: 16, streep: [4, 8, 12], tekst: 'Eerst zacht, dan hard. Drie gitaren spelen samen één akkoord, de zang ligt erboven.', maak: () => [
      SP('thom', 'Zangwijs', WIJS.map((m, i) => n('thom', 'koor', 8 + [0, 1.5, 3, 4, 6][i], [1.5, 1.5, 1, 2, 2][i], m, 0.8, { galm: 0.4 }))),
      SP('jonny', 'Gitaren', [...per((a, i) => i < 2 ? stap(0, 4, 0.5).map((t, k) => n('jonny', 'gitaar', i * 4 + t, 0.6, a[1 + k % 3], 0.7)) : stap(0, 4, 0.5).flatMap(t => [a[0] + 12, a[0] + 19].map(m => n('jonny', 'gitaar', i * 4 + t, 0.48, m, 0.32, { fel: true }))))]),
      SP('colin', 'Bas', per((a, i) => stap(0, 4, i < 2 ? 2 : 0.5).map(t => n('colin', 'bas', i * 4 + t, i < 2 ? 1.9 : 0.48, a[0] - (a[0] > 40 ? 12 : 0) + 0, 0.8)))),
      SP('philip', 'Drums', [...slag('philip', 'kick', [0, 2.5, 4, 6.5, 8, 9.5, 10.5, 12, 13.5, 14.5]), ...slag('philip', 'rand', [1, 3, 5, 7]), ...slag('philip', 'snare', [9, 11, 13, 15, 15.5]), ...slag('philip', 'open', stap(8, 16, 1), 0.9), ...slag('philip', 'hat', stap(0, 8, 0.5), 0.7)])] },
    1997: { naam: '1997', bpm: 84, len: 16, streep: [4, 8, 12], tekst: 'Elke gitarist krijgt een eigen lijn. De drummer is opgenomen, in stukjes geknipt en weer aan elkaar gezet.', maak: () => [
      SP('jonny', 'Gitaar 1', per((a, i) => stap(0, 4, 0.5).map((t, k) => n('jonny', 'gitaar', i * 4 + t, 1.2, [a[1], a[2], a[3], a[2] + 12, a[3], a[2]][k % 6] + 0, 0.75, { galm: 0.25, kant: -0.4 })))),
      SP('ed', 'Gitaar 2', stap(0, 16, 0.75).slice(0, 21).map((t, k) => { const a = AK[Math.floor(t / 4)]; return n('ed', 'gitaar', t, 0.7, a[1 + (k * 2) % 3] + 12, 0.42, { galm: 0.6, kant: 0.5 }); })),
      SP('thom', 'Koor', per((a, i) => a.slice(1).map(m => n('thom', 'koor', i * 4, 3.9, m, 0.34, { galm: 0.5 })))),
      SP('colin', 'Bas', per((a, i) => [n('colin', 'bas', i * 4, 1.4, a[0], 0.9), n('colin', 'bas', i * 4 + 2.5, 1.2, a[0] + 7, 0.7)])),
      SP('philip', 'Geknipte drums', [0, 4, 8, 12].flatMap((o, i) => [...slag('philip', 'kick', [0, 0.75, 2.5].map(t => t + o)), ...slag('philip', 'snare', [1, 3].map(t => t + o)), ...(i % 2 ? slag('philip', 'snare', [3.5, 3.625, 3.75, 3.875].map(t => t + o), 0.6) : slag('philip', 'open', [3.5 + o])), ...slag('philip', 'hat', stap(0, 2.5, 0.25).map(t => t + o), 0.8)]))] },
    2000: { naam: '2000', bpm: 124, len: 20, streep: [10], tekst: 'De gitaren zijn weg. Je hoort een synthesizer, een drumcomputer en een ondes Martenot, een zingend elektronisch instrument uit 1928. De maat heeft tien tellen.', maak: () => [
      SP('thom', 'Synthesizer', [[0, 3, 0], [3, 3, 1], [6, 4, 2], [10, 3, 0], [13, 3, 1], [16, 4, 3]].flatMap(([t, d, k]) => AK[k].slice(1).map(m => n('thom', 'toets', t, d - 0.15, m, 0.6, { galm: 0.2 })))),
      SP('jonny', 'Ondes Martenot', [n('jonny', 'koor', 6, 3.8, 74, 0.55, { galm: 0.9 }), n('jonny', 'koor', 16, 3.8, 71, 0.55, { galm: 0.9 })]),
      SP('philip', 'Drumcomputer', [...slag('philip', 'kick', stap(0, 20, 1)), ...slag('philip', 'rand', [1.5, 3.25, 6.5, 8.25, 11.5, 13.25, 16.5, 18.25, 19.5]), ...slag('philip', 'hat', stap(0.5, 20.5, 1).filter(t => t < 20), 0.9)])] },
    2003: { naam: '2003', bpm: 176, len: 14, streep: [7], tekst: 'Gitaren én computers, zoveel mogelijk in één keer opgenomen. De maat telt zeven.', maak: () => [
      SP('jonny', 'Gitaar', stap(0, 14, 1).map((t, k) => n('jonny', 'gitaar', t, 1.4, (k < 7 ? [64, 59, 66, 59, 64, 71, 66] : [64, 60, 67, 60, 64, 71, 67])[k % 7], 0.8, { galm: 0.15 }))),
      SP('colin', 'Bas', [[0, 40], [4, 40], [7, 36], [11, 43]].map(([t, m]) => n('colin', 'bas', t, 2.6, m, 0.9))),
      SP('philip', 'Drumcomputer', [...slag('philip', 'kick', [0, 4, 7, 11, 13]), ...slag('philip', 'snare', [2, 9]), ...slag('philip', 'hat', stap(0, 14, 0.5), 0.7)])] },
    2007: { naam: '2007', bpm: 150, len: 16, streep: [4, 8, 12], tekst: 'Warm en dichtbij. Twee gitaren tokkelen snelle patronen die telkens net anders in elkaar vallen.', maak: () => [
      SP('jonny', 'Gitaar 1', per((a, i) => stap(0, 4, 0.5).map((t, k) => n('jonny', 'gitaar', i * 4 + t, 0.8, a[1 + k % 3] + 12, 0.62, { kant: -0.6, galm: 0.12 })))),
      SP('ed', 'Gitaar 2', per((a, i) => stap(0, 4, 0.5).map((t, k) => n('ed', 'gitaar', i * 4 + t, 0.8, a[1 + (k * 3 >> 2) % 3], 0.6, { kant: 0.6, galm: 0.12 })))),
      SP('colin', 'Bas', per((a, i) => [[0, 0], [1.5, 0], [2.5, 7], [3.5, 12]].map(([t, h]) => n('colin', 'bas', i * 4 + t, 0.9, a[0] + h, 0.85)))),
      SP('philip', 'Drums', [...slag('philip', 'kick', [0, 2.5, 4, 6.5, 8, 10.5, 12, 14.5]), ...slag('philip', 'rand', [2, 6, 10, 14], 1.3), ...slag('philip', 'hat', stap(0, 16, 0.5), 1)])] },
    2011: { naam: '2011', bpm: 112, len: 12, streep: [4, 8], tekst: 'Korte lussen van ongelijke lengte. Er is geen refrein, alleen lagen die langs elkaar schuiven.', maak: () => [
      SP('thom', 'Pianolus', [0, 3, 6, 9].flatMap(o => [[0, 66], [0.5, 71], [1.25, 64], [2, 66]].map(([t, m]) => n('thom', 'piano', o + t, 0.4, m, 0.6, { galm: 0.3 })))),
      SP('colin', 'Baslus', [0, 4, 8].flatMap(o => [[0, 40], [0.75, 40], [1.5, 47], [2.75, 45]].map(([t, m]) => n('colin', 'bas', o + t, 0.6, m, 0.95)))),
      SP('philip', 'Drumlus', stap(0, 12, 1.5).flatMap((o, i) => [...slag('philip', 'kick', [o]), ...slag('philip', 'rand', [o + 0.75, o + 1.25]), ...slag('philip', 'hat', [o + 0.25, o + 0.5, o + 1], 0.9)])),
      SP('ed', 'Handklaplus', stap(0, 12, 2).flatMap(o => slag('ed', 'snare', [o + 1], 0.45)))] },
    2016: { naam: '2016', bpm: 76, len: 16, streep: [4, 8, 12], tekst: 'Een strijkorkest dat ook ritme speelt, met plectrums. De band blijft er zacht onder.', maak: () => [
      SP('jonny', 'Strijkers', [...per((a, i) => a.slice(1).map((m, k) => n('jonny', 'strijk', i * 4, 3.9, m + (k === 2 ? 0 : 12), 0.55, { galm: 0.6, kant: k * 0.5 - 0.5 }))), n('jonny', 'strijk', 14, 2, 78, 0.35, { galm: 0.8 })]),
      SP('extra', 'Met plectrum', per((a, i) => stap(0, 4, 0.5).flatMap(t => [n('extra', 'plectrum', i * 4 + t, 0.4, a[1 + (t * 2) % 3], 0.7, { kant: -0.4, scheef: 0.008 }), n('extra', 'plectrum', i * 4 + t, 0.4, a[1 + (t * 2 + 1) % 3] + 12, 0.5, { kant: 0.4 })]))),
      SP('thom', 'Piano', per((a, i) => [n('thom', 'piano', i * 4, 3.6, a[2], 0.6, { galm: 0.4 }), n('thom', 'piano', i * 4 + 1.5, 2, a[3] + 12, 0.45, { galm: 0.4 })])),
      SP('colin', 'Bas', per((a, i) => [n('colin', 'bas', i * 4, 3.7, a[0], 0.8)]))] },
    2022: { naam: '2022, The Smile', bpm: 132, len: 15, streep: [5, 10], tekst: 'Drie man in plaats van vijf. De echo van de gitaar vult de gaten in een maat van vijf, de drummer speelt eromheen.', maak: () => { const g = [0, 0.5, 1.5, 2.5, 3.5, 4].flatMap((t, k) => [0, 5, 10].map((o, r) => n('jonny', 'gitaar', o + t, 0.4, [64, 71, 66, 74, 67, 66][k] - (r === 2 ? 2 : 0), 0.8, { kant: -0.35 })));
      return [SP('jonny', 'Gitaar met echo', [...g, ...g.map(e => ({ ...e, t: e.t + 0.75, v: 0.6, kant: 0.5, hol: true }))]),
      SP('thom', 'Bas', [0, 5, 10].flatMap((o, r) => [[0, 40], [1.5, 40], [2.5, 47], [3.5, 43], [4.5, 45]].map(([t, m]) => n('thom', 'bas', o + t, 0.8, m - (r === 2 ? 2 : 0), 1)))),
      SP('tom', 'Drums', [0, 5, 10].flatMap(o => [...slag('tom', 'kick', [0, 2.25, 3.5].map(t => o + t)), ...slag('tom', 'snare', [1, 3, 4.5].map(t => o + t)), ...slag('tom', 'snare', [1.75, 2.75, 3.75].map(t => o + t), 0.28), ...slag('tom', 'hat', stap(0, 5, 0.5).map(t => o + t), 1)]))]; } }
  };
  window.Stukken = { AK, WIJS, n, slag, stap, SP, TIJDEN };
})();
