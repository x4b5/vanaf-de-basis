/* De val zelf, van rust op grote afstand. Links wat jij meemaakt, rechts wat iemand op veilige afstand ziet.
   Klok: tot het midden nog (2/3) (rs/c) (r/rs)^1,5. Rek over 1,8 meter: 2GM·L/r³. Frequentie die buiten aankomt: 1 - √(rs/r). */
(function () {
  'use strict';
  const { $, nu, bij, C, G, ZON, INKT, ROZE, RASTER, LICHT, rondaf, veel, getal, lengte, duur, doek, pad, rond, tekst, opnieuw, LIJN, stippen, korrel, gat } = window.Gat;
  const plek = () => 200 * (2e-5 / 200) ** (+$('val').value / 1000);
  /* een mens, met een rek tussen hoofd en voeten */
  function mens(x, y, m, rek, kleur, extra = '') { const h = m * rek, b = m / Math.sqrt(rek), k = Math.max(2.5, b * 0.13); return `<g ${extra}>` + `<ellipse cx="${x}" cy="${y - h * 0.41}" rx="${Math.max(2, b * 0.1)}" ry="${m * 0.1 * Math.min(1.5, Math.sqrt(rek))}" fill="${kleur}"/>` + pad(`M${x} ${y - h * 0.27}V${y + h * 0.05}M${x} ${y - h * 0.24}L${x - b * 0.19} ${y + h * 0.02}M${x} ${y - h * 0.24}L${x + b * 0.19} ${y + h * 0.02}M${x} ${y + h * 0.05}L${x - b * 0.11} ${y + h * 0.46}M${x} ${y + h * 0.05}L${x + b * 0.11} ${y + h * 0.46}`, 'none', k, kleur) + '</g>'; }
  function toon() {
    const r = plek(), g = nu(), rek = 2 * G * g.zonnen * ZON * 1.8 / (r * g.rs) ** 3 / 9.81, over = 2 / 3 * g.rs / C * r ** 1.5, dood = rek > 100, binnen = r < 1;
    $('o-val').textContent = r >= 0.01 ? `${rondaf(r)} horizonstralen` : 'vlak bij het midden';
    const A = $('p-jij'), b = doek(A, 300), f = Math.min(1, Math.max(0, Math.log10(rek) / 2)), y = 145;
    let s = pad(Array.from({ length: 20 }, (_, i) => `M${i * 40} 0V300M0 ${i * 40}H${b}`).join(''), 'none', 1, LIJN);
    s += dood ? Array.from({ length: 26 }, (_, i) => rond(b / 2 + Math.sin(i * 5.1) * 7 / (1 + i % 3), 12 + i * 10.6, 2 + (i * 7 % 3), ROZE)).join('') : mens(b / 2 + 5, y + 5, 150, 1 + f * 0.75, '#ffc53d') + mens(b / 2, y, 150, 1 + f * 0.75, ROZE);
    if (rek > 0.1) { const l = 14 + f * 34; s += [[-1, 34], [1, 262]].map(([k]) => pad(`M${b / 2 + 62} ${145 + k * 40}V${145 + k * (40 + l)}l-8 ${-k * 9}m8 ${k * 9}l8 ${-k * 9}`, 'none', 4, INKT)).join(''); } A.innerHTML = stippen(b / 2, 330, 0, 60 + f * 150, '#5f7bf0') + s + korrel(b, 300);
    $('jij-tekst').innerHTML = `${r > 3e-5 ? `<b>Nog ${duur(over)}</b> tot het midden, op je eigen horloge.` : '<b>Hier eindigt je horloge.</b> Verder dan dit reikt de theorie niet.'} Je voeten worden ${rek < 0.01 ? 'niet merkbaar' : `met ${veel(rek)} g`} harder aangetrokken dan je hoofd${rek < 0.01 ? '' : ' (1 g is de zwaartekracht op aarde)'}. ${dood ? 'Geen lichaam houdt dat bij elkaar.' : rek > 5 ? 'Dit doet pijn.' : binnen ? 'Je bent de horizon voorbij, en er was niets te voelen.' : 'Je zweeft en voelt niets bijzonders.'}`;
    const B = $('p-thuis'), w = doek(B, 300), z = binnen ? 0 : 1 - Math.sqrt(1 / r), R = Math.min(118, w * 0.43), hx = w / 2, hy = 212 + R, q = Math.max(1, r), py = hy - R - Math.min(178, 6 + 46 * Math.log(q + 0.02) / Math.log(200) * 3.6), rood = Math.min(1, (1 - z) * 1.05), kl = `rgb(${Math.round(229 - 90 * rood ** 3)} ${Math.round(18 * (1 - rood))} ${Math.round(125 * (1 - rood))})`;
    B.innerHTML = pad(Array.from({ length: 20 }, (_, i) => `M${i * 40} 0V300M0 ${i * 40}H${w}`).join(''), 'none', 1, LIJN) + stippen(hx, hy, R, R + 110, '#5f7bf0') + gat(hx, hy, R) + (z > 0.004 ? mens(hx, Math.max(46, py - 22), 62, 1, dood ? '#e5127d66' : kl, `opacity="${Math.min(1, 0.15 + z * 2.2).toFixed(2)}"`) : '') + korrel(w, 300);
    $('thuis-tekst').innerHTML = binnen ? '<b>Niets meer.</b> Je laatste beeld bleef bij de horizon hangen, werd steeds roder en zwakker en is nu te zwak om te zien. Hoe je erdoorheen ging, ziet niemand.' : `<b>${z > 0.75 ? 'Je valt steeds sneller.' : z > 0.3 ? 'Je beeld wordt roder.' : 'Je lijkt te vertragen.'}</b> Jouw licht komt steeds moeilijker weg en trilt voor de ander nog maar op ${getal(z * 100)} procent van het gewone tempo, en je horloge lijkt even traag te lopen.${z > 0.3 ? '' : ' Het is alsof je vlak boven de horizon blijft hangen.'}`;
    const br = (2 * G * g.zonnen * ZON * 1.8 / 981) ** (1 / 3); $('val-slot').textContent = br > g.rs ? `Bij ${g.naam} word je al op ${lengte(br)} van het midden uit elkaar getrokken, ver buiten de horizon.` : `Bij ${g.naam} passeer je de horizon heel. Daarna heb je hooguit nog ${duur(Math.PI / 2 * g.rs / C)}. Pas op ${lengte(br)} van het midden trekt het je uit elkaar.`;
  }
  $('val').addEventListener('input', toon); bij(toon); opnieuw(toon);
})();
