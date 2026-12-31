/* Vijf weken in 1914, en de wapenwedloop van Richardson. */
(function () {
  'use strict';
  const { $, K, T, nl, vak, rond, pad, woord, RAND, MIDDEN, pijl, maat, bij, op, w, wijd } = window.Teken;
  const LAND = { vk: ['Groot-Brittannië', .13, .22], nl: ['Nederland', .36, .13], be: ['België', .31, .4], fr: ['Frankrijk', .17, .68], de: ['Duitsland', .52, .3], it: ['Italië', .42, .85], oh: ['Oostenrijk-Hongarije', .63, .6], se: ['Servië', .73, .86], ru: ['Rusland', .87, .27] };
  // blok: neutraal 0, mobiliseert 1, in oorlog 2
  const STAP = [
    { d: '28 juni', k: 'De aanslag', t: 'In Sarajevo schiet Gavrilo Princip de Oostenrijkse troonopvolger Franz Ferdinand en diens vrouw Sophie dood. De daders zijn Bosnische Serviërs, bewapend vanuit Servië.', a: 'Politieke moorden kwamen in die jaren vaker voor en leidden meestal niet tot oorlog. Oostenrijk-Hongarije had zich kunnen beperken tot de vervolging van de daders.', s: {} },
    { d: '5 juli', k: 'De blanco cheque', t: 'Oostenrijk-Hongarije wil Servië aanpakken en vraagt Duitsland om steun. Berlijn belooft die zonder voorwaarden.', a: 'Zonder Duitse dekking had Wenen een botsing met Rusland waarschijnlijk niet aangedurfd.', s: {}, steun: [['de', 'oh']] },
    { d: '23 juli', k: 'Het ultimatum', t: 'Wenen geeft Servië 48 uur om een lijst eisen te slikken. De tekst is opzettelijk zo gemaakt dat Servië hem moeilijk kan aannemen.', a: 'Wenen had weken eerder kunnen reageren, toen Europa nog geschokt was over de moord. Het had ook mildere eisen kunnen stellen.', s: {}, eis: [['oh', 'se']] },
    { d: '25 juli', k: 'Bijna alles ja', t: 'Servië stemt met bijna alle eisen in, maar roept ook zijn leger op. Wenen breekt toch de betrekkingen af. Rusland bereidt zich voor op mobilisatie, het oproepen van het leger, en is daarom hier ook al geel.', a: 'De volgende dag stelt Londen een conferentie voor. Berlijn en Wenen gaan er niet op in.', s: { se: 1, ru: 1 }, eis: [['oh', 'se']] },
    { d: '28 juli', k: 'De eerste oorlog', t: 'Oostenrijk-Hongarije verklaart Servië de oorlog. Belgrado wordt beschoten. Het is nog een oorlog tussen twee landen.', a: 'De Duitse keizer Wilhelm II stelde voor dat het Oostenrijkse leger in Belgrado zou stoppen en dat er dan werd gepraat. Zijn voorstel kwam te laat in Wenen aan en was te voorzichtig verwoord.', s: { oh: 2, se: 2, ru: 1 }, oorlog: [['oh', 'se']] },
    { d: '30 juli', k: 'Het hele Russische leger', t: 'De tsaar laat het hele leger oproepen. Rusland ziet dat als bescherming van Servië. Duitsland ziet een aanval aankomen, want het Duitse plan werkt alleen als het de eerste is.', a: 'Mobiliseren betekende voor Rusland nog geen oorlog. Voor Duitsland liep het bijna in elkaar over. Beide kanten wisten dat maar half.', s: { oh: 2, se: 2, ru: 1 }, oorlog: [['oh', 'se']] },
    { d: '1 augustus', k: 'Duitsland tegen Rusland', t: 'Duitsland verklaart Rusland de oorlog. Duitsland en Frankrijk roepen hun legers op. De neutrale landen België en Nederland doen dat ook, om zich te kunnen verdedigen.', a: 'Er lag geen plan klaar voor een oorlog tegen Rusland alleen. Het Duitse leger wilde eerst Frankrijk verslaan, de bondgenoot van Rusland, en daarvoor door België trekken. Daardoor werd het westen meteen meegesleept.', s: { oh: 2, se: 2, ru: 2, de: 2, fr: 1, be: 1, nl: 1 }, oorlog: [['oh', 'se'], ['de', 'ru']] },
    { d: '3 augustus', k: 'Naar het westen', t: 'Duitsland verklaart Frankrijk de oorlog en trekt het neutrale België binnen. Italië, bondgenoot van Duitsland, blijft buiten de oorlog.', a: 'Italië laat zien dat een bondgenootschap geen automaat is. Het verdrag gold voor verdediging, en daar was volgens Rome geen sprake van.', s: { oh: 2, se: 2, ru: 2, de: 2, fr: 2, be: 2, nl: 1, vk: 1 }, oorlog: [['oh', 'se'], ['de', 'ru'], ['de', 'fr'], ['de', 'be']] },
    { d: '4 augustus', k: 'Groot-Brittannië', t: 'Londen verklaart Duitsland de oorlog. Grote delen van de wereld doen daarmee mee, van India tot Canada. Op 6 augustus volgt Oostenrijk-Hongarije tegen Rusland.', a: 'Londen zei pas laat duidelijk wat het zou doen. Sommige historici denken dat eerder dreigen Berlijn had geremd, andere betwijfelen dat.', s: { oh: 2, se: 2, ru: 2, de: 2, fr: 2, be: 2, vk: 2, nl: 1 }, oorlog: [['oh', 'se'], ['de', 'ru'], ['de', 'fr'], ['de', 'be'], ['vk', 'de'], ['oh', 'ru']] }];
  const BOND = [['de', 'oh'], ['de', 'it'], ['oh', 'it'], ['fr', 'ru'], ['vk', 'fr'], ['ru', 'se'], ['vk', 'be']];
  let i = 0;
  const svg = $('juli-svg');
  function teken() {
    const q = STAP[i]; $('juli-dag').textContent = q.d + ' 1914'; $('juli-kop').textContent = q.k; $('juli-tekst').textContent = q.t; $('juli-afslag').textContent = q.a;
    $('juli-terug').disabled = !i; $('juli-verder').disabled = i === STAP.length - 1; $('juli-schuif').value = i;
    const b = maat(svg, b => b < 560 ? 430 : 440); if (!b) return;
    const H = b < 560 ? 430 : 440, smal = b < 560, r = smal ? 17 : 24, P = k => [LAND[k][1] * b, LAND[k][2] * H], m = smal ? 14 : 16;
    let s = '';
    BOND.forEach(([a, c]) => { const [x, y] = P(a), [u, v] = P(c); s += pad(`M${x} ${y}L${u} ${v}`, 'none', 3, K.lijn, 'stroke-dasharray="2 8"'); });
    (q.steun || []).forEach(([a, c]) => { s += pijl(...P(a), ...P(c), K.groen, 6, r + 4, r); }); (q.eis || []).forEach(([a, c]) => { s += pijl(...P(a), ...P(c), K.oranje, 6, r + 4, r); }); (q.oorlog || []).forEach(([a, c]) => { s += pijl(...P(a), ...P(c), K.rood, 6, r + 4, r); });
    Object.keys(LAND).forEach(k => {
      const [x, y] = P(k), st = q.s[k] || 0; s += rond(x, y, r, [ '#fff', K.geel, K.rood][st], 3) + (st === 2 ? pad(`M${x - 7} ${y - 7}l14 14m0 -14l-14 14`, 'none', 4, '#fff') : st === 1 ? pad(`M${x} ${y - 8}v9m0 6v.5`, 'none', 4) : '');
      const n = LAND[k][0].split(smal && k === 'oh' ? '-' : '|'); n.forEach((d, j) => { s += woord(Math.max(wijd(d, 600) * m / 2 + 6, Math.min(b - 34, x)), y + r + m + 2 + j * (m + 1), d + (n.length > 1 && !j ? '-' : ''), m, MIDDEN + ' class="vet" ' + RAND.replace('#fff', '#f7f4e6')); });
    });
    svg.innerHTML = s;
  }
  const ga = n => { i = Math.min(STAP.length - 1, Math.max(0, n)); teken(); };
  $('juli-schuif').max = STAP.length - 1; $('juli-schuif').addEventListener('input', () => ga(w('juli-schuif'))); $('juli-terug').addEventListener('click', () => ga(i - 1)); $('juli-verder').addEventListener('click', () => ga(i + 1));
  bij(teken);

  /* Richardson: elk land bouwt bij naar wat de ander heeft, en remt door de kosten */
  op(['angst', 'rem'], () => {
    const k = w('angst') / 100, a = w('rem') / 100, reeks = []; let x = 2, y = 1; for (let t = 0; t <= 30; t++) { reeks.push([x, y]); for (let n = 0; n < 10; n++) { const dx = k * y - a * x + .1, dy = k * x - a * y + .1; x += dx / 10; y += dy / 10; } }
    $('o-angst').textContent = nl(k, 2); $('o-rem').textContent = nl(a, 2);
    $('wedloop-tekst').textContent = k < a ? `De rem is sterker dan de angst. De bewapening komt tot rust op ${nl(.1 / (a - k), 1)} per land.` : k === a ? 'Angst en rem zijn even sterk. De bewapening groeit door, in een vast tempo.' : 'De angst wint. Elke stap lokt een grotere uit, en de lijnen gaan steeds steiler omhoog. Het model zegt niet wanneer er oorlog komt, alleen dat de rust weg is.';
    const g = $('wedloop-svg'), b = maat(g, 260); if (!b) return; const X = t => 40 + t / 30 * (b - 56), Y = v => 222 - Math.min(v, 12) / 10 * 190;
    const lijn = j => 'M' + reeks.map((p, t) => X(t).toFixed(1) + ' ' + Y(p[j]).toFixed(1)).join('L');
    g.innerHTML = [0, 5, 10].map(v => pad(`M40 ${Y(v)}H${b - 16}`, 'none', 1, '#e0dcc8') + woord(32, Y(v) + 5, v, 14, 'text-anchor="end"')).join('') + [0, 10, 20, 30].map(t => woord(X(t), 246, t ? t + ' jaar' : 'nu', 14, t === 30 ? 'text-anchor="end"' : MIDDEN)).join('') + `<svg x="0" y="0" width="${b}" height="224">` + pad(lijn(0), 'none', 5, K.blauw) + pad(lijn(1), 'none', 5, K.oranje) + '</svg>' + woord(46, 18, 'bewapening, begin: Blauw 2 en Oranje 1', 14, RAND);
  });
})();
