/* Vragen, plekken in huis, delen van het fort en afvinklijsten. Wordt vóór onderdelen.js geladen. */
/**
 * De tien vragen van de huischeck. `kamer` verwijst naar de plattegrond.
 *
 * - `vraag` is de vraag zelf: kort, één ding. Nooit twee dingen in één vraag.
 * - `hint` legt uit wat we bedoelen, in één zin en zonder link. Hij staat even
 *   groot en even donker als gewone tekst: wie de vraag niet snapt, moet hem
 *   kunnen lezen. Een schermlezer leest hem bij elke keuze voor. Haal er nooit
 *   een andere vraag bij: dan gaat de lezer twijfelen aan zijn eerdere antwoord.
 * - `dicht` zegt in gewone woorden wat een "ja" betekent. Dat staat in de uitslag
 *   onder "Dit heb je al goed", zodat je elk punt terugkoppelt aan je antwoord.
 * - `nakijken` (mag ontbreken) zegt waar je het antwoord ziet. Het staat ingeklapt
 *   onder de hint, als GOV.UK-details: wie twijfelt, klapt het open. Alleen menupaden
 *   die ook in de stappen staan (avond.js, weekend.js); weet je het pad niet zeker,
 *   laat de lezer dan zoeken in Instellingen. Altijd erbij: welk antwoord je dan kiest.
 * - `noot` (mag ontbreken) staat in de uitslag onder de stap: wat je moet weten
 *   voordat je begint. `nootLink` wijst terug naar de vraag als je het al blijkt te hebben.
 * - `groep` zet vragen die bij elkaar horen onder één kopje.
 * - `stap` is de handeling die deze deur dichtdoet. Met `lijst` en `id` is het een
 *   stap uit een afvinklijst (lijsten.js), met een eigen pagina (`STAPPAGINA`).
 *   Zonder lijst is het een link naar een plek op de site.
 *
 * Een regel in `nakijken` mag ook `{ dienst, regels }` zijn: een keuze (maildienst of
 *   toestel) die apart openklapt, zodat je alleen jouw pad ziet. `ook` staat klein in de
 *   keuze zelf: welke adressen er nog meer bij horen, zodat je weet welke je kiest.
 *
 * Het nummer `nr` is ook de sleutel in het laatje (opslag.js): verander het nooit.
 *
 * @typedef {string | { dienst: string, ook?: string, regels: string[] }} Nakijkregel
 * @typedef {{ nr: number, groep: string, kamer: string, kind?: boolean, vraag: string, hint: string, nakijken?: Nakijkregel[], noot?: string, nootLink?: { href: string, tekst: string }, dicht: string, stap: { lijst?: string, id?: string, href?: string, tekst?: string, pagina?: string, vinkje?: { lijst: string, id: string } } }} Vraag
 */
