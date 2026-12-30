/* Het begin: een kamer met opengewerkte muur. De lezer drukt op de schakelaar en schat hoelang een elektron onderweg is. */
(function () {
  'use strict';
  const { K, $, tekst, lijn, pad, vak, rond, elektron, lamp, zet, klik, raak, zeg } = Teken;
  let aan = false; window.Stroom = { sinds: null };
  const teken = zet('p-kamer', b => {
    const smal = b < 620, h = smal ? 330 : 400, plafond = 46, vloer = h - 42, sx = b * (smal ? .16 : .13), sy = vloer - (smal ? 120 : 145), lx = b * (smal ? .74 : .72), ly = plafond + (smal ? 92 : 104), r = smal ? 26 : 32;
    let s = `<rect width="${b}" height="${h}" fill="${aan ? '#fff3d6' : '#c9d3e4'}"/>`;
    s += vak(0, 0, b, plafond, '#d9c3ae') + vak(0, vloer, b, h - vloer, '#d9b48f') + lijn(0, plafond, b, plafond) + lijn(0, vloer, b, vloer);
    // lichtkegel, tafel en stoel
    if (aan) s += `<path d="M${lx} ${ly}L${lx - b * .24} ${vloer}L${lx + b * .24} ${vloer}Z" fill="${K.oranje}" opacity=".16"/>`;
    const tx = lx - b * .13, tb = b * .26, ty = vloer - 62;
    s += vak(tx, ty, tb, 10, '#e9dccb', 3, '#9aa3b2') + lijn(tx + 14, ty + 10, tx + 10, vloer, '#9aa3b2', 5) + lijn(tx + tb - 14, ty + 10, tx + tb - 10, vloer, '#9aa3b2', 5);
    // sleuf in muur en plafond met twee draden
    s += pad(`M${sx} ${sy}L${sx} 23L${lx} 23L${lx} ${plafond}`, 'none', '#fff', 26, 'stroke-linecap="butt"');
    const spoor = (d, kl) => pad(`M${sx + d} ${sy}L${sx + d} ${23 + d}L${lx + d} ${23 + d}L${lx + d} ${plafond}`, 'none', kl, 6);
    s += spoor(-6, aan ? K.rood : '#b98d7c') + spoor(6, aan ? K.blauw : '#8fa6c7');
    s += lijn(lx, plafond, lx, ly - r * 1.4, K.inkt, 4) + lamp(lx, ly, r, aan ? 1 : 0, -1);
    // schakelaar
    const sb = smal ? 54 : 62, sh = smal ? 70 : 80;
    s += `<g ${raak('knop', 'aan', aan ? 'Doe het licht uit' : 'Doe het licht aan')} style="cursor:pointer">` + vak(sx - sb / 2, sy - sh / 2, sb, sh, '#fff', 8, K.inkt, 2.5) + vak(sx - sb / 2 + 11, sy - sh / 2 + 12, sb - 22, sh - 24, aan ? K.geel : K.bleek, 4, K.inkt, 2) + lijn(sx - sb / 2 + 11, sy + (aan ? 8 : -8), sx + sb / 2 - 11, sy + (aan ? 8 : -8), K.inkt, 2) + '</g>';
    s += elektron(sx - 6, sy - sh / 2 - 13, 9) + tekst(sx + 24, sy - sh / 2 - (smal ? 24 : 20), 'dit elektron', { maat: 15, vet: 1 }) + (smal ? '' : tekst(sx + 24, sy - sh / 2 - 1, 'volgen we', { maat: 15 }));
    if (!smal) s += tekst((sx + lx) / 2, 66, '5 meter koperdraad', { maat: 15, anker: 'middle' });
    if (!aan) s += tekst(sx, sy + sh / 2 + 22, 'druk hier', { maat: 15, vet: 1, anker: 'middle' });
    return { h, s };
  });
  function druk() {
    aan = !aan; if (aan && window.Stroom.sinds === null) window.Stroom.sinds = Date.now(); teken();
    if (aan) { $('gok').hidden = false; zeg('kamer-tekst', 'Het licht brandt. Voor je oog was er geen wachttijd.'); } else zeg('kamer-tekst', 'Het licht is uit.');
  }
  klik('p-kamer', 'knop', druk);
  const ANT = { flits: 'Zo voelt het ook. Hou je antwoord vast: we komen erop terug zodra het elektron ontdekt is, <a href="#elektron">in 1897</a>.', tel: 'Een voorzichtige gok. Hou hem vast: het antwoord komt zodra het elektron ontdekt is, <a href="#elektron">in 1897</a>.', dagen: 'Een gewaagde gok, want het licht brandt al. Hou hem vast: het antwoord komt zodra het elektron ontdekt is, <a href="#elektron">in 1897</a>.' };
  $('gok').addEventListener('click', e => { const k = e.target.closest('button'); if (!k) return; $('gok').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === k)); window.Stroom.gok = k.dataset.gok; zeg('kamer-tekst', ANT[k.dataset.gok]); });
})();
