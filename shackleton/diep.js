/* Naar het wrak, 3.008 meter diep. Alles op schaal. */
(function () {
  'use strict';
  const { HOUT, INKT, GEEL, ORANJE, WIT, IJS, naam, lijn, pad, vak, rond, zet, schuif, $, nl } = T, D = 3008;
  let teken = () => {}; const d = schuif('diepte', v => `${nl(v)} meter diep`, () => bij());
  teken = zet('diepplaat', b => {
    const h = 380, y = m => 34 + m / D * (h - 62), y1 = y(d.v); let s = `<defs><linearGradient id="zeediep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86cbd9"/><stop offset=".07" stop-color="#4f93ae"/><stop offset=".35" stop-color="#2d6483"/><stop offset="1" stop-color="#23506d"/></linearGradient></defs>` + vak(0, 34, b, h - 34, 'url(#zeediep)', 0) + `<rect y="34" width="${b}" height="${h - 34}" fill="url(#l-diep)" opacity=".55"/>` + vak(0, h - 28, b, 28, '#b9a98a');
    for (let i = 0; i < b / 46; i++) s += pad(`M${i * 46 + 3} 26h38l3 12h-42z`, IJS, '#8fb4bd', 1);
    const e = b * 0.2; for (let i = 0; i < 9; i++) { const o = y(D - i * 324), t = y(D - (i + 1) * 324); s += pad(`M${e - 11} ${o}L${e - 2} ${t}h4L${e + 11} ${o}h-7l-4 -9l-4 9z`, '#dfe7ea', INKT, 1); }
    s += naam(e + 18, y(1300), 'negen Eiffeltorens', { maat: 15 });
    s += pad(`M${b * 0.76} ${h - 28}l-5 -9h52l7 9z`, HOUT, WIT, 1.2) + lijn(b * 0.7, y1, b * 0.7, 34, '#fff', 1.5) + vak(b * 0.7 - 15, y1 - 6, 30, 12, ORANJE, 5, WIT, 2) + naam(b * 0.7 + 22, Math.min(h - 46, Math.max(58, y1 + 5)), `${nl(d.v)} m`);
    if (d.v > 2950) s += naam(b * 0.76 + 26, h - 9, 'Endurance', { anker: 'middle' });
    return { h, s };
  });
  function bij() { teken(); const v = d.v, e = $('diep-tekst'); if (e) e.textContent = v < 200 ? 'Boven je ligt pakijs. Er komt nog wat licht door.' : v < 1000 ? 'Vanaf ongeveer 200 meter is er te weinig licht voor planten.' : v < 2950 ? 'Het is hier volkomen donker en net boven het vriespunt of eronder. De druk is hier meer dan honderd keer zo hoog als aan de oppervlakte.' : 'Daar staat ze, rechtop op de bodem. Op de achtersteven is de naam te lezen: ENDURANCE. Het hout is nog gaaf, want in dit koude water leven geen wormen die hout eten.'; }
  bij();
})();