const VRAGEN = [
  {
    nr: 1,
    groep: 'mail',
    kamer: 'voordeur',
    kind: true,
    vraag: 'Heeft je e-mail een eigen wachtwoord, dat je nergens anders gebruikt?',
    hint: 'Met je e-mail kun je bijna overal een nieuw wachtwoord aanvragen.',
    dicht: 'Je e-mail heeft een eigen wachtwoord.',
    stap: { lijst: 'niveau-1', id: 'mail-wachtwoord' },
  },
  {
    nr: 2,
    groep: 'mail',
    kamer: 'sleutelkluis',
    vraag: 'Gebruik je een wachtwoordmanager, een app die je wachtwoorden bewaart?',
    hint: 'Bewaart je telefoon je wachtwoorden als je op ‘bewaren’ tikt, dan telt dat ook.',
    nakijken: [
      'Vraagt je telefoon om je code of gezicht? Dat is normaal. Tik op je toestel.',
      { dienst: 'iPhone', regels: ['Open de app Wachtwoorden, of in Instellingen het kopje Wachtwoorden.'] },
      {
        dienst: 'Android of Samsung',
        regels: ['Open Instellingen en zoek op ‘wachtwoorden’.', 'Zie je meer treffers, zoals Samsung Pass en Google Wachtwoordmanager? Kijk dan in allebei.'],
      },
      'Staan er namen van sites en apps in? Dan kies je Ja. Is alles leeg? Dan kies je Nee.',
    ],
    noot: 'Bewaart je telefoon je wachtwoorden al? Dan heb je er al een. Zet je antwoord dan op Ja. Anders neem je Bitwarden of Proton Pass, allebei gratis.',
    nootLink: { href: '#vraag-2', tekst: 'Terug naar vraag 2' },
    dicht: 'Je gebruikt een wachtwoordmanager.',
    stap: { lijst: 'niveau-1', id: 'wachtwoordmanager' },
  },
  {
    nr: 3,
    groep: 'mail',
    kamer: 'tweede-slot',
    kind: true,
    vraag: 'Zit er een tweede slot op je e-mail?',
    hint: 'Na je wachtwoord vraagt je e-mail dan nog een code, of een tik op Ja in een melding; je gezicht of vinger telt niet.',
    nakijken: [
      'Gaat je mail vanzelf open? Dat is normaal. Het tweede slot zit in je account.',
      'Daar heb je je wachtwoord nodig; weet je dat niet? Kies dan Weet ik niet.',
      'Tik op je maildienst. Die staat na de @ in je adres.',
      {
        dienst: 'Gmail',
        regels: [
          'Open de Gmail-app, tik rechtsboven op je foto en kies je Google-account beheren. Of ga naar myaccount.google.com.',
          'Kies Beveiliging. Staat Verificatie in 2 stappen aan? Dan kies je Ja.',
        ],
      },
      {
        dienst: 'Outlook of Hotmail',
        regels: ['Ga in je browser naar account.microsoft.com en kies Beveiliging.', 'Staat tweestapsverificatie aan? Dan kies je Ja.'],
      },
      {
        dienst: 'iCloud',
        regels: [
          'Open Instellingen op je iPhone en tik bovenaan op je naam.',
          'Tik op Inloggen en beveiliging. Op een oudere iPhone heet dat Wachtwoord en beveiliging.',
          'Staat twee-factor-authenticatie aan? Dan kies je Ja.',
        ],
      },
      {
        dienst: 'KPN of Ziggo',
        ook: 'ook @planet.nl, @hetnet.nl, @home.nl en @casema.nl',
        regels: [
          'Dat zie je in MijnKPN (kpn.com) of Mijn Ziggo (ziggo.nl). Dat is vaak een andere inlog dan je mail.',
          'Heb je nooit zelf een code voor je mail ingesteld? Dan kies je Nee. Dat is niet jouw fout.',
        ],
      },
      {
        dienst: 'Een andere dienst',
        regels: ['Log in op de website van je maildienst. Zoek bij de beveiliging naar ‘tweestapsverificatie’ of ‘2FA’.', 'Staat het aan? Dan kies je Ja.'],
      },
      'Staat het uit? Dan kies je Nee.',
    ],
    dicht: 'Je e-mail heeft een tweede slot.',
    stap: { lijst: 'niveau-1', id: 'mail-tweede-slot' },
  },
  {
    nr: 4,
    groep: 'apparaten',
    kamer: 'onderhoud',
    vraag: 'Werken je telefoon en computer zichzelf bij?',
    hint: 'Updates gaan dan vanzelf, zonder dat jij erop hoeft te tikken.',
    nakijken: [
      'Je verandert nog niets. Tik op je toestel.',
      { dienst: 'iPhone', regels: ['Open Instellingen, dan Algemeen, dan Software-update.', 'Staat Automatische updates aan? Dan is het goed.'] },
      {
        dienst: 'Android',
        regels: [
          'Open Instellingen en zoek op ‘software-update’. Kies die van je telefoon, niet die van Google Play.',
          'Staat automatisch downloaden aan? Bij Samsung heet dat Automatisch downloaden via wifi. Dan is het goed.',
        ],
      },
      {
        dienst: 'Mac',
        regels: [
          'Kies in het Apple-menu linksboven Systeeminstellingen, dan Algemeen, dan Software-update.',
          'Staan de automatische updates aan? Dan is het goed.',
        ],
      },
      {
        dienst: 'Windows',
        regels: [
          'Klik op Start, het Windows-logo onderin beeld. Typ ‘Windows Update’ en open het.',
          'Staat er dat je up-to-date bent, dat je opnieuw moet opstarten of dat er updates klaarstaan? Dan is het goed.',
          'Zie je de knop Updates hervatten? Dan staan ze op pauze: niet goed.',
        ],
      },
      'Goed op elk toestel dat je hebt? Dan kies je Ja.',
    ],
    dicht: 'Je telefoon en computer werken zichzelf bij.',
    stap: { lijst: 'niveau-1', id: 'updates' },
  },
  {
    nr: 5,
    groep: 'apparaten',
    kamer: 'brandkast',
    vraag: 'Heb je een kopie van je foto’s en bestanden op een andere plek?',
    hint: 'Bijvoorbeeld op een losse schijf, of op internet via de back-up van je telefoon.',
    nakijken: [
      'Tik op je toestel.',
      { dienst: 'iPhone', regels: ['Open Instellingen, tik op je naam, dan iCloud, dan iCloud-reservekopie.', 'Staat het aan? Dan is het goed.'] },
      {
        dienst: 'Android of Samsung',
        regels: [
          'Open Instellingen en zoek op ‘back-up’. Meer treffers? Eén die aan staat is genoeg.',
          'Foto’s: open Google Foto’s en tik rechtsboven op je foto of letter. Staat de back-up aan?',
          'Allebei aan? Dan is het goed.',
        ],
      },
      { dienst: 'Windows', regels: ['Typ ‘Bestandsgeschiedenis’ bij Start en open het.', 'Staat het aan? Dan is het goed.'] },
      { dienst: 'Mac', regels: ['Open Systeeminstellingen, dan Algemeen, dan Time Machine.', 'Staat er een reservekopieschijf? Dan is het goed.'] },
      'Goed op elk toestel dat je hebt? Dan kies je Ja.',
    ],
    dicht: 'Je hebt een kopie van je foto’s en bestanden op een andere plek.',
    stap: { lijst: 'niveau-2', id: 'backup' },
  },
  {
    nr: 6,
    groep: 'apparaten',
    kamer: 'tweede-voordeur',
    kind: true,
    vraag: 'Heeft je telefoon een pincode van zes cijfers of meer?',
    hint: 'Dat is de code die je intikt om je telefoon te openen; een patroon tekenen telt niet.',
    nakijken: [
      'Gebruik je je gezicht of vinger? Kijk naar de code die je na het aanzetten intikt.',
      'Zijn dat zes cijfers of meer? Dan kies je Ja.',
      'Teken je een lijn, of zijn het vier cijfers? Dan kies je Nee.',
    ],
    dicht: 'Je telefoon heeft een pincode van zes cijfers of meer.',
    stap: { lijst: 'niveau-1', id: 'pincode' },
  },
  {
    nr: 7,
    groep: 'thuis',
    kamer: 'tuinhek',
    vraag: 'Heb je het wachtwoord van je wifi-kastje ooit veranderd?',
    hint: 'Dat kastje heet een router, en een wachtwoord uit de fabriek is soms makkelijk te raden.',
    dicht: 'Je wifi-kastje heeft een eigen wachtwoord.',
    stap: { lijst: 'niveau-2', id: 'router' },
  },
  {
    nr: 8,
    groep: 'thuis',
    kamer: 'sleutels',
    vraag: 'Kun je nog in je e-mail als je telefoon vandaag kwijtraakt?',
    hint: 'Bijvoorbeeld met herstelcodes op papier, of op een computer waar je e-mail al openstaat.',
    nakijken: [
      'Herstelcodes (of back-upcodes) zijn noodcodes voor je e-mail. Liggen ze thuis op papier? Dan kies je Ja.',
      'Nooit gekregen? Open je mail op je computer of tablet. Zie je je berichten zonder in te loggen? Dan kies je ook Ja.',
      'Geen van beide? Dan kies je Nee.',
    ],
    noot: 'Herstelcodes zijn noodcodes voor je e-mail. Je maakt ze op de website van je maildienst, niet in de Mail-app.',
    dicht: 'Je kunt in je e-mail, ook zonder je telefoon.',
    stap: { lijst: 'niveau-2', id: 'noodcodes' },
  },
  {
    nr: 9,
    groep: 'thuis',
    kamer: 'brievenbus',
    kind: true,
    vraag: 'Heb je thuis een geheim woord afgesproken voor noodgevallen?',
    hint: 'Belt iemand in paniek om geld, dan vraag je eerst naar dat woord.',
    dicht: 'Je hebt thuis een geheim woord afgesproken.',
    stap: { lijst: 'niveau-1', id: 'geheim-woord' },
  },
  {
    nr: 10,
    groep: 'thuis',
    kamer: 'eigendomsakte',
    vraag: 'Weet je wie je belt als je bent opgelicht?',
    hint: 'Bijvoorbeeld het noodnummer van je bank.',
    dicht: 'Je weet wie je belt als je bent opgelicht.',
    // geen stap uit een afvinklijst; het vinkje bewaren we in een eigen laatje (`vinkje`)
    stap: {
      href: 'noodgeval.html#noodkaart-kop',
      tekst: 'Kijk wie je belt als je bent opgelicht',
      pagina: 'Als er toch is ingebroken',
      vinkje: { lijst: 'huischeck', id: 'noodkaart' },
    },
  },
];

