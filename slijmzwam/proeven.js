/* De kleinere proefjes: de buis, zwerven of stromen, twee routes, de val, wennen, vooruitlopen, de kringloop, de koppen en de lat. */
(function () {
  'use strict';
  const S = window.Slijm, { $, T, K, nl, pad, vlek, vak, rond, woord, omrand, maat, bij, w, keuzes, rustig, loop, f1 } = window.Teken, { bordje } = window.Helder;

  /* ---- een buis van binnen ---- */
  (function () {
    const svg = $('buis-svg'), DEEL = [['Slijmlaag', 'Een laagje slijm om de hele cel heen. Hij glijdt eroverheen en laat het achter waar hij geweest is. Verderop op deze pagina lees je dat hij aan dit slijm merkt waar hij al was.'], ['Wand', 'Stevige gel met dezelfde eiwitten die jouw spieren laten samentrekken. De wand knijpt ongeveer elke één tot twee minuten.'], ['Stromend binnenste', 'Vloeibaar. Door het knijpen klotst het heen en weer, met uitschieters tot een millimeter per seconde. Voedsel en signalen reizen mee.'], ['Celkernen', 'In elke kern zit het hele DNA. Een grote slijmzwam heeft er miljoenen, zonder schotten ertussen. Ze delen zich allemaal tegelijk, ongeveer elke tien uur.']];
    let aan = 0; const r = S.gooi(12), kern = Array.from({ length: 34 }, () => [r(), r() * 2 - 1, r()]);
    $('buis-lijst').innerHTML = DEEL.map(([n], i) => `<button type="button" data-n="${i}"><b>${i + 1}</b>${n}</button>`).join('');
    const zet = i => { aan = i; [...$('buis-lijst').children].forEach((k, j) => k.setAttribute('aria-pressed', j === i)); $('buis-tekst').textContent = DEEL[i][1]; teken(0); };
    function teken(t) {
      const b = maat(svg, 330); if (!b) return; const M = 168, smal = b < 560, f = t / 1000 * .9, R = x => 82 * (1 + (rustig ? .06 : .13) * Math.sin(x / 95 - f)); let bo = '', on = '', bi = '', io = '';
      for (let x = -10; x <= b + 10; x += 12) { const q = R(x), z = q * .7; bo += `${bo ? 'L' : 'M'}${f1(x)} ${f1(M - q)}`; on = `L${f1(x)} ${f1(M + q)}` + on; bi += `${bi ? 'L' : 'M'}${f1(x)} ${f1(M - z)}`; io = `L${f1(x)} ${f1(M + z)}` + io; }
      let s = vak(0, 0, b, 330, K.agar) + vlek(bo + on + 'Z', K.spoor, `stroke="${K.spoor}" stroke-width="26" stroke-linejoin="round"`) + vlek(bo + on + 'Z', K.rand) + vlek(bi + io + 'Z', K.slijm);
      kern.forEach(([a, y, g]) => { const x0 = a * (b + 120) - 60, x = x0 + (1 - y * y) * 62 * Math.sin(f * .5), z = R(x) * .6; s += rond(x, M + y * z, 6 + g * 2, '#6b4aa8', 1.5, T) + rond(x - 1.5, M + y * z - 1.5, 2, '#b9a2e6'); });
      const pijl = Math.cos(f * .5) >= 0 ? 1 : -1, px = b * .5; if (!rustig) s += pad(`M${px - 34 * pijl} ${M}H${px + 34 * pijl}m${-13 * pijl} -11l${13 * pijl} 11l${-13 * pijl} 11`, 'none', 5, '#fff');
      const L = [[.12, 34, .2, M - R(b * .2) - 8], [.36, 300, .42, M + R(b * .42) * .85], [.62, 34, .56, M - 24], [.83, 300, .8, M + 20]];
      s += L.map(([x, y, nx, ny], i) => bordje({ x: Math.max(20, b * x), y, n: i + 1, naam: smal ? '' : DEEL[i][0], naar: [b * nx, ny], maat: 16, aan: aan === i, links: false })).join(''); svg.innerHTML = s;
    }
    $('buis-lijst').addEventListener('click', e => { const k = e.target.closest('[data-n]'); if (k) zet(+k.dataset.n); }); svg.addEventListener('click', e => { const k = e.target.closest('[data-cijfer]'); if (k) zet(k.dataset.cijfer - 1); });
    zet(0); let vorig = 0; loop(svg, t => { if (t - vorig > 40) { vorig = t; teken(t); } return !rustig; }); bij(() => teken(0));
  })();

  /* ---- zwerven of stromen ---- */
  const tijd = s => { const e = (v, a, b) => (v >= 9.5 ? nl(v) : nl(v, 1).replace(/,0$/, '')) + ' ' + (nl(v, 1) === '1,0' ? a : b); return s < 1 ? (s < .1 ? nl(s, 2) : nl(s, 1)) + ' seconde' : s < 90 ? e(s, 'seconde', 'seconden') : s < 5400 ? e(s / 60, 'minuut', 'minuten') : s < 129600 ? e(s / 3600, 'uur', 'uur') : s < 3.9e7 ? e(s / 86400, 'dag', 'dagen') : e(s / 3.156e7, 'jaar', 'jaar'); };
  const lengte = L => L < 1e-3 ? nl(L * 1e6) + ' duizendste mm' : L < .0095 ? nl(L * 1e3, 1) + ' mm' : nl(L * 100, L < .1 ? 1 : 0) + ' cm';
  function reis() {
    const L = 1e-5 * Math.pow(30000, w('reis') / 100), a = S.zwerf(L), b = S.stroomtijd(L); $('o-reis').textContent = lengte(L); $('reis-zwerf').textContent = tijd(a); $('reis-stroom').textContent = tijd(b);
    $('reis-tekst').textContent = L < 3e-5 ? 'Zo groot is een gewone cel. Losse moleculen zijn er vanzelf snel genoeg.' : a < 600 ? 'Zwerven gaat nog, maar het duurt al veel langer dan stromen.' : a < 172800 ? 'Zonder stroming zou de ene kant pas na al die tijd merken wat de andere kant proeft.' : 'Zonder stroming zou de ene kant allang verhongerd zijn voordat er iets aankwam.';
  }
  $('reis').addEventListener('input', reis); reis();

  /* ---- twee routes ---- */
  function routes() {
    const L = 1 + w('om') / 100, g = w('streng') / 100, v = w('voor') / 100, rij = S.tweeRoutes(1, L, g, v), [, D1, D2] = rij[rij.length - 1];
    $('o-om').textContent = L === 1 ? 'even lang' : nl(w('om')) + '% langer'; $('o-streng').textContent = g < 1 ? 'slap' : g === 1 ? 'gelijk op' : g < 1.5 ? 'streng' : 'heel streng'; $('o-voor').textContent = v ? nl(v * 100) + '% dikker' : 'geen';
    const beide = D1 > .08 && D2 > .08;
    $('route-tekst').textContent = beide ? (L === 1 && g > 1 ? 'Precies gelijk. Er is niets om te kiezen.' : L === 1 && g < 1 ? 'Een slappe regel houdt beide buizen open. Ze worden zelfs even dik.' : L === 1 ? 'De verhouding tussen de twee buizen blijft zoals die aan het begin was.' : D2 / D1 > .97 && g < 1 ? 'Beide buizen blijven open.' : g < 1 ? 'Een slappe regel houdt beide buizen open. Handig als er een breekt, maar duur in onderhoud.' : 'Het verschil is zo klein dat het heel lang duurt voor er één wint.') : D1 > D2 ? 'De korte route wint. De lange buis is verdwenen.' : 'De buis met de voorsprong wint, hoewel die route niet korter is. De regel beloont hier vooral wat al dik is.';
    const svg = $('route-svg'), b = maat(svg, b => b < 520 ? 500 : 330); if (!b) return; const smal = b < 520, rb = smal ? b : b * .55, gx = smal ? 44 : rb + 48, gy = smal ? 300 : 40, gb = b - gx - 16, gh = smal ? 150 : 230, xl = rb * .12, xr = rb * .88, y = 185;
    const h2 = 60 + (L - 1) * 105, dk = D => D < .02 ? 0 : 34 * Math.pow(D, .5), buis = (d, D) => pad(d, 'none', 38, '#e6def2') + (dk(D) ? pad(d, 'none', dk(D) + 5, K.rand) + pad(d, 'none', dk(D), K.slijm) : '');
    let s = vak(0, 0, b, 520, K.agar) + buis(`M${f1(xl)} ${y}C${f1(xl + rb * .16)} ${f1(y - h2 * 1.33)} ${f1(xr - rb * .16)} ${f1(y - h2 * 1.33)} ${f1(xr)} ${y}`, D2) + buis(`M${f1(xl)} ${y}Q${f1(rb / 2)} ${y + 44} ${f1(xr)} ${y}`, D1);
    [xl, xr].forEach(x => { s += rond(x, y, 24, K.voerL, 5, K.voer); }); s += woord(rb / 2, y + 62, 'korte route', 15, `text-anchor="middle" class="vet" ${omrand}`) + woord(rb / 2, y - h2 - 28 < 16 ? 16 : y - h2 - 28, L === 1 ? 'andere route' : 'lange route', 15, `text-anchor="middle" class="vet" ${omrand}`);
    const X = t => gx + t / 40 * gb, Y = D => gy + gh - Math.min(D, 1.05) / 1.05 * gh, lijn = (k, kl, st) => pad(rij.filter((_, i) => i % 2 === 0).map((r, i) => `${i ? 'L' : 'M'}${f1(X(r[0]))} ${f1(Y(r[k]))}`).join(''), 'none', 4, kl, st);
    s += vak(gx, gy, gb, gh, '#fff', 6) + pad(`M${gx} ${gy}V${gy + gh}H${gx + gb}`, 'none', 2, T) + lijn(2, '#8a6bd1', 'stroke-dasharray="3 8"') + lijn(1, K.rand) + woord(gx, gy - 10, 'dikte van de buis', 14) + woord(gx + gb, gy + gh + 22, 'tijd', 14, 'text-anchor="end"');
    const y1 = Y(D1), y2 = Y(D2), uit = Math.abs(y1 - y2) < 20 ? 11 : 0; s += woord(gx + gb - 6, y1 - 8 - (y1 <= y2 ? uit : 0) + (y1 < gy + 18 ? 24 : 0), 'kort', 14, `text-anchor="end" class="vet" ${omrand}`) + woord(gx + gb - 6, y2 - 8 + (uit ? 24 : 0) + (y2 < gy + 18 ? 24 : 0), L === 1 ? 'ander' : 'lang', 14, `text-anchor="end" class="vet" ${omrand}`); svg.innerHTML = s;
  }
  ['om', 'streng', 'voor'].forEach(i => $(i).addEventListener('input', routes)); bij(routes);

  /* ---- de val ---- */
  (function () {
    const V = S.VAL, svg = $('val-svg'); let bekleed = false, r = S.gooi(21), s = S.valbegin(), loopt = false, tel = null;
    function teken() {
      const b = maat(svg, b => b * V.h / V.b); if (!b) return; const m = b / V.b, P = ([x, y]) => `${f1((x + .5) * m)} ${f1((y + .5) * m)}`; let u = vak(0, 0, b, b, bekleed ? '#d9cdef' : K.agar);
      const d = 'M' + s.pad.map(P).join('L'); if (!bekleed) u += pad(d, 'none', m * 1.5, '#d9cdef');
      u += pad(`M${P([11, 5])}L${P([18, 5])}L${P([18, 15])}L${P([11, 15])}`, 'none', m * .9, K.muur) + pad('M' + s.pad.slice(-60).map(P).join('L'), 'none', m * .62, K.rand) + pad('M' + s.pad.slice(-60).map(P).join('L'), 'none', m * .4, K.slijm);
      u += rond((V.doel[0] + .5) * m, (V.doel[1] + .5) * m, m * 1.2, K.voerL, 4, K.voer) + rond((s.x + .5) * m, (s.y + .5) * m, m * .85, K.slijm, 3, K.rand); const f = Math.max(14, Math.min(16, m * .8)); u += woord((V.doel[0] + .5) * m, (V.doel[1] - 1.5) * m, 'suiker', f, `text-anchor="middle" class="vet" ${omrand}`) + woord(m, (V.start[1] + 3) * m, 'start', f, `class="vet" ${omrand}`); svg.innerHTML = u;
    }
    function zeg() { $('val-tekst').textContent = tel !== null ? `${tel} van de 24 haalden de suiker. In het echte experiment was dat ${bekleed ? '33 procent, dus 8 van de 24.' : '96 procent, dus 23 van de 24.'}` : s.klaar ? `Bij de suiker, na ${s.pad.length} stapjes.` : loopt ? (bekleed ? 'Alles is al slijm. Zijn eigen spoor valt niet meer op.' : 'Waar al slijm ligt, gaat hij liever niet nog eens heen.') : s.pad.length > 2 ? 'De tijd is om. Hij zit nog vast.' : 'De geur van suiker lokt hem recht de val in. Laat hem los.'; }
    const klaar = () => { s = S.valbegin(); loopt = false; tel = null; teken(); zeg(); };
    const start = loop(svg, () => { if (!loopt) return false; for (let i = 0; i < (rustig ? 999 : 3) && loopt; i++) { S.valstap(s, bekleed, r); if (s.klaar || s.pad.length >= S.VALTIJD) loopt = false; } teken(); zeg(); return loopt; });
    keuzes($('val-bodem'), [['schoon', 'Schone bodem'], ['slijm', 'Alles vooraf vol slijm']], 'schoon', id => { bekleed = id === 'slijm'; klaar(); });
    $('val-los').addEventListener('click', () => { klaar(); loopt = true; start(); }); $('val-24').addEventListener('click', () => { klaar(); let k = 0; for (let i = 0; i < 24; i++) { s = S.valrit(bekleed, r); if (s.klaar) k++; } tel = k; teken(); zeg(); }); bij(teken); zeg();
  })();

  /* ---- wennen ---- */
  (function () {
    const NAAM = { schoon: 'schone brug', kinine: 'kinine', cafeine: 'cafeïne' }, KL = { schoon: '#8fae9f', kinine: K.vies, cafeine: K.koffie }; let g, dagen;
    const weg = () => { g = { kinine: 0, cafeine: 0 }; dagen = []; teken(); };
    const stap = s => { if (dagen.length > 9) return; const q = S.brug(g, s); dagen.push([s, q]); g = S.nadag(g, s); teken(); };
    function teken() {
      const n = dagen.length, l = dagen[n - 1], v = [...dagen].reverse().slice(1).find(d => d[0] === (l || [])[0]); let s;
      if (!n) s = 'Dag 1. Achter de brug ligt voedsel. Op welke brug zet je hem?'; else { const u = l[1].wacht + l[1].over; s = `Dag ${n}, ${NAAM[l[0]]}: hij twijfelt ${nl(l[1].wacht, 1)} uur en doet er ${nl(l[1].over, 1)} uur over. `; if (l[0] === 'schoon') s += 'Zo gaat het als er niets vies is.'; else if (!v) s += dagen.some(d => d[0] !== 'schoon' && d[0] !== l[0]) ? 'Aan de andere stof was hij al wat gewend, maar daar heeft hij hier niets aan.' : 'Hij vindt het duidelijk vies. Geef hem morgen dezelfde brug.'; else { const w0 = v[1].wacht + v[1].over; s += u < w0 - .05 ? 'Sneller dan de vorige keer. Hij went eraan.' : u > w0 + .05 ? 'Trager dan de vorige keer. Zonder oefening is hij het weer kwijt.' : 'Even snel als de vorige keer.'; } }
      if (n > 9) s += ' Dit was dag 10.'; $('wen-tekst').textContent = s; [...$('wen-knoppen').children].forEach(k => { k.disabled = n > 9; });
      const svg = $('wen-svg'), b = maat(svg, 290); if (!b) return; const x0 = 46, m = (b - x0 - 10) / 10, Y = u => 240 - u * 34; let t = vak(0, 0, b, 290, '#fff', 0) + [0, 2, 4, 6].map(u => pad(`M${x0} ${Y(u)}H${b - 8}`, 'none', 1, '#d9d3e2') + woord(x0 - 8, Y(u) + 5, u, 14, 'text-anchor="end"')).join('') + woord(x0 - 40, 22, 'uren', 14);
      for (let i = 0; i < 10; i++) { const x = x0 + m * i + m * .14, br = m * .72, d = dagen[i]; if (d) { const [q, z] = d; t += vak(x, Y(z.wacht), br, Y(0) - Y(z.wacht), KL[q], 3, 'opacity=".45"') + vak(x, Y(z.wacht + z.over), br, Y(z.wacht) - Y(z.wacht + z.over) - 2, KL[q], 3); } t += woord(x + br / 2, 262, i + 1, 14, `text-anchor="middle"${i === n - 1 ? ' class="vet"' : ''}`); } svg.innerHTML = t + woord(b - 8, 282, 'dag', 14, 'text-anchor="end"');
    }
    $('wen-knoppen').innerHTML = Object.entries(NAAM).map(([k, n]) => `<button type="button" data-s="${k}">${n[0].toUpperCase() + n.slice(1)}</button>`).join(''); $('wen-knoppen').addEventListener('click', e => { const k = e.target.closest('[data-s]'); if (k) stap(k.dataset.s); }); $('wen-weg').addEventListener('click', weg); weg(); bij(teken);
  })();

  /* ---- vooruitlopen: gok eerst ---- */
  (function () {
    let open = false; const V = [3, 3, 3, 2, 2, 1, 0, 0, 0, 0].map((_, i) => i < 1 ? 3 : i < 3 ? 2 : i < 6 ? 1 : 0);
    function teken() {
      const g = w('klok'); $('o-klok').textContent = `${g} van de 10`; const svg = $('klok-svg'), b = maat(svg, b => b < 560 ? b * .4 : b * .1); if (!b) return; const n = b < 560 ? 5 : 10, m = b / n;
      svg.innerHTML = Array.from({ length: 10 }, (_, i) => { const x = (i % n + .5) * m, y = (Math.floor(i / n) + .5) * m, ja = open ? V[i] > 0 : i < g, r = m * .3; return vlek(`M${f1(x - r)} ${f1(y)}q${f1(r * .1)} ${f1(-r * 1.1)} ${f1(r)} ${f1(-r)}q${f1(r * 1.1)} ${f1(r * .1)} ${f1(r)} ${f1(r * 1.1)}q${f1(-r * .3)} ${f1(r * .9)} ${f1(-r)} ${f1(r * .8)}q${f1(-r * 1.1)} ${f1(r * .1)} ${f1(-r)} ${f1(-r * .9)}Z`, ja ? K.slijm : '#fff', `stroke="${ja ? K.rand : '#b7aec6'}" stroke-width="3"`) + (open ? woord(x, y + 6, V[i] ? V[i] + '×' : 'niet', 16, 'text-anchor="middle" class="vet"') : ''); }).join('');
      $('klok-tekst').textContent = open ? `Zes van de tien. Drie remden één keer af op het moment dat de vlaag had moeten komen, twee deden dat op twee van die momenten en één op drie. Vier deden niets. ${g > 7 ? 'Jij schatte hoger.' : g < 5 ? 'Jij schatte lager.' : 'Jij zat er dichtbij.'}` : 'Zet de schuif op jouw schatting.';
    }
    $('klok').addEventListener('input', () => { open = false; teken(); }); $('klok-open').addEventListener('click', () => { open = true; teken(); }); bij(teken);
  })();

  /* ---- de kringloop ---- */
  (function () {
    const F = { spore: ['Spore', 'Een droog korreltje dat je met het blote oog niet ziet. Het kan lang wachten.'], amoebe: ['Amoebe', 'Eén piepklein celletje met één kern. Het kruipt rond, eet bacteriën en deelt zich. In deze fase is de slijmzwam zo klein dat je hem niet ziet.'], net: ['Slijmnet', 'Twee amoeben zijn versmolten en gaan groeien zonder zich nog in losse cellen te delen. Dit is de gele reus uit de proeven.'], korst: ['Slaapkorst', 'Een harde, droge korst. Zo houdt hij het maanden tot jaren vol.'], vrucht: ['Vruchtlichaampjes', 'Het hele net is opgegaan in bolletjes op steeltjes, vol sporen. De slijmzwam zelf is er niet meer.'] };
    const D = { nat: 'Maak het nat', partner: 'Laat een passende amoebe langskomen', eten: 'Geef havervlokken', droog: 'Laat het uitdrogen', honger: 'Geef honger en licht', wind: 'Laat het waaien' };
    const G = { spore: { nat: 'amoebe' }, amoebe: { partner: 'net' }, net: { eten: 'net', droog: 'korst', honger: 'vrucht' }, korst: { nat: 'net' }, vrucht: { wind: 'spore' } }, O = ['spore', 'amoebe', 'net', 'korst', 'vrucht']; let nu = 'net', groot = 1, extra = '';
    const plaatje = { spore: (x, y, s) => [[-14, 4], [8, -8], [14, 12]].map(([a, b]) => rond(x + a * s, y + b * s, 8 * s, '#5b4a63', 2)).join(''), amoebe: (x, y, s) => vlek(`M${f1(x - 26 * s)} ${f1(y)}q${f1(4 * s)} ${f1(-20 * s)} ${f1(20 * s)} ${f1(-12 * s)}q${f1(18 * s)} ${f1(-14 * s)} ${f1(22 * s)} ${f1(4 * s)}q${f1(18 * s)} ${f1(10 * s)} ${f1(-2 * s)} ${f1(18 * s)}q${f1(-12 * s)} ${f1(14 * s)} ${f1(-24 * s)} ${f1(3 * s)}q${f1(-18 * s)} ${f1(4 * s)} ${f1(-16 * s)} ${f1(-13 * s)}Z`, K.film, `stroke="${K.rand}" stroke-width="3"`) + rond(x + 1 * s, y + 2 * s, 6 * s, '#6b4aa8'),
      net: (x, y, s) => { const d = [0, 1.1, 2.2, 3.4, 4.4, 5.4].map(a => { const c = Math.cos(a), q = Math.sin(a); return `M${f1(x)} ${f1(y)}Q${f1(x + (c * 18 - q * 8) * s)} ${f1(y + (q * 18 + c * 8) * s)} ${f1(x + c * 38 * s)} ${f1(y + q * 34 * s)}M${f1(x + c * 24 * s)} ${f1(y + q * 22 * s)}L${f1(x + Math.cos(a + .5) * 40 * s)} ${f1(y + Math.sin(a + .5) * 34 * s)}`; }).join(''); return pad(d, 'none', 9 * s, K.rand) + pad(d, 'none', 6 * s, K.slijm) + rond(x, y, 11 * s, K.slijm); },
      korst: (x, y, s) => vlek(`M${f1(x - 30 * s)} ${f1(y + 6 * s)}l${f1(8 * s)} ${f1(-20 * s)}l${f1(18 * s)} ${f1(-6 * s)}l${f1(20 * s)} ${f1(8 * s)}l${f1(14 * s)} ${f1(16 * s)}l${f1(-14 * s)} ${f1(14 * s)}l${f1(-30 * s)} ${f1(2 * s)}Z`, '#d98a2b', 'stroke="#8a4c10" stroke-width="3"') + pad(`M${f1(x - 14 * s)} ${f1(y - 14 * s)}l${f1(8 * s)} ${f1(14 * s)}l${f1(-4 * s)} ${f1(12 * s)}M${f1(x - 6 * s)} ${f1(y)}l${f1(20 * s)} ${f1(-6 * s)}`, 'none', 2, '#8a4c10'),
      vrucht: (x, y, s) => [-24, -8, 8, 24].map((a, i) => pad(`M${f1(x + a * s)} ${f1(y + 26 * s)}q${f1(4 * s)} ${f1(-14 * s)} 0 ${f1((-30 - i % 2 * 8) * s)}`, 'none', 3, '#8a4c10') + [-6, 5].map((q, j) => rond(x + (a + q) * s, y + (-8 - i % 2 * 8 - j * 5) * s, 8 * s, '#e9d84a', 2, K.rand)).join('')).join('') };
    function teken() {
      $('kring-tekst').innerHTML = `<b>${F[nu][0]}.</b> ${extra || F[nu][1]}`; $('kring-knoppen').innerHTML = Object.keys(D).map(k => `<button type="button" data-d="${k}">${D[k]}</button>`).join('');
      const svg = $('kring-svg'), b = maat(svg, b => b < 560 ? 430 : 400); if (!b) return; const smal = b < 560, cx = b / 2, rx = smal ? b * .36 : Math.min(b * .36, 330), H = smal ? 430 : 400, P = { spore: [-1, 0], amoebe: [-.45, -.8], net: [.55, -.72], korst: [1, .25], vrucht: [.1, .82] }, q = k => [cx + P[k][0] * rx, H / 2 - 14 + P[k][1] * 138];
      const pijl = (a, z, k) => { const [x1, y1] = q(a), [x2, y2] = q(z), l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l, r = 60 - (smal ? 8 : 0), o = k ? 8 : 0, X = x1 + ux * r - uy * o, Y = y1 + uy * r + ux * o, U = x2 - ux * r - uy * o, W = y2 - uy * r + ux * o; return l < 2 * r + 8 ? '' : pad(`M${f1(X)} ${f1(Y)}L${f1(U)} ${f1(W)}M${f1(U - 11 * ux + 7 * uy)} ${f1(W - 11 * uy - 7 * ux)}L${f1(U)} ${f1(W)}L${f1(U - 11 * ux - 7 * uy)} ${f1(W - 11 * uy + 7 * ux)}`, 'none', 3, '#9a8fb0'); };
      svg.innerHTML = vak(0, 0, b, H, K.agar) + pijl('spore', 'amoebe') + pijl('amoebe', 'net') + pijl('net', 'korst', 1) + pijl('korst', 'net', 1) + pijl('net', 'vrucht') + pijl('vrucht', 'spore') + O.map(k => { const [x, y] = q(k), a = k === nu; return rond(x, y, smal ? 46 : 52, a ? '#8fe3c4' : '#fff', a ? 5 : 2, a ? T : '#b7aec6') + plaatje[k](x, y, (k === 'net' && a ? Math.min(1.25, .8 + groot * .12) : 1) * (smal ? .82 : .95)) + woord(x, y + (smal ? 64 : 72), F[k][0], 15, `text-anchor="middle" class="vet" ${omrand}`); }).join('');
    }
    $('kring-knoppen').addEventListener('click', e => { const k = e.target.closest('[data-d]'); if (!k) return; const d = k.dataset.d, z = G[nu][d]; if (!z) { extra = { nat: 'Water verandert hier niets aan de vorm.', partner: 'Een langskomende amoebe doet in deze fase niets.', eten: nu === 'amoebe' ? 'Haver is te groot voor één amoebe. Van de bacteriën erop eet hij wel.' : 'In deze fase eet hij niet.', droog: nu === 'amoebe' ? 'De amoebe kapselt zich in en wacht op water. Daarna gaat hij verder.' : 'Droger dan dit wordt het niet.', honger: 'Honger en licht hebben alleen effect op een slijmnet.', wind: 'Er zijn geen sporen om weg te waaien.' }[d]; } else if (d === 'eten') { groot++; extra = groot > 4 ? 'Hij blijft groeien zolang er eten en vocht is. In het lab kan één cel wel 900 vierkante centimeter worden, anderhalf vel A4.' : 'Hij groeit. Het blijft één cel.'; } else { nu = z; groot = 1; extra = ''; } teken(); $('kring-knoppen').querySelector(`[data-d="${d}"]`).focus(); }); bij(teken);
  })();

  /* ---- koppen ---- */
  const KOP = [
    ['Slijmzwam legt beter spoornet aan dan ingenieurs', 'beter', 'Slijmzwam legt vergelijkbaar spoornet aan als ingenieurs', 'Even lang en even snel, maar wel kwetsbaarder. En de onderzoekers legden zelf de haver op de plek van de steden en de lampen op zee.'],
    ['Schimmel lost doolhof op', 'Schimmel', 'Eencellige lost doolhof op', 'Ondanks zijn naam is de slijmzwam geen zwam. Hij is dichter verwant aan amoeben.'],
    ['Eencellige vindt altijd de kortste weg', 'altijd', 'Eencellige vindt meestal een korte weg', 'In het beroemde doolhof koos hij in 14 van de 19 pogingen een van de twee kortste. In een doolhof met tienduizenden wegen bleven er vaak langere netten over.'],
    ['Slijmzwam onthoudt de weg in zijn brein', 'brein', 'Slijmzwam onthoudt de weg in zijn slijm', 'Hij heeft geen brein en geen zenuwcellen. Waar hij al geweest is, merkt hij aan het slijm dat hij op de grond achterliet.'],
    ['Deze blob heeft 720 geslachten', 'geslachten', 'Deze blob heeft 720 kruisingstypen', 'Blob is een bijnaam van de slijmzwam. Er zijn geen mannetjes of vrouwtjes. Het zijn typen die bepalen welke twee amoeben mogen versmelten. Een bioloog trok het in 2026 recht.'],
    ['Bewezen: slijmzwam leert twee dingen aan elkaar te koppelen', 'Bewezen', 'Nog niet aangetoond: slijmzwam leert twee dingen aan elkaar te koppelen', 'De hond van de onderzoeker Pavlov leerde zo dat er na een bel eten kwam. Eén studie beweert dat een slijmzwam zoiets ook kan, maar voor die uitkomst bestaan eenvoudigere verklaringen.']];
  $('koppen').innerHTML = KOP.map(([z], i) => `<div class="krant" data-i="${i}"><p class="zin">${z.split(' ').map(q => `<button type="button">${q}</button>`).join(' ')}</p><div aria-live="polite"></div></div>`).join('');
  $('koppen').addEventListener('click', e => { const k = e.target.closest('button'); if (!k) return; const d = k.closest('.krant'), [, fout, goed, uit] = KOP[d.dataset.i]; if (k.textContent.replace(':', '') === fout) { d.querySelectorAll('button').forEach(q => { q.disabled = true; q.classList.remove('mis'); }); k.classList.add('raak'); d.lastElementChild.innerHTML = `<p class="goed">${goed}</p><p>${uit}</p>`; } else { k.classList.add('mis'); d.lastElementChild.innerHTML = '<p>Dat woord mag blijven staan. Kijk nog eens.</p>'; } });

  /* ---- de lat ---- */
  const EIS = [['route', 'Vindt een weg'], ['ervaring', 'Verandert door wat er gebeurd is'], ['zelf', 'Doet het om in leven te blijven'], ['koppel', 'Koppelt twee dingen aan elkaar'], ['zenuw', 'Heeft zenuwcellen']];
  const WIE = [['Rivier', ['route', 'ervaring'], pad('M8 14Q40 10 38 36T62 60T92 88', 'none', 20, '#5aa7dc') + pad('M14 15Q36 16 36 36T60 60', 'none', 3, '#fff')], ['Navigatie', ['route'], vak(26, 6, 48, 88, T, 10) + vak(32, 16, 36, 62, '#dfeaf7', 3) + pad('M38 70V52H60V26', 'none', 6, K.jij) + rond(50, 86, 4, '#fff')], ['Slijmzwam', ['route', 'ervaring', 'zelf'], pad('M50 52L16 22M50 52L84 18M50 52L88 70M50 52L42 92M50 52L10 62', 'none', 15, K.rand) + pad('M50 52L16 22M50 52L84 18M50 52L88 70M50 52L42 92M50 52L10 62', 'none', 10, K.slijm) + rond(50, 52, 16, K.slijm)], ['Mier', ['route', 'ervaring', 'zelf', 'koppel', 'zenuw'], pad('M46 52L24 30M50 54V24M56 52L78 30M46 58L24 80M50 58V86M56 58L78 80M82 46L94 34M84 54L96 60', 'none', 4, '#5b2f1c') + vlek('M4 54a18 13 0 1 0 36 0a18 13 0 1 0-36 0', '#8a4527') + rond(51, 55, 10, '#8a4527') + rond(74, 52, 13, '#8a4527') + rond(79, 48, 2.5, '#fff')], ['Hond', ['route', 'ervaring', 'zelf', 'koppel', 'zenuw'], vak(18, 42, 52, 26, '#c99055', 12) + vak(22, 58, 9, 32, '#c99055', 4) + vak(56, 58, 9, 32, '#c99055', 4) + rond(74, 34, 17, '#c99055') + vak(78, 34, 18, 11, '#c99055', 5) + rond(94, 38, 4, T) + vlek('M62 20q-8 14 0 26q10 -8 8 -26Z', '#8a5a2e') + rond(78, 30, 2.6, T) + pad('M20 48Q6 42 8 26', 'none', 7, '#c99055')], ['Jij', ['route', 'ervaring', 'zelf', 'koppel', 'zenuw'], rond(50, 28, 19, '#f0c6a2') + vlek('M14 96Q16 54 50 54T86 96Z', K.jij) + vlek('M30 26Q32 4 52 7T70 28Q58 24 52 16Q44 26 30 26Z', '#3a2a22')]];
  const eis = new Set(['route']);
  function lat() {
    $('lat-knoppen').innerHTML = EIS.map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${eis.has(k)}">${n}</button>`).join(''); const over = WIE.filter(q => [...eis].every(k => q[1].includes(k)));
    $('lat').innerHTML = WIE.map(([n, h, t]) => { const mist = EIS.find(([k]) => eis.has(k) && !h.includes(k)); return `<div class="${mist ? 'af' : ''}"><svg viewBox="0 0 100 100" aria-hidden="true">${t}</svg>${n}<small>${mist ? { route: 'vindt geen weg', ervaring: 'leert niet van de rit', zelf: 'leeft niet', koppel: n === 'Slijmzwam' ? 'niet aangetoond' : 'koppelt niets', zenuw: 'geen zenuwcellen' }[mist[0]] : 'haalt de lat'}</small></div>`; }).join('');
    $('lat-tekst').textContent = !eis.size ? 'Zonder eisen is alles slim. Leg de lat ergens.' : over.some(q => q[0] === 'Rivier') ? 'Zelfs een rivier haalt deze lat. Stromend water slijt zijn eigen bedding uit, en daar stroomt het dan nog makkelijker. Dat is bijna dezelfde regel als bij de slijmzwam.' : over.some(q => q[0] === 'Navigatie') ? 'De navigatie in je auto haalt deze lat.' : over.some(q => q[0] === 'Slijmzwam') ? 'De slijmzwam haalt deze lat en de rivier niet. Het verschil is dat de slijmzwam voedsel moet vinden om in leven te blijven.' : 'Nu valt de slijmzwam af. Of dat terecht is, hangt af van de lat die jij koos.';
  }
  $('lat-knoppen').addEventListener('click', e => { const k = e.target.closest('[data-k]'); if (!k) return; const q = k.dataset.k; eis.has(q) ? eis.delete(q) : eis.add(q); lat(); $('lat-knoppen').querySelector(`[data-k="${q}"]`).focus(); }); lat();
})();
