// Het telefoontje: een avond waarop "je bank" belt. Elke scène is een functie van de stand `s`.
// De stand wordt telkens opnieuw opgebouwd uit het pad van gemaakte keuzes; daarom kun je overal naar terug.
{
  const vak = document.getElementById('spel');
  const SLEUTEL = 'veilig-verhaal-1';
  const TOTAAL = 10840;
  const euro = (n) => '€\u00a0' + Math.round(n).toLocaleString('nl-NL');
  const $ = (id) => document.getElementById(id);
  // een link naar een andere site opent in een nieuw venster
  const buiten = (url) => (/^https?:/.test(url) ? ' target="_blank" rel="noopener"' : '');

  let sloten = { mail: false, limiet: false, briefje: false };
  let pad = [];
  let overkant = false;
  try {
    const b = JSON.parse(sessionStorage.getItem(SLEUTEL));
    if (b && Array.isArray(b.pad)) { pad = b.pad; sloten = { ...sloten, ...b.sloten }; overkant = !!b.overkant; }
  } catch { /* zonder opslag begint het verhaal gewoon vooraan */ }
  const bewaar = () => { try { sessionStorage.setItem(SLEUTEL, JSON.stringify({ pad, sloten, overkant })); } catch { /* niet erg */ } };

  const begin = () => ({
    waar: 'start', min: 19 * 60 + 38, ochtend: false, weg: 0, terug: 0, inlog: false, code: false, mail: false, mee: false, pas: false,
    gehad: [], gedaan: [], trucs: [], log: [], melding: '', aanDeLijn: false,
  });
  const schade = (s) => s.weg > 0 || s.mail || s.mee || s.pas || s.inlog;
  const volgende = (s) => ['code', 'meekijken', 'kluis', 'pas'].find((x) => !s.gehad.includes(x)) ?? 'hang';
  const ophangen = (t = 'Ophangen en zelf je bank bellen') => ({
    t, doe: (s) => { s.log.push([1, 'Je hing zelf op. Vanaf dat moment kon de beller niets meer van je loskrijgen.', 'oplichting.html#vraagt-iemand-je-om-geld-over-te-maken', 'Als iemand belt over je geld']); return 'hang'; },
  });

  // {truc|tekst} in wat Mark zegt: met het briefje bij de telefoon zie je welke truc hij gebruikt
  const scenes = {
    start: (s) => ({
      kop: 'De telefoon gaat', beeld: 'gaat',
      tekst: '<p>Je ruimt net de tafel af. Op het scherm staat de naam van je bank. Zo laat nog?</p>',
      uitleg: ['Dus het is echt de bank?', '<p>Dat weet je niet. Een oplichter kan een ander nummer op jouw scherm laten verschijnen. Dat heet spoofing. De naam op je scherm bewijst dus niets.</p>', 'https://www.rabobank.nl/veiligbankieren/fraude-herkennen/bankhelpdeskfraude', 'Bron: Rabobank'],
      over: 'Mark heeft een lijst met namen, adressen en telefoonnummers. Die zijn gestolen bij een webwinkel. Jij bent vanavond nummer 43.',
      keuzes: [
        { t: 'Opnemen', doe: (s) => { s.aanDeLijn = true; return 'aan'; } },
        { t: 'Laten overgaan', doe: () => 'sms' },
      ],
    }),
    sms: () => ({
      kop: 'Een minuut later: een sms',
      sms: ['Je bank', 'Verdachte betaling van € 1.950. Stop de betaling: <b>mijnbank-beveiliging.nl/stop</b>. Of bel direct ons fraudeteam: 085 ••• ••••'],
      tekst: '<p>Het bericht staat onder de echte berichten van je bank.</p>',
      uitleg: ['Waaraan zie je dat dit nep is?', '<p>Aan de haast, en aan de link. Klik niet, maar open zelf de app of typ zelf het adres. Let niet op spelfouten: oplichters maken die niet meer.</p>', 'oplichting.html#is-dit-bericht-echt', 'Haal een nepbericht uit elkaar'],
      over: 'Je nam niet op. Daarom stuurt Mark een sms. Hij hoeft alleen te wachten tot jij klikt of belt.',
      keuzes: [
        { t: 'Op de link tikken', doe: () => 'link' },
        { t: 'Zelf je bankapp openen', doe: (s) => { s.log.push([1, 'Je opende zelf de app en liet de link liggen.', 'oplichting.html#is-dit-bericht-echt', 'Is dit bericht echt?']); return 'app'; } },
        { t: 'Het nummer in de sms bellen', doe: (s) => { s.aanDeLijn = true; s.melding = 'Je belt het nummer uit de sms. Er wordt meteen opgenomen.'; s.log.push([0, 'Je belde het nummer uit het bericht. Dat nummer koos de oplichter.', 'oplichting.html#is-dit-bericht-echt', 'Is dit bericht echt?']); return 'aan'; } },
      ],
    }),
    link: () => ({
      kop: 'De site lijkt precies op die van je bank',
      site: ['mijnbank-beveiliging.nl/stop', 'Log in om de betaling te stoppen'],
      tekst: '<p>Er staat een veld voor je pasnummer en een veld voor je inlogcode. Bovenin tikt een klokje af.</p>',
      uitleg: ['Van wie is dit webadres?', '<p>Kijk naar het stukje vlak voor de eerste schuine streep: <b>mijnbank-beveiliging.nl</b>. Dat is niet het adres van je bank, maar een naam die iedereen kan kopen.</p>', 'oplichting.html#anatomie-webadres', 'Oefen met webadressen'],
      over: 'Mark ziet elke letter die jij in dit formulier typt. De echte bank ziet er niets van.',
      keuzes: [
        { t: 'Sluiten en zelf de bankapp openen', doe: (s) => { s.log.push([1, 'Je keek naar het webadres en sloot de nepsite.', 'oplichting.html#anatomie-webadres', 'Van wie is dit webadres?']); return 'app'; } },
        { t: 'Invullen en op Stop drukken', doe: (s) => { s.inlog = true; s.aanDeLijn = true; s.melding = 'Nog geen minuut later gaat je telefoon.'; s.log.push([0, 'Je vulde je gegevens in op een nepsite. Daarna wist Mark precies wat hij kon halen.', 'oplichting.html#anatomie-webadres', 'Van wie is dit webadres?']); return 'aan'; } },
      ],
    }),
    app: (s) => ({
      kop: 'In je bankapp is niets aan de hand',
      tekst: `<p>Geen vreemde betaling, geen bericht. Je ${euro(TOTAAL)} staat er gewoon.</p>`,
      uitleg: ['Kan ik in de app zien of mijn bank belt?', '<p>Bij een aantal banken wel. Bij ING heet het “Belt ING? Check het gesprek”, bij Rabobank “Controleer je gesprek”. Bij ABN AMRO vraag je de beller om een Gesprek Check.</p>', 'https://www.consumentenbond.nl/betaalrekening/bank-spoofing-oplichting-door-nepmedewerkers', 'Bron: Consumentenbond'],
      over: 'Mark streept je door. Hij belt nummer 44.',
      keuzes: [
        { t: 'Je bank bellen, met het nummer op je pas', doe: () => 'bank' },
        { t: 'Het laten rusten en verder met de afwas', doe: () => 'einde' },
      ],
    }),
    aan: (s) => ({
      kop: '“Er wordt nu geld van uw rekening gehaald”', trucs: ['masker', 'angst', 'haast'],
      mark: `Goedenavond, met Mark de Wit van {masker|de fraudeafdeling van uw bank}. Er wordt op dit moment {angst|€ 1.950 van uw rekening gehaald}.${s.inlog ? ` En ik zie dat er ${euro(TOTAAL)} op staat.` : ''} Ik kan het nog stoppen, maar dan moeten we {haast|wel snel zijn}.`,
      uitleg: ['Waarom werkt dit zo goed?', '<p>Je schrikt, en wie schrikt denkt minder goed na. Daar is het hele gesprek op gebouwd: een masker, angst en haast. Slachtoffers zijn niet dommer dan anderen. De beller voert dit gesprek elke dag.</p>', 'inbraakspel.html', 'Bekijk de kant van de dader'],
      over: 'Mark leest voor van een vel papier. Er wordt helemaal niets van je rekening gehaald. Hij hoopt dat jij straks zelf je geld naar hem overmaakt.',
      keuzes: [
        { t: '“Wat moet ik doen?”', doe: () => 'code' },
        { t: '“Hoe weet ik dat u van de bank bent?”', doe: () => 'bewijs' },
        ophangen(),
      ],
    }),
    bewijs: () => ({
      kop: '“Ik lees uw gegevens even voor”', trucs: ['masker'],
      mark: 'Heel goed dat u dat vraagt. U woont in de Kerkstraat, u bent geboren in maart en {masker|uw rekeningnummer eindigt op 418}. En u ziet {masker|ons nummer op uw scherm}.',
      tekst: '<p>Alles klopt.</p>',
      uitleg: ['Hoe kan hij dat weten?', '<p>Bij een datalek is er niet bij jou ingebroken, maar bij een bedrijf dat jouw gegevens had. Die lijsten worden doorverkocht. Dat iemand je adres weet, bewijst dus niets.</p>', 'oplichting.html#mijn-wachtwoord-is-gelekt-wat-nu', 'Ben jij gelekt? Zo zie je het'],
      over: 'Alles wat Mark voorleest, staat op zijn lijst. Hij klinkt rustig, want deze vraag krijgt hij elke avond.',
      keuzes: [
        { t: '“Stuur me dan een bericht in de bankapp”', doe: () => 'check' },
        { t: '“Dat klopt. Gaat u verder”', doe: () => 'code' },
        ophangen(),
      ],
    }),
    check: () => ({
      kop: '“Dat systeem ligt er net uit”', trucs: ['haast'],
      mark: 'Dat zou ik graag doen, maar {masker|door deze aanval werkt de app niet goed}. Daarom bel ik u juist. {haast|Elke minuut telt nu.}',
      uitleg: ['Waarom is een bericht in de app een goede vraag?', '<p>Een echte medewerker kan een teken geven in je app. Mark kan daar niet bij, en heeft dus een smoes nodig. Wie bij deze vraag om de zaak heen praat, is niet van je bank.</p>', 'https://www.abnamro.nl/nl/prive/abnamro/veilig-bankieren/fraude-voorkomen/hulpmiddelen.html', 'Bron: de Gesprek Check van ABN AMRO'],
      over: 'Op deze vraag heeft hij alleen een smoes. Een bericht in jouw bankapp zetten kan hij niet.',
      keuzes: [
        ophangen('“Dan bel ik zelf wel.” Ophangen'),
        { t: '“O, wat vervelend. En nu?”', doe: () => 'code' },
      ],
    }),
    code: (s) => ({
      kop: 'Er komt een code binnen', trucs: ['haak'],
      mark: 'Ik stuur u een code, zodat ik zeker weet dat ik de juiste persoon heb. {haak|Leest u hem even voor?}',
      sms: ['Je e-mail', 'Je herstelcode is <b>481 902</b>. Hiermee kies je een nieuw wachtwoord. Deel deze code met niemand.'],
      uitleg: ['Waar is die code voor?', '<p>Mark heeft bij je e-mail op “wachtwoord vergeten” gedrukt. De code gaat naar jou, dus hij moet hem uit je krijgen. Met je e-mail kan hij daarna bijna overal een nieuw wachtwoord aanvragen.</p>', 'plattegrond.html', 'Waarom e-mail de belangrijkste deur is'],
      over: 'Mark zit op de inlogpagina van je e-mail. Hij heeft op “wachtwoord vergeten” geklikt en wacht op zes cijfers.',
      keuzes: [
        { t: 'De code voorlezen', doe: (s) => {
          s.code = true; s.mail = !sloten.mail;
          s.melding = sloten.mail ? 'Mark typt de code in, en krijgt dan de vraag om een tweede slot. Dat zit op jouw telefoon. Hij komt er niet in.' : 'Mark typt de code in en kiest een nieuw wachtwoord. Je e-mail is nu van hem.';
          s.log.push(sloten.mail ? [1, 'Je gaf de code, maar het tweede slot hield je e-mail dicht.', 'een-avond.html', 'Zo zet je dat slot erop'] : [0, 'Je las een code voor en raakte je e-mail kwijt. Een tweede slot had dat tegengehouden.', 'een-avond.html', 'Zet een tweede slot op je e-mail']);
          return 'meekijken';
        } },
        { t: '“Hier staat dat ik hem met niemand mag delen”', doe: (s) => { s.melding = 'Mark: “Heel goed dat u oplet. Dan doen we het op een andere manier.”'; s.log.push([1, 'Je hield de code voor jezelf.', 'inloggen.html', 'Welke sloten kun je niet voorlezen?']); return 'meekijken'; } },
        ophangen(),
      ],
    }),
    meekijken: (s) => ({
      kop: '“Ik kijk even met u mee”', trucs: ['haak'],
      mark: 'Uw computer is {angst|waarschijnlijk besmet}. {haak|Installeert u even dit programma}, dan los ik het voor u op. U hoeft zelf niets te doen.',
      uitleg: ['Wat is dat voor programma?', '<p>Een gewoon programma om iemand op afstand te helpen, zoals AnyDesk of TeamViewer. Wie het gebruikt, ziet je hele scherm. Een bank vraagt hier nooit om. Heb je het toch gedaan en ben je geld kwijt? Dan valt dat vaak buiten de regeling waarmee banken soms iets terugbetalen.</p>', 'oplichting.html#meekijken-op-afstand', 'Meer over meekijken'],
      over: 'Er staat geen virus op je computer. Mark wil zien hoeveel geld je hebt, en kunnen klikken als jij even wegkijkt.',
      keuzes: [
        { t: '“Nee, ik installeer niets”', doe: (s) => { s.melding = 'Mark: “Dan moet u het zelf doen, en snel.”'; s.log.push([1, 'Je installeerde niets.', 'oplichting.html#meekijken-op-afstand', 'Meekijken op afstand']); return 'kluis'; } },
        { t: 'Het programma installeren', doe: (s) => { s.mee = true; s.melding = 'De muis op je laptop beweegt vanzelf. Je bank staat open op het scherm.'; s.log.push([0, 'Je liet Mark meekijken op je laptop.', 'oplichting.html#meekijken-op-afstand', 'Meekijken op afstand']); return 'kluis'; } },
        ophangen(),
      ],
    }),
    kluis: (s) => ({
      kop: '“We brengen uw geld in veiligheid”', trucs: ['haak', 'stilte'], schuif: true,
      mark: `Zet uw geld nu op {haak|een kluisrekening}. Daar kan niemand bij, en morgenvroeg staat het terug. {stilte|Zeg er niets over, ook niet tegen uw familie}. Er is misschien iemand van de bank bij betrokken.`,
      uitleg: ['Bestaat een kluisrekening?', '<p>Nee. Een bank vraagt je nooit om geld over te maken naar een veilige rekening. En de waarschuwing over de naam is echt: je bank ziet dat de naam niet bij dat rekeningnummer hoort. Je mag hem wegklikken, en dan gaat het geld gewoon weg.</p>', 'geld-terug.html#wat-is-de-iban-naamcheck', 'Zo werkt die controle op de naam'],
      over: 'De “kluis” is de rekening van iemand die zijn pas heeft uitgeleend. Zodra jouw geld er staat, wordt het verder gestuurd.',
      keuzes: [
        { t: 'Overmaken', bedrag: true, doe: (s, b) => {
          s.weg += b;
          s.melding = `${euro(b)} is weg. ` + (sloten.limiet && b >= 1000 ? 'Mark wil meer, maar je daglimiet staat op € 1.000. Verhogen kan, maar bij ABN AMRO gaat dat bijvoorbeeld pas na vier uur in.' : b < 2000 ? 'Mark: “Is dat alles? Wat u laat staan, is niet veilig.”' : 'Mark: “Heel goed. Bijna klaar.”');
          s.log.push([0, `Je maakte zelf ${euro(b)} over en klikte de waarschuwing weg.` + (sloten.limiet && b >= 1000 ? ' Je daglimiet hield de rest tegen.' : ''), 'geld-terug.html', 'Krijg je dat terug?']);
          return 'pas';
        } },
        { t: '“De naam klopt niet. Ik maak niets over”', doe: (s) => { s.melding = 'Mark: “Dan hebben we alleen nog uw pas nodig.”'; s.log.push([1, 'Je zag dat de naam niet klopte en maakte niets over.', 'geld-terug.html#wat-is-de-iban-naamcheck', 'De naamcheck']); return 'pas'; } },
        ophangen(),
      ],
    }),
    pas: (s) => ({
      kop: '“Een collega haalt uw pas op”', trucs: ['haak'],
      mark: 'Knip uw pas maar vast door. {haak|Mijn collega staat zo bij u voor de deur.} En noemt u even {haak|uw pincode}, dan maken we die ongeldig.',
      uitleg: ['Een doorgeknipte pas doet het toch niet meer?', '<p>Jawel. Een oplichter kan hem weer in elkaar zetten, en hij heeft je pincode erbij. Je bank komt je pas niet ophalen en vraagt nooit om je pincode.</p>', 'https://www.consumentenbond.nl/betaalrekening/bank-spoofing-oplichting-door-nepmedewerkers', 'Bron: Consumentenbond'],
      over: 'De “collega” zit al op een scooter bij jou om de hoek. Die loopt straks met je pas naar een geldautomaat.',
      keuzes: [
        { t: 'Pas en pincode geven', doe: (s) => {
          const b = Math.min(1000, TOTAAL - s.weg); s.pas = true; s.weg += b;
          s.melding = b ? `Een kwartier later neemt iemand ${euro(b)} op bij een geldautomaat.` : 'Op je rekening staat niets meer. De pas is wel weg.';
          s.log.push([0, 'Je gaf je pas en je pincode mee aan de deur.', 'mensen-om-je-heen.html', 'Vertel dit ook aan je ouders']); return 'later';
        } },
        { t: '“Er komt niemand mijn pas halen.” Ophangen', doe: (s) => { s.log.push([1, 'Je hield je pas bij je en hing op.', 'mensen-om-je-heen.html', 'Vertel dit ook aan je ouders']); return 'hang'; } },
      ],
    }),
    later: (s) => ({
      kop: '“Alles staat veilig”', trucs: ['stilte'], beeld: 'stil',
      mark: '{stilte|Kijk vanavond niet meer in de app}, want die wordt bijgewerkt. Morgenvroeg ziet u alles weer. Slaap lekker.',
      uitleg: ['Waarom wil hij dat je wacht?', '<p>Hoe sneller je je bank belt, hoe groter de kans dat een betaling nog wordt tegengehouden. Elke minuut die jij later belt, geeft hem meer tijd om het geld door te sluizen.</p>', 'geld-terug.html#hoe-lang-heb-ik-om-het-te-melden', 'Hoe lang heb je?'],
      over: 'Het geld gaat van rekening naar rekening. Morgenochtend is het niet meer te volgen.',
      keuzes: [
        { t: 'Naar bed gaan', doe: (s) => { s.ochtend = true; s.min = 7 * 60 + 28; s.aanDeLijn = false; s.log.push([0, 'Je wachtte tot de ochtend. Dat gaf Mark een nacht de tijd.', 'geld-terug.html#hoe-lang-heb-ik-om-het-te-melden', 'Hoe snel moet je melden?']); return 'eerst'; } },
        { t: 'Toch in de app kijken', doe: (s) => { s.min += 20; s.aanDeLijn = false; s.log.push([1, 'Je keek toch, en ontdekte het dezelfde avond.', 'noodgeval.html#het-eerste-uur', 'Het eerste uur']); return 'eerst'; } },
      ],
    }),
    hang: (s) => ({
      kop: 'Je hangt op. Meteen gaat de telefoon weer', beeld: 'gaat',
      tekst: '<p>Op het scherm staat weer de naam van je bank. De beller belt binnen een halve minuut terug.</p>',
      uitleg: ['Welk nummer moet ik bellen?', '<p>Het nummer op je pas, of het nummer in je bankapp. Neem niet op als er iemand terugbelt, en gebruik geen nummer dat de beller je geeft.</p>', 'geld-terug.html#welk-nummer-bel-ik-als-het-net-gebeurd-is', 'De nummers van de banken'],
      over: 'Mark belt direct terug. Als jij eerst iemand anders spreekt, is hij je kwijt.',
      keuzes: [
        { t: 'Weer opnemen', doe: (s) => { s.aanDeLijn = true; return 'weer'; } },
        { t: 'Eerst vertellen aan iemand die je vertrouwt', doe: (s) => { s.log.push([1, 'Je vertelde het aan iemand. Dat was precies wat Mark niet wilde.', 'mensen-om-je-heen.html', 'Spreek dit thuis af']); s.melding = 'Je zus luistert een halve minuut. “Dat is je bank niet. Pak je pas erbij en bel het nummer dat daarop staat.”'; return schade(s) ? 'eerst' : 'bank'; } },
        { t: 'Laten gaan, en het nummer op je pas bellen', doe: (s) => (schade(s) ? 'eerst' : 'bank') },
      ].map((k) => ({ ...k, doe: (s, b) => { s.aanDeLijn = false; return k.doe(s, b); } })),
    }),
    weer: (s) => ({
      kop: '“We werden verbroken”', trucs: ['haast', 'angst'],
      mark: 'Wat goed dat u er nog bent. Er zijn nu al {angst|twee betalingen bezig}. {haast|Als we nu ophangen, bent u alles kwijt.}',
      uitleg: ['Is het onbeleefd om weer op te hangen?', '<p>Nee. Een echte bank vindt het prima als je er een nacht over slaapt of zelf terugbelt.</p>', 'oplichting.html#vraagt-iemand-je-om-geld-over-te-maken', 'Als iemand haast heeft met jouw geld'],
      over: 'Mark legt zijn vel papier terug op dezelfde bladzijde. Hij gaat verder waar hij was.',
      keuzes: [
        { t: 'Weer ophangen', doe: () => 'hang' },
        ...(volgende(s) === 'hang' ? [] : [{ t: '“Sorry. Gaan we verder?”', doe: (s) => volgende(s) }]),
      ],
    }),
    bank: (s) => ({
      kop: 'Nu heb je echt je bank aan de lijn', beeld: 'bank',
      tekst: s.gehad.includes('aan') ? '<p>“Dat was geen collega van ons. Er is niets van uw rekening gehaald. Heel goed dat u ophing.”</p>' : '<p>“Dat telefoontje en die sms kwamen niet van ons. Er is niets van uw rekening gehaald. Heel goed dat u zelf belt.”</p>',
      uitleg: ['Moet ik dit melden als er niets weg is?', '<p>Dat helpt. Meld het nepnummer of de nepsite bij de Fraudehelpdesk. Elke melding maakt de volgende poging lastiger.</p>', 'noodgeval.html#waar-meld-je-het', 'Waar meld je wat?'],
      over: 'Mark is al bezig met nummer 44. Niet iedereen hangt op.',
      keuzes: [{ t: 'Kijk terug op je avond', doe: () => 'einde' }],
    }),
    eerst: (s) => {
      const doe = (id, t, melding) => ({ t, doe: (s) => {
        const plek = s.gedaan.length; s.gedaan.push(id); s.melding = melding(s, plek); s.min += 12;
        return klaar(s) ? (s.weg ? 'week' : 'einde') : 'eerst';
      } });
      const alle = {
        bewijs: doe('bewijs', 'Foto’s maken van de berichten en het rekeningnummer', () => 'Goed. Dat bewijs heb je straks nodig.'),
        bank: doe('bank', 'Je bank bellen', (s, plek) => {
          const deel = s.ochtend ? 0 : [0.6, 0.25][plek] ?? 0; s.terug = Math.floor((s.weg * deel) / 10) * 10;
          s.log.push(s.terug || !s.weg ? [1, 'Je belde snel je bank.' + (s.terug ? ` Die hield nog ${euro(s.terug)} tegen.` : ''), 'noodgeval.html', 'Wie bel je eerst?'] : [0, `Je belde je bank ${s.ochtend ? 'pas de volgende ochtend' : 'pas na andere klussen'}. Het geld was al doorgestuurd.`, 'noodgeval.html', 'Wie bel je eerst?']);
          return `De bank zet je rekening${s.pas ? ' en je pas' : ''} op slot. ` + (s.weg ? (s.terug ? `Ze kunnen ${euro(s.terug)} nog tegenhouden.` : 'De betaling is al doorgestuurd. Daar kunnen ze nu niets meer aan doen.') : 'Er is nog niets afgeschreven.');
        }),
        programma: doe('programma', 'Het meekijkprogramma verwijderen', () => 'Het programma is weg. De muis beweegt niet meer vanzelf.'),
        mail: doe('mail', 'Het wachtwoord van je e-mail herstellen', () => 'Je hebt je e-mail terug. Kies daarna ook “overal uitloggen”, anders blijft Mark binnen.'),
        aangifte: doe('aangifte', 'Aangifte doen', () => 'Je hebt aangifte gedaan. Zonder aangifte betaalt je bank bij deze truc niets terug.'),
      };
      const over = nodig(s).filter((x) => !s.gedaan.includes(x));
      return {
        kop: s.gedaan.length ? 'En nu?' : s.ochtend ? 'De volgende ochtend is je geld weg' : 'Het was je bank niet', beeld: 'stil',
        tekst: s.gedaan.length ? '<p>Dit moet nog.</p>' : `<p>${s.weg ? `Er is ${euro(s.weg)} weg. ` : ''}${s.mail ? 'Je komt je e-mail niet meer in. ' : ''}${s.mee ? 'Op je laptop kan nog iemand meekijken. ' : ''}${s.inlog ? 'Je hebt je bankgegevens ingevuld op een nepsite. ' : ''}Alles moet, maar je kunt maar één ding tegelijk. <b>Wat doe je eerst?</b></p>`,
        uitleg: ['Maakt de volgorde uit?', '<p>Ja. Gaat het om geld, dan komt de bank altijd eerst. Hoeveel de bank hier tegenhoudt, is verzonnen. Dat sneller bellen helpt, is echt.</p>', 'noodgeval.html#het-eerste-uur', 'Het eerste uur, stap voor stap'],
        over: s.weg ? 'Bij Mark wordt het geld nu doorgestuurd en opgenomen.' : 'Mark probeert wat hij met je gegevens kan.',
        keuzes: over.map((x) => alle[x]),
      };
    },
    week: (s) => ({
      kop: 'Een week later belt er weer iemand', beeld: 'gaat', trucs: ['masker', 'haak'],
      wie: 'Een vriendelijke stem',
      mark: 'Wij helpen slachtoffers van bankfraude. We hebben {masker|uw geld gevonden}. {haak|U betaalt vooraf € 250}, en dan storten wij alles terug.',
      uitleg: ['Kan dat echt?', '<p>Nee. Wie één keer is opgelicht, staat op een lijst. Dit is de tweede ronde. Alleen je eigen bank en de politie helpen je.</p>', 'oplichting.html#welke-andere-trucs-zijn-er', 'Meer trucs die lijken op hulp'],
      over: 'Het is een andere stem, maar dezelfde lijst. Achter jouw naam staat nu: betaalt.',
      keuzes: [
        { t: '€ 250 betalen', doe: (s) => { s.weg += 250; s.log.push([0, 'Je betaalde iemand die beloofde je geld terug te halen.', 'oplichting.html#welke-andere-trucs-zijn-er', 'De tweede ronde']); return 'einde'; } },
        { t: 'Ophangen', doe: (s) => { s.log.push([1, 'Je ging niet in op de tweede ronde.', 'oplichting.html#welke-andere-trucs-zijn-er', 'De tweede ronde']); return 'einde'; } },
      ],
    }),
    einde: (s) => {
      const kwijt = s.weg - s.terug;
      return {
        kop: kwijt ? `Je bent ${euro(kwijt)} kwijt` : 'Er is niets verdwenen', beeld: 'stil', einde: true,
        tekst: (kwijt
          ? `<p>${s.mee ? 'De bank hoeft dit niet terug te betalen. Omdat Mark meekeek op je laptop, val je waarschijnlijk ook buiten de regeling waarmee banken soms iets teruggeven.' : 'De bank hoeft dit niet terug te betalen, want je deed het zelf. Soms geeft ze toch een deel terug: in 2025 vergoedden de banken samen iets meer dan 45 procent van de schade door deze truc.'} <a href="geld-terug.html">Lees hoe dat zit</a>.</p>`
          : `<p>${s.mail || s.inlog || s.mee ? 'Je geld staat er nog. Het scheelde niet veel.' : s.gehad.includes('aan') ? 'Er is niets van je rekening gehaald. Ophangen was genoeg.' : 'Er is niets van je rekening gehaald. Je nam niet op en vulde nergens gegevens in, en dat was genoeg.'}</p>`),
        over: kwijt ? 'Voor Mark was het een goede avond. Morgen belt hij verder.' : s.mail || s.inlog || s.mee ? 'Mark heeft geen geld gekregen, maar hij is wel een tijd bij je gegevens geweest. Hij belt de volgende op zijn lijst.' : s.gehad.includes('aan') ? 'Het gesprek heeft Mark tijd gekost en niets opgeleverd. In die tijd kon hij niemand anders bellen.' : 'Mark heeft je niet gesproken en niets van je gekregen. Hij belt de volgende op zijn lijst.',
        keuzes: [],
      };
    },
  };
  function nodig(s) {
    return ['bewijs', s.weg && 'aangifte', s.mee && 'programma', s.mail && 'mail', 'bank'].filter(Boolean);
  }
  function klaar(s) { return nodig(s).every((x) => s.gedaan.includes(x)); }

  function speel() {
    const s = begin(); const spoor = [];
    const komAan = () => { const sc = scenes[s.waar](s); if (!s.gehad.includes(s.waar)) s.gehad.push(s.waar); (sc.trucs ?? []).forEach((t) => s.trucs.includes(t) || s.trucs.push(t)); return sc; };
    let sc = komAan();
    for (let i = 0; i < pad.length; i++) {
      const [nr, bedrag] = pad[i]; const k = sc.keuzes[nr];
      if (!k) { pad.length = i; break; }
      spoor.push([sc.kop, k.bedrag ? `${euro(bedrag)} overmaken` : k.t]);
      s.melding = ''; s.min += 2; s.waar = k.doe(s, bedrag); sc = komAan();
    }
    return { s, sc, spoor };
  }

  /* ---- tekeningen: links jouw huis opengewerkt, rechts de kamer van Mark ---- */
  const T = 'var(--ti)';
  const p = (d, f = 'none', w = 2.4, st = T) => `<path d="${d}" fill="${f}" stroke="${st}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const r = (x, y, b, h, f, w = 2.4, rx = 0) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${rx}" fill="${f}" stroke="${T}" stroke-width="${w}"/>`;
  const c = (x, y, st, f, w = 2.4) => `<circle cx="${x}" cy="${y}" r="${st}" fill="${f}"${w ? ` stroke="${T}" stroke-width="${w}"` : ''}/>`;
  const naam = (x, y, t, kleur = '#fff', op = T) => { const b = t.length * 8.6 + 20; return `<g transform="translate(${x} ${y})"><rect x="${-b / 2}" y="-14" width="${b}" height="28" rx="14" fill="${kleur}" stroke="${T}" stroke-width="1.6"/><text text-anchor="middle" dy=".35em" style="fill:${op}">${t}</text></g>`; };
  const ROOD = '#ff7564', GROEN = '#3dbf88';
  const munten = (x, y, n) => { let u = ''; for (let i = 0; i < n; i++) u += p(`M${x - 15} ${y - i * 7 - 6}v5a15 5 0 0 0 30 0v-5`, i % 2 ? '#ffc23d' : '#e0921a', 1.6); return n ? u + `<ellipse cx="${x}" cy="${y - n * 7 + 1}" rx="15" ry="5" fill="#ffdc8a" stroke="${T}" stroke-width="1.7"/>` : ''; };
  const stapels = (x, y, bedrag) => { let n = Math.ceil(bedrag / 700), u = ''; for (const i of [1, 0, 2]) { const k = Math.min(6, n); n -= k; u += munten(x + i * 35, y, k); } return u; };
  const envelop = (x, y, open) => r(x - 30, y - 20, 60, 40, '#fff', 2.4, 3) + p(`M${x - 30} ${y - 18}L${x} ${y + 4}L${x + 30} ${y - 18}`, open ? '#ffe3de' : '#e9f3f6', 2) + p(open ? `M${x + 14} ${y + 12}v-9a8 8 0 0 1 15 -4` : `M${x + 14} ${y + 12}v-7a8 8 0 0 1 16 0v7`, 'none', 3.4) + r(x + 9, y + 10, 26, 19, open ? ROOD : GROEN, 2, 3);
  const pas = (x, y, h = 0) => `<g transform="translate(${x} ${y}) rotate(${h})">${r(-20, -13, 40, 26, '#7a6ff0', 2, 4)}${r(-14, -5, 9, 8, '#ffc23d', 1.2, 1)}${p('M0 6h14', 'none', 2, '#fff')}</g>`;

  function thuis(s0, sc) {
    const s = { ...s0, mail: s0.mail && !s0.gedaan.includes('mail'), mee: s0.mee && !s0.gedaan.includes('programma') };
    const heeft = TOTAAL - Math.min(s.weg - s.terug, TOTAAL); const lijn = s.aanDeLijn && !sc.einde;
    const deurOpen = s.weg > 0 || s.mail || s.mee || s.pas;
    let u = `<rect width="460" height="430" fill="${s.ochtend ? '#fff0c2' : '#bfe4f2'}"/>` + (s.ochtend ? c(52, 58, 24, '#ffc23d') : p('M44 34a24 24 0 1 0 26 34a20 20 0 0 1 -26 -34Z', '#fff3cf', 2));
    u += p('M0 392H460V430H0Z', '#8fd07f', 0) + p('M0 392H460');
    u += p('M18 126L230 14L442 126Z', '#ff9a5c') + p('M66 118L230 32L394 118Z', '#ffe3c9', 2) + r(34, 118, 392, 276, '#f6dfb1') + r(48, 132, 364, 246, '#fff6dc', 2) + p('M48 378H412V392H48Z', '#d58a3c', 2);
    // raam met de avond erin, en het briefje
    u += r(196, 150, 74, 62, s.ochtend ? '#cdf1f7' : '#6f8fd8') + (s.ochtend ? '' : c(250, 168, 6, '#fff3cf', 0) + c(214, 178, 1.8, '#fff', 0) + c(232, 192, 1.8, '#fff', 0)) + p('M233 150v62M196 181h74', 'none', 2);
    if (sloten.briefje) u += `<g transform="rotate(3 376 172)">${r(343, 140, 66, 62, '#ffef8f', 1.8)}<text x="376" y="160" text-anchor="middle" class="klein">Haast?</text><text x="376" y="176" text-anchor="middle" class="klein">Hang op.</text><text x="376" y="192" text-anchor="middle" class="klein">Bel zelf.</text></g>`;
    // plank met je geld
    u += stapels(76, 222, heeft) + p('M54 222H170V230H54Z', '#c98a4b', 2);
    // tafel, laptop en pas
    u += r(80, 326, 196, 10, '#e3a662') + p('M96 336V378M260 336V378', 'none', 5);
    u += r(98, 292, 54, 32, s.mee ? ROOD : '#9db4bd', 2.2, 3) + `<rect x="103" y="297" width="44" height="22" fill="${s.mee ? '#ffe3de' : '#d6f1fb'}"/>` + p('M90 326l6 -5h60l6 5Z', '#e6eef1', 2) + (s.mee ? p('M112 308q13 -11 26 0q-13 11 -26 0Z', '#fff', 1.8) + c(125, 308, 3.6, T, 0) : '');
    if (!s.pas) u += pas(206, 314, -6);
    // de deur
    u += deurOpen ? r(366, 268, 46, 110, '#7f3b34') + p('M366 268L342 280V390L366 378Z', ROOD) + c(348, 336, 3, '#fff', 1.4) : r(366, 268, 46, 110, GROEN) + r(374, 278, 30, 30, '#d6f1fb', 1.8) + c(374, 330, 3.4, '#ffc23d', 1.6);
    // jij
    const bel = sc.beeld === 'gaat';
    u += p('M286 378V350q0 -4 0 -68q0 -24 28 -24q28 0 28 24V378Z', '#4a8fe0') + p('M314 378V330', 'none', 2);
    u += c(314, 226, 27, '#f2c29b') + p('M287 226q-4 -32 27 -32q31 0 27 32q-6 -16 -20 -17q-18 -2 -26 4q-6 4 -8 13Z', '#5b3a24', 2) ;
    if (lijn || sc.beeld === 'bank') u += p('M340 290q24 -14 8 -44', 'none', 15) + p('M340 290q24 -14 8 -44', 'none', 10.5, '#4a8fe0') + `<g transform="rotate(-8 342 230)">${r(334, 212, 14, 36, '#3f5f77', 2, 3)}</g>`;
    else u += p('M338 290q10 26 -22 26', 'none', 15) + p('M338 290q10 26 -22 26', 'none', 10.5, '#4a8fe0') + `<g class="${bel ? 'rinkelt' : ''}">${r(292, 296, 19, 34, '#3f5f77', 2, 3)}<rect x="295" y="300" width="13" height="24" fill="${bel ? '#ffc23d' : '#bfe9f7'}"/></g>` + (bel ? p('M284 300q-8 12 0 26M276 294q-12 18 0 38', 'none', 2.6, '#c42d20') : '');
    u += envelop(230, 94, s.mail);
    u += naam(230, 57, s.mail ? 'e-mail: van Mark' : 'e-mail', s.mail ? '#ffe3de' : '#fff') + naam(112, 246, euro(heeft).replace('\u00a0', ' '), heeft < TOTAAL ? '#ffe3de' : '#fff');
    u += naam(130, 356, s.mee ? 'Mark kijkt mee' : 'laptop', s.mee ? '#ffe3de' : '#fff') + (s.pas ? naam(214, 312, 'pas: weg', '#ffe3de') : naam(222, 356, 'pas'));
    return u;
  }

  function daar(s0, sc) {
    const s = { ...s0, mail: s0.mail && !s0.gedaan.includes('mail'), mee: s0.mee && !s0.gedaan.includes('programma') };
    const buit = s.weg - s.terug; const rij = (i, id, t) => { const aan = s.trucs.includes(id); return (aan ? `<rect x="36" y="${70 + i * 28}" width="172" height="25" rx="5" fill="#ffc23d"/>` : '') + `<text x="46" y="${88 + i * 28}">${i + 1}. ${t}</text>` + (aan ? p(`M188 ${82 + i * 28}l5 6l9 -12`, 'none', 3) : ''); };
    let u = '<rect width="460" height="430" fill="#ffd9d1"/>' + p('M0 378H460V430H0Z', '#e8a893', 2);
    u += r(26, 30, 192, 188, '#fff') + `<text x="122" y="56" text-anchor="middle" class="dik">Wat Mark doet</text>` + rij(0, 'masker', 'masker op') + rij(1, 'angst', 'bang maken') + rij(2, 'haast', 'haast maken') + rij(3, 'haak', 'iets vragen') + rij(4, 'stilte', '“zeg niets”');
    // een tweede beller achterin
    u += p('M392 214q0 -30 24 -30q24 0 24 30v26h-48Z', '#c5b2ec', 2) + c(416, 166, 17, '#d99b72', 2) + p('M399 164a17 17 0 0 1 34 0', 'none', 4) + r(374, 236, 86, 9, '#c98a4b', 2);
    // Mark
    u += p('M258 318V252q0 -32 42 -32q42 0 42 32V318Z', '#ff9a5c') + p('M288 220l12 20l12 -20', '#fff', 2) + c(300, 182, 32, '#e8b48c') + p('M268 180q-2 -36 32 -36q34 0 32 36q-8 -20 -32 -20q-24 0 -32 20Z', '#2f2a3a', 2);
    u +=  p('M266 184a34 34 0 0 1 68 0', 'none', 4.5) + r(260, 178, 12, 22, '#0b6573', 2, 5) + p('M266 200q4 14 22 12', 'none', 3) + c(290, 211, 4, '#0b6573', 1.6);
    // zijn bureau
    u += p('M20 318H444V332H20Z', '#c98a4b') + p('M44 332V400M420 332V400', 'none', 6);
    u += r(354, 262, 78, 50, '#9db4bd', 2.4, 4) + `<rect x="360" y="268" width="66" height="38" fill="${s.mee ? '#ff7564' : '#d6f1fb'}"/>` + (s.mee ? `<text x="393" y="284" text-anchor="middle" class="klein">jouw</text><text x="393" y="299" text-anchor="middle" class="klein">scherm</text>` : p('M368 278h34M368 287h48M368 296h26', 'none', 2.4)) + p('M393 312v6', 'none', 6);
    u += buit ? stapels(52, 316, Math.min(buit, 12600)) : '';
    if (s.mail) u += `<g transform="translate(180 296) scale(.8)">${envelop(0, 0, true)}</g>`;
    if (s.pas) u += pas(232, 306, 8);
    u += naam(120, 354, buit ? `buit: ${euro(buit).replace('\u00a0', ' ')}` : 'buit: niets', buit ? '#ffe3de' : '#d9f3e5') + naam(340, 354, s.gehad.includes('aan') || s.gehad.includes('sms') ? 'weet: naam, adres' : 'lijst met namen');
    return u;
  }
  const LUIK = `<rect width="460" height="430" fill="#ffd9d1"/>${r(20, 20, 420, 26, '#e98c76', 2.4, 4)}${Array.from({ length: 11 }, (_, i) => r(32, 46 + i * 31, 396, 31, i % 2 ? '#ffb3a3' : '#ffc4b7', 2)).join('')}${r(190, 377, 80, 14, '#e98c76', 2.4, 4)}${c(230, 190, 62, '#fff')}<text x="230" y="194" text-anchor="middle" dominant-baseline="middle" class="vraagteken">?</text>`;

  /* ---- het scherm vullen ---- */
  const zeg = (t) => t.replace(/\{(\w+)\|([^}]*)\}/g, (_, truc, w) => (sloten.briefje ? `<mark>${w}<small>${{ masker: 'masker', angst: 'bang maken', haast: 'haast maken', haak: 'iets vragen', stilte: '“zeg niets”' }[truc]}</small></mark>` : w));
  const klok = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  let bedrag = 2500;

  function kies(nr, b) { pad.push(b === undefined ? [nr] : [nr, b]); teken(true); }

  function teken(gekozen) {
    const { s, sc, spoor } = speel(); bewaar();
    vak.classList.toggle('over-open', overkant);
    $('thuis').innerHTML = thuis(s, sc);
    $('daar').innerHTML = overkant ? daar(s, sc) : LUIK;
    $('daar-tekst').textContent = overkant ? sc.over : 'Je hoort alleen een stem. Wat gebeurt er intussen aan de andere kant?';
    $('daar-knop').textContent = overkant ? 'Terug naar alleen jouw huis' : 'Kijk aan de andere kant van de lijn';
    $('klok').textContent = s.gehad.includes('week') ? 'Een week later' : klok(s.min);
    $('lijn').textContent = s.aanDeLijn && !sc.einde ? 'In gesprek' : sc.beeld === 'gaat' ? 'Wordt gebeld' : sc.beeld === 'bank' ? 'In gesprek met je bank' : '';
    $('kop').textContent = sc.kop;
    $('gesprek').innerHTML = (s.melding ? `<p class="gevolg">${s.melding}</p>` : '') +
      (sc.mark ? `<blockquote class="zegt"><b>${sc.wie ?? '“Mark van de bank”'}</b><p>${zeg(sc.mark)}</p></blockquote>` : '') +
      (sc.sms ? `<div class="sms"><b>Sms van: ${sc.sms[0]}</b><p>${sc.sms[1]}</p></div>` : '') +
      (sc.site ? `<div class="nepsite"><b>${sc.site[0]}</b><p>${sc.site[1]}</p></div>` : '') + (sc.tekst ?? '');
    const kv = $('keuzes'); kv.replaceChildren();
    if (sc.schuif) {
      const max = sloten.limiet ? 1000 : TOTAAL; bedrag = Math.min(bedrag, max);
      const w = document.createElement('div'); w.className = 'overboeken';
      w.innerHTML = `<label for="bedrag">Hoeveel zet je over? <output>${euro(bedrag)}</output></label><input type="range" id="bedrag" min="50" max="${max}" step="10" value="${bedrag}"><p class="naamcheck"><b>Let op:</b> de naam “Kluisrekening” hoort niet bij dit rekeningnummer.</p>${sloten.limiet ? '<p>Je daglimiet is € 1.000.</p>' : ''}`;
      w.querySelector('input').addEventListener('input', (e) => { bedrag = +e.target.value; w.querySelector('output').textContent = euro(bedrag); });
      kv.append(w);
    }
    sc.keuzes.forEach((k, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'keuze'; b.textContent = k.t; b.addEventListener('click', () => kies(i, k.bedrag ? bedrag : undefined)); kv.append(b); });
    $('waarom').hidden = !sc.uitleg;
    if (sc.uitleg) {
      const [v, h, url, l] = sc.uitleg; $('waarom').open = false;
      $('waarom').innerHTML = `<summary>${v}</summary>${h}<p><a href="${url}"${buiten(url)}>${l}</a></p>`;
    }
    $('spoor').hidden = !spoor.length;
    $('spoor-lijst').replaceChildren(...spoor.map(([, t], i) => { const li = document.createElement('li'); const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', () => { pad.length = i; teken(true); }); li.append(b); return li; }));
    $('terugblik').hidden = !sc.einde;
    if (sc.einde) {
      $('avond').innerHTML = s.log.filter((x, i, l) => l.findIndex((y) => y[1] === x[1]) === i).map(([ok, t, url, l]) => `<li class="${ok ? 'goed' : 'fout'}"><b>${ok ? 'Goed' : 'Fout'}</b><span>${t} <a href="${url}"${buiten(url)}>${l}</a></span></li>`).join('') || '<li class="goed"><b>Goed</b><span>Je nam niet op en keek zelf in je app.</span></li>';
      document.querySelectorAll('[data-bij]').forEach((i) => { i.checked = sloten[i.dataset.bij]; });
    }
    if (gekozen) {
      $('kop').focus({ preventScroll: true });
      const boven = $('scherm').getBoundingClientRect().top;
      if (boven < 0 || boven > innerHeight * 0.6) (innerWidth <= 760 ? vak : $('scherm')).scrollIntoView({ block: 'start' });
    }
  }
  $('daar-knop').addEventListener('click', () => { overkant = !overkant; teken(); if (innerWidth <= 760) vak.scrollIntoView({ block: 'start' }); });
  document.querySelectorAll('[data-bij]').forEach((i) => i.addEventListener('change', () => { klaargezet[i.dataset.bij] = i.checked; }));
  const klaargezet = { ...sloten };
  $('opnieuw').addEventListener('click', () => { sloten = { ...klaargezet }; pad = []; teken(true); });
  teken();
}