/** De kopjes boven de vragen. De vragen staan in deze volgorde, dus elk kopje staat boven een aaneengesloten rij. */
const GROEPEN = [
  { id: 'mail', kop: 'Je e-mail en je wachtwoorden' },
  { id: 'apparaten', kop: 'Je telefoon en je computer' },
  { id: 'thuis', kop: 'Thuis en in noodgevallen' },
];

/** Welke pagina hoort bij welke afvinklijst: daar doe je de stap, één per scherm. */
const STAPPAGINA = {
  'niveau-1': { href: 'een-avond.html', naam: 'Ik heb één avond' },
  'niveau-2': { href: 'een-weekend.html', naam: 'Ik heb een weekend' },
};

/**
 * Het cijfer dat Nederlanders zichzelf gemiddeld geven voor het omgaan met online
 * risico's. Staat met bron in de bronnenlijst (Alert Online 2025, Ipsos I&O).
 */
const LANDELIJK_CIJFER = 6.9;

/**
 * De spiegel: jouw eigen cijfer naast het aantal deuren dat dicht staat.
 * Het gat tussen die twee is waar het om gaat — niet de score zelf.
 * `cijfer` is 1..10 (wat je jezelf gaf), `schaal` is je uitslag omgerekend naar 10.
 */
const SPIEGELS = [
  {
    vanaf: 2,
    kop: 'Je schatte jezelf hoger in dan je uitslag',
    tekst: 'Heel gewoon. Bijna iedereen heeft ergens een tweede slot, en bijna niemand overal.',
    link: 'waarom-saai.html',
    linkTekst: 'Lees waarom dat zo is',
  },
  {
    vanaf: -1,
    kop: 'Je kende jezelf goed',
    tekst: 'Je cijfer en je deuren liggen dicht bij elkaar. De meeste mensen schatten zichzelf te hoog in.',
  },
  {
    vanaf: -10,
    kop: 'Je was strenger voor jezelf dan nodig',
    tekst: 'Je doet meer dan je dacht. Dat is iets waard.',
  },
];

