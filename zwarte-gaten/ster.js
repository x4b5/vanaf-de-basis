/* De opengesneden ster vlak voor haar einde, en de vraag wat er van een ster overblijft. */
(function () {
  'use strict';
  const { $, INKT, doek, pad, rond, tekst, opnieuw, rondaf, ROZE, PAPIER, stippen, korrel, druk } = window.Gat, { bordje } = window.Helder;
  const LAAG = [['Waterstof', '#ffe3a3', 'De buitenste laag. Waterstof smelt samen tot helium. Bij een ster van 25 zonnen duurt dat ongeveer zeven miljoen jaar, het grootste deel van haar leven.'], ['Helium', '#ffb95e', 'Helium wordt koolstof en zuurstof. Dat houdt de ster nog ongeveer 800.000 jaar overeind.'], ['Koolstof', '#ff8a4c', 'Koolstof wordt neon en magnesium. Vanaf nu gaat het snel: ongeveer vijfhonderd jaar.'], ['Neon', '#f4527a', 'Neon is in ongeveer een jaar op.'], ['Zuurstof', '#b04fd0', 'Zuurstof wordt silicium en zwavel. Dat duurt ongeveer een half jaar.'], ['Silicium', '#6a5cf0', 'Silicium wordt ijzer. Deze laatste fase duurt ongeveer een dag.'], ['IJzer', '#0d1036', 'IJzer levert bij verder samensmelten geen energie meer op. Er is niets dat de kern nog tegen zijn eigen gewicht beschermt. Wordt die kern zwaarder dan ongeveer 1,4 zonnen, dan klapt hij in, in minder dan een seconde.']];
  let aan = 6;
  function teken() {
    const el = $('p-ster'), b0 = el.clientWidth || 600, smal = b0 < 560, h = smal ? 330 : 420, b = doek(el, h), R = smal ? 145 : 190, x = smal ? b / 2 : b * 0.36, y = h / 2, r = [1, 0.8, 0.64, 0.51, 0.4, 0.29, 0.17].map(q => q * R);
    let s = stippen(x, y, R, R + 62, '#ff8a00', 7) + rond(x - 4, y + 4, R, '#ff8a00') + rond(x, y, R, '#ffc53d') + stippen(x - R * 0.35, y + R * 0.2, 0, R * 0.6, '#ff8a00', 7, 0.5) + Array.from({ length: 16 }, (_, i) => { const a = 2.2 + i * 0.27; return rond(x + Math.cos(a * 1.7) * R * 0.7 * ((i % 4) / 6 + 0.5), y + Math.sin(a * 2.1) * R * 0.75, 7 + i % 3 * 5, '#ffa52e'); }).join('');
    // een hap eruit: rechts en onder, zodat elke schil te zien is
    const taart = q => { const a = -1.15, e = 1.15; return `M${x} ${y}L${x + Math.cos(a) * q} ${y + Math.sin(a) * q}A${q} ${q} 0 0 1 ${x + Math.cos(e) * q} ${y + Math.sin(e) * q}Z`; };
    s += LAAG.map(([, k], i) => pad(taart(r[i]), k, aan === i ? 5 : 2, aan === i ? INKT : PAPIER, `data-cijfer="${i + 1}" style="cursor:pointer"`)).join(''); s += pad(taart(R), 'none', 3);
    if (aan < 6) s += pad(taart(r[aan]) + ' ' + taart(r[aan + 1]), 'none', 4);
    s += LAAG.slice(1, 6).map((_, i) => stippen(x, y, r[i + 1] * 0.97, r[i + 1] + (r[i] - r[i + 1]) * 0.95, LAAG[i + 1][1], 5, 0.6, (px, py) => Math.abs(Math.atan2(py - y, px - x)) < 1.1 && Math.hypot(px - x, py - y) > r[i + 1])).join('') + korrel(b, h) + LAAG.map((_, i) => i === aan ? '' : pad(taart(r[i]), 'none', 2.5, i ? PAPIER : INKT, 'pointer-events="none"')).join('') + pad(taart(r[aan]), 'none', 5, INKT, 'pointer-events="none"');
    s += LAAG.map(([n], i) => { const m = (r[i] + (r[i + 1] || 0)) / 2 || 8, ly = y - R + 14 + i * (2 * R - 28) / 6, a = (i - 3) * 0.24; const p = [x + Math.cos(a) * m, y + Math.sin(a) * m]; return smal ? bordje({ x: b - 24, y: ly, n: i + 1, naar: p, maat: 16, aan: aan === i }) : bordje({ x: x + R + 70, y: ly, n: i + 1, naam: n, naar: p, maat: 16, aan: aan === i }); }).join('');
    el.innerHTML = s; $('ster-lijst').innerHTML = LAAG.map(([n], i) => `<button type="button" data-cijfer="${i + 1}" aria-pressed="${aan === i}"><b>${i + 1}</b>${n}</button>`).join(''); $('ster-tekst').textContent = LAAG[aan][2];
  }
  const klik = e => { const c = e.target.closest('[data-cijfer]'); if (!c) return; const lijst = c.tagName === 'BUTTON'; aan = +c.dataset.cijfer - 1; teken(); if (lijst) $('ster-lijst').children[aan].focus(); };
  $('p-ster').addEventListener('click', klik); $('ster-lijst').addEventListener('click', klik); teken(); opnieuw(teken);

  function rest() {
    const m = +$('ster-m').value; $('o-ster-m').textContent = `${rondaf(m)} zonnen`; const el = $('p-rest'), b = doek(el, 120), x = v => 10 + Math.log(v) / Math.log(60) * (b - 20), smal = b < 520;
    const V = [[1, 8, '#cfe6ff', 'witte dwerg'], [8, 20, '#c9b8ff', smal ? 'neutronen' : 'neutronenster'], [20, 60, INKT, 'zwart gat']];
    el.innerHTML = druk(V.map(([a, e, k], i) => `<rect x="${x(a) + 3}" y="35" width="${x(e) - x(a)}" height="44" fill="${['#5f7bf0', '#a98bff', '#ff8a00'][i]}"/>`).join('') + V.map(([a, e, k, n], i) => `<rect x="${x(a)}" y="30" width="${x(e) - x(a)}" height="44" fill="${k}"/>` + tekst((x(a) + x(e)) / 2, 58, n, { maat: smal ? 14 : 16, vet: 600, kleur: i === 2 ? '#fff' : INKT })).join('') + [1, 8, 20, 60].map(v => tekst(x(v), 98, v, { maat: 15, aan: v === 1 ? 'start' : v === 60 ? 'end' : 'middle' })).join('') + pad(`M${x(m)} 22V32M${x(m)} 72V82`, 'none', 5, ROZE) + pad(`M${x(m) - 10} 8h20l-10 14Z`, ROZE), b, 120);
    $('rest-tekst').textContent = m < 8 ? 'Zo’n ster blaast haar buitenlagen rustig weg. Er blijft een witte dwerg over: een uitgebrande, gloeiende kern zo groot als de aarde. De zon wacht dit over ongeveer vijf miljard jaar.' : m < 20 ? 'De kern stort in tot een bol van ruim twintig kilometer breed, bijna helemaal van neutronen, de deeltjes zonder lading uit atoomkernen. Dat heet een neutronenster. De rest van de ster ontploft: een supernova.' : 'De kern wordt zo zwaar dat ook neutronen hem niet kunnen dragen. Hij stort verder in tot een zwart gat. De grens is niet scherp: ook sommige zwaardere sterren eindigen als neutronenster.';
  }
  $('ster-m').addEventListener('input', rest); rest(); opnieuw(rest);
})();
