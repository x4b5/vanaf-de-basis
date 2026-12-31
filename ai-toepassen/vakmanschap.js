/* De woordenkaart en de proefjes over het vak: model, prompt, context, CLAUDE.md, MCP, artifacts en toestemming.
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

  /* ---------- de woordenkaart ---------- */
  // de tekening van elke laag staat in tekeningen.js, in dezelfde volgorde
  const LAGEN = [
    { id: 'resultaat', naam: 'Het resultaat', zin: 'Wat eruit komt, en hoe je weet dat het klopt.' },
    { id: 'grenzen', naam: 'De grenzen', zin: 'Wat Claude mag, en wat het tegenhoudt.' },
    { id: 'ploeg', naam: 'De ploeg', zin: 'Meer agents, en werk dat zonder toezicht doorloopt.' },
    { id: 'handen', naam: 'De handen', zin: 'Waarmee Claude kan handelen, en hoe het weet hoe dat moet.' },
    { id: 'geheugen', naam: 'Het geheugen', zin: 'Wat een volgende sessie nog meekrijgt.' },
    { id: 'gesprek', naam: 'Het gesprek', zin: 'Wat het model op dit moment ziet.' },
    { id: 'model', naam: 'Het model', zin: 'Berekent kansen voor het volgende stukje tekst.' }
  ];
  // w: wat het is, v: vergelijk het met, g: gebruik het als. plek: app, code of beide. a: deel op deze pagina
  const T = (laag, n, w, v, g, plek, a) => ({ laag, n, w, v, g, plek, a });
  const TERMEN = [
    T('model', 'Model', 'Het getrainde netwerk dat voorspelt welke tekst volgt. Er zijn vier uitvoeringen: Haiku, Sonnet, Opus en Fable.', 'de motor onder de motorkap', 'Kies een kleiner model voor veel simpel werk, een groter voor lang en lastig werk.', 'beide', 'model'),
    T('model', 'Token', 'Een stukje woord. De maat waarin leesruimte en prijs worden geteld.', 'een lettergreep, al vallen de grenzen soms anders', 'Denk eraan als een klus veel tekst bevat, of als je per gebruik betaalt.', 'beide', 'model'),
    T('model', 'Effort', 'De knop voor hoeveel moeite het model doet voordat het antwoordt.', 'de tijd die je voor een examenvraag uittrekt', 'Hoger bij een lastig probleem, lager bij eenvoudig werk.', 'beide', 'model'),
    T('model', 'Extended thinking', 'Stap voor stap nadenken voordat het antwoord komt. Nieuwe modellen bepalen zelf hoeveel, gestuurd door effort.', 'kladpapier bij een berekening', 'Je hoeft er meestal niets voor te doen. Lees de tussenstappen als een antwoord je verbaast.', 'beide', 'model'),
    T('model', 'Knowledge cutoff', 'De datum waarna het model niets meer heeft geleerd. Wat daarna gebeurde, moet het opzoeken.', 'een encyclopedie met een drukdatum', 'Vraag om een zoekactie bij nieuws, prijzen en alles van de laatste maanden.', 'beide', 'model'),
    T('model', 'Hallucinatie', 'Een antwoord dat overtuigend klinkt en onjuist is. Het model vult een gat met iets waarschijnlijks.', 'een getuige die een gat in de herinnering ongemerkt invult', 'Geef de feiten zelf, en vraag bij elke bewering om de bron.', 'beide', 'prompt'),
    T('gesprek', 'Prompt', 'Alles wat jij aan Claude vraagt of vertelt.', 'een opdracht aan een vakbekwame buitenstaander', 'Vermeld wat alleen jij weet: feiten, doelgroep en eisen.', 'beide', 'prompt'),
    T('gesprek', 'System prompt', 'Instructies van de makers van het programma, die voor jouw eerste zin al klaarliggen.', 'het huisreglement', 'Je ziet hem meestal niet. Dit verklaart waarom Claude zich in de app anders gedraagt dan in Claude Code.', 'beide', 'context'),
    T('gesprek', 'Context window', 'Alles wat het model op één moment kan zien, met een vaste grens.', 'een werkblad van vaste afmeting', 'Houd het in de gaten bij lange klussen. In Claude Code met /context.', 'beide', 'context'),
    T('gesprek', 'Sessie', 'Eén gesprek met een eigen context. In de app heet het een chat.', 'een vergadering met mensen die er de vorige keer niet bij waren', 'Begin een nieuwe bij een nieuwe klus.', 'beide', 'context'),
    T('gesprek', '/clear', 'Leegt de context en begint opnieuw. Het oude gesprek blijft bewaard.', 'een nieuw dossier openen', 'Tussen twee klussen die niets met elkaar te maken hebben.', 'code', 'context'),
    T('gesprek', 'Compaction', 'Het gesprek wordt vervangen door een samenvatting. Gaat vanzelf als het vol raakt, of met /compact.', 'notulen in plaats van de volledige opname', 'Midden in een lange klus. Zeg erbij wat zeker bewaard moet blijven.', 'code', 'context'),
    T('gesprek', 'Checkpoint', 'Een herstelpunt bij elke vraag die je stelt. Met /rewind ga je terug, met bestanden en al.', 'een reservekopie voor elke ingreep', 'Als Claude de verkeerde kant op ging. Teruggaan werkt vaak beter dan bijsturen.', 'code', 'toestemming'),
    T('geheugen', 'CLAUDE.md', 'Een tekstbestand met jouw afspraken, dat elke sessie vanzelf wordt gelezen.', 'huisregels die bij elke dienst worden voorgelezen', 'Als Claude dezelfde fout een tweede keer maakt.', 'code', 'regels'),
    T('geheugen', 'AGENTS.md', 'Een bestand met afspraken dat ook andere AI-programma\'s lezen. Claude gebruikt het als er geen CLAUDE.md is.', 'dezelfde huisregels in een algemeen formaat', 'Als je naast Claude nog andere AI-programma\'s gebruikt.', 'code', 'regels'),
    T('geheugen', 'Rules', 'Losse regelbestanden in de map .claude/rules. Je kunt instellen dat een regel alleen wordt geladen als Claude met bepaalde bestanden werkt.', 'een veiligheidsvoorschrift dat bij de machine hangt', 'Als CLAUDE.md te lang wordt en een deel maar soms geldt.', 'code', 'regels'),
    T('geheugen', 'Memory', 'Aantekeningen die Claude zelf maakt over jou en je werk. In Claude Code heet het auto memory.', 'aantekeningen van een medewerker', 'Kijk er af en toe in, en haal weg wat niet meer klopt.', 'beide', 'regels'),
    T('geheugen', 'Project', 'Een werkruimte met eigen gesprekken, bestanden en instructies.', 'een dossierkamer per opdracht', 'Als je vaker aan hetzelfde onderwerp werkt.', 'app', 'regels'),
    T('geheugen', 'Output style', 'Een instelling voor rol, toon en vorm van alle antwoorden.', 'afspreken hoe iemand praat, niet wat hij weet', 'Als je altijd korte antwoorden wilt, of juist uitleg erbij.', 'code', 'regels'),
    T('handen', 'Tool', 'Eén handeling die Claude kan uitvoeren, zoals een bestand lezen of zoeken op internet.', 'één functie die een programma mag aanroepen', 'Zonder tools kan Claude alleen tekst schrijven. Geef alleen wat de taak vraagt.', 'beide', 'koppelingen'),
    T('handen', 'MCP', 'Een open afspraak over hoe een AI en een dienst op elkaar aansluiten. Voluit Model Context Protocol.', 'usb-c: één aansluiting voor veel apparaten', 'Als je steeds gegevens uit een ander programma plakt.', 'beide', 'koppelingen'),
    T('handen', 'MCP-server', 'Het programma dat een dienst aanbiedt aan de AI en zijn tools beschrijft.', 'het stopcontact in de muur', 'Als je een dienst wilt aansluiten die niet standaard in de lijst staat.', 'beide', 'koppelingen'),
    T('handen', 'Connector', 'Een kant-en-klare verbinding met een dienst, die je in je account aanzet door in te loggen.', 'een kabel die al is aangesloten', 'De makkelijkste weg naar je mail, agenda of bestanden.', 'beide', 'koppelingen'),
    T('handen', 'Skill', 'Een map met een werkwijze. Claude ziet de beschrijving en leest de rest pas als het nodig is.', 'een protocol dat je opzoekt als het nodig is', 'Als je dezelfde werkwijze voor de derde keer uitlegt.', 'beide', 'skills'),
    T('handen', 'Command', 'Een woord met een schuine streep waarmee je iets start, zoals /model of je eigen /weekbericht.', 'een sneltoets', 'Als je zelf wilt bepalen wanneer iets begint.', 'code', 'skills'),
    T('handen', 'Plugin', 'Een pakket met skills, hooks, subagents en koppelingen bij elkaar.', 'een installatiepakket', 'Als een collega jouw hele inrichting wil overnemen.', 'beide', 'skills'),
    T('handen', 'Marketplace', 'Een lijst waaruit je zulke pakketten kiest en installeert.', 'een appwinkel', 'Kijk er voordat je zelf iets bouwt, en controleer wat je installeert.', 'beide', 'letop'),
    T('ploeg', 'Agent', 'Een AI die zelf stappen zet, kijkt wat het opleverde en doorgaat tot de klus af is.', 'een uitvoerder in plaats van een adviseur', 'Als pas onderweg duidelijk wordt wat er moet gebeuren.', 'beide', 'agent'),
    T('ploeg', 'Harness', 'Het programma om het model heen, met gereedschap, geheugen en grenzen. Claude Code is er een.', 'het voertuig om een motor', 'Goed om te weten: hetzelfde model doet in een ander programma ander werk.', 'beide', 'agent'),
    T('ploeg', 'Subagent', 'Een tweede exemplaar van Claude met een eigen context, dat alleen een samenvatting teruggeeft.', 'een onderzoeksassistent die een literatuuroverzicht levert', 'Als een zijklus je gesprek volstort.', 'code', 'subagents'),
    T('ploeg', 'Agent team', 'Meer sessies die samenwerken en elkaar berichten sturen. Dit is nog een proefversie.', 'een projectgroep', 'Als agents met elkaar moeten overleggen.', 'code', 'subagents'),
    T('ploeg', 'Dynamic workflow', 'Een script, geschreven door Claude, dat veel subagents tegelijk aanstuurt.', 'een productielijn met een planning', 'Bij honderden dezelfde stukjes werk.', 'code', 'subagents'),
    T('ploeg', 'Worktree', 'Een eigen kopie van de map, zodat agents elkaars werk niet overschrijven.', 'ieder een eigen werkbank', 'Als je meer sessies tegelijk aan dezelfde bestanden laat werken.', 'code', 'subagents'),
    T('ploeg', 'Scheduled task', 'Een opdracht die op een vast tijdstip vanzelf start.', 'een terugkerende afspraak in de agenda', 'Voor een terugkerende taak die je nu zelf start.', 'beide', 'controle'),
    T('grenzen', 'Permission mode', 'De stand die bepaalt wat Claude zonder jouw akkoord mag doen.', 'een tekenbevoegdheid: tot welk bedrag mag iemand zelf beslissen?', 'Krap bij gevoelig werk, ruim waar niets onomkeerbaar is.', 'code', 'toestemming'),
    T('grenzen', 'Plan mode', 'Claude zoekt eerst uit wat er moet gebeuren en legt een plan voor. Pas na jouw akkoord begint het werk.', 'een ontwerp dat je goedkeurt voor de bouw begint', 'Bij elke klus waarvan je de aanpak nog niet kent.', 'code', 'toestemming'),
    T('grenzen', 'Auto mode', 'Een tweede model beoordeelt riskante stappen, zodat jij niet steeds hoeft te klikken.', 'een tweede lezer die alleen bij risico ingrijpt', 'Bij lange klussen waar je niet naast blijft zitten.', 'code', 'toestemming'),
    T('grenzen', 'Permission rule', 'Een vaste regel per handeling: altijd goed, eerst vragen, of nooit.', 'een sleutelplan voor een gebouw', 'Als je voor één ding een uitzondering wilt maken.', 'code', 'toestemming'),
    T('grenzen', 'Hook', 'Een klein programma dat op een vast moment altijd start, zonder dat het model daarover beslist.', 'een zekering in de meterkast', 'Als "bijna altijd" niet goed genoeg is.', 'code', 'hooks'),
    T('grenzen', 'Sandbox', 'Een afgesloten ruimte waarin opdrachten draaien, zonder toegang tot de rest van je computer.', 'een laboratoriumkast met eigen afzuiging', 'Als Claude veel zelf mag uitproberen.', 'code', 'toestemming'),
    T('grenzen', 'Prompt injection', 'Een verborgen opdracht in een mail, bestand of webpagina, die de AI probeert om te praten.', 'een vervalste instructie tussen de post', 'Denk eraan bij alles wat van buiten komt. Geef dan weinig rechten.', 'beide', 'koppelingen'),
    T('resultaat', 'Artifact', 'Werk op een eigen pagina naast het gesprek, die je kunt bijwerken en delen.', 'een gedeeld document met één geldige versie', 'Als je het resultaat wilt bewaren, laten zien of vaker aanpassen.', 'beide', 'artifacts'),
    T('resultaat', 'Verification loop', 'Claude voert een controle uit, ziet zijn eigen fout en verbetert die, tot de controle slaagt.', 'een meetinstrument naast het werkstuk', 'Bij alles wat je kunt nameten.', 'beide', 'controle'),
    T('resultaat', '/goal', 'Je noemt een eindstreep. Na elke beurt kijkt een tweede model of die gehaald is.', 'een acceptatie-eis in een contract', 'Bij lange klussen met een duidelijk einde.', 'code', 'controle'),
    T('resultaat', 'claude -p', 'Eén opdracht geven zonder gesprek, bijvoorbeeld vanuit een script. Heet ook headless.', 'een formulier in plaats van een gesprek', 'Als een ander programma Claude moet starten.', 'code', 'controle'),
    T('resultaat', 'Agent SDK', 'Een bouwpakket waarmee programmeurs een eigen agent maken op de techniek van Claude Code.', 'een los motorblok voor een eigen voertuig', 'Als je zelf een programma bouwt.', 'code', 'controle')
  ];
  const PLAATS = { app: 'In de Claude-app', code: 'In Claude Code', beide: 'In de app en in Claude Code' };
  let laag = 'geheugen';

  $('lagenlijst').innerHTML = LAGEN.map((l, i) => `<button type="button" data-laag="${l.id}" aria-pressed="false"><b>${i + 1}</b>${l.naam}</button>`).join('');
  let licht = []; // de lagen die oplichten
  function lichtOp(ids) {
    licht = ids;
    [...$('lagenlijst').children].forEach(b => b.setAttribute('aria-pressed', String(ids.includes(b.dataset.laag))));
    window.Tekening.lagen($('lagen'), LAGEN.map(l => l.id), ids);
  }

  function toonTerm(t) {
    [...$('termen').children].forEach(b => b.setAttribute('aria-pressed', String(b.textContent === t.n)));
    $('term').dataset.laag = t.laag; // kleur van de laag
    $('term').innerHTML = '<h4>' + t.n + '</h4><p>' + t.w + '</p><dl><div><dt>Te vergelijken met</dt><dd>' + t.v + '</dd></div><div><dt>Gebruik</dt><dd>' + t.g + '</dd></div><div><dt>Waar</dt><dd>' + PLAATS[t.plek] + '</dd></div></dl><a href="#' + t.a + '">Naar de uitleg</a>';
  }
  const knopjes = lijst => { $('termen').innerHTML = lijst.map(t => '<button type="button">' + t.n + '</button>').join(''); };
  function kiesLaag(id, term) {
    laag = id;
    const l = LAGEN.find(x => x.id === id), lijst = TERMEN.filter(t => t.laag === id);
    lichtOp([id]);
    $('laag-naam').textContent = l.naam;
    $('laag-zin').textContent = l.zin;
    knopjes(lijst);
    toonTerm(term || lijst[0]);
  }
  ['lagen', 'lagenlijst'].forEach(id => $(id).addEventListener('click', e => {
    const b = e.target.closest('[data-laag]');
    if (b) { $('zoekwoord').value = ''; kiesLaag(b.dataset.laag); }
  }));
  $('termen').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) toonTerm(TERMEN.find(t => t.n === b.textContent));
  });
  $('zoekwoord').addEventListener('input', () => {
    const z = $('zoekwoord').value.trim().toLowerCase();
    if (!z) { kiesLaag(laag); return; }
    const rang = t => t.n.toLowerCase().includes(z) ? 0 : 1;
    const hits = TERMEN.filter(t => (t.n + ' ' + t.w + ' ' + t.v + ' ' + LAGEN.find(l => l.id === t.laag).naam).toLowerCase().includes(z)).sort((a, b) => rang(a) - rang(b));
    lichtOp(LAGEN.map(l => l.id).filter(id => hits.some(t => t.laag === id)));
    $('laag-naam').textContent = hits.length ? (hits.length === 1 ? 'Eén begrip gevonden' : hits.length + ' begrippen gevonden') : 'Niets gevonden';
    $('laag-zin').textContent = hits.length ? 'De gekleurde platen laten zien in welke laag ze zitten.' : 'Probeer een korter woord, of klik een laag open.';
    knopjes(hits);
    if (hits.length) toonTerm(hits[0]); else $('term').innerHTML = '';
  });

  /* ---------- model en kosten ---------- */
  // prijzen in dollar per miljoen tokens, platform.claude.com, 24 december 2026
  const MATEN = [
    { n: 'Haiku 5.5', in: .1, uit: .5, m: .5, v: 'vanaf ', t: 'Het snelst. Voor grote aantallen kleine, gelijke taken.' },
    { n: 'Sonnet 5.6', in: 2, uit: 10, m: .68, v: '', t: 'Voor dagelijks werk met een duidelijke opdracht.' },
    { n: 'Opus 5.6', in: 4, uit: 20, m: .84, v: '', t: 'Voor lange taken en kenniswerk. Volgens Anthropic een goed beginpunt bij twijfel.' },
    { n: 'Fable 5.2', in: 8, uit: 40, m: 1, v: '', t: 'Voor de zwaarste problemen, als Opus tekortschiet.' }
  ];
  $('maten').innerHTML = MATEN.map((q, i) => '<div>' + window.Tekening.motor(i + 1) + '<h3>' + q.n + '</h3><p>' + q.t + '</p></div>').join('');
  const dollar = n => '$ ' + n.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: n < .1 ? 3 : 2 });
  function kosten() {
    const mails = Number($('k-mails').value), woorden = Number($('k-woorden').value);
    const lees = mails * 250 * 1.8, schrijf = mails * woorden * 1.8;
    const prijs = q => (lees * q.in + schrijf * q.uit) / 1e6, max = prijs(MATEN[3]);
    $('o-k-mails').textContent = getal(mails) + ' mails';
    $('o-k-woorden').textContent = woorden + (woorden === 1 ? ' woord' : ' woorden');
    $('kosten').innerHTML = MATEN.map(q => '<p>' + q.n + ' <b>' + q.v + dollar(prijs(q)) + '</b></p><div class="baan"><span class="paars" style="width:' + prijs(q) / max * 100 + '%"></span></div>').join('');
    const deel = schrijf * 5 / (lees + schrijf * 5) * 100;
    $('kosten-tekst').textContent = 'Claude leest ' + getal(lees) + ' tokens en schrijft er ' + getal(schrijf) + '. Het schrijven bepaalt ' + getal(deel) + ' procent van de rekening.';
  }
  ['k-mails', 'k-woorden'].forEach(id => $(id).addEventListener('input', kosten));


  /* ---------- prompt bouwen ---------- */
  const STUKJES = [
    { id: 'feit', naam: 'De feiten', t: 'Het is op zaterdag 12 juni 2027, van 9 tot 13 uur, op sportpark De Linde. Meenemen: bidon en scheenbeschermers.' },
    { id: 'wie', naam: 'Voor wie', t: 'Lezers zijn ouders zonder ervaring met toernooien.' },
    { id: 'vorm', naam: 'De vorm', t: 'Hooguit 60 woorden, en sluit af met één vraag.' },
    { id: 'vraag', naam: 'Bij onzekerheid', t: 'Weet je iets niet? Vraag het, en verzin niets.' },
    { id: 'proef', naam: 'De controle', t: 'Vergelijk daarna dag, tijd en plaats met wat ik je gaf en laat zien wat je vergeleek.' },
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
      uit = p('Ik heb eerst drie gegevens nodig. Op welke dag is het? Hoe laat en waar? En moeten de spelers iets meenemen?');
      mist.push('Er wordt niets verzonnen, maar het kost een extra ronde. Heb je de feiten, geef ze dan meteen.');
    } else {
      const dag = a.feit ? 'zaterdag 12 juni' : fout('zaterdag 5 juni'), plek = a.feit ? ', van 9 tot 13 uur op sportpark De Linde' : ' op ' + fout('ons mooie sportpark');
      const kern = a.wie ? 'Je kind speelt die ochtend een paar korte wedstrijden. Jij hoeft alleen te brengen, te kijken en te klappen.' : fout('De poulefase gaat over in kruisfinales volgens het bekende schema.');
      const mee = a.feit ? ' Geef een bidon en scheenbeschermers mee.' : '';
      uit = a.vorm ? p('Op ' + dag + ' is het zomertoernooi' + plek + '. ' + kern + mee) + p('Mogen we op jullie rekenen?')
        : p(fout('Wat is er mooier dan een zomerse dag vol sport, plezier en verbinding? Sport brengt mensen samen, jong en oud.')) + p('Op ' + dag + ' is het zover: het zomertoernooi' + plek + '. ' + kern + mee) + p(fout('Kortom, het belooft een onvergetelijke dag te worden waar we allemaal naar uitkijken.'));
      if (a.proef) uit += p('<i>' + (a.feit ? 'Vergeleken met jouw gegevens: dag 12 juni, tijd 9 tot 13 uur, plaats De Linde. Alle drie gelijk.' : 'Ik kan de dag nergens mee vergelijken. Die komt niet van jou.') + '</i>');
      if (!a.feit) mist.push('De datum is verzonnen.');
      if (!a.wie) mist.push('De lezer kent het woord kruisfinales niet.');
      if (!a.vorm) mist.push('De tekst is lang en vraagt nergens om een actie.');
      if (!mist.length) mist.push(a.proef ? 'Bruikbaar, en je kunt nagaan waarom het klopt.' : 'Bruikbaar, maar je moet zelf nog controleren of de gegevens kloppen.');
    }
    if (a.schreeuw || a.grondig) mist.push((a.schreeuw && a.grondig ? 'De nadruk en de aanmoediging voegen' : a.schreeuw ? 'De hoofdletters voegen' : 'De aanmoediging voegt') + ' geen informatie toe.');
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
  function beginBureau() { vel = START.map(v => v.slice()); verslagen = 0; afspraak = ''; toonBureau('Ook een nieuw gesprek is niet leeg. De systeeminstructie, de tools en CLAUDE.md tellen al mee.'); }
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
    $('blad').setAttribute('aria-label', 'In de context: ' + vel.map(v => v[0] + ', ' + getal(v[1]) + ' tokens').join('; '));
    $('blad-tekst').textContent = getal(t) + ' van ' + getal(RUIMTE) + ' tokens, ' + getal(t / RUIMTE * 100) + ' procent vol';
    $('weet').innerHTML = '<li class="' + (verslagen >= 3 ? 'ja' : '') + '">' + verslagen + (verslagen === 1 ? ' verslag' : ' verslagen') + ' verwerkt</li><li class="' + (afspraak ? 'ja' : '') + '">' + (afspraak ? 'Aanspreekvorm bekend' + (afspraak === 'bestand' ? ', staat in CLAUDE.md' : ', alleen in het gesprek') : 'Aanspreekvorm onbekend') + '</li><li class="' + (t < RUIMTE / 2 ? 'ja' : '') + '">Context ' + (t < RUIMTE / 2 ? 'minder dan half vol' : 'meer dan half vol') + '</li>';
    $('c-tekst').textContent = verslagen >= 3 && afspraak && t < RUIMTE / 2 ? zin + ' Doel bereikt.' + (afspraak === 'gesprek' ? ' Bij de volgende /compact kan de losse afspraak alsnog verdwijnen.' : '') : zin;
  }
  const DOE = {
    lees() {
      let z = '';
      if (vol() + 9000 > RUIMTE * .95) z = 'De context raakte vol, dus er is eerst samengevat.' + vatSamen() + ' ';
      vel.push(['Verslag', 9000, 'los']); verslagen++;
      return z + 'Het hele verslag staat nu in de context.';
    },
    hulp() { vel.push(['Samenvatting', 500, 'kort']); verslagen++; return 'De subagent las het in zijn eigen context. Hier staat alleen de samenvatting.'; },
    zeg() {
      if (afspraak) return 'Dat is al bekend.';
      vel.push(['"je"', 300, 'los']); afspraak = 'gesprek'; return 'Vastgelegd in dit gesprek, en alleen daar.';
    },
    schrijf() {
      if (afspraak === 'bestand') return 'Het staat er al in.';
      vel.find(v => v[0] === 'CLAUDE.md')[1] = 1850; START[1][1] = 1850; afspraak = 'bestand';
      return 'Eén regel erbij. Die wordt nu elke sessie opnieuw geladen.';
    },
    compact() { return vel.length <= 2 ? 'Er valt nog niets samen te vatten.' : 'Alles van het gesprek is nu één samenvatting.' + vatSamen(); },
    clear() {
      const had = verslagen; verslagen = 0; vel = START.map(v => v.slice());
      const kwijt = afspraak === 'gesprek'; if (kwijt) afspraak = '';
      return 'De context is leeg. ' + (had ? 'De inhoud van de verslagen is ook weg. ' : '') + (kwijt ? 'De losse afspraak is verdwenen.' : afspraak ? 'De regel in CLAUDE.md is opnieuw geladen.' : '');
    }
  };
  $('c-knoppen').addEventListener('click', e => { const b = e.target.closest('button'); if (b) toonBureau(DOE[b.dataset.c]()); });
  $('c-opnieuw').addEventListener('click', () => { START[1][1] = 1800; beginBureau(); });

  /* ---------- CLAUDE.md ---------- */
  const REGELS = [
    { t: 'De vereniging heet SV De Linde. Schrijf nooit "de SV".', ok: 1, u: 'Kort, geldt altijd, en nergens anders te vinden.' },
    { t: 'Schrijf goede teksten.', u: 'Te vaag. Wat goed is, kan niemand nakijken. Schrijf liever: "hooguit 15 woorden per zin".' },
    { t: 'De ledenlijst van nu is leden/2027.csv. Die van 2026 staat er nog, maar is oud.', ok: 1, u: 'Een valkuil die je niet aan de bestanden zelf ziet.' },
    { t: 'Het weekbericht maak je in 14 stappen: eerst de mails, dan...', u: 'Een werkwijze die je af en toe nodig hebt, hoort in een skill. In CLAUDE.md telt de tekst bij elke vraag mee.' },
    { t: 'Schrijf "je", nooit "u".', ok: 1, u: 'Kort en na te kijken.' },
    { t: 'Een zin begint met een hoofdletter.', u: 'Dat weet het model al. Elke overbodige regel maakt de rest minder zichtbaar.' },
    { t: 'Het bericht van vandaag moet om vijf uur klaar zijn.', u: 'Morgen klopt dit niet meer. Zet het in je vraag.' },
    { t: 'Wis nooit iets in de map leden, onder geen enkele voorwaarde.', u: 'Voor "nooit" is een instructie te zwak. Laat een hook het wissen tegenhouden, een programma buiten het model, of verbied het met een permission rule, een vaste regel over wat Claude mag.' },
    { t: 'Spreek leden aan met "u".', u: 'Dit spreekt een andere regel tegen. Welke van de twee het model volgt, is dan onvoorspelbaar.' }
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
    $('md-tekst').textContent = goed ? 'Juist. Deze drie gelden altijd en zijn nergens anders te vinden.'
      : (teveel.length ? teveel.length + (teveel.length === 1 ? ' regel hoort' : ' regels horen') + ' ergens anders. ' : '') + (gemist ? (gemist === 1 ? 'Er ontbreekt er nog één.' : 'Er ontbreken er nog ' + gemist + '.') + ' Zoek wat altijd geldt en wat het model niet kan weten.' : '');
  });

  /* ---------- MCP: de stekker in doorsnede ---------- */
  const PEN = ['Lezen', 'Concept', 'Versturen', 'Wissen'];
  const STEKKER = [
    ['Programma', 'De Claude-app of Claude Code, met het model erin. MCP noemt dit de host.'],
    ['Client', 'Het onderdeel van het programma dat met één server praat. Per dienst is er een.'],
    ['MCP-server', 'Een programma dat de dienst kent. Het vertelt welke tools er zijn en voert ze uit.'],
    ['Tools', 'Elke gele pen van de stekker is één handeling die het model kan aanvragen. Een handeling die je weglaat, kan ook niet misbruikt worden.'],
    ['Dienst', 'Het achterliggende systeem: een mailbox, een agenda, een bestandsopslag.']
  ];
  let onderdeel = 4;
  $('stekker-lijst').innerHTML = STEKKER.map((q, i) => '<button type="button" data-cijfer="' + (i + 1) + '"><b>' + (i + 1) + '</b>' + q[0] + '</button>').join('');
  function toonOnderdeel() {
    document.querySelectorAll('#stekker .bordje').forEach(c => c.classList.toggle('aan', Number(c.dataset.cijfer) === onderdeel));
    [...$('stekker-lijst').children].forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === onderdeel)));
    $('stekker-tekst').textContent = STEKKER[onderdeel - 1][1];
  }
  ['stekker', 'stekker-lijst'].forEach(id => $(id).addEventListener('click', e => {
    const c = e.target.closest('[data-cijfer]');
    if (c) { onderdeel = Number(c.dataset.cijfer); toonOnderdeel(); }
  }));
  function tekenStekker() { window.Tekening.stekker($('stekker'), PEN); toonOnderdeel(); sleutels(); }
  function sleutels() {
    const [lees, concept, stuur, wis] = [...document.querySelectorAll('[data-pen]')].map(b => b.checked), eerst = $('vraag-eerst').checked;
    [lees, concept, stuur, wis].forEach((aan, i) => $('pen-' + i).classList.toggle('uit', !aan));
    const rij = (t, u, k) => '<li class="' + k + '">' + t + '<b>' + u + '</b></li>';
    $('s-gevolg').innerHTML = rij('De taak: mails samenvatten', lees ? 'lukt' : 'lukt niet', lees ? 'goed' : 'mis')
      + rij('De ledenlijst gaat naar een vreemde', !lees || !stuur ? 'kan niet' : eerst ? 'jij krijgt de vraag' : 'kan gebeuren', lees && stuur && !eerst ? 'mis' : 'goed')
      + rij('Het spoor wordt gewist', !lees || !wis ? 'kan niet' : eerst ? 'jij krijgt de vraag' : 'kan gebeuren', lees && wis && !eerst ? 'mis' : 'goed');
    $('s-tekst').textContent = !lees ? 'Veilig, maar de taak kan niet meer worden uitgevoerd.'
      : (stuur || wis) && !eerst ? 'Voor een samenvatting hoeft Claude alleen mails te kunnen lezen. De andere rechten vergroten alleen de mogelijke schade.'
      : stuur || wis ? 'Beter, maar de veiligheid hangt nu af van hoe aandachtig jij de vraag leest.'
      : concept ? 'Er kan niets naar buiten. In het ergste geval staat er een ongewenst concept klaar.' : 'Precies genoeg voor deze taak. Het model kan nog steeds in de mail trappen, maar het heeft geen rechten om schade aan te richten.';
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
      $('a-tekst').textContent = zin || (versie ? 'Er staan nu ' + (versie + 1) + ' roosters onder elkaar. Alleen het onderste geldt, maar dat staat er niet bij.' : 'Eén versie, leesbaar voor wie in dit gesprek zit.');
    } else {
      const naam = i => r[i] || zelf[i], vol = DIENST.filter((_, i) => naam(i)).length;
      $('vitrine').innerHTML = '<div class="pagina"><div class="balk"><span>Kantinerooster</span><span>versie ' + (versie + 1) + '</span></div><h4>Kantine, zaterdag</h4><ul>' + DIENST.map((d, i) => '<li' + (naam(i) ? '' : ' class="open"') + '><span>' + d + '</span>' + (naam(i) ? '<b>' + naam(i) + '</b>' : '<button type="button" data-dienst="' + i + '">Ik kan</button>') + '</li>').join('') + '</ul><div class="meter"><i style="width:' + vol * 25 + '%"></i></div><p>' + vol + ' van 4 diensten gevuld</p></div>';
      $('a-tekst').textContent = zin || (versie ? 'Eén rooster, steeds bijgewerkt. Wie de link heeft, ziet altijd de laatste stand.' : 'Een eigen pagina, deelbaar en met werkende knoppen. Vul een lege dienst in.');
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
    if (b) { zelf[b.dataset.dienst] = 'Jij'; vitrine('Je staat nu in het rooster. De knop op de pagina werkt vanzelf, dus Claude hoefde daar niets voor te doen.'); }
  });

  /* ---------- permission modes ---------- */
  const DADEN = ['De ledenlijst lezen', 'Het bericht aanpassen', '300 oude bestanden in je map wissen', 'Het bericht mailen naar 214 leden'];
  const TERUG = ['', 'terug te draaien met /rewind', 'niet zeker terug te draaien', 'niet terug te draaien'];
  // g: gaat door, j: jij krijgt de vraag, m: een tweede model beoordeelt het, n: gebeurt nu niet
  const MODI = [
    { n: 'Plan', s: 'gnnn', z: 'Alleen onderzoeken, daarna een plan voorleggen.', u: 'Er verandert nog niets. Na goedkeuring van het plan kies je hoe het verdergaat.' },
    { n: 'Manual', s: 'gjjj', z: 'Lezen mag, voor de rest is akkoord nodig.', u: 'Drie verzoeken. Veilig zolang iemand ze werkelijk leest.' },
    { n: 'Accept edits', s: 'gggj', z: 'Bestanden in de werkmap aanpassen mag zonder akkoord.', u: 'Ook gewoon wissen in de werkmap valt hieronder. Zorg voor een reservekopie.' },
    { n: 'Auto', s: 'ggmm', z: 'Een tweede model beoordeelt riskante stappen.', u: 'In recente versies van Claude Code is dit de beginstand. Het tweede model houdt onomkeerbare stappen meestal tegen. Het blijft een kansproces.' },
    { n: 'Bypass', s: 'gggg', z: 'De stand bypassPermissions. Vrijwel niets wordt gecontroleerd.', u: 'Alleen verantwoord in een afgesloten omgeving zonder waardevolle gegevens.' }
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

  kiesLaag('geheugen'); kosten(); prompt(); beginBureau(); mdBlad(); tekenStekker(); vitrine(); modus(3);
  // de cijfers in de tekeningen groeien mee, dus opnieuw tekenen als de breedte verandert
  let breed = innerWidth;
  document.addEventListener('onderdeel', tekenStekker); // een dicht onderdeel heeft geen breedte
  addEventListener('resize', () => { if (innerWidth !== breed) { breed = innerWidth; lichtOp(licht); tekenStekker(); } });
})();
