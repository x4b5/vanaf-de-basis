/* De proefjes. Elk proefje hoort bij één dag in het jaar en wordt pas getekend als je daar bent. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), { pad, rond, dobbel, ster, zon, verloop } = window.Teken, { f1, reeks } = window.Helder;
  const RAD = Math.PI / 180, komma = (n, c = 1) => n.toLocaleString('nl-NL', { minimumFractionDigits: c, maximumFractionDigits: c });
  const lijn = p => 'M' + p.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L');
  const tekst = (x, y, t, k = '', anker = 'middle') => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anker}" class="${k}">${t}</text>`;
  const J = () => window.Jaar, vak = (svg, h) => { const w = svg.clientWidth || 480; svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.style.height = h + 'px'; return w; };
  const bezocht = new Set();
  let nu = 12, eigenHoek = null;

  /* 13 december: zoek de vroegste avond */
  function avond() {
    const svg = $('p-avond'), H = 270, w = vak(svg, H), d = J().dagen(), N = 31, x = i => 56 + i / (N - 1) * (w - 80);
    const laagst = Math.min(...d.slice(0, N).map(q => q.onder)), y = m => 214 - (m - laagst) / 9 * 170;
    const rij = [...bezocht].filter(i => i < N), best = rij.length ? rij.reduce((a, i) => d[i].onder < d[a].onder ? i : a) : -1;
    svg.innerHTML = `<defs>${verloop('v-p1', [['#8fa6f2', 0], ['#ffc49a', 1]])}</defs><rect width="${w}" height="${H}" fill="url(#v-p1)"/>` +
      [0, 3, 6, 9].map(m => `<path class="hulp" d="M56 ${f1(y(laagst + m))}H${w - 12}"/>` + tekst(48, y(laagst + m) + 5, J().klok(laagst + m), '', 'end')).join('') +
      [0, 10, 20, 30].map(i => tekst(x(i) + (i === 30 ? 14 : 0), H - 14, J().datum(i, { day: 'numeric', month: 'short' }), '', i === 30 ? 'end' : 'middle')).join('') +
      rij.map(i => i === nu ? '' : rond(x(i), y(d[i].onder), 6, '#ffc72e', 2, '#ff8a3c')).join('') + (nu < N ? zon(x(nu), y(d[nu].onder), 12) : '') +
      (best >= 0 && rij.length > 1 ? tekst(Math.max(120, Math.min(w - 100, x(best))), y(d[best].onder) - 34, `vroegst tot nu toe: ${J().datum(best, { day: 'numeric', month: 'short' })}`, 'vet') : '');
    $('p-avond-tekst').textContent = J().plek().land !== 'nl' ? 'De datum van 13 december geldt voor Nederland. Op andere breedtegraden valt de vroegste zonsondergang op een andere dag.' : bezocht.has(12) && [...bezocht].some(i => i > 13) ? 'Het minimum ligt rond 13 december. Daarna gaat de zon weer later onder, terwijl de dag nog korter wordt. De verklaring staat bij 21 december.' : nu < 12 ? 'Vandaag gaat de zon nog iets eerder onder dan gisteren.' : 'Vergelijk deze dag met een paar dagen eerder en later.';
  }

  /* 21 december: krimpen en schuiven los van elkaar */
  function december() {
    const svg = $('p-december'), H = 330, w = vak(svg, H), N = 41, d = J().dagen().slice(0, N), k = $('krimp').checked, s = $('schuif').checked, px = 5, x = i => 14 + i / (N - 1) * (w - 28);
    const half = i => k ? d[i].licht / 2 : d[20].licht / 2, mid = i => s ? d[i].midden : d[20].midden;
    const on = d.map((_, i) => mid(i) + half(i)), op = d.map((_, i) => mid(i) - half(i)), b0 = Math.min(...on), o0 = Math.max(...op);
    const yA = m => 128 - (m - b0) * px, yO = m => 200 + (o0 - m) * px, a = on.map((m, i) => [x(i), yA(m)]), o = op.map((m, i) => [x(i), yO(m)]);
    const vroeg = on.indexOf(b0), laat = op.indexOf(o0), recht = !k && !s;
    const vlag = (i, y, t, onder) => { const X = Math.max(92, Math.min(w - 92, x(i))); return `<path class="hulp vol" d="M${f1(x(i))} ${f1(y)}V${f1(y + (onder ? 40 : -40))}"/>` + zon(x(i), y, 10) + tekst(X, y + (onder ? 56 : -46), t, 'vet op-nacht'); };
    svg.innerHTML = `<defs>${verloop('v-p2', [['#5a6cc4', 0], ['#8fa0ea', .5], ['#5a6cc4', 1]])}</defs><rect width="${w}" height="${H}" fill="url(#v-p2)"/><path d="${lijn(a.concat(o.slice().reverse()))}Z" fill="#ffe28a"/>` +
      pad(lijn(a), 'none', 4, '#ff8a3c') + pad(lijn(o), 'none', 4, '#ff8a3c') + `<path class="midden" d="M${x(20)} 118V210"/>` + tekst(x(20), 158, 'kortste dag', 'vet') + tekst(x(20), 178, '21 december') +
      (recht ? tekst(w / 2, 52, 'elke dag gelijk', 'vet op-nacht') : !k ? tekst(w / 2, 52, 'alles steeds later', 'vet op-nacht') : vlag(vroeg, a[vroeg][1], `vroegste avond: ${J().datum(vroeg, { day: 'numeric', month: 'short' })}`) + vlag(laat, o[laat][1], `laatste ochtend: ${J().datum(laat, { day: 'numeric', month: 'short' })}`, true));
    $('p-december-tekst').textContent = recht ? 'Zonder krimpen en zonder schuiven is elke dag hetzelfde.' : !k ? 'Alleen schuiven: de zon komt elke dag later op en gaat elke dag later onder.' : !s ? 'Alleen krimpen: nu vallen de vroegste avond, de kortste dag en de laatste ochtend samen.' : 'Door het krimpen en het schuiven samen valt de vroegste avond vóór de kortste dag, en de laatste ochtend erna.';
  }

  /* 30 december: één draai is net niet genoeg. De aarde reist 36 graden per draai, dus na 400 graden is het weer middag. */
  function draai() {
    const g = +$('draai').value, zx = 280, zy = 62, R = 216, plek = r => { const h = (90 + 20 - r / 360 * 36) * RAD; return [zx + Math.cos(h) * R, zy + Math.sin(h) * R]; };
    const [ax, ay] = plek(0), [x, y] = plek(g), naarZon = Math.atan2(zy - ay, zx - ax), wijs = naarZon - g * RAD, hier = Math.atan2(zy - y, zx - x);
    const aarde = (x, y, h, vaag) => { const L = 34, z = Math.atan2(zy - y, zx - x) / RAD; return `<g opacity="${vaag ? .4 : 1}" transform="translate(${f1(x)} ${f1(y)})">${rond(0, 0, L, '#6cc4f2')}<g transform="rotate(${f1(h / RAD + 90)})">${pad('M-14 -16q10 -9 20 -3q9 8 -1 15q3 12 -7 19q-9 -3 -8 -15q-10 -5 -4 -16Z', '#7cc968')}</g><path d="M0 ${-L}A${L} ${L} 0 0 0 0 ${L}Z" transform="rotate(${f1(z)})" fill="#1f2a72" fill-opacity=".5"/><g transform="rotate(${f1(h / RAD + 90)})">${pad(`M0 ${-L + 4}V${-L - 20}M-7 ${-L - 12}L0 ${-L - 21}L7 ${-L - 12}`, 'none', 5, '#e5432f')}</g></g>`; };
    let af = (((wijs - hier) / RAD) % 360 + 540) % 360 - 180;
    const goed = g > 360 && Math.abs(af) < 5;
    $('p-draai').innerHTML = `<defs>${verloop('v-p3', [['#fff0b8', 0], ['#cdd8ff', .6]])}</defs><rect width="560" height="330" fill="url(#v-p3)"/>` + pad('M' + Array.from({ length: 31 }, (_, i) => plek(-40 + i * 17).map(f1).join(' ')).join('L'), 'none', 3, '#8f9be0', 'stroke-dasharray="3 9"') +
      zon(zx, zy, 32) + `<path d="M${f1(x)} ${f1(y)}L${zx} ${zy + 60}" stroke="#ff9a3c" stroke-width="3" stroke-dasharray="9 7"/>` + (g > 20 ? aarde(ax, ay, naarZon, true) : '') + aarde(x, y, wijs) + (goed ? tekst(x, y + 58, 'weer middag', 'vet') : '');
    $('o-draai').textContent = g < 4 ? 'middag' : goed ? 'weer middag' : g < 352 ? 'onderweg' : g <= 372 ? 'één hele draai' : g < 394 ? 'nog even' : 'te ver';
    $('p-draai-tekst').textContent = goed ? 'De pijl wijst weer naar de zon. De extra draai zit in onze 24 uur, maar als gemiddelde. Eind december is er een halve minuut meer nodig, en dus is het elke dag een halve minuut later middag.'
      : g < 4 ? 'De rode pijl is een vaste plek op aarde. Hij wijst naar de zon, dus het is daar middag.' : g >= 352 && g <= 372 ? 'De aarde is precies één keer rond, maar de pijl wijst nog naast de zon.' : g > 372 && g <= 394 ? 'De pijl wijst bijna weer naar de zon. De aarde moet nog iets verder draaien, omdat ze intussen ook een stuk van haar baan heeft afgelegd.' : g > 404 ? 'Te ver, de middag is alweer voorbij.' : 'De pijl wijst van de zon af. Bij de volgende middag wijst hij er weer naartoe.';
  }

  /* 3 januari: de baan om de zon. Dag 2 is 3 januari. */
  function baan() {
    const i = +$('baan').value, plek = (i, e) => { const M = (i - 2) / 365 * 2 * Math.PI; let E = M; for (let k = 0; k < 30; k++) E = M + e * Math.sin(E); return { x: Math.cos(E) - e, y: Math.sqrt(1 - e * e) * Math.sin(E), r: 1 - e * Math.cos(E) }; };
    const S = 178, cx = 270, cy = 150, P = (i, e = .32) => { const p = plek(i, e); return [cx - (p.x + .32) * S, cy + p.y * S * .72]; }, [x, y] = P(i), [zx, zy] = [cx - .32 * S, cy], r = plek(i, .0167).r;
    const snel = 29.78 * Math.sqrt(2 / r - 1);
    /* spoor: steeds 10 dagen verder, dus grote stappen betekent snel */
    $('p-baan').innerHTML = `<defs>${verloop('v-p4', [['#fff0b8', 0], ['#cdd8ff', .7]], true)}</defs><rect width="560" height="300" fill="url(#v-p4)"/>` + Array.from({ length: 36 }, (_, k) => rond(...P(2 + k * 365 / 36), 4, '#7c88ee')).join('') +
      zon(zx, zy, 28) + pad(`M${f1(zx)} ${f1(zy)}L${f1(x)} ${f1(y)}`, 'none', 3, '#ff9a3c', 'stroke-dasharray="9 7"') + rond(x, y, 17, '#6cc4f2', 3, '#1a1d52') + pad(`M${f1(x - 7)} ${f1(y - 8)}q8 -5 12 1q2 6 -4 8q-1 8 -6 6q0 -7 -4 -8Z`, '#7cc968');
    $('p-baan-tekst').textContent = `${komma(149.598 * r)} miljoen kilometer van de zon, met ${komma(snel)} kilometer per seconde.`;
    $('o-baan').textContent = J().datum(31 + i);
  }

  /* 11 februari: hoeveel de zon voor- of achterloopt */
  function zonneklok() {
    const svg = $('p-klok'), H = 280, w = vak(svg, H), a = {}, x = i => 14 + i / 365 * (w - 28), y = m => 140 - m * 5.4;
    if (!$('m-scheef').checked) a.scheef = 0; if (!$('m-baan').checked) a.baan = 0;
    const p = Array.from({ length: 74 }, (_, k) => [x(k * 5), y(window.zon.stand(J().nacht(31 + k * 5) + 432e5, a).vereffening)]), i = Math.max(0, nu - 31), v = window.zon.stand(J().nacht(31 + i) + 432e5, a).vereffening;
    svg.innerHTML = `<rect width="${w}" height="140" fill="#fff0c2"/><rect y="140" width="${w}" height="140" fill="#dfe5ff"/>${pad(`M0 140H${w}`, 'none', 2, '#1a1d52')}` + tekst(14, 26, 'zon loopt voor', '', 'start') + tekst(w * .56, 238, 'zon loopt achter') +
      pad(lijn(p), 'none', 6, '#ff8a3c') + zon(x(i), y(v), 12) + [0, 90, 181, 273].map((d, k) => tekst(x(d) + (k ? 0 : 4), H - 10, ['jan', 'april', 'juli', 'okt'][k], '', k ? 'middle' : 'start')).join('');
    const m = Math.abs(Math.round(v));
    $('p-klok-tekst').textContent = 'scheef' in a && 'baan' in a ? 'Rechtop en in een ronde baan loopt de zon het hele jaar gelijk met de klok.' : `Op ${J().datum(31 + i)} loopt de zon ${m === 1 ? '1 minuut' : m + ' minuten'} ${v < 0 ? 'achter' : 'voor'}.`;
  }

  /* 20 maart: het verschil per dag */
  let tempoX = null;
  function tempo() {
    const svg = $('p-tempo'), H = 270, w = vak(svg, H), d = J().dagen(), top = Math.max(4.2, ...d.slice(1).map((q, i) => Math.min(20, Math.abs(q.licht - d[i].licht)))), x = i => 14 + i / 395 * (w - 28), y = m => 130 - m / top * 92;
    tempoX = px => Math.round((px - 14) / (w - 28) * 395);
    const p = []; for (let i = 1; i < 396; i += 2) p.push([x(i), y(Math.max(-top, Math.min(top, d[i].licht - d[i - 1].licht)))]);
    const deel = (id, y0, h, k) => `<clipPath id="${id}"><rect y="${y0}" width="${w}" height="${h}"/></clipPath><path clip-path="url(#${id})" d="${lijn([[x(1), 130], ...p, [x(395), 130]])}Z" fill="${k}"/>`;
    const v = d[nu].licht - d[Math.max(0, nu - 1)].licht;
    svg.innerHTML = `<rect width="${w}" height="${H}" fill="#fff"/>` + deel('k-er', 0, 130, '#ffc72e') + deel('k-af', 130, 140, '#7f90dd') + pad(`M0 130H${w}`, 'none', 2, '#1a1d52') + zon(x(nu), y(v), 10) +
      tekst(x(109), 96, 'erbij', 'vet') + tekst(x(296), 172, 'eraf', 'vet') + tekst(x(109), 24, `${komma(Math.max(...d.slice(1).map((q, i) => q.licht - d[i].licht)))} min per dag`) + [[31, 'jan'], [121, 'april'], [212, 'juli'], [304, 'okt']].map(([i, t]) => tekst(x(i), H - 10, t)).join('');
  }
  $('p-tempo').addEventListener('click', e => { const r = $('p-tempo').getBoundingClientRect(); J().ga(tempoX(e.clientX - r.left)); });

  /* de klok verzetten, op twee dagen in het jaar */
  const klokvakken = [...document.querySelectorAll('.zomertijd')];
  klokvakken.forEach(f => { f.innerHTML = '<h3>De langste en de kortste dag op jouw klok</h3><div class="keuzes"><label><input type="checkbox" class="zt" checked> Zomertijd aan</label></div><svg class="proef p-zomer" role="img" aria-label="Het daglicht op 21 juni en op 21 december, op de klok van 0 tot 24 uur."></svg><p class="uitkomst" aria-live="polite"></p>'; });
  document.querySelectorAll('.zt').forEach(z => z.addEventListener('change', () => J().zetZomertijd(z.checked)));
  function zomer() {
    const aan = J().zomertijd(), d = J().dagen();
    document.querySelectorAll('.zt').forEach(z => { z.checked = aan; });
    klokvakken.forEach(f => {
      const svg = f.querySelector('svg'); if (!svg.clientWidth) return;
      const H = 236, w = vak(svg, H), x = m => m / 1440 * w, e = aan && !J().plek().vast ? 60 : 0;
      const balk = (y, q, e, naam) => `<rect x="${f1(x(q.op + e))}" y="${y}" width="${f1(x(q.licht))}" height="50" rx="25" fill="#ffc72e" stroke="#ff8a3c" stroke-width="4"/>` + tekst(x(q.midden + e), y + 31, naam, 'vet');
      svg.innerHTML = `<rect width="${w}" height="${H}" fill="#93a3ec"/><rect width="${x(420)}" height="${H - 34}" fill="#1f2a72" opacity=".28"/><rect x="${x(1380)}" width="${x(60)}" height="${H - 34}" fill="#1f2a72" opacity=".28"/>` + tekst(8, 22, 'slapen', 'op-nacht', 'start') + balk(38, d[202], e, '21 juni') + balk(118, d[20], 0, '21 december') +
        `<rect y="${H - 34}" width="${w}" height="34" fill="#fff"/>` + [6, 12, 18].map(u => tekst(x(u * 60), H - 11, u + ' uur')).join('');
      f.querySelector('.uitkomst').textContent = J().lengte(d[202]) === 1440 ? 'Hier gaat de zon in juni niet onder. Dan maakt de klok niets uit.' : `Op 21 juni komt de zon om ${J().klok(d[202].op + e)} op en gaat hij om ${J().klok(d[202].onder + e)} onder.` + (J().plek().vast ? ' Hier wordt de klok nooit verzet.' : aan ? '' : ' Dat is een heel vroege ochtend, waar de meeste mensen doorheen slapen.');
    });
  }

  /* 21 juni: de bol, met de noordpool naar de zon toe. De zon staat links. */
  function daglengte(breedte, decl) { const b = breedte * RAD, d = decl * RAD, c = (Math.sin(-.833 * RAD) - Math.sin(b) * Math.sin(d)) / (Math.cos(b) * Math.cos(d)); return c >= 1 ? 0 : c <= -1 ? 1440 : 8 * Math.acos(c) / RAD; }
  function bol() {
    const hoek = eigenHoek ?? 23.44, plek = J().plek(), br = plek.breedte, svg = $('p-bol'), H = 330, w = vak(svg, H), R = Math.min(118, w * .27), cx = w * .62, cy = H / 2, a = -hoek * RAD;
    const as = [Math.sin(a), -Math.cos(a)], dwars = [Math.cos(a), Math.sin(a)], lang = daglengte(br, hoek), kort = daglengte(br, -hoek);
    const punt = (t, g) => { const h = Math.sin(g * RAD) * R, r = Math.cos(g * RAD) * R, p = Math.cos(t) * r, q = Math.sin(t) * r * .2; return [cx + as[0] * h + dwars[0] * p - as[0] * q, cy + as[1] * h + dwars[1] * p - as[1] * q]; };
    const boog = (van, tot, g) => lijn(Array.from({ length: 41 }, (_, i) => punt(van + (tot - van) * i / 40, g))), half = Math.PI * lang / 1440, uit = R + 26, rnd = dobbel(5);
    const band = (d, k) => pad(d, 'none', 14, '#ffffff') + pad(d, 'none', 9, k), [px, py] = punt(Math.PI, br);
    const land = `<g transform="translate(${f1(cx)} ${cy}) rotate(${-hoek}) scale(${f1(R) / 100})">` + pad('M-30 -38Q-10 -46 10 -38L28 -34Q36 -14 48 -8Q40 8 28 18Q26 40 10 58Q0 62 -4 48Q-6 24 -12 8Q-34 8 -42 -6Q-42 -26 -30 -38Z', '#ffd98a') + pad('M-42 -6Q-34 8 -12 8Q-6 24 -4 48Q0 62 10 58Q26 40 28 18Q40 8 48 -8L36 -10Q0 -4 -42 -6Z', '#7cc968') + pad('M-32 -48L-28 -58Q-16 -62 -12 -72Q0 -84 14 -86Q40 -84 56 -66L70 -46Q60 -38 52 -30Q40 -32 36 -42Q20 -42 14 -50L6 -48Q-4 -54 -12 -52Q-20 -44 -32 -48Z', '#7cc968') + pad('M-50 86Q0 76 50 86L30 104H-30Z', '#ffffff') + pad('M-26 -97Q0 -86 26 -97L0 -108Z', '#ffffff') + '</g>';
    svg.innerHTML = `<defs>${verloop('v-p5', [['#fff0b8', 0], ['#ffd9b0', .3], ['#a9b4f0', .66], ['#6176c9', 1]], true)}<clipPath id="k-bol"><circle cx="${f1(cx)}" cy="${cy}" r="${f1(R)}"/></clipPath></defs><rect width="${w}" height="${H}" fill="url(#v-p5)"/>` + reeks(16, () => { const x = cx + 30 + rnd() * (w - cx - 40), y = 14 + rnd() * (H - 28); return Math.hypot(x - cx, y - cy) > R + 18 ? ster(x, y, .8) : ''; }) + zon(0, cy, 58, 24) +
      pad(`M${f1(cx - as[0] * uit)} ${f1(cy - as[1] * uit)}L${f1(cx + as[0] * uit)} ${f1(cy + as[1] * uit)}`, 'none', 7, '#1a1d52') + pad(`M${f1(cx)} ${f1(cy - uit)}V${f1(cy + uit)}`, 'none', 3, '#fff', 'stroke-dasharray="3 8"') + rond(cx, cy, R, '#6cc4f2') +
      `<g clip-path="url(#k-bol)">${land}${pad(boog(-Math.PI, 0, 0), 'none', 3, '#fff')}<rect x="${f1(cx)}" width="${w}" height="${H}" fill="#1f2a72" fill-opacity=".55"/></g>` + (lang < 1440 ? band(boog(Math.PI + half, 3 * Math.PI - half, br), '#1f2a72') : '') + (lang > 0 ? band(boog(Math.PI - half, Math.PI + half, br), '#ffb800') : '') + rond(px, py, 8, '#e5432f', 4, '#fff') + tekst(px - 14, py - 14, 'jij', 'vet', 'end') + tekst(Math.max(56, cx + as[0] * uit), Math.max(18, cy + as[1] * uit - 9), 'noordpool');
    $('o-hoek').textContent = komma(hoek) + '°';
    $('p-bol-tekst').textContent = (hoek < 1 ? 'Rechtop is elke dag ongeveer twaalf uur lang. Geen langste dag, geen kortste dag en geen seizoenen.' : `${plek.naam}: langste dag ${J().duur(lang).trim()}, kortste dag ${J().duur(kort).trim()}.`) + (lang === 1440 ? ' De zon gaat in juni niet onder.' : '');
  }

  /* 5 juli: twee zonnen op dezelfde schaal, 147,1 tegen 152,1 miljoen kilometer */
  function zonnen() {
    const p = +$('over').value / 100, R = 92, r = R * 147.1 / 152.1, x1 = 150, x2 = 410 - p * 260;
    $('p-zonnen').innerHTML = `<rect width="560" height="260" fill="#cdeaff"/>${rond(x1, 118, R, '#ff8a3c')}${rond(x2, 118, r, '#ffc72e')}` + (p > .6 ? tekst(24, 240, 'januari steekt er net omheen', 'vet', 'start') : tekst(x1, 240, 'januari', 'vet')) + (p > .6 ? '' : tekst(x2, 240, 'juli', 'vet'));
  }

  /* 23 september: vier plekken naast elkaar */
  function plekken() {
    const i = +$('plekdag').value, P = J().PLEKKEN, rij = [P.noordkaap, P.utrecht, { naam: 'Madrid', breedte: 40.42, lengte: -3.7 }, P.libreville];
    $('o-plekdag').textContent = J().datum(i);
    $('p-plekken').innerHTML = rij.map(q => { const l = J().lengte(window.zon.dag(J().nacht(i), q)); return `<p><span>${q.naam}</span><b>${J().duur(l)}</b><i><u style="width:${f1(l / 14.4)}%"></u></i></p>`; }).join('');
  }

  const PER_DAG = [[4, 16, avond], [17, 25, december], [26, 31, draai], [32, 37, baan], [68, 77, zonneklok], [105, 114, tempo], [115, 121, zomer], [197, 208, bol], [212, 221, zonnen], [292, 300, plekken], [330, 338, zomer]];
  [['krimp', december], ['schuif', december], ['draai', draai], ['baan', baan], ['m-scheef', zonneklok], ['m-baan', zonneklok], ['over', zonnen], ['plekdag', plekken]].forEach(([id, f]) => $(id).addEventListener('input', f));
  $('hoek').addEventListener('input', () => { eigenHoek = +$('hoek').value; bol(); J().toneel(); });
  $('echt').addEventListener('click', () => { $('hoek').value = 23.4; eigenHoek = null; bol(); J().toneel(); });
  $('p-avond').addEventListener('click', e => { const r = $('p-avond').getBoundingClientRect(); J().ga(Math.max(4, Math.min(16, Math.round((e.clientX - r.left - 56) / (r.width - 80) * 30)))); });
  window.Proeven = {
    scheef: () => eigenHoek,
    vergeet() { eigenHoek = null; $('hoek').value = 23.4; }, // weg van de langste dag staat de aarde weer gewoon scheef
    dag(i) { nu = i; bezocht.add(i); const p = PER_DAG.find(([a, b]) => i >= a && i <= b); if (p) p[2](); }
  };
})();
