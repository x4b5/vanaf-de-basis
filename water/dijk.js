/* De storm die je zelf maakt, en de dijk die hem moet keren. Beide delen de stand in S. */
(function () {
  'use strict';
  const { $, nl, m, K, nap, huis, pad, vlek, vak, woord, omrand, maat, bij, op, w, keuzes, f1 } = window.Teken, W = window.Water;
  const EIGEN = { wind: 27, getij: .81, later: 0 }, STORM = { eigen: () => ({ ...EIGEN }), ramp: () => ({ wind: 27, getij: .81, later: 0 }), zwaar: () => ({ wind: 30, getij: 1.25, later: 0 }) };
  const eens = n => n < 1000 ? nl(Math.round(n / 10) * 10) : nl(Number(n.toPrecision(1)));

  /* ---- De storm ---- */
  const TIJ = { dood: .7, ramp: .81, gewoon: .95, spring: 1.25 };
  function storm() {
    EIGEN.wind = w('wind'); EIGEN.later = w('later'); const [h, t] = W.top(EIGEN), op1 = W.opzet(EIGEN.wind);
    const bft = EIGEN.wind < 20.8 ? 8 : EIGEN.wind < 24.5 ? 9 : EIGEN.wind < 28.5 ? 10 : EIGEN.wind < 32.7 ? 11 : 12;
    $('o-wind').textContent = nl(EIGEN.wind) + ' m/s, windkracht ' + bft; $('o-later').textContent = !EIGEN.later ? 'precies bij hoogwater' : nl(Math.abs(EIGEN.later), 1).replace(',0', '') + ' uur ' + (EIGEN.later < 0 ? 'ervoor' : 'erna');
    $('storm-getal').textContent = m(h);
    $('storm-tekst').textContent = `De wind stuwt ${nl(op1, 2)} meter water op tegen de kust. ` + (h > 5.05 ? 'Dit is hoger dan de 5 meter waar de dijken van Holland na 1953 op zijn ontworpen.' : Math.abs(h - 3.85) < .06 ? 'Dit is de stand van 1953 bij Hoek van Holland: 3,85 meter.' : h > 3.7 ? `Een stand als deze komt volgens de oude statistiek ongeveer eens in de ${eens(W.herhaling(h))} jaar voor.` : h > 2.8 ? 'De stormvloedkeringen gaan tegenwoordig dicht als ongeveer 3 meter dreigt. Deze stand ligt daar in de buurt of erboven, maar lager dan in 1953.' : 'Een gewone storm, zoals de kust die vaker ziet.') + (Math.abs(EIGEN.later) > 4 ? ' De storm piekt rond laagwater. Daardoor blijft de top lager dan wanneer hij op hoogwater valt.' : '');
    const svg = $('storm-svg'); if (!svg.clientWidth) return;
    window.tekenGrafiek(svg, { x: [-18, 18], y: [-2, 6.5], xas: [[-12, '−12 uur'], [0, 'hoogwater'], [12, '+12 uur']], yas: [-2, 0, 2, 4, 6].map(v => [v, v ? (v > 0 ? '+' : '−') + Math.abs(v) : 'NAP']), xnaam: '', ynaam: 'Waterstand in meters',
      lijnen: [{ f: u => W.getij(u, EIGEN.getij), kleur: K.steen, naam: 'alleen getij', bij: [-17.5, -1.75], stippel: 1 }, { f: u => W.opzet(EIGEN.wind) * Math.exp(-(((u - EIGEN.later) / 9) ** 2)), kleur: '#8fc4ef', naam: 'opstuwing door wind', bij: [-17.5, 2.6] }, { f: u => W.stormstand(u, EIGEN), kleur: K.diep, naam: 'samen', bij: [Math.min(12, t + 3), Math.min(5.9, h - .3)] }], punten: [{ x: t, y: Math.min(h, 6.4), kleur: '#ff9a3d' }] });
    if (keuze === 'eigen') dijk(true);
  }

  /* ---- De dijk ---- */
  const DIJKEN = { oud: { kruin: 4.6, buiten: 2.5, binnen: 1.5, gras: false, steen: true }, nieuw: { kruin: 8.5, buiten: 4, binnen: 3, gras: true, steen: true } };
  let keuze = 'ramp', D = { ...DIJKEN.oud }, uur = -18, loop = 0, zee1 = false, uit = null;
  const S = () => ({ ...STORM[keuze](), zee: zee1 ? 1 : 0 });
  const kan = matchMedia('(prefers-reduced-motion: reduce)');
  function lees() { D.kruin = w('kruin') / 10; D.buiten = w('buiten') / 10; D.binnen = w('binnen') / 10; }
  function schrijf() { $('kruin').value = D.kruin * 10; $('buiten').value = D.buiten * 10; $('binnen').value = D.binnen * 10; }
  function dijk(terug) {
    if (terug) { cancelAnimationFrame(loop); loop = 0; uur = -18; $('stormuur').value = uur; }
    const s = S(); uit = W.houdt(D, s);
    $('o-kruin').textContent = m(D.kruin, 1); $('o-buiten').textContent = '1 op ' + nl(D.buiten, 1); $('o-binnen').textContent = '1 op ' + nl(D.binnen, 1);
    ['steen', 'gras'].forEach(k => $(k).setAttribute('aria-pressed', D[k])); $('zeehoger').setAttribute('aria-pressed', zee1);
    $('dijk-maat').textContent = `Deze dijk is ${nl(W.breedte(D))} meter breed. Per strekkende meter zit er ${nl(W.grond(D))} kubieke meter grond in.`;
    teken();
  }
  function teken() {
    const s = S(), rij = uit.rij[Math.max(0, Math.min(uit.rij.length - 1, Math.round((uur + 18) * 4)))], h = rij.h, bres = uit.bres !== null && uur >= uit.bres, klaar = uur >= 18, topstand = W.top(s)[0];
    $('o-uur').textContent = uur === -18 ? 'begin' : (uur > 0 ? '+' : '−') + nl(Math.abs(uur)) + ' uur';
    const q = rij.q, liters = q < .1 ? 'bijna niets' : q < 10 ? nl(q, 1) + ' liter' : nl(Number(q.toPrecision(2))) + ' liter';
    const waarom = { overloop: 'Het water kwam hoger dan de kruin en stroomde eroverheen.', achter: 'Golven sloegen over de dijk en spoelden de helling aan de landkant weg. De dijk brak van achteren.', voor: 'De golven sloegen de grasmat aan de zeekant kapot. Steen had dat voorkomen.' };
    $('dijk-getal').textContent = bres ? 'Doorbraak' : klaar ? 'De dijk houdt' : uur <= -18 ? 'Klaar voor de storm' : 'De storm komt';
    $('dijk-tekst').textContent = bres ? waarom[uit.oorzaak] + (uit.oorzaak === 'achter' ? (!D.gras ? ' De grasmat was slecht.' : '') + (D.binnen < 2.5 ? ' Een flauwere helling aan de landkant houdt langer stand.' : ' Bij een hogere kruin of een flauwere helling aan de zeekant slaat er minder water over.') : '')
      : klaar ? `Op het hoogste punt stond het water op ${m(topstand)} en sloeg er ${uit.q < .1 ? 'bijna niets' : 'per meter dijk ' + nl(uit.q, 1) + ' liter per seconde'} over. ` + (W.grond(D) > 420 ? 'Het kan met minder grond.' : W.grond(D) > 260 ? 'Dit lijkt op een echte zeedijk.' : 'Zuinig gebouwd.')
      : `Waterstand ${m(h)}. Over elke meter dijk slaat ${liters}${q < .1 ? '' : ' per seconde'}.`;
    const svg = $('dijk-svg'), smal = svg.clientWidth < 560, H = smal ? 330 : 400, b = maat(svg, H); if (!b) return;
    const Y = v => 26 + (11.5 - v) * (H - 26) / 15.5, breed = 117, e = b * (smal ? .72 : .7) / breed, tx = b * (smal ? .14 : .16), X = v => tx + v * e;
    const k0 = D.kruin * D.buiten, k1 = k0 + W.KRUIN, eind = k1 + (D.kruin - W.LAND) * D.binnen;
    const golf = W.golf(h), ph = uur * 5, amp = Math.min(golf / 2, 1.4), kust = Math.min(k0, Math.max(0, h) * D.buiten);
    // tijdens een bres zakt de kruin in ongeveer twee uur en loopt de polder vol
    const na = bres ? uur - uit.bres : 0, kr = bres ? D.kruin - (D.kruin - .3) * Math.min(1, na / 2) : D.kruin, vol = bres ? W.LAND + (Math.min(Math.max(h, 1), 2.4) - W.LAND) * (1 - Math.exp(-na / 5)) : null;
    let g = vak(0, 0, b, H, uur > -12 && uur < 12 ? '#d5e2ec' : K.lucht);
    // zee met golven
    let zee = `M0 ${f1(Y(h))}`; const xs = X(kust) + (h > D.kruin || bres ? X(k1) - X(kust) : 6); for (let x = 0; x <= xs; x += 6) zee += `L${x} ${f1(Y(h + amp * Math.sin(x / 15 - ph) * Math.min(1, (xs - x) / 40 + .25)))}`;
    g += vlek(zee + `L${f1(xs)} ${f1(Y(h))}V${H}H0Z`, K.water);
    // huizen en polder
    for (const [q0, k, dak] of smal ? [[.9, .8, '#d8492b']] : [[.86, 1, '#d8492b'], [.945, 1.1, '#8a3f2a']]) g += huis(Math.max(b * q0, X(eind) + 24 + (q0 > .9 && !smal ? 56 : 0)), Y(W.LAND), k, dak);
    if (vol !== null) g += vlek(`M${f1(xs - 1)} ${f1(Y(h))}L${f1(xs + 46)} ${f1(Y(Math.min(vol, h)))}V${f1(Y(W.LAND))}H${f1(xs - 1)}Z`, K.water) + `<path d="M${f1(xs + 46)} ${f1(Y(Math.min(vol, h)))}H${b}V${f1(Y(W.LAND))}H${f1(xs + 46)}Z" fill="${K.water}" opacity=".8"/>`;
    // dijk: zandkern, kleilaag, bekleding
    const omtrek = `M${f1(X(0))} ${f1(Y(0))}L${f1(X(kr * D.buiten))} ${f1(Y(kr))}H${f1(X(k1 + (D.kruin - kr) * D.binnen))}L${f1(X(eind))} ${f1(Y(W.LAND))}`;
    g += vlek(`M0 ${H}V${f1(Y(-1))}L${f1(X(0))} ${f1(Y(0))}H${f1(X(k1))}L${f1(X(eind))} ${f1(Y(W.LAND))}H${b}V${H}Z`, K.klei) + vlek(omtrek + `V${f1(Y(W.LAND) + 1)}H${f1(X(0))}Z`, K.klei);
    if (kr > 2.2) { const a = 1.1; g += vlek(`M${f1(X(a * D.buiten + 3))} ${f1(Y(.1))}L${f1(X((kr - a) * D.buiten + 2.2))} ${f1(Y(kr - a))}H${f1(X(k1 + (D.kruin - kr + a) * D.binnen - 2.2))}L${f1(X(eind - a * D.binnen - 1.6))} ${f1(Y(.1))}Z`, K.zand); }
    g += pad(`M0 ${f1(Y(-1))}L${f1(X(0))} ${f1(Y(0))}`, 'none', 3, '#8d6539') + pad(`M${f1(X(0))} ${f1(Y(0))}L${f1(X(kr * D.buiten))} ${f1(Y(kr))}`, 'none', D.steen ? 10 : 6, D.steen ? K.steen : D.gras ? K.gras : '#b7bd55') + pad(`M${f1(X(kr * D.buiten))} ${f1(Y(kr))}H${f1(X(k1 + (D.kruin - kr) * D.binnen))}L${f1(X(eind))} ${f1(Y(W.LAND))}H${b}`, 'none', 6, D.gras ? K.gras : '#b7bd55');
    // overslag en schade
    if (q > .1 && !bres) { const n = Math.min(26, 3 + Math.round(7 * Math.log10(q * 10))); for (let i = 0; i < n; i++) { const p = ((i * .618 + uur * .9) % 1 + 1) % 1; g += `<circle cx="${f1(X(k1 + (D.kruin - W.LAND) * D.binnen * p))}" cy="${f1(Y(D.kruin - (D.kruin - W.LAND) * p) - 5 - (1 - p) * 9 * ((i * .37) % 1))}" r="${f1(2 + (i % 3))}" fill="${K.water}"/>`; } }
    if (rij.schade > .15 && !bres) { const achter = uit.oorzaak !== 'voor', a = rij.schade; const [px, py] = achter ? [k1 + D.kruin * .45 * D.binnen, D.kruin * .55] : [Math.min(k0 * .85, kust), Math.min(D.kruin * .85, h)]; g += `<ellipse cx="${f1(X(px))}" cy="${f1(Y(py))}" rx="${f1(6 + 16 * a)}" ry="${f1(4 + 9 * a)}" fill="${K.mis}"/>` + woord(X(px) + (achter ? 26 : -26), Y(py) - 14, 'schade', 14, `class="rood vet" text-anchor="${achter ? 'start' : 'end'}" ` + omrand); }
    if (bres) g += woord(X(k0 + 1.5), Y(Math.max(kr, h)) - 22, 'bres', 17, 'class="rood vet" text-anchor="middle" ' + omrand);
    g += pad(`M0 ${f1(Y(0))}H${b}`, 'none', 1.5, '#0a1f3a', 'stroke-dasharray="2 6"') + nap(6, Y, -1, 11, smal ? 2 : 1);
    if (topstand < 11) g += pad(`M44 ${f1(Y(topstand))}H${f1(Math.max(X(topstand * D.buiten), 90))}`, 'none', 2, K.mis, 'stroke-dasharray="6 5"') + (uur < 0 && !bres ? woord(48, Y(topstand) - 8, smal ? 'top' : 'hoogste stand', 14, 'class="rood vet" ' + omrand) : '');
    if (!smal && !bres && D.kruin > 4) g += woord(X(k0 + 1.5), Y(1.1), 'zand', 14, 'text-anchor="middle" class="vet"') + woord(X(k0 + 1.5), Y(-1.8), 'klei', 14, 'class="wit vet" text-anchor="middle"');
    svg.innerHTML = g;
  }
  function speel() {
    cancelAnimationFrame(loop); if (kan.matches) { uur = 18; $('stormuur').value = 18; teken(); return; }
    uur = -18; let vorig = 0; const stap = t => { if (vorig) uur = Math.min(18, uur + (t - vorig) / 1000 * 4); vorig = t; $('stormuur').value = uur; teken(); loop = uur < 18 ? requestAnimationFrame(stap) : 0; }; loop = requestAnimationFrame(stap);
  }
  const zetDijk = keuzes($('dijkkeuze'), [{ id: 'oud', naam: 'Dijk van voor 1953' }, { id: 'nieuw', naam: 'Moderne zeedijk' }], 'oud', id => { D = { ...DIJKEN[id] }; schrijf(); dijk(true); });
  keuzes($('stormkeuze'), [{ id: 'ramp', naam: 'Storm van 1953' }, { id: 'zwaar', naam: 'Eens in 10.000 jaar' }, { id: 'eigen', naam: 'Jouw storm' }], 'ramp', id => { keuze = id; dijk(true); });
  ['kruin', 'buiten', 'binnen'].forEach(i => $(i).addEventListener('input', () => { lees(); zetDijk(''); dijk(true); }));
  ['steen', 'gras'].forEach(k => $(k).addEventListener('click', () => { D[k] = !D[k]; zetDijk(''); dijk(true); }));
  $('zeehoger').addEventListener('click', () => { zee1 = !zee1; dijk(true); });
  $('speel').addEventListener('click', speel);
  $('stormuur').addEventListener('input', () => { cancelAnimationFrame(loop); uur = w('stormuur'); teken(); });
  schrijf(); uit = W.houdt(D, S()); bij(() => loop ? 0 : dijk());

  keuzes($('tijkeuze'), [{ id: 'dood', naam: 'Doodtij' }, { id: 'ramp', naam: 'Zoals in 1953' }, { id: 'spring', naam: 'Hoog springtij' }], 'ramp', id => { EIGEN.getij = TIJ[id]; storm(); });
  op(['wind', 'later'], storm);

  /* ---- Verdieping: overslag tegen kruinhoogte ---- */
  function over() {
    const h = w('ov-h') / 10, t = w('ov-t') / 10, svg = $('g-over'); $('o-ov-h').textContent = m(h, 1); $('o-ov-t').textContent = '1 op ' + nl(t, 1);
    const H = W.golf(h); let k = h; while (W.overslag(h, k, t) > 5 && k < 20) k += .01;
    $('over-uit').textContent = `Golven van ${nl(H, 1)} meter. Om de overslag onder 5 liter per seconde per meter te houden, moet de kruin op ${m(k, 1)} liggen: ${nl(k - h, 1)} meter boven de waterstand.`;
    const f = v => Math.log10(Math.max(.01, W.overslag(h, v, t)));
    window.tekenGrafiek(svg, { x: [h + .1, h + 6], y: [-2, 3], xas: [1, 2, 3, 4, 5].map(v => [h + v, '+' + v]), yas: [[-2, '0,01'], [-1, '0,1'], [0, '1'], [1, '10'], [2, '100'], [3, '1.000']], xnaam: 'kruin boven de waterstand, in meters', ynaam: 'Overslag in l/s per meter', lijnen: [{ f, kleur: K.diep }, { f: () => Math.log10(5), kleur: K.gras2, naam: 'grens voor goed gras', bij: [h + 5.9, .85], kant: 'end', stippel: 1 }], punten: [{ x: Math.min(k, h + 6), y: Math.log10(5), kleur: '#ff9a3d' }] });
  }
  op(['ov-h', 'ov-t'], over);
})();
