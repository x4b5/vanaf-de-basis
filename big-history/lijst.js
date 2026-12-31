/* Kies zelf acht keerpunten en vergelijk ze met de lijst van David Christian. */
(function () {
  'use strict';
  const { $, INKT, tekst, vak, lijn, stip, doek } = window.Boor;
  // naam, jaren geleden, soort (h heelal, a aarde en leven, m mens), nummer op Christians lijst
  const K = [['De oerknal', 13.8e9, 'h', 1], ['De eerste sterren', 13.65e9, 'h', 2], ['Zware elementen uit sterren', 13.6e9, 'h', 3], ['Zon en aarde', 4.57e9, 'h', 4], ['Het eerste leven', 4e9, 'a', 5], ['Bacteriën maken zuurstof in de lucht', 2.4e9, 'a'], ['Cellen met een kern', 1.8e9, 'a'], ['De inslag die de dinosauriërs velde', 6.6e7, 'a'], ['Vuur beheersen', 4e5, 'm'], ['Mensen die samen leren', 3e5, 'm', 6], ['Landbouw', 11500, 'm', 7], ['Het schrift', 5200, 'm'], ['Oude en Nieuwe Wereld in contact, 1492', 534, 'm'], ['De moderne tijd met motoren', 250, 'm', 8], ['Afschaffing van de slavernij in Nederland en de VS', 162, 'm'], ['Kunstmest', 113, 'm'], ['De atoombom', 81, 'm'], ['Universele rechten van de mens, 1948', 78, 'm'], ['Het internet', 57, 'm']];
  const KL = { h: '#ff8a2b', a: '#3f9d4f', m: '#2f6fd0' }, aan = new Set();
  function teken() {
    const n = aan.size, k = [...aan].map(i => K[i]), svg = $('p-lijst'), H = 150, b = doek(svg, H), O = 13.8e9, X = j => 14 + (Math.log10(O) - Math.log10(j)) / (Math.log10(O) - Math.log10(50)) * (b - 28); let s = ''; [1e8, 1e6, 1e4, 100].forEach(j => { s += lijn([[X(j), 26], [X(j), 122]], '#d9cdd6', 1.5); }); s += tekst(X(1e6), H - 8, '1 mln', { aan: 'middle', maat: 15 }) + tekst(X(1e4), H - 8, '10.000', { aan: 'middle', maat: 15 });
    [[K.filter(q => q[3]), 40, 'Christian'], [k, 108, 'Jij']].forEach(([l, y, naam]) => { s += tekst(12, y - 18, naam, { vet: 600 }) + lijn([[14, y], [b - 14, y]], INKT, 2); l.forEach(q => { s += stip(X(q[1]), y, 9, KL[q[2]], `stroke="${INKT}" stroke-width="2"`); }); }); s += tekst(14, H - 8, 'oerknal', { maat: 15 }) + tekst(b - 14, H - 8, b < 480 ? '50 jaar' : '50 jaar geleden', { aan: 'end', maat: 15 }); svg.innerHTML = s;
    [...$('kies').children].forEach((q, i) => { q.setAttribute('aria-pressed', aan.has(i)); q.disabled = n >= 8 && !aan.has(i); });
    $('kies-aantal').textContent = `${n} van de 8 gekozen`;
    if (n < 8) { $('lijst-tekst').textContent = n ? `Nog ${8 - n} te gaan.` : 'Kies acht keerpunten die volgens jou het meest veranderden.'; return; }
    const m = k.filter(q => q[2] === 'm').length, a = k.filter(q => q[2] === 'a').length, h = 8 - m - a, zelfde = k.filter(q => q[3]).length;
    $('lijst-tekst').textContent = `Je hebt er ${zelfde} gemeen met Christian. Zijn lijst telt 4 keerpunten uit het heelal, 1 uit het leven en 3 van mensen. De jouwe: ${h}, ${a} en ${m}. ` + (zelfde === 8 ? 'Je koos precies zijn lijst. Kijk eens wat er dan ontbreekt: geen enkel punt gaat over recht, macht of oorlog.' : m === 4 && h === 4 ? 'Bij jou staan het heelal en de mensen even sterk.' : m === 4 && a === 4 ? 'Bij jou staan het leven en de mensen even sterk.' : m >= 5 ? 'Bij jou draait het verhaal om mensen. Het grootste deel van de tijd krijgt dan weinig plek.' : a >= 3 && a >= m && a >= h ? 'Jij vertelt vooral het verhaal van het leven. Mensen zijn daarin een laat hoofdstuk.' : h >= 4 && h > m ? 'Jij kijkt vanuit het heelal. Zo’n lijst zegt weinig over hoe mensen leefden en wat ze elkaar aandeden.' : 'Jij verdeelt de aandacht. Welke keuze vond je het moeilijkst?');
  }
  $('kies').innerHTML = K.map(([n, , s]) => `<button type="button"><i style="background:${KL[s]}"></i>${n}</button>`).join('');
  $('kies').addEventListener('click', e => { const q = e.target.closest('button'); if (!q) return; const i = [...$('kies').children].indexOf(q); aan.has(i) ? aan.delete(i) : aan.add(i); teken(); });
  const zet = l => { aan.clear(); l.forEach(i => aan.add(i)); teken(); }; $('kies-hem').addEventListener('click', () => zet(K.map((q, i) => q[3] ? i : -1).filter(i => i >= 0))); $('kies-leeg').addEventListener('click', () => zet([])); teken(); addEventListener('resize', teken);
})();
