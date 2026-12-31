/* De eerste drie proeven: letters veranderen in het gen voor hemoglobine, een plaats zoeken in al het DNA, en knippen in het echte gen. */
(function () {
  'use strict';
  const { bloedcel, vak, pad, steen, NAAM, toeval, $ } = window.Dna, { f1, reeks } = window.Helder;

  /* ---- 1. negen letters uit het gen voor hemoglobine ---- */
  const ECHT = 'CCTGAGGAG', PLEK = ['aminozuur 5', 'aminozuur 6', 'aminozuur 7'];
  let snoer = [...ECHT];
  const gezien = new Set();
  let gevonden = 0, getoond = false;

  function toestand() {
    const nu = [0, 3, 6].map(i => steen(snoer.slice(i, i + 3).join(''))), oud = [0, 3, 6].map(i => steen(ECHT.slice(i, i + 3)));
    const anders = snoer.filter((l, i) => l !== ECHT[i]).length, mis = nu.map((a, i) => a !== oud[i]);
    if (!anders) return { soort: 'gezond', nu, mis, tekst: 'De gewone volgorde. De bloedcellen zijn rond en soepel en stromen vrij door het vat.' };
    if (nu.includes('*')) return { soort: 'stop', nu, mis, tekst: 'Een van de drietallen is nu een stopteken. De cel stopt daar te vroeg met bouwen, dus dit gen levert geen bruikbaar eiwit voor hemoglobine meer. Dat kan bloedarmoede geven.' };
    if (!mis.includes(true)) return { soort: 'gezond', nu, mis, tekst: 'Er staat een andere letter, maar het drietal hoort nog bij hetzelfde aminozuur. Het eiwit verandert dus niet. Iedereen heeft zulke verschillen in zijn DNA, zonder er iets van te merken.' };
    if (nu[1] === 'V') return { soort: 'sikkel', nu, mis, tekst: 'De mutatie van sikkelcelziekte: een A werd een T, en glutaminezuur werd valine. Het hemoglobine rijgt zich aaneen, de cellen worden krom en stijf en blokkeren het vat.' };
    if (nu[1] === 'K' && !mis[0] && !mis[2]) return { soort: 'anders', nu, mis, tekst: 'Deze variant heet hemoglobine C en geeft meestal milde klachten. Op dezelfde plaats maakt een ander aminozuur dus een groot verschil.' };
    return { soort: 'anders', nu, mis, tekst: 'Hier komt een ander aminozuur in het eiwit. Wat dat doet, kun je niet aan de letters aflezen: soms merk je er niets van, soms valt het eiwit te snel uit elkaar. De bloedcellen worden er niet krom van.' };
  }

  const r = toeval(7), CELLEN = Array.from({ length: 26 }, (_, i) => ({ x: 30 + i * 28 + r() * 12, y: 52 + r() * 118, d: r() * 360, m: 15 + r() * 3 }));
  function vat(soort) {
    let s = vak(0, 0, 760, 222, '#ffd9c9') + vak(0, 14, 760, 194, '#ff9f92') + vak(0, 30, 760, 162, '#fff0e6');
    if (soort === 'sikkel') {
      // kromme cellen stapelen zich op voor de vernauwing, daarachter komt bijna niets meer door
      const q = toeval(3);
      s += pad('M430 30Q520 34 560 78Q600 34 760 30V20H430Z', '#ff9f92') + pad('M430 192Q520 188 560 146Q600 188 760 192V202H430Z', '#ff9f92');
      s += reeks(34, i => { const k = i / 34, x = 556 - k * k * 330 - q() * 30, ruim = Math.min(66, 22 + (556 - x) * 0.5); return bloedcel(x, 111 + (q() - 0.5) * 2 * ruim, 17, i % 5 !== 4, q() * 360); });
      s += bloedcel(60, 80, 17, true, 20) + bloedcel(120, 140, 17, false) + bloedcel(690, 112, 17, false);
    } else s += `<g class="stroomt">${[-784, 0].map(v => `<g transform="translate(${v})">${CELLEN.filter((c, i) => soort !== 'stop' || i % 2).map(c => bloedcel(c.x * 1.04, c.y, c.m, false, 0, soort === 'stop')).join('')}</g>`).join('')}</g>`;
    return s;
  }

  let vorige = '';
  function tekenGen() {
    const t = toestand();
    [...$('snoer').querySelectorAll('.kraal')].forEach((k, i) => {
      k.textContent = snoer[i]; k.dataset.l = snoer[i];
      k.classList.toggle('nieuw', snoer[i] !== ECHT[i]);
      k.setAttribute('aria-label', `Letter ${i + 1} is ${snoer[i]}${snoer[i] !== ECHT[i] ? ', was ' + ECHT[i] : ''}. Klik voor de volgende letter.`);
    });
    [...$('snoer').querySelectorAll('.steen')].forEach((p, i) => { p.innerHTML = `<b>${NAAM[t.nu[i]]}</b>`; p.classList.toggle('mis', t.mis[i]); });
    if (vorige !== t.soort) { vorige = t.soort; $('vat').innerHTML = vat(t.soort); }
    $('gen-tekst').textContent = t.tekst;
    const los = snoer.map((l, i) => l !== ECHT[i] ? i + l : '').filter(Boolean);
    if (los.length === 1) gezien.add(los[0]);
    if (t.soort === 'sikkel' && !gevonden && !getoond) gevonden = gezien.size;
    $('gen-teller').textContent = los.length > 1 ? 'Er zijn nu meer letters tegelijk veranderd. Zet ze terug om er één te testen.'
      : gevonden ? `Sikkelcelmutatie gevonden na ${gevonden} van de 27 mogelijke veranderingen.` : `Geprobeerd: ${gezien.size} van de 27 mogelijke veranderingen.`;
  }
  $('snoer').innerHTML = reeks(3, i => `<div class="drie"><div class="kralen">${reeks(3, () => '<button type="button" class="kraal"></button>')}</div><p class="steen"></p><p class="nr">${PLEK[i]}</p></div>`);
  [...$('snoer').querySelectorAll('.kraal')].forEach((k, i) => k.addEventListener('click', () => { snoer[i] = 'ACGT'['ACGT'.indexOf(snoer[i]) + 1] || 'A'; tekenGen(); }));
  $('gen-terug').addEventListener('click', () => { snoer = [...ECHT]; tekenGen(); });
  $('gen-toon').addEventListener('click', () => { if (!gevonden) getoond = true; snoer = [...'CCTGTGGAG']; tekenGen(); });
  tekenGen();

  /* ---- 2. zoeken: 3 miljard letters, twee strengen, in 3.000 boeken ---- */
  const CODE = 'CTAACAGTTGCTTTTATCAC', BOEKEN = 3000, PLEKKEN = 6e9;
  const kies = (n, k) => { let u = 1; for (let i = 0; i < k; i++) u = u * (n - i) / (i + 1); return u; };
  const q = toeval(11), VOLGORDE = Array.from({ length: BOEKEN }, (_, i) => i);
  for (let i = BOEKEN - 1; i > 0; i--) { const j = Math.floor(q() * (i + 1)); [VOLGORDE[i], VOLGORDE[j]] = [VOLGORDE[j], VOLGORDE[i]]; }
  const HOOGTE = Array.from({ length: BOEKEN }, () => 15 + q() * 6);

  // het aantal plekken dat toevallig ook past, als de letters willekeurig zouden zijn
  const treffers = (n, fout) => { let som = 0; for (let k = 0; k <= Math.min(fout, n); k++) som += kies(n, k) * 3 ** k; return PLEKKEN * Math.min(1, som / 4 ** n); };
  const woord = n => n >= 1e9 ? f1(n / 1e9).toLocaleString('nl-NL') + ' miljard' : n >= 1e6 ? Math.round(n / 1e6).toLocaleString('nl-NL') + ' miljoen' : Number(n.toPrecision(n > 1000 ? 2 : 3)).toLocaleString('nl-NL', { maximumFractionDigits: 0 });

  function tekenZoek() {
    const n = Number($('lengte').value), fout = Number($('fout').value), extra = treffers(n, fout);
    $('o-lengte').textContent = n + (n === 1 ? ' letter' : ' letters');
    $('o-fout').textContent = fout ? fout + (fout === 1 ? ' letter' : ' letters') : 'geen';
    $('code').innerHTML = [...CODE.slice(0, n)].map(l => `<i class="kraal" data-l="${l}">${l}</i>`).join('');
    // hoeveel boeken er minstens één valse plek hebben
    const vals = extra < 0.5 ? 0 : Math.round(BOEKEN * (1 - Math.exp(-extra / BOEKEN)));
    const smal = $('kast').clientWidth < 620, per = smal ? 125 : 150, rijen = BOEKEN / per, fel = new Set(VOLGORDE.slice(1, vals + 1)), goed = VOLGORDE[0];
    let grijs = '', rood = '', plank = '', hier = '';
    for (let i = 0; i < BOEKEN; i++) {
      const x = (i % per) * 5 + 2, y = Math.floor(i / per) * 26 + 24, d = `M${x} ${y}v-${f1(HOOGTE[i])}h4v${f1(HOOGTE[i])}Z`;
      if (i === goed) hier = pad(d, '#8f1d5e', 5, '#8f1d5e'); else if (fel.has(i)) rood += d; else grijs += d;
    }
    for (let k = 0; k < rijen; k++) plank += `M0 ${k * 26 + 24}h${per * 5 + 4}v2h-${per * 5 + 4}Z`;
    $('kast').setAttribute('viewBox', `0 0 ${per * 5 + 4} ${rijen * 26 + 4}`);
    $('kast').innerHTML = pad(grijs, '#e8d9cd') + pad(rood, '#ff8a3d') + pad(plank, '#b98a63') + hier;
    $('zoek-tekst').textContent = extra >= 0.5
      ? `Behalve op de goede plaats past deze gids naar schatting op nog ${woord(extra)} ${Math.round(extra) === 1 ? 'andere plaats' : 'andere plaatsen'}.` + (vals >= BOEKEN - 1 ? ' In elk boek staat er minstens één. Zo’n gids is onbruikbaar.' : n === 20 ? ' Daarom wordt vooraf en achteraf gecontroleerd waar het enzym nog meer knipt.' : '')
      : fout ? 'Naar verwachting past alleen de goede plaats, ook met deze afwijking.' : 'Naar verwachting past alleen de goede plaats nog: één boek van de drieduizend.';
  }
  ['lengte', 'fout'].forEach(id => $(id).addEventListener('input', tekenZoek));
  window.addEventListener('resize', tekenZoek);
  tekenZoek();

  /* ---- 3. knippen in het gen voor β-globine, zoals het is bij sikkelcelziekte ---- */
  const GEZOND = 'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAGGCTGCTGGTGGTCTACCCTTGGACCCAGAGGTTCTTTGAGTCCTTTGGGGATCTGTCCACTCCTGATGCTGTTATGGGCAACCCTAAGGTGAAGGCTCATGGCAAGAAAGTGCTCGGTGCCTTTAGTGATGGCCTGGCTCACCTGGACAACCTCAAGGGCACCTTTGCCACACTGAGTGAGCTGCACTGTGACAAGCTGCACGTGGATCCTGAGAACTTCAGGCTCCTGGGCAACGTGCTGGTCTGTGTGCTGGCCCATCACTTTGGCAAAGAATTCACCCCACCAGTGCAGGCTGCCTATCAGAAAGTGGTGGCTGGTGTGGCTAATGCCCTGGCCCACAAGTATCACTAA';
  const SIKKEL = GEZOND.slice(0, 19) + 'T' + GEZOND.slice(20);
  const START = 3, BREED = 24;                       // het venster begint na het startteken en toont acht drietallen
  const eiwit = dna => { let k = ''; for (let i = 0; i + 3 <= dna.length; i += 3) { const a = steen(dna.slice(i, i + 3)); if (a === '*') return k; k += a; } return k; };
  const GOED = eiwit(GEZOND), LANG = GOED.length;
  const UITLEG = {
    schaar: 'Het enzym knipt achter de letter die je kiest. De cel plakt de einden daarna weer aan elkaar.',
    voorbeeld: 'Het enzym knipt, en je geeft een stuk gezond DNA mee als voorbeeld. Soms neemt de cel dat voorbeeld over en is het gen hersteld. Vaker plakt zij de einden gewoon slordig aan elkaar.',
    base: 'Eén letter wordt chemisch omgezet, zonder het DNA door te knippen. Dat kan alleen van A naar G of terug, en van C naar T of terug.',
    prime: 'Eén letter wordt vervangen door de letter die je kiest. Het DNA bestaat uit twee strengen, en hier wordt er maar één doorgeknipt.'
  };
  const GEREED = { schaar: 'knippen', voorbeeld: 'knippen met voorbeeld', base: 'letter omzetten', prime: 'letter herschrijven' };
  let zin = SIKKEL, gereedschap = 'schaar', inkt = 'A', nieuw = [], gedaan = { uit: '', heel: '' };

  function oordeel() {
    const e = eiwit(zin), n = Math.min(e.length, LANG); let voor = 0, na = 0;
    while (voor < n && e[voor] === GOED[voor]) voor++;
    while (na < n - voor && e[e.length - 1 - na] === GOED[LANG - 1 - na]) na++;
    const anders = e.length - voor - na, mist = LANG - e.length;
    if (e === GOED) return { voor, na, anders, soort: 'heel', tekst: 'Dit gen levert weer het gewone eiwit, voor gezond hemoglobine.' };
    if (!mist && anders === 1 && voor === 6 && e[6] === 'V') return { voor, na, anders, soort: 'sikkel', tekst: 'Volledig eiwit, met valine op plaats 6: hemoglobine S.' };
    if (!mist && anders === 1 && voor === 6 && e[6] === 'A') return { voor, na, anders, soort: 'heel', tekst: 'Volledig eiwit, met alanine op plaats 6: hemoglobine Makassar, een natuurlijke variant die niet ziek maakt.' };
    if (!mist && anders === 1 && voor === 6 && e[6] === 'K') return { voor, na, anders, soort: 'half', tekst: 'Volledig eiwit, met lysine op plaats 6: hemoglobine C, meestal met milde klachten.' };
    if (na > 60) return { voor, na, anders, soort: 'half', tekst: mist > 0 ? `Er ${mist === 1 ? 'ontbreekt 1 aminozuur' : `ontbreken ${mist} aminozuren`}, maar de drietallen erachter kloppen nog. Of dit eiwit werkt, is zo niet te zeggen.` : 'Het eiwit heeft de volle lengte, met ' + (anders === 1 ? 'één ander aminozuur' : 'meer dan één ander aminozuur') + '. Of het werkt, is zo niet te zeggen.' };
    return { voor, na: 0, anders: e.length - voor, soort: 'uit', tekst: e.length < LANG - 5 ? `Na ${e.length} van de ${LANG} aminozuren volgt een stopteken. Dit gen levert geen bruikbaar eiwit.` : 'De drietallen zijn verschoven. Dit gen levert geen bruikbaar eiwit.' };
  }
  function tekenZin(bericht) {
    const o = oordeel(); let klaar = false;
    $('zin').innerHTML = reeks(BREED / 3, i => {
      const van = START + i * 3, w = zin.slice(van, van + 3), a = w.length === 3 ? steen(w) : '', vals = a !== GOED[1 + i];
      const uit = klaar; if (a === '*') klaar = true;
      return `<span class="woord${uit ? ' na-stop' : vals ? ' mis' : ''}"><span>${[...w].map((l, j) => `<button type="button" data-l="${l}" data-i="${van + j}"${nieuw.includes(van + j) ? ' class="nieuw"' : ''} aria-label="${l}, letter ${i * 3 + j + 1}">${l}</button>`).join('')}</span><b>${uit ? 'niet gelezen' : NAAM[a] || ''}</b></span>`;
    });
    if (o.soort === 'uit' && !gedaan.uit) gedaan.uit = GEREED[gereedschap];
    if (o.soort === 'heel' && !gedaan.heel) gedaan.heel = GEREED[gereedschap];
    const m = 740 / Math.max(LANG, o.voor + o.anders + o.na);
    $('keten').innerHTML = vak(0, 6, LANG * m, 28, '#fff', 6, 0) + vak(0, 6, o.voor * m, 28, '#2fae8f') + vak(o.voor * m, 6, Math.max(o.anders ? 5 : 0, o.anders * m), 28, '#8f1d5e') + vak((o.voor + o.anders) * m, 6, o.na * m, 28, '#2fae8f');
    $('zin-tekst').textContent = bericht || UITLEG[gereedschap]; $('keten-tekst').textContent = o.tekst;
    [['uit', 'klus-uit'], ['heel', 'klus-heel']].forEach(([k, id]) => { $(id).classList.toggle('af', !!gedaan[k]); $(id).querySelector('i').textContent = gedaan[k] ? 'Bereikt met ' + gedaan[k] + '.' : ''; });
    $('inkt').hidden = gereedschap !== 'prime';
    document.querySelectorAll('#gereedschap button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === gereedschap));
    document.querySelectorAll('#inkt button').forEach(b => b.setAttribute('aria-pressed', b.textContent === inkt));
  }
  const letter = () => 'ACGT'[Math.floor(Math.random() * 4)];
  // de verdeling volgt Allen e.a. (2018): 13% +1, 18% -1 of -2, 58% -3 of meer; de rest is hier een invoeging van twee
  const plak = i => {
    const lot = Math.random(), achter = i + 1, weg = n => { const van = Math.max(START, achter - Math.ceil(n / 2)); zin = zin.slice(0, van) + zin.slice(van + n); nieuw = []; };
    const bij = s => { zin = zin.slice(0, achter) + s + zin.slice(achter); nieuw = [...s].map((l, k) => achter + k); };
    if (lot < 0.13) { bij(letter()); return 'Bij het plakken kwam er één letter bij. Alles erachter schuift op.'; }
    if (lot < 0.31) { const n = Math.random() < 0.6 ? 1 : 2; weg(n); return `Bij het plakken ${n === 1 ? 'ging één letter' : 'gingen twee letters'} verloren. Alles erachter schuift op.`; }
    if (lot < 0.89) { const n = 3 + Math.floor(Math.random() ** 2 * 15); weg(n); return `Bij het plakken gingen ${n} letters verloren. ` + (n % 3 ? 'Dat is niet door drie deelbaar, dus alle drietallen erachter verschuiven.' : 'Dat is door drie deelbaar, dus de drietallen erachter blijven kloppen.'); }
    bij(letter() + letter()); return 'Bij het plakken kwamen er twee letters bij. Alles erachter schuift op.';
  };
  $('zin').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const i = Number(b.dataset.i); let bericht;
    if (gereedschap === 'schaar') bericht = plak(i);
    else if (gereedschap === 'voorbeeld') {
      if (Math.random() < 0.3) { zin = GEZOND; nieuw = [19]; bericht = 'De cel heeft het voorbeeld overgenomen. De verkeerde letter is hersteld.'; }
      else bericht = 'De cel gebruikte het voorbeeld niet. ' + plak(i);
    } else {
      const was = zin[i], l = gereedschap === 'base' ? { A: 'G', G: 'A', C: 'T', T: 'C' }[was] : inkt;
      zin = zin.slice(0, i) + l + zin.slice(i + 1); nieuw = [i]; bericht = was === l ? `Hier stond al een ${l}.` : `De ${was} is nu een ${l}. De andere letters zijn niet veranderd.`;
    }
    if (zin.length < 300) { zin = SIKKEL; nieuw = []; bericht = 'Er was te veel verdwenen. Het gen staat weer in de beginstand.'; }
    tekenZin(bericht);
    $('zin').querySelector(`[data-i="${i}"]`).focus({ preventScroll: true });
  });
  $('gereedschap').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { gereedschap = b.dataset.g; tekenZin(); } });
  $('inkt').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { inkt = b.textContent; tekenZin(); } });
  $('zin-terug').addEventListener('click', () => { zin = SIKKEL; nieuw = []; gedaan = { uit: '', heel: '' }; tekenZin(); });
  tekenZin();
})();