/** Bij welk verschil hoort welke spiegel? `gat` is je cijfer min je uitslag. */
function spiegel(gat) {
  return SPIEGELS.find((s) => gat >= s.vanaf) ?? SPIEGELS[SPIEGELS.length - 1];
}

/**
 * Het oordeel boven je uitslag. Het hangt af van wélke deuren openstaan, niet
 * alleen van hoeveel: wie zijn e-mail nog open heeft, begint bij de basis,
 * ook als de rest dicht is.
 */
const BANDEN = [
  { id: 'basis', kop: 'Begin bij de basis', tekst: 'Een paar belangrijke deuren staan nog open. Begin met de stap hieronder.' },
  { id: 'verder', kop: 'De basis staat', tekst: 'Je belangrijkste deuren zitten dicht. Doe de rest als het jou uitkomt.' },
  { id: 'dicht', kop: 'Je huis zit goed op slot', tekst: 'Alle deuren zitten dicht. Mooi werk.' },
];

/**
 * Welk oordeel past bij deze open deuren?
 * @param {number[]} open de nummers van de vragen met "nee" of "weet ik niet"
 */
function band(open) {
  if (!open.length) return BANDEN[2];
  const basis = open.some((nr) => VRAGEN.find((v) => v.nr === nr)?.stap.lijst === 'niveau-1');
  return basis ? BANDEN[0] : BANDEN[1];
}

/**
 * Alle afvinklijsten van de site. `tijd` in minuten waar de tekst dat noemt.
 * @typedef {{ id: string, stap: string, waarom: string, kamer: string, tijd?: number, gereedschap?: string[] }} LijstItem
 * @typedef {{ titel: string, items: LijstItem[], slot?: boolean }} Lijst
 * @type {Record<string, Lijst>}
 */
