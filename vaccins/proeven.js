/* Wat de lezer zelf kan doen, en welk stuk tekst bij welke plaat hoort. S is de stand waar platen.js naar kijkt. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), alle = (s, in_ = document) => [...in_.querySelectorAll(s)];
  const P = window.Platen, Z = window.Zoom, C = window.Teken.C, klem = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { maximumFractionDigits: d }), pct = (v, d = 0) => getal(v * 100, d) + '%';
  const S = {
    station: '', ziek: 0, anti: 0, dag: 0, soort: 'zwak', vol: 1, cel: 'los', vlucht: 0, mrna: 1, stekels: 0, deel: 0, letter: 34, recept: 'griep', proton: 0,
    rna: [], echt: [], lees: 0, keten: [], klaar: false, vermomd: true, gc: [], klacht: 'moe', dorp: []
  };
  Z.met(() => S);
  const zeg = (id, tekst, soort = '') => { const e = $(id); e.innerHTML = tekst; e.className = 'gevolg ' + soort; };
  const druk = (knoppen, gekozen) => knoppen.forEach(b => b.setAttribute('aria-pressed', b === gekozen));
  const lijn = (ptn, kleur, stippel) => `<path d="M${ptn.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${kleur}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"${stippel ? ' stroke-dasharray="1 8"' : ''}/>`;

  let loop = 0;
  function speel(duur, doe, einde = () => {}) {
    cancelAnimationFrame(loop);
    if (Z.rustig()) { doe(1); return einde(); }
    let begin = null;
    const stap = t => { begin ??= t; const f = Math.min(1, (t - begin) / duur); doe(f); if (f < 1) loop = requestAnimationFrame(stap); else einde(); };
    loop = requestAnimationFrame(stap);
  }

  /* ---- 1. virusdynamica: het model met beperkte doelcellen ----
     dU = -bUV, dI = bUV - dI, dV = pI - cV. Parameters van Hernandez-Vargas en Velasco-Hernandez (2020), besmetting 3 dagen voor klachten.
     Antistoffen verlagen b met een factor 1 - e(t). */
  const B = 4.71e-8, DELTA = 1.07, PP = 3.07, CC = 2.4, U0 = 4e8, R0 = U0 * PP * B / (CC * DELTA), DAGEN = 16; let baan = [], PIEK = 0;
  const eps = (t, start, dag) => Math.max(start, .995 / (1 + Math.exp(-(t - dag) * 1.8)));
  function model() {
    const start = Number($('eps').value) / 100, dag = Number($('respons').value), dt = .004; let U = U0, I = 0, V = .31; baan = []; let top = 0;
    for (let i = 0; i <= DAGEN / dt; i++) { const t = i * dt, e = eps(t, start, dag); if (i % 25 === 0) baan.push([t, V, e]); top = Math.max(top, V); const inf = B * (1 - e) * U * V; U = Math.max(0, U - inf * dt); I += (inf - DELTA * I) * dt; V += (PP * I - CC * V) * dt; }
    PIEK = PIEK || top; // de eerste keer staat het model op 'geen afweer'
    const x = t => 40 + t / DAGEN * 350, y = v => 132 - klem(Math.log10(Math.max(v, 1e-2)) + 1, 0, 10) / 10 * 118, r = R0 * (1 - start);
    $('eps-uit').textContent = $('eps').value + '%'; $('respons-uit').textContent = 'dag ' + dag;
    $('baan').innerHTML = [0, 3, 6].map(e => `<path d="M40 ${y(10 ** e)}H390" stroke="${C.inkt}" stroke-opacity=".18"/><text x="34" y="${y(10 ** e) + 4}" text-anchor="end">10<tspan dy="-5" font-size="10">${e}</tspan></text>`).join('') + [0, 4, 8, 12, 16].map(d => `<text x="${x(d)}" y="150" text-anchor="middle">${d}</text>`).join('') + lijn(baan.map(p => [x(p[0]), y(p[1])]), C.stekel) + lijn(baan.map(p => [x(p[0]), 132 - p[2] * 118]), C.anti, 1) + `<path id="nu-lijn" d="" stroke="${C.inkt}" stroke-width="2"/>`;
    const deel = 1 - U / U0;
    zeg('model-tekst', r < 1 ? 'Het virus komt niet op gang. Er zijn al zoveel antistoffen dat elke besmette cel gemiddeld minder dan één andere besmet.' : top > 1e7 ? `De piek ligt rond de 10<sup>${Math.round(Math.log10(top))}</sup> virusdeeltjes per milliliter. Bijna alle cellen die het virus kan bereiken, raken besmet. De antistoffen komen te laat.` : `Je raakt wel besmet, maar de piek is ongeveer ${getal(Number((PIEK / top).toPrecision(1)))} keer lager dan wanneer je afweer het virus nog niet kent. Van de cellen die het virus kan bereiken, raakt ${deel < .001 ? 'minder dan 0,1%' : pct(deel, deel < .01 ? 1 : 0)} besmet.`, r < 1 ? 'ok' : top > 1e7 ? 'fout' : '');
    $('model-r').innerHTML = `Reproductiegetal bij besmetting: ${getal(R0, 1)} × (1 − ${getal(start, 2)}) = <b>${getal(r, 1)}</b>. Besmet: ${pct(deel, deel < .01 ? 2 : 0)} van de vatbare cellen.`; dagzet();
  }
  function dagzet() { const d = Number($('dag').value), [, v, e] = baan[Math.min(baan.length - 1, Math.round(d * 10))], x = 40 + d / DAGEN * 350; S.dag = d; S.ziek = klem((Math.log10(Math.max(v, 1)) - .5) / 7); S.anti = e; $('dag-uit').textContent = 'dag ' + String(d).replace('.', ','); $('nu-lijn').setAttribute('d', `M${x} 10V132`); Z.teken(); }
  ['eps', 'respons'].forEach(i => $(i).addEventListener('input', () => { alle('#keer button').forEach(b => b.setAttribute('aria-pressed', false)); model(); }));
  $('dag').addEventListener('input', dagzet);
  alle('#keer button').forEach(b => b.addEventListener('click', () => { [$('eps').value, $('respons').value] = b.dataset.keer.split(','); model(); druk(alle('#keer button'), b); }));

  /* ---- 2. platforms ---- */
  const SPUIT = {
    zwak: ['Een virus dat zich nog kan vermeerderen, maar je nauwelijks ziek maakt. Het gedraagt zich als een echte besmetting en is dus vanzelf verdacht. De bescherming is vaak sterk en duurt lang.', 'Niet geschikt bij een ernstig verzwakte afweer of in de zwangerschap. Voorbeelden: de vaccins tegen bof, mazelen en rodehond (samen de BMR-prik), tegen waterpokken en tegen gele koorts.', 'Het virus besmet cellen, dus het antigeen verschijnt op MHC I én MHC II. Zijn eigen RNA of DNA activeert het aangeboren afweersysteem.'],
    dood: ['Hele virusdeeltjes, onschadelijk gemaakt met bijvoorbeeld formaldehyde. Ze besmetten geen cellen meer. Je hebt daardoor vaak meer prikken nodig.', 'Voorbeeld: de prik tegen polio.', 'Het antigeen komt vooral van buiten op MHC II. De respons bestaat vooral uit CD4-T-cellen en antistoffen. De behandeling kan epitopen, de herkenningsplekken, vervormen.'],
    stuk: ['Eén gezuiverd eiwit van het virus. Dat is op zichzelf niet verdacht. Daarom gaat er een hulpstof bij die de afweer wekt, een <b>adjuvans</b>. Dat is bijvoorbeeld een aluminiumzout.', 'Voorbeelden: de vaccins tegen hepatitis B, een leverontsteking, en tegen HPV, een virus dat onder meer baarmoederhalskanker kan veroorzaken.', 'Geeft weinig CD8-T-cellen. De eiwitten worden meestal in gist- of insectencellen gemaakt. Bij HPV vormen ze lege virusmantels.'],
    mrna: ['Alleen de bouwinstructie voor één eiwit. Je eigen cellen maken het antigeen. Het vetdeeltje eromheen geeft het teken van gevaar.', 'Moet koud bewaard worden en geeft vrij vaak korte klachten. Voorbeelden: de vaccins tegen COVID-19 van Pfizer/BioNTech en Moderna.', 'Het antigeen komt via het cytosol op MHC I, en na afgifte of celdood ook op MHC II. Het lipidedeeltje werkt zelf als adjuvans.']
  };
  alle('#soort button').forEach(b => b.addEventListener('click', () => { S.soort = b.dataset.soort; druk(alle('#soort button'), b); const [t, v, d] = SPUIT[S.soort]; zeg('soort-tekst', t); $('soort-bij').textContent = v; $('soort-diep').textContent = d; speel(900, f => { S.vol = f; Z.teken(); }); }));

  /* ---- 3. de cel in ---- */
  const CELTEKST = {
    los: ['Enzymen buiten de cel knippen het RNA in stukken. Wat heel blijft, komt niet binnen: de streng is groot en negatief geladen, en kan niet door de vette wand van de cel.', 'fout'],
    vet: ['De wand van de cel stulpt naar binnen en neemt het deeltje op in een blaasje, het <b>endosoom</b>. Daar moet het RNA nog uit. Bij een vergelijkbaar deeltje kwam maar 1 tot 2% van het RNA vrij.', 'ok'],
    kern: ['Het blijft buiten de kern. Om naar binnen te gaan is een signaal nodig dat dit molecuul niet heeft. Het hoeft er ook niet heen, want de ribosomen zitten buiten de kern.', '']
  };
  alle('#cel-proef button').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.cel; S.cel = k; druk(alle('#cel-proef button'), b); zeg('cel-tekst', 'Bekijk de tekening.');
    speel(k === 'kern' ? 2200 : 3400, f => { S.vlucht = f; Z.teken(); }, () => { zeg('cel-tekst', ...CELTEKST[k]); if (k === 'vet') $('naar-kern').disabled = false; });
  }));

  /* ---- 4. het lipidenanodeeltje ---- */
  const DEELTEKST = [
    'De bouwinstructie: één streng van 4.284 letters, sterk negatief geladen.',
    'Het vet dat van lading wisselt. In het vaccin van Pfizer/BioNTech heet het <b>ALC-0315</b>. Bij het maken van het vaccin is het positief geladen, zodat het negatieve RNA eraan hecht. In het bloed is het vrijwel neutraal en valt het deeltje niet op. Het is bijna de helft van alle vetmoleculen.',
    '<b>DSPC</b>, familie van de vetten in de wand van een cel. Het vormt mee de buitenlaag en houdt het deeltje stabiel.',
    '<b>Cholesterol</b> vult de gaten tussen de andere vetten en regelt hoe stijf het deeltje is.',
    '<b>PEG-lipide</b>, een vet met een lange keten die naar buiten steekt. Die ketens voorkomen dat deeltjes aan elkaar plakken. PEG wordt genoemd als mogelijke oorzaak van sommige allergische reacties, maar dat is niet bewezen.'
  ];
  $('delen').innerHTML = P.DELEN.map(([, naam], i) => `<button type="button" data-cijfer="${i + 1}"><b>${i + 1}</b>${naam}</button>`).join('');
  function deel(i) { S.deel = i; druk(alle('#delen button'), alle('#delen button')[i]); zeg('deel-tekst', DEELTEKST[i]); Z.teken(); }
  alle('#delen button').forEach((b, i) => b.addEventListener('click', () => deel(i)));
  function zuur() {
    const pH = Number($('ph').value), pK = Number($('pka').value), f = 1 / (1 + 10 ** (pH - pK)), x = p => 40 + (p - 4) / 5 * 350, y = v => 116 - v * 104; S.proton = f;
    $('ph-uit').textContent = 'pH ' + pH.toFixed(1).replace('.', ','); $('pka-uit').textContent = 'pKa ' + pK.toFixed(1).replace('.', ',');
    $('zuur').innerHTML = `<rect x="${x(7.35)}" y="10" width="${x(7.45) - x(7.35)}" height="106" fill="${C.stekel}" opacity=".35"/><rect x="${x(5)}" y="10" width="${x(6.5) - x(5)}" height="106" fill="#ffe1d3"/><text x="${x(5.75)}" y="24" text-anchor="middle">endosoom</text><text x="${x(7.5)}" y="24">bloed</text><path d="M40 116H390" stroke="${C.inkt}" stroke-opacity=".3"/>` + [4, 5, 6, 7, 8, 9].map(p => `<text x="${x(p)}" y="134" text-anchor="middle">${p}</text>`).join('') + lijn(Array.from({ length: 51 }, (_, i) => { const p = 4 + i / 10; return [x(p), y(1 / (1 + 10 ** (p - pK)))]; }), '#e8590c') + `<circle cx="${x(pH)}" cy="${y(f)}" r="8" fill="#ffe04d" stroke="${C.inkt}" stroke-width="3"/>`;
    const bloed = 1 / (1 + 10 ** (7.4 - pK)), endo = 1 / (1 + 10 ** (5.5 - pK));
    zeg('zuur-tekst', `Geladen: <b>${pct(f, f < .1 ? 1 : 0)}</b> bij deze pH. Met deze pKa is ${pct(bloed, bloed < .1 ? 1 : 0)} geladen in bloed en ${pct(endo)} in een laat endosoom. ${bloed > .3 ? 'Te veel lading in het bloed: het deeltje kleeft aan eiwitten en celmembranen.' : endo < .5 ? 'Te weinig lading in het endosoom: het RNA blijft opgesloten.' : 'Er is weinig lading in het bloed en veel in het endosoom, en dat is wat je zoekt.'}`, bloed > .3 || endo < .5 ? 'fout' : 'ok'); Z.teken();
  }
  ['ph', 'pka'].forEach(i => $(i).addEventListener('input', zuur));

  /* ---- 5. translatie ---- */
  const CODE = { UUU: 'F', UUC: 'F', UUA: 'L', UUG: 'L', CUU: 'L', CUC: 'L', CUA: 'L', CUG: 'L', AUU: 'I', AUC: 'I', AUA: 'I', AUG: 'M', GUU: 'V', GUC: 'V', GUA: 'V', GUG: 'V', UCU: 'S', UCC: 'S', UCA: 'S', UCG: 'S', AGU: 'S', AGC: 'S', CCU: 'P', CCC: 'P', CCA: 'P', CCG: 'P', ACU: 'T', ACC: 'T', ACA: 'T', ACG: 'T', GCU: 'A', GCC: 'A', GCA: 'A', GCG: 'A', UAU: 'Y', UAC: 'Y', CAU: 'H', CAC: 'H', CAA: 'Q', CAG: 'Q', AAU: 'N', AAC: 'N', AAA: 'K', AAG: 'K', GAU: 'D', GAC: 'D', GAA: 'E', GAG: 'E', UGU: 'C', UGC: 'C', UGG: 'W', CGU: 'R', CGC: 'R', CGA: 'R', CGG: 'R', AGA: 'R', AGG: 'R', GGU: 'G', GGC: 'G', GGA: 'G', GGG: 'G', UAA: '*', UAG: '*', UGA: '*' };
  const NAAM = { F: ['Phe', 'fenylalanine'], L: ['Leu', 'leucine'], I: ['Ile', 'isoleucine'], M: ['Met', 'methionine'], V: ['Val', 'valine'], S: ['Ser', 'serine'], P: ['Pro', 'proline'], T: ['Thr', 'threonine'], A: ['Ala', 'alanine'], Y: ['Tyr', 'tyrosine'], H: ['His', 'histidine'], Q: ['Gln', 'glutamine'], N: ['Asn', 'asparagine'], K: ['Lys', 'lysine'], D: ['Asp', 'asparaginezuur'], E: ['Glu', 'glutaminezuur'], C: ['Cys', 'cysteïne'], W: ['Trp', 'tryptofaan'], R: ['Arg', 'arginine'], G: ['Gly', 'glycine'] };
  const ECHT = 'AUGUUCGUGUUCCUGGUGCUGCUGCCUCUGGUGUCC'.split(''), SOORTEN = Object.keys(NAAM), SYN = b => Object.values(CODE).filter(v => v === b).length;
  const woord = (rna, i) => rna.slice(i * 3, i * 3 + 3).join(''), steen = b => ({ b, kort: NAAM[b][0], k: P.BOUW[SOORTEN.indexOf(b) % P.BOUW.length] });
  function opnieuw() { S.rna = [...ECHT]; S.echt = ECHT; begin(); zeg('lees-tekst', 'Het ribosoom staat bij AUG. Dat betekent: begin hier.'); }
  function begin() { S.lees = 0; S.keten = []; S.klaar = false; }
  function leesStap(stil) {
    if (S.klaar) return false;
    const w = woord(S.rna, S.lees), b = CODE[w];
    if (b === '*') { S.klaar = true; zeg('lees-tekst', `${w} betekent stop. Het eiwit is na ${S.keten.length} ${S.keten.length === 1 ? 'bouwsteen' : 'bouwstenen'} afgekapt en onbruikbaar.`, 'fout'); return false; }
    S.keten.push(steen(b)); S.lees++;
    if (S.lees === ECHT.length / 3) {
      S.klaar = true; const fout = S.keten.filter((k, i) => k.b !== CODE[woord(ECHT, i)]).length, anders = S.rna.some((l, i) => l !== ECHT[i]);
      zeg('lees-tekst', fout ? `${fout === 1 ? 'Eén bouwsteen is' : fout + ' bouwstenen zijn'} anders dan in het vaccin. Of het eiwit dan nog werkt, hangt af van de plek.` : anders ? 'De letters zijn anders, het eiwit is gelijk. Dat kan, omdat er meer drietallen zijn dan bouwstenen. Ontwerpers gebruiken die vrijheid om de streng stabieler en beter leesbaar te maken.' : 'Foutloos. Dit begin is een adreslabel: het stuurt het eiwit naar de goede plek in de cel en wordt er later afgeknipt.', fout ? 'fout' : 'ok');
    } else if (!stil) zeg('lees-tekst', `${w} staat voor de bouwsteen ${NAAM[b][1]}. ${SYN(b) === 1 ? 'Dit is het enige drietal daarvoor.' : `Daarvoor bestaan ${SYN(b)} drietallen.`}`);
    return !S.klaar;
  }
  let lezer = 0; const stopLezer = () => clearTimeout(lezer);
  $('lees').addEventListener('click', () => { stopLezer(); if (S.klaar) begin(); leesStap(); Z.teken(); });
  $('lees-alles').addEventListener('click', () => { stopLezer(); if (S.klaar) begin(); const door = () => { const meer = leesStap(true); Z.teken(); if (meer) lezer = setTimeout(door, Z.rustig() ? 0 : 420); }; door(); });
  $('lees-terug').addEventListener('click', () => { stopLezer(); opnieuw(); Z.teken(); });
  function wissel(i) {
    stopLezer(); S.rna[i] = { A: 'U', U: 'G', G: 'C', C: 'A' }[S.rna[i]]; const b = Math.floor(i / 3), w = woord(S.rna, b), oud = CODE[woord(ECHT, b)], nieuw = CODE[w];
    if (b < S.lees || S.klaar) begin();
    zeg('lees-tekst', `${w} staat voor ${nieuw === '*' ? 'stop' : NAAM[nieuw][1]}. ${nieuw === oud ? 'Dat is dezelfde bouwsteen als in het vaccin.' : `In het vaccin staat hier ${NAAM[oud][1]}.`}`, nieuw === oud ? 'ok' : 'fout'); Z.teken();
    document.querySelector(`[data-letter="${i}"]`)?.focus({ preventScroll: true });
  }
  alle('#vermomming button').forEach((b, i) => b.addEventListener('click', () => {
    S.vermomd = i === 1; druk(alle('#vermomming button'), b); Z.teken();
    zeg('vermom-tekst', S.vermomd ? 'Het ribosoom leest de aangepaste letter gewoon als U, maar de sensor TLR7 herkent hem slecht. Er komt minder ontsteking en veel meer eiwit.' : 'De sensor TLR7 herkent het RNA als vreemd en slaat alarm. De cel remt dan haar eiwitproductie. Daardoor levert het vaccin minder eiwit op.', S.vermomd ? 'ok' : 'fout');
  }));

  /* ---- 6. kinetiek van mRNA en eiwit: dm = -Lm, dE = km - GE ---- */
  function kinetiek() {
    const hm = Number($('hm').value) / 24, he = Number($('he').value) / 24, L = Math.LN2 / hm, G = Math.LN2 / he * (Math.abs(he - hm) < 1e-6 ? 1.001 : 1), E = t => (Math.exp(-L * t) - Math.exp(-G * t)) / (G - L), top = Math.log(L / G) / (L - G), d = Number($('tijd').value), x = t => 14 + t / 21 * 376, y = v => 116 - v * 104, r = Array.from({ length: 169 }, (_, i) => i / 8);
    S.mrna = Math.exp(-L * d); S.stekels = klem(E(d) / E(top)); const u = v => v < 48 ? v + ' uur' : getal(v / 24, 1) + ' dagen';
    $('hm-uit').textContent = u(+$('hm').value); $('he-uit').textContent = u(+$('he').value); $('tijd-uit').textContent = d < 1 ? `${getal(d * 24)} uur` : `dag ${getal(d, 1)}`;
    $('kin').innerHTML = `<path d="M14 116H390" stroke="${C.inkt}" stroke-opacity=".3"/>` + [0, 7, 14, 21].map(t => `<text x="${x(t)}" y="134" text-anchor="${t ? t === 21 ? 'end' : 'middle' : 'start'}">dag ${t}</text>`).join('') + lijn(r.map(t => [x(t), y(Math.exp(-L * t))]), C.recept, 1) + lijn(r.map(t => [x(t), y(E(t) / E(top))]), C.stekel) + `<path d="M${x(d)} 8V116" stroke="${C.inkt}" stroke-width="2"/>`;
    zeg('tijd-tekst', `Er is nog ${pct(S.mrna, S.mrna < .01 ? 2 : 0)} van het mRNA. De hoeveelheid eiwit is ${pct(S.stekels, S.stekels < .01 ? 2 : 0)} van de piek, en die ligt na ${top < 2 ? getal(top * 24) + ' uur' : getal(top, 1) + ' dagen'}.`); $('tijd-diep').textContent = `Op de lange duur bepaalt ${hm > he ? 'het mRNA' : 'het eiwit'} het tempo van de afname, want dat heeft hier de langste halfwaardetijd.`; Z.teken();
  }
  ['hm', 'he', 'tijd'].forEach(i => $(i).addEventListener('input', kinetiek));

  /* ---- 7. affiniteitsrijping ----
     200 B-cellen, elk met log10(KD in nM). Per ronde: deling, mutatie (kwart dodelijk, meestal slechter), dan selectie op bezetting van de receptor. */
  const NC = 200, norm = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random()); let pop = [], ronde = 0, spoor = [];
  const mediaan = l => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)], KD = k => { const n = 10 ** k; return n >= 1000 ? `${getal(n / 1000, n < 1e4 ? 1 : 0)} µM` : `${getal(n, n < 10 ? 1 : 0)} nM`; };
  const AG = () => 10 ** (Number($('ag').value) / 4), bezet = k => { const a = AG(); return a / (a + 10 ** k); };
  function gcNieuw() { pop = Array.from({ length: NC }, () => 3.8 + Math.random() * 1.07); ronde = 0; spoor = [mediaan(pop)]; gcToon(); }
  function gcRonde() {
    if (!pop.length) return; const dochters = [];
    pop.forEach(k => { for (let i = 0; i < 2; i++) { if (Math.random() < .5) { if (Math.random() < .25) continue; dochters.push(Math.max(-1, k + .12 + .42 * norm())); } else dochters.push(k); } });
    const hulp = dochters.reduce((s, k) => s + bezet(k), 0) / dochters.length;
    if (hulp < .002) { pop = []; ronde++; spoor.push(null); return; }
    pop = dochters.map(k => [Math.random() ** (1 / bezet(k) ** 1.5), k]).sort((a, b) => b[0] - a[0]).slice(0, NC).map(p => p[1]); ronde++; spoor.push(mediaan(pop));
  }
  function gcToon() {
    S.gc = Array.from({ length: pop.length ? 33 : 0 }, (_, i) => pop[Math.floor(i * pop.length / 33)]); const stand = Number($('ag').value); $('ag-uit').textContent = stand < 7 ? 'heel weinig' : stand < 11 ? 'weinig' : stand < 17 ? 'gemiddeld' : 'veel';
    const x = k => 20 + (5.5 - k) / 6.5 * 360, bak = Array(26).fill(0); pop.forEach(k => { bak[klem(Math.floor((5.5 - k) / .25), 0, 25)]++; }); const top = Math.max(20, ...bak);
    $('gc').innerHTML = bak.map((n, i) => `<rect x="${x(5.5 - i * .25)}" y="${112 - n / top * 92}" width="13" height="${n / top * 92}" fill="${P.tint(5.4 - i * .25)}" stroke="${n ? C.antiD : 'none'}" stroke-width="1"/>`).join('') + lijn(Array.from({ length: 53 }, (_, i) => { const k = 5.5 - i / 8; return [x(k), 112 - bezet(k) * 92]; }), C.stekel, 1) + `<path d="M20 112H380" stroke="${C.inkt}" stroke-opacity=".4"/>` + [[20, 'start', 'past slecht'], [380, 'end', 'past goed']].map(([q, a, t]) => `<text x="${q}" y="130" text-anchor="${a}">${t}</text>`).join('');
    const nu = spoor.at(-1), f = 10 ** (spoor[0] - (nu ?? 0));
    zeg('gc-tekst', nu === null ? 'Uitgestorven. Met zo weinig antigeen kreeg geen enkele cel genoeg hulp. Begin opnieuw met meer.' : ronde ? f > 1.3 ? `Ronde ${ronde}: de middelste cel bindt nu <b>${getal(Number(f.toPrecision(2)))} keer sterker</b> dan bij het begin.` : `Ronde ${ronde}: de cellen passen niet of nauwelijks beter dan bij het begin. Speel nog een paar rondes. Verandert er dan nog steeds weinig, dan is er zoveel antigeen dat bijna elke cel hulp krijgt en er nauwelijks wordt geselecteerd.` : 'Dit is het begin: geen enkele cel past goed.', nu === null ? 'fout' : f > 10 ? 'ok' : '');
    $('gc-maat').innerHTML = `Antigeen: ${KD(Math.log10(AG()))}. ${nu === null ? '' : `Mediane K<sub>D</sub> van de cellen in de grafiek: <b>${KD(nu)}</b>. De horizontale as loopt van ongeveer 300 µM links tot 0,1 nM rechts. De stippellijn is θ.`}`; Z.teken();
  }
  $('gc-1').addEventListener('click', () => { gcRonde(); gcToon(); }); $('gc-5').addEventListener('click', () => { for (let i = 0; i < 5; i++) gcRonde(); gcToon(); }); $('gc-0').addEventListener('click', gcNieuw); $('ag').addEventListener('input', gcToon);

  /* ---- 8. werkzaamheid: beta-binomiaal, zoals in de proef (prior beta(0,700102; 1)) ---- */
  const T1 = 2.214, T0 = 2.222;
  function werkzaam() {
    const v = Number($('vz').value), n = Number($('pz').value), a = .700102 + v, b = 1 + n, M = 8000; $('vz-uit').textContent = v; $('pz-uit').textContent = n;
    let lg = [], top = -Infinity; for (let i = 1; i < M; i++) { const t = i / M, l = (a - 1) * Math.log(t) + (b - 1) * Math.log(1 - t); lg.push([t, l]); top = Math.max(top, l); }
    const w = lg.map(([t, l]) => [1 - t / (1 - t) * T0 / T1, Math.exp(l - top)]), som = w.reduce((s, p) => s + p[1], 0); let c = 0, laag = null, hoog = null;
    for (const [ve, g] of w) { c += g / som; if (hoog === null && c >= .025) hoog = ve; if (laag === null && c >= .975) laag = ve; }
    const ve = 1 - (v / T1) / (n / T0), ar0 = n / 17511, ar1 = v / 17411, x = q => 20 + (klem(q, -.5, 1) + .5) / 1.5 * 360;
    $('ve-uit').innerHTML = `Werkzaamheid: ${pct(ve, 1)} <span class="bij">(marge ${pct(laag, 1)} tot ${pct(hoog, 1)})</span>`.replace(/-(\d)/g, (m, d, i, s) => s[i - 1] === '9' || s[i - 1] === '%' ? m : '−' + d);
    $('ve-lat').innerHTML = `<path d="M20 34H380" stroke="${C.inkt}" stroke-opacity=".25" stroke-width="8" stroke-linecap="round"/><path d="M${x(laag)} 34H${x(hoog)}" stroke="${C.anti}" stroke-width="12" stroke-linecap="round"/><circle cx="${x(ve)}" cy="34" r="8" fill="#ffe04d" stroke="${C.inkt}" stroke-width="3"/>` + [-.5, 0, .5, 1].map(q => `<text x="${x(q)}" y="66" text-anchor="middle">${q < 0 ? '−50%' : q * 100 + '%'}</text>`).join('') + `<path d="M${x(0)} 18V50" stroke="${C.inkt}" stroke-width="2" stroke-dasharray="3 4"/>`;
    const ard = ar0 - ar1;
    zeg('ve-tekst', laag <= 0 ? 'De marge loopt tot onder 0%. Met zo weinig gevallen kan het verschil toeval zijn. Je weet dan niet of het vaccin iets doet.' : laag > .8 ? 'De hele marge ligt ver boven 0%. Toeval is hier geen redelijke verklaring.' : 'De hele marge ligt boven 0%, maar hoe goed het vaccin precies werkt, is nog onzeker.', laag > 0 ? 'ok' : 'fout');
    $('ve-abs').innerHTML = ard > 0 ? `Absoluut verschil: ${pct(ar0, 2)} − ${pct(ar1, 2)} = ${getal(ard * 100, 2)} procentpunt. In deze periode moesten er dus ongeveer <b>${getal(Math.round(1 / ard))}</b> mensen worden gevaccineerd om één ziektegeval te voorkomen.` : 'In de vaccingroep waren niet minder zieken dan in de placebogroep.';
  }
  ['vz', 'pz'].forEach(i => $(i).addEventListener('input', werkzaam)); $('ve-echt').addEventListener('click', () => { $('vz').value = 8; $('pz').value = 162; werkzaam(); }); $('ve-klein').addEventListener('click', () => { $('vz').value = 2; $('pz').value = 6; werkzaam(); });

  /* ---- 9. bijwerkingen ---- */
  const KLACHT = {
    moe: { n: 5900, nep: 2300, tekst: '59% was moe na het vaccin, maar ook 23% na de nepprik. Alleen het verschil, 36 van de 100 mensen, komt door het vaccin.', diep: 'Klachten na placebo komen deels door verwachting, het nocebo-effect, en deels door iets anders dat toevallig in die week viel.' },
    koorts: { n: 1600, tekst: '16% kreeg 38 °C of hoger. Koorts laat zien dat de afweer reageert, maar zegt weinig over de bescherming. Wie geen koorts krijgt, is niet slechter beschermd.', diep: 'Signaaleiwitten zoals interleukine-6 verhogen in de hypothalamus de ingestelde lichaamstemperatuur.' },
    allergie: { n: 0, tekst: 'Ongeveer 5 per miljoen prikken. In dit veld hoort dus meestal geen enkele stip. Een proef met tienduizenden mensen is te klein om zoiets te vinden. Daarom gaat het tellen na de toelating door.', diep: 'Anafylaxie: 5 per miljoen doses, dat is 0,05 per 10.000. De bewaking gebeurt met meldsystemen en registers.' },
    hart: { n: 0, tekst: 'Ongeveer 0,3 tot 2 extra gevallen per 10.000 jonge mannen, vooral na de tweede prik. Bij Moderna komt het vaker voor dan bij Pfizer. In dit veld zouden dus hooguit twee stippen horen. Omdat het aantal per onderzoek verschilt, is er geen gekleurd.', diep: 'Een Noordse registerstudie vond bij mannen van 16 tot 24 binnen 28 dagen 0,57 extra gevallen per 10.000 na Pfizer en 1,9 na Moderna. Een Franse studie vond bij 12 tot 29 jaar binnen 7 dagen 0,26 en 1,3. De leeftijd en het tijdvenster verschillen, dus de getallen ook.' }
  };
  let nep = false;
  function klacht(k = S.klacht) {
    S.klacht = k; druk(alle('#klacht button'), document.querySelector(`#klacht [data-klacht=${k}]`)); const d = KLACHT[k], c = $('veld').getContext('2d'), n = nep && d.nep ? d.nep : d.n;
    c.fillStyle = '#fff'; c.fillRect(0, 0, 600, 600);
    for (let i = 0; i < 10000; i++) { c.fillStyle = i < n ? (nep ? C.inkt : C.stekel) : '#f3d3c4'; c.beginPath(); c.arc(3 + (i % 100) * 6, 3 + Math.floor(i / 100) * 6, i < n ? 2.7 : 2, 0, 7); c.fill(); }
    $('nep').hidden = !d.nep; $('nep').setAttribute('aria-pressed', nep); $('veld-uit').textContent = n ? `${getal(n)} per 10.000 ${nep && d.nep ? 'met nepprik' : 'met vaccin'}` : k === 'hart' ? '0,3 tot 2 per 10.000 jonge mannen' : '0,05 per 10.000'; zeg('klacht-tekst', d.tekst); $('klacht-diep').textContent = d.diep; Z.teken();
  }
  alle('#klacht button').forEach(b => b.addEventListener('click', () => { nep = false; klacht(b.dataset.klacht); })); $('nep').addEventListener('click', () => { nep = !nep; klacht(); });

  /* ---- 10. de bevolking: 400 mensen die elkaar willekeurig tegenkomen ---- */
  const AANTAL = 400; let klok = 0, vorige = [];
  const hussel = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, RIJ = hussel(Array.from({ length: AANTAL }, (_, i) => i));
  const stand = () => ({ R: Number($('r0').value), E: Number($('ve').value) / 100, v: Number($('graad').value) / 100 });
  const eind = (R, s0) => { let z = s0; for (let i = 0; i < 400; i++) z = s0 * (1 - Math.exp(-R * z)); return z; };
  function dorp() {
    clearTimeout(klok); const { R, E, v } = stand(), pc = (1 - 1 / R) / E, Re = R * (1 - E * v); $('graad-uit').textContent = pct(v); $('r0-uit').textContent = getal(R, 1); $('ve2-uit').textContent = pct(E);
    S.dorp = Array(AANTAL).fill('vrij'); RIJ.slice(0, Math.round(v * AANTAL)).forEach(i => { S.dorp[i] = 'prik'; }); Z.teken();
    $('drempel').innerHTML = pc > 1 ? 'Drempel: niet haalbaar, ook niet als iedereen is ingeënt' : `Drempel: ${pct(pc, 1)} moet zijn ingeënt`;
    $('re-uit').innerHTML = `R<sub>e</sub> = ${getal(R, 1)} × (1 − ${getal(E, 2)} × ${getal(v, 2)}) = <b>${getal(Re, 2)}</b>`;
    $('drempel').dataset.z = eind(R, 1 - E * v);
  }
  ['graad', 'r0', 've'].forEach(i => $(i).addEventListener('input', () => { alle('[data-ziekte]').forEach(b => b.setAttribute('aria-pressed', false)); vorige = []; $('dorp-lijst').innerHTML = ''; dorp(); zeg('dorp-tekst', 'Laat één besmetting binnen en kijk wat er gebeurt.'); }));
  alle('[data-ziekte]').forEach(b => b.addEventListener('click', () => { const [r, e, g] = b.dataset.ziekte.split(','); $('r0').value = r; $('ve').value = e; $('graad').value = g; $('r0').dispatchEvent(new Event('input')); druk(alle('[data-ziekte]'), b); }));
  $('uitbraak').addEventListener('click', () => {
    dorp(); const { R, E, v } = stand(), vat = S.dorp.map(s => s === 'vrij' || Math.random() > E), eerste = RIJ[AANTAL - 1]; let ziek = [eerste], totaal = 1, g = 0; vat[eerste] = false; S.dorp[eerste] = 'ziek'; Z.teken(); zeg('dorp-tekst', 'Eén besmetting.');
    const stap = () => {
      const nieuw = []; ziek.forEach(i => { S.dorp[i] = 'beter'; const n = Math.floor(R) + (Math.random() < R % 1 ? 1 : 0); for (let k = 0; k < n; k++) { const j = Math.floor(Math.random() * AANTAL); if (vat[j]) { vat[j] = false; S.dorp[j] = 'ziek'; nieuw.push(j); } } });
      ziek = nieuw; totaal += nieuw.length; g++; Z.teken();
      if (ziek.length) { zeg('dorp-tekst', `Ronde ${g}: ${totaal} besmettingen.`); klok = setTimeout(stap, 650); return; }
      vorige.push(totaal); vorige = vorige.slice(-8); const Re = R * (1 - E * v);
      zeg('dorp-tekst', `${totaal} ${totaal === 1 ? 'besmetting' : 'besmettingen'} op 400 mensen. ${Re < 1 ? 'Je zit boven de drempel. Een uitbraak loopt dan vanzelf dood, al worden er door toeval soms eerst nog een aantal mensen besmet.' : totaal < 12 ? 'Dit keer liep het door toeval goed af. Probeer het nog eens.' : 'Onder de drempel vindt het virus steeds nieuwe mensen.'}`, totaal < 12 || Re < 1 ? 'ok' : 'fout');
      $('dorp-lijst').innerHTML = `<li>Vorige uitbraken: <b>${vorige.join(', ')}</b></li>`;
    };
    klok = setTimeout(stap, 800);
  });

  /* ---- 11. wat komt ---- */
  const STRAKS = {
    griep: ['In Europa: positief advies, besluit volgt', 'Gewone griepvaccins worden meestal in eieren gekweekt, en de keuze voor een variant valt maanden vooruit. mRNA heeft geen eieren nodig. In een grote proef bij mensen van 50 en ouder was er 26,6% minder griep dan met een gewoon griepvaccin.', 'half'],
    samen: ['Toegelaten in de EU sinds april 2026', 'Twee bouwinstructies in één prik, voor mensen van 50 en ouder. De toelating steunt op hoeveel antistoffen mensen maakten, niet op hoeveel er ziek werden.', 'ja'],
    kanker: ['Grote proef gedaan, nog niet toegelaten', 'Een behandeling voor mensen bij wie een melanoom, een ernstige vorm van huidkanker, is verwijderd. Het mRNA wordt per patiënt gemaakt en leert de afweer de eigen tumor herkennen. In de proef kreeg iedereen pembrolizumab, een gebruikelijk middel dat de afweer tegen kanker versterkt. Bij 82% van de mensen die ook het mRNA kregen, was de kanker na twee jaar niet teruggekomen. Zonder mRNA was dat 70%. Of mensen er langer door leven, is nog niet aangetoond.', 'nee']
  };
  alle('#recept button').forEach(b => b.addEventListener('click', () => { S.recept = b.dataset.recept; druk(alle('#recept button'), b); const [s, t, k] = STRAKS[S.recept]; $('recept-stand').textContent = s; $('recept-stand').className = 'stempel ' + k; zeg('recept-tekst', t); Z.teken(); }));

  Z.svg.addEventListener('click', e => { const c = e.target.closest('[data-cijfer]'), l = e.target.closest('[data-letter]'); if (c) deel(c.dataset.cijfer - 1); else if (l) wissel(Number(l.dataset.letter)); });
  Z.svg.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-letter]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });

  /* ---- het duikprofiel ---- */
  const STUKKEN = alle('[data-plaat]'), DIEP = { land: 0, mens: 1, arm: 2, klier: 2.3, cel: 3, bolletje: 4, letters: 4.6 };
  $('duik').innerHTML = STUKKEN.map((s, i) => `<a href="#${s.id}" title="${s.dataset.kort}" style="--x:${(i + 0.5) / STUKKEN.length * 100}%;--y:${14 + DIEP[s.dataset.plaat] / 4.6 * 72}%"><span class="lees">${s.dataset.kort}</span></a>`).join('') + `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${STUKKEN.map((s, i) => `${(i + 0.5) / STUKKEN.length * 100} ${14 + DIEP[s.dataset.plaat] / 4.6 * 72}`).join('L')}" vector-effect="non-scaling-stroke"/></svg>`;
  let hier = null;
  function kijk() {
    const smal = innerWidth <= 900, grens = smal ? $('toneel').getBoundingClientRect().bottom + (innerHeight - $('toneel').getBoundingClientRect().bottom) * 0.45 : innerHeight * 0.55;
    const s = STUKKEN.filter(e => e.getBoundingClientRect().top < grens).pop() || STUKKEN[0];
    if (s === hier) return;
    hier = s; cancelAnimationFrame(loop); stopLezer(); clearTimeout(klok); S.vol = 1; S.station = s.id; if (S.vlucht > 0 && S.vlucht < 1) S.vlucht = 0;
    STUKKEN.forEach((e, i) => { e.classList.toggle('hier', e === s); $('duik').children[i].toggleAttribute('aria-current', e === s); });
    $('maat').textContent = P[s.dataset.plaat].maat; $('waar').textContent = s.dataset.kort; Z.svg.setAttribute('aria-label', s.dataset.beeld);
    Z.ga(s.dataset.plaat);
  }
  const maat = () => { const b = Z.svg.getBoundingClientRect(); S.letter = Math.max(30, 15 / (Math.min(b.width, b.height) / 1080)); Z.teken(); kijk(); };

  opnieuw(); S.dorp = Array(AANTAL).fill('vrij'); pop = Array(33).fill(4); S.gc = pop;
  kijk(); model(); deel(0); zuur(); kinetiek(); gcNieuw(); werkzaam(); klacht('moe'); zeg('soort-tekst', SPUIT.zwak[0]); $('soort-bij').textContent = SPUIT.zwak[1]; $('soort-diep').textContent = SPUIT.zwak[2]; dorp(); alle('#recept button')[0].click(); maat();
  addEventListener('scroll', kijk, { passive: true }); addEventListener('resize', maat);
})();
