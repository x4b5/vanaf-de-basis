/* Een etmaal in de boot, gezien vanaf de plek van de stuurman. Zes wachten, telkens twee van de drie klussen.
   De gebeurtenissen komen uit South, hoofdstuk 9, samengeschoven tot één etmaal. De getallen in het model zijn van ons.
   Nagerekend: van de 729 mogelijke volgordes houden er 258 de boot drijvend. Wie steeds hetzelfde laat liggen, redt het nooit. */
(function () {
  'use strict';
  const { ORANJE, HOUT, LICHTHOUT, INKT, DIEP, IJS, WIT, f1, pad, lijn, rond, vak, naam, zet, $ } = T;
  const KLUS = ['IJs hakken', 'Pompen', 'Koken'], METER = ['IJs op de boot', 'Water in de boot', 'Kou in je lijf'], WEG = 35, BEGIN = [35, 30, 30];
  const W = [
    ['Middernacht', '#22313f', [35, 15, 15], 'Jij hebt het roer. Je zit achterin in een gat in het dek, met in elke hand een stuurlijn. Het stormt uit het zuidwesten. Elke golf die over de boeg slaat, bevriest voor hij weg kan lopen.'],
    ['4 uur ’s nachts', '#2b3d4c', [40, 15, 20], 'De boot komt trager omhoog dan daarnet. Ze rijst niet meer mee met de golf, ze laat hem over zich heen komen. ‘Meer een boomstam dan een boot’, schreef Shackleton. Wie ijs gaat hakken, kruipt op zijn buik over het gladde dek.'],
    ['8 uur ’s ochtends', '#b9ccd4', [20, 45, 20], 'Nu het licht wordt, zie je het pas: touwen, zijkanten en dek zijn één stuk ijs. Dan breekt de lijn van het drijfanker. Dat is een zak van zeildoek in het water, die de boeg naar de wind houdt. Zonder anker draait de boot dwars op de golven en slaat het water naar binnen.'],
    ['12 uur ’s middags', '#cfdde2', [15, 45, 25], 'Jullie slaan het ijs van het zeil en hijsen het. De boot ligt weer met haar neus in de wind. Maar waar het ijs van het dek breekt, lekt het doek. Het ijs was zwaar, en het hield ook het water buiten.'],
    ['4 uur ’s middags', '#54697a', [25, 25, 45], 'Het wordt al donker. Je handen zitten onder de blaren van de vorst. Naast je zit iemand die niet meer antwoordt als je iets vraagt.'],
    ['8 uur ’s avonds', '#22313f', [25, 30, 35], 'Nog één wacht. Tom Crean zingt. Niemand weet welk lied het is, en volgens Shackleton zat er geen wijs in. Toch klonk het opgewekt.']];
  const EIND = ['De boeg komt niet meer boven. <b>Er ligt te veel ijs op de boot.</b> Ze wordt topzwaar en slaat om.', 'De volgende golf blijft binnen. <b>Er staat te veel water in de boot.</b> Ze zakt weg tot de rand.', 'Je vingers voelen de stuurlijnen niet meer. <b>De kou wint.</b> Niemand kan nog sturen of pompen.'];
  let n, s, laat, klaar, over, verloop;
  const teken = zet('dagplaat', b => {
    const h = Math.min(400, Math.max(300, b * .56)), m = b / 2, w = W[Math.min(n ?? 0, 5)], [ijs, water, kou] = (s || BEGIN).map(v => Math.min(100, v) / 100), hor = h * .42, u = Math.min(1, b / 640), nacht = ['#22313f', '#2b3d4c', '#54697a'].includes(w[1]);
    let o = vak(-40, -40, b + 80, h + 80, w[1]);
    // golven voor de boeg, de hoogste achteraan
    // een muur van water, hoger dan de mast, met kammen die omkrullen
    o += pad(`M-40 ${hor + 10}Q${b * .08} ${h * .12} ${b * .2} ${h * .07}Q${b * .17} ${h * .16} ${b * .27} ${h * .25}Q${b * .42} ${hor + 20} ${b * .56} ${h * .22}Q${b * .68} ${h * .02} ${b * .84} ${h * .04}Q${b * .8} ${h * .15} ${b * .92} ${h * .26}L${b + 40} ${hor}V${h + 40}H-40Z`, DIEP, INKT, 2.6) + `<path d="M${b * .02} ${h * .25}Q${b * .1} ${h * .13} ${b * .185} ${h * .09}M${b * .6} ${h * .2}Q${b * .7} ${h * .06} ${b * .82} ${h * .06}M${b * .21} ${h * .2}Q${b * .26} ${h * .29} ${b * .34} ${h * .3}M${b * .84} ${h * .18}Q${b * .9} ${h * .3} ${b * .99} ${h * .32}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
    // dek: in de verte smal, bij jou breed
    const bx = 34 * u, by = h * .3, zx = Math.min(b * .46, 300 * u + 20), zy = h * .8, rand = k => `M${m} ${by - 22 * u}Q${m + k * bx * 2.4} ${by + 8} ${m + k * zx * .82} ${h * .62}L${m + k * zx} ${h + 30}`;
    const dek = `M${m} ${by - 22 * u}Q${m + bx * 2.4} ${by + 8} ${m + zx * .82} ${h * .62}L${m + zx} ${h + 30}H${m - zx}L${m - zx * .82} ${h * .62}Q${m - bx * 2.4} ${by + 8} ${m} ${by - 22 * u}Z`;
    o += pad(dek, '#e8d9b8', INKT, 3);
    for (let i = 1; i < 5; i++) { const y = by + (zy - by) * i / 5, r = zx * (.32 + .13 * i); o += `<path d="M${f1(m - r)} ${f1(y + 8)}Q${m} ${f1(y - 8)} ${f1(m + r)} ${f1(y + 8)}" fill="none" stroke="#b39b6c" stroke-width="1.6" stroke-dasharray="7 5"/>`; }
    // ijskorst, groeit van de boeg naar jou toe
    if (ijs > .04) { const y = by + (zy - by) * Math.min(1, ijs * 1.05), r = Math.min(zx * .9, bx * 1.3 + zx * .8 * ijs); let t = ''; for (let i = 0; i <= 8; i++) t += `L${f1(m + r - 2 * r * i / 8)} ${f1(y + (i % 2 ? 16 : 0) * u)}`; o += pad(`M${m} ${by - 26 * u}Q${f1(m + bx * 2.2)} ${f1(by + 4)} ${f1(m + r)} ${f1(y - 6)}${t}Q${f1(m - bx * 2.2)} ${f1(by + 4)} ${m} ${by - 26 * u}Z`, IJS, '#6f97a5', 2.4); }
    [-1, 1].forEach(k => { o += pad(rand(k), 'none', INKT, 15 * u + 3) + pad(rand(k), 'none', HOUT, 11 * u); for (let i = 1; i < 8; i++) { const f = i / 8, x = m + k * (bx * 1.4 + (zx * .82 - bx * 1.4) * f), y = by + 14 + (h * .62 - by - 14) * f, l = ijs * 46 * u * (.6 + (i * 37 % 10) / 14); if (l > 6) o += pad(`M${f1(x - 5)} ${f1(y)}L${f1(x + k * 2)} ${f1(y + l)}L${f1(x + 6)} ${f1(y)}Z`, IJS, '#6f97a5', 1.4); } });
    // mast en zeil
    o += pad(`M${m + 5} ${-30}L${m + 5} ${by + 30}L${m + 120 * u} ${by + 12}Q${m + 104 * u} ${h * .1} ${m + 30 * u} ${-30}Z`, WIT, INKT, 2.5) + lijn(m, -40, m, h * .5, INKT, 11) + lijn(m, -40, m, h * .5, HOUT, 7);
    // twee maten, op de rug gezien
    const maat = (x, y, q, kl, kant, ding) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(q * 100) / 100 * kant} ${f1(q * 100) / 100})">` + ding +
      pad('M-46 78Q-58 44 -42 14Q-26 -6 0 -6Q26 -6 42 14Q58 44 46 78Q24 90 0 90Q-24 90 -46 78Z', kl, INKT, 2.8) + '<path d="M-18 16Q-22 48 -16 78M4 10V84M24 18Q30 48 24 76" fill="none" stroke="#ffd2a4" stroke-width="2.6" stroke-linecap="round"/>' +
      pad('M26 2Q48 10 58 34L72 52L60 64L38 46Q24 30 18 14Z', kl, INKT, 2.6) + rond(68, 60, 8, LICHTHOUT, INKT, 2.4) +
      pad('M-15 -8Q-17 -30 0 -32Q17 -30 15 -8Q0 0 -15 -8Z', '#f3c9a5', INKT, 2.4) + pad('M-30 -12Q-24 -24 -18 -28Q-14 -48 0 -49Q15 -48 18 -28Q24 -24 29 -12Q0 6 -30 -12Z', '#ffb62e', INKT, 2.6) + '</g>';
    const bijl = lijn(50, 86, 92, 22, INKT, 9) + lijn(50, 86, 92, 22, HOUT, 5) + pad('M84 20L108 6L112 32L94 34Z', '#b9c4c9', INKT, 2.4), pomp = vak(60, 40, 18, 62, '#b98d55', 3, INKT, 2) + lijn(69, 40, 69, 18, INKT, 4) + lijn(56, 18, 82, 18, INKT, 6);
    o += maat(m - zx * .42, h * .52, u * .92, ORANJE, -1, bijl) + maat(m + zx * .42, h * .55, u, '#d9620c', 1, pomp);
    // het gat waarin je zit, met water, je handschoenen en de stuurlijnen
    const gy = h * .78, gw = Math.min(b * .38, 250 * u + 10), wy = h - 2 - (h - gy - 8) * water;
    o += pad(`M${m - gw} ${h + 30}L${m - gw * .86} ${gy}Q${m} ${gy - 20} ${m + gw * .86} ${gy}L${m + gw} ${h + 30}Z`, '#3b2415', INKT, 3) + pad(`M${f1(m - gw * .97)} ${h + 30}L${f1(m - gw * (.86 + .1 * (1 - water)))} ${f1(wy)}q${f1(gw * .23)} -7 ${f1(gw * .46)} 0t${f1(gw * .46)} 0t${f1(gw * .46)} 0t${f1(gw * .34)} 0L${f1(m + gw * .97)} ${h + 30}Z`, '#5fb2cb', INKT, 2);
    // je eigen wanten, met de duim naar binnen, om de stuurlijnen
    [-1, 1].forEach(k => { const q = Math.max(.72, u), x = m + k * gw * .5, y = h * .9, kl = kou > .7 ? '#a9bcc6' : '#c3502b'; o += lijn(x - k * 20 * q, y - 2, m + k * gw * 1.3, h * .97, INKT, 7) + lijn(x - k * 20 * q, y - 2, m + k * gw * 1.3, h * .97, '#f0d9a8', 4) + `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(k * q * 100) / 100} ${f1(q * 100) / 100})">` + pad('M-26 60L-27 6Q-28 -24 0 -25Q28 -24 27 8L26 60Z', kl, INKT, 2.8) + pad('M-24 22Q-46 14 -42 0Q-34 -10 -18 4Z', kl, INKT, 2.8) + '<path d="M-14 2Q0 -4 14 2M-14 12Q0 6 14 12" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.4" stroke-linecap="round"/></g>'; });
    // rijp aan de randen van je blikveld
    const r = kou * Math.min(b, h) * .36; let k = '';
    if (r > 8) [[0, 0, 1, 1], [b, 0, -1, 1], [0, h, 1, -1], [b, h, -1, -1]].forEach(([x, y, p, q]) => { k += `<path d="M${x} ${y}L${f1(x + p * r * 1.5)} ${y}L${f1(x + p * r * .8)} ${f1(y + q * r * .2)}L${f1(x + p * r * .95)} ${f1(y + q * r * .5)}L${f1(x + p * r * .45)} ${f1(y + q * r * .42)}L${f1(x + p * r * .4)} ${f1(y + q * r * .95)}L${f1(x + p * r * .18)} ${f1(y + q * r * .7)}L${x} ${f1(y + q * r * 1.3)}Z" fill="#eef8fb" fill-opacity=".88" stroke="#9cc3d0" stroke-width="1.5"/>`; });
    return { h, s: `<clipPath id="dagraam"><rect width="${b}" height="${f1(h)}"/></clipPath><g clip-path="url(#dagraam)"><g class="deint">${o}</g>${k}${klaar ? '' : `<g>${naam(16, 30, w[0], { maat: 17 })}</g>`}</g>` };
  });
  function meters() { $('dag-meters').innerHTML = METER.map((m, i) => { const v = Math.min(100, Math.round(s[i])); return `<div class="dagmeter${v >= 75 ? ' hoog' : ''}"><span>${m}</span><i><b style="width:${v}%"></b></i><em>${v >= 100 ? 'te veel' : v >= 75 ? 'bijna te veel' : v >= 45 ? 'loopt op' : 'gaat nog'}</em></div>`; }).join(''); }
  function knoppen() { $('dag-knoppen').innerHTML = klaar ? '<button type="button" class="hoofd" data-opnieuw>Nog een etmaal</button>' : KLUS.map((k, i) => `<button type="button" data-laat="${i}">${k} laten we liggen</button>`).join(''); }
  function toon() { meters(); knoppen(); teken(); if (!klaar) $('dag-tekst').innerHTML = `${over ? `<span class="dagover">${over}</span> ` : ''}<b>Wacht ${n + 1} van 6, ${W[n][0].toLowerCase()}.</b> ${W[n][3]}`; }
  function begin() { n = 0; s = [...BEGIN]; klaar = false; over = ''; verloop = []; toon(); }
  $('dag-knoppen').addEventListener('click', e => {
    const q = e.target.closest('button'); if (!q) return; if ('opnieuw' in q.dataset) { begin(); $('dag-knoppen').querySelector('button').focus(); return; }
    laat = +q.dataset.laat; verloop.push(laat); s = s.map((v, i) => Math.max(0, v + W[n][2][i] - (i === laat ? 0 : WEG))); n++;
    const mis = s.findIndex(v => v >= 100);
    if (mis >= 0) { klaar = true; toon(); $('dag-tekst').innerHTML = `${EIND[mis]} Je hield het ${n === 1 ? 'één wacht' : `${n} wachten`} vol. Kijk bij een volgende poging welke balk het hardst oploopt, en laat liggen wat nog kan wachten.`; window.Logboek?.zet('wacht', `De boot verging in wacht ${n} van de 6.`, false); }
    else if (n === 6) { klaar = true; toon(); $('dag-tekst').innerHTML = '<b>De boot drijft nog.</b> Je hebt een etmaal gehad. Zij deden er zestien, met zijn zessen in een ruimte waar niemand rechtop kon zitten. Op de zesde dag was hakken alleen niet genoeg. Toen gooiden ze de losse riemen en twee bevroren slaapzakken van elk 18 kilo overboord.<a class="noot" href="#n-south9"></a> Daarna lag de boot weer hoger en rees ze weer mee met de golven.'; window.Logboek?.zet('wacht', 'Je hield de boot zes wachten drijvend.', true); }
    else { over = ['Het ijs groeit door.', 'Het water stijgt tot over je enkels.', 'Niemand heeft iets warms gehad.'][laat]; toon(); }
    $('dag-knoppen').querySelector('button')?.focus({ preventScroll: true });
  });
  begin();
})();
