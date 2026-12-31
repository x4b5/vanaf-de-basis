/* Van centrale naar stopcontact: zeven haltes, met bij elke halte de spanning en de stroom die één waterkoker daar vraagt. */
(function () {
  'use strict';
  const { K, $, f1, nl, maat, tekst, lijn, pad, vak, rond, lamp, zet, klik, zeg } = Teken;
  const H = [
    ['Generator', '20 kV', 20e3, '#8a4fd0', 'Een magneet draait in een krans van spoelen: Faraday, maar dan honderden tonnen zwaar. Of er stoom, wind of water tegen de schoepen duwt, maakt voor de spoel niets uit.', 3],
    ['Koppelnet', '380 kV', 380e3, '#c2281a', 'Een transformator tilt de spanning omhoog. Nu gaat er bijna niets verloren onderweg. In de noordelijke provincies is dit deels 220 kV.', 3],
    ['Regionaal net', '150 kV', 150e3, '#e0452c', 'Een hoogspanningsstation brengt de spanning een trap omlaag, naar 150 kV of 110 kV. Vaak zie je nog masten, soms ligt het al onder de grond.', 3],
    ['Stad en dorp', '10 kV', 10e3, '#ee7b3a', 'Vanaf hier ligt in Nederland vrijwel alles onder de stoep. Er is ruim 112.000 kilometer middenspanning, bijna drie keer de aarde rond.', 3],
    ['Transformatorhuisje', '400 / 230 V', 230, '#f2b04a', 'Dat kleine gebouwtje in je buurt. Er gaan drie draden met spanning uit, de fasen, en een nuldraad voor de terugweg. Tussen twee fasen staat 400 volt, tussen een fase en de nuldraad 230 volt.', 1],
    ['Meterkast', '230 V', 230, '#f2b04a', 'De meter telt, en de automaten en de aardlekschakelaar bewaken. Hier wordt de stroom verdeeld over groepen.', 1],
    ['Stopcontact', '230 V', 230, '#f2b04a', 'De waterkoker vraagt hier evenveel stroom als in de meterkast, ruim negen ampère. Alleen moet die nu door een dun draadje van 2,5 vierkante millimeter. Voor die ene waterkoker zijn dit dus de zwaarste meters.', 1]
  ];
  let kies = 1;
  function icoon(i, x, y, r) { // midden (x, y), halve breedte r
    const g = y + r * .8, I = K.inkt; let s = lijn(x - r, g, x + r, g, '#9aa3b2', 3);
    if (i === 0) s += rond(x, y, r * .72, '#e6d8f7', I, 2.5) + rond(x, y, r * .4, '#fff', I, 2) + vak(x - r * .34, y - r * .13, r * .34, r * .26, K.rood, 0, I, 1.5) + vak(x, y - r * .13, r * .34, r * .26, K.blauw, 0, I, 1.5) + [0, 1, 2, 3, 4, 5].map(k => rond(x + Math.cos(k * Math.PI / 3 + .52) * r * .56, y + Math.sin(k * Math.PI / 3 + .52) * r * .56, r * .1, K.koper, I, 1.5)).join('');
    if (i === 1 || i === 2) { const k = i === 1 ? 1 : .78, t = g - 1.62 * r * k; s += pad(`M${x - r * .3 * k} ${g}L${x} ${t}L${x + r * .3 * k} ${g}M${x - r * .22 * k} ${g - r * .4 * k}L${x + r * .16 * k} ${g - r * .75 * k}M${x + r * .22 * k} ${g - r * .4 * k}L${x - r * .16 * k} ${g - r * .75 * k}`, 'none', I, 3) + [.3, .62].map((q, j) => lijn(x - r * (.75 - j * .2) * k, t + r * q * k, x + r * (.75 - j * .2) * k, t + r * q * k, I, 3.5) + [-1, 1].map(z => rond(x + z * r * (.75 - j * .2) * k, t + r * q * k + 6, 4, H[i][3], I, 1.2)).join('')).join(''); }
    if (i === 3) s += vak(x - r, g, 2 * r, r * .5, '#c9a27e') + lijn(x - r, g, x + r, g, '#7d8797', 5) + lijn(x - r, g + r * .26, x + r, g + r * .26, H[3][3], 7) + [-.62, -.05, .5].map((q, k) => vak(x + q * r - r * .22, g - r * (.7 + k % 2 * .5), r * .44, r * (.7 + k % 2 * .5), '#e4e9f1', 0, I, 2) + vak(x + q * r - r * .08, g - r * .5, r * .16, r * .18, K.geel, 0, I, 1.2)).join('');
    if (i === 4) s += vak(x - r * .55, g - r * .85, r * 1.1, r * .85, '#d98d6a', 0, I, 2.5) + pad(`M${x - r * .68} ${g - r * .82}L${x} ${g - r * 1.35}L${x + r * .68} ${g - r * .82}Z`, '#8f4330', I, 2.5) + vak(x - r * .22, g - r * .62, r * .44, r * .62, '#3e5a48', 0, I, 2) + `<path d="M${x + r * .03} ${g - r * .54}l${-r * .13} ${r * .22}h${r * .12}l${-r * .05} ${r * .18}l${r * .16} ${-r * .24}h${-r * .12}z" fill="${K.geel}"/>`;
    if (i === 5) s += vak(x - r * .55, g - r * 1.5, r * 1.1, r * 1.5, '#fff', 4, I, 2.5) + vak(x - r * .32, g - r * 1.36, r * .64, r * .4, '#dfe5ee', 3, I, 2) + tekst(x, g - r * 1.09, 'kWh', { anker: 'middle', maat: r * .23 }) + [0, 1, 2, 3].map(k => vak(x - r * .4 + k * r * .21, g - r * .75, r * .16, r * .4, k ? '#eef2f7' : '#bfe3c9', 2, I, 1.5)).join('');
    if (i === 6) s += vak(x - r * .55, y - r * .7, r * 1.1, r * 1.1, '#fff', 8, I, 2.5) + rond(x, y - r * .15, r * .4, K.bleek, I, 2) + rond(x - r * .17, y - r * .15, r * .07, I) + rond(x + r * .17, y - r * .15, r * .07, I) + vak(x - r * .05, y - r * .55, r * .1, r * .14, K.groen) + vak(x - r * .05, y + r * .11, r * .1, r * .14, K.groen);
    return s;
  }
  const teken = zet('p-reis', b => {
    const smal = b < 700, kol = smal ? 2 : 7, B = b / kol, r = smal ? Math.min(52, B * .3) : Math.min(56, B * .36), cH = smal ? 158 : 210, h = smal ? 4 * cH + 8 : cH + 34; let s = vak(0, 0, b, h, '#eaf4fb'), draden = '';
    const plek = i => { if (!smal) return [B * (i + .5), 104]; const j = Math.floor(i / 2), k = i % 2; return [B * ((j % 2 ? 1 - k : k) + .5), j * cH + 62]; };
    H.forEach((x, i) => { if (!i) return; const [a, c] = plek(i - 1), [d, e] = plek(i), dik = 3 + 9 * (Math.log10(2200 / H[i][2] / (H[i][5] > 1 ? 1.732 : 1)) + 2.5) / 3.5; draden += c === e ? lijn(a, c + r * .8 + 12, d, c + r * .8 + 12, x[3], dik) : lijn(a + (a > b / 2 ? r + 16 : -r - 16), c + r * .8 + 12, a + (a > b / 2 ? r + 16 : -r - 16), e + r * .8 + 12, x[3], dik) + lijn(a, c + r * .8 + 12, a + (a > b / 2 ? r + 16 : -r - 16), c + r * .8 + 12, x[3], dik) + lijn(a + (a > b / 2 ? r + 16 : -r - 16), e + r * .8 + 12, d, e + r * .8 + 12, x[3], dik); });
    s += draden; H.forEach((x, i) => { const [a, c] = plek(i), m = smal ? 14 : B < 130 ? 14 : 15, naam = x[0], w = smal ? 14 : 14.5; s += `<g data-halte="${i}" style="cursor:pointer">` + (i === kies ? rond(a, c, r + 9, '#fff', K.inkt, 3) : '') + icoon(i, a, c, r * .82) + rond(a - r * .85, c - r * .75, 14, i === kies ? K.geel : K.inkt, K.inkt, 2) + `<text x="${f1(a - r * .85)}" y="${f1(c - r * .75 + 5)}" text-anchor="middle" style="font-size:15px;font-weight:600;fill:${i === kies ? K.inkt : '#fff'}">${i + 1}</text>` + tekst(a, c + r + 34, x[1], { anker: 'middle', maat: m + 1, vet: 1 }) + (smal ? '' : tekst(a, c + r + 54, naam.length > 13 && B < 150 ? 'Trafohuisje' : naam, { anker: 'middle', maat: w })) + '</g>'; });
    return { h, s };
  });
  function toon() { const x = H[kies], I = 2200 / x[2] / (x[5] > 1 ? Math.sqrt(3) : 1); $('reis-lijst').innerHTML = H.map((h, i) => `<button type="button" data-halte="${i}" aria-pressed="${i === kies}"><b>${i + 1}</b>${h[0]}</button>`).join(''); zeg('reis-tekst', `<b>${x[0]}, ${x[1]}.</b> ${x[4]} <span class="telt">Eén waterkoker vraagt hier ${maat(I, [[1, 'ampère'], [.001, 'milliampère']])}.</span>`); }
  const doe = v => { kies = +v; teken(); toon(); }; klik('p-reis', 'halte', doe); $('reis-lijst').addEventListener('click', e => { const k = e.target.closest('button'); if (k) { const i = k.dataset.halte; doe(i); $('reis-lijst').children[i].focus({ preventScroll: true }); } });
  toon();
})();
