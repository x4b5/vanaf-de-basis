/* De James Caird van opzij, opengewerkt. Lengte 6,9 meter; de indeling volgt de beschrijving in South. */
(function () {
  'use strict';
  const { ORANJE, HOUT, LICHTHOUT, INKT, DIEP, WIT, GEEL, tekst, naam, lijn, pad, rond, vak, zet, $ } = T;
  const N = [['Twee masten', 'Drie kleine zeilen. De mast van een andere sloep is over de bodem gebonden, zodat de boot niet in tweeën breekt.'], ['Het dek', 'Een echt dek heeft de boot niet. McNish maakt een geraamte van sleden en kistdeksels en spant er zeildoek over. Het doek is bevroren en moet boven een vuur van zeehondenvet ontdooid worden voor er een naald door kan. Water komt er toch door.'], ['De stuurman', 'Een van de zes zit buiten in een gat achterin, vier uur op en vier uur af met zijn wacht. Golven slaan over hem heen en bevriezen.'], ['Slaapplaats', 'Voorin, op de stenen, is plaats voor drie man. De slaapzakken van rendierhuid worden nooit meer droog en verliezen hun haar. Het losse haar verstopt ook de pomp.<a class="noot" href="#n-south9"></a>'], ['Ballast', 'Zo’n 450 kilo zand in zakken van dekens, plus keien. Zonder dat gewicht slaat de boot om. Maar als het opspattende water op het dek bevriest, wordt de boot met ballast en ijs samen zo zwaar dat ze kan zinken.'], ['Water', 'Twee vaten en een voorraad ijs. Eén vat raakt beschadigd en smaakt brak. De laatste dagen is er een kwart liter per man per dag.'], ['De Primus', 'Twee mannen klemmen de brander tussen hun voeten, een derde houdt de pan vast. Om de paar uur is er iets heets. Shackleton schreef dat de warme melk ’s nachts hen in leven hield.<a class="noot" href="#n-south9"></a>']];
  let k = -1;
  const teken = zet('bootplaat', b => {
    const h = Math.min(430, Math.max(290, b * 0.58)), L = Math.min(b * 0.82, 720), u = L / 690, x0 = (b - L) / 2, wl = h * 0.72, X = c => x0 + c * u, Y = c => wl - c * u, maat = Math.max(15, 15), smal = b < 560;
    let s = vak(0, 0, b, h, '#dcecf3') + vak(0, wl, b, h, DIEP);
    // golfkoppen achter de boot, met een uitgestoken kam
    for (let i = -1; i < b / 74; i++) { const x = i * 74 + (i % 2) * 14, t = i % 2 ? 26 : 17; s += pad(`M${x} ${wl + 8}Q${x + 26} ${wl - t * 0.2} ${x + 44} ${wl - t}Q${x + 40} ${wl - 4} ${x + 86} ${wl + 8}Z`, DIEP, INKT, 1.8) + `<path d="M${x + 14} ${wl + 2}Q${x + 32} ${wl - t * 0.3} ${x + 42} ${wl - t + 5}M${x + 40} ${wl - 3}Q${x + 44} ${wl + 1} ${x + 60} ${wl + 4}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`; }
    // romp: boeg rechts; hoogtes in cm boven de waterlijn
    const romp = `M${X(8)} ${Y(82)}L${X(40)} ${Y(-38)}Q${X(120)} ${Y(-58)} ${X(560)} ${Y(-52)}Q${X(650)} ${Y(-30)} ${X(690)} ${Y(92)}Q${X(350)} ${Y(56)} ${X(8)} ${Y(82)}Z`;
    s += pad(romp, '#f7e8d1', INKT, 3); const naad = c => `M${X(330)} ${Y(c)}Q${X(520)} ${Y(c)} ${X(668)} ${Y(c + 26)}M${X(20)} ${Y(c + 8)}Q${X(170)} ${Y(c)} ${X(300)} ${Y(c)}`; s += `<path d="${naad(48)}${naad(18)}${naad(-12)}" fill="none" stroke="#c99663" stroke-width="1.4" stroke-linecap="round"/>`;
    // zeilen en masten
    s += lijn(X(420), Y(-46), X(420), Y(290), HOUT, 6) + lijn(X(120), Y(-40), X(120), Y(215), HOUT, 5);
    s += pad(`M${X(412)} ${Y(280)}L${X(412)} ${Y(105)}L${X(215)} ${Y(110)}L${X(270)} ${Y(235)}Z`, WIT, INKT, 2) + pad(`M${X(430)} ${Y(270)}L${X(685)} ${Y(105)}L${X(445)} ${Y(105)}Z`, WIT, INKT, 2) + pad(`M${X(112)} ${Y(205)}L${X(112)} ${Y(105)}L${X(5)} ${Y(108)}L${X(38)} ${Y(175)}Z`, WIT, INKT, 2);
    // de guts volgt de bolling van het doek
    s += `<path d="M${X(398)} ${Y(255)}Q${X(340)} ${Y(190)} ${X(392)} ${Y(118)}M${X(372)} ${Y(250)}Q${X(306)} ${Y(190)} ${X(352)} ${Y(118)}M${X(340)} ${Y(240)}Q${X(276)} ${Y(186)} ${X(308)} ${Y(120)}M${X(306)} ${Y(228)}Q${X(252)} ${Y(180)} ${X(266)} ${Y(122)}M${X(446)} ${Y(240)}Q${X(500)} ${Y(170)} ${X(470)} ${Y(116)}M${X(476)} ${Y(222)}Q${X(544)} ${Y(164)} ${X(520)} ${Y(116)}M${X(520)} ${Y(196)}Q${X(580)} ${Y(156)} ${X(570)} ${Y(116)}M${X(98)} ${Y(190)}Q${X(70)} ${Y(150)} ${X(94)} ${Y(116)}M${X(68)} ${Y(180)}Q${X(44)} ${Y(146)} ${X(56)} ${Y(116)}" fill="none" stroke="#9cc6d2" stroke-width="2" stroke-linecap="round"/>`;
    // dek
    s += pad(`M${X(160)} ${Y(74)}Q${X(400)} ${Y(66)} ${X(690)} ${Y(94)}`, 'none', INKT, 10 * Math.max(.7, u)) + pad(`M${X(160)} ${Y(74)}Q${X(400)} ${Y(66)} ${X(690)} ${Y(94)}`, 'none', LICHTHOUT, 6 * Math.max(.7, u));
    // ballast
    for (let i = 0; i < 12; i++) s += pad(`M${X(150 + i * 34)} ${Y(-46)}q${15 * u} ${-34 * u} ${30 * u} 0z`, i % 3 ? '#cbb58f' : '#8f9aa0', INKT, 1.5);
    // water, primus, slapers, stuurman
    s += vak(X(205), Y(24), 46 * u, 54 * u, HOUT, 8 * u, INKT, 2) + lijn(X(205), Y(10), X(251), Y(10), INKT, 1.5) + lijn(X(205), Y(-14), X(251), Y(-14), INKT, 1.5);
    s += vak(X(318), Y(-2), 30 * u, 24 * u, GEEL, 2, INKT, 2) + vak(X(312), Y(22), 42 * u, 20 * u, '#b9c4c9', 3, INKT, 2);
    s += pad(`M${X(462)} ${Y(-20)}q${8 * u} ${-40 * u} ${130 * u} ${-34 * u}q${34 * u} ${4 * u} ${30 * u} ${34 * u}z`, ORANJE, INKT, 2) + rond(X(610), Y(6), 13 * u, '#f3c9a5', INKT, 2);
    // de stuurman: oliegoed, zuidwester en een hand aan de roerlijn
    s += lijn(X(8), Y(60), X(66), Y(74), INKT, 3) + pad(`M${X(58)} ${Y(-24)}L${X(56)} ${Y(70)}Q${X(60)} ${Y(106)} ${X(84)} ${Y(108)}Q${X(108)} ${Y(106)} ${X(112)} ${Y(66)}L${X(112)} ${Y(-24)}Z`, ORANJE, INKT, 2) + `<path d="M${X(70)} ${Y(-10)}V${Y(56)}M${X(84)} ${Y(-14)}V${Y(40)}M${X(98)} ${Y(-10)}V${Y(56)}" stroke="#ffd2a4" stroke-width="2" stroke-linecap="round" fill="none"/>` + pad(`M${X(96)} ${Y(92)}Q${X(74)} ${Y(56)} ${X(52)} ${Y(66)}L${X(54)} ${Y(80)}Q${X(74)} ${Y(76)} ${X(82)} ${Y(98)}Z`, '#d9620c', INKT, 1.6) +
      rond(X(86), Y(122), 14 * u, '#f3c9a5', INKT, 2) + pad(`M${X(56)} ${Y(122)}Q${X(66)} ${Y(148)} ${X(88)} ${Y(146)}Q${X(106)} ${Y(144)} ${X(112)} ${Y(128)}Z`, '#ffb62e', INKT, 2);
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