const LIJSTEN = {
  'niveau-1': {
    titel: 'Niveau 1: de basis in één avond',
    slot: true,
    items: [
      {
        id: 'mail-wachtwoord',
        stap: 'Geef je e-mail een nieuw, lang wachtwoord',
        waarom: 'Met je e-mail zet je overal je wachtwoord terug, dus die deur gaat als eerste op slot',
        tijd: 5,
        kamer: 'voordeur',
      },
      {
        id: 'mail-tweede-slot',
        stap: 'Zet een tweede slot op je e-mail',
        waarom: 'Wie alleen je wachtwoord heeft, komt er dan nog steeds niet in',
        tijd: 20,
        kamer: 'tweede-slot',
        gereedschap: ['ente', '2fas', 'aegis'],
      },
      {
        id: 'wachtwoordmanager',
        stap: 'Installeer een wachtwoordmanager',
        waarom: 'Die maakt en onthoudt voortaan al je wachtwoorden voor je',
        tijd: 20,
        kamer: 'sleutelkluis',
        gereedschap: ['bitwarden', 'protonpass'],
      },
      { id: 'updates', stap: 'Zet updates op automatisch', waarom: 'Dan worden scheuren in je muren vanzelf gerepareerd', tijd: 10, kamer: 'onderhoud' },
      {
        id: 'pincode',
        stap: 'Geef je telefoon een pincode van zes cijfers of meer',
        waarom: 'Je telefoon is de sleutelbos van je hele huis',
        tijd: 2,
        kamer: 'tweede-voordeur',
      },
      {
        id: 'geheim-woord',
        stap: 'Spreek thuis een geheim woord af',
        waarom: 'Daarmee herken je een nagemaakte stem aan de telefoon',
        tijd: 5,
        kamer: 'brievenbus',
      },
    ],
  },
  'niveau-2': {
    titel: 'Niveau 2: goed op slot in een weekend',
    slot: true,
    items: [
      {
        id: 'accounts-wachtwoord',
        stap: 'Geef je belangrijkste accounts een nieuw wachtwoord',
        waarom: 'Dan opent een gestolen wachtwoord van één site niet ook je bank of DigiD',
        tijd: 60,
        kamer: 'sleutels',
      },
      {
        id: 'accounts-tweede-slot',
        stap: 'Zet op die accounts een tweede slot of een passkey',
        waarom: 'Overal waar je geld of je naam zit, horen twee sloten',
        tijd: 45,
        kamer: 'passkey',
        gereedschap: ['ente', '2fas'],
      },
      {
        id: 'whatsapp-pincode',
        stap: 'Zet in WhatsApp verificatie in twee stappen aan',
        waarom: 'Ontfutselt iemand je sms-code, dan komt hij er zonder jouw pincode nog niet in',
        tijd: 5,
        kamer: 'brievenbus',
      },
      { id: 'noodcodes', stap: 'Schrijf je herstelcodes op papier', waarom: 'Zo kom je toch binnen als je telefoon weg is', tijd: 15, kamer: 'sleutels', telt: false },
      {
        id: 'backup',
        stap: 'Maak twee reservekopieën: op internet en op een losse schijf',
        waarom: 'Gaat er iets kapot of op slot, dan heb je alles nog',
        tijd: 60,
        kamer: 'brandkast',
      },
      {
        id: 'router',
        stap: 'Geef je router een nieuw wachtwoord en werk hem bij',
        waarom: 'De router is het tuinhek: al je internet gaat erdoorheen',
        tijd: 20,
        kamer: 'tuinhek',
      },
      {
        id: 'versleuteling',
        stap: 'Maak je laptop onleesbaar voor een dief',
        waarom: 'Een gestolen laptop is dan alleen nog een stuk metaal',
        tijd: 10,
        kamer: 'tweede-voordeur',
      },
      {
        id: 'app-rechten',
        stap: 'Kijk welke apps bij je camera, microfoon en locatie mogen',
        waarom: 'Niet elke app hoeft door je ramen naar binnen te kijken',
        tijd: 10,
        kamer: 'ramen',
      },
      {
        id: 'ublock',
        stap: 'Zet uBlock Origin in je browser en ruim oude extensies op',
        waarom: 'Dat zijn gordijnen voor je ramen',
        tijd: 10,
        kamer: 'ramen',
        gereedschap: ['ublock', 'firefox'],
      },
      { id: 'sim-pincode', stap: 'Zet een pincode op je simkaart', waarom: 'Dat helpt tegen diefstal van je telefoonnummer', tijd: 5, kamer: 'brievenbus' },
    ],
  },
  'niveau-3': {
    titel: 'Niveau 3: voor wie verder wil',
    slot: true,
    items: [
      {
        id: 'hardwaresleutel',
        stap: 'Neem een echte sleutel als tweede slot',
        waarom: 'Dat is het sterkste tweede slot dat er is',
        kamer: 'passkey',
        gereedschap: ['yubikey'],
      },
      {
        id: 'alias',
        stap: 'Gebruik een apart e-mailadres per webwinkel',
        waarom: 'Lekt een winkel je adres, dan zet je alleen dat adres uit',
        kamer: 'brievenbus',
      },
      {
        id: 'gastnetwerk',
        stap: 'Zet je slimme apparaten op een gastnetwerk',
        waarom: 'Je camera, tv en deurbel staan dan los van je laptop en telefoon',
        kamer: 'kattenluik',
      },
      {
        id: 'vpn',
        stap: 'Gebruik een VPN op de wifi van een ander',
        waarom: 'Nuttig in de trein, in een hotel en in een café, thuis heb je er weinig aan',
        kamer: 'gang',
      },
      { id: 'opruiming', stap: 'Ruim oude accounts en koppelingen op', waarom: 'Wat er niet meer is, kan ook niet lekken', kamer: 'sleutels', telt: false },
      {
        id: 'profielen',
        stap: 'Maak in je browser een profiel voor werk en een voor thuis',
        waarom: 'Dan kijken werk en thuis niet bij elkaar naar binnen',
        kamer: 'ramen',
      },
    ],
  },
  noodpakket: {
    titel: 'Het noodpakket: op papier, op een veilige plek thuis',
    items: [
      { id: 'hoofdwachtwoord', stap: 'Het hoofdwachtwoord van je wachtwoordmanager' },
      { id: 'herstelcodes', stap: 'De herstelcodes van je e-mail en je belangrijkste accounts' },
      { id: 'sim-puk', stap: 'De pincode van je simkaart en de pukcode' },
      { id: 'banknummer', stap: 'Het noodnummer van je bank' },
      { id: 'vertrouwd', stap: 'Eén persoon die je vertrouwt weet waar het ligt' },
    ],
  },
  onderhoudsbeurt: {
    titel: 'De onderhoudsbeurt: twee keer per jaar',
    items: [
      { id: 'backup-loopt', stap: 'Loopt je reservekopie nog? Zet één bestand terug om het te testen' },
      { id: 'noodcodes-kloppen', stap: 'Kloppen je herstelcodes nog?' },
      { id: 'geen-updates', stap: 'Welke apparaten krijgen geen updates meer?' },
      { id: 'datalek', stap: 'Staat je e-mailadres in een nieuw datalek? Kijk op haveibeenpwned.com', gereedschap: ['hibp'] },
    ],
  },
  'eerste-uur': {
    titel: 'Het eerste uur',
    items: [
      {
        id: 'bank',
        stap: 'Gaat het om geld? Bel direct je bank',
        waarom: 'Het noodnummer staat op je pas en in de app. Hoe sneller, hoe groter de kans dat een betaling wordt tegengehouden.',
      },
      {
        id: 'mail-wachtwoord',
        stap: 'Verander het wachtwoord van je e-mail, vanaf een apparaat dat je vertrouwt',
        waarom: 'Daarna dat van het getroffen account.',
      },
      { id: 'uitloggen', stap: 'Log overal uit', waarom: 'Bijna elke dienst heeft een knop "uitloggen op alle apparaten".' },
      {
        id: 'herstelgegevens',
        stap: 'Controleer je herstelgegevens',
        waarom:
          'Staat er een onbekend telefoonnummer of e-mailadres bij je account? Haal het weg. Kijk in je mail ook naar doorstuurregels die je niet zelf hebt gemaakt.',
      },
      { id: 'contacten', stap: 'Waarschuw je contacten', waarom: 'Als er uit jouw naam berichten zijn verstuurd.' },
      { id: 'bewijs', stap: 'Bewaar bewijs', waarom: 'Maak schermafbeeldingen van berichten, nummers en rekeningnummers voordat je iets verwijdert.' },
    ],
  },
  verlies: {
    titel: 'Telefoon of laptop kwijt: het stappenplan',
    items: [
      {
        id: 'vergrendel',
        stap: 'Zoek en vergrendel op afstand',
        waarom:
          'iPhone en Mac: icloud.com/find. Android: google.com/android/find. Windows-laptop: account.microsoft.com/devices. Zet het apparaat in de verloren-modus en laat een telefoonnummer op het scherm zien.',
      },
      { id: 'sim', stap: 'Laat je simkaart blokkeren bij je provider', waarom: 'Zo kan niemand je sms-codes ontvangen of op jouw kosten bellen.' },
      {
        id: 'wachtwoorden',
        stap: 'Verander het wachtwoord van je e-mail',
        waarom: 'Daarna van je wachtwoordmanager en je Apple-, Google- of Microsoft-account.',
      },
      {
        id: 'uitloggen',
        stap: 'Log het apparaat overal uit',
        waarom: 'In je e-mail, WhatsApp, sociale media en je wachtwoordmanager kun je per apparaat de toegang intrekken.',
      },
      {
        id: 'bank',
        stap: 'Bel je bank als je bankapp of betaalpassen in je telefoon-wallet stonden',
        waarom: 'Laat de koppeling met dat toestel verwijderen.',
      },
      {
        id: 'wis',
        stap: 'Wis het apparaat op afstand',
        waarom: 'Als je het niet binnen een dag terug hebt, of meteen als je weet dat het gestolen is. Met een back-up verlies je niets.',
      },
      {
        id: 'aangifte',
        stap: 'Doe aangifte bij diefstal',
        waarom: 'Je hebt het IMEI-nummer (telefoon) of serienummer (laptop) nodig. De politie en je verzekeraar vragen erom.',
      },
      {
        id: 'werk',
        stap: 'Werkapparaat of werkgegevens erop? Meld het direct bij je werkgever',
        waarom: 'Als er persoonsgegevens van anderen op stonden, kan het een datalek zijn waarvoor de termijn van 72 uur geldt.',
      },
    ],
  },
  vooraf: {
    titel: 'Wat je vooraf regelt, want achteraf kan het niet meer',
    items: [
      { id: 'zoek-mijn', stap: 'Zet Zoek mijn (Apple), Vind mijn apparaat (Google) of Mijn apparaat zoeken (Windows) aan' },
      {
        id: 'schijf',
        stap: 'Zet schijfversleuteling aan op je laptop: FileVault op Mac, BitLocker of Apparaatversleuteling op Windows',
        waarom: 'Zonder versleuteling kan iemand de schijf eruit halen en alles lezen, ook als je een wachtwoord op je account hebt.',
      },
      { id: 'pincode', stap: 'Gebruik een pincode van zes cijfers of meer en laat het scherm na korte tijd vanzelf vergrendelen' },
      {
        id: 'gestolen-apparaat',
        stap: 'Zet op iPhone Beveiliging van gestolen apparaten aan',
        waarom: 'Dan kan een dief die je pincode heeft afgekeken je Apple-wachtwoord niet zomaar wijzigen.',
      },
      { id: 'imei', stap: 'Noteer het IMEI- en serienummer en leg ze bij je noodpakket', waarom: 'Het IMEI-nummer vind je door *#06# te bellen.' },
      { id: 'backup', stap: 'Zorg dat je back-up loopt, zodat wissen op afstand geen moeilijke beslissing is' },
    ],
  },
};

