/* De eenmalige sleutel: bij elk geheimschrift past elke boodschap. En wat er misgaat bij de tweede keer. */
(function () {
  'use strict';
  const { $, L, strook, schuif } = T, N = 16;
  const ECHT = C.naar('KOM NIET NAAR DE BRUG'), geheim = C.naar('').concat(Array.from({ length: N }, () => C.loot(26)));
  const vul = t => { const a = C.naar(t).slice(0, N); while (a.length < N) a.push(23); return a; };
  strook('een-geheim', C.van(geheim), 'geheim');
  function toon(t) {
    const m = vul(t), k = geheim.map((c, i) => C.mod(c - m[i], 26));
    strook('een-sleutel', C.van(k), 'sleutel'); strook('een-klaar', C.van(m), 'klaar');
    $('een-tekst').textContent = C.naar(t).length ? `Met deze sleutel staat er ${C.van(m)}. Niets aan het geheimschrift verraadt of dit de echte sleutel is.${C.naar(t).length < N ? ' Je bericht was korter dan zestien letters en is aangevuld met een X.' : C.naar(t).length > N ? ' Alleen de eerste zestien letters van je bericht passen erin.' : ''}` : 'Typ een boodschap. Wat overblijft vult de pagina aan met een X.';
  }
  $('een-invoer').addEventListener('input', e => toon(e.target.value));
  document.querySelectorAll('[data-boodschap]').forEach(b => b.addEventListener('click', () => { $('een-invoer').value = b.dataset.boodschap; toon(b.dataset.boodschap); }));
  toon($('een-invoer').value);

  // verdieping: twee berichten met dezelfde sleutel. Trek ze van elkaar af en de sleutel valt weg.
  const A = C.naar('DE ZENDER STAAT ACHTER IN DE SCHUUR'), B = C.naar('STUUR MEER GELD VIA DE OUDE BAKKERS').slice(0, A.length), n = Math.min(A.length, B.length), a = A.slice(0, n), b = B.slice(0, n), sl = Array.from({ length: n }, () => C.loot(26));
  const g1 = a.map((c, i) => C.mod(c + sl[i], 26)), g2 = b.map((c, i) => C.mod(c + sl[i], 26)); let woord = C.naar('ZENDER');
  strook('dub-1', C.van(g1), 'geheim klein'); strook('dub-2', C.van(g2), 'geheim klein');
  const s = schuif('dub-plek', v => 'vanaf letter ' + (v + 1), () => tekenD());
  function tekenD() {
    $('dub-plek').max = n - woord.length; if (s.v > n - woord.length) s.zet(n - woord.length);
    const stuk = woord.map((c, i) => C.mod(g2[s.v + i] - g1[s.v + i] + c, 26)), leeg = Array(n).fill(' ');
    const rij = w => { const r = leeg.map(() => '·'); w.forEach((c, i) => { r[s.v + i] = L(c); }); return r.join(''); };
    strook('dub-a', rij(woord), 'klaar klein'); strook('dub-b', rij(stuk), 'klaar klein');
    $('dub-tekst').textContent = `Staat ${C.van(woord)} hier in bericht 1, dan staat ${C.van(stuk)} op dezelfde plek in bericht 2.` + (woord.every((c, i) => a[s.v + i] === c) ? ' Dat is een stuk van een Nederlandse zin zonder spaties, dus de gok klopt.' : '');
  }
  T.keuze('gokwoord', w => { woord = C.naar(w); tekenD(); }); tekenD();
})();
