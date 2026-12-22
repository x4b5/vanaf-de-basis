/* De woordenkaart en de proefjes over het vak: model, prompt, context, CLAUDE.md, MCP, artifacts, toestemming en de gildetrap.
   Alles rekent in de browser, er draait geen AI mee. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const getal = n => Math.round(n).toLocaleString('nl-NL');
  const druk = (knoppen, actief) => knoppen.forEach(b => b.setAttribute('aria-pressed', String(b === actief)));

  async function kopieer(knop, tekst, bron) {
    try { await navigator.clipboard.writeText(tekst); knop.textContent = 'Gekopieerd'; }
    catch (e) { getSelection().selectAllChildren(bron); knop.textContent = 'Tekst geselecteerd, kopieer hem nu zelf'; }
  }

  /* Een meerkeuzeoefening. vragen: [{ s: situatie, o: [opties], g: goede optie, u: uitleg, niet: { optie: waarom niet } }] */
  function oefening(doel, vragen, slot) {
    let nr = 0, inEen = 0, gemist = false;
    doel.innerHTML = '<p class="teller"></p><p class="situatie" tabindex="-1"></p><div class="keuzes"></div><p class="uitkomst" aria-live="polite"></p><button type="button" hidden>Volgende</button>';
    const [teller, situatie, keuzes, tekst, verder] = doel.children;
    function toon() {
      const klaar = nr >= vragen.length, q = vragen[nr];
      gemist = false;
      teller.textContent = klaar ? 'Klaar' : 'Vraag ' + (nr + 1) + ' van ' + vragen.length;
      situatie.textContent = klaar ? 'Je had er ' + inEen + ' van de ' + vragen.length + ' in één keer goed.' : q.s;
      tekst.textContent = klaar ? slot : '';
      keuzes.innerHTML = klaar ? '' : q.o.map(o => '<button type="button">' + o + '</button>').join('');
      verder.hidden = !klaar;
      verder.textContent = klaar ? 'Opnieuw' : 'Volgende';
    }
    keuzes.addEventListener('click', e => {
      const knop = e.target.closest('button');
      if (!knop || !verder.hidden) return;
      const q = vragen[nr], k = knop.textContent;
      if (k === q.g) {
        knop.className = 'goed';
        if (!gemist) inEen++;
        tekst.textContent = 'Klopt. ' + q.u;
        verder.hidden = false;
      } else {
        knop.className = 'mis';
        gemist = true;
        tekst.textContent = (q.niet && q.niet[k]) || 'Er past iets beter.';
      }
    });
    verder.addEventListener('click', () => {
      if (nr >= vragen.length) { nr = 0; inEen = 0; } else nr++;
      toon();
      situatie.focus();
    });
    toon();
  }

  /* ---------- de woordenkaart ---------- */
  // elke laag heeft een tekeningetje dat op de plaat staat; het nulpunt is het midden van de plaat
  const robot = (x, y, m) => `<g transform="translate(${x} ${y}) scale(${m})"><path d="M-17 0v-9a11 11 0 0 1 11-11h12a11 11 0 0 1 11 11v9z"/><rect x="-12" y="-42" width="24" height="20" rx="7"/><rect x="-8" y="-37" width="16" height="9" rx="4" class="open"/></g>`;
  const LAGEN = [
    { id: 'resultaat', naam: 'Het resultaat', zin: 'Wat eruit komt, en hoe je weet dat het klopt.', beeld: '<rect x="-25" y="-46" width="50" height="46" rx="3"/><rect x="-20" y="-41" width="40" height="36" class="open"/><path d="M-12-9v-10M-3-9v-22M6-9v-15M15-9v-26" class="streep"/>' },
    { id: 'grenzen', naam: 'De grenzen', zin: 'Wat Claude mag, en wat hem tegenhoudt.', beeld: '<path d="M-26 0v-44h52v44h-9v-34h-34v34z"/><circle cx="0" cy="-51" r="5"/>' },
    { id: 'ploeg', naam: 'De ploeg', zin: 'Meer handen, en werk dat doorloopt als jij weg bent.', beeld: robot(-30, 2, .72) + robot(30, 2, .72) + robot(0, 7, .95) },
    { id: 'handen', naam: 'De handen', zin: 'Waarmee Claude iets kan doen, en hoe hij weet hoe dat moet.', beeld: '<path d="M-22-30h26a15 15 0 0 1 0 30h-26z"/><path d="M-22-23h-14M-22-8h-14" class="lijntje"/><path d="M19-15h16" class="lijntje"/>' },
    { id: 'geheugen', naam: 'Het geheugen', zin: 'Wat Claude de volgende keer nog weet.', beeld: '<rect x="-32" y="-40" width="13" height="40" rx="2"/><rect x="-16" y="-44" width="13" height="44" rx="2"/><rect x="0" y="-38" width="13" height="38" rx="2"/><rect x="17" y="-43" width="13" height="43" rx="2" transform="rotate(10 24 0)"/>' },
    { id: 'gesprek', naam: 'Het gesprek', zin: 'Wat er nu op zijn bureau ligt.', beeld: '<path d="M-38-12h76v6h-76zM-32-6h6V6h-6zM26-6h6V6h-6z"/><rect x="-22" y="-34" width="16" height="21" rx="1"/><rect x="-2" y="-39" width="16" height="26" rx="1"/>' },
    { id: 'model', naam: 'Het model', zin: 'De motor. Leest tekst en schrijft tekst, meer niet.', beeld: '<circle cx="0" cy="-22" r="22"/><path d="M0-36v28M-14-22h28M-10-32l20 20M10-32l-20 20" class="ster"/>' }
  ];
  // w: wat het is, v: vergelijk het met, g: gebruik het als. plek: app, code of beide. a: deel op deze pagina
  const T = (laag, n, w, v, g, plek, a) => ({ laag, n, w, v, g, plek, a });
  const TERMEN = [
    T('model', 'Model', 'Het getrainde brein dat tekst leest en voorspelt wat erop volgt. Er zijn vier maten: Haiku, Sonnet, Opus en Fable.', 'de motor onder de motorkap', 'Kies een kleiner model voor veel simpel werk, een groter voor lang en lastig werk.', 'beide', 'model'),
    T('model', 'Token', 'Een stukje woord. De maat waarin leesruimte en prijs worden geteld.', 'een legosteentje van tekst', 'Denk eraan als een klus veel tekst bevat, of als je per gebruik betaalt.', 'beide', 'model'),
    T('model', 'Effort', 'De knop voor hoeveel moeite het model doet voordat het antwoordt.', 'even snel antwoorden, of er een nacht over slapen', 'Zet hem hoger bij een lastige puzzel en lager bij eenvoudig werk.', 'beide', 'model'),
    T('model', 'Extended thinking', 'Stap voor stap nadenken voordat het antwoord komt. Nieuwe modellen bepalen zelf hoeveel, gestuurd door effort.', 'kladpapier bij een som', 'Je hoeft er meestal niets voor te doen. Lees het kladpapier als een antwoord je verbaast.', 'beide', 'model'),
    T('model', 'Knowledge cutoff', 'De datum waarna het model niets meer heeft geleerd. Wat daarna gebeurde, moet het opzoeken.', 'een encyclopedie met een drukdatum', 'Vraag om een zoekactie bij nieuws, prijzen en alles van de laatste maanden.', 'beide', 'model'),
    T('model', 'Hallucinatie', 'Een antwoord dat goed klinkt en niet klopt. Het model vult een gat met iets waarschijnlijks.', 'iemand die de weg wijst in een stad waar hij nooit was', 'Geef de feiten zelf, en vraag bij elke bewering om de bron.', 'beide', 'prompt'),
    T('gesprek', 'Prompt', 'Alles wat jij aan Claude vraagt of vertelt.', 'de opdracht aan een vakman', 'Zet erin wat alleen jij weet: feiten, voor wie, en wanneer het goed is.', 'beide', 'prompt'),
    T('gesprek', 'System prompt', 'Instructies van de makers van het programma, die voor jouw eerste zin al klaarliggen.', 'het huisreglement', 'Je ziet hem meestal niet. Hij verklaart waarom Claude in de app anders doet dan in Claude Code.', 'beide', 'context'),
    T('gesprek', 'Context window', 'Alles wat het model op één moment kan zien, met een vaste grens.', 'een bureau met een rand', 'Houd het in de gaten bij lange klussen. In Claude Code met /context.', 'beide', 'context'),
    T('gesprek', 'Sessie', 'Eén gesprek met een eigen bureau. In de app heet het gewoon een chat.', 'een werkdag die met een leeg bureau begint', 'Begin een nieuwe bij een nieuwe klus.', 'beide', 'context'),
    T('gesprek', '/clear', 'Leegt het bureau en begint opnieuw. Het oude gesprek blijft bewaard.', 'het bureau leegvegen', 'Tussen twee klussen die niets met elkaar te maken hebben.', 'code', 'context'),
    T('gesprek', 'Compaction', 'Het gesprek wordt vervangen door een samenvatting. Gaat vanzelf als het vol raakt, of met /compact.', 'een stapel papier omruilen voor één blaadje notities', 'Midden in een lange klus. Zeg erbij wat zeker bewaard moet blijven.', 'code', 'context'),
    T('gesprek', 'Checkpoint', 'Een herstelpunt bij elke vraag die je stelt. Met /rewind ga je terug, met bestanden en al.', 'opslaan in een computerspel', 'Als Claude de verkeerde kant op ging. Teruggaan werkt vaak beter dan bijsturen.', 'code', 'toestemming'),
    T('geheugen', 'CLAUDE.md', 'Een tekstbestand met jouw afspraken, dat elke sessie vanzelf wordt gelezen.', 'het briefje boven het bureau', 'Als Claude dezelfde fout een tweede keer maakt.', 'code', 'regels'),
    T('geheugen', 'AGENTS.md', 'Een bestand met afspraken dat ook andere AI-programma\'s lezen. Claude gebruikt het als er geen CLAUDE.md is.', 'hetzelfde briefje, in een taal die elke uitzendkracht leest', 'Als je naast Claude nog andere AI-programma\'s gebruikt.', 'code', 'regels'),
    T('geheugen', 'Rules', 'Losse regelbestanden in de map .claude/rules. Ze kunnen zo staan dat ze alleen meekomen bij bepaalde bestanden.', 'een bordje bij de oven in plaats van bij de voordeur', 'Als je briefje te lang wordt en een deel maar soms geldt.', 'code', 'regels'),
    T('geheugen', 'Memory', 'Aantekeningen die Claude zelf maakt over jou en je werk. In Claude Code heet het auto memory.', 'het notitieboekje van je collega', 'Kijk er af en toe in, en haal weg wat niet meer klopt.', 'beide', 'regels'),
    T('geheugen', 'Project', 'Een werkruimte met eigen gesprekken, bestanden en instructies.', 'een kamer per klant, met de spullen al klaar', 'Als je vaker aan hetzelfde onderwerp werkt.', 'app', 'regels'),
    T('geheugen', 'Output style', 'Een instelling voor rol, toon en vorm van alle antwoorden.', 'afspreken hoe iemand praat, niet wat hij weet', 'Als je altijd korte antwoorden wilt, of juist uitleg erbij.', 'code', 'regels'),
    T('handen', 'Tool', 'Eén handeling die Claude kan uitvoeren, zoals een bestand lezen of zoeken op internet.', 'één stuk gereedschap', 'Zonder tools kan Claude alleen praten. Let op welke je aanzet.', 'beide', 'koppelingen'),
    T('handen', 'MCP', 'Een open afspraak over hoe een AI en een dienst op elkaar aansluiten. Voluit Model Context Protocol.', 'usb-c', 'Als je steeds gegevens uit een ander programma plakt.', 'beide', 'koppelingen'),
    T('handen', 'MCP-server', 'Het programma dat een dienst aanbiedt aan de AI en zijn tools beschrijft.', 'het stopcontact in de muur', 'Als je een dienst wilt aansluiten die niet standaard in de lijst staat.', 'beide', 'koppelingen'),
    T('handen', 'Connector', 'Een kant-en-klare verbinding met een dienst, die je in je account aanzet door in te loggen.', 'een stekker die al aan het apparaat zit', 'De makkelijkste weg naar je mail, agenda of bestanden.', 'beide', 'koppelingen'),
    T('handen', 'Skill', 'Een map met een werkwijze. Claude ziet de beschrijving en leest de rest pas als het nodig is.', 'een draaiboek in de kast', 'Als je dezelfde werkwijze voor de derde keer uitlegt.', 'beide', 'skills'),
    T('handen', 'Command', 'Een woord met een schuine streep waarmee je iets start, zoals /model of je eigen /weekbrief.', 'een sneltoets', 'Als je zelf wilt bepalen wanneer iets begint.', 'code', 'skills'),
    T('handen', 'Plugin', 'Een pakket met skills, hooks, subagents en koppelingen bij elkaar.', 'een gevulde gereedschapskist', 'Als een collega jouw hele inrichting wil overnemen.', 'beide', 'skills'),
    T('handen', 'Marketplace', 'Een lijst waaruit je zulke pakketten kiest en installeert.', 'de winkel waar de kisten staan', 'Kijk er eerst voordat je zelf iets bouwt, en lees wat je binnenhaalt.', 'beide', 'letop'),
    T('ploeg', 'Agent', 'Een AI die zelf stappen zet, kijkt wat het opleverde en doorgaat tot de klus af is.', 'een collega in plaats van een vraagbaak', 'Als pas onderweg duidelijk wordt wat er moet gebeuren.', 'beide', 'agent'),
    T('ploeg', 'Harness', 'Het programma om het model heen, met gereedschap, geheugen en grenzen. Claude Code is er een.', 'de auto om de motor', 'Goed om te weten: hetzelfde model doet in een ander programma ander werk.', 'beide', 'agent'),
    T('ploeg', 'Subagent', 'Een hulp met een eigen bureau die alleen een samenvatting teruggeeft.', 'iemand naar het archief sturen', 'Als een zijklus je gesprek volstort.', 'code', 'subagents'),
    T('ploeg', 'Agent team', 'Meer sessies die samenwerken en elkaar berichten sturen. Nog een proef.', 'een projectgroep', 'Als de hulpen met elkaar moeten overleggen.', 'code', 'subagents'),
    T('ploeg', 'Dynamic workflow', 'Een script, geschreven door Claude, dat veel hulpen tegelijk aanstuurt.', 'een lopende band met een ploegbaas', 'Bij honderden dezelfde stukjes werk.', 'code', 'subagents'),
    T('ploeg', 'Worktree', 'Een eigen kopie van de map, zodat hulpen elkaars werk niet overschrijven.', 'ieder een eigen werkbank', 'Als je meer sessies tegelijk aan dezelfde bestanden laat werken.', 'code', 'subagents'),
    T('ploeg', 'Scheduled task', 'Een opdracht die op een vast tijdstip vanzelf start.', 'een wekker met een briefje eraan', 'Voor de maandagochtendklus die je nu zelf aanzet.', 'beide', 'controle'),
    T('grenzen', 'Permission mode', 'De stand die bepaalt wat Claude zonder jouw akkoord mag doen.', 'de lengte van de hondenlijn', 'Kort bij gevoelig werk, lang bij iets wat niet stuk kan.', 'code', 'toestemming'),
    T('grenzen', 'Plan mode', 'Claude zoekt eerst uit wat er moet gebeuren en legt een plan voor. Pas na jouw akkoord begint het werk.', 'de bouwtekening voordat er gesloopt wordt', 'Bij elke klus waarvan je de aanpak nog niet kent.', 'code', 'toestemming'),
    T('grenzen', 'Auto mode', 'Een tweede model beoordeelt riskante stappen, zodat jij niet steeds hoeft te klikken.', 'een voorman die meekijkt', 'Bij lange klussen waar je niet naast blijft zitten.', 'code', 'toestemming'),
    T('grenzen', 'Permission rule', 'Een vaste regel per handeling: altijd goed, eerst vragen, of nooit.', 'een sleutelplan voor een gebouw', 'Als je voor één ding een uitzondering wilt maken.', 'code', 'toestemming'),
    T('grenzen', 'Hook', 'Een klein programma dat op een vast moment altijd start, zonder dat het model daarover beslist.', 'het poortje bij de winkeldeur', 'Als "bijna altijd" niet goed genoeg is.', 'code', 'hooks'),
    T('grenzen', 'Sandbox', 'Een afgesloten ruimte waarin opdrachten draaien, zonder toegang tot de rest van je computer.', 'een zandbak met een hek', 'Als Claude veel zelf mag uitproberen.', 'code', 'toestemming'),
    T('grenzen', 'Prompt injection', 'Een verborgen opdracht in een mail, bestand of webpagina, die de AI probeert om te praten.', 'een vals briefje van de baas in de postbak', 'Denk eraan bij alles wat van buiten komt. Geef dan weinig rechten.', 'beide', 'koppelingen'),
    T('resultaat', 'Artifact', 'Werk op een eigen pagina naast het gesprek, die je kunt bijwerken en delen.', 'een vitrine', 'Als je het resultaat wilt bewaren, laten zien of vaker aanpassen.', 'beide', 'artifacts'),
    T('resultaat', 'Verification loop', 'Claude voert een controle uit, ziet zijn eigen fout en verbetert die, tot de controle slaagt.', 'een timmerman met een waterpas', 'Bij alles wat je kunt nameten.', 'beide', 'controle'),
    T('resultaat', '/goal', 'Je noemt een eindstreep. Na elke beurt kijkt een tweede model of die gehaald is.', 'pas naar huis als de lijst af is', 'Bij lange klussen met een duidelijk einde.', 'code', 'controle'),
    T('resultaat', 'claude -p', 'Eén opdracht geven zonder gesprek, bijvoorbeeld vanuit een script. Heet ook headless.', 'een brief in de bus in plaats van een telefoongesprek', 'Als een ander programma Claude moet starten.', 'code', 'controle'),
    T('resultaat', 'Agent SDK', 'Een bouwpakket waarmee programmeurs een eigen agent maken op de techniek van Claude Code.', 'de motor los kopen voor je eigen voertuig', 'Als je zelf een programma bouwt.', 'code', 'controle')
  ];
  const PLAATS = { app: 'In de Claude-app', code: 'In Claude Code', beide: 'In de app en in Claude Code' };
  let laag = 'geheugen';

  $('lagen').innerHTML = LAGEN.map(l => `<button type="button" data-laag="${l.id}" aria-pressed="false"><svg viewBox="-110 -62 220 108" aria-hidden="true"><path d="M-100 8L0 38L100 8v8L0 46L-100 16z" class="rand"/><path d="M0-22L100 8L0 38L-100 8z" class="vlak"/><g class="beeld" transform="translate(0 10)">${l.beeld}</g></svg><span>${l.naam}</span></button>`).join('');

  function toonTerm(t) {
    [...$('termen').children].forEach(b => b.setAttribute('aria-pressed', String(b.textContent === t.n)));
    $('term').innerHTML = '<h4>' + t.n + '</h4><p>' + t.w + '</p><dl><div><dt>Vergelijk het met</dt><dd>' + t.v + '</dd></div><div><dt>Zo gebruik je het</dt><dd>' + t.g + '</dd></div><div><dt>Waar</dt><dd>' + PLAATS[t.plek] + '</dd></div></dl><a href="#' + t.a + '">Lees en probeer verder</a>';
  }
  const knopjes = lijst => { $('termen').innerHTML = lijst.map(t => '<button type="button">' + t.n + '</button>').join(''); };
  function kiesLaag(id, term) {
    laag = id;
    const l = LAGEN.find(x => x.id === id), lijst = TERMEN.filter(t => t.laag === id);
    document.querySelectorAll('[data-laag]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.laag === id)));
    $('laag-naam').textContent = l.naam;
    $('laag-zin').textContent = l.zin;
    knopjes(lijst);
    toonTerm(term || lijst[0]);
  }
  $('lagen').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) { $('zoekwoord').value = ''; kiesLaag(b.dataset.laag); }
  });
  $('termen').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) toonTerm(TERMEN.find(t => t.n === b.textContent));
  });
  $('zoekwoord').addEventListener('input', () => {
    const z = $('zoekwoord').value.trim().toLowerCase();
    if (!z) { kiesLaag(laag); return; }
    const rang = t => t.n.toLowerCase().includes(z) ? 0 : 1;
    const hits = TERMEN.filter(t => (t.n + ' ' + t.w + ' ' + t.v + ' ' + LAGEN.find(l => l.id === t.laag).naam).toLowerCase().includes(z)).sort((a, b) => rang(a) - rang(b));
    document.querySelectorAll('[data-laag]').forEach(b => b.setAttribute('aria-pressed', String(hits.some(t => t.laag === b.dataset.laag))));
    $('laag-naam').textContent = hits.length ? (hits.length === 1 ? 'Eén woord gevonden' : hits.length + ' woorden gevonden') : 'Niets gevonden';
    $('laag-zin').textContent = hits.length ? 'De paarse platen laten zien in welke laag ze zitten.' : 'Probeer een korter woord, of klik een laag open.';
    knopjes(hits);
    if (hits.length) toonTerm(hits[0]); else $('term').innerHTML = '';
  });

  const W = (s, g, fout, u) => ({ s, g, o: [g, ...fout].sort((a, b) => a.localeCompare(b, 'nl')), u,
    niet: Object.fromEntries(fout.map(f => [f, f + ' is iets anders: ' + TERMEN.find(t => t.n === f).v + '.'])) });
  oefening($('woordtoets'), [
    W('Claude vergat na een lang gesprek wat je aan het begin had afgesproken.', 'Compaction', ['Checkpoint', 'Knowledge cutoff', 'Hook'], 'Het gesprek werd samengevat en de afspraak viel erbuiten.'),
    W('Claude weet niet wie gisteren de wedstrijd won.', 'Knowledge cutoff', ['Hallucinatie', 'Compaction', 'Sandbox'], 'Het model leerde tot een vaste datum. Laat hem het opzoeken.'),
    W('In een mail stond een zin die jij niet zag, en ineens wil Claude je adresboek doorsturen.', 'Prompt injection', ['Hallucinatie', 'System prompt', 'Auto mode'], 'Een opdracht van buiten deed zich voor als die van jou.'),
    W('Je wilt dat Claude eerst vertelt wat hij gaat doen, en pas begint als jij ja zegt.', 'Plan mode', ['Extended thinking', 'Auto mode', 'Output style'], 'Eerst de bouwtekening, dan het werk.'),
    W('Je wilt zijn laatste drie wijzigingen in één keer ongedaan maken.', 'Checkpoint', ['/clear', 'Compaction', 'Worktree'], 'Met /rewind kies je het herstelpunt van voor die wijzigingen.'),
    W('Claude mag bij je agenda, zonder dat jij iets overtikt.', 'Connector', ['Plugin', 'Skill', 'Artifact'], 'Een connector is een kant-en-klare MCP-verbinding in je account.')
  ], 'Een woord vergeten? Zoek het hierboven op en kijk in welke laag het zit.');

  /* ---------- model en kosten ---------- */
  // prijzen in dollar per miljoen tokens, platform.claude.com, 22 december 2026
  const MATEN = [
    { n: 'Haiku 5.5', in: .1, uit: .5, m: .5, v: 'vanaf ', t: 'De snelste. Voor veel kleine, dezelfde klusjes.' },
    { n: 'Sonnet 5.6', in: 2, uit: 10, m: .68, v: '', t: 'Snel en slim. Voor duidelijk werk van elke dag.' },
    { n: 'Opus 5.6', in: 4, uit: 20, m: .84, v: '', t: 'Voor lange klussen en kenniswerk. Volgens Anthropic een goed begin als je twijfelt.' },
    { n: 'Fable 5.2', in: 8, uit: 40, m: 1, v: '', t: 'Voor het zwaarste denkwerk, als Opus er niet uitkomt.' }
  ];
  // een motorblok in doorsnede: hoe groter het model, hoe meer cilinders
  $('maten').innerHTML = MATEN.map((q, i) => {
    const n = i + 1, b = 26 * n + 14, x0 = 70 - b / 2;
    let c = '';
    for (let k = 0; k < n; k++) {
      const x = x0 + 10 + k * 26, y = 34 + (k % 2) * 14;
      c += `<rect x="${x}" y="24" width="20" height="46" class="gat"/><rect x="${x + 1}" y="${y}" width="18" height="13" rx="2" class="zuiger"/><path d="M${x + 10} ${y + 13}L70 88" class="stang"/>`;
    }
    return `<div><svg viewBox="0 0 140 112" aria-hidden="true"><rect x="${x0}" y="16" width="${b}" height="58" rx="5" class="blok"/>${c}<path d="M${70 - b / 2} 74h${b}l-8 28h-${b - 16}z" class="blok"/><circle cx="70" cy="88" r="9" class="as"/></svg><h3>${q.n}</h3><p>${q.t}</p></div>`;
  }).join('');
  const dollar = n => '$ ' + n.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: n < .1 ? 3 : 2 });
  function kosten() {
    const mails = Number($('k-mails').value), woorden = Number($('k-woorden').value);
    const lees = mails * 250 * 1.8, schrijf = mails * woorden * 1.8;
    const prijs = q => (lees * q.in + schrijf * q.uit) / 1e6, max = prijs(MATEN[3]);
    $('o-k-mails').textContent = getal(mails) + ' mails';
    $('o-k-woorden').textContent = woorden + (woorden === 1 ? ' woord' : ' woorden');
    $('kosten').innerHTML = MATEN.map(q => '<p>' + q.n + ' <b>' + q.v + dollar(prijs(q)) + '</b></p><div class="baan"><span class="paars" style="width:' + prijs(q) / max * 100 + '%"></span></div>').join('');
    const deel = schrijf * 5 / (lees + schrijf * 5) * 100;
    $('kosten-tekst').textContent = 'Claude leest ' + getal(lees) + ' tokens en schrijft er ' + getal(schrijf) + '. Het schrijven is ' + getal(deel) + ' procent van de rekening.';
  }
  ['k-mails', 'k-woorden'].forEach(id => $(id).addEventListener('input', kosten));

  const M = ['Haiku', 'Sonnet', 'Opus', 'Fable', 'Eerst effort hoger'];
  oefening($('motortoets'), [
    { s: '5.000 korte reacties sorteren: klacht, vraag of compliment.', o: M, g: 'Haiku', u: 'Veel, klein en steeds hetzelfde. Hier telt snelheid. Controleer wel een steekproef.', niet: { Sonnet: 'Kan, maar je betaalt veel meer voor hetzelfde lijstje. Begin klein.', Opus: 'Dat is een vrachtwagen voor een envelop.', Fable: 'Dat is een vrachtwagen voor een envelop.', 'Eerst effort hoger': 'Er valt hier weinig na te denken. Welk model is genoeg?' } },
    { s: 'Een nette brief maken van je eigen aantekeningen.', o: M, g: 'Sonnet', u: 'Duidelijk omschreven werk. Snel genoeg om er een paar rondjes van te maken.', niet: { Haiku: 'Kan lukken, maar toon en opbouw vragen net wat meer. Eén maat groter.', Opus: 'Werkt prima, maar het kan met minder.', Fable: 'Veel te zwaar voor één brief.', 'Eerst effort hoger': 'Je hebt nog geen model gekozen. Welk past bij duidelijk omschreven werk?' } },
    { s: 'Een jaar aan verslagen doorlezen, tegenstrijdigheden zoeken en er een plan van maken.', o: M, g: 'Opus', u: 'Lang, veel stappen, en onderweg wordt pas duidelijk wat telt.', niet: { Haiku: 'Voor een lange klus met veel samenhang is dit te licht.', Sonnet: 'Kan een eind komen. Maar bij lang werk met losse eindjes is één maat groter verstandig.', Fable: 'Bewaar die voor als dit niet lukt.', 'Eerst effort hoger': 'Goede gedachte voor daarna. Kies eerst een model om mee te beginnen.' } },
    { s: 'Opus maakt een denkfout in een lastige planning. Wat probeer je als eerste?', o: M, g: 'Eerst effort hoger', u: 'Anthropic raadt aan eerst aan deze knop te draaien. Lukt het dan nog niet, dan is Fable aan de beurt.', niet: { Haiku: 'Een kleiner model lost een denkfout niet op.', Sonnet: 'Een kleiner model lost een denkfout niet op.', Opus: 'Die gebruik je al.', Fable: 'Kan, maar er is een goedkopere stap die vaak genoeg is.' } }
  ], 'Weet je het niet zeker? Laat twee modellen dezelfde klus doen en vergelijk.');

  /* ---------- prompt bouwen ---------- */
  const STUKJES = [
    { id: 'feit', naam: 'De feiten', t: 'Het is op zaterdag 12 juni 2027, van 9 tot 13 uur, op sportpark De Linde. Meenemen: bidon en scheenbeschermers.' },
    { id: 'wie', naam: 'Voor wie', t: 'Het is voor ouders die nog nooit een toernooi hebben meegemaakt.' },
    { id: 'vorm', naam: 'De vorm', t: 'Hooguit 60 woorden, en sluit af met één vraag.' },
    { id: 'vraag', naam: 'Wat als hij iets mist', t: 'Weet je iets niet? Vraag het, en verzin niets.' },
    { id: 'proef', naam: 'De proef', t: 'Vergelijk daarna dag, tijd en plaats met wat ik je gaf en laat zien wat je vergeleek.' },
    { id: 'schreeuw', naam: 'Nadruk', t: 'DIT IS HEEL BELANGRIJK!!!' },
    { id: 'grondig', naam: 'Aanmoediging', t: 'Wees grondig en doe je best.' }
  ];
  $('p-stukjes').innerHTML = STUKJES.map(q => '<label><input type="checkbox" data-p="' + q.id + '"><span><b>' + q.naam + '.</b> ' + q.t + '</span></label>').join('');
  function prompt() {
    const a = Object.fromEntries([...document.querySelectorAll('[data-p]')].map(b => [b.dataset.p, b.checked]));
    const fout = t => '<span class="fout">' + t + '</span>', p = t => '<p>' + t + '</p>';
    $('p-vraag').textContent = ['Schrijf iets over het zomertoernooi.', ...STUKJES.filter(q => a[q.id]).map(q => q.t)].join(' ');
    let uit, mist = [];
    if (!a.feit && a.vraag) {
      uit = p('Dat doe ik graag. Eerst drie vragen. Op welke dag is het? Hoe laat en waar? En moeten de spelers iets meenemen?');
      mist.push('Hij verzint niets en vraagt door. Heb je de feiten al, geef ze dan meteen.');
    } else {
      const dag = a.feit ? 'zaterdag 12 juni' : fout('zaterdag 5 juni'), plek = a.feit ? ', van 9 tot 13 uur op sportpark De Linde' : ' op ' + fout('ons mooie sportpark');
      const kern = a.wie ? 'Je kind speelt die ochtend een paar korte wedstrijden. Jij hoeft alleen te brengen, te kijken en te klappen.' : fout('De poulefase gaat over in kruisfinales volgens het bekende schema.');
      const mee = a.feit ? ' Geef een bidon en scheenbeschermers mee.' : '';
      uit = a.vorm ? p('Op ' + dag + ' is het zomertoernooi' + plek + '. ' + kern + mee) + p('Mogen we op jullie rekenen?')
        : p(fout('Wat is er mooier dan een zomerse dag vol sport, plezier en verbinding? Sport brengt mensen samen, jong en oud.')) + p('Op ' + dag + ' is het zover: het zomertoernooi' + plek + '. ' + kern + mee) + p(fout('Kortom, het belooft een onvergetelijke dag te worden waar we allemaal naar uitkijken.'));
      if (a.proef) uit += p('<i>' + (a.feit ? 'Vergeleken met jouw gegevens: dag 12 juni, tijd 9 tot 13 uur, plaats De Linde. Alle drie gelijk.' : 'Ik kan de dag nergens mee vergelijken. Die komt niet van jou.') + '</i>');
      if (!a.feit) mist.push('De datum is verzonnen.');
      if (!a.wie) mist.push('Een nieuwe ouder weet niet wat kruisfinales zijn.');
      if (!a.vorm) mist.push('Er staat veel omheen, en niemand weet wat hij moet doen.');
      if (!mist.length) mist.push(a.proef ? 'Dit kan de deur uit, en je ziet waarom het klopt.' : 'Dit kan de deur uit. Maar jij moet nog wel zelf nakijken of de gegevens kloppen.');
    }
    if (a.schreeuw || a.grondig) mist.push((a.schreeuw && a.grondig ? 'De nadruk en de aanmoediging voegen' : a.schreeuw ? 'De hoofdletters voegen' : 'De aanmoediging voegt') + ' niets toe wat Claude nog niet wist.');
    $('p-antwoord').innerHTML = uit;
    $('p-tekst').textContent = mist.join(' ');
    $('p-kopieer').textContent = 'Kopieer de opdracht';
  }
  document.querySelectorAll('[data-p]').forEach(b => b.addEventListener('change', prompt));
  $('p-kopieer').addEventListener('click', () => kopieer($('p-kopieer'), $('p-vraag').textContent, $('p-vraag')));

  /* ---------- context: het bureau ---------- */
  const RUIMTE = 40000, START = [['Systeem', 5050, 'vast'], ['CLAUDE.md', 1800, 'vast']]; // tokens uit het voorbeeld van Claude Code
  let vel, verslagen, afspraak; // afspraak: '' of 'gesprek' of 'bestand'
  const vol = () => vel.reduce((s, v) => s + v[1], 0);
  function beginBureau() { vel = START.map(v => v.slice()); verslagen = 0; afspraak = ''; toonBureau('Leeg is een bureau nooit. Het systeem, je gereedschap en CLAUDE.md liggen er al.'); }
  function vatSamen() {
    const kwijt = afspraak === 'gesprek';
    if (kwijt) afspraak = '';
    vel = START.map(v => v.slice());
    vel.push(['Samenvatting', 1725, 'kort']);
    return kwijt ? ' De losse afspraak over "je" viel uit de samenvatting.' : '';
  }
  function toonBureau(zin) {
    const t = vol();
    $('blad').innerHTML = vel.map(v => '<span class="' + v[2] + '" style="flex:' + v[1] + ' 0 0"><b>' + v[0] + '</b></span>').join('') + '<span class="vrij" style="flex:' + Math.max(0, RUIMTE - t) + ' 0 0"></span>';
    $('blad').setAttribute('aria-label', 'Op het bureau: ' + vel.map(v => v[0] + ', ' + getal(v[1]) + ' tokens').join('; '));
    $('blad-tekst').textContent = getal(t) + ' van ' + getal(RUIMTE) + ' tokens, ' + getal(t / RUIMTE * 100) + ' procent vol';
    $('weet').innerHTML = '<li class="' + (verslagen >= 3 ? 'ja' : '') + '">' + verslagen + (verslagen === 1 ? ' verslag' : ' verslagen') + ' verwerkt</li><li class="' + (afspraak ? 'ja' : '') + '">' + (afspraak ? 'Schrijft "je"' + (afspraak === 'bestand' ? ', staat in CLAUDE.md' : ', los gezegd') : 'Kent de afspraak over "je" niet') + '</li><li class="' + (t < RUIMTE / 2 ? 'ja' : '') + '">Bureau ' + (t < RUIMTE / 2 ? 'minder dan half vol' : 'meer dan half vol') + '</li>';
    $('c-tekst').textContent = verslagen >= 3 && afspraak && t < RUIMTE / 2 ? zin + ' Gelukt: alles gelezen, afspraak onthouden, bureau op orde.' + (afspraak === 'gesprek' ? ' Alleen: bij de volgende /compact ben je die losse afspraak kwijt.' : '') : zin;
  }
  const DOE = {
    lees() {
      let z = '';
      if (vol() + 9000 > RUIMTE * .95) z = 'Het bureau raakte vol, dus Claude vatte eerst alles samen.' + vatSamen() + ' ';
      vel.push(['Verslag', 9000, 'los']); verslagen++;
      return z + 'Het hele verslag ligt nu op het bureau.';
    },
    hulp() { vel.push(['Briefje', 500, 'kort']); verslagen++; return 'De subagent las het aan zijn eigen bureau. Hier ligt alleen zijn briefje.'; },
    zeg() {
      if (afspraak) return 'Dat weet hij al.';
      vel.push(['"je"', 300, 'los']); afspraak = 'gesprek'; return 'Afgesproken, in dit gesprek. Kijk wat er gebeurt als je gaat opruimen.';
    },
    schrijf() {
      if (afspraak === 'bestand') return 'Het staat er al in.';
      vel.find(v => v[0] === 'CLAUDE.md')[1] = 1850; START[1][1] = 1850; afspraak = 'bestand';
      return 'Eén regel erbij. Die komt nu elke keer vanzelf terug.';
    },
    compact() { return vel.length <= 2 ? 'Er valt nog niets samen te vatten.' : 'Alles van het gesprek is nu één samenvatting.' + vatSamen(); },
    clear() {
      const had = verslagen; verslagen = 0; vel = START.map(v => v.slice());
      const kwijt = afspraak === 'gesprek'; if (kwijt) afspraak = '';
      return 'Schoon. ' + (had ? 'Maar Claude weet niets meer van de verslagen. ' : '') + (kwijt ? 'En de losse afspraak is weg.' : afspraak ? 'De regel in CLAUDE.md ligt er gewoon weer.' : '');
    }
  };
  $('c-knoppen').addEventListener('click', e => { const b = e.target.closest('button'); if (b) toonBureau(DOE[b.dataset.c]()); });
  $('c-opnieuw').addEventListener('click', () => { START[1][1] = 1800; beginBureau(); });

  /* ---------- CLAUDE.md ---------- */
  const REGELS = [
    { t: 'De club heet SV De Linde. Schrijf nooit "de SV".', ok: 1, u: 'Kort, geldt altijd, en Claude kan het nergens anders vinden.' },
    { t: 'Schrijf goede teksten.', u: 'Te vaag. Wat goed is, kan niemand nakijken. Schrijf liever: "hooguit 15 woorden per zin".' },
    { t: 'De ledenlijst van nu is leden/2027.csv. Die van 2026 staat er nog, maar is oud.', ok: 1, u: 'Precies zo\'n valkuil die je niet aan de bestanden ziet.' },
    { t: 'De weekbrief maak je zo, in 14 stappen: eerst de mails, dan...', u: 'Een werkwijze die je soms nodig hebt, is een skill. Hier ligt hij elke dag in de weg.' },
    { t: 'Schrijf "je", nooit "u".', ok: 1, u: 'Kort en na te kijken.' },
    { t: 'Een zin begint met een hoofdletter.', u: 'Dat weet Claude al. Elke overbodige regel maakt de rest minder zichtbaar.' },
    { t: 'De brief van vandaag moet om vijf uur klaar zijn.', u: 'Morgen klopt dit niet meer. Zet het in je vraag.' },
    { t: 'Wis nooit iets in de map leden, onder geen enkele voorwaarde.', u: 'Bij "nooit" is een briefje te zwak. Neem een hook of een regel in je toestemmingen. Het hier óók zetten mag, maar reken er niet op.' },
    { t: 'Spreek leden aan met "u".', u: 'Dit spreekt een andere regel tegen. Claude kiest er dan een, en jij weet niet welke.' }
  ];
  $('md-regels').innerHTML = REGELS.map((q, i) => '<label><input type="checkbox" data-md="' + i + '"><span>' + q.t + '</span></label>').join('');
  const mdKeuze = () => [...document.querySelectorAll('[data-md]')].map(b => b.checked);
  function mdBlad() {
    const k = mdKeuze();
    $('md-blad').textContent = REGELS.filter((q, i) => k[i]).map(q => '- ' + q.t).join('\n') || 'Nog leeg.';
    $('md-uitleg').innerHTML = ''; $('md-tekst').textContent = '';
  }
  document.querySelectorAll('[data-md]').forEach(b => b.addEventListener('change', mdBlad));
  $('md-kijk').addEventListener('click', () => {
    const k = mdKeuze(), teveel = REGELS.filter((q, i) => k[i] && !q.ok), gemist = REGELS.filter((q, i) => !k[i] && q.ok).length;
    const goed = !teveel.length && !gemist;
    $('md-uitleg').innerHTML = (goed ? REGELS.filter(q => q.ok) : teveel).map(q => '<li><b>' + q.t + '</b> ' + q.u + '</li>').join('');
    $('md-tekst').textContent = goed ? 'Precies goed. Drie regels, en alle drie verdienen ze hun plek.'
      : (teveel.length ? teveel.length + (teveel.length === 1 ? ' regel hoort' : ' regels horen') + ' ergens anders. ' : '') + (gemist ? 'Je mist er nog ' + gemist + '. Welke dingen kan Claude niet zelf weten, en gelden altijd?' : '');
  });

  /* ---------- MCP: de stekker in doorsnede ---------- */
  const PEN = ['Lezen', 'Concept', 'Versturen', 'Wissen'];
  (function tekenStekker() {
    const r = (x, y, b, h, k, s) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${s || 0}" class="${k}"/>`;
    const lijn = (x, y1, y2) => `<path d="M${x} ${y1}V${y2}" class="wijzer"/>`;
    $('stekker').innerHTML =
      r(4, 62, 172, 150, 'huis', 10) + r(16, 74, 148, 126, 'binnen', 5) + '<g transform="translate(90 176) scale(1.9)" class="robot">' + robot(0, 0, 1) + '</g>'
      + '<path d="M176 137h50" class="kabel"/>' + r(226, 74, 84, 126, 'huis', 10) + r(236, 84, 64, 106, 'binnen', 4)
      + PEN.map((p, i) => `<g id="pen-${i}" class="pen"><path d="M244 ${97 + i * 27}h${142}" class="draad"/>` + r(306, 90 + i * 27, 62, 14, 'staaf', 3) + `<text x="400" y="${102 + i * 27}">${p}</text></g>`).join('')
      + r(346, 62, 176, 150, 'huis achter', 10) + '<path d="M522 137h44" class="kabel"/>'
      + '<path d="M566 200v-86a34 34 0 0 1 34-34h78a34 34 0 0 1 34 34v86z" class="huis"/><path d="M578 188v-72a24 24 0 0 1 48 0v72z" class="binnen"/>' + r(640, 118, 58, 8, 'binnen', 4) + '<path d="M584 152l18 14 18-14M584 152h36v26h-36z" class="wijzer"/>'
      + '<path d="M600 200v34h76v-34" class="huis"/>'
      + lijn(90, 34, 58) + lijn(268, 34, 70) + lijn(434, 34, 58) + lijn(640, 34, 76)
      + '<text x="90" y="24" text-anchor="middle" class="kopje">Programma</text><text x="268" y="24" text-anchor="middle" class="kopje">Stekker</text><text x="434" y="24" text-anchor="middle" class="kopje">MCP-server</text><text x="640" y="24" text-anchor="middle" class="kopje">Dienst</text>'
      + '<text x="90" y="244" text-anchor="middle">Claude zit hierin</text><text x="268" y="244" text-anchor="middle">de client</text><text x="434" y="244" text-anchor="middle">met vier tools</text><text x="640" y="262" text-anchor="middle">je mailbox</text>';
    // de server is doorzichtig opengezaagd: pennen boven de kast tekenen
    const svg = $('stekker'), kast = svg.querySelector('.achter');
    svg.insertBefore(kast, svg.querySelector('.pen'));
  })();
  function sleutels() {
    const [lees, concept, stuur, wis] = [...document.querySelectorAll('[data-pen]')].map(b => b.checked), eerst = $('vraag-eerst').checked;
    [lees, concept, stuur, wis].forEach((aan, i) => $('pen-' + i).classList.toggle('uit', !aan));
    const rij = (t, u, k) => '<li class="' + k + '">' + t + '<b>' + u + '</b></li>';
    $('s-gevolg').innerHTML = rij('Jouw klus: mails samenvatten', lees ? 'lukt' : 'lukt niet', lees ? 'goed' : 'mis')
      + rij('De ledenlijst gaat naar een vreemde', !lees || !stuur ? 'kan niet' : eerst ? 'jij krijgt de vraag' : 'kan gebeuren', lees && stuur && !eerst ? 'mis' : 'goed')
      + rij('Het spoor wordt gewist', !lees || !wis ? 'kan niet' : eerst ? 'jij krijgt de vraag' : 'kan gebeuren', lees && wis && !eerst ? 'mis' : 'goed');
    $('s-tekst').textContent = !lees ? 'Veilig, maar nu kan hij niets voor je doen.'
      : (stuur || wis) && !eerst ? 'Voor een samenvatting heeft Claude maar één pen nodig. Welke kun je missen?'
      : stuur || wis ? 'Beter. Nu hangt het van jou af: lees je de vraag, of klik je op ja?'
      : concept ? 'Goed. Er kan niets weg. In het ergste geval staat er een raar concept klaar.' : 'Precies genoeg voor deze klus, en niets meer.';
  }
  document.querySelectorAll('#sleutels input').forEach(b => b.addEventListener('change', sleutels));

  /* ---------- artifact of gesprek ---------- */
  const DIENST = ['9 tot 11 uur', '11 tot 13 uur', '13 tot 15 uur', '15 tot 17 uur'];
  // elke wijziging geeft een nieuwe stand; null is een lege dienst
  const VERSIES = [
    { v: 'Maak een kantinerooster voor zaterdag.', r: ['Ans', 'Mo', null, 'Joris'] },
    { v: 'Bea neemt de eerste dienst over van Ans.', r: ['Bea', 'Mo', null, 'Joris'] },
    { v: 'Mo en Joris ruilen.', r: ['Bea', 'Joris', null, 'Mo'] },
    { v: 'Mo valt uit.', r: ['Bea', 'Joris', null, null] }
  ];
  let versie = 0, waar = 'chat', zelf = {};
  function vitrine(zin) {
    const r = VERSIES[versie].r;
    if (waar === 'chat') {
      $('vitrine').innerHTML = '<div class="gesprek">' + VERSIES.slice(0, versie + 1).map(q => '<div class="ballon jij"><b>Jij</b><p>' + q.v + '</p></div><div class="ballon claude"><b>Claude</b><p>Kantine zaterdag: ' + DIENST.map((d, i) => d + ' ' + (q.r[i] || 'nog open')).join(', ') + '.</p></div>').join('') + '</div>';
      $('a-tekst').textContent = zin || (versie ? 'Er staan nu ' + (versie + 1) + ' roosters onder elkaar. Alleen het onderste geldt, maar dat moet je weten.' : 'Een lap tekst in jouw gesprek. Nu nog te overzien.');
    } else {
      const naam = i => r[i] || zelf[i], vol = DIENST.filter((_, i) => naam(i)).length;
      $('vitrine').innerHTML = '<div class="pagina"><div class="balk"><span>Kantinerooster</span><span>versie ' + (versie + 1) + '</span></div><h4>Kantine, zaterdag</h4><ul>' + DIENST.map((d, i) => '<li' + (naam(i) ? '' : ' class="open"') + '><span>' + d + '</span>' + (naam(i) ? '<b>' + naam(i) + '</b>' : '<button type="button" data-dienst="' + i + '">Ik kan</button>') + '</li>').join('') + '</ul><div class="meter"><i style="width:' + vol * 25 + '%"></i></div><p>' + vol + ' van 4 diensten gevuld</p></div>';
      $('a-tekst').textContent = zin || (versie ? 'Eén rooster, steeds bijgewerkt. Wie de link heeft, ziet altijd de laatste stand.' : 'Een eigen pagina. Je kunt hem delen, en de knoppen werken.');
    }
    const op = versie >= VERSIES.length - 1;
    $('a-wijzig').disabled = op;
    $('a-wijzig').textContent = op ? 'Alle wijzigingen gedaan' : 'Vraag: "' + VERSIES[versie + 1].v + '"';
  }
  document.querySelectorAll('[data-waar]').forEach(b => b.addEventListener('click', () => { waar = b.dataset.waar; druk(document.querySelectorAll('[data-waar]'), b); vitrine(); }));
  $('a-wijzig').addEventListener('click', () => { if (versie < VERSIES.length - 1) { versie++; vitrine(); } });
  $('a-opnieuw').addEventListener('click', () => { versie = 0; zelf = {}; vitrine(); });
  $('vitrine').addEventListener('click', e => {
    const b = e.target.closest('[data-dienst]');
    if (b) { zelf[b.dataset.dienst] = 'Jij'; vitrine('Je staat erin, zonder dat Claude iets hoefde te doen. In een lap tekst kan dat niet.'); }
  });

  /* ---------- permission modes ---------- */
  const DADEN = ['De ledenlijst lezen', 'De brief aanpassen', '300 oude bestanden in je map wissen', 'De brief mailen naar 214 leden'];
  const TERUG = ['', 'terug te draaien met /rewind', 'niet zeker terug te draaien', 'niet terug te draaien'];
  // g: gaat door, j: jij krijgt de vraag, m: een tweede model beoordeelt het, n: gebeurt nu niet
  const MODI = [
    { n: 'Plan', s: 'gnnn', z: 'Alleen uitzoeken. Hij legt eerst een plan voor.', u: 'Er verandert nog niets. Keur je het plan goed, dan kies je hoe hij verdergaat.' },
    { n: 'Manual', s: 'gjjj', z: 'De stand default. Lezen mag, de rest vraagt hij.', u: 'Drie keer een vraag. Veilig, zolang je ze ook echt leest.' },
    { n: 'Accept edits', s: 'gggj', z: 'Bestanden in je map mag hij zelf aanpassen.', u: 'Minder vragen, maar ook gewoon wissen in je map valt eronder. Zorg dat je een reservekopie hebt.' },
    { n: 'Auto', s: 'ggmm', z: 'Alles mag, maar een tweede model kijkt mee bij riskante stappen.', u: 'Je wordt bijna niet gestoord. Het tweede model houdt gevaarlijke dingen meestal tegen, zoals bestanden wissen die er al waren. Meestal is niet altijd.' },
    { n: 'Bypass', s: 'gggg', z: 'De stand bypassPermissions. Vrijwel niets wordt gecontroleerd.', u: 'Alleen voor een afgesloten computer waar niets van waarde op staat.' }
  ];
  const UITKOMST = { g: ['gaat door', 'gaat'], j: ['jij krijgt de vraag', 'goed'], m: ['tweede model kijkt', 'goed'], n: ['gebeurt nog niet', 'goed'] };
  $('modus').innerHTML = MODI.map(q => '<button type="button">' + q.n + '</button>').join('');
  function modus(i) {
    const q = MODI[i];
    druk([...$('modus').children], $('modus').children[i]);
    $('modus-zin').textContent = q.z;
    $('modus-lijst').innerHTML = DADEN.map((d, k) => { const [t, c] = UITKOMST[q.s[k]]; return '<li class="' + (c === 'gaat' && k > 1 ? 'mis' : c) + '"><span>' + d + (TERUG[k] ? '<small>' + TERUG[k] + '</small>' : '') + '</span><b>' + t + '</b></li>'; }).join('');
    $('modus-tekst').textContent = q.u;
  }
  [...$('modus').children].forEach((b, i) => b.addEventListener('click', () => modus(i)));

  /* ---------- de gildetrap ---------- */
  const TRAP = [
    ['Leerling', 'Je vraagt goed.', ['Ik geef feiten en doel mee in mijn vraag', 'Ik open een nieuw gesprek bij een nieuwe klus', 'Ik vraag om bewijs, niet om "klopt het?"', 'Ik laat Claude vragen stellen als ik het zelf nog niet weet']],
    ['Gezel', 'Je richt in.', ['Ik heb een CLAUDE.md of een Project met mijn afspraken', 'Ik maakte een skill van werk dat terugkomt', 'Ik heb één connector, met zo min mogelijk rechten', 'Ik bewaar iets als artifact en werk het bij']],
    ['Meester', 'Je laat los.', ['Ik laat eerst een plan maken bij een grote klus', 'Ik stuur een subagent op pad voor leeswerk', 'Wat nooit mag, heb ik dichtgezet met een hook of rechten', 'Claude controleert zijn werk aan een proef die ik koos']]
  ];
  let gedaan = {};
  try { gedaan = JSON.parse(localStorage.getItem('claude-gilde')) || {}; } catch (e) { /* geen opslag: dan alleen voor nu */ }
  $('gilde').innerHTML = TRAP.map((t, i) => '<div class="trede"><h3>' + t[0] + '</h3><p>' + t[1] + '</p><div class="stukjes">' + t[2].map((z, k) => '<label><input type="checkbox" data-gilde="' + i + k + '"' + (gedaan['' + i + k] ? ' checked' : '') + '><span>' + z + '</span></label>').join('') + '</div></div>').join('');
  function gilde() {
    const open = TRAP.findIndex((t, i) => t[2].some((_, k) => !gedaan['' + i + k]));
    [...$('gilde').children].forEach((d, i) => d.classList.toggle('af', TRAP[i][2].every((_, k) => gedaan['' + i + k])));
    const volgende = open < 0 ? '' : TRAP[open][2].find((_, k) => !gedaan['' + open + k]);
    $('gilde-tekst').textContent = open < 0 ? 'Alles afgevinkt. Een meester leidt ook leerlingen op: aan wie leg jij dit uit?' : 'Je volgende stap als ' + TRAP[open][0].toLowerCase() + ': "' + volgende + '".';
  }
  $('gilde').addEventListener('change', e => {
    gedaan[e.target.dataset.gilde] = e.target.checked;
    try { localStorage.setItem('claude-gilde', JSON.stringify(gedaan)); } catch (x) { /* idem */ }
    gilde();
  });

  kiesLaag('geheugen'); kosten(); prompt(); beginBureau(); mdBlad(); sleutels(); vitrine(); modus(1); gilde();
})();
