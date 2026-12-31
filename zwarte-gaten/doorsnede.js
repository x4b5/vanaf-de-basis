/* Doorsnede van een zwart gat met schijf en stralen. De binnenste maten zijn op schaal: horizon 1, lichtring 1,5, laatste stabiele baan 3. */
(function () {
  'use strict';
  const { $, nu, bij, INKT, LICHT, GEEL, ROZE, BLAUW, GROEN, RASTER, C, lengte, doek, pad, rond, tekst, opnieuw, PAPIER, LIJN, stippen, korrel } = window.Gat, { bordje } = window.Helder, el = $('p-snee');
  const DEEL = [
    ['Horizon', g => `De grens waarachter niets meer terugkomt. Er is daar geen oppervlak dat je kunt aanraken, alleen een grens. Doorsnede ${lengte(2 * g.rs)}.`],
    ['Singulariteit', () => 'Volgens de vergelijkingen eindigt alles hier, bij een oneindige kromming. De meeste natuurkundigen lezen dat als een teken dat de theorie hier ophoudt.'],
    ['Lichtring', g => `Hier, op ${lengte(1.5 * g.rs)} van het midden, kan licht een rondje draaien. Het evenwicht is wankel: na een paar rondes valt het naar binnen of ontsnapt het.`],
    ['Laatste stabiele baan', g => `Op ${lengte(3 * g.rs)} van het midden. Gas dat hier voorbij zakt, valt binnen één ronde naar binnen. Bij een draaiend gat ligt deze grens dichterbij.`],
    ['Gasschijf', g => `Gas dat naar binnen spiraalt, wrijft en wordt heet. ${g.zonnen < 100 ? 'Bij een licht gat loopt dat op tot miljoenen graden en straalt de schijf röntgenlicht uit. Gaia BH1 zelf heeft bijna geen schijf: het krijgt nauwelijks gas.' : g.zonnen < 1e8 ? 'Sagittarius A* krijgt weinig gas. De schijf is er ijl en opgeblazen en geeft weinig licht.' : 'Bij M87* is het gas ijl en miljarden graden heet. De telescopen zien het in radiogolven.'}`],
    ['Gasstraal', g => `Magneetvelden slingeren een deel van het gas naar buiten, bijna met de lichtsnelheid. ${g.zonnen > 1e8 ? 'De straal van M87* is duizenden lichtjaren lang.' : 'Niet elk zwart gat heeft er een. Bij M87* is hij duizenden lichtjaren lang.'}`]];
  let aan = 0;
  function teken() {
    const smal = el.clientWidth < 640, h = smal ? 400 : 520, b = doek(el, h), x = b / 2, y = h / 2, s = smal ? 34 : Math.min(74, b / 15), op = i => aan === i;
    let t = pad(Array.from({ length: 40 }, (_, i) => `M${x + (i - 20) * s} 0V${h}M0 ${y + (i - 20) * s}H${b}`).join(''), 'none', 1, LIJN) + stippen(x, y, 1.2 * s, 4.6 * s, '#a9bcff');
    t += [-1, 1].map(k => `<linearGradient id="heet${k}" x1="${k < 0 ? 1 : 0}" x2="${k < 0 ? 0 : 1}"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#ffd257"/><stop offset="1" stop-color="#ff8a00"/></linearGradient>`).join('');
    [-1, 1].forEach(k => { // stralen, van smal naar breed
      t += pad(`M${x - 0.42 * s} ${y + k * 0.95 * s}C${x - 0.7 * s} ${y + k * 2 * s} ${x - 1.1 * s} ${y + k * 3 * s} ${x - 1.5 * s} ${k < 0 ? -10 : h + 10}H${x + 1.5 * s}C${x + 1.1 * s} ${y + k * 3 * s} ${x + 0.7 * s} ${y + k * 2 * s} ${x + 0.42 * s} ${y + k * 0.95 * s}Z`, '#d3c2ff', op(5) ? 4 : 0) + stippen(x, y + k * 1.1 * s, 0, 5.6 * s, '#a98bff', 6, 0.6, (px, py) => (py - y) * k > s && Math.abs(px - x) < 0.3 * s + 0.24 * Math.abs(py - y) - 0.1 * s) + pad(`M${x - 0.16 * s} ${y + k * 1.02 * s}L${x - 0.5 * s} ${k < 0 ? -10 : h + 10}H${x + 0.5 * s}L${x + 0.16 * s} ${y + k * 1.02 * s}Z`, '#a98bff');
      const X = q => x + k * q * s, ver = b / 2 / s + 1; const wig = (a, e, k1, d0) => pad(`M${X(a)} ${y}C${X(a + 0.7)} ${y - d0 * s} ${X(e - 1)} ${y - d0 * 2.1 * s} ${X(e)} ${y - d0 * 2.6 * s}V${y + d0 * 2.6 * s}C${X(e - 1)} ${y + d0 * 2.1 * s} ${X(a + 0.7)} ${y + d0 * s} ${X(a)} ${y}Z`, k1, op(4) && d0 > 0.3 ? 4 : 0);
      t += wig(3, ver, '#ffb24a', 0.34) + wig(3.04, ver, '#ff8a00', 0.2) + wig(3.1, ver, `url(#heet${k})`, 0.12) + pad(`M${X(3)} ${y}C${X(2.3)} ${y - 0.07 * s} ${X(1.6)} ${y - 0.05 * s} ${X(1)} ${y}C${X(1.6)} ${y + 0.05 * s} ${X(2.3)} ${y + 0.07 * s} ${X(3)} ${y}Z`, '#ff8a00');
    });
    t += rond(x, y, 3 * s, 'none', 10, PAPIER, 'opacity=".8"') + rond(x, y, 3 * s, 'none', op(3) ? 7 : 4.5, GROEN, 'stroke-dasharray="3 9"') + rond(x, y, 1.5 * s, 'none', op(2) ? 8 : 4.5, LICHT);
    t += rond(x, y, s, INKT, op(0) ? 6 : 0, ROZE); // open gesneden: een taartpunt laat de binnenkant zien
    t += pad(`M${x} ${y}L${x - s * 0.94 * Math.sin(0.75)} ${y - s * 0.94 * Math.cos(0.75)}A${s * 0.94} ${s * 0.94} 0 0 1 ${x + s * 0.94 * Math.sin(0.75)} ${y - s * 0.94 * Math.cos(0.75)}Z`, '#5b6df0') + [0.35, 0.62].map(q => pad(`M${x - s * q * Math.sin(0.75)} ${y - s * q * Math.cos(0.75)}A${s * q} ${s * q} 0 0 1 ${x + s * q * Math.sin(0.75)} ${y - s * q * Math.cos(0.75)}`, 'none', 2, '#aab8ff')).join('') + [-0.5, 0, 0.5].map(a => { const q = 0.8 * s, e = 0.3 * s, S = Math.sin(a), K = Math.cos(a); return pad(`M${x + S * q} ${y - K * q}L${x + S * e} ${y - K * e}`, 'none', 3, '#fff'); }).join('') + rond(x, y, op(1) ? 9 : 6, ROZE, 2.5, PAPIER) + korrel(b, h);
    const P = smal ? [[x - 1.7 * s, 26], [x + 1.7 * s, 26], [26, y - 3 * s], [b - 26, y - 3 * s], [26, y + 2.6 * s], [b - 26, y + 3.8 * s]] : [[x - 4.4 * s, 60], [x + 4.4 * s, 60], [x - 5.2 * s, y - 1.75 * s], [x + 5.2 * s, y - 1.75 * s], [x - 5.2 * s, y + 2.2 * s], [x + 4.4 * s, h - 60]], q = Math.SQRT1_2;
    const N = [[x - s * 0.86, y - s * 0.5], [x, y], [x - 1.5 * s * 0.9, y - 1.5 * s * 0.43], [x + 3 * s * 0.966, y - 3 * s * 0.259], [x - 4.6 * s, y + 0.4 * s], [x + 0.75 * s, y + 2.7 * s]];
    t += DEEL.map(([n], i) => bordje({ x: P[i][0], y: P[i][1], n: i + 1, naam: smal ? '' : n, naar: N[i], maat: 16, aan: op(i), links: !smal && P[i][0] < x })).join('');
    el.innerHTML = t; $('snee-lijst').innerHTML = DEEL.map(([n], i) => `<button type="button" data-cijfer="${i + 1}" aria-pressed="${op(i)}"><b>${i + 1}</b>${n}</button>`).join(''); $('snee-tekst').textContent = DEEL[aan][1](nu());
  }
  const klik = e => { const c = e.target.closest('[data-cijfer]'); if (!c) return; aan = +c.dataset.cijfer - 1; teken(); if (c.tagName === 'BUTTON') $('snee-lijst').children[aan].focus(); };
  el.addEventListener('click', klik); $('snee-lijst').addEventListener('click', klik); bij(teken); opnieuw(teken);

  /* verdieping: een draaiend gat (Kerr). Formules van Bardeen, Press en Teukolsky, 1972; hier in halve horizonstralen (GM/c²) */
  function kerr(a) { const z1 = 1 + Math.cbrt(1 - a * a) * (Math.cbrt(1 + a) + Math.cbrt(1 - a)), z2 = Math.sqrt(3 * a * a + z1 * z1), r = 3 + z2 - Math.sqrt((3 - z1) * (3 + z1 + 2 * z2)); return { horizon: 1 + Math.sqrt(1 - a * a), isco: r, winst: 1 - Math.sqrt(1 - 2 / (3 * r)) }; }
  function draai() {
    const a = +$('kerr').value, k = kerr(a), g = nu(), d = window.Gat; $('o-kerr').textContent = d.getal(a, 3);
    const E = $('p-kerr'), b = doek(E, 250), s = Math.min(b / 14, 17), x = b / 2, y = 125; E.innerHTML = rond(x, y, k.isco * s, '#ffe3b0', 3, LICHT) + pad(`M${x - 2 * s} ${y}A${2 * s} ${k.horizon * s} 0 0 1 ${x + 2 * s} ${y}A${2 * s} ${k.horizon * s} 0 0 1 ${x - 2 * s} ${y}Z`, '#c9b8ff', 2, '#7a5cf0') + rond(x, y, k.horizon * s, INKT) + (a > 0.02 ? pad(`M${x - 0.6 * s} ${y + 0.25 * s}Q${x} ${y + (0.25 + 0.5 * a) * s} ${x + 0.6 * s} ${y + 0.25 * s}l-7 -2m7 2l-2 8`, 'none', 3, '#fff') : '');
    $('kerr-tekst').textContent = `De horizon ligt op ${d.rondaf(k.horizon / 2, 3)} en de laatste stabiele baan op ${d.rondaf(k.isco / 2, 3)} horizonstralen van een stilstaand gat. Gas dat tot daar naar binnen zakt, geeft ${d.rondaf(k.winst * 100, 3)} procent van zijn massa af als straling.`;
  }
  $('kerr').addEventListener('input', draai); draai(); opnieuw(draai); window.Kerr = kerr;
})();
