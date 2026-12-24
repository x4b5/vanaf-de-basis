/* De eerste drie proeven: letters veranderen in het gen voor hemoglobine, een plek zoeken in al het DNA, en knippen in een zin. */
(function () {
  'use strict';
  const { bloedcel, vak, pad, steen, NAAM, toeval, $ } = window.Dna, { f1, reeks } = window.Helder;

  /* ---- 1. negen letters uit het gen voor hemoglobine ---- */
  const ECHT = 'CCTGAGGAG', PLEK = ['bouwsteen 5', 'bouwsteen 6', 'bouwsteen 7'];
  let snoer = [...ECHT];
  const gezien = new Set();
  let gevonden = 0;

  function toestand() {
    const nu = [0, 3, 6].map(i => steen(snoer.slice(i, i + 3).join(''))), oud = [0, 3, 6].map(i => steen(ECHT.slice(i, i + 3)));
    const anders = snoer.filter((l, i) => l !== ECHT[i]).length, mis = nu.map((a, i) => a !== oud[i]);
    if (!anders) return { soort: 'gezond', nu, mis, tekst: 'Zo hoort het. De cellen zijn rond en soepel en glijden door het vat.' };
    if (nu.includes('*')) return { soort: 'stop', nu, mis, tekst: 'Deze drie letters betekenen stop. De cel houdt halverwege op en maakt van dit recept geen hemoglobine meer. De cellen worden bleek.' };
    if (!mis.includes(true)) return { soort: 'gezond', nu, mis, tekst: 'Een andere letter, maar toch dezelfde bouwsteen. De cel merkt er niets van. Zulke stille verschillen heeft iedereen.' };
    if (nu[1] === 'V' && !mis[0] && !mis[2]) return { soort: 'sikkel', nu, mis, tekst: 'Dit is hem. Eén A werd een T, en dus één andere bouwsteen. De hemoglobine klontert, de cellen trekken krom en lopen vast. Dit is sikkelcelziekte.' };
    if (nu[1] === 'K' && !mis[0] && !mis[2]) return { soort: 'anders', nu, mis, tekst: 'Deze bestaat echt. Hij heet hemoglobine C en geeft meestal milde klachten. Een andere bouwsteen is dus niet altijd een ramp.' };
    return { soort: 'anders', nu, mis, tekst: 'Een andere bouwsteen. Wat dat doet, zie je niet aan de letters. Soms niets, soms veel. Sikkelcellen geeft het niet.' };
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
    if (t.soort === 'sikkel' && !gevonden) gevonden = gezien.size;
    $('gen-teller').textContent = los.length > 1 ? 'Er zijn nu meer letters tegelijk anders. Zet het snoer terug om er één te testen.'
      : gevonden ? `Gevonden, na ${gevonden} van de 27 mogelijke veranderingen.` : `Geprobeerd: ${gezien.size} van de 27 mogelijke veranderingen.`;
  }
  $('snoer').innerHTML = reeks(3, i => `<div class="drie"><div class="kralen">${reeks(3, () => '<button type="button" class="kraal"></button>')}</div><p class="steen"></p><p class="nr">${PLEK[i]}</p></div>`);
  [...$('snoer').querySelectorAll('.kraal')].forEach((k, i) => k.addEventListener('click', () => { snoer[i] = 'ACGT'['ACGT'.indexOf(snoer[i]) + 1] || 'A'; tekenGen(); }));
  $('gen-terug').addEventListener('click', () => { snoer = [...ECHT]; tekenGen(); });
  $('gen-toon').addEventListener('click', () => { snoer = [...'CCTGTGGAG']; tekenGen(); });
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
      ? `Behalve op de goede plek past deze code naar schatting op nog ${woord(extra)} ${Math.round(extra) === 1 ? 'andere plek' : 'andere plekken'}.` + (vals >= BOEKEN - 1 ? ' Er is geen boek zonder. Hier kun je niet knippen.' : n === 20 ? ' Vandaar dat makers vooraf en achteraf nakijken waar de schaar nog meer knipte.' : '')
      : fout ? 'Bijna altijd past alleen de goede plek, ook al let de schaar niet helemaal goed op.' : 'Alleen de goede plek past nog. Eén boek van de drieduizend.';
  }
  ['lengte', 'fout'].forEach(id => $(id).addEventListener('input', tekenZoek));
  window.addEventListener('resize', tekenZoek);
  tekenZoek();

  /* ---- 3. knippen in een zin van woorden van drie letters ---- */
  const ZIN = 'DIEKATEETEENVIS', GOED = ['DIE', 'KAT', 'EET', 'EEN', 'VIS', 'RAT', 'VOS', 'UIL'];
  const UITLEG = {
    schaar: 'Klik op een letter. Daarachter knipt de schaar. De cel plakt de einden snel weer aan elkaar, en dat gaat vaak slordig.',
    voorbeeld: 'Klik op een woord. Je geeft een voorbeeld mee met VOS erin. Met wat geluk schrijft de cel dat over.',
    gum: 'Klik op een letter. Die ene letter wordt vervangen, zonder dat het snoer helemaal doorgaat.'
  };
  let zin = ZIN, gereedschap = 'schaar', inkt = 'R', nieuw = [], gedaan = { uit: '', rat: '' };
  const GEREED = { schaar: 'de schaar', voorbeeld: 'schaar en voorbeeld', gum: 'gum en potlood' };
  const stukken = z => z.match(/.{1,3}/g) || [];

  function tekenZin(bericht) {
    $('zin').innerHTML = stukken(zin).map((w, i) => `<span class="woord${GOED.includes(w) ? '' : ' stuk'}">${[...w].map((l, j) => `<button type="button" data-i="${i * 3 + j}"${nieuw.includes(i * 3 + j) ? ' class="nieuw"' : ''} aria-label="${l}, letter ${i * 3 + j + 1}">${l}</button>`).join('')}</span>`).join('');
    const kapot = stukken(zin).filter(w => !GOED.includes(w)).length;
    if (kapot >= 2 && !gedaan.uit) gedaan.uit = GEREED[gereedschap];
    if (zin === 'DIERATEETEENVIS' && !gedaan.rat) gedaan.rat = GEREED[gereedschap];
    $('zin-tekst').textContent = bericht || UITLEG[gereedschap];
    [['uit', 'klus-uit'], ['rat', 'klus-rat']].forEach(([k, id]) => { $(id).classList.toggle('af', !!gedaan[k]); $(id).querySelector('i').textContent = gedaan[k] ? 'Gelukt met ' + gedaan[k] + '.' : ''; });
    $('inkt').hidden = gereedschap !== 'gum';
    document.querySelectorAll('#gereedschap button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === gereedschap));
    document.querySelectorAll('#inkt button').forEach(b => b.setAttribute('aria-pressed', b.textContent === inkt));
  }
  const plak = i => {
    const lot = Math.random(), achter = i + 1;
    if (lot < 0.4) { zin = zin.slice(0, i) + zin.slice(achter); nieuw = []; return 'De cel verloor één letter bij het plakken. Alles erachter schuift op.'; }
    if (lot < 0.75) { const l = 'AEKNRST'[Math.floor(Math.random() * 7)]; zin = zin.slice(0, achter) + l + zin.slice(achter); nieuw = [achter]; return `De cel plakte er een ${l} tussen. Alles erachter schuift op.`; }
    if (lot < 0.9) { const van = Math.max(0, i - 2); zin = zin.slice(0, van) + zin.slice(van + 3); nieuw = []; return 'De cel verloor drie letters. Omdat je per drie leest, blijft de rest van de zin gewoon staan.'; }
    nieuw = []; return 'Netjes geplakt, er is niets veranderd. De schaar kan nu gewoon nog eens knippen.';
  };
  $('zin').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const i = Number(b.dataset.i); let bericht;
    if (gereedschap === 'schaar') bericht = plak(i);
    else if (gereedschap === 'voorbeeld') {
      if (Math.random() < 0.5) { const w = i - i % 3; zin = zin.slice(0, w) + 'VOS' + zin.slice(w + 3); nieuw = [w, w + 1, w + 2]; bericht = 'Gelukt: de cel heeft het voorbeeld overgeschreven.'; }
      else bericht = 'De cel keek niet naar het voorbeeld. ' + plak(i);
    } else { zin = zin.slice(0, i) + inkt + zin.slice(i + 1); nieuw = [i]; bericht = `Alleen deze letter is nu een ${inkt}. De rest staat er nog precies zo.`; }
    if (zin.length < 6) { zin = ZIN; nieuw = []; bericht = 'Er bleef bijna niets over. Hier is een nieuwe zin.'; }
    tekenZin(bericht);
    $('zin').querySelector(`[data-i="${Math.min(i, zin.length - 1)}"]`).focus({ preventScroll: true });
  });
  $('gereedschap').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { gereedschap = b.dataset.g; tekenZin(); } });
  $('inkt').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { inkt = b.textContent; tekenZin(); } });
  $('zin-terug').addEventListener('click', () => { zin = ZIN; nieuw = []; tekenZin(); });
  tekenZin();
})();
