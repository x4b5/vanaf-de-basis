/* De James Caird van opzij, opengewerkt. Lengte 6,9 meter; de indeling volgt de beschrijving in South. */
(function () {
  'use strict';
  const { ORANJE, HOUT, LICHTHOUT, INKT, DIEP, WIT, GEEL, tekst, naam, lijn, pad, rond, vak, zet, $ } = T;
  const N = [['Twee masten', 'Drie kleine zeilen. De mast van een andere sloep is over de bodem gebonden, zodat de boot niet in tweeën breekt.'], ['Het dek', 'Een echt dek heeft de boot niet. McNish maakt een geraamte van sleden en kistdeksels en spant er zeildoek over. Het doek is bevroren en moet boven een vuur van zeehondenvet ontdooid worden voor er een naald door kan. Water komt er toch door.'], ['De stuurman', 'Een van de zes zit buiten in een gat achterin, vier uur op en vier uur af met zijn wacht. Golven slaan over hem heen en bevriezen.'], ['Slaapplaats', 'Voorin, op de stenen, is plaats voor drie man. De slaapzakken van rendierhuid worden nooit meer droog en verliezen hun haar. Dat haar komt ook in het eten terecht.'], ['Ballast', 'Zo’n 450 kilo zand in zakken van dekens, plus keien. Zonder dat gewicht slaat de boot om. Maar als het opspattende water op het dek bevriest, wordt de boot met ballast en ijs samen zo zwaar dat ze kan zinken.'], ['Water', 'Twee vaten en een voorraad ijs. Eén vat raakt beschadigd en smaakt brak. De laatste dagen is er een kwart liter per man per dag.'], ['De Primus', 'Twee mannen klemmen de brander tussen hun voeten, een derde houdt de pan vast. Om de paar uur is er iets heets. Dat houdt hen in leven.']];
  let k = -1;
  const teken = zet('bootplaat', b => {
    const h = Math.min(430, Math.max(290, b * 0.58)), L = Math.min(b * 0.82, 720), u = L / 690, x0 = (b - L) / 2, wl = h * 0.72, X = c => x0 + c * u, Y = c => wl - c * u, maat = Math.max(15, 15), smal = b < 560;
    let s = vak(0, 0, b, h, '#dcecf3') + vak(0, wl, b, h, DIEP);
    // romp: boeg rechts; hoogtes in cm boven de waterlijn
    const romp = `M${X(8)} ${Y(82)}L${X(40)} ${Y(-38)}Q${X(120)} ${Y(-58)} ${X(560)} ${Y(-52)}Q${X(650)} ${Y(-30)} ${X(690)} ${Y(92)}Q${X(350)} ${Y(56)} ${X(8)} ${Y(82)}Z`;
    s += pad(romp, '#f7e8d1', INKT, 3);
    // zeilen en masten
    s += lijn(X(420), Y(-46), X(420), Y(290), HOUT, 6) + lijn(X(120), Y(-40), X(120), Y(215), HOUT, 5);
    s += pad(`M${X(412)} ${Y(280)}L${X(412)} ${Y(105)}L${X(215)} ${Y(110)}L${X(270)} ${Y(235)}Z`, WIT, INKT, 2) + pad(`M${X(430)} ${Y(270)}L${X(685)} ${Y(105)}L${X(445)} ${Y(105)}Z`, WIT, INKT, 2) + pad(`M${X(112)} ${Y(205)}L${X(112)} ${Y(105)}L${X(5)} ${Y(108)}L${X(38)} ${Y(175)}Z`, WIT, INKT, 2);
    // dek
    s += pad(`M${X(160)} ${Y(74)}Q${X(400)} ${Y(66)} ${X(690)} ${Y(94)}`, 'none', INKT, 10 * Math.max(.7, u)) + pad(`M${X(160)} ${Y(74)}Q${X(400)} ${Y(66)} ${X(690)} ${Y(94)}`, 'none', LICHTHOUT, 6 * Math.max(.7, u));
    // ballast
    for (let i = 0; i < 12; i++) s += pad(`M${X(150 + i * 34)} ${Y(-46)}q${15 * u} ${-34 * u} ${30 * u} 0z`, i % 3 ? '#cbb58f' : '#8f9aa0', INKT, 1.5);
    // water, primus, slapers, stuurman
    s += vak(X(205), Y(24), 46 * u, 54 * u, HOUT, 8 * u, INKT, 2) + lijn(X(205), Y(10), X(251), Y(10), INKT, 1.5) + lijn(X(205), Y(-14), X(251), Y(-14), INKT, 1.5);
    s += vak(X(318), Y(-2), 30 * u, 24 * u, GEEL, 2, INKT, 2) + vak(X(312), Y(22), 42 * u, 20 * u, '#b9c4c9', 3, INKT, 2);
    s += pad(`M${X(462)} ${Y(-20)}q${8 * u} ${-40 * u} ${130 * u} ${-34 * u}q${34 * u} ${4 * u} ${30 * u} ${34 * u}z`, ORANJE, INKT, 2) + rond(X(610), Y(6), 13 * u, '#f3c9a5', INKT, 2);
    s += pad(`M${X(62)} ${Y(-20)}L${X(66)} ${Y(92)}Q${X(84)} ${Y(112)} ${X(102)} ${Y(92)}L${X(108)} ${Y(-20)}Z`, ORANJE, INKT, 2) + rond(X(84), Y(122), 17 * u, '#f3c9a5', INKT, 2) + lijn(X(8), Y(60), X(66), Y(66), INKT, 3);
    s += pad(`M0 ${wl}q${b / 16} -9 ${b / 8} 0t${b / 8} 0t${b / 8} 0t${b / 8} 0t${b / 8} 0t${b / 8} 0t${b / 8} 0t${b / 8} 0`, 'none', '#fff', 2.5);
    const Q = [[420, 306, 420, 285], [540, 128, 540, 84], [84, 160, 84, 140], [545, 24, 545, 24], [400, -100, 380, -30], [228, -100, 228, -20], [333, 40, 333, 40]];
    Q.forEach((q, i) => { s += Helder.bordje({ x: X(q[0]), y: i === 0 ? Math.max(24, Y(q[1])) : Y(q[1]), n: i + 1, naam: smal ? '' : (i === 3 || i === 6 ? '' : N[i][0]), naar: [X(q[2]), Y(q[3])], maat: 16, aan: i === k }); });
    return { h, s };
  });
  $('boot-lijst').innerHTML = N.map((n, i) => `<button type="button" data-cijfer="${i + 1}" aria-pressed="false"><b>${i + 1}</b> ${n[0]}</button>`).join('');
  const kies = n => { k = n - 1; teken(); $('boot-lijst').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === k)); $('boot-tekst').innerHTML = `<b>${N[k][0]}.</b> ${N[k][1]}`; };
  $('boot-lijst').addEventListener('click', e => { const q = e.target.closest('[data-cijfer]'); if (q) kies(+q.dataset.cijfer); });
  $('bootplaat').addEventListener('click', e => { const q = e.target.closest('[data-cijfer]'); if (q) kies(+q.getAttribute('data-cijfer')); });
})();
