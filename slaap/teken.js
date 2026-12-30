/* Tekengereedschap van de slaappagina. De stijl: een doorsnede bij nachtlicht. Kamer, lichaam en meubels zijn bleek,
   en alleen de stoffen hebben een volle kleur. Die kleuren betekenen overal op de pagina hetzelfde:
     paars  = slaapdruk (adenosine)      geel   = licht
     blauw  = melatonine                 oranje = cafeïne
     groen  = de biologische klok        rood   = waar het misgaat
   De tekeningen liggen altijd op een licht vlak, ook op een donker scherm, dus hier staan vaste kleuren. */
(function () {
  'use strict';
  const { f1, reeks } = window.Helder;

  const C = {
    inkt: '#171a3a', lijn: '#5a6080', stil: '#aab0cc', bleek: '#e7e9f6', muur: '#eef0fa', vloer: '#e3dbf0', hout: '#d8c4a8', wit: '#ffffff',
    druk: '#7a4fe0', drukD: '#3d1f85', drukL: '#d6c4ff',
    licht: '#ffd36e', lichtD: '#b07d00',
    mel: '#2f9fe0', melD: '#0d4f78',
    caf: '#ff8a3d', cafD: '#a03c00',
    klok: '#2eab7a', klokD: '#0d5a3c',
    fout: '#ef4760', huid: '#f3cdb4', huidD: '#b8805e', nacht: '#2b3570', schemer: '#6b7bc4'
  };

  const g = (inhoud, x = 0, y = 0, s = 1, draai = 0, meer = '') =>
    `<g transform="translate(${f1(x)} ${f1(y)})${draai ? ` rotate(${f1(draai)})` : ''}${s !== 1 ? ` scale(${Number(s.toFixed(3))})` : ''}" ${meer}>${inhoud}</g>`;
  const pad = (d, vul = 'none', lijn = C.inkt, dik = 3.4) =>
    `<path d="${d}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const vlek = (d, vul) => `<path d="${d}" fill="${vul}"/>`;
  const rond = (x, y, r, vul, lijn = 'none', dik = 3) =>
    `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}"${lijn === 'none' ? '' : ` stroke="${lijn}" stroke-width="${dik}"`}/>`;
  const vak = (x, y, b, h, vul, lijn = 'none', dik = 3, r = 0) =>
    `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(b)}" height="${f1(h)}" rx="${f1(r)}" fill="${vul}"${lijn === 'none' ? '' : ` stroke="${lijn}" stroke-width="${dik}"`}/>`;
  const tekst = (x, y, s, maat = 22, vet = 600, mid = 'middle', kleur = C.inkt) =>
    `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${mid}" font-size="${maat}" font-weight="${vet}" fill="${kleur}">${s}</text>`;

  // toeval dat elke keer hetzelfde uitvalt, zodat een tekening niet verspringt
  const toeval = zaad => () => { zaad = (zaad * 16807) % 2147483647; return (zaad - 1) / 2147483646; };

  /* Een molecuul adenosine: een zeshoek met een staartje, altijd paars. */
  const zeshoek = (r, vul, lijn, dik = 3) => pad(reeks(6, i => `${i ? 'L' : 'M'}${f1(Math.cos(i * Math.PI / 3) * r)} ${f1(Math.sin(i * Math.PI / 3) * r)}`) + 'Z', vul, lijn, dik);
  const adenosine = (s = 1) => g(zeshoek(15, C.druk, C.drukD, 3) + rond(16, 10, 8, C.drukL, C.drukD, 3), 0, 0, s);
  /* Cafeïne: dezelfde zeshoek, maar oranje en met drie armpjes. Dat het ergens op lijkt, is precies waarom het past. */
  const cafeine = (s = 1) => g(zeshoek(15, C.caf, C.cafD, 3) + pad('M-15 -9l-9 -6M15 -9l9 -6M0 18v10', 'none', C.cafD, 4), 0, 0, s);
  /* Een receptor: een kommetje in het membraan waar precies één zeshoek in past. */
  const receptor = (vol, s = 1) => g(pad('M-26 30V6a26 26 0 0 1 52 0v24', C.wit, C.inkt, 3.4) + (vol || ''), 0, 0, s);
  /* Een melatoninedruppel */
  const druppel = (s = 1) => g(pad('M0 -16C10 -4 14 2 14 7a14 14 0 0 1 -28 0c0 -5 4 -11 14 -23Z', C.mel, C.melD, 3), 0, 0, s);
  /* Een zonnetje of lampje: stralen rondom */
  const straal = (r, n, lang, kleur = C.lichtD, dik = 4) => pad(reeks(n, i => { const a = i * 2 * Math.PI / n; return `M${f1(Math.cos(a) * r)} ${f1(Math.sin(a) * r)}L${f1(Math.cos(a) * (r + lang))} ${f1(Math.sin(a) * (r + lang))}`; }), 'none', kleur, dik);

  /* Een staaf die laat zien hoe vol iets is: altijd een vast vak met een gekleurde vulling. */
  function staaf(x, y, b, h, deel, kleur, naam) {
    return vak(x, y, b, h, C.wit, C.inkt, 3, 6) + vak(x + 3, y + h - 3 - (h - 6) * deel, b - 6, (h - 6) * deel, kleur, 'none', 0, 4) +
      (naam ? tekst(x + b / 2, y + h + 26, naam, 20, 600) : '');
  }

  /* De kleur van de lucht buiten, op elk uur van het etmaal. Nacht is middenblauw, geen zwart. */
  function lucht(uur) {
    const u = ((uur % 24) + 24) % 24;
    const dag = Math.max(0, Math.sin(Math.PI * (u - 6) / 12));       // 1 om 12 uur 's middags, 0 's nachts
    const rood = Math.max(0, 1 - Math.abs(u - 7.5) / 2) + Math.max(0, 1 - Math.abs(u - 17.5) / 2);
    const meng = (a, b, f) => a.map((v, i) => Math.round(v + (b[i] - v) * f));
    let k = meng([43, 53, 112], [150, 198, 240], Math.min(1, dag * 1.5));
    k = meng(k, [240, 160, 110], Math.min(0.75, rood * 0.75));
    return `rgb(${k.join(' ')})`;
  }

  window.Teken = { C, g, pad, vlek, rond, vak, tekst, toeval, zeshoek, adenosine, cafeine, receptor, druppel, straal, staaf, lucht, f1, reeks };
})();
