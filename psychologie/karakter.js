/* Tien uitspraken, een verslag dat bij iedereen past (Forer), en daarna de echte vijf schalen. */
(function () {
  'use strict';
  const { $, nl, zet, tekst, lijn, vak, rond, schuif, JIJ, INKT, LIJN, BLEEK, ANDER, PAARS, WIT, noteer } = T;
  const SCHAAL = ['Extraversie', 'Vriendelijkheid', 'Zorgvuldigheid', 'Emotionele onrust', 'Openheid'];
  // vrije vertaling uit de Mini-IPIP (Donnellan e.a., 2006; publiek domein). [zin, schaal, richting]
  const ZIN = [['Op een feest praat ik met veel verschillende mensen.', 0, 1], ['Ik voel mee met wat anderen voelen.', 1, 1], ['Ik ruim klusjes meteen op.', 2, 1], ['Mijn stemming wisselt vaak.', 3, 1], ['Ik heb een levendige fantasie.', 4, 1],
    ['Ik blijf liever op de achtergrond.', 0, -1], ['Problemen van anderen interesseren me niet zo.', 1, -1], ['Ik vergeet vaak dingen terug te leggen waar ze horen.', 2, -1], ['Ik ben meestal ontspannen.', 3, -1], ['Abstracte ideeën boeien me niet.', 4, -1]];
  const ant = []; let twee = false;
  $('zinnen').innerHTML = ZIN.map((z, i) => `<fieldset class="zin-rij"><legend>${z[0]}</legend><div class="vijf">${[1, 2, 3, 4, 5].map(v => `<label><input type="radio" name="z${i}" value="${v}" aria-label="${['Helemaal niet', 'Niet echt', 'Ertussenin', 'Wel een beetje', 'Helemaal wel'][v - 1]}"><span>${v}</span></label>`).join('')}</div></fieldset>`).join('');
  $('zinnen').addEventListener('change', e => { ant[+e.target.name.slice(1)] = +e.target.value; const n = ant.filter(Boolean).length; $('verslag-knop').disabled = n < 10; $('zinnen-tel').textContent = n < 10 ? `${n} van de 10 ingevuld` : 'Alles ingevuld.'; });
  $('verslag-knop').addEventListener('click', () => { $('mijn-verslag').hidden = false; $('mijn-verslag').querySelector('h4').focus(); });
  const forer = schuif('forer', v => ['0, past niet', '1', '2', '3', '4', '5, past precies'][v], () => {});
  $('forer-knop').addEventListener('click', () => {
    const v = forer.v; $('karakter-na').hidden = false; $('forer-knop').hidden = true; noteer('forer', v);
    $('forer-tekst').textContent = `Jij gaf een ${v}. Iedereen die deze pagina leest, krijgt precies dit verslag. Je antwoorden zijn er niet voor gebruikt.`;
    dispatchEvent(new Event('resize')); $('forer-tekst').focus({ preventScroll: true });
  });
  const score = s => { let t = 0, n = 0; ZIN.forEach((z, i) => { if (z[1] === s && ant[i]) { t += z[2] > 0 ? ant[i] : 6 - ant[i]; n++; } }); return n ? t / n : 3; };
  const plaat = zet('vijfplaat', b => {
    const L = 16, R = b - 16, x = v => L + 12 + (R - L - 24) * (v - 1) / 4; let u = '';
    SCHAAL.forEach((naam, i) => {
      const y = 48 + i * 68, v = score(i);
      u += tekst(L, y - 16, naam, { vet: true });
      if (twee) u += vak(x(1) - 12, y - 7, x(3) - x(1) + 12, 24, v < 3 ? JIJ : WIT, 4, `stroke="${INKT}" stroke-width="1.5"`) + vak(x(3), y - 7, x(5) - x(3) + 12, 24, v >= 3 ? JIJ : WIT, 4, `stroke="${INKT}" stroke-width="1.5"`);
      else { u += lijn(x(1), y + 5, x(5), y + 5, LIJN, 4) + [1, 2, 3, 4, 5].map(k => lijn(x(k), y, x(k), y + 10, LIJN, 2)).join('') + rond(x(v), y + 5, 10, JIJ); }
    });
    return { h: 356, s: u };
  });
  T.keuze('schaal', v => { twee = v === 'twee'; plaat(); const rand = SCHAAL.filter((_, i) => Math.abs(score(i) - 3) <= 0.5); $('vijf-tekst').textContent = twee ? (rand.length ? `Bij ${rand.map(r => r.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' en $1')} zit je vlak bij het midden. Eén antwoord anders en je hebt een ander type.` : 'Nu ben je een type. Hoe ver je van het midden zit, is uit beeld verdwenen.') : 'Op een schaal blijft zichtbaar hoeveel je ergens van hebt.'; });
  // verdieping: dezelfde test nog eens
  const sr = schuif('trouw', v => nl(v / 100, 2), () => { klok(); zeg(); });
  const klok = zet('knipplaat', b => {
    const r = sr.v / 100, rng = M.loterij(5), x = z => b / 2 + z * (b - 40) / 6.4, y = z => 150 - z * 130 / 3.2; let u = vak(b / 2, 20, b / 2 - 12, 130, '#fff') + vak(12, 150, b / 2 - 12, 130, '#fff') + lijn(b / 2, 20, b / 2, 280, INKT, 1.5) + lijn(12, 150, b - 12, 150, INKT, 1.5), om = 0;
    for (let i = 0; i < 400; i++) { const a = M.normaal(rng), c = r * a + Math.sqrt(1 - r * r) * M.normaal(rng); if (Math.abs(a) > 3 || Math.abs(c) > 3) continue; const w = a * c < 0; om += w; u += rond(x(a), y(c), 3, w ? '#c9342b' : ANDER, 'opacity=".7"'); }
    return { h: 320, s: u + tekst(16, 308, 'Eerste keer: links laag, rechts hoog', { maat: 14 }) + tekst(b - 16, 40, 'Zelfde kant', { maat: 14, anker: 'end', vet: true }) + tekst(16, 40, 'Andere kant', { maat: 14, vet: true }) };
  });
  const zeg = () => { const r = sr.v / 100; $('knip-tekst').textContent = `Per schaal belandt ${nl(100 * M.wissel(r))}% aan de andere kant van het midden. Bij vier schalen, zoals bij de MBTI, krijgt ${nl(100 * M.anderType(r))}% de tweede keer een ander type.`; }; zeg();
})();
