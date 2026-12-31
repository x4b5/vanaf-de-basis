/* Waar begon landbouw? Alleen plekken waar het waarschijnlijk los van elkaar gebeurde. Jaartallen zijn afgerond en verschuiven met elke opgraving. */
(function () {
  'use strict';
  const { INKT, $, tekst, stip, veel, nl, schuif, klem } = window.Boor;
  // naam, lengtegraad, breedtegraad, jaar, gewas, kant van het label
  const P = [['Midden-Oosten', 40, 35, -9500, 'tarwe en gerst'], ['China', 113, 32, -8000, 'rijst en gierst'], ['Nieuw-Guinea', 144, -6, -7000, 'taro en banaan'], ['Mexico', -99, 18, -7000, 'mais'], ['Amazonegebied', -62, -11, -7000, 'cassave'], ['Andes', -72, -15, -6000, 'aardappel'], ['Sahel', 12, 14, -3000, 'sorghum'], ['Ethiopië', 39, 9, -3000, 'teff'], ['Oosten van Noord-Amerika', -86, 37, -3000, 'zonnebloem']];
  const VOLK = [[-10000, 2], [-5000, 18], [-3000, 45], [-1000, 115], [1, 188], [1000, 295], [1500, 461]];
  const volk = j => { if (j < -10000) return null; for (let i = 1; i < VOLK.length; i++) if (j <= VOLK[i][0]) { const [a, p] = VOLK[i - 1], [z, q] = VOLK[i]; return Math.exp(Math.log(p) + (Math.log(q) - Math.log(p)) * (j - a) / (z - a)); } return 461; };
  const jaar = j => j < 0 ? `${nl(-j)} voor Christus` : j === 0 ? 'begin van de jaartelling' : `${nl(j)} na Christus`;
  const svg = $('p-kaart');
  function teken() {
    const j = -20000 + +$('jaar').value * 100, B = svg.clientWidth, sch = B / 360, f = 1 / sch, aan = P.filter(p => p[3] <= j), ijs = j < -9700; svg.setAttribute('viewBox', '0 0 360 142');
    let s = `<rect width="360" height="142" fill="${ijs ? '#d3e2f4' : '#e2f1f2'}"/><path d="${window.LAND}" fill="${ijs ? '#fff' : '#f3e6c4'}" stroke="#b9a58a" stroke-width="${(.8 * f).toFixed(2)}"/>`;
    P.forEach(([n, lo, la, jr], i) => { const px = lo + 180, y = 84 - la, ja = jr <= j, x = px + (B < 600 && ja ? (i === 5 ? -9 : i === 4 ? 9 : 0) : 0); if (x !== px) s += `<path d="M${x} ${y}H${px}" stroke="${INKT}" stroke-width="${(2 * f).toFixed(2)}"/>`; s += `<circle cx="${x}" cy="${y}" r="${((ja ? 11 : 4) * f).toFixed(2)}" fill="${ja ? '#17a394' : '#c4b6be'}" ${ja ? `stroke="${INKT}" stroke-width="${(2 * f).toFixed(2)}"` : ''}/>`; if (ja) s += `<text x="${x}" y="${(y + 5 * f).toFixed(2)}" text-anchor="middle" style="font-size:${(14.5 * f).toFixed(2)}px;font-weight:700;fill:#fff">${i + 1}</text>`; });
    svg.innerHTML = s; $('o-jaar').textContent = jaar(j); const v = volk(j); $('kaart-volk').textContent = v ? `ongeveer ${rondV(v)} miljoen` : 'hooguit een paar miljoen';
    $('kaart-lijst').innerHTML = P.map(([n, , , jr, g], i) => `<li class="${jr <= j ? 'aan' : ''}"><b>${i + 1}</b><span>${jr <= j ? `${n}: ${g}` : 'nog niet'}</span></li>`).join('');
    $('kaart-tekst').textContent = ijs ? (j > -13000 ? 'De ijstijd loopt af, maar het klimaat schommelt nog hevig. Mensen oogsten wel wild graan.' : 'Op de meeste continenten wonen mensen zoals wij, even slim als nu. Toch heeft niemand een akker.') : !aan.length ? 'De ijstijd is voorbij en het klimaat is rustig geworden. Nog niemand heeft een akker.' : aan.length < 2 ? 'Het klimaat is rustig geworden. In het Midden-Oosten zaaien mensen voor het eerst op vaste plekken.' : j < 1400 ? `Op ${aan.length} van deze ${P.length} plekken wordt gezaaid. De meeste van deze mensen hebben nooit van elkaar gehoord.` : 'Tot nu toe wisten Amerika en de rest van de wereld bijna niets van elkaar. In 1492 komt er vast contact. Mais en aardappels gaan de ene kant op, tarwe, vee en dodelijke ziekten de andere.';
  }
  const rondV = v => v < 10 ? Math.round(v) : nl(Number(v.toPrecision(2)));
  schuif('jaar', teken);
})();
