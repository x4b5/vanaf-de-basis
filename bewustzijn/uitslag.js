/* Wat de lezer over zichzelf heeft gemeten, bij elkaar. */
(function () {
  'use strict';
  const { $, getal } = window.Teken, M = window.Model;
  const R = [
    ['stippen', 'De gele stippen', '#begin', v => `Minstens één stip weg gedurende ${v} procent van de tijd.`],
    ['kubus', 'De kubus', '#kubus', v => `Sprong ${v} keer om in een minuut.`],
    ['grens', 'Het cijfer', '#grens', v => { const h = M.helft([17, 33, 50, 67, 83, 100], v.gezien); return h ? `Jouw grens lag rond ${Math.round(h)} milliseconden.` : 'Er kwam geen duidelijke grens uit.'; }],
    ['kamer', 'De kamer', '#kamer', v => `${getal(v[0], 1)} seconden zoeken met leeg beeld, ${getal(v[1], 1)} zonder.`],
    ['wie', 'De stip die je volgt', '#wie', v => { const i = v.findIndex(x => x < .5); return i < 0 ? 'Bleef bij elke vertraging van jou.' : `Voelde niet meer als van jou vanaf ${[0, 80, 160, 240, 360, 500][i]} milliseconden.`; }],
    ['tennis', 'De scans', '#tennis', v => `${v} van de 6 patiënten goed gelezen.`],
    ['slot', 'Hoe zeker is het?', '#vast', v => `${v} van de 6 uitspraken goed ingeschat.`]
  ];
  const toon = () => { $('uitslag').innerHTML = R.map(([k, n, a, f]) => { const v = window.Bewaar.get(k); return `<li><b><a href="${a}">${n}</a></b><span${v === undefined ? ' class="leeg"' : ''}>${v === undefined ? 'Nog niet gedaan' : f(v)}</span></li>`; }).join(''); };
  addEventListener('gemeten', toon); toon(); $('wis').addEventListener('click', () => window.Bewaar.wis());
})();
