/* Hawkingstraling: temperatuur en levensduur bij een massa. T = ħc³/(8πGMk), t = 5120πG²M³/(ħc⁴). */
(function () {
  'use strict';
  const { $, C, G, ZON, JAAR, INKT, LICHT, ROZE, BLAUW, rondaf, veel, lengte, duur, doek, pad, rond, tekst, opnieuw, PAPIER, druk } = window.Gat, H = 1.054572e-34, K = 1.380649e-23, HEELAL = 13.8e9;
  const VAN = [[1e3, 'een auto'], [7e6, 'de Eiffeltoren'], [6e12, 'een flinke berg'], [7.35e22, 'de maan'], [5.97e24, 'de aarde'], [ZON, 'de zon'], [9.62 * ZON, 'Gaia BH1'], [4.297e6 * ZON, 'Sagittarius A*'], [6.5e9 * ZON, 'M87*']];
  function toon() {
    const m = 10 ** +$('haw').value, T = H * C ** 3 / (8 * Math.PI * G * m * K), t = 5120 * Math.PI * G * G * m ** 3 / (H * C ** 4), jaar = t / JAAR, bij = VAN.reduce((a, b) => Math.abs(Math.log(b[0] / m)) < Math.abs(Math.log(a[0] / m)) ? b : a), q = m / bij[0];
    $('o-haw').textContent = `${veel(m)} kilo`; const el = $('p-haw'), b = doek(el, 150), x = e => 14 + (e + 17) / 117 * (b - 28), smal = b < 520, lg = Math.log10(jaar), p = x(Math.max(-17, Math.min(100, lg)));
    el.innerHTML = druk(`<rect x="18" y="67" width="${b - 28}" height="26" rx="13" fill="#ff9ccb"/><rect x="14" y="62" width="${x(Math.log10(HEELAL)) - 14}" height="26" rx="13" fill="#ffc53d"/><rect x="${x(Math.log10(HEELAL))}" y="62" width="${b - 14 - x(Math.log10(HEELAL))}" height="26" rx="13" fill="#a9bcff"/>` + pad(`M${x(Math.log10(HEELAL))} 50V100`, 'none', 4) + tekst(x(Math.log10(HEELAL)) + (smal ? 0 : 8), 122, 'nu: 13,8 miljard jaar', { aan: smal ? 'middle' : 'start', maat: 15, vet: 600 }) + tekst(16, 144, 'al verdampt', { aan: 'start', maat: 15 }) + tekst(b - 16, 144, 'bestaat nu nog', { aan: 'end', maat: 15 }) + rond(p, 75, 12, ROZE, 4, PAPIER) + tekst(Math.max(80, Math.min(b - 80, p)), 34, 'levensduur', { maat: 15, vet: 600 }), b, 150);
    $('haw-tekst').textContent = `${q > 2.5 ? 'Zwaarder dan' : q < 0.4 ? 'Lichter dan' : 'Ongeveer zo zwaar als'} ${bij[1]}. De horizon heeft een straal van ${lengte(2 * G * m / C ** 2)}. Temperatuur ${T < 0.01 ? `${veel(T)} graden boven het absolute nulpunt` : `${veel(T)} graden`}. ` + (jaar > HEELAL ? T < 2.725 ? `Dit gat is kouder dan de ruimte eromheen (2,7 graden boven het absolute nulpunt). Het vangt dus meer straling op dan het uitzendt en groeit nog. Op eigen kracht verdampen zou ${veel(jaar)} jaar duren.` : `Verdampen duurt ${veel(jaar)} jaar, langer dan het heelal bestaat.` : `Het verdampt in ${duur(t)}. ${t < 1 ? 'Dat is een explosie.' : ''}`);
  }
  $('haw').addEventListener('input', toon); toon(); opnieuw(toon);
})();