/**
 * De tien delen van het fort. Elk deel hoort bij één of meer plekken uit het huis (kamers.js).
 * Een deel "staat" als al zijn kamers dicht zijn; het "wankelt" zodra er één open is.
 */
const FORTDELEN = [
  {
    id: 'poort',
    naam: 'De poort',
    kamers: ['voordeur', 'tweede-voordeur'],
    wat: 'je e-mail en het account van je telefoon, elk met een eigen sterk wachtwoord',
  },
  {
    id: 'sloten',
    naam: 'De twee sloten op de poort',
    kamers: ['tweede-slot', 'passkey'],
    wat: 'een extra code bij het inloggen (tweestapsverificatie), of inloggen met je vinger of gezicht (passkey)',
  },
  { id: 'muur', naam: 'De muur', kamers: ['sleutels'], wat: 'voor elke app en website een ander wachtwoord' },
  { id: 'gracht', naam: 'De gracht', kamers: ['sleutelkluis'], wat: 'een app die al je wachtwoorden veilig onthoudt (wachtwoordmanager)' },
  {
    id: 'brug',
    naam: 'De ophaalbrug',
    kamers: ['brievenbus'],
    wat: 'jij bepaalt wie binnenkomt: een geheim woord met je familie, en een pincode op je simkaart',
  },
  { id: 'toren', naam: 'De torenwacht', kamers: ['onderhoud'], wat: 'je telefoon en computer werken zichzelf bij (automatische updates)' },
  { id: 'luiken', naam: 'De luiken', kamers: ['ramen'], wat: 'een internetprogramma dat niet meekijkt (browser)' },
  { id: 'hek', naam: 'Het hek', kamers: ['tuinhek'], wat: 'het kastje van je wifi (router) met een eigen wachtwoord' },
  { id: 'schat', naam: 'De schatkamer buiten de muur', kamers: ['brandkast'], wat: "een extra kopie van je foto's en papieren, op een andere plek" },
  { id: 'schild', naam: 'Het wapenschild', kamers: ['eigendomsakte'], wat: 'zuinig op je burgerservicenummer (BSN) en je DigiD' },
];

