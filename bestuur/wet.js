/* De weg van een wet, en zelf een wet door twee Kamers brengen. De acht fracties in dit spel zijn verzonnen: elk heeft een wens
   (jaren zwemles, deel dat het Rijk betaalt) en een speelruimte. Ze stemt voor als de tekst dicht genoeg bij haar wens ligt. */
(function () {
  'use strict';
  const { $, nl, altijd, breed, zet, t, zetel, groep, f1, INKT, ROOD, LIJN, VEL } = Teken, { steun, afstand } = Reken;
  const STAP = [
    ['Ministerie', 'Ambtenaren schrijven de tekst en een toelichting, vaak na overleg met wie ermee te maken krijgt. Soms kan iedereen via internet reageren. Ook een Kamerlid mag een wet voorstellen: een initiatiefwet.'],
    ['Ministerraad', 'Alle ministers bespreken het voorstel, elke week achter gesloten deuren. Na het besluit verdedigen ze het samen, ook wie tegen was.'],
    ['Raad van State', 'Juristen kijken of de wet uitvoerbaar is en niet botst met de Grondwet of verdragen. Het advies bindt niet, maar de minister moet er schriftelijk op antwoorden.'],
    ['Tweede Kamer', 'Eerst schriftelijke vragen in een commissie, dan een debat. Kamerleden kunnen met een amendement de tekst wijzigen. Daarna volgt de stemming. Dit is de plek waar het meeste nog kan veranderen.'],
    ['Eerste Kamer', 'Opnieuw een commissie en een debat. Alleen is de keus hier ja of nee. Verwerpt de Eerste Kamer de wet, dan is die van tafel.'],
    ['Handtekening', 'De Koning en de verantwoordelijke minister ondertekenen. Vanaf dat moment is het voorstel een wet.'],
    ['Staatsblad', 'De wet wordt gepubliceerd. In de wet zelf of in een later besluit staat vanaf welke dag ze geldt.'],
  ];
  $('weg').innerHTML = STAP.map((s, i) => `<li><button type="button" data-i="${i}" aria-pressed="${i === 3}"><b>${i + 1}</b><span>${s[0]}</span></button></li>`).join('');
  const toon = i => { $('weg-tekst').innerHTML = `<h3>${STAP[i][0]}</h3><p>${STAP[i][1]}</p>`; }; toon(3); groep($('weg'), b => toon(+b.dataset.i));

  const F = [['A', 34, 10, 84, 90, 37], ['B', 29, 8, 28, 80, 36], ['C', 24, 16, 81, 68, 32], ['D', 20, 14, 18, 52, 45], ['E', 16, 6, 17, 38, 42], ['F', 13, 12, 79, 30, 41], ['G', 8, 5, 14, 69, 30], ['H', 6, 4, 31, 66, 33]].map(([naam, tk, ek, x, y, ruimte]) => ({ naam, tk, ek, wens: [x, y], ruimte }));
  const jaren = $('jaren'), rijk = $('rijk'), punt = () => [jaren.value * 100 / 12, rijk.value * 5];
  let fase = 'tk', dagen = 0, beurt = 0, bekend = false, zin = '';
  const tel = (ja, k) => F.reduce((s, f, i) => s + (ja[i] ? f[k] : 0), 0);
  // een kaart van alle mogelijke teksten: links weinig zwemles, rechts veel; onder betaalt de gemeente, boven het Rijk
  function kaart(el, ja, p, extra = '') {
    const w = breed(el), h = Math.min(430, w * .8), x0 = 14, y0 = 14, bw = w - 28, bh = h - 52, X = a => x0 + bw * a / 100, Y = b => y0 + bh * (1 - b / 100);
    let s = `<rect width="${w}" height="${h}" rx="12" fill="${VEL}"/><rect x="${x0}" y="${y0}" width="${bw}" height="${bh}" fill="#fff" stroke="${LIJN}"/>`;
    for (let i = 1; i < 6; i++) s += `<path d="M${X(i * 100 / 6)} ${y0}V${y0 + bh}" stroke="#e3e8ef"/>`; for (let i = 1; i < 4; i++) s += `<path d="M${x0} ${Y(i * 25)}H${x0 + bw}" stroke="#e3e8ef"/>`;
    F.forEach((f, i) => { const r = 9 + Math.sqrt(f.tk) * 2.3 * Math.min(1, w / 520), a = X(f.wens[0]), b = Y(f.wens[1]); s += `<path d="M${a} ${b}L${X(p[0])} ${Y(p[1])}" stroke="${ja[i] ? ROOD : '#c3cbd7'}" stroke-width="${ja[i] ? 2 : 1}" ${ja[i] ? '' : 'stroke-dasharray="3 5"'}/>`; });
    F.forEach((f, i) => { const r = 9 + Math.sqrt(f.tk) * 2.3 * Math.min(1, w / 520), a = X(f.wens[0]), b = Y(f.wens[1]); s += `<circle cx="${a}" cy="${b}" r="${f1(r)}" fill="${ja[i] ? ROOD : '#fff'}" stroke="${ja[i] ? '#8f1220' : INKT}" stroke-width="2"/>` + t(a, b + 5.5, f.naam, { m: 16, v: 1, k: ja[i] ? '#fff' : INKT }); });
    s += extra && extra(X, Y); const a = X(p[0]), b = Y(p[1]);
    s += `<g transform="translate(${f1(a)} ${f1(b)})"><path d="M-12 -15H7L12 -10V15H-12Z" fill="#ffd54a" stroke="${INKT}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-6 -5H6M-6 1H6M-6 7H3" stroke="${INKT}" stroke-width="2"/></g>`;
    const kort = w < 520; zet(el, w, h, s + t(x0, h - 14, kort ? 'weinig les' : 'geen zwemles', { a: 'start', m: 14 }) + t(w - 14, h - 14, kort ? 'veel les' : 'zes jaar zwemles', { a: 'end', m: 14 }) + t(x0 + 8, y0 + 18, 'Rijk betaalt', { a: 'start', m: 14 }) + t(x0 + 8, y0 + bh - 8, 'gemeente betaalt', { a: 'start', m: 14 }));
    return { x0, y0, bw, bh };
  }
  function balk(el, ja, k, nodig, dicht) {
    const w = breed(el), kol = 25, rijen = k === 'tk' ? 6 : 3, st = (w - 24) / kol, h = rijen * st + 58, plek = []; let i = 0, s = `<rect width="${w}" height="${h}" rx="12" fill="${VEL}"/>`; const n = tel(ja, k);
    F.map((f, j) => [f, ja[j]]).sort((a, b) => b[1] - a[1]).forEach(([f, j]) => { for (let z = 0; z < f[k]; z++, i++) plek.push(zetel(12 + st * (Math.floor(i / rijen) + .5), 46 + st * (i % rijen + .5), st * .4, j && !dicht)); });
    s += plek.join('') + t(12, 30, dicht ? 'Nog niet aan zet' : `${n} voor, ${(k === 'tk' ? 150 : 75) - n} tegen`, { a: 'start', m: 17, v: 1 }) + t(w - 12, 30, `nodig: ${nodig}`, { a: 'end', m: 14 }); zet(el, w, h, s); return n;
  }
  let vlak;
  function alles() {
    const p = punt(), ja = steun(F, p), tk = tel(ja, 'tk'), ek = tel(ja, 'ek'), j = jaren.value / 2;
    $('o-jaren').textContent = j ? `${nl(j, j % 1 ? 1 : 0)} jaar` : 'geen'; $('o-rijk').textContent = `${rijk.value * 5}%`;
    vlak = kaart($('wetkaart'), ja, p); balk($('wet-tk'), ja, 'tk', 76); balk($('wet-ek'), ja, 'ek', 38, !bekend);
    $('stem').textContent = fase === 'tk' ? 'Breng in stemming in de Tweede Kamer' : fase === 'ek' ? 'Breng in stemming in de Eerste Kamer' : 'Begin aan een nieuwe wet';
    $('intrek').hidden = fase !== 'ek' || ek >= 38; jaren.disabled = rijk.disabled = fase !== 'tk';
    $('wet-tekst').textContent = zin || (tk >= 76 ? `Met deze tekst heb je ${tk} stemmen in de Tweede Kamer.` : `Met deze tekst heb je ${tk} stemmen in de Tweede Kamer, ${76 - tk} te weinig. Schuif aan de tekst, of klik op de kaart.`);
    $('dagen').textContent = dagen ? `Onderweg: ongeveer ${dagen} dagen` : '';
  }
  const schuif = () => { zin = ''; alles(); }; [jaren, rijk].forEach(e => e.addEventListener('input', schuif));
  $('wetkaart').addEventListener('click', e => { if (fase !== 'tk') return; const r = $('wetkaart').getBoundingClientRect(), a = (e.clientX - r.left - vlak.x0) / vlak.bw, b = 1 - (e.clientY - r.top - vlak.y0) / vlak.bh; jaren.value = Math.round(12 * a); rijk.value = Math.round(20 * b); schuif(); });
  $('stem').addEventListener('click', () => {
    const ja = steun(F, punt()), tk = tel(ja, 'tk'), ek = tel(ja, 'ek');
    if (fase === 'klaar') { fase = 'tk'; dagen = beurt = 0; bekend = false; zin = ''; jaren.value = 6; rijk.value = 4; }
    else if (fase === 'tk') { dagen += 188; beurt++; if (tk < 76) zin = `Verworpen met ${tk} tegen ${150 - tk}. Verander de tekst en probeer het opnieuw.`; else { fase = 'ek'; bekend = true; zin = `Aangenomen met ${tk} tegen ${150 - tk}. In de Eerste Kamer zijn dezelfde fracties anders verdeeld, en de tekst ligt nu vast. ` + (ek >= 38 ? 'Het ziet er goed uit.' : `Je komt er ${38 - ek} stemmen tekort. Breng je de wet toch in stemming, of verander je hem eerst met een novelle, een extra wet die de tekst aanpast?`); } }
    else { dagen += 33; if (ek >= 38) { fase = 'klaar'; zin = `Aangenomen met ${ek} tegen ${75 - ek}. Je wet staat in het Staatsblad, na ${beurt} ${beurt === 1 ? 'ronde' : 'rondes'} langs de Tweede Kamer.`; } else { fase = 'tk'; zin = `Verworpen met ${ek} tegen ${75 - ek}. De wet is van tafel. Je moet helemaal terug naar de Tweede Kamer, met een andere tekst.`; } }
    alles();
  });
  $('intrek').addEventListener('click', () => { fase = 'tk'; zin = 'Met een novelle mag je de tekst aanpassen, maar de Tweede Kamer moet er opnieuw over stemmen. Zoek een tekst waar beide Kamers mee kunnen leven.'; alles(); });
  altijd(alles);

  /* Geen enkele tekst is veilig: zoek steeds een tekst die een meerderheid liever heeft dan de vorige (McKelvey 1976).
     Uit alle teksten op het rooster die winnen kiezen we de tekst die het verst van het midden ligt. */
  const MID = [F.reduce((s, f) => s + f.tk * f.wens[0], 0) / 150, F.reduce((s, f) => s + f.tk * f.wens[1], 0) / 150]; let pad = [MID];
  const liever = (a, b) => F.reduce((s, f) => s + (afstand(f.wens, a) < afstand(f.wens, b) - 1e-9 ? f.tk : 0), 0);
  function dwaal() {
    const nu = pad.at(-1), s = pad.length;
    kaart($('dwaalkaart'), F.map(() => false), nu, (X, Y) => `<path d="M${pad.map(q => `${f1(X(q[0]))} ${f1(Y(q[1]))}`).join('L')}" fill="none" stroke="${ROOD}" stroke-width="3" stroke-linejoin="round"/>` + pad.slice(0, -1).map(q => `<circle cx="${f1(X(q[0]))}" cy="${f1(Y(q[1]))}" r="5" fill="${ROOD}"/>`).join(''));
    $('dwaal-tekst').textContent = s < 2 ? 'De tekst begint bij het gemiddelde van alle wensen, waarbij grote fracties zwaarder meetellen. Is er een tekst die een meerderheid liever heeft?' : `Tegenvoorstel ${s - 1} wint van de vorige tekst met ${liever(nu, pad.at(-2))} stemmen. De tekst ligt nu ${nl(afstand(nu, MID))} punten van het midden, op een kaart van 100 bij 100 punten.`;
  }
  $('dwaal').addEventListener('click', () => { const nu = pad.at(-1); let best = null, ver = -1; for (let x = 0; x <= 100; x += 2) for (let y = 0; y <= 100; y += 2) { const q = [x, y], d = afstand(q, MID); if (d > ver && liever(q, nu) >= 76) { best = q; ver = d; } } if (best) pad.push(best); dwaal(); });
  $('dwaal-weer').addEventListener('click', () => { pad = [MID]; dwaal(); }); altijd(dwaal);
})();
