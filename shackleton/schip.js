/* Doorsnede ter hoogte van de machinekamer. De sterkte van de dekbalken komt uit Tuhkuri (Polar Record, 2025), met de Endurance als 1.
   De druk is een maat zonder eenheid: bij 1 bezwijken de balken van de Endurance. */
(function () {
  'use strict';
  const { HOUT, LICHTHOUT, ROOD, INKT, DIEP, IJS, WIT, GRIJS, tekst, naam, lijn, pad, vak, zet, rij, schuif, $, nl } = T;
  const S = { endurance: ['Endurance', 1, 1], belgica: ['Belgica', 1.7, 2], scotia: ['Scotia', 2.7, 3] };
  let k = 'endurance', teken = () => {};
  const druk = schuif('druk', v => v === 0 ? 'geen druk' : nl(v / 100, 1) + ' keer de grens van de Endurance', () => bij());
  teken = zet('schipplaat', b => {
    const h = Math.min(330, Math.max(250, b * 0.6)), m = b / 2, p = druk.v / 100, st = S[k][1], stuk = p >= st, buig = stuk ? 1 : (p / st) ** 2 * 0.35, wl = h * 0.4, B = Math.min(b * 0.27, 150), H = h * 0.7, t0 = h * 0.14, in_ = B * (stuk ? 0.42 : 0.1 * buig);
    let s = vak(0, wl, b, h - wl, DIEP);
    const romp = (d) => { const w = B - d, y1 = t0 + H - d; return `M${m - w} ${t0 + (d ? 0 : 0)}C${m - w + in_ * 1.3} ${t0 + H * 0.3} ${m - w + in_ * 1.3} ${t0 + H * 0.55} ${m - w * 0.72} ${t0 + H * 0.74}Q${m - w * 0.3} ${y1} ${m} ${y1}Q${m + w * 0.3} ${y1} ${m + w * 0.72} ${t0 + H * 0.74}C${m + w - in_ * 1.3} ${t0 + H * 0.55} ${m + w - in_ * 1.3} ${t0 + H * 0.3} ${m + w} ${t0}`; };
    s += pad(romp(0) + 'Z', HOUT, INKT, 2.5) + pad(romp(15) + 'Z', '#f6e7d2', INKT, 1.5) + vak(m - 13, t0 + H - 3, 26, 14, HOUT, 0, INKT, 2);
    // ijs aan twee kanten
    const ix = B * 0.94 - in_ * 0.98 + (p ? 0 : 30);
    [-1, 1].forEach(q => { s += pad(`M${m + q * b} ${wl - 16}L${m + q * (ix + 8)} ${wl - 20}L${m + q * ix} ${wl + 6}L${m + q * (ix + 5)} ${wl + 42}L${m + q * (ix + 46)} ${wl + 54}L${m + q * b} ${wl + 50}Z`, IJS, '#6f97a5', 2);
      if (p) { const L = 22 + p * 22, y = wl + 16, x1 = m + q * (ix + 20 + L), x2 = m + q * (ix + 14); s += lijn(x1, y, x2, y, ROOD, 6) + pad(`M${x2 - q * 2} ${y}l${q * 14} -10v20z`, ROOD, 'none', 0); } });
    // balken
    const n = S[k][2], ys = n === 1 ? [t0 + 10] : n === 2 ? [t0 + 10, wl + 14] : [t0 + 10, wl + 4, wl + 46];
    ys.forEach((y, i) => { const w = (i === 0 ? B - 12 : i === 1 ? B - in_ - 14 : B * 0.86 - in_ - 12), d = buig * 26;
      s += stuk ? pad(`M${m - w} ${y}L${m - 6} ${y - 24}M${m + 7} ${y - 13}L${m + w} ${y}`, 'none', INKT, 14) + pad(`M${m - w} ${y}L${m - 6} ${y - 24}M${m + 7} ${y - 13}L${m + w} ${y}`, 'none', ROOD, 9) : pad(`M${m - w} ${y}Q${m} ${y - d * 2} ${m + w} ${y}`, 'none', INKT, 14) + pad(`M${m - w} ${y}Q${m} ${y - d * 2} ${m + w} ${y}`, 'none', p / st > 0.75 ? '#f08a2c' : '#f2c27c', 9); });
    s += naam(m, t0 + H * 0.82, 'machinekamer', { anker: 'middle' }) + naam(10, wl + 22, 'ijs') + naam(b - 10, wl + 22, 'ijs', { anker: 'end' }) + naam(10, 22, stuk ? 'De balken zijn gebroken' : 'De balken houden', { maat: 17 });
    return { h, s: vak(0, 0, b, h, '#e4f0f2') + s };
  });
  function bij() { teken(); const p = druk.v / 100, [n, s] = S[k], e = $('schip-tekst'); if (!e) return;
    e.textContent = p >= s ? `Bij deze druk breken de balken van de ${n}. ${k === 'endurance' ? 'De zwakste plek was de machinekamer. Omdat de machine daar ruimte nodig had, steunde er maar één dekbalk de wanden, over een lengte van ruim acht meter.' : 'Dat gebeurt pas bij ' + nl(s, 1) + ' keer de druk die de Endurance aankon.'}` : p === 0 ? 'Het ijs ligt los om het schip. Schuif de druk omhoog.' : `De ${n} houdt het. ${p / s > 0.75 ? 'De balken buigen wel al door.' : ''}`; }
  rij('schip-kies', Object.keys(S).map(i => [i, S[i][0]]), n => { k = n; bij(); }, 'endurance'); bij();
})();
