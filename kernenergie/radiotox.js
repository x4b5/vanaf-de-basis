/* Verdieping bij "Honderdduizend jaar": radiotoxiciteit van een ton splijtstof, vergeleken met het uranium dat ervoor nodig was.
   Massa's: Abderrahim e.a. (arXiv 1210.4297), 40 MWd/kg, 15 jaar na gebruik. Cesium en strontium: KIT, omgerekend naar die versplijting.
   Uranium-234 komt uit de tabel van het CEA. Dosis per becquerel: ICRP, volwassene, inslikken. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), { grafiek, stip, volg, getal } = window.Grafiek;
  const JAAR = 3.156e7, MOL = 6.022e23;
  // halveringstijd in jaren, massagetal, sievert per becquerel, kilo per ton, dochter. Bij radium-226 tellen lood-210 en polonium-210 mee, bij uranium-235 protactinium en actinium.
  const STOF = { U238: [4.468e9, 238, 4.5e-8, 942, 'U234'], Cm244: [18.1, 244, 1.2e-7, 0.03, 'Pu240'], Am243: [7370, 243, 2e-7, 0.14, 'Pu239'], Pu241: [14.3, 241, 4.8e-9, 0.68, 'Am241'], Pu238: [87.7, 238, 2.3e-7, 0.23, 'U234'], Pu239: [24110, 239, 2.5e-7, 5.9, 'U235'], Pu240: [6561, 240, 2.5e-7, 2.6], Pu242: [3.75e5, 242, 2.4e-7, 0.6], Am241: [432.6, 241, 2e-7, 0.77, 'Np237'], Np237: [2.144e6, 237, 1.1e-7, 0.65], U234: [2.455e5, 234, 4.9e-8, 0.206, 'Th230'], Th230: [7.54e4, 230, 2.1e-7, 0, 'Ra226'], Ra226: [1600, 226, 2.17e-6, 0], U235: [7.04e8, 235, 1.857e-6, 0] };
  const NAMEN = Object.keys(STOF), verval = k => Math.LN2 / STOF[k][0], CS = 128600 * 3.7e10 * 0.5 ** (14.6 / 30.1), SR = 94000 * 3.7e10 * 0.5 ** (14.6 / 28.8);
  const OUDERS = Object.fromEntries(NAMEN.map(k => [k, NAMEN.filter(p => STOF[p][4] === k)]));
  const BQ = 1e6 / 238 * MOL * Math.LN2 / 4.468e9 / JAAR; // becquerel uranium-238 per ton
  const ERTS = 7.5 * BQ * (4.5e-8 + 4.9e-8 + 2.1e-7 + 2.17e-6 + 0.046 * 1.857e-6); // 7,5 ton natuurlijk uranium per ton splijtstof, in evenwicht met zijn dochters
  const SOORT = { direct: () => 1, glas: k => /^(Pu|U)/.test(k) ? 0.001 : 1, splijt: () => 0.001 };

  function reken(over) {
    const n = Object.fromEntries(NAMEN.map(k => [k, STOF[k][3] * 1e3 / STOF[k][1] * MOL * over(k)])), uit = []; let t = 0;
    for (let i = 0; i <= 600; i++) {
      const straks = 10 ** (i / 100) - 1, dt = (straks - t) / 6;
      for (let s = 0; s < 6; s++) for (const k of NAMEN) n[k] = (n[k] + dt * OUDERS[k].reduce((a, p) => a + n[p] * verval(p), 0)) / (1 + verval(k) * dt); // ouders staan voor hun dochters in de lijst
      t = straks;
      const dosis = re => NAMEN.filter(k => re.test(k)).reduce((a, k) => a + n[k] * verval(k) / JAAR * STOF[k][2], 0) / ERTS;
      const cs = (CS * 0.5 ** (t / 30.1) * 1.3e-8 + SR * 0.5 ** (t / 28.8) * 3.07e-8) / ERTS;
      uit.push({ t, alles: dosis(/./) + cs, pu: dosis(/^Pu/), am: dosis(/^(Am|Cm)/), cs });
    }
    return uit;
  }
  const REEKS = {}; let soort = 'direct';
  const net = t => { const m = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, t))) - 1); return getal(Math.round(t / m) * m); };
  function teken() {
    const r = REEKS[soort] ||= reken(SOORT[soort]), i = Math.round(Number($('toxt').value) * 100), nu = r[i], kruis = r.find(q => q.alles < 1), lg = v => Math.log10(Math.max(1e-9, v));
    $('o-toxt').textContent = net(nu.t) + ' jaar';
    grafiek($('tox'), { hoog: 290, x: [0, 6, [[0, '0'], [1, '10'], [2, '100'], [3, '1.000'], [4, '10⁴'], [5, '10⁵'], [6, '10⁶']]], y: [-2, 3, [[-2, '0,01×'], [-1, '0,1×'], [0, '1×'], [1, '10×'], [2, '100×'], [3, '1.000×']]],
      lijnen: [[[[0, 0], [6, 0]], '#10213f', 2, '6 5'], ...[['cs', '#2aa7e8', 3], ['am', '#c92a1b', 3], ['pu', '#8a4fe0', 3], ['alles', '#e2570a', 4.5]].map(([k, kleur, dik]) => [r.map((q, j) => [j / 100, lg(q[k])]), kleur, dik])],
      extra: (X, Y) => `<text x="${X(0) + 6}" y="${Y(0) + 18}" style="font-size:14px;font-weight:600">het uranium zelf</text>` + stip(X(i / 100), Y(Math.max(-2, lg(nu.alles)))) });
    $('tox-tekst').textContent = `${nu.alles >= 1 ? `Na ${net(nu.t)} jaar nog ${getal(nu.alles, nu.alles < 10 ? 1 : 0)} keer zo giftig als het uranium.` : `Na ${net(nu.t)} jaar minder giftig dan het uranium.`} De grens wordt na ongeveer ${net(kruis.t)} jaar gepasseerd.`;
    for (const k of $('toxkeus').children) k.setAttribute('aria-pressed', k.dataset.v === soort);
  }
  $('toxkeus').addEventListener('click', e => { const k = e.target.closest('button'); if (k) { soort = k.dataset.v; teken(); } });
  volg($('tox'), ['toxt'], teken);
})();
