/* Twintig eerlijke dobbelstenen: wie lang zoekt, vindt. En wat straffen lijkt te doen. */
(function () {
  'use strict';
  const { $, nl, pct, zet, lijn, vak, tekst, chip, steen, INKT, ROOD, WIT, RAND, GEEL, DIEP, schuif, reeks } = T;
  const N = 30, GRENS = 9, gooi = () => { let z = 0; for (let i = 0; i < N; i++) z += Math.random() < 1 / 6; return z; };
  let stenen, ronde = 0, metAlarm = 0, tekenRooster = null;
  const verdacht = () => stenen.map((z, i) => z >= GRENS ? i : -1).filter(i => i >= 0);
  function nieuw() { stenen = reeks(20, gooi); ronde++; metAlarm += verdacht().length > 0; $('hertest').disabled = !verdacht().length; }
  function vertel() {
    const v = verdacht(); let t;
    if (!v.length) t = 'Geen enkele steen valt op. Dat bericht haalt de krant niet. Gooi nog eens.';
    else { const i = v.reduce((a, c) => stenen[c] > stenen[a] ? c : a), p = K.binMinstens(N, stenen[i], 1 / 6); t = `Ontdekking: steen ${i + 1} gooit te vaak zes, ${stenen[i]} keer in ${N} worpen. De kans op minstens zoveel zessen is bij een eerlijke steen ${pct(p, 1)}.` + (v.length > 1 ? ` Er ${v.length === 2 ? 'is nog een verdachte' : `zijn nog ${v.length - 1} verdachten`}.` : ''); }
    $('zoek-tekst').textContent = t + (ronde > 1 ? ` Bij ${metAlarm} van de ${ronde} rondes was er minstens één verdachte.` : '');
  }
  nieuw();
  tekenRooster = zet('rooster', b => {
    const kol = b > 720 ? 10 : 5, stap = (b - 24) / kol, m = Math.min(46, stap - 16), h = m + 44; let s = '';
    stenen.forEach((z, i) => { const x = 12 + i % kol * stap, y = 14 + Math.floor(i / kol) * (h + 8), v = z >= GRENS; if (v) s += vak(x + 2, y - 4, stap - 4, h + 6, GEEL, 8); s += steen(x + (stap - m) / 2, y + 4, m, 6) + tekst(x + stap / 2, y + m + 28, z + '×', { anker: 'middle', vet: v, maat: 16 }); });
    return { h: 14 + 20 / kol * (h + 8) + 6, s };
  });
  vertel();
  $('zoek-weer').addEventListener('click', () => { nieuw(); vertel(); tekenRooster(); $('hertest-tekst').textContent = ''; });
  $('hertest').addEventListener('click', () => {
    const v = verdacht(), uit = v.map(() => gooi()), blijft = uit.filter(z => z >= GRENS).length;
    $('hertest-tekst').textContent = v.map((i, k) => `Steen ${i + 1} gooit nu ${uit[k]} zessen.`).join(' ') + (blijft ? ' Weer verdacht. Dat gebeurt bij een eerlijke steen in 1 op de 20 hertests.' : ` Niets meer aan de hand: ${v.length === 1 ? 'de ontdekking was toeval' : 'de ontdekkingen waren toeval'}.`);
  });

  // straf en beloning: de slechtste vijf en de beste vijf gooien nog eens
  let r1, r2, tekenStraf = null; const worp = () => reeks(20, () => reeks(10, () => 1 + Math.floor(Math.random() * 6)).reduce((a, c) => a + c, 0)), gem = a => a.reduce((s, v) => s + v, 0) / a.length;
  const eerste = () => { r1 = worp(); r2 = null; }; eerste();
  tekenStraf = zet('strafplaat', b => {
    const x1 = b < 520 ? 74 : 150, x2 = b - (b < 520 ? 74 : 150), H = 250, y = v => 44 + (H - 60) * (1 - (Math.max(18, Math.min(52, v)) - 18) / 34), orde = r1.map((v, i) => i).sort((a, c) => r1[a] - r1[c]), slecht = orde.slice(0, 5), goed = orde.slice(-5);
    const soort = i => slecht.includes(i) ? 'geel' : goed.includes(i) ? 'rood' : 'wit'; let s = tekst(x1, 22, 'Eerste ronde', { anker: 'middle', vet: true }) + tekst(x2, 22, 'Tweede ronde', { anker: 'middle', vet: true }) + lijn(x1, y(35), x2, y(35), RAND, 2, '4 5');
    if (r2) { r1.forEach((v, i) => { if (soort(i) === 'wit') s += lijn(x1, y(v), x2, y(r2[i]), '#b9cfa9', 1.5); }); [...slecht, ...goed].forEach(i => { s += lijn(x1, y(r1[i]), x2, y(r2[i]), INKT, 1.5); }); }
    orde.forEach(i => { s += chip(x1, y(r1[i]), 8, soort(i)); if (r2) s += chip(x2, y(r2[i]), 8, soort(i)); });
    if (r2) {
      const g = a => [gem(a.map(i => r1[i])), gem(a.map(i => r2[i]))], S = g(slecht), G = g(goed);
      $('straf-tekst').textContent = `De vijf die straf kregen: van gemiddeld ${nl(S[0], 1)} naar ${nl(S[1], 1)}. De vijf die een compliment kregen: van ${nl(G[0], 1)} naar ${nl(G[1], 1)}. ` + (S[1] > S[0] && G[1] < G[0] ? 'Straf lijkt te werken en complimenten lijken te schaden, terwijl dobbelstenen niet luisteren.' : 'Dit keer valt het patroon tegen. Probeer het vaker.');
    }
    return { h: H + 10, s };
  });
  $('straf-knop').addEventListener('click', () => { if (r2) eerste(); r2 = worp(); tekenStraf(); $('straf-knop').textContent = 'Nieuwe twintig stenen'; });

  // verdieping: tussentijds kijken
  let tekenGluur = null; const sg = schuif('gluur', n => n === 1 ? 'één keer, aan het eind' : n + ' keer', () => tekenGluur()), GL = reeks(20, i => K.gluren(i + 1));
  tekenGluur = zet('gluurplaat', b => {
    const w = (b - 72) / 20, y = p => 16 + 150 * (1 - p / 0.3); let s = [0, 0.05, 0.1, 0.2, 0.3].map(p => lijn(52, y(p), b - 16, y(p), p === 0.05 ? INKT : RAND, p === 0.05 ? 2 : 1, p === 0.05 ? '6 4' : '') + tekst(46, y(p) + 5, pct(p), { anker: 'end', maat: 14 })).join('');
    GL.forEach((p, i) => { s += vak(54 + i * w + w * 0.12, y(p), w * 0.76, y(0) - y(p), i + 1 === sg.v ? GEEL : WIT, 2); });
    s += [1, 5, 10, 15, 20].map(i => tekst(54 + (i - 0.5) * w, y(0) + 22, i, { anker: 'middle', maat: 14 })).join('');
    $('gluur-tekst').textContent = `Wie ${sg.v === 1 ? 'één keer toetst' : `${sg.v} keer toetst en stopt zodra het lukt`}, vindt in ongeveer ${pct(GL[sg.v - 1])} van de gevallen iets dat er niet is.`;
    return { h: y(0) + 34, s };
  });

  // verdieping: hoeveel van de gepubliceerde vondsten kloppen?
  let tekenVondst = null; const v1 = schuif('waar', n => n + ' van de 100', () => tekenVondst()), v2 = schuif('kracht', n => n + '%', () => tekenVondst());
  tekenVondst = zet('vondstplaat', b => {
    const waar = v1.v * 10, echt = Math.round(waar * v2.v / 100), loos = Math.round((1000 - waar) * 0.05), n = echt + loos, w = b - 32; let r = 9; while (r > 3 && Math.ceil(n / Math.floor(w / (2 * r + 2))) * (2 * r + 2) > 200) r -= 0.5;
    const kol = Math.floor(w / (2 * r + 2)); let s = tekst(16, 24, b < 480 ? `1.000 ideeën, ${nl(n)} ‘vondsten’` : `Van 1.000 ideeën leveren er ${nl(n)} een ‘vondst’ op`, { vet: true }); for (let i = 0; i < n; i++) s += chip(16 + r + i % kol * (2 * r + 2), 40 + r + Math.floor(i / kol) * (2 * r + 2), r, i < echt ? 'rood' : 'geel');
    $('vondst-tekst').textContent = `Rood klopt, geel is toeval. Van de vondsten klopt ${pct(echt / n)}. De overige ${pct(loos / n)} haalt p < 0,05 zonder dat er iets is.`;
    return { h: 40 + Math.ceil(n / kol) * (2 * r + 2) + 12, s };
  });
})();
