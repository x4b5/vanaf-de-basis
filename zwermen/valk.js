/* De golf door de zwerm en het spel met de gele spreeuw. */
(function () {
  'use strict';
  const { $, T, K, nl, f1, doek, bij, hemel, zwerm, een, tekst, vogelpad, maat, woord, keuzes, w, zeg } = window.Teken, M = window.Zwermmodel;

  /* ---- golf: elke vogel kantelt zodra zijn buur het doet ---- */
  let rijen = 1, tijd = 0; const TRAAG = 25; // vijfentwintig keer vertraagd
  const vaart = () => M.golf(w('reactie') / 1000, w('ruimte'), rijen);
  const golf = doek('golf', { hoog: b => b > 700 ? 230 : 210, stap() { tijd += 1 / 60 / TRAAG; }, teken(c, b, h) {
    hemel(c, b, h); const m = b > 700 ? 34 : 20, a = w('ruimte'), px = m, kol = Math.ceil(b / px) + 1, r = 5, ry = (h - 50) / r, per = kol * a / vaart() + .35, t = tijd % per; c.fillStyle = T;
    for (let i = 0; i < kol; i++) for (let j = 0; j < r; j++) { const blok = Math.floor(i / rijen), dt = t - blok * rijen * a / vaart(), kant = dt > 0 && dt < .28 ? Math.sin(dt / .28 * Math.PI) : 0, x = (i + (j % 2) * .5) * px, y = 46 + (j + .35) * ry, s = Math.min(px * .52, 13); // van opzij: een smalle streep, gekanteld: het hele vleugelvlak
      c.beginPath(); c.ellipse(x, y, s * .72, s * .17, 0, 0, 7); c.fill(); const v = .16 + .95 * kant; c.beginPath(); c.moveTo(x + s * .35, y); c.lineTo(x - s * .5, y - s * v); c.lineTo(x - s * .15, y); c.lineTo(x - s * .5, y + s * v); c.closePath(); c.fill(); }
    tekst(c, 14, 26, b > 700 ? `De golf loopt van links naar rechts, ${TRAAG} keer vertraagd` : `Van links naar rechts, ${TRAAG} keer vertraagd`, b > 700 ? 15 : 13.5);
  } });
  function snel() {
    $('o-reactie').textContent = w('reactie') + ' duizendste seconde'; $('o-ruimte').textContent = nl(w('ruimte'), 1) + ' meter'; const v = vaart(); $('golf-getal').textContent = nl(v) + ' meter per seconde';
    zeg('golf-tekst', v > 42 ? 'Zo snel is het in geen enkele zwerm gemeten.' : v >= 20 ? 'Dit valt in het bereik van een gemeten bocht. De boodschap haalt de vogels zelf ruim in.' : v > 12 ? 'De golf gaat harder dan de vogels vliegen. Zulke snelheden zijn gemeten bij golven na een aanval.' : v >= 7 ? 'De golf gaat nu ongeveer even snel als de vogels zelf.' : 'De golf gaat langzamer dan de vogels vliegen. Dat is een trage boodschap, maar ook die is wel eens gemeten.');
    const svg = $('golf-schaal'), b = maat(svg, 190); if (!b) return; const l = 14, X = q => l + Math.min(q, 60) / 60 * (b - 2 * l), rij = [['spreeuwen vliegen', 7, 12, '#7d86ad'], ['golf na een aanval', 3.7, 25.2, K.afstand], ['bocht', 20, 40, K.richting]];
    svg.innerHTML = `<rect width="${b}" height="190" fill="#eef1fa"/>` + [0, 20, 40, 60].map(q => `<path d="M${f1(X(q))} 12V160" stroke="#c6cce2" stroke-width="1.5"/>` + woord(X(q), 180, q, 14, `text-anchor="${q ? q === 60 ? 'end' : 'middle' : 'start'}"`)).join('') + rij.map(([n, a, e, kl], i) => `<rect x="${f1(X(a))}" y="${34 + i * 44}" width="${f1(X(e) - X(a))}" height="16" rx="8" fill="${kl}"/>` ).join('') + `<path d="M${f1(X(v))} 8V160" stroke="${T}" stroke-width="4"/><circle cx="${f1(X(v))}" cy="10" r="7" fill="var(--fel)" stroke="${T}" stroke-width="2.5"/>` + rij.map(([n, a], i) => woord(X(a) + 2, 28 + i * 44, n, 14.5, 'class="vet" paint-order="stroke" stroke="#eef1fa" stroke-width="5" stroke-linejoin="round"')).join('');
  }
  ['reactie', 'ruimte'].forEach(id => $(id).addEventListener('input', () => { snel(); golf.teken(); }));
  keuzes($('golf-rijen'), [['1', 'De naaste rij'], ['2', 'Twee rijen'], ['3', 'Drie rijen']], '1', id => { rijen = Number(id); snel(); golf.teken(); }); bij(snel);

  /* ---- volg de gele spreeuw ---- */
  let z, k = 8, n = 1, fase = 'klaar', tel = 0, doel = 0, tik = null, zaad = 11; const best = {};
  const maak = (b, h) => { k = b > 700 ? 9 : 7; z = M.zwerm(n, b / k, h / k, zaad); z.rand = true; z.st.nest = .5; for (let i = 0; i < 100; i++) M.stap(z); doel = Math.floor(n * .5); fase = 'klaar'; tik = null; };
  const spel = doek('spel', { hoog: b => b > 700 ? 400 : 340, maat: maak, stap() {
    if (fase === 'kijk' || fase === 'volg') { M.stap(z); tel++; if (fase === 'kijk' && tel > 110) { fase = 'volg'; zeg('spel-tekst', 'Nu is hij net zo donker als de rest. Blijf kijken.'); } if (tel > 400) { fase = 'wijs'; zeg('spel-tekst', 'Stop. Tik aan waar jouw spreeuw is.'); } }
  }, teken(c, b, h) {
    hemel(c, b, h); if (!z) return; zwerm(c, z, k, 0, 0, 8); const x = z.x[doel] * k, y = z.y[doel] * k, q = Math.hypot(z.u[doel], z.v[doel]) || 1;
    if (fase === 'klaar' || fase === 'kijk' || fase === 'uit') { c.beginPath(); c.arc(x, y, 17, 0, 7); c.lineWidth = 3; c.strokeStyle = K.valk; c.stroke(); een(c, x, y, z.u[doel] / q, z.v[doel] / q, 10, K.geel); }
    if (fase === 'uit' && tik) { c.beginPath(); c.moveTo(tik[0], tik[1]); c.lineTo(x, y); c.setLineDash([5, 6]); c.stroke(); c.setLineDash([]); c.beginPath(); c.moveTo(tik[0] - 9, tik[1] - 9); c.lineTo(tik[0] + 9, tik[1] + 9); c.moveTo(tik[0] + 9, tik[1] - 9); c.lineTo(tik[0] - 9, tik[1] + 9); c.lineWidth = 5; c.stroke(); }
  } });
  spel.el.addEventListener('click', e => { if (fase !== 'wijs') return; const r = spel.el.getBoundingClientRect(); tik = [e.clientX - r.left, e.clientY - r.top]; const mis = Math.hypot(tik[0] / k - z.x[doel], tik[1] / k - z.y[doel]); fase = 'uit'; (best[n] = best[n] || []).push(mis); spel.teken(); zeg('spel-tekst', (mis < 1.3 ? 'Raak. ' : `Mis, ${nl(mis, mis < 10 ? 1 : 0)} lichaamslengtes ernaast. `) + (n < 40 ? 'Probeer nu een grotere zwerm.' : mis < 1.3 ? 'Knap, of een beetje geluk. Probeer het nog eens.' : 'Zodra vogels elkaar kruisen, raak je de jouwe kwijt.')); stand(); });
  const stand = () => { $('spel-stand').innerHTML = [1, 10, 60, 220].filter(q => best[q]).map(q => `<div class="staaf"><span>${q === 1 ? '1 spreeuw' : q + ' spreeuwen'}, ${best[q].length} keer</span><span><i style="width:${Math.min(100, best[q].reduce((a, c) => a + c, 0) / best[q].length * 4)}%;background:${K.valk}"></i><em>${nl(best[q].reduce((a, c) => a + c, 0) / best[q].length, 1)} ernaast</em></span></div>`).join(''); };
  const kies = keuzes($('spel-aantal'), [['1', '1'], ['10', '10'], ['60', '60'], ['220', '220']], '1', id => { n = Number(id); zaad++; maak(spel.b, spel.h); spel.teken(); zeg('spel-tekst', 'Onthoud de gele spreeuw en druk op start.'); });
  $('spel-start').addEventListener('click', () => { zaad++; maak(spel.b, spel.h); tel = 0; fase = 'kijk'; spel.start(); zeg('spel-tekst', 'Volg de gele spreeuw. Zo meteen verliest hij zijn kleur.'); }); kies('1');
})();
