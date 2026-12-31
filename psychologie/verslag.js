/* Veranderblindheid: twee plaatjes wisselen elkaar af met een grijs beeld ertussen. Zoek wat er verandert.
   Twee wisselingen per seconde, dus onder de grens van drie flitsen per seconde. */
(function () {
  'use strict';
  const { $, nl, zet, vak, rond, lijn, INKT, ANDER, noteer } = T;
  const B = 640, H = 380;
  // elke ronde: wat er verandert en waar (x, y, breedte, hoogte)
  const RONDE = [
    { wat: 'De gordijnroede was afwisselend kort en lang.', plek: [56, 34, 230, 34] },
    { wat: 'De onderste plank van de kast schoof op en neer.', plek: [446, 226, 166, 66] },
    { wat: 'Het schilderij hing afwisselend hoger en lager.', plek: [316, 40, 100, 120] }
  ];
  let ronde = 0, beeld = 0, loopt = false, begin = 0, al = 0, klok = 0, gevonden = false, tussen = true; const tijden = [];
  function kamer(r, twee) {
    const anders = k => r === k && twee, P = 'stroke="#16303a" stroke-width="2"';
    let s = vak(0, 0, B, H, '#dfe7dc') + vak(0, 300, B, 80, '#c9ab86') + vak(0, 294, B, 7, '#8f7658');
    s += vak(78, 62, 170, 130, '#a7d3ea', 3, P) + lijn(163, 62, 163, 192, INKT, 2) + lijn(78, 127, 248, 127, INKT, 2); // raam
    s += `<path d="M78 192c30-34 60-22 85-10s55-10 85-22v32z" fill="#7fae74"/>` + lijn(163, 62, 163, 192, INKT, 2);
    s += vak(anders(0) ? 74 : 60, 44, anders(0) ? 178 : 222, 7, '#6d4c33', 3); // roede
    s += `<path d="M66 50h34c4 60-2 110-10 156H64c6-50 4-100 2-156zM226 50h34c-2 60-4 106 2 156h-26c-8-46-14-96-10-156z" fill="#d98a5b" ${P}/>`;
    const dy = anders(2) ? 22 : 0;
    s += vak(330, 52 + dy, 74, 84, '#f7efd8', 2, P) + `<path d="M341 ${122 + dy}c4-34 14-52 26-52s22 18 26 52z" fill="#8347cf"/>` + rond(367, 78 + dy, 10, '#f0b02a'); // schilderij
    s += vak(452, 70, 150, 226, '#a97c50', 3, P); // kast
    const plank = anders(1) ? 246 : 262, vloeren = [124, 180, plank];
    vloeren.forEach(y => { s += vak(458, y, 138, 6, '#6d4c33'); });
    const boek = (x, y, b, h, k) => vak(x, y - h, b, h, k, 1, 'stroke="#16303a" stroke-width="1.2"');
    [[462, 11, 40, '#c9342b'], [474, 9, 34, '#2f6fde'], [484, 14, 42, '#f0b02a'], [499, 10, 36, '#23894f'], [530, 12, 38, '#16303a'], [543, 9, 42, '#ff9fb2'], [553, 12, 32, '#57b3a6'], [574, 14, 40, '#8347cf']].forEach(([x, b, h, k]) => { s += boek(x, 124, b, h, k); });
    [[462, 14, 40, '#57b3a6'], [478, 10, 44, '#8347cf'], [489, 9, 34, '#c9342b'], [520, 12, 42, '#2f6fde'], [533, 12, 36, '#f0b02a'], [560, 10, 44, '#23894f'], [571, 12, 38, '#d98a5b']].forEach(([x, b, h, k]) => { s += boek(x, 180, b, h, k); });
    [[464, 14, 34, '#16303a'], [479, 9, 40, '#ff9fb2'], [489, 13, 36, '#2f6fde'], [540, 12, 40, '#c9342b'], [553, 14, 34, '#f0b02a']].forEach(([x, b, h, k]) => { s += boek(x, plank, b, h, k); });
    s += `<path d="M104 330l-8 34M206 330l8 34" stroke="#16303a" stroke-width="6" stroke-linecap="round"/>` + vak(84, 236, 142, 62, '#57b3a6', 16, P) + vak(74, 284, 162, 48, '#6fc7ba', 14, P); // stoel
    s += `<path d="M300 296c-20-40-34-60-40-92 22 20 32 46 42 72 2-40 6-70 22-96 6 34-4 66-14 98 14-24 26-40 48-52-6 30-26 50-46 70z" fill="#23894f" ${P}/><path d="M282 292h52l-7 48h-38z" fill="#c9342b" ${P}/>`; // plant
    s += `<ellipse cx="430" cy="346" rx="120" ry="20" fill="#ff9fb2" ${P}/>`; // kleed
    return s;
  }
  const plaat = zet('kamerplaat', b => {
    const h = b * H / B, r = RONDE[Math.min(ronde, 2)], p = r.plek;
    const s = beeld === 2 ? vak(0, 0, B, H, '#b9bfae') : kamer(ronde, beeld === 1) + (gevonden ? `<rect x="${p[0]}" y="${p[1]}" width="${p[2]}" height="${p[3]}" rx="10" fill="none" stroke="#2f6fde" stroke-width="6"/>` : '');
    return { h, s: `<g transform="scale(${b / B})">${s}</g>` };
  });
  const zeg = $('kamer-tekst'), start = $('kamer-start'), geef = $('kamer-geef'), svg = $('kamerplaat');
  let kant = 0;
  function tik() {
    if (!loopt) return;
    if (tussen && beeld !== 2) { kant = beeld; beeld = 2; plaat(); klok = setTimeout(tik, 100); }
    else { beeld = tussen ? 1 - kant : 1 - (beeld === 2 ? kant : beeld); plaat(); klok = setTimeout(tik, tussen ? 400 : 500); }
  }
  function begint() { gevonden = false; loopt = true; beeld = 0; begin = performance.now() - al; al = 0; start.hidden = true; geef.hidden = false; clearTimeout(klok); klok = setTimeout(tik, 500); zeg.textContent = 'Tik op de plek die verandert.'; plaat(); }
  function einde(zelf) {
    const t = (performance.now() - begin) / 1000; gevonden = true; geef.hidden = true; start.hidden = false;
    if (zelf && tussen) { tijden.push(t); noteer('kamer', { t: Math.max(...tijden), n: tijden.length }); }
    zeg.textContent = `${zelf ? `Gevonden na ${nl(t, 1)} seconden.` : 'Hier zat het.'} ${RONDE[ronde].wat}` + (tussen ? ' Nu je weet waar het zit, zie je het meteen.' : ' Zonder grijs beeld springt de beweging er vanzelf uit.');
    start.textContent = ronde < 2 ? 'Volgende kamer' : 'Begin opnieuw';
  }
  start.addEventListener('click', () => { if (gevonden) ronde = (ronde + 1) % 3; begint(); });
  geef.addEventListener('click', () => einde(false));
  svg.addEventListener('click', e => {
    if (!loopt || gevonden) return;
    const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * B, y = (e.clientY - r.top) / r.height * H, p = RONDE[ronde].plek;
    if (x > p[0] - 12 && x < p[0] + p[2] + 12 && y > p[1] - 12 && y < p[1] + p[3] + 12) einde(true); else zeg.textContent = 'Daar verandert niets. Zoek verder.';
  });
  $('kamer-tussen').addEventListener('click', e => { tussen = !tussen; e.target.setAttribute('aria-pressed', !tussen); if (beeld === 2) beeld = kant; plaat(); });
  // buiten beeld staat het stil
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && gevonden && !loopt) { loopt = true; tik(); } if (!e.isIntersecting && loopt) { loopt = false; clearTimeout(klok); beeld = beeld === 2 ? 0 : beeld; if (!gevonden) { al = performance.now() - begin; start.hidden = false; geef.hidden = true; start.textContent = 'Zoek verder'; } plaat(); } })).observe(svg);
})();
