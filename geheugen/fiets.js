/* Bouw uit je hoofd een fiets. De drie vragen (frame, trappers, ketting) zijn die van Rebecca Lawson (2006). */
(function () {
  'use strict';
  const T = window.Teken, B = window.Bewaar, { $ } = T, el = $('p-fiets'), tekst = $('fiets-tekst'), knop = $('fiets-knop');
  const ACHTER = [130, 190], VOOR = [430, 190], ZADEL = [225, 84], STUUR = [388, 82], BAL = [398, 112], AS = [258, 196], R = 72;
  const DEEL = [
    { naam: 'Frame', goed: 1, opties: ['A', 'B', 'C'], weet: 'De stang loopt van de trappers schuin omhoog naar het stuur. Zit er een stang aan de voorste as vast, dan kan het wiel niet meer draaien en kun je niet sturen.', fout: 'het frame' },
    { naam: 'Trappers', goed: 2, opties: ['Voorwiel', 'Achterwiel', 'Ertussenin'], weet: 'De trappers zitten tussen de wielen, onder je zadel.', fout: 'de trappers' },
    { naam: 'Ketting', goed: 0, opties: ['Naar achteren', 'Naar voren', 'Om beide wielen'], weet: 'De ketting gaat van de trappers naar het achterwiel. Liep hij ook naar het voorwiel, dan zou hij klem komen te zitten zodra je stuurt.', fout: 'de ketting' }];
  const keus = [-1, -1, -1]; let na = false;
  const p = (...a) => 'M' + a.map(x => x.join(' ')).join('L');
  function teken() {
    const b = el.getBoundingClientRect().width || 560; el.setAttribute('viewBox', '30 20 500 260'); el.style.aspectRatio = '500 / 260'; el.style.maxHeight = '420px';
    const tr = keus[1] === 0 ? VOOR : keus[1] === 1 ? ACHTER : AS, kleur = i => na ? (keus[i] === DEEL[i].goed ? '#2b8a5f' : T.ROOD) : T.INK, dik = b < 420 ? 9 : 7;
    let t = [ACHTER, VOOR].map(w => T.stip(...w, R, '#f4faf8', T.INK, 7) + Array.from({ length: 10 }, (_, i) => { const h = i / 10 * Math.PI; return T.lijn(`M${T.f(w[0] - Math.cos(h) * R)} ${T.f(w[1] - Math.sin(h) * R)}L${T.f(w[0] + Math.cos(h) * R)} ${T.f(w[1] + Math.sin(h) * R)}`, '#c4d4d4', 1.5); }).join('')).join('');
    t += T.lijn(p(STUUR, BAL, VOOR), T.INK, dik) + T.lijn('M388 82q-4 -14 -26 -10q-14 4 -20 14', T.INK, dik); // stuur en vork
    if (keus[0] === 0) t += T.lijn(p(ZADEL, BAL), kleur(0), dik) + T.lijn(p(ZADEL, ACHTER, VOOR), kleur(0), dik) + T.lijn(p(ZADEL, AS), kleur(0), dik);
    if (keus[0] === 1) t += T.lijn(p([232, 104], BAL, AS, ACHTER, [232, 104]), kleur(0), dik) + T.lijn(p(ZADEL, AS), kleur(0), dik);
    if (keus[0] === 2) t += T.lijn(p([232, 104], BAL), kleur(0), dik) + T.lijn(p([232, 104], VOOR), kleur(0), dik) + T.lijn(p(ZADEL, AS, ACHTER, [232, 104]), kleur(0), dik);
    if (keus[0] < 0) t += T.lijn(p(ZADEL, [232, 110]), T.INK, dik);
    t += T.vlak('M196 80q30 -10 58 2q-4 12 -26 8q-22 6 -32 -10Z', T.INK);
    if (keus[2] >= 0) { const van = keus[1] < 0 ? AS : tr, doel = keus[2] === 0 ? ACHTER : VOOR, lus = (a, c, r1, r2) => { const h = Math.atan2(c[1] - a[1], c[0] - a[0]), nx = -Math.sin(h), ny = Math.cos(h); return `M${T.f(a[0] + nx * r1)} ${T.f(a[1] + ny * r1)}L${T.f(c[0] + nx * r2)} ${T.f(c[1] + ny * r2)}M${T.f(a[0] - nx * r1)} ${T.f(a[1] - ny * r1)}L${T.f(c[0] - nx * r2)} ${T.f(c[1] - ny * r2)}`; };
      const d = keus[2] === 2 ? lus(ACHTER, VOOR, 13, 13) : van === doel ? '' : lus(van, doel, 17, 11); t += (d ? T.lijn(d, kleur(2), 4, 'stroke-dasharray="3 6"') : '') + T.stip(...(keus[2] === 2 ? ACHTER : doel), 11, '#fff', kleur(2), 4) + (keus[2] === 2 ? T.stip(...VOOR, 11, '#fff', kleur(2), 4) : ''); }
    if (keus[1] >= 0) t += T.stip(...tr, 17, '#fff', kleur(1), 5) + T.lijn(`M${tr[0] - 26} ${tr[1] - 24}L${tr[0] + 26} ${tr[1] + 24}`, kleur(1), 6) + T.lijn(`M${tr[0] - 38} ${tr[1] - 24}h22M${tr[0] + 16} ${tr[1] + 24}h22`, kleur(1), 8);
    el.innerHTML = t;
  }
  const zetters = DEEL.map((d, i) => T.keuze($(`fiets-${i}`), d.opties, k => { keus[i] = k; na = false; teken(); knop.disabled = keus.includes(-1); tekst.textContent = keus.includes(-1) ? 'Kies alle drie de onderdelen.' : 'Tevreden? Laat hem dan nakijken.'; }));
  knop.addEventListener('click', () => { na = true; teken(); const mis = DEEL.filter((d, i) => keus[i] !== d.goed); tekst.textContent = mis.length ? `Deze fiets rijdt niet. Mis: ${mis.map(d => d.fout).join(' en ')}. ${mis.map(d => d.weet).join(' ')}` : 'Deze fiets rijdt. Frame, trappers en ketting zitten alle drie goed. Dat lukt lang niet iedereen.'; B.zet('fiets', 3 - mis.length); });
  knop.disabled = true; T.opnieuw(teken); void zetters;
})();