/** Per fortdeel: 'dicht' als alle kamers dicht zijn, 'open' zodra er één open is, anders 'onbekend'. */
function toestandPerDeel(kamerToestand) {
  return Object.fromEntries(
    FORTDELEN.map((d) => {
      const t = d.kamers.map((k) => kamerToestand[k]);
      if (t.includes('open')) return [d.id, 'open'];
      if (t.every((x) => x === 'dicht')) return [d.id, 'dicht'];
      return [d.id, 'onbekend'];
    }),
  );
}

/**
 * De acht treden van de ladder, van zwak naar sterk.
 * `soort`: 'weten' (iets wat je weet, zoals een wachtwoord) of 'hebben' (iets wat je hebt).
 * Eén bron voor de tredepagina, de trede-check en de inhoudsopgave.
 */
const TREDES = [
  { nr: 1, titel: 'Eén wachtwoord voor alles', soort: 'weten' },
  { nr: 2, titel: 'Een ander wachtwoord per site', soort: 'weten' },
  { nr: 3, titel: 'Een wachtwoordmanager', soort: 'weten' },
  { nr: 4, titel: 'Een code per sms', soort: 'weten' },
  { nr: 5, titel: 'Een code uit een app', soort: 'weten' },
  { nr: 6, titel: 'Een passkey', soort: 'hebben' },
  { nr: 7, titel: 'Een sleutel in je hand', soort: 'hebben' },
  { nr: 8, titel: 'Twee sleutels en herstelcodes op papier', soort: 'hebben' },
];

