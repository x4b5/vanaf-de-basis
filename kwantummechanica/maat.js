/* De golflengte van een ding: λ = h / mv. Links de maat van het ding zelf, rechts zijn golflengte, op een schaal waarin elke stap tien keer zo klein is. */
(function () {
  'use strict';
  const { $, K, vak, tekst, streep, rond, pad, golfje, doek, lengte, cijfers, getal, bijMaat, f1 } = window.Kw, H = 6.62607015e-34, U = 1.66053907e-27;
  const D = [ // naam, massa in kg, maat in m, snelheid, gemeten?, tekst
    ['elektron', 9.1093837e-31, null, 1.4528e7, 'ja', 'Dit is het elektron uit de proef bovenaan. De strepen zijn gemeten, voor het eerst met twee openingen in 1961.'],
    ['voetbalmolecuul', 720 * U, 7e-10, 220, 'ja', 'Zestig koolstofatomen in de vorm van een voetbal. In 1999 gemeten in Wenen.'],
    ['klontje natrium', 172e3 * U, 8e-9, 160, 'ja', 'Ruim zevenduizend atomen samen. In januari 2026 gepubliceerd, en op dit moment het zwaarste ding dat ooit zulke strepen gaf.'],
    ['virus', 5e7 * U, 1e-7, 10, 'nee', 'Nog nooit gelukt. Onderzoekers rekenden uit dat het met een heel goed vacuüm en koude virussen zou moeten kunnen.'],
    ['zandkorrel', 3e-7, 5e-4, .01, 'nee', 'De golflengte is onmeetbaar klein, en de korrel botst voortdurend tegen lucht en licht.'],
    ['voetbal', .43, .22, 25, 'nee', 'Een bal in de kruising heeft een golflengte die in geen enkel denkbaar apparaat te merken is.']]; let k = 0;
  function teken() {
    const svg = $('p-maat'), [B, H0] = doek(svg, 250), [naam, m, maat, v, ja, tk] = D[k], g = H / m / v, x = q => 22 + (Math.log10(q) + 35.5) / 36 * (B - 44), smal = B < 560;
    let t = streep(16, 128, B - 16, 128, 3, K.inkt) + [[1, '1 m'], [1e-3, '1 mm'], [1e-6, '1 µm'], [1e-10, 'atoom'], [1e-15, 'proton'], [1e-25, '10⁻²⁵ m'], [1e-35, '10⁻³⁵ m']].map(([q, n]) => (smal && (q === 1e-3 || q === 1e-6) ? '' : streep(x(q), 121, x(q), 135, 2.5, K.inkt) + tekst(x(q), 155, n, 14, q === 1 ? 'text-anchor="end" dx="12"' : q < 1e-30 ? 'text-anchor="start" dx="-10"' : smal && q === 1e-15 ? 'text-anchor="end" dx="13"' : smal && q === 1e-10 ? 'text-anchor="start" dx="-13"' : ''))).join('');
    const xg = x(g), xm = maat && x(maat), kant = q => q > B * .6 ? 'text-anchor="end"' : q < B * .3 ? 'text-anchor="start"' : '';
    t += golfje(xg - 30 < 4 ? 4 : xg - 30, 90, xg + 30, 90, 15, 9, K.golf, 4) + streep(xg, 100, xg, 126, 3, K.golf) + rond(xg, 128, 8, K.golf, 3, '#fff') + tekst(xg, 60, `golflengte: ${lengte(g)}`, 15, `font-weight="600" ${kant(xg)}`);
    if (maat) t += rond(xm, 128, 8, K.energie, 3, '#fff') + streep(xm, 138, xm, 186, 3, K.energie) + tekst(xm, 206, `zelf: ${lengte(maat)}`, 15, `font-weight="600" ${kant(xm)}`);
    svg.innerHTML = t; const f = maat && maat / g;
    $('maat-tekst').textContent = `${tk} ${maat ? `De golflengte is ${f < 1e6 ? getal(+f.toPrecision(2)) : window.Kw.macht(f, 1)} keer zo klein als het ding zelf.` : 'Van een elektron is nooit een eigen maat gemeten.'}`; $('maat-ja').textContent = ja === 'ja' ? 'Strepen gemeten' : 'Strepen nooit gemeten'; $('maat-ja').className = 'zegel ' + ja;
  }
  $('maat-knop').innerHTML = D.map((d, i) => `<button type="button" data-ding="${i}">${d[0]}</button>`).join('');
  window.Kw.keuze($('maat-knop'), 'ding', w => { k = +w; teken(); })('0'); bijMaat(teken);
})();
