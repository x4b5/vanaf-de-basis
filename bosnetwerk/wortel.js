/* Het worteltopje in doorsnede, de dunne draad en de handel tussen boom en schimmel. */
(function () {
  'use strict';
  const { $, T, K, nl, pad, vlek, vak, rond, ei, woord, omrand, gooi, maat, bij, w, keuzes, f1 } = window.Teken, { bordje } = window.Helder, M = window.Bosmodel;

  /* ---- Doorsnede ---- */
  const DELEN = [
    ['Draden de bodem in', 'De schimmeldraden lopen van de wortel de grond in, tussen de korrels door. Ze nemen water, stikstof en fosfor op, ook uit kieren waar een wortel niet in past.'],
    ['Mantel', 'Een vilten jas van schimmel om het worteltopje, meestal hooguit 50 duizendste millimeter dik. Alles wat de boom hier uit de bodem krijgt, komt eerst door deze laag.'],
    ['Net tussen de cellen', 'De draden dringen tussen de buitenste wortelcellen, maar gaan er niet in. In dit net vindt de ruil plaats: suiker de ene kant op, voeding de andere. Het heet naar de bosbouwkundige Robert Hartig.'],
    ['Wortelcellen', 'De cellen van de boom zelf. Hier komt de suiker aan die hoog in de kroon is gemaakt.'],
    ['Vaten', 'De leidingen van de boom. Suiker komt van boven naar beneden, water en voeding gaan omhoog.']];
  let deel = 2;
  function doorsnede() {
    const svg = $('wortel-svg'), b = maat(svg, b => b < 560 ? 400 : 500); if (!b) return;
    const smal = b < 560, h = smal ? 400 : 500, cx = b * (smal ? .5 : .35), cy = h * .5, R = smal ? 118 : 165, aan = i => deel === i, r = gooi(9);
    let s = vak(0, 0, b, h, K.aarde);
    for (let i = 0; i < b / 14; i++) { const x = r() * b, y = r() * h; if (Math.hypot(x - cx, y - cy) > R + 40) s += rond(x, y, 7 + r() * 13, K.aardeD); }
    const eind = []; for (let k = 0; k < 26; k++) { const a = k / 26 * 6.283 + r() * .15, l = R + 60 + r() * (smal ? 70 : 170), kr = (r() - .5) * .7, x = cx + Math.cos(a + kr * .4) * l, y = cy + Math.sin(a + kr * .4) * l; eind.push([x, y]); s += pad(`M${f1(cx + Math.cos(a) * R)} ${f1(cy + Math.sin(a) * R)}Q${f1(cx + Math.cos(a + kr) * (R + l) / 2)} ${f1(cy + Math.sin(a + kr) * (R + l) / 2)} ${f1(x)} ${f1(y)}`, 'none', aan(0) ? 4 : 2.6, K.schimmel); }
    eind.forEach(([x, y]) => { s += rond(x, y, 5, K.voeding, 1.5); });
    s += rond(cx, cy, R, K.schimmel) + rond(cx, cy, R * .87, K.schimmel);
    for (let k = 0; k < 90; k++) { const a = k / 90 * 6.283, q = R * (.89 + (k % 3) * .035); s += pad(`M${f1(cx + Math.cos(a) * q)} ${f1(cy + Math.sin(a) * q)}L${f1(cx + Math.cos(a + .11) * (q + 3))} ${f1(cy + Math.sin(a + .11) * (q + 3))}`, 'none', 3, '#a97be8'); }
    const ring = (n, r1, r2, kl, gat, korr) => { for (let k = 0; k < n; k++) { const a = (k + gat * 6) / n * 6.283, e = (k + 1 - gat * 6) / n * 6.283, p = (q, z) => f1(cx + Math.cos(z) * R * q) + ' ' + f1(cy + Math.sin(z) * R * q); s += vlek(`M${p(r1, a)}L${p(r2, a)}A${f1(R * r2)} ${f1(R * r2)} 0 0 1 ${p(r2, e)}L${p(r1, e)}A${f1(R * r1)} ${f1(R * r1)} 0 0 0 ${p(r1, a)}Z`, kl, `stroke="${kl}" stroke-width="5" stroke-linejoin="round"`); if (korr && k % 2 === 0) { const m = (a + e) / 2, q = (r1 + r2) / 2; s += rond(cx + Math.cos(m) * R * q, cy + Math.sin(m) * R * q, smal ? 4 : 5.5, K.suiker, 1.5); } } };
    ring(22, .69, .83, aan(3) ? '#ffe9b8' : '#f7e3c4', .022, true);
    ring(17, .53, .64, aan(3) ? '#ffe9b8' : '#f7e3c4', .017, true);
    s += rond(cx, cy, R * .5, '#efd2a6'); ring(12, .36, .46, aan(3) ? '#ffe0a0' : '#e8c48f', .008, false);
    s += rond(cx, cy, R * .32, aan(4) ? '#d9efc4' : '#cfe3b8') + [0, 1, 2, 3, 4, 5].map(k => { const a = k * 1.047; return rond(cx + Math.cos(a) * R * .19, cy + Math.sin(a) * R * .19, R * .062, k % 2 ? K.suiker : '#8cc3f2', 2); }).join('') + rond(cx, cy, R * .06, '#8cc3f2', 2);
    if (aan(1)) s += rond(cx, cy, R * .94, 'none', 4, 'var(--fel)'); if (aan(2)) s += rond(cx, cy, R * .85, 'none', 4, 'var(--fel)') + rond(cx, cy, R * .665, 'none', 4, 'var(--fel)');
    const p = (q, a) => [cx + Math.cos(a) * R * q, cy + Math.sin(a) * R * q], m = 17, rx = smal ? b - 28 : Math.min(cx + R + 90, b - 212), L = smal ? [[[1.3, -.9], [b - 26, 32]], [[.94, -.35], [b - 26, 110]], [[.75, .16], [b - 26, 200]], [[.6, .62], [b - 26, 310]], [[.12, 2.3], [28, h - 32]]] : [[[1.42, -.72], [rx, 60]], [[.94, -.32], [rx, 150]], [[.76, .05], [rx, 240]], [[.6, .42], [rx, 330]], [[.15, .9], [rx, 425]]];
    DELEN.forEach(([naam], i) => { s += bordje({ x: L[i][1][0], y: L[i][1][1], n: i + 1, naam: smal ? '' : naam, naar: p(...L[i][0]), maat: m, aan: aan(i) }); });
    svg.innerHTML = s;
    $('wortel-lijst').innerHTML = DELEN.map(([naam], i) => `<button type="button" data-cijfer="${i + 1}" aria-pressed="${aan(i)}"><b>${i + 1}</b>${naam}</button>`).join('');
    $('wortel-tekst').innerHTML = `<b>${DELEN[deel][0]}.</b> ${DELEN[deel][1]}`;
  }
  [$('wortel-svg'), $('wortel-lijst')].forEach(p => p.addEventListener('click', e => { const g = e.target.closest('[data-cijfer]'); if (g) { deel = g.dataset.cijfer - 1; doorsnede(); } }));
  bij(doorsnede);

  /* ---- Hoe dunner, hoe langer ---- */
  function draad() {
    const d = .003 * (1 / .003) ** (w('dikte') / 100), { lengte, vlak } = M.draad(d);
    $('o-dikte').textContent = d < .095 ? nl(d * 1000) + ' duizendste mm' : nl(d, d < .95 ? 1 : 0) + ' mm';
    $('draad-getal').textContent = lengte >= 9950 ? nl(lengte / 1000) + ' km' : lengte >= 995 ? nl(lengte / 1000, 1) + ' km' : nl(lengte, lengte < 10 ? 1 : 0) + ' m';
    $('draad-tekst').textContent = (d > .7 ? 'Zo dik als een gewone dunne wortel.' : d > .15 ? 'Zo dik als de fijnste wortels van een boom.' : d > .02 ? 'Dunner dan de fijnste wortels van een boom. Een mensenhaar is ongeveer 0,07 mm dik.' : 'Zo dun als een schimmeldraad.') + ` Het oppervlak dat voeding kan opnemen is dan ${vlak < .0995 ? nl(vlak * 1e4) + ' vierkante centimeter' : nl(vlak, 2) + ' vierkante meter'}.` + (lengte > 130000 ? ' Uitgelegd reikt de draad hemelsbreed ongeveer van Maastricht tot Utrecht.' : '');
    const svg = $('draad-svg'), b = maat(svg, 190); if (!b) return;
    // dikte van de lijn en het aantal lussen zijn niet op schaal, wel dunner en meer
    const q = 1 - w('dikte') / 100, n = Math.round(1 + q * 26), dik = 22 * (1 - q) ** 1.6 + 1.6, r = gooi(4); let s = vak(0, 0, b, 190, K.aarde), p = `M10 ${95}`;
    for (let k = 0; k < 14; k++) s += rond(r() * b, r() * 190, 8 + r() * 14, K.aardeD);
    for (let k = 0; k < n; k++) { const y = 14 + (k + .5) / n * 162, l = k % 2 ? b - 16 : 16, e = k % 2 ? 16 : b - 16; p = k ? p + `S${f1(b / 2 + (r() - .5) * 90)} ${f1(y + (r() - .5) * 14)} ${f1(e)} ${f1(y)}` : `M${l} ${f1(y)}C${f1(b * .3)} ${f1(y - 14)} ${f1(b * .6)} ${f1(y + 14)} ${f1(e)} ${f1(y)}`; }
    svg.innerHTML = s + pad(p, 'none', dik, d > .1 ? K.wortel : K.schimmel);
  }
  $('dikte').addEventListener('input', draad); bij(draad);

  /* ---- De handel ---- */
  let rijk = 2, na = false;
  keuzes($('handel-bodem'), [['rijk', 'Rijke bodem'], ['arm', 'Arme bodem']], 'rijk', id => { rijk = id === 'rijk' ? 2 : .5; handel(); });
  keuzes($('handel-buren'), [['vast', 'Buren betalen 15 procent'], ['na', 'Buren doen je na']], 'vast', id => { na = id === 'na'; handel(); });
  function handel() {
    const c = w('betaal') / 100, buur = na ? c : .15, u = M.handel(c, buur, rijk), beste = M.besteBetaling(na ? -1 : .15, rijk);
    $('o-betaal').textContent = nl(c * 100) + ' procent van je suiker';
    $('handel-tekst').textContent = c === 0 ? 'Je betaalt niets en krijgt bijna niets. Alleen je eigen kale wortels halen nog wat op.' : (Math.abs(c - beste) < .025 ? 'Hier groei je het hardst.' : c < beste ? 'Meer betalen levert je nu nog extra groei op.' : 'Je betaalt meer dan de voeding je opbrengt.') + (na ? rijk < 1 ? ' Iedereen betaalt evenveel, dus niemand koopt voorrang. In arme grond gaat de extra suiker vooral naar een schimmel die de voeding zelf nodig heeft.' : ' Iedereen betaalt evenveel, dus niemand krijgt een groter deel.' : c > .16 ? ' Je krijgt een groter deel dan je buren.' : c < .14 ? ' Je buren betalen meer en krijgen een groter deel dan jij.' : ' Je betaalt evenveel als je buren.');
    const svg = $('handel-svg'), b = maat(svg, 330); if (!b) return; const l = 14, X = v => l + v / .5 * (b - l * 2), top = rijk > 1 ? 1.75 : .72, Y = v => 216 - v / top * 170, kr = f => 'M' + Array.from({ length: 51 }, (_, i) => f1(X(i / 100)) + ' ' + f1(Y(f(i / 100)))).join('L');
    let s = vak(0, 0, b, 330, '#fff') + vlek(kr(x => M.handel(x, na ? x : .15, rijk).groei) + `L${X(.5)} 216H${X(0)}Z`, '#dff0dc') + pad(kr(x => M.handel(x, na ? x : .15, rijk).groei), 'none', 4, K.goed);
    if (na) s += pad(kr(x => M.handel(x, .15, rijk).groei), 'none', 2.5, '#8a9a8c', 'stroke-dasharray="6 7"') + woord(b - 14, Y(M.handel(.5, .15, rijk).groei) - 10, 'als buren 15 procent betalen', 14.5, `text-anchor="end" ${omrand}`);
    s += pad(`M${l} 216H${b - l}`, 'none', 2) + woord(l, 24, 'jouw groei', 15, `class="vet" ${omrand}`) + woord(l, 236, 'betaal niets', 14.5) + woord(b - l, 236, 'de helft', 14.5, 'text-anchor="end"') + pad(`M${f1(X(c))} 216V${f1(Y(u.groei))}`, 'none', 2, T, 'stroke-dasharray="3 5"') + rond(X(c), Y(u.groei), 9, 'var(--fel)', 3);
    const q = (b - 2 * l) * u.houdt; s += woord(l, 268, 'Voeding die de schimmel vindt', 15, 'class="vet"') + (!(u.houdt > 0) ? woord(l, 301, 'Zonder suiker vindt de schimmel niets.', 15) : vak(l, 278, q, 36, K.schimmel, 0, 6) + vak(l + q + 2, 278, b - 2 * l - q - 2, 36, K.voeding, 0, 6) + (q > 108 ? woord(l + 10, 301, `houdt ${nl(u.houdt * 100)}%`, 15, 'class="vet wit"') : '') + (b - q > 150 ? woord(b - l - 10, 301, `levert ${nl(100 - u.houdt * 100)}%`, 15, 'text-anchor="end" class="vet wit"') : ''));
    svg.innerHTML = s;
  }
  $('betaal').addEventListener('input', handel); bij(handel);
})();
