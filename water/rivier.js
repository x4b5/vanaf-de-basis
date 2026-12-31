/* Hoe veilig is veilig genoeg, de Oosterschelde, de rivier en de zeespiegel van straks. */
(function () {
  'use strict';
  const { $, nl, m, K, nap, huis, pad, vlek, vak, rond, woord, omrand, maat, bij, op, w, keuzes, f1 } = window.Teken, W = window.Water;

  /* ---- Een kans per jaar in een mensenleven ---- */
  const NORM = [30, 100, 300, 1000, 3000, 10000, 30000, 100000];
  function norm() {
    const n = NORM[w('norm')], p = 1 - (1 - 1 / n) ** 80, aan = Math.round(p * 1000), svg = $('norm-svg'), b = maat(svg, b => Math.ceil(1000 / (b < 560 ? 40 : 50)) * ((b - 20) / (b < 560 ? 40 : 50)) + 20);
    $('o-norm').textContent = '1 op ' + nl(n) + ' per jaar'; $('norm-getal').textContent = `${aan < 1 ? 'minder dan 1' : nl(aan)} van de 1.000`;
    $('norm-tekst').textContent = n <= 30 ? 'Voor geen enkele grote dijk in Nederland is de norm zo ruim.' : n < 300 ? 'Dit is ruimer dan elke wettelijke norm.' : n === 300 ? 'Dit is de soepelste wettelijke klasse, voor plekken waar een overstroming weinig mensen en geld treft.' : n < 10000 ? 'Een norm voor plekken met een gemiddeld gevolg.' : n === 10000 ? 'Dit was de norm voor Holland in 1960, toen voor een waterstand. Nu gaat de norm over de kans op een overstroming.' : n === 30000 ? 'Alleen nodig waar veel mensen wonen of de schade enorm zou zijn.' : 'De strengste klasse. Een ramp hier zou het hele land raken.';
    if (!b) return; const k = b < 560 ? 40 : 50, d = (b - 20) / k; let s = '';
    for (let i = 0; i < 1000; i++) { const r = (i * 617) % 1000; s += rond(10 + d * (i % k + .5), 10 + d * (Math.floor(i / k) + .5), d * .36, r < aan ? K.mis : '#a9cdea', r < aan ? 1.2 : 0); } svg.innerHTML = s;
  }
  op(['norm'], norm);
  function dantzig() {
    const V = w('vd-v'), svg = $('g-vd'), h = W.best(V * 1000); $('o-vd-v').textContent = nl(V) + ' miljard gulden';
    $('vd-uit').textContent = `De goedkoopste hoogte is ${m(h, 1)}. Tien keer zoveel schade maakt de dijk maar ${nl(Math.log(10) / W.VD.a, 1)} meter hoger.`;
    const R = x => W.risico(x) * V / 20, C = W.dijkkosten;
    window.tekenGrafiek(svg, { x: [4.5, 9], y: [0, 400], xas: [5, 6, 7, 8, 9].map(v => [v, '+' + v]), yas: [0, 100, 200, 300, 400].map(v => [v, nl(v)]), xnaam: 'kruinpeil in meters boven NAP', ynaam: 'Miljoen gulden (1953)', lijnen: [{ f: C, kleur: K.gras2, naam: 'dijk', bij: [8.95, 150], kant: 'end' }, { f: R, kleur: K.mis, naam: 'verwachte schade', bij: [8.95, 22], kant: 'end' }, { f: x => R(x) + C(x), kleur: K.diep, naam: 'samen', bij: [8.95, 235], kant: 'end' }], punten: [{ x: h, y: Math.min(400, R(h) + C(h)), kleur: '#ff9a3d' }] });
  }
  op(['vd-v'], dantzig);

  /* ---- De Oosterschelde: open, dam of kering ---- */
  let kering = 'open', weer = 'storm';
  const zee = t => 1.4 * Math.cos(2 * Math.PI * (t - 36) / 12.42) + (weer === 'storm' ? 2.8 * Math.exp(-(((t - 36) / 8) ** 2)) : 0);
  const dicht = () => { let a = 36; while (a > 20 && !(zee(a) < .6)) a -= .1; let c = 36; while (c < 60 && !(zee(c) < .6)) c += .1; return [a, c]; };
  function schelde() {
    const [a, c] = dicht(), binnen = t => kering === 'open' ? zee(t) : kering === 'dam' ? 0 : weer === 'storm' && t > a && t < c ? .53 : .88 * zee(t) /* het getij achter de kering is 10 tot 20 procent kleiner */, svg = $('kering-svg');
    const T = { open: ['Bij storm hangt alles af van de dijken rond de hele zeearm.', 'Ja, twee keer per dag eb en vloed.', 'Oesters, mossels en zandplaten blijven.', 'Alle dijken rond de zeearm moeten hoger en zwaarder.'], dam: ['De storm komt er niet meer bij.', 'Nee, het water staat stil.', 'De zeearm wordt een meer. Zeeleven verdwijnt.', 'Alleen de dam zelf hoeft hoog te zijn.'], kering: ['De schuiven gaan dicht als 3 meter boven NAP dreigt.', 'Ja, maar zwakker dan vroeger.', 'Zeeleven blijft. Zandplaten worden wel langzaam kleiner.', 'De kering doet het zware werk. De dijken erachter blijven nodig.'] }[kering];
    ['k-storm', 'k-tij', 'k-natuur', 'k-dijk'].forEach((id, i) => { $(id).textContent = T[i]; });
    if (!svg.clientWidth) return;
    window.tekenGrafiek(svg, { x: [0, 60], y: [-2, 5], xas: [0, 12, 24, 36, 48, 60].map(v => [v, v + ' uur']), yas: [-2, 0, 2, 4].map(v => [v, v ? (v > 0 ? '+' : '−') + Math.abs(v) : 'NAP']), xnaam: '', ynaam: 'Waterstand in meters', stappen: 400, vlakken: kering === 'kering' && weer === 'storm' ? [{ van: a, tot: c, kleur: '#ffe1c4', naam: 'dicht' }] : [], lijnen: [{ f: zee, kleur: '#8fc4ef', naam: 'op zee', bij: [1, 3.2] }, { f: binnen, kleur: K.diep, naam: 'in de Oosterschelde', bij: [1, 2.5] }, { f: () => 3, kleur: K.mis, stippel: 1, naam: 'sluitpeil', bij: [59, 3.2], kant: 'end' }] });
  }
  keuzes($('kering-keuze'), [{ id: 'open', naam: 'Open laten' }, { id: 'dam', naam: 'Dichte dam' }, { id: 'kering', naam: 'Kering met schuiven' }], 'open', id => { kering = id; schelde(); });
  keuzes($('weer-keuze'), [{ id: 'gewoon', naam: 'Gewoon weer' }, { id: 'storm', naam: 'Storm' }], 'storm', id => { weer = id; schelde(); }); bij(schelde);

  /* ---- De rivier ---- */
  const O = { geul: false, laag: false, dijk: false, scherm: false }, KR = 5.6;
  function rivier() {
    const Q = w('afvoer') * 100, h = W.peil(Q * 2 / 3, O), h0 = W.peil(Q * 2 / 3, {}), pip = W.piping(h + .5, 55 + (O.scherm ? 25 : 0)), over = h > KR, wel = !over && pip.nodig > pip.weg;
    $('o-afvoer').textContent = nl(Q) + ' m³ per seconde'; ['geul', 'laag', 'dijk', 'scherm'].forEach(k => $('r-' + k).setAttribute('aria-pressed', O[k]));
    $('rivier-getal').textContent = over ? 'De dijk loopt over' : wel ? 'Zand spoelt weg' : h < (O.laag ? -.9 : .1) ? 'De rivier blijft in haar bed' : 'De dijk houdt';
    $('rivier-tekst').textContent = (Q < 1100 ? 'Zo laag stond de Rijn bij Lobith in droge zomers. Schepen kunnen dan minder lading meenemen. ' : Math.abs(Q - 12000) < 700 ? 'Zoveel water kwam er ongeveer in 1995 bij Lobith binnen. ' : Q === 16000 ? 'Op deze hoeveelheid is Ruimte voor de Rivier berekend, het programma dat de rivieren na 1995 meer ruimte gaf. ' : '') + (over ? `Het water staat ${nl(h - KR, 1)} meter boven de kruin. Geef de rivier ruimte of verlaag de afvoer.` : wel ? 'De dijk is hoog genoeg, maar het water perst zich eronderdoor. In het weiland borrelt een wel op die zand meeneemt. Zo ontstaat een tunnel onder de dijk.' : h < (O.laag ? -.9 : .1) ? 'De uiterwaarden zijn droog.' : `Het water staat ${nl(KR - h, 1)} meter onder de kruin.`) + (h0 - h > .05 && h0 > .1 ? ` Door de extra ruimte staat het water ${nl((h0 - h) * 100)} centimeter lager.` : '');
    const svg = $('rivier-svg'), smal = svg.clientWidth < 560, H = smal ? 330 : 380, b = maat(svg, H); if (!b) return;
    const Y = v => 40 + (7 - v) * (H - 46) / 17, X = v => v * b / 100, vloer = O.laag ? -1 : 0, dk = O.dijk ? 70 : 59, L = -.5, breed = 9;
    let s = vak(0, 0, b, H, K.lucht); const bodem = `M0 ${f1(Y(vloer))}H${f1(X(6))}L${f1(X(10))} ${f1(Y(-8))}H${f1(X(29))}L${f1(X(33))} ${f1(Y(vloer))}` + (O.geul ? `H${f1(X(39))}L${f1(X(41))} ${f1(Y(-5))}H${f1(X(48))}L${f1(X(50))} ${f1(Y(vloer))}` : '') + `H${f1(X(dk))}`;
    const wy = Math.min(h, KR + .5);
    s += vlek(`M0 ${f1(Y(wy))}H${f1(X(dk + breed * .45))}V${H}H0Z`, K.water);
    s += huis(X(92), Y(L), smal ? .8 : 1.2) + (smal ? '' : huis(X(85), Y(L), 1, '#8a3f2a')) + (O.dijk ? '' : huis(X(77), Y(L), smal ? .7 : 1));
    if (over) s += `<path d="M${f1(X(dk + 5))} ${f1(Y(1.4))}H${b}V${f1(Y(L))}H${f1(X(dk + breed))}Z" fill="${K.water}" opacity=".8"/>`;
    s += vlek(bodem + `L${f1(X(dk + 3.6))} ${f1(Y(KR))}H${f1(X(dk + 5.2))}L${f1(X(dk + breed))} ${f1(Y(L))}H${b}V${H}H0Z`, K.klei);
    // zandlaag onder de kleilaag, met het pad van het water
    s += vlek(`M${f1(X(33))} ${f1(Y(-3.5))}H${b}V${H}H${f1(X(31))}L${f1(X(30))} ${f1(Y(-7))}Z`, K.zand) + (O.geul ? vlek(`M${f1(X(39.4))} ${f1(Y(-3.5))}H${f1(X(49.6))}L${f1(X(48))} ${f1(Y(-5))}H${f1(X(41))}Z`, h > -5 ? K.water : K.lucht) : '');
    s += pad(`M${f1(X(33))} ${f1(Y(vloer))}` + (O.geul ? `H${f1(X(39))}M${f1(X(50))} ${f1(Y(vloer))}` : '') + `H${f1(X(dk))}L${f1(X(dk + 3.6))} ${f1(Y(KR))}H${f1(X(dk + 5.2))}L${f1(X(dk + breed))} ${f1(Y(L))}H${b}`, 'none', 5, K.gras);
    const wx = X(dk + breed + 3.2);
    if (wel) s += pad(`M${f1(X(dk - 4))} ${f1(Y(-4.2))}H${f1(wx)}V${f1(Y(L) - 4)}`, 'none', 5, K.mis, 'stroke-dasharray="9 6"') + pad(`M${f1(wx - 13)} ${f1(Y(L))}Q${f1(wx)} ${f1(Y(L) - 17)} ${f1(wx + 13)} ${f1(Y(L))}Z`, K.zand, 2) + woord(wx, Y(L) - 24, 'wel', 15, 'class="rood vet" text-anchor="middle" ' + omrand);
    if (O.scherm) s += vak(X(dk + breed) - 3, Y(L), 6, Y(-7.5) - Y(L), '#0a1f3a') + (smal ? '' : woord(X(dk + breed) + 9, Y(-8.4), 'scherm', 14, 'class="vet"'));
    if (O.dijk) s += pad(`M${f1(X(59))} ${f1(Y(vloer))}L${f1(X(62.6))} ${f1(Y(KR))}H${f1(X(64.2))}L${f1(X(68))} ${f1(Y(vloer))}`, 'none', 2, '#0a1f3a', 'stroke-dasharray="5 5"');
    s += woord(X(19.5), Y(-6), smal ? 'Waal' : 'rivierbed', 14, 'class="wit vet" text-anchor="middle"') + (smal ? '' : woord(X(O.geul ? 36 : 45), Y(vloer) + 21, O.geul ? '' : 'uiterwaard', 14, 'class="wit vet" text-anchor="middle"') + woord(X(94), Y(-6), 'zand', 14, 'class="vet" text-anchor="end"') + woord(X(94), Y(-2.2), 'klei', 14, 'class="wit vet" text-anchor="end"')) + (O.geul && !smal ? woord(X(44.5), Y(-3.4), 'nevengeul', 14, 'class="wit vet" text-anchor="middle"') : '');
    svg.innerHTML = s;
  }
  ['geul', 'laag', 'dijk', 'scherm'].forEach(k => $('r-' + k).addEventListener('click', () => { O[k] = !O[k]; rivier(); })); op(['afvoer'], rivier);

  /* ---- De zeespiegel van straks: grenzen uit het Kennisprogramma Zeespiegelstijging (2026) ---- */
  const GRENS = [[.4, 'IJmuiden kan alleen nog met pompen lozen'], [.5, 'Droge zomer: twee keer zoveel rivierwater nodig tegen zout'], [.6, 'Stormvloedkeringen sluiten te vaak voor goed onderhoud'], [.7, 'Einde levensduur Maeslantkering en Oosterscheldekering'], [1, 'Afsluitdijk loost alleen met pompen, te weinig zoet rivierwater'], [3, 'Tot hier kan het zeker op de huidige manier']];
  const kort = ['IJmuiden: alleen pompen', 'twee keer zoveel zoet water nodig', 'keringen te vaak dicht', 'keringen aan vervanging toe', 'Afsluitdijk: alleen pompen', 'tot hier zeker te beschermen'];
  function straks() {
    const z = w('stijging') / 100, n = W.sluitingen(z), keer = 10 ** (z / W.DECIMEER), svg = $('straks-svg'), b0 = svg.clientWidth, smal = b0 < 620, H = smal ? 430 : 440, b = maat(svg, H);
    $('o-stijging').textContent = '+' + nl(z * 100) + ' cm'; $('straks-getal').textContent = n === null ? 'vaker dan 9 keer per jaar' : n < 1 ? `eens in de ${nl(1 / n, 1 / n < 3 ? 1 : 0)} jaar` : `${nl(n, 1)} keer per jaar`;
    $('straks-tekst').textContent = (z < .16 ? 'Zo vaak gaat de Maeslantkering, die Rotterdam tegen stormvloed beschermt, bij de zeespiegel van rond 2040 dicht.' : 'Zo vaak moet de Maeslantkering, die Rotterdam tegen stormvloed beschermt, dan dicht.') + (z >= .1 ? ` Een waterstand die eens in de 10.000 jaar voorkwam, komt dan ${keer >= 100 ? 'meer dan honderd' : 'ongeveer ' + nl(keer < 10 ? Math.round(keer) : Math.round(keer / 5) * 5)} keer zo vaak voor.` : '');
    if (!b) return;
    const Y = v => 24 + (3.3 - v) * (H - 60) / 3.3, bx = smal ? 52 : 90, tx = bx + (smal ? 48 : 190);
    let s = vak(0, 0, b, H, K.lucht) + vak(0, Y(z), b, H - Y(z), '#8fc4ef') + vak(0, Y(0), b, H - Y(0), K.water) + pad(`M0 ${f1(Y(z))}H${b}`, 'none', 4, K.diep);
    s += vak(bx - 7, Y(3.25), 14, H - Y(3.25), '#fff', 1.6); for (let i = 0; i < 13; i++) s += vak(bx - 7 + (i % 2 ? 7 : 0), Y((i + 1) * .25), 7, Y(0) - Y(.25), '#1d5fa8'); for (const v of [0, 1, 2, 3]) s += woord(bx - 13, Y(v) + 5, v ? '+' + v + ' m' : 'nu', 14, 'class="vet" text-anchor="end" ' + omrand);
    if (!smal) for (const [v, t, kl] of [[.5, '2100, laag', K.gras2], [1, '2100, hoog', K.mis], [2, '2100, uiterste geval', '#8a1f1f']]) s += pad(`M${bx + 9} ${f1(Y(v))}h16`, 'none', 5, kl) + woord(bx + 31, Y(v) + 5, t, 14, omrand);
    // de labels van de dicht op elkaar liggende grenzen krijgen elk een eigen regel
    const regel = smal ? [330, 303, 276, 249, 200, 60] : [Y(0) - 14, Y(0) - 46, Y(0) - 78, Y(0) - 110, Y(1) - 42, Y(3) - 4];
    GRENS.forEach(([v, t], i) => { const ja = z >= v - .001, y = regel[i], x = smal ? tx : tx + 60; s += pad(`M${f1(smal ? bx + 8 : tx + 20)} ${f1(Y(v))}L${x - 14} ${f1(y)}`, 'none', 2, ja ? K.mis : '#7f8b99') + vak(x - 14, y - 14, Math.min(b - x + 8, window.Teken.wijd(smal ? kort[i] : t, 600) * 14.5 + 40), 28, ja ? '#ffd9b8' : '#fff', 1.6, 14, ja ? K.mis : '#7f8b99') + rond(x, y, 7, ja ? K.mis : '#fff', 1.6) + woord(x + 13, y + 5, smal ? kort[i] : t, 14.5, ja ? 'class="vet"' : ''); });
    svg.innerHTML = s;
  }
  op(['stijging'], straks);
})();
