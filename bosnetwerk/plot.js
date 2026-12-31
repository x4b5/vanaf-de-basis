/* Het nagemaakte proefvlak in Canada, en wat er bij ons in het bos staat. */
(function () {
  'use strict';
  const { $, T, K, nl, pad, vlek, vak, rond, woord, omrand, paddenstoel, maat, bij, w, keuzes, f1 } = window.Teken, M = window.Bosmodel;
  const P = M.vak(1075), weg = new Set(), vol = M.toestand(P), HUB = vol.buren.indexOf(Math.max(...vol.buren));
  let kijk = HUB;
  function plot() {
    const heel = w('heel') / 100, t = M.toestand(P, heel, weg), groot = new Set(t.grootste);
    $('o-heel').textContent = nl(heel * 100) + ' procent';
    const svg = $('plot-svg'), b = maat(svg, b => Math.min(b, 560)); if (!b) return; const h = Math.min(b, 560), m = h / 30, ox = (b - h) / 2, X = x => ox + x * m, Y = y => y * m;
    let s = vak(0, 0, b, h, '#e4efcf');
    P.kolonies.forEach((k, i) => { const l = t.leden[i]; if (l.length < 2) return; const cx = l.reduce((a, q) => a + P.bomen[q].x, 0) / l.length, cy = l.reduce((a, q) => a + P.bomen[q].y, 0) / l.length, in1 = groot.has(l[0]); l.forEach(q => { s += pad(`M${f1(X(cx))} ${f1(Y(cy))}Q${f1(X((cx + P.bomen[q].x) / 2) + 6)} ${f1(Y((cy + P.bomen[q].y) / 2) - 6)} ${f1(X(P.bomen[q].x))} ${f1(Y(P.bomen[q].y))}`, 'none', l.includes(kijk) ? 2.8 : 1.5, in1 ? (k.soort ? '#b06be0' : K.schimmel) : '#8d9a86', l.includes(kijk) ? '' : 'opacity=".55"'); }); });
    P.bomen.forEach((q, i) => { const r = (4 + q.m * 9) * Math.max(.72, h / 560), x = X(q.x), y = Y(q.y), dood = weg.has(i), buur = kijk >= 0 && t.wie[kijk].has(i); s += `<g data-b="${i}" class="stam">` + rond(x, y, Math.max(r, 13), 'transparent') + (dood ? rond(x, y, r * .8, '#d8c3a5', 2, '#8a6444') : rond(x, y, r, i === kijk ? 'var(--fel)' : groot.has(i) ? '#2f8a50' : '#c3cbb8', i === kijk || buur ? 3 : 1.5, buur && i !== kijk ? K.schimmel : T)) + '</g>'; });
    svg.innerHTML = s;
    $('plot-tekst').textContent = `Van de ${t.over} bomen zitten er ${t.grootste.length} in één groot netwerk. ` + (kijk >= 0 && !weg.has(kijk) ? `De gele boom is met ${t.buren[kijk]} andere verbonden. ` : '') + (t.grootste.length < t.over * .5 ? 'Het web is in eilandjes uiteengevallen.' : heel < .7 ? 'Veel draden zijn stuk, en toch hangt het grootste deel nog samen. Er zijn genoeg omwegen.' : !weg.size ? '' : t.grootste.length < t.over * .8 ? 'Er zijn zo veel bomen weg dat het web uiteen begint te vallen.' : 'De bomen die over zijn, hangen bijna allemaal nog samen, omdat er genoeg omwegen zijn.');
    $('plot-vel').disabled = kijk < 0 || weg.has(kijk);
  }
  $('plot-svg').addEventListener('click', e => { const g = e.target.closest('[data-b]'); if (!g) return; kijk = Number(g.dataset.b); plot(); });
  $('heel').addEventListener('input', plot);
  $('plot-vel').addEventListener('click', () => { weg.add(kijk); const t = M.toestand(P, w('heel') / 100, weg); kijk = t.buren.indexOf(Math.max(...t.buren)); plot(); });
  $('plot-terug').addEventListener('click', () => { weg.clear(); kijk = HUB; $('heel').value = 100; plot(); });
  bij(plot);

  /* ---- CBS en NEM: verspreiding van bospaddenstoelen die met bomen samenwerken, 1994 = 100 ---- */
  const GEV = [100, 111.82, 124.04, 136.49, 149.01, 161.42, 173.54, 185.15, 195.76, 204.95, 212.75, 219.27, 225.29, 230.9, 235.05, 236.67, 234.11, 227.78, 219.74, 211.84, 203.18, 193.4, 184.77, 179.16, 175.83, 173.13, 171.37, 170.87, 171.85, 174.15, 177.54], TOL = [100, 101.17, 102.31, 103.45, 104.61, 105.79, 106.92, 107.98, 109.08, 110.27, 111.37, 112.15, 112.87, 113.67, 114.15, 113.95, 112.58, 110.26, 107.66, 105.39, 103.25, 100.97, 98.99, 97.72, 97.02, 96.56, 96.42, 96.66, 97.36, 98.46, 99.92];
  function cbs() {
    const j = w('jaar'), i = j - 1994; $('o-jaar').textContent = j; $('cbs-tekst').innerHTML = `In ${j} stonden soorten die slecht tegen stikstof kunnen op <b>${nl(GEV[i])}</b>, en soorten die er wel tegen kunnen op <b>${nl(TOL[i])}</b>. ` + (j < 2001 ? 'Er komt minder zwavel en stikstof uit de lucht dan in de jaren tachtig. De gevoelige soorten keren terug.' : j < 2010 ? 'Het herstel gaat door, maar de lijn vlakt af.' : j < 2020 ? 'De gevoelige soorten gaan weer achteruit. De neerslag van stikstof daalt niet verder, en droge zomers komen erbij.' : 'De daling is gestopt. De gevoelige soorten staan nog steeds hoger dan in 1994.');
    const svg = $('cbs-svg'), b = maat(svg, 330); if (!b) return; const l = 42, X = q => l + q / 30 * (b - l - 16), Y = v => 290 - v / 250 * 260, L = r => 'M' + r.map((v, q) => f1(X(q)) + ' ' + f1(Y(v))).join('L');
    svg.innerHTML = vak(0, 0, b, 330, '#fff') + [0, 100, 200].map(v => pad(`M${l} ${f1(Y(v))}H${b - 16}`, 'none', 1, '#d5ddd2') + woord(l - 8, Y(v) + 5, v, 14.5, 'text-anchor="end"')).join('') + pad(`M${f1(X(i))} 24V290`, 'none', 1.5, T, 'stroke-dasharray="3 5"') + pad(L(TOL), 'none', 4, '#8a8f98') + pad(L(GEV), 'none', 4, K.schimmel) + rond(X(i), Y(TOL[i]), 7, '#8a8f98', 2.5) + rond(X(i), Y(GEV[i]), 8, 'var(--fel)', 2.5) +
      woord(X(30) - 12, Y(138), 'gevoelig voor stikstof', 15, `text-anchor="end" class="vet" ${omrand}`) + woord(X(14), Y(114) + 28, 'niet gevoelig', 15, `text-anchor="middle" class="vet" ${omrand}`) + [1994, 2004, 2014, 2024].map(q => woord(X(q - 1994), 314, q, 14.5, `text-anchor="${q === 2024 ? 'end' : q === 1994 ? 'start' : 'middle'}"`)).join('');
  }
  $('jaar').addEventListener('input', cbs); bij(cbs);

  /* ---- Welke paddenstoel bij welke boom ---- */
  const Z = { vlieg: ['Vliegenzwam', '#d8342a', '#fff6ea', 'bol', '#fff'], berkb: ['Gewone berkenboleet', '#a9764e', '#e9e2d6', 'bol'], canth: ['Cantharel', '#f5a81c', '#f5a81c', 'trechter'], eek: ['Gewoon eekhoorntjesbrood', '#9a5f30', '#f1dfc0', 'bol'], ame: ['Amethistzwam', '#7a3bd0', '#a981e4', 'plat'], nar: ['Narcisridderzwam', '#e2c81e', '#ecd94a', 'plat'], melk: ['Smakelijke melkzwam', '#ee8a3a', '#f3ab6b', 'trechter'], koe: ['Koeienboleet', '#c98a4b', '#d9a566', 'plat'] };
  const BIJ = { berk: ['vlieg', 'berkb'], beuk: ['ame', 'eek', 'nar', 'canth'], eik: ['eek', 'canth', 'ame', 'nar'], den: ['melk', 'koe', 'vlieg', 'canth'], esdoorn: [] };
  const BT = { berk: 'De vliegenzwam is de vruchtdrager van een schimmel die op de wortels van de berk zit. De rode hoed is te vergelijken met een appel, de draden onder de grond met de appelboom.', beuk: 'In een beukenbos zijn paarse paddenstoeltjes in het najaar vaak amethistzwammen. Ze zijn de vruchten van een schimmel die op de wortels van de beuk leeft.', eik: 'Eiken werken met honderden soorten schimmels samen. Eén boom kan er tientallen tegelijk hebben.', den: 'De smakelijke melkzwam en de koeienboleet staan vrijwel altijd bij dennen.', esdoorn: 'Bij de esdoorn zie je niets. Zijn schimmels zijn van een andere groep, die geen paddenstoelen maakt. Ook es, kers en bijna alle grassen werken met die groep.' };
  let bm = 'beuk'; keuzes($('boom-knoppen'), [['berk', 'Berk'], ['beuk', 'Beuk'], ['eik', 'Eik'], ['den', 'Grove den'], ['esdoorn', 'Esdoorn']], bm, id => { bm = id; gids(); });
  function gids() {
    $('boom-tekst').textContent = BT[bm]; const svg = $('boom-svg'), smal = svg.clientWidth < 560, b = maat(svg, smal ? 420 : 300); if (!b) return; const G = smal ? 236 : 262, l = BIJ[bm], n = l.length;
    let s = vak(0, 0, b, 420, K.lucht) + vak(0, G, b, 200, K.aarde) + pad(`M0 ${G}H${b}`, 'none', 7, '#8fb35a') + window.Teken.boom(bm, smal ? b * .5 : b * .17, G + 2, smal ? 215 : 236);
    if (smal) { const q = b / Math.max(n, 1); l.forEach((k, i) => { const z = Z[k], x = 14, y = 290 + i * 34; s += paddenstoel((i + .5) * q, G + 2, 60, z[1], z[2], z[3], z[4]) + rond(x + 8, y - 5, 8, z[1], 1.5) + woord(x + 26, y, z[0], 16, 'class="vet"'); }); }
    else l.forEach((k, i) => { const z = Z[k], x = b * .36 + (i + .5) * (b * .62 / n); s += paddenstoel(x, G + 2, 116, z[1], z[2], z[3], z[4]) + woord(x, 286, z[0], 15, 'text-anchor="middle" class="vet"'); });
    if (!n) s += woord(smal ? b / 2 : b * .62, smal ? 300 : 286, 'geen paddenstoelen', 16, 'text-anchor="middle" class="vet"');
    svg.innerHTML = s;
  }
  bij(gids);
})();
