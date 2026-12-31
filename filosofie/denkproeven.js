/* De rij en de vijf denkproeven. Elk argument in de ballonnen heeft een <article class="tegen"> met dezelfde naam. Wat de lezer vindt, staat in window.Denk
   en wordt onderaan de pagina gebruikt door verder.js. Er wordt niets bewaard. */
(function () {
  'use strict';
  const T = window.Teken, { INKT, LICHT, CEL, CHIP, PAARS, HUID, WIT, vlek, streep, vak, rond, tekst, WEZENS } = T;
  const $ = id => document.getElementById(id), alle = (k, s) => [...k.querySelectorAll(s)];
  const smal = () => window.innerWidth <= 700;
  const Denk = window.Denk = { rij: {}, begin: null, redenen: {}, ruil: '', schuld: null };
  WEZENS.forEach(w => { Denk.rij[w.id] = !!w.vast; });

  // Knoppen in een groep: één tegelijk ingedrukt.
  function groep(kast, sleutel, doe) {
    kast.addEventListener('click', e => {
      const k = e.target.closest(`[data-${sleutel}]`); if (!k) return;
      alle(kast, `[data-${sleutel}]`).forEach(b => b.setAttribute('aria-pressed', b === k));
      doe(k.dataset[sleutel]);
    });
  }
  Denk.groep = groep;

  /* ---------- de rij ---------- */
  function maakRij(kast, na) {
    kast.innerHTML = WEZENS.map(w => `<button type="button" data-w="${w.id}"><svg viewBox="0 0 130 170" aria-hidden="true">${w.svg}</svg><span>${w.naam}</span></button>`).join('');
    kast.addEventListener('click', e => {
      const k = e.target.closest('[data-w]'); if (!k) return;
      const w = WEZENS.find(a => a.id === k.dataset.w);
      if (!w.vast) Denk.rij[w.id] = !Denk.rij[w.id];
      window.dispatchEvent(new Event('rij'));
      na(w);
    });
  }
  Denk.maakRij = maakRij;
  window.addEventListener('rij', () => alle(document, '.rij [data-w]').forEach(k => { k.classList.toggle('aan', Denk.rij[k.dataset.w]); k.setAttribute('aria-pressed', Denk.rij[k.dataset.w]); }));

  const ZIN = {
    steen: ['Sommige filosofen denken dat ook. Volgens hen zit er in alles wat bestaat een klein beetje ervaring, zelfs in een steen. Dat standpunt heet panpsychisme.', 'Geen ervaring bij de steen. De meeste filosofen zijn het daarmee eens.'],
    thermostaat: ['Een thermostaat meet en regelt. Als dat genoeg is voor ervaring, dan is ervaring overal in de techniek.', 'De thermostaat reageert op kou zonder die te ervaren. Reageren alleen is voor jou dus niet genoeg.'],
    boom: ['Een boom reageert op licht, op droogte en op dieren die van hem eten. Voor jou is dat genoeg om iets te ervaren, ook zonder zenuwstelsel.', 'Een boom reageert op zijn omgeving, maar heeft geen zenuwstelsel. Als dat je reden is, geldt die ook voor de chatbot.'],
    hommel: ['Hommels hebben zeer kleine hersenen. Omvang is voor jou dus niet beslissend.', 'Geen ervaring bij de hommel. Onderaan de pagina staat onderzoek dat daar twijfel over zaait.'],
    hond: ['Bijna iedereen zegt ja bij de hond, zonder dat hij het ooit heeft verteld. Je leidt het af uit gedrag, bouw en verwantschap.', 'Geen ervaring bij de hond. In de zeventiende eeuw beschreef René Descartes dieren ook als een soort machines.'],
    baby: ['Een baby kan er niets over zeggen. Taal is voor jou dus geen voorwaarde.', 'Geen ervaring bij de baby. Dan moet er later een moment zijn waarop die begint.'],
    buur: ['Je neemt aan dat zij ervaart zoals jij. Bewijzen kun je dat niet, want je kunt niet in haar hoofd meevoelen. Filosofen noemen dat het probleem van andere geesten.', 'Geen ervaring bij je buurvrouw. Bewijzen dat zij iets ervaart, kun je inderdaad niet. Wie daarom aan alle anderen twijfelt, komt uit bij het solipsisme: de gedachte dat alleen je eigen geest zeker bestaat.'],
    chatbot: ['Ervaring bij de chatbot. Ga na wat de doorslag gaf: wat hij zegt of hoe hij in elkaar zit.', 'Geen ervaring bij de chatbot, terwijl hij beter praat dan de hond en de baby. Iets anders dan taal geeft dus de doorslag.'],
    jij: ['Dat jij iets ervaart, staat voor jezelf vast. Daarom kun je dit licht niet uitzetten. De filosoof René Descartes merkte in de zeventiende eeuw op dat je aan alles kunt twijfelen, behalve aan het feit dat je twijfelt.']
  };
  maakRij($('rij'), w => { $('rij-tekst').textContent = w.vast ? ZIN.jij[0] : ZIN[w.id][Denk.rij[w.id] ? 0 : 1]; });
  $('rij-tekst').textContent = 'Alleen van jezelf weet je zeker dat je iets ervaart, daarom brandt jouw licht al. Bij alle anderen leid je het af uit wat je ziet en hoort.';

  /* ---------- redenen ---------- */
  const NAMEN = { praat: 'Praten als een mens bewijst dat er iemand is', tekens: 'Tekens verwerken is geen begrijpen', chips: 'Ervaring vereist hersenen', binnen: 'Binnenin is geen gevoel te vinden', kiest: 'Een berekening is geen eigen keuze' };
  Denk.NAMEN = NAMEN;
  function open(id) {
    if (!Denk.begin) Denk.begin = { ...Denk.rij };
    alle(document, '.tegen').forEach(a => { a.hidden = a.id !== id; });
    alle($('ballonnen'), 'button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.reden === id); });
    $(id).querySelector('h2').focus({ preventScroll: true });
    $(id).scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    window.dispatchEvent(new Event('resize'));
  }
  $('ballonnen').addEventListener('click', e => { const k = e.target.closest('[data-reden]'); if (k) open(k.dataset.reden); });
  const naarHash = () => { const id = location.hash.slice(1); if (NAMEN[id]) open(id); };
  window.addEventListener('hashchange', naarHash);

  const KEUZE = { houdt: 'Het houdt stand', wankelt: 'Het is verzwakt', valt: 'Ik verwerp het' };
  alle(document, '.oordeel').forEach(o => {
    const id = o.dataset.oordeel;
    o.innerHTML = `<p>Het argument: <b>‘${NAMEN[id]}.’</b> Hoe beoordeel je het nu?</p><div class="kies" role="group" aria-label="Je oordeel over dit argument">${Object.entries(KEUZE).map(([k, t]) => `<button type="button" data-o="${k}" aria-pressed="false">${t}</button>`).join('')}</div><div class="volgende" aria-live="polite"></div>`;
    groep(o, 'o', k => {
      Denk.redenen[id] = k;
      const b = $('ballonnen').querySelector(`[data-reden=${id}]`); b.dataset.staat = k;
      const rest = Object.keys(NAMEN).filter(n => !Denk.redenen[n]);
      o.querySelector('.volgende').innerHTML = rest.length ? `<p>Nog niet getoetst:</p><div class="kies">${rest.map(n => `<button type="button" data-naar="${n}">${NAMEN[n]}</button>`).join('')}</div>` : '<p>Alle vijf de argumenten zijn getoetst. Hieronder gaat het over verantwoordelijkheid.</p>';
      window.dispatchEvent(new Event('oordeel'));
    });
    o.addEventListener('click', e => { const k = e.target.closest('[data-naar]'); if (k) open(k.dataset.naar); });
  });

  /* ---------- Eliza ---------- */
  const OM = { ik: 'jij', mij: 'jou', me: 'je', mijn: 'je', mezelf: 'jezelf', ben: 'bent', jij: 'ik', jou: 'mij', jouw: 'mijn', je: 'ik', heb: 'hebt', kan: 'kunt', wil: 'wilt', bent: 'ben' };
  const draai = s => s.split(/(\s+)/).map(w => OM[w.toLowerCase()] || w).join('');
  const REGELS = [
    [/\b(zelfmoord|zelfdoding|mezelf iets aandoen|niet meer leven|dood wil|wil dood|wil ik dood)\b/i, () => 'Hier stop ik: ik ben maar een paar regels. Praat met een mens. Bel gratis 0800-0113 of 113, of chat op 113.nl. Dat kan dag en nacht.', 'veiligheid gaat voor'],
    [/^ik voel me (.+)/i, m => `Hoe lang voel je je al ${draai(m[1])}?`, 'Ik voel me … → Hoe lang voel je je al …?'],
    [/^ik ben (.+)/i, m => `Hoe lang ben je al ${draai(m[1])}?`, 'Ik ben … → Hoe lang ben je al …?'],
    [/^ik denk dat (.+)/i, m => `Waarom denk je dat ${draai(m[1])}?`, 'Ik denk dat … → Waarom denk je dat …?'],
    [/^ik wil (.+)/i, m => `Waarom wil je ${draai(m[1])}?`, 'Ik wil … → Waarom wil je …?'],
    [/\bmijn ([a-zà-ÿ]+)/i, m => `Vertel eens wat meer over je ${m[1].toLowerCase()}.`, '… mijn X … → Vertel wat meer over je X.'],
    [/\b(jij|jou|je)\b/i, () => 'We hebben het over jou, niet over mij.', '… jij … → We hebben het over jou.'],
    [/\b(omdat|want)\b/i, () => 'Is dat de echte reden?', '… omdat … → Is dat de echte reden?'],
    [/\b(altijd|nooit|iedereen|niemand)\b/i, m => `Echt ${m[1].toLowerCase()}?`, '… altijd/nooit … → Echt …?'],
    [/^(ja|nee)\b/i, m => `Je zegt heel stellig ${m[1].toLowerCase()}.`, 'ja/nee → Je zegt heel stellig …'],
    [/\?$/, () => 'Waarom wil je dat weten?', '…? → Waarom wil je dat weten?']
  ];
  const REST = ['Ga door.', 'Wat voel je daarbij?', 'Kun je een voorbeeld geven?', 'Hm. En toen?'];
  let restNr = 0, klep = false;
  function zeg(wie, wat, regel) {
    const li = document.createElement('li'); li.className = wie; li.textContent = wat;
    if (regel) { const s = document.createElement('small'); s.textContent = 'Regel: ' + regel; li.append(s); }
    $('eliza').append(li); $('eliza').scrollTop = $('eliza').scrollHeight;
  }
  function praat(zin) {
    const z = zin.trim().replace(/[.!]+$/, ''); if (!z) return;
    zeg('ik', zin.trim());
    const r = REGELS.find(([p]) => p.test(z));
    if (r) zeg('zij', r[1](z.replace(/\?$/, '').match(r[0]) || z.match(r[0])), r[2]); else zeg('zij', REST[restNr++ % REST.length], 'geen bekend woord → volgende vaste zin');
  }
  zeg('zij', 'Dag. Hoe gaat het met je?', 'vaste openingszin');
  $('voorzet').addEventListener('click', e => { if (e.target.closest('button')) { praat(e.target.textContent); e.target.remove(); } });
  $('eliza-form').addEventListener('submit', e => { e.preventDefault(); praat($('eliza-in').value); $('eliza-in').value = ''; });
  $('klep').addEventListener('click', () => {
    klep = !klep; $('klep').setAttribute('aria-pressed', klep); $('klep').textContent = klep ? 'Verberg het mechaniek' : 'Toon het mechaniek';
    $('eliza').classList.toggle('open', klep); $('na-klep').hidden = false; $('eliza').scrollTop = $('eliza').scrollHeight;
    $('klep-tekst').textContent = klep ? 'Onder elk antwoord staat nu de regel die het voortbracht.' : 'Het mechaniek is weer verborgen. De antwoorden zijn niet veranderd, maar jij weet nu dat er alleen vaste regels achter zitten. Let op of ze daardoor anders overkomen.';
  });
  groep($('turing-kies'), 't', k => {
    $('turing-tekst').innerHTML = (k === 'mens' ? 'De fout wijst op een mens: de juiste som is 105721.' : 'De juiste som is 105721, dus een machine zou zich hebben verrekend.') + ' Turing schreef dat een machine expres fouten moet maken en moet wachten om niet op te vallen. Het antwoord bewijst dus niets.<br><br>In 2025 slaagde een taalmodel voor een test zoals Turing die beschreef. Het model GPT-4.5 werd na vijf minuten in 73 procent van de gevallen als de mens aangewezen, vaker dan de echte mens. Dat lukte met de opdracht om een personage te spelen. Zonder die opdracht was het 36 procent. De test laat dus vooral zien hoe goed een programma een mens kan nadoen, en niet of het denkt.';
  });

  /* ---------- de kamer van Searle ---------- */
  const VRAAG = [['你好吗？', '我很好，谢谢。', 'Hoe gaat het met je?', 'Heel goed, dank je.'], ['你喜欢猫吗？', '喜欢，猫很可爱。', 'Hou je van katten?', 'Ja, katten zijn heel schattig.'], ['你会说中文吗？', '当然会！', 'Spreek je Chinees?', 'Natuurlijk!']];
  const BOEK = [VRAAG[1], ['你喜欢狗吗？', '不喜欢。'], VRAAG[2], VRAAG[0], ['你是谁？', '我是小王。']];
  let beurt = 0;
  function tekenKamer() {
    const klaar = beurt >= VRAAG.length, k = smal(), m = k ? 31 : 17;
    let s = vak(0, 0, 760, 330, '#ffe3bd') + vak(0, 290, 760, 40, '#e9b981');
    s += vak(150, 34, 470, 262, INKT, 10) + vak(164, 48, 442, 234, '#fff7ea', 4) + vak(164, 262, 442, 20, '#f2cfa2');
    // het regelboek op de plank en de tafel
    s += vak(440, 100, 142, 8, '#9a5a33') + [['#e2467c', 60], ['#19b8a6', 52], ['#ff8f3a', 58], ['#8d5bb0', 48], ['#ffc21a', 56]].map(([kl, h], i) => vak(452 + i * 23, 100 - h * .8, 19, h * .8, kl, 2)).join('');
    s += vak(290, 206, 250, 10, '#9a5a33', 3) + vak(306, 216, 10, 48, '#9a5a33') + vak(514, 216, 10, 48, '#9a5a33');
    s += vlek('M400 204q34 -18 66 -2q32 -16 66 2v-34q-34 -16 -66 -2q-32 -14 -66 2Z', WIT) + streep('M466 170v32M412 180q20 -8 42 -2M412 190q20 -8 42 -2M478 178q22 -6 42 2M478 188q22 -6 42 2', PAARS, 2.5);
    // jij
    s += vlek('M296 262V168q0 -26 30 -26q34 0 38 26l28 26l-10 12l-34 -22v78Z', '#f05a28') + rond(332, 108, 30, HUID) + vlek('M302 108q0 -34 30 -34t32 30q-14 -10 -30 -10t-20 8t-12 6Z', INKT);
    // gleuven en briefjes
    s += vak(146, 172, 24, 12, LICHT, 3) + vak(600, 172, 24, 12, LICHT, 3);
    if (!klaar) s += `<g class="valt" transform="translate(${k ? 188 : 192} 150)">${vak(0, 0, 86, 42, WIT, 4)}${tekst(43, 28, VRAAG[beurt][0].slice(0, 4), 19, 'text-anchor="middle" class="zh"')}</g>`;
    if (beurt) s += `<g transform="translate(${636} 100)">${vak(0, 0, 112, 42, WIT, 4)}${tekst(56, 28, VRAAG[beurt - 1][1].slice(0, 4), 19, 'text-anchor="middle" class="zh"')}</g>`;
    // Li, buiten
    s += vlek('M646 290V240q0 -28 38 -28t38 28v50Z', '#3f9b57') + rond(684, 184, 27, HUID) + vlek('M656 190q-4 -36 28 -36t29 36q-10 -20 -29 -20t-28 20Z', '#2e2230');
    s += tekst(332, 318, 'jij', m, 'text-anchor="middle" font-weight="600"') + tekst(684, 318, 'Li', m, 'text-anchor="middle" font-weight="600"') + tekst(75, 160, 'briefje', m, 'text-anchor="middle"') + tekst(75, 160 + m * 1.2, 'erin', m, 'text-anchor="middle"') + streep('M108 178h32M130 168l12 10l-12 10', INKT, 3);
    $('kamer').innerHTML = s;
  }
  function kamerStap() {
    tekenKamer();
    const klaar = beurt >= VRAAG.length;
    $('briefje').innerHTML = klaar ? '<p>Er vallen geen briefjes meer naar binnen.</p>' : `<p>Briefje ${beurt + 1} van 3</p><p class="zh groot" lang="zh">${VRAAG[beurt][0]}</p>`;
    alle($('boek'), 'button').forEach(b => { b.disabled = klaar; });
    if (klaar) {
      $('kamer-na').hidden = false;
      $('li').innerHTML = VRAAG.map(v => `<li><b>Li:</b> ${v[2]}</li><li class="jij"><b>De kamer:</b> ${v[3]}</li>`).join('');
      $('kamer-tekst').textContent = 'Alle drie zijn correct beantwoord. Waarover het gesprek ging, staat hieronder.';
    }
  }
  $('boek').innerHTML = BOEK.map((v, i) => `<li><button type="button" data-b="${i}"><span class="zh" lang="zh">${v[0]}</span><i aria-label="wordt">→</i><span class="zh" lang="zh">${v[1]}</span></button></li>`).join('');
  $('boek').addEventListener('click', e => {
    const b = e.target.closest('[data-b]'); if (!b || beurt >= VRAAG.length) return;
    if (BOEK[b.dataset.b][0] === VRAAG[beurt][0]) { beurt++; $('kamer-tekst').textContent = 'Correct volgens het boek. Het antwoord gaat naar buiten.'; kamerStap(); }
    else $('kamer-tekst').textContent = 'Dit zijn andere tekens. Vergelijk ze een voor een met die op het briefje.';
  });
  kamerStap();
  groep($('kamer-kies'), 'k', k => {
    $('kamer-ant').textContent = k === 'geheel' ? 'Volgens deze tegenwerping ben jij maar een onderdeel, en begrijpt het geheel van mens, boek en briefjes wel Chinees. Eén hersencel begrijpt immers ook geen Nederlands, maar al je hersenen samen wel. Searle antwoordde: leer het regelboek dan uit je hoofd. Dan ben je zelf het hele systeem, en nog weet je niet waar het gesprek over gaat.'
      : 'Als de kamer camera’s en een lichaam heeft, kan ze echte katten zien en het teken voor ‘kat’ daaraan verbinden. Zo zou begrip kunnen ontstaan. Searle antwoordde dat een camera alleen nog meer tekens levert. Critici merken op dat ook ogen alleen elektrische signalen naar de hersenen sturen.';
  });

  /* ---------- hersenen vervangen ---------- */
  // vaste, door elkaar gehusselde volgorde waarin de cellen aan de beurt zijn
  const volgorde = T.CELLEN.map((_, i) => i).sort((a, b) => (a * 37 + 11) % 101 - (b * 37 + 11) % 101);
  function tekenRuil() {
    const n = Number($('deel').value), om = new Set(volgorde.slice(0, n)), m = smal() ? 24 : 18;
    let s = vak(0, 0, 520, 430, '#ffe3bd') + vlek(T.HOOFD, HUID) + vlek('M236 44Q92 48 86 190Q92 262 180 262L330 262Q392 250 390 176Q386 48 236 44Z', INKT);
    s += T.CELLEN.map(([x, y], i) => om.has(i) ? vak(x - 7.5, y - 7.5, 15, 15, CHIP, 2) + vak(x - 3, y - 3, 6, 6, INKT) : rond(x, y, 8, CEL) + rond(x, y, 2.6, WIT)).join('');
    s += vlek('M424 20h80q10 0 10 10v52q0 10 -10 10h-52l-22 22l4 -22h-10q-10 0 -10 -10V30q0 -10 10 -10Z', WIT) + tekst(464, 63, 'Au, heet!', Math.min(m, 21), 'text-anchor="middle" font-weight="600"');
    $('ruil').innerHTML = s;
    $('o-deel').textContent = n + '%';
    $('deel-tekst').textContent = n === 0 ? 'Je brandt je hand en zegt ‘Au, heet!’. De honderd stippen staan voor ongeveer 86 miljard zenuwcellen.' : n < 100 ? `${n} van de 100 stippen zijn chips. Je reactie is gelijk gebleven, want elke chip geeft dezelfde signalen door als de cel die er zat.` : 'Alle zenuwcellen zijn vervangen en je zegt nog steeds ‘Au, heet!’. De vraag is of het nog pijn doet.';
  }
  const RUIL = {
    hier: n => n === 0 ? 'Er is nog niets vervangen. Schuif naar het punt waar de overgang volgens jou ligt.' : `De overgang ligt dan bij ${n} procent. Eén stap eerder was er volledige ervaring, daarna geen. Voor die grens is geen natuurkundige reden te geven, en aan het gedrag is ze niet te zien.`,
    dooft: () => 'Halverwege voel je dan halve pijn, terwijl je oprecht volle pijn meldt. Je zou je dus stelselmatig vergissen over je eigen ervaring, zonder dat iets in je denken hapert.',
    blijft: () => 'Dan kan een systeem van chips pijn hebben. Dat een chatbot op chips draait, is dan op zichzelf geen reden meer om ervaring uit te sluiten.'
  };
  const ruilZin = () => { if (Denk.ruil) $('ruil-tekst').textContent = RUIL[Denk.ruil](Number($('deel').value)); };
  $('deel').addEventListener('input', () => { tekenRuil(); if (Denk.ruil === 'hier') ruilZin(); });
  groep($('ruil-kies'), 'r', r => { Denk.ruil = r; if (r === 'blijft') { $('deel').value = 100; tekenRuil(); } ruilZin(); window.dispatchEvent(new Event('oordeel')); });

  /* ---------- inzoomen ---------- */
  const DIEP = [
    ['van buiten', 'Het gedrag is hetzelfde. Bij de mens nemen we zonder verder onderzoek pijn aan.'],
    ['het onderdeel', 'Links hersenen, rechts een rek met computers. Beide verbruiken energie en verwerken signalen. Pijn is niet te zien.'],
    ['de bouwstenen', 'Links zenuwcellen, rechts schakelingen. Je ziet patronen van activiteit die met pijn samengaan, maar niet de pijn zelf.'],
    ['ionkanaal en transistor', 'Links een ionkanaal, een poortje in de wand van een zenuwcel. Rechts een transistor, een minuscule schakelaar in een chip. Beide laten stroom door of houden die tegen. Op geen enkel niveau was pijn aan te wijzen, ook niet bij de mens.']
  ];
  function tekenDiep() {
    const d = Number($('laag').value), g = (x, t) => `<g transform="translate(${x})">${t}</g>`, m = smal() ? 31 : 17;
    const au = (x, y) => vlek(`M${x} ${y}h70q9 0 9 9v32q0 9 -9 9h-46l-18 16l2 -16h-8q-9 0 -9 -9v-32q0 -9 9 -9Z`, WIT) + tekst(x + 35, y + 34, 'Au!', 25, 'text-anchor="middle" font-weight="600"');
    const reeks = window.Helder.reeks;
    const L = [
      `<g transform="translate(56 58) scale(.52)">${vlek(T.HOOFD, HUID)}${vlek('M66 200Q66 30 236 26Q400 28 404 150Q300 130 260 170Q250 250 190 300Q90 300 66 200Z', INKT)}</g>` + au(272, 34),
      vlek('M70 170q-22 -70 44 -92q30 -34 82 -22q60 -14 90 34q50 26 28 78q-4 36 -52 34q-26 26 -72 14q-14 34 -44 24l4 -28q-66 4 -80 -42Z', '#f59ab0') + streep('M110 96q36 4 34 38t40 22M196 60q-14 34 18 48t62 -4M96 160q28 -20 58 0M214 200q4 -34 44 -40t50 18M174 178q20 14 40 22', '#c2476b', 7),
      [[96, 96], [266, 84], [180, 214]].map(([x, y]) => streep(`M${x} ${y}l-52 -30M${x} ${y}l-58 26M${x} ${y}l-20 -50M${x} ${y}l54 -34M${x} ${y}l60 30M${x} ${y}l10 56`, CEL, 8) + rond(x, y, 26, CEL) + rond(x, y, 10, WIT)).join('') + [[150, 62], [152, 124], [236, 160], [128, 178]].map(([x, y]) => rond(x, y, 6, LICHT)).join(''),
      vak(20, 118, 130, 74, '#f59ab0', 12) + vak(214, 118, 130, 74, '#f59ab0', 12) + [40, 66, 92, 118].concat([236, 262, 288, 314]).map(x => rond(x, 132, 8, '#ffd3de') + rond(x, 178, 8, '#ffd3de')).join('') + [[182, 60], [170, 96], [192, 136], [178, 182], [190, 230]].map(([x, y]) => rond(x, y, 11, LICHT) + tekst(x, y + 6, '+', 18, 'text-anchor="middle" font-weight="600"')).join('')
    ];
    const R = [
      vak(74, 74, 196, 150, INKT, 14) + vak(86, 86, 172, 126, '#d9fff8', 6) + streep('M108 116h120M108 142h128M108 168h70', CHIP, 8) + vak(152, 224, 40, 22, INKT) + vak(114, 244, 116, 12, INKT, 6) + au(276, 34),
      [40, 146, 252].map(x => vak(x, 48, 92, 210, INKT, 8) + reeks(6, i => vak(x + 10, 60 + i * 32, 72, 24, '#4c6b78', 3) + rond(x + 22, 72 + i * 32, 4.5, i % 2 ? LICHT : CHIP) + rond(x + 36, 72 + i * 32, 4.5, CHIP) + streep(`M${x + 50} ${72 + i * 32}h22`, '#8fb0bb', 4))).join(''),
      vak(28, 42, 320, 216, '#0d7f73', 12) + streep('M60 150h60M250 150h70M186 60v40M186 200v40M80 80h40v40M290 220h-40v-30M80 220h40v-30M290 80h-40v40', LICHT, 5) + vak(120, 96, 132, 108, INKT, 6) + reeks(12, i => vak(134 + (i % 4) * 27, 110 + Math.floor(i / 4) * 28, 21, 21, i % 3 ? CHIP : LICHT, 2)),
      vak(28, 170, 320, 66, '#0d7f73', 8) + vak(50, 140, 84, 50, CHIP, 4) + vak(242, 140, 84, 50, CHIP, 4) + vak(148, 104, 80, 26, INKT, 4) + vak(148, 134, 80, 12, WIT) + streep('M136 164h100M218 152l20 12l-20 12', LICHT, 7) + streep('M188 104V66', INKT, 7)
    ];
    $('zoom').innerHTML = vak(0, 0, 372, 320, '#ffe3bd', 14) + vak(388, 0, 372, 320, '#c8f3ea', 14) + g(0, L[d]) + g(388, R[d]) + tekst(186, 300, 'jij', m, 'text-anchor="middle" font-weight="600"') + tekst(574, 300, 'de chatbot', m, 'text-anchor="middle" font-weight="600"');
    $('o-laag').textContent = DIEP[d][0]; $('zoom-tekst').textContent = DIEP[d][1];
  }
  $('laag').addEventListener('input', tekenDiep);

  /* ---------- de gedachtelezer ---------- */
  /* Kijkt wat er eerder volgde op dezelfde laatste drie, twee en één keuzes. Recente keuzes tellen zwaarder. Raadt altijd vóór de druk. */
  function gok(reeks) {
    let som = 0;
    for (const n of [4, 3, 2, 1]) {
      if (reeks.length <= n) continue;
      const staart = reeks.slice(-n).join('');
      for (let i = n; i < reeks.length; i++) if (reeks.slice(i - n, i).join('') === staart) som += (reeks[i] ? 1 : -1) * n * Math.pow(.95, reeks.length - i);
    }
    // geen patroon bekend: mensen wisselen vaker dan dat ze herhalen
    return Math.abs(som) < 1e-9 ? (reeks.length ? 1 - reeks[reeks.length - 1] : 1) : som > 0 ? 1 : 0;
  }
  let keuzes = [], goed = [], wie = 'jij';
  const druk = z => { goed.push(gok(keuzes) === z); keuzes.push(z); };
  const deel = () => goed.filter(Boolean).length / goed.length;
  function tekenRaad() {
    const n = goed.length, B = Math.max(50, n), k = smal(), m = k ? 27 : 16, x = i => 20 + i / B * 720, y = p => 190 - p * 170;
    let s = vak(0, 0, 760, 210, '#ffe3bd', 14) + `<path d="M20 ${y(.5)}H740" stroke="${INKT}" stroke-width="2.5" stroke-dasharray="6 7"/>` + tekst(738, y(.5) + m * 1.25, 'puur toeval: 50%', m, 'text-anchor="end"');
    let t = 0, d = '';
    goed.forEach((g, i) => { t += g; if (i >= 4) d += (d ? 'L' : 'M') + x(i + 1).toFixed(1) + ' ' + y(t / (i + 1)).toFixed(1); });
    s += streep(d || 'M0 0', d ? '#c2256b' : 'none', 6);
    if (n >= 5) s += rond(x(n), y(deel()), 9, '#c2256b');
    $('raad-plaat').innerHTML = s;
    Denk.raad = { n, k: goed.filter(Boolean).length, wie }; window.dispatchEvent(new Event('raad'));
    const p = Math.round(deel() * 100), laatste = goed[n - 1] ? 'Goed voorspeld.' : 'Fout voorspeld.';
    $('raad-tekst').textContent = !n ? 'Nog geen keuzes gemaakt.' : wie === 'munt' ? `Bij de munt was ${p} procent goed voorspeld. Zonder patroon valt er niets te leren, dus de uitkomst schommelt rond de helft.`
      : n < 30 ? `${laatste} Nog ${30 - n} keuzes tot de uitslag.` : `${laatste} Na ${n} keuzes is ${p} procent goed voorspeld. ` + (p >= 58 ? 'Dat is meer dan de helft. Er kan een patroon in je keuzes zitten, ook als je dat niet wilde. Bij weinig keuzes kan het ook toeval zijn. Ga door: blijft de score zo hoog, dan wordt een patroon steeds waarschijnlijker.' : p >= 45 ? 'Dat is niet duidelijk beter dan toeval. Het programma vond dus geen patroon waar het iets aan had. Dat bewijst niet dat je keuzes willekeurig waren, want een ingewikkeld patroon kan het missen.' : 'Dat is minder dan de helft. Bij weinig keuzes is dat meestal toeval. Blijft de score zo laag, dan doe je vaak het omgekeerde van wat het programma verwacht, en ook dat is een patroon.');
  }
  $('kiest').addEventListener('click', e => { const k = e.target.closest('[data-z]'); if (!k) return; if (wie === 'munt') { keuzes = []; goed = []; wie = 'jij'; } druk(Number(k.dataset.z)); tekenRaad(); });
  $('munt').addEventListener('click', () => { keuzes = []; goed = []; wie = 'munt'; for (let i = 0; i < 100; i++) druk(Math.random() < .5 ? 0 : 1); tekenRaad(); });
  $('raad-weg').addEventListener('click', () => { keuzes = []; goed = []; wie = 'jij'; tekenRaad(); });

  const alles = () => { tekenKamer(); tekenRuil(); tekenDiep(); tekenRaad(); };
  window.addEventListener('resize', alles);
  alles(); window.dispatchEvent(new Event('rij')); naarHash();
})();
