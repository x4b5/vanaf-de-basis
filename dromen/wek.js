/* Wek de slaper: per wekpoging wordt geloot met de gemiddelde kansen uit Nielsen (2000). */
(function () {
  'use strict';
  const T = window.Teken, M = window.Model, { $, INK, ROZE, BLAUW, GEEL, svg, zeg, lijn, vlak, stip, balk, opnieuw, getal } = T;
  const uur = $('wek-uur'), tekst = $('wek-tekst'), tel = { REM: [0, 0], NREM: [0, 0] }; let laatste = null;
  const DROOM = { REM: ['“Ik was in een winkel, maar het was ook het huis van mijn oma. Er liep iemand achter me aan en ik zocht mijn schoenen. Toen begon iedereen te zingen.”', '“Ik fietste over het strand met een collega van vroeger. We waren te laat. Het zand werd steeds zachter en ik kwam niet vooruit.”', '“Er was een feest in een zwembad zonder water. Ik moest een toespraak houden en had de tekst van iemand anders bij me.”'],
    NREM: ['“Ik dacht na over de boodschappen van morgen. Iets met de lijst.”', '“Een straat. Alleen dat, een stille straat met een lantaarn.”', '“Ik was bezig iets op te ruimen, meer weet ik niet.”'], niets: ['“Niets. Ik sliep gewoon.”', '“Nee, er was niets. Ik weet van niks.”', '“Nee, niks.”'] };
  const NAAM = { N1: 'net wegzakkend', N2: 'lichte slaap', N3: 'diepe slaap', REM: 'REM-slaap' }, H = { N1: 1, REM: 0, N2: 2, N3: 3 };
  const soort = s => s === 'REM' ? 'REM' : 'NREM', kies = a => a[Math.floor(Math.random() * a.length)];
  const tijd = m => { const t = (23 * 60 + m) % 1440; return `${Math.floor(t / 60)}.${String(t % 60).padStart(2, '0')} uur`; };
  function teken() {
    const el = $('p-nacht'), h = 250, B = svg(el, h), l = B < 520 ? 12 : 92, r = B - 12, X = m => l + (r - l) * m / M.DUUR, Y = s => 40 + H[s] * 46, m = +uur.value, b = M.blokOp(m); let t = 0, s = '';
    s += balk(l, 16, r - l, 188, '#eaf1ff', 4);
    let vorig = null; M.NACHT.forEach(([st, d]) => { const x = X(t), x2 = X(t + d); if (vorig !== null) s += lijn(`M${T.f(x)} ${Y(vorig)}V${Y(st)}`, BLAUW, 2.5); s += st === 'REM' ? balk(x, Y(st) - 10, x2 - x, 20, ROZE, 3) : lijn(`M${T.f(x)} ${Y(st)}H${T.f(x2)}`, BLAUW, 6); vorig = st; t += d; });
    if (B >= 520) s += zeg('REM', l - 10, Y('REM') + 5, { anker: 'end', vet: true }) + zeg('wegzakken', l - 10, Y('N1') + 5, { anker: 'end', maat: 14 }) + zeg('licht', l - 10, Y('N2') + 5, { anker: 'end', maat: 14 }) + zeg('diep', l - 10, Y('N3') + 5, { anker: 'end', maat: 14 });
    [0, 120, 240, 360, 480].forEach(k => { s += zeg(String((23 + k / 60) % 24) + ' uur', X(k), 226, { anker: k === 0 ? 'start' : k === 480 ? 'end' : 'middle', maat: 14 }); });
    s += lijn(`M${T.f(X(m))} 12V206`, INK, 3) + stip(X(m), Y(b.stadium), 9, GEEL, INK, 3); el.innerHTML = s;
    $('o-wek-uur').textContent = `${tijd(m)}, ${NAAM[b.stadium]}`; score();
  }
  function score() {
    const el = $('p-score'), h = 132, B = svg(el, h), l = 4, r = B - 4, W = r - l; let s = '';
    [['REM', 'Gewekt uit REM', ROZE], ['NREM', 'Gewekt uit de rest', BLAUW]].forEach(([k, n, kl], i) => { const [g, a] = tel[k], y = 10 + i * 62, p = a ? g / a : 0; s += zeg(n, l, y + 10, { maat: 15, vet: true }) + zeg(a ? `${g} van ${a} keer een droom` : 'nog niet gewekt', r, y + 10, { maat: 14, anker: 'end' }) + balk(l, y + 20, W, 22, '#efe6ee', 4) + balk(l, y + 20, W * p, 22, kl, 4) + lijn(`M${T.f(l + W * M.KANS[k])} ${y + 15}V${y + 47}`, INK, 3); });
    el.innerHTML = s;
  }
  function wek(m) { const st = M.blokOp(m).stadium, k = soort(st), ja = Math.random() < M.kans(st); tel[k][1]++; if (ja) tel[k][0]++; return { st, k, ja }; }
  uur.addEventListener('input', teken);
  $('wek-nu').addEventListener('click', () => { const u = wek(+uur.value); laatste = u; tekst.innerHTML = `<b>${u.ja ? 'Een droom.' : 'Geen droom.'}</b> ${kies(u.ja ? DROOM[u.k] : DROOM.niets)}`; score(); });
  $('wek-veel').addEventListener('click', () => { for (let i = 0; i < 100; i++) wek(Math.floor(Math.random() * M.DUUR)); tekst.textContent = `Honderd keer gewekt op een willekeurig moment. Alle pogingen tot nu toe samen: uit REM kwam er ${tel.REM[1] ? Math.round(tel.REM[0] / tel.REM[1] * 100) : 0} procent van de keren een droom, uit de rest ${Math.round(tel.NREM[0] / tel.NREM[1] * 100)} procent.`; score(); });
  opnieuw(teken);
})();
