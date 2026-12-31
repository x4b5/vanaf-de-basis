/* Hoe zwaar maak je een ster? Levensduur volgens de vuistregel 10 miljard jaar × massa^-2,5. */
(function () {
  'use strict';
  const { INKT, $, tekst, vak, stip, lijn, doek, veel, rond, schuif, klem, dobbel } = window.Boor;
  const duur = M => 1e10 * M ** -2.5, NODIG = 4e9;
  const kleur = M => M < .08 ? '#7a4a3a' : M < .5 ? '#ff6a3d' : M < .9 ? '#ffa64a' : M < 1.4 ? '#ffd84a' : M < 2.5 ? '#fff3c4' : '#a9ccff';
  function teken() {
    const M = 10 ** (Math.log10(.04) + $('massa').value / 1000 * (Math.log10(25) - Math.log10(.04))), ster = M >= .08, D = duur(M), zwaar = M >= 8, svg = $('p-ster'), h = 330, b = doek(svg, h), cx = b / 2, cy = 112, r = klem(26 * M ** .55, 9, 92), dob = dobbel(8); let s = '';
    s += vak(0, 0, b, 224, '#e4e5fb', 'rx="12"');
    const wolk = !ster ? 0 : zwaar ? 46 : M >= .5 ? 16 : 0, RO = '#d8334a'; for (let i = 0; i < wolk; i++) { const a = dob() * 6.283, d = r + 14 + dob() * (Math.min(b / 2, 170) - r - 10); const x = cx + Math.cos(a) * d * 1.25, y = cy + Math.sin(a) * Math.min(d, 100); if (x > 8 && x < b - 8 && y > 8 && y < 216) s += stip(x, y, zwaar ? 3 + dob() * 4 : 3, RO); }
    s += stip(cx, cy, r, kleur(M), `stroke="${INKT}" stroke-width="${ster ? 2.5 : 1.5}"`);
    // twee balken: brandtijd en de tijd die het leven op aarde nodig had
    const L = 12, R = b - 12, X = t => L + klem((Math.log10(t) - 6) / 7) * (R - L); const y = 250;
    s += vak(L, y, R - L, 20, '#ece6ea', 'rx="10"') + (ster ? vak(L, y, Math.max(6, X(D) - L), 20, '#ff8a2b', 'rx="10"') : '') + lijn([[X(NODIG), y - 10], [X(NODIG), y + 30]], '#3f9d4f', 4);
    s += tekst(X(NODIG) > b - 150 ? X(NODIG) + 0 : X(NODIG), y - 14, 'tijd tot dieren op aarde', { aan: X(NODIG) > b * .6 ? 'end' : 'middle', maat: 15, kleur: '#23692f', vet: 600 });
    [[1e6, '1 mln jaar', 'start'], [1e8, '100 mln', 'middle'], [1e10, '10 mld', 'middle'], [1e13, '10.000 mld', 'end']].forEach(([t, n, a]) => { if (b < 420 && t === 1e8) return; s += tekst(X(t), y + 48, n, { aan: a, maat: 15 }); });
    svg.innerHTML = s; svg.setAttribute('aria-label', `Een ster van ${rond(M)} keer de zon.`);
    $('o-massa').textContent = `${rond(M)} × de zon`; $('ster-duur').textContent = !ster ? 'gaat niet aan' : D > 1e13 ? 'langer dan 10.000 miljard jaar' : `${veel(D)} jaar`;
    $('ster-geeft').textContent = !ster ? 'niets' : M < .5 ? 'bijna niets' : zwaar ? 'zuurstof, silicium, ijzer en meer' : 'vooral koolstof en stikstof';
    $('ster-tekst').textContent = !ster ? 'Te licht. De zwaartekracht perst het gas niet genoeg samen, en de kern komt nooit op temperatuur. Zo’n bol heet een bruine dwerg.' : M < .5 ? 'Deze ster brandt langer dan het heelal oud is. Tijd genoeg, maar hij geeft geen nieuwe atomen af aan de ruimte.' : D > NODIG ? 'Lang genoeg voor leven zoals op aarde. Maar de zuurstof en het ijzer voor een rotsplaneet moeten van een andere ster komen.' : !zwaar ? 'Hij strooit wat koolstof rond, maar is opgebrand voordat er op een planeet dieren kunnen komen.' : 'Hij ontploft en strooit alles rond wat een planeet nodig heeft. Zelf is hij veel te snel op om leven tijd te geven.';
  }
  schuif('massa', teken);
})();
