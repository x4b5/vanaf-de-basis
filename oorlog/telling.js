/* De kop: elk conflict een hokje, van 1989 tot en met 2025. Cijfers van UCDP, via Our World in Data. */
(function () {
  'use strict';
  const { $, K, nl, vak, woord, MIDDEN, maat, bij, keuzes, legenda, w } = window.Teken;
  const BINNEN = [39,47,51,50,44,49,40,39,38,38,38,38,36,32,31,33,33,33,35,38,37,31,36,32,38,45,53,52,53,50,55,54,52,53,57,55,57];
  const TUSSEN = [2,2,2,1,0,1,1,2,1,2,2,2,2,1,2,0,0,0,0,1,0,0,1,1,1,1,1,2,1,2,2,3,2,3,2,4,8];
  const D_BINNEN = [54799,79211,48466,53385,44954,38481,36656,28812,40262,39091,33336,28449,22178,20945,15101,19716,12437,20287,19381,28832,36006,21652,25607,73788,93464,115956,104416,90639,71986,54926,52374,72491,199594,185302,62503,52178,56203];
  const D_TUSSEN = [868,1086,21889,25,0,42,99,91,127,1147,48126,50225,1445,212,8164,0,0,0,0,35,0,0,29,367,31,49,63,125,151,240,302,648,222,99679,76414,102860,97440];
  const BIJ = { 1989: 'De Koude Oorlog loopt af.', 1991: 'In dit jaar valt de Golfoorlog, na de Iraakse inval in Koeweit.', 1994: 'De genocide in Rwanda zit hier niet in. Daar werden volgens dezelfde onderzoekers ruim 768.000 ongewapende mensen vermoord, en dat telt als eenzijdig geweld.', 1999: 'Ethiopië en Eritrea vechten om een grensstreek.', 2005: 'Het rustigste jaar van deze reeks, gemeten in doden.', 2014: 'De meeste doden vielen in de oorlog in Syrië.', 2021: 'De meeste doden vielen in de oorlog om Tigray, in Ethiopië.', 2022: 'Rusland valt heel Oekraïne binnen, en in Ethiopië gaat de oorlog om Tigray door.', 2025: 'Nog nooit sinds 1946 telden onderzoekers zoveel conflicten, ook niet tussen landen.' };
  let soort = 'aantal';
  const N = BINNEN.length, svg = $('telling-svg');
  function teken() {
    const b = maat(svg, b => b < 700 ? 200 : 270); if (!b) return;
    const smal = b < 700, per = smal ? 2 : 3, L = 10, stap = (b - 2 * L) / N, m = Math.min((stap - (smal ? 1.6 : 4)) / per, 218 / Math.ceil(66 / per)), jr = w('jaar'), H = smal ? 200 : 270, y0 = H - 30;
    let s = '';
    for (let i = 0; i < N; i++) {
      const a = soort === 'aantal' ? BINNEN[i] : Math.round(D_BINNEN[i] / 5000), c = soort === 'aantal' ? TUSSEN[i] : Math.round((D_BINNEN[i] + D_TUSSEN[i]) / 5000) - a, x = L + i * stap + (stap - m * per) / 2;
      if (1989 + i === jr) s += vak(L + i * stap, 0, stap, H, K.geel);
      for (let n = 0; n < a + c; n++) s += vak(x + n % per * m, y0 - (Math.floor(n / per) + 1) * m, m - (smal ? .7 : 1.3), m - (smal ? .7 : 1.3), n < a ? '#6b7d84' : K.rood);
    }
    [1990, 2000, 2010, 2020].forEach(j => { s += woord(L + (j - 1989 + .5) * stap, H - 10, j, 14, MIDDEN); });
    svg.innerHTML = s;
    const i = jr - 1989, t = BINNEN[i] + TUSSEN[i], d = D_BINNEN[i] + D_TUSSEN[i];
    $('o-jaar').textContent = jr;
    $('jaar-tekst').textContent = `${t} conflicten, waarvan ${TUSSEN[i]} tussen landen. Ongeveer ${nl(Math.round(d / 1000) * 1000)} doden door gevechten. ${BIJ[jr] || ''}`;
  }
  keuzes($('telling-soort'), [{ id: 'aantal', naam: 'Aantal conflicten' }, { id: 'doden', naam: 'Aantal doden' }], 'aantal', id => { soort = id; uitleg(); teken(); });
  const uitleg = () => legenda($('telling-legenda'), [['#6b7d84', 'binnen een land'], [K.rood, 'tussen landen'], ['#fff', soort === 'aantal' ? '1 hokje is 1 conflict' : '1 hokje is 5.000 doden']]);
  uitleg(); $('jaar').addEventListener('input', teken);
  svg.addEventListener('pointerdown', e => { const r = svg.getBoundingClientRect(); $('jaar').value = 1989 + Math.min(N - 1, Math.max(0, Math.floor((e.clientX - r.left - 10) / (r.width - 20) * N))); teken(); });
  bij(teken);
})();
