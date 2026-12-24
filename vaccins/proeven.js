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
  const B = 4.71e-8, DELTA = 1.07, PP = 3.07, CC = 2.4, U0 = 4e8, R0 = U0 * PP * B / (CC * DELTA), DAGEN = 16; let baan = [];
  const eps = (t, start, dag) => Math.max(start, .995 / (1 + Math.exp(-(t - dag) * 1.8)));
  function model() {
    const start = Number($('eps').value) / 100, dag = Number($('respons').value), dt = .004; let U = U0, I = 0, V = .31; baan = []; let top = 0;
    for (let i = 0; i <= DAGEN / dt; i++) { const t = i * dt, e = eps(t, start, dag); if (i % 25 === 0) baan.push([t, V, e]); top = Math.max(top, V); const inf = B * (1 - e) * U * V; U = Math.max(0, U - inf * dt); I += (inf - DELTA * I) * dt; V += (PP * I - CC * V) * dt; }
    const x = t => 40 + t / DAGEN * 350, y = v => 132 - klem(Math.log10(Math.max(v, 1e-2)) + 1, 0, 10) / 10 * 118, r = R0 * (1 - start);
    $('eps-uit').textContent = $('eps').value + '%'; $('respons-uit').textContent = 'dag ' + dag;
    $('baan').innerHTML = [0, 3, 6].map(e => `<path d="M40 ${y(10 ** e)}H390" stroke="${C.inkt}" stroke-opacity=".18"/><text x="34" y="${y(10 ** e) + 4}" text-anchor="end">10<tspan dy="-5" font-size="10">${e}</tspan></text>`).join('') + [0, 4, 8, 12, 16].map(d => `<text x="${x(d)}" y="150" text-anchor="middle">${d}</text>`).join('') + lijn(baan.map(p => [x(p[0]), y(p[1])]), C.stekel) + lijn(baan.map(p => [x(p[0]), 132 - p[2] * 118]), C.anti, 1) + `<path id="nu-lijn" d="" stroke="${C.inkt}" stroke-width="2"/>`;
    zeg('model-tekst', `R bij besmetting: ${getal(R0, 1)} × (1 − ${getal(start, 2)}) = <b>${getal(r, 1)}</b>. Piek: ${top < 1 ? 'geen, het virus komt niet boven de begindosis uit' : `ongeveer 10<sup>${Math.round(Math.log10(top))}</sup> virusdeeltjes per milliliter`}. Van de vatbare cellen raakt ${pct(1 - U / U0, 1 - U / U0 < .01 ? 2 : 0)} besmet.${r < 1 ? ' Elke besmette cel besmet minder dan één andere.' : ''}`, r < 1 ? 'ok' : top > 1e5 ? 'fout' : ''); dagzet();
  }
  function dagzet() { const d = Number($('dag').value), [, v, e] = baan[Math.min(baan.length - 1, Math.round(d * 10))], x = 40 + d / DAGEN * 350; S.dag = d; S.ziek = klem((Math.log10(Math.max(v, 1)) - .5) / 7); S.anti = e; $('dag-uit').textContent = 'dag ' + String(d).replace('.', ','); $('nu-lijn').setAttribute('d', `M${x} 10V132`); Z.teken(); }
  ['eps', 'respons'].forEach(i => $(i).addEventListener('input', () => { alle('#keer button').forEach(b => b.setAttribute('aria-pressed', false)); model(); }));
  $('dag').addEventListener('input', dagzet);
  alle('#keer button').forEach(b => b.addEventListener('click', () => { [$('eps').value, $('respons').value] = b.dataset.keer.split(','); model(); druk(alle('#keer button'), b); }));

  /* ---- 2. platforms ---- */
  const SPUIT = {
    zwak: ['Een virus dat zich nog kan vermeerderen, maar dat door mutaties nauwelijks ziekte veroorzaakt. Het besmet cellen, dus het antigeen verschijnt op MHC I én MHC II. Het RNA of DNA van het virus activeert het aangeboren afweersysteem. Dat geeft vaak een brede en langdurige respons.', 'Beperking: ongeschikt bij ernstige afweerstoornissen en in de zwangerschap. Voorbeelden: BMR, waterpokken, gele koorts.'],
    dood: ['Hele virusdeeltjes, met formaldehyde of een andere stof onschadelijk gemaakt. Ze besmetten geen cellen. Het antigeen komt vooral via opname van buiten op MHC II terecht. De respons bestaat daardoor vooral uit CD4-T-cellen en antistoffen, en vraagt vaak meerdere doses.', 'Beperking: de behandeling kan epitopen vervormen. Voorbeeld: het geïnjecteerde poliovaccin.'],
    stuk: ['Eén gezuiverd eiwit, meestal gemaakt in gist- of insectencellen. Een los eiwit bevat geen gevaarsignaal en wekt weinig op. Daarom wordt er een adjuvans bij gedaan, zoals een aluminiumzout, dat het aangeboren afweersysteem activeert.', 'Beperking: weinig CD8-T-cellen. Voorbeelden: hepatitis B en HPV. Bij HPV vormen de eiwitten lege virusmantels.'],
    mrna: ['Alleen de code voor één eiwit. Cellen maken het antigeen zelf, dus het komt via het cytosol op MHC I en na afgifte of celdood ook op MHC II. Het lipidedeeltje werkt zelf als adjuvans.', 'Beperking: kwetsbaar molecuul, koude keten nodig, en vrij veel kortdurende bijwerkingen. Voorbeeld: de vaccins tegen COVID-19 van Pfizer/BioNTech en Moderna.']
  };
  alle('#soort button').forEach(b => b.addEventListener('click', () => { S.soort = b.dataset.soort; druk(alle('#soort button'), b); const [t, v] = SPUIT[S.soort]; zeg('soort-tekst', t); $('soort-bij').textContent = v; speel(900, f => { S.vol = f; Z.teken(); }); }));

  /* ---- 3. de cel in ---- */
  const CELTEKST = {
    los: ['RNases, enzymen die overal in weefselvocht en bloed voorkomen, knippen het RNA in stukken. Wat heel blijft, komt niet binnen: een streng van 4.284 nucleotiden draagt duizenden negatieve ladingen en kan niet door het vette binnenste van een celmembraan.', 'fout'],
    vet: ['Het deeltje wordt opgenomen door <b>endocytose</b>: het membraan stulpt in en snoert een blaasje af, het endosoom. Dan moet het RNA nog uit dat blaasje. Dat lukt maar zelden. Bij een vergelijkbaar deeltje met siRNA ontsnapte 1 tot 2%. De rest wordt afgebroken.', 'ok'],
    kern: ['Het mRNA blijft in het cytosol. Transport door de kernporie naar binnen vraagt een signaal dat dit molecuul niet heeft. Ribosomen liggen aan deze kant van de kernenvelop, dus het hoeft er ook niet heen.', '']
  };
  alle('#cel-proef button').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.cel; S.cel = k; druk(alle('#cel-proef button'), b); zeg('cel-tekst', 'Bekijk de tekening.');
    speel(k === 'kern' ? 2200 : 3400, f => { S.vlucht = f; Z.teken(); }, () => { zeg('cel-tekst', ...CELTEKST[k]); if (k === 'vet') $('naar-kern').disabled = false; });
  }));

  /* ---- 4. het lipidenanodeeltje ---- */
  const DEELTEKST = [
    'Eén streng van 4.284 nucleotiden. De fosfaatgroepen maken hem sterk negatief geladen. In de formulering staan er zes ioniseerbare stikstofatomen tegenover elk fosfaat (N/P = 6).',
    '<b>ALC-0315</b>, 46,3 molprocent. Bij de zure bereiding is het positief geladen en bindt het RNA. Bij de pH van bloed is het vrijwel neutraal, en dat maakt het minder giftig dan een blijvend positief lipide. In het endosoom wordt het weer positief.',
    '<b>DSPC</b>, 9,4 molprocent. Een fosfolipide met twee verzadigde staarten. Het vormt mee de buitenlaag en stabiliseert de structuur.',
    '<b>Cholesterol</b>, 42,7 molprocent. Het vult ruimtes tussen de andere lipiden, regelt de stijfheid en helpt bij versmelting met membranen.',
    '<b>ALC-0159</b>, 1,6 molprocent. De polyethyleenglycolketen houdt deeltjes van elkaar en bepaalt hun grootte. Hij remt ook de opname, dus hij moet na injectie loslaten. PEG is een vermoede, maar niet bewezen oorzaak van sommige allergische reacties.'
  ];
  $('delen').innerHTML = P.DELEN.map(([, naam], i) => `<button type="button" data-cijfer="${i + 1}"><b>${i + 1}</b>${naam}</button>`).join('');
  function deel(i) { S.deel = i; druk(alle('#delen button'), alle('#delen button')[i]); zeg('deel-tekst', DEELTEKST[i]); Z.teken(); }
  alle('#delen button').forEach((b, i) => b.addEventListener('click', () => deel(i)));
  function zuur() {
    const pH = Number($('ph').value), pK = Number($('pka').value), f = 1 / (1 + 10 ** (pH - pK)), x = p => 40 + (p - 4) / 5 * 350, y = v => 116 - v * 104; S.proton = f;
    $('ph-uit').textContent = 'pH ' + pH.toFixed(1).replace('.', ','); $('pka-uit').textContent = 'pKa ' + pK.toFixed(1).replace('.', ',');
    $('zuur').innerHTML = `<rect x="${x(7.35)}" y="10" width="${x(7.45) - x(7.35)}" height="106" fill="${C.stekel}" opacity=".35"/><rect x="${x(5)}" y="10" width="${x(6.5) - x(5)}" height="106" fill="#ffe1d3"/><text x="${x(5.75)}" y="24" text-anchor="middle">endosoom</text><text x="${x(7.5)}" y="24">bloed</text><path d="M40 116H390" stroke="${C.inkt}" stroke-opacity=".3"/>` + [4, 5, 6, 7, 8, 9].map(p => `<text x="${x(p)}" y="134" text-anchor="middle">${p}</text>`).join('') + lijn(Array.from({ length: 51 }, (_, i) => { const p = 4 + i / 10; return [x(p), y(1 / (1 + 10 ** (p - pK)))]; }), '#e8590c') + `<circle cx="${x(pH)}" cy="${y(f)}" r="8" fill="#ffe04d" stroke="${C.inkt}" stroke-width="3"/>`;
    const bloed = 1 / (1 + 10 ** (7.4 - pK)), endo = 1 / (1 + 10 ** (5.5 - pK));
    zeg('zuur-tekst', `Geladen: <b>${pct(f, f < .1 ? 1 : 0)}</b> bij deze pH. Met deze pKa is ${pct(bloed, bloed < .1 ? 1 : 0)} geladen in bloed en ${pct(endo)} in een laat endosoom. ${bloed > .3 ? 'Te veel lading in het bloed: het deeltje kleeft aan eiwitten en celmembranen.' : endo < .5 ? 'Te weinig lading in het endosoom: het RNA blijft opgesloten.' : 'Dat is de schakelaar die je zoekt.'}`, bloed > .3 || endo < .5 ? 'fout' : 'ok'); Z.teken();
  }
  ['ph', 'pka'].forEach(i => $(i).addEventListener('input', zuur));

  /* ---- 5. translatie ---- */
  const CODE = { UUU: 'F', UUC: 'F', UUA: 'L', UUG: 'L', CUU: 'L', CUC: 'L', CUA: 'L', CUG: 'L', AUU: 'I', AUC: 'I', AUA: 'I', AUG: 'M', GUU: 'V', GUC: 'V', GUA: 'V', GUG: 'V', UCU: 'S', UCC: 'S', UCA: 'S', UCG: 'S', AGU: 'S', AGC: 'S', CCU: 'P', CCC: 'P', CCA: 'P', CCG: 'P', ACU: 'T', ACC: 'T', ACA: 'T', ACG: 'T', GCU: 'A', GCC: 'A', GCA: 'A', GCG: 'A', UAU: 'Y', UAC: 'Y', CAU: 'H', CAC: 'H', CAA: 'Q', CAG: 'Q', AAU: 'N', AAC: 'N', AAA: 'K', AAG: 'K', GAU: 'D', GAC: 'D', GAA: 'E', GAG: 'E', UGU: 'C', UGC: 'C', UGG: 'W', CGU: 'R', CGC: 'R', CGA: 'R', CGG: 'R', AGA: 'R', AGG: 'R', GGU: 'G', GGC: 'G', GGA: 'G', GGG: 'G', UAA: '*', UAG: '*', UGA: '*' };
  const NAAM = { F: ['Phe', 'fenylalanine'], L: ['Leu', 'leucine'], I: ['Ile', 'isoleucine'], M: ['Met', 'methionine'], V: ['Val', 'valine'], S: ['Ser', 'serine'], P: ['Pro', 'proline'], T: ['Thr', 'threonine'], A: ['Ala', 'alanine'], Y: ['Tyr', 'tyrosine'], H: ['His', 'histidine'], Q: ['Gln', 'glutamine'], N: ['Asn', 'asparagine'], K: ['Lys', 'lysine'], D: ['Asp', 'asparaginezuur'], E: ['Glu', 'glutaminezuur'], C: ['Cys', 'cysteïne'], W: ['Trp', 'tryptofaan'], R: ['Arg', 'arginine'], G: ['Gly', 'glycine'] };
  const ECHT = 'AUGUUCGUGUUCCUGGUGCUGCUGCCUCUGGUGUCC'.split(''), SOORTEN = Object.keys(NAAM), SYN = b => Object.values(CODE).filter(v => v === b).length;
  const woord = (rna, i) => rna.slice(i * 3, i * 3 + 3).join(''), steen = b => ({ b, kort: NAAM[b][0], k: P.BOUW[SOORTEN.indexOf(b) % P.BOUW.length] });
  function opnieuw() { S.rna = [...ECHT]; S.echt = ECHT; begin(); zeg('lees-tekst', 'Het ribosoom staat bij het startcodon AUG.'); }
  function begin() { S.lees = 0; S.keten = []; S.klaar = false; }
  function leesStap(stil) {
    if (S.klaar) return false;
    const w = woord(S.rna, S.lees), b = CODE[w];
    if (b === '*') { S.klaar = true; zeg('lees-tekst', `${w} is een stopcodon. De translatie eindigt na ${S.keten.length} ${S.keten.length === 1 ? 'aminozuur' : 'aminozuren'}. Zo’n <b>nonsensmutatie</b> levert een onbruikbaar, afgekapt eiwit op.`, 'fout'); return false; }
    S.keten.push(steen(b)); S.lees++;
    if (S.lees === ECHT.length / 3) {
      S.klaar = true; const fout = S.keten.filter((k, i) => k.b !== CODE[woord(ECHT, i)]).length, anders = S.rna.some((l, i) => l !== ECHT[i]);
      zeg('lees-tekst', fout ? `${fout === 1 ? 'Eén aminozuur is' : fout + ' aminozuren zijn'} anders dan in het vaccin: een <b>missensmutatie</b>. Het gevolg hangt af van de plek en van de eigenschappen van het aminozuur.` : anders ? 'De letters zijn anders, het eiwit is gelijk. Dit zijn <b>synonieme</b> mutaties. Ontwerpers gebruiken die vrijheid om de streng stabieler en beter afleesbaar te maken.' : 'Dit is het begin van het signaalpeptide. Het stuurt het groeiende eiwit naar het endoplasmatisch reticulum en wordt er later afgeknipt.', fout ? 'fout' : 'ok');
    } else if (!stil) zeg('lees-tekst', `Codon ${w} staat voor ${NAAM[b][1]}. Er ${SYN(b) === 1 ? 'is maar één codon' : `zijn ${SYN(b)} codons`} voor dit aminozuur.`);
    return !S.klaar;
  }
  let lezer = 0; const stopLezer = () => clearTimeout(lezer);
  $('lees').addEventListener('click', () => { stopLezer(); if (S.klaar) begin(); leesStap(); Z.teken(); });
  $('lees-alles').addEventListener('click', () => { stopLezer(); if (S.klaar) begin(); const door = () => { const meer = leesStap(true); Z.teken(); if (meer) lezer = setTimeout(door, Z.rustig() ? 0 : 420); }; door(); });
  $('lees-terug').addEventListener('click', () => { stopLezer(); opnieuw(); Z.teken(); });
  function wissel(i) {
    stopLezer(); S.rna[i] = { A: 'U', U: 'G', G: 'C', C: 'A' }[S.rna[i]]; const b = Math.floor(i / 3), w = woord(S.rna, b), oud = CODE[woord(ECHT, b)], nieuw = CODE[w];
    if (b < S.lees || S.klaar) begin();
    zeg('lees-tekst', `${w} staat voor ${nieuw === '*' ? 'stop' : NAAM[nieuw][1]}. ${nieuw === oud ? 'Dat is hetzelfde aminozuur als in het vaccin: een synonieme mutatie.' : `In het vaccin staat hier ${NAAM[oud][1]}.`}`, nieuw === oud ? 'ok' : 'fout'); Z.teken();
    document.querySelector(`[data-letter="${i}"]`)?.focus({ preventScroll: true });
  }
  alle('#vermomming button').forEach((b, i) => b.addEventListener('click', () => {
    S.vermomd = i === 1; druk(alle('#vermomming button'), b); Z.teken();
    zeg('vermom-tekst', S.vermomd ? 'N1-methylpseudouridine (m¹Ψ) paart met A, net als U, maar past slecht in de bindingsplaats van TLR7. De ontstekingsreactie blijft beperkt en er wordt veel meer eiwit gemaakt.' : 'Uridinerijk enkelstrengs RNA activeert TLR7 en TLR8 in het endosoom. De cel maakt type I-interferon. Dat zet onder meer PKR aan, een enzym dat de eiwitsynthese remt. Het vaccin schakelt zo zijn eigen productie uit.', S.vermomd ? 'ok' : 'fout');
  }));

  /* ---- 6. kinetiek van mRNA en eiwit: dm = -Lm, dE = km - GE ---- */
  function kinetiek() {
    const hm = Number($('hm').value) / 24, he = Number($('he').value) / 24, L = Math.LN2 / hm, G = Math.LN2 / he * (Math.abs(he - hm) < 1e-6 ? 1.001 : 1), E = t => (Math.exp(-L * t) - Math.exp(-G * t)) / (G - L), top = Math.log(L / G) / (L - G), d = Number($('tijd').value), x = t => 14 + t / 21 * 376, y = v => 116 - v * 104, r = Array.from({ length: 169 }, (_, i) => i / 8);
    S.mrna = Math.exp(-L * d); S.stekels = klem(E(d) / E(top)); const u = v => v < 48 ? v + ' uur' : getal(v / 24, 1) + ' dagen';
    $('hm-uit').textContent = u(+$('hm').value); $('he-uit').textContent = u(+$('he').value); $('tijd-uit').textContent = d < 1 ? `${getal(d * 24)} uur` : `dag ${getal(d, 1)}`;
    $('kin').innerHTML = `<path d="M14 116H390" stroke="${C.inkt}" stroke-opacity=".3"/>` + [0, 7, 14, 21].map(t => `<text x="${x(t)}" y="134" text-anchor="${t ? t === 21 ? 'end' : 'middle' : 'start'}">dag ${t}</text>`).join('') + lijn(r.map(t => [x(t), y(Math.exp(-L * t))]), C.recept, 1) + lijn(r.map(t => [x(t), y(E(t) / E(top))]), C.stekel) + `<path d="M${x(d)} 8V116" stroke="${C.inkt}" stroke-width="2"/>`;
    zeg('tijd-tekst', `Nu nog ${pct(S.mrna, S.mrna < .01 ? 2 : 0)} van het mRNA en ${pct(S.stekels, S.stekels < .01 ? 2 : 0)} van de maximale hoeveelheid eiwit. Het eiwit piekt na ${top < 2 ? getal(top * 24) + ' uur' : getal(top, 1) + ' dagen'}. Op de lange duur bepaalt ${hm > he ? 'het mRNA' : 'het eiwit'} het tempo van de afname, want dat heeft hier de langste halfwaardetijd.`); Z.teken();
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
    S.gc = Array.from({ length: pop.length ? 33 : 0 }, (_, i) => pop[Math.floor(i * pop.length / 33)]); $('ag-uit').textContent = KD(Math.log10(AG()));
    const x = k => 20 + (5.5 - k) / 6.5 * 360, bak = Array(26).fill(0); pop.forEach(k => { bak[klem(Math.floor((5.5 - k) / .25), 0, 25)]++; }); const top = Math.max(20, ...bak);
    $('gc').innerHTML = bak.map((n, i) => `<rect x="${x(5.5 - i * .25)}" y="${112 - n / top * 92}" width="13" height="${n / top * 92}" fill="${P.tint(5.4 - i * .25)}" stroke="${n ? C.antiD : 'none'}" stroke-width="1"/>`).join('') + lijn(Array.from({ length: 53 }, (_, i) => { const k = 5.5 - i / 8; return [x(k), 112 - bezet(k) * 92]; }), C.stekel, 1) + `<path d="M20 112H380" stroke="${C.inkt}" stroke-opacity=".4"/>` + [[5, '100 µM'], [3, '1 µM'], [1, '10 nM'], [-1 + .1, '0,1 nM']].map(([k, t]) => `<text x="${x(k)}" y="130" text-anchor="middle">${t}</text>`).join('');
    const nu = spoor.at(-1), f = 10 ** (spoor[0] - (nu ?? 0));
    zeg('gc-tekst', nu === null ? 'Uitgedoofd. Bij zo weinig antigeen kregen de zwak bindende cellen geen T-celhulp. Begin opnieuw met meer.' : `Ronde ${ronde}: mediane K<sub>D</sub> = <b>${KD(nu)}</b>.${ronde ? f > 1.3 ? ` Dat is ${getal(Number(f.toPrecision(2)))} keer sterker dan bij het begin.` : ' Dat is niet beter dan bij het begin. Zonder verschil in bezetting is er geen selectie.' : ' Dit zijn naïeve cellen, vóór enige rijping.'}`, nu === null ? 'fout' : f > 10 ? 'ok' : ''); Z.teken();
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
    $('ve-uit').innerHTML = `VE = ${pct(ve, 1)} <span class="bij">(95%-interval ${pct(laag, 1)} tot ${pct(hoog, 1)})</span>`.replace(/-(\d)/g, (m, d, i, s) => s[i - 1] === '9' || s[i - 1] === '%' ? m : '−' + d);
    $('ve-lat').innerHTML = `<path d="M20 34H380" stroke="${C.inkt}" stroke-opacity=".25" stroke-width="8" stroke-linecap="round"/><path d="M${x(laag)} 34H${x(hoog)}" stroke="${C.anti}" stroke-width="12" stroke-linecap="round"/><circle cx="${x(ve)}" cy="34" r="8" fill="#ffe04d" stroke="${C.inkt}" stroke-width="3"/>` + [-.5, 0, .5, 1].map(q => `<text x="${x(q)}" y="66" text-anchor="middle">${q < 0 ? '−50%' : q * 100 + '%'}</text>`).join('') + `<path d="M${x(0)} 18V50" stroke="${C.inkt}" stroke-width="2" stroke-dasharray="3 4"/>`;
    const ard = ar0 - ar1; zeg('ve-tekst', (laag <= 0 ? 'Het interval bevat 0%. Deze uitkomst sluit niet uit dat het vaccin niets doet. ' : '') + (ard > 0 ? `Absoluut verschil: ${pct(ar0, 2)} − ${pct(ar1, 2)} = ${getal(ard * 100, 2)} procentpunt. In deze periode waren er dus ongeveer <b>${getal(Math.round(1 / ard))}</b> vaccinaties nodig om één ziektegeval te voorkomen.` : 'In de vaccingroep waren niet minder zieken dan in de placebogroep.'), laag > 0 ? 'ok' : 'fout');
  }
  ['vz', 'pz'].forEach(i => $(i).addEventListener('input', werkzaam)); $('ve-echt').addEventListener('click', () => { $('vz').value = 8; $('pz').value = 162; werkzaam(); }); $('ve-klein').addEventListener('click', () => { $('vz').value = 2; $('pz').value = 6; werkzaam(); });

  /* ---- 9. bijwerkingen ---- */
  const KLACHT = {
    moe: { n: 5900, nep: 2300, tekst: '59% in de vaccingroep, 23% in de placebogroep. Alleen het verschil, 36 procentpunt, is aan het vaccin toe te schrijven. Dat ook placebo klachten geeft, heet het nocebo-effect, al zitten er ook klachten tussen die toevallig in die week vielen.' },
    koorts: { n: 1600, tekst: '16% had 38 °C of hoger. Cytokinen als interleukine-6 verhogen in de hypothalamus de ingestelde lichaamstemperatuur. Het is een teken van aangeboren afweer, maar geen betrouwbare maat voor bescherming: wie geen koorts krijgt, is niet slechter beschermd.' },
    allergie: { n: 0, tekst: 'Anafylaxie: ongeveer 5 per miljoen doses. In dit veld verwacht je 0,05 stip. Een proef met 22.000 gevaccineerden is te klein om dit te vinden. Daarom gaat de bewaking na toelating door, met meldsystemen en registers.' },
    hart: { n: 0, tekst: 'Myocarditis, vooral bij jonge mannen na de tweede dosis. Een Noordse registerstudie vond bij mannen van 16 tot 24 binnen 28 dagen 0,57 extra gevallen per 10.000 na Pfizer en 1,9 na Moderna. Een Franse studie vond bij 12 tot 29 jaar binnen 7 dagen 0,26 en 1,3. De leeftijd en het tijdvenster verschillen, dus de getallen ook.' }
  };
  let nep = false;
  function klacht(k = S.klacht) {
    S.klacht = k; druk(alle('#klacht button'), document.querySelector(`#klacht [data-klacht=${k}]`)); const d = KLACHT[k], c = $('veld').getContext('2d'), n = nep && d.nep ? d.nep : d.n;
    c.fillStyle = '#fff'; c.fillRect(0, 0, 600, 600);
    for (let i = 0; i < 10000; i++) { c.fillStyle = i < n ? (nep ? C.inkt : C.stekel) : '#f3d3c4'; c.beginPath(); c.arc(3 + (i % 100) * 6, 3 + Math.floor(i / 100) * 6, i < n ? 2.7 : 2, 0, 7); c.fill(); }
    $('nep').hidden = !d.nep; $('nep').setAttribute('aria-pressed', nep); $('veld-uit').textContent = n ? `${getal(n)} per 10.000 ${nep && d.nep ? 'met placebo' : 'met vaccin'}` : k === 'hart' ? '0,3 tot 2 per 10.000 jonge mannen' : '0,05 per 10.000'; zeg('klacht-tekst', d.tekst); Z.teken();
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
    $('drempel').innerHTML = `R<sub>e</sub> = ${getal(R, 1)} × (1 − ${getal(E, 2)} × ${getal(v, 2)}) = <b>${getal(Re, 2)}</b><br>Drempel: ${pc > 1 ? 'boven 100%, dus onhaalbaar met dit vaccin' : pct(pc, 1)}`;
    $('drempel').dataset.z = eind(R, 1 - E * v);
  }
  ['graad', 'r0', 've'].forEach(i => $(i).addEventListener('input', () => { alle('[data-ziekte]').forEach(b => b.setAttribute('aria-pressed', false)); vorige = []; $('dorp-lijst').innerHTML = ''; dorp(); zeg('dorp-tekst', 'Laat het virus binnen om te zien of een uitbraak volgt.'); }));
  alle('[data-ziekte]').forEach(b => b.addEventListener('click', () => { const [r, e, g] = b.dataset.ziekte.split(','); $('r0').value = r; $('ve').value = e; $('graad').value = g; $('r0').dispatchEvent(new Event('input')); druk(alle('[data-ziekte]'), b); }));
  $('uitbraak').addEventListener('click', () => {
    dorp(); const { R, E, v } = stand(), vat = S.dorp.map(s => s === 'vrij' || Math.random() > E), eerste = RIJ[AANTAL - 1]; let ziek = [eerste], totaal = 1, g = 0; vat[eerste] = false; S.dorp[eerste] = 'ziek'; Z.teken(); zeg('dorp-tekst', 'Generatie 0: één geval.');
    const stap = () => {
      const nieuw = []; ziek.forEach(i => { S.dorp[i] = 'beter'; const n = Math.floor(R) + (Math.random() < R % 1 ? 1 : 0); for (let k = 0; k < n; k++) { const j = Math.floor(Math.random() * AANTAL); if (vat[j]) { vat[j] = false; S.dorp[j] = 'ziek'; nieuw.push(j); } } });
      ziek = nieuw; totaal += nieuw.length; g++; Z.teken();
      if (ziek.length) { zeg('dorp-tekst', `Generatie ${g}: ${totaal} gevallen.`); klok = setTimeout(stap, 650); return; }
      vorige.push(totaal); vorige = vorige.slice(-8); const z = eind(R, 1 - E * v) * AANTAL;
      zeg('dorp-tekst', `${totaal} ${totaal === 1 ? 'geval' : 'gevallen'}. ${z < 4 ? 'Het gemiddelde model voorspelt dat uitbraken uitdoven.' : `Het gemiddelde model voorspelt bij een doorgezette uitbraak ongeveer ${getal(z)} gevallen.`}${totaal < 5 && z > 20 ? ' Hier doofde hij door toeval uit. Dat kan ook boven de drempel.' : ''}`, totaal < 12 ? 'ok' : 'fout');
      $('dorp-lijst').innerHTML = `<li>Vorige uitbraken: <b>${vorige.join(', ')}</b></li>`;
    };
    klok = setTimeout(stap, 800);
  });

  /* ---- 11. wat komt ---- */
  const STRAKS = {
    griep: ['In Europa: positief advies, besluit volgt', 'Griepvaccins worden meestal in eieren gekweekt, en de stammen moeten maanden vooruit worden gekozen. Virussen passen zich soms aan het ei aan, waardoor het antigeen verandert. Een mRNA-vaccin mist die stap. In een fase 3-proef bij mensen van 50 en ouder was er 26,6% minder griep dan met een gewoon vaccin. Dat is een relatief verschil ten opzichte van een werkend vaccin, niet ten opzichte van placebo.', 'half'],
    samen: ['Toegelaten in de EU sinds april 2026', 'Twee mRNA’s in één dosis, voor mensen van 50 en ouder. Bij combinaties is de vraag steeds of de antigenen elkaar in de weg zitten: het kiemcentrum heeft een beperkte capaciteit. De toelating steunt op antistofniveaus, niet op aantallen zieken.', 'ja'],
    kanker: ['Fase 3-resultaat, nog niet toegelaten', 'Een behandeling, geen preventie. Het mRNA codeert voor maximaal 34 <b>neoantigenen</b>, stukjes eiwit die door mutaties alleen in deze tumor voorkomen. Het doel zijn CD8-T-cellen. In een proef met 1.137 mensen na een verwijderd melanoom was na twee jaar 82% vrij van terugkeer, tegen 70% met alleen pembrolizumab. Een effect op overleving is nog niet aangetoond.', 'nee']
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
  kijk(); model(); deel(0); zuur(); kinetiek(); gcNieuw(); werkzaam(); klacht('moe'); zeg('soort-tekst', SPUIT.zwak[0]); $('soort-bij').textContent = SPUIT.zwak[1]; dorp(); alle('#recept button')[0].click(); maat();
  addEventListener('scroll', kijk, { passive: true }); addEventListener('resize', maat);
  window.Kiem = { gcNieuw, gcRonde, spoor: () => spoor };
})();