function trede(nr) {
  return TREDES.find((t) => t.nr === Number(nr));
}

/** De veertien plekken in je digitale huis. `anker` is het kopje op plattegrond.html. */
const KAMERS = [
  { id: 'voordeur', anker: 'de-voordeur-je-e-mail', naam: 'De voordeur', wat: 'je e-mail', zin: 'Je e-mail is de belangrijkste deur van je huis.' },
  {
    id: 'tweede-voordeur',
    anker: 'de-tweede-voordeur-het-account-van-je-telefoon-of-computer',
    naam: 'De tweede voordeur',
    wat: 'het account van je telefoon of computer',
    zin: 'Je Apple-, Google- of Microsoft-account is net zo belangrijk als je e-mail.',
  },
  { id: 'sleutels', anker: 'de-sleutels-wachtwoorden', naam: 'De sleutels', wat: 'wachtwoorden', zin: 'Elke deur hoort een eigen sleutel te hebben.' },
  {
    id: 'sleutelkluis',
    anker: 'de-sleutelkluis-de-wachtwoordmanager',
    naam: 'De sleutelkluis',
    wat: 'de wachtwoordmanager',
    zin: 'Een kluis onthoudt al je sleutels, zodat jij dat niet hoeft.',
  },
  {
    id: 'passkey',
    anker: 'de-sleutel-die-niemand-kan-namaken-de-passkey',
    naam: 'De sleutel die niemand kan namaken',
    wat: 'de passkey',
    zin: 'Een passkey is een tweede slot in één handeling: je toestel plus je vinger, gezicht of pincode.',
  },
  {
    id: 'tweede-slot',
    anker: 'het-tweede-slot-tweestapsverificatie',
    naam: 'Het tweede slot',
    wat: 'tweestapsverificatie',
    zin: 'Twee sloten op je deur zijn beter dan één.',
  },
  {
    id: 'ramen',
    anker: 'de-ramen-je-browser',
    naam: 'De ramen',
    wat: 'je browser',
    zin: 'Door een raam kijk je naar buiten, maar anderen kijken ook naar binnen.',
  },
  {
    id: 'brievenbus',
    anker: 'de-brievenbus-e-mail-sms-en-whatsapp',
    naam: 'De brievenbus',
    wat: 'e-mail, sms en WhatsApp',
    zin: 'Iedereen kan iets in je brievenbus stoppen, ook een oplichter.',
  },
  {
    id: 'tuinhek',
    anker: 'tuinhek-en-meterkast-router-en-wifi',
    naam: 'Tuinhek en meterkast',
    wat: 'router en wifi',
    zin: 'Alles wat je huis in en uit gaat, loopt door één kastje.',
  },
  {
    id: 'kattenluik',
    anker: 'de-kattenluikjes-slimme-apparaten',
    naam: 'De kattenluikjes',
    wat: 'slimme apparaten',
    zin: 'Elk apparaat met internet is een klein gat in je muur.',
  },
  {
    id: 'gang',
    anker: 'de-overdekte-gang-de-vpn',
    naam: 'De overdekte gang',
    wat: 'de VPN',
    zin: 'Een VPN zorgt dat niemand onderweg kan meekijken. Meer doet hij niet.',
  },
  {
    id: 'brandkast',
    anker: 'de-brandkast-buiten-de-deur-back-ups',
    naam: 'De brandkast buiten de deur',
    wat: 'back-ups',
    zin: 'Bewaar een kopie van je spullen op een andere plek.',
  },
  { id: 'onderhoud', anker: 'het-onderhoud-updates', naam: 'Het onderhoud', wat: 'updates', zin: 'Een update is de timmerman die scheuren dichtmaakt.' },
  {
    id: 'eigendomsakte',
    anker: 'de-eigendomsakte-je-identiteit',
    naam: 'De eigendomsakte',
    wat: 'je identiteit',
    zin: 'Wie jouw papieren heeft, kan doen alsof hij jou is.',
  },
];
const kamer = (id) => KAMERS.find((k) => k.id === id);
