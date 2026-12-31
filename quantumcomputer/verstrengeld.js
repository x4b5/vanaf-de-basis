/* De CHSH-proef op het paar (|00⟩ + |11⟩)/√2. Meet je onder de hoeken a en b, dan is het gemiddelde product cos(a − b). */
(function () {
  'use strict';
  const T = window.Teken, { f1 } = window.Helder, $ = id => document.getElementById(id), RAD = Math.PI / 180, ID = ['a', 'a2', 'b', 'b2'];
  const hoek = i => Number($('h-' + i).value), E = (x, y) => Math.cos((x - y) * RAD);
  const PAREN = [['a', 'b', 1, 'E(a, b)'], ['a', 'b2', 1, 'E(a, b′)'], ['a2', 'b', 1, 'E(a′, b)'], ['a2', 'b2', -1, 'E(a′, b′)']];
  let meting = null;
  const S = () => PAREN.reduce((s, [p, q, k]) => s + k * E(hoek(p), hoek(q)), 0);
  function wijzers(cx, cy, r, paar, naam, namen) {
    const kleur = [T.OP[2], T.NEER[2]];
    return T.rond(cx, cy, r, '#fff4ea', 2, T.STIL) + T.tekst(cx, cy + r + 40, naam, 16, 'font-weight="700"') + paar.map((id, i) => { const h = hoek(id) * RAD, x = cx + Math.sin(h) * r * .84, y = cy - Math.cos(h) * r * .84; const samen = (hoek(paar[0]) - hoek(paar[1])) % 360 === 0; return T.pijl(cx, cy, x, y, 6, kleur[i]) + (samen && i ? '' : T.tekst(cx + Math.sin(h) * (r + 16), cy - Math.cos(h) * (r + 16) + 6, samen ? namen.join(' = ') : namen[i], 18, `font-weight="700" fill="${kleur[i]}"`)); }).join('') + T.rond(cx, cy, 5, T.INKT);
  }
  function teken() {
    const svg = $('chsh'), [B, H] = T.doek(svg, 400), r = Math.min(B * .17, 82), s = S(), x = v => 30 + (v + 4) / 8 * (B - 60), y = 335;
    let t = wijzers(B * .24, 120, r, ['a', 'a2'], B < 480 ? 'links' : 'meetrichtingen links', ['a', 'a′']) + wijzers(B * .76, 120, r, ['b', 'b2'], B < 480 ? 'rechts' : 'meetrichtingen rechts', ['b', 'b′']) + T.pad(`M${B * .24 + r + 34} 120H${B * .76 - r - 34}`, 'none', 3, T.NEER[1], 'stroke-dasharray="1 9"') + T.tekst(B / 2, 108, 'één paar', 14);
    t += T.vak(x(-4), y - 9, x(4) - x(-4), 18, T.BLEEK, 9) + T.vak(x(-2 * Math.SQRT2), y - 9, x(2 * Math.SQRT2) - x(-2 * Math.SQRT2), 18, T.NEER[0]) + T.vak(x(-2), y - 9, x(2) - x(-2), 18, T.OP[0]);
    t += [[-2, '−2'], [0, '0'], [2, '2'], [2.828, '2,83']].map(([v, n]) => T.tekst(x(v), y + 32, n, 15, 'font-weight="600"')).join('') + T.tekst(x(0), y + 54, B < 480 ? 'oranje: kan met handschoenen' : 'oranje: kan met handschoenen, paars: alleen met verstrengeling', 14);
    if (meting) t += T.pad(`M${f1(x(meting[0] - meting[1]))} ${y - 30}H${f1(x(meting[0] + meting[1]))}`, 'none', 4, T.INKT) + T.rond(x(meting[0]), y - 30, 7, T.GEEL, 3, T.INKT);
    t += T.pad(`M${f1(x(s))} ${y - 14}V${y + 14}`, 'none', 6, T.INKT) + (meting ? '' : T.tekst(x(s), y - 24, 'S', 18, 'font-weight="800"'));
    svg.innerHTML = t; ID.forEach(i => { $('o-' + i).textContent = hoek(i) + '°'; });
    $('chsh-som').innerHTML = `S = ${PAREN.map(([p, q, k], i) => `${i ? (k > 0 ? ' + ' : ' − ') : ''}${E(hoek(p), hoek(q)) < 0 ? '(' + T.vast(E(hoek(p), hoek(q))) + ')' : T.vast(E(hoek(p), hoek(q)))}`).join('')} = <b>${T.vast(s)}</b>`;
    $('chsh-tekst').textContent = meting ? `${meting[2]} paren gemeten: S = ${T.vast(meting[0])} ± ${T.vast(meting[1])}. ${meting[0] - 2 * meting[1] > 2 ? 'Dat ligt duidelijk boven 2.' : meting[0] > 2 ? 'Dat is iets boven 2, maar het verschil is klein vergeleken met de foutmarge. Het kan dus toeval zijn.' : 'Deze steekproef komt niet boven 2 uit.'}`
      : Math.abs(s) > 2.82 ? 'Voor deze richtingen voorspelt de theorie een score van 2,83. Dat is het hoogste wat met verstrengeling kan. Meet nu 245 paren en kijk of het klopt.' : Math.abs(s) > 2.005 ? 'De voorspelde score is hoger dan 2. Als de uitkomsten vooraf vastlagen, zou dat niet kunnen.' : 'S komt niet boven 2 uit. Bij deze richtingen kan de handschoenverklaring nog kloppen.';
  }
  function proef(n) {
    const som = [0, 0, 0, 0], tel = [0, 0, 0, 0];
    for (let i = 0; i < n; i++) { const k = Math.floor(Math.random() * 4), [p, q] = PAREN[k]; tel[k]++; som[k] += Math.random() < (1 + E(hoek(p), hoek(q))) / 2 ? 1 : -1; }
    const gem = som.map((s, i) => s / Math.max(1, tel[i])); meting = [gem.reduce((s, g, i) => s + PAREN[i][2] * g, 0), Math.sqrt(gem.reduce((s, g, i) => s + (1 - g * g) / Math.max(1, tel[i]), 0)), T.getal(n)]; teken();
  }
  ID.forEach(i => $('h-' + i).addEventListener('input', () => { meting = null; teken(); }));
  $('chsh-245').addEventListener('click', () => proef(245)); $('chsh-veel').addEventListener('click', () => proef(20000));
  const stel = l => { l.forEach((v, i) => { $('h-' + ID[i]).value = v; }); meting = null; teken(); };
  $('chsh-best').addEventListener('click', () => stel([0, 90, 45, -45])); $('chsh-nul').addEventListener('click', () => stel([0, 90, 0, 0]));
  addEventListener('resize', teken); teken();
})();
