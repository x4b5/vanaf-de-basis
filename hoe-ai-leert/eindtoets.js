/* De vragen voor de toets onder aan de pagina. Het onderdeel zelf staat in stijl/eindtoets.js, de vorm in stijl/README.md. */
window.EINDTOETS = { pagina: 'hoe-ai-leert', vragen: [
  { vraag: 'Je wilt dat een computer handgeschreven cijfers leest. Waarom schrijf je niet gewoon regels op voor hoe elk cijfer eruitziet?', naar: 'regels',
    goed: ['Niemand kan regels bedenken die op elk handschrift passen', 'Mensen lezen cijfers moeiteloos, maar kunnen niet uitschrijven hoe. Daarom geef je voorbeelden met het goede antwoord erbij.'],
    fout: [['Regels kosten een computer te veel rekentijd', 'Regels zijn juist snel uit te voeren. Het probleem is dat er steeds uitzonderingen zijn.'], ['Een computer kan alleen voorbeelden begrijpen en geen regels', 'Gewone programma’s bestaan uit regels. Bij handschrift werkt dat alleen slecht.']] },
  { vraag: 'Een netwerk leert van voorbeelden. Wat verandert er in het netwerk als het een fout maakt?', naar: 'cel',
    goed: ['De getallen die bepalen hoe zwaar elk stukje inkt telt, schuiven een beetje op', 'Die getallen heten gewichten. Na duizenden kleine verschuivingen herkent het netwerk patronen die niemand heeft ingevoerd.'],
    fout: [['Het slaat het foute voorbeeld op, zodat het dat later kan terugzoeken', 'Het voorbeeld wordt niet bewaard. Alleen de gewichten veranderen een fractie.'], ['Een programmeur past de regels aan', 'Er komt geen mens aan te pas. Een rekenmethode stelt de gewichten bij.']] },
  { vraag: 'Waarom test je een netwerk op cijfers die het bij het oefenen nooit heeft gezien?', naar: 'oefenen',
    goed: ['Anders weet je niet of het iets heeft geleerd of alles uit het hoofd kent', 'Het gaat om nieuwe gevallen. Wie de oefenvragen uit zijn hoofd kent, kan nog steeds zakken voor een ander examen.'],
    fout: [['Omdat de oefencijfers na het leren gewist zijn', 'Je zou ze best opnieuw kunnen gebruiken. Dat zou alleen een te mooi beeld geven.'], ['Omdat nieuwe cijfers makkelijker zijn om te lezen', 'Nieuwe cijfers zijn meestal net iets moeilijker. Daarom zijn ze een eerlijke test.']] },
  { vraag: 'Een netwerk scoort goed op zijn examen, maar leest een Nederlandse 1 met een schuine aanloop als een 9. Hoe komt dat?', naar: 'jouw-1',
    goed: ['In de voorbeelden stonden bijna alleen enen als een losse streep', 'De voorbeelden kwamen uit Amerika. Een goede score geldt alleen voor handschrift dat lijkt op dat van de oefenschrijvers.'],
    fout: [['Het netwerk is te klein om tien verschillende cijfers uit elkaar te houden', 'Het houdt de tien cijfers op het examen goed uit elkaar. Het heeft deze vorm van de 1 alleen bijna nooit gezien.'], ['Nederlanders schrijven de 1 fout', 'De vorm is gewoon anders. Het ligt aan welke voorbeelden er gekozen zijn.']] },
  { vraag: 'Een netwerk kent alle cijfers. Daarna oefent het alleen nog met 5 tot en met 9. Wat gebeurt er?', naar: 'vergeten',
    goed: ['Het wordt slecht in 0 tot en met 4', 'Alle cijfers delen dezelfde gewichten. Die verschuiven naar wat nu werkt. Een paar oude voorbeelden bijmengen helpt al veel.'],
    fout: [['Het wordt beter in 5 tot en met 9 en blijft even goed in de rest', 'Niets houdt de oude kennis op haar plek. Die wordt overschreven.'], ['Er verandert niets, want het kende alle cijfers al', 'De gewichten schuiven bij elk voorbeeld iets op, ook als het netwerk al goed was.']] },
  { vraag: 'Je tekent een hart. Het netwerk zegt: 97 procent zeker dat dit een 0 is. Hoe kan het zo zeker zijn?', naar: 'zeker',
    goed: ['Het kan alleen uit tien cijfers kiezen, en de 0 lijkt er het meest op', 'De tien kansen zijn samen altijd honderd procent. Het netwerk heeft geen antwoord voor: dit is geen cijfer.'],
    fout: [['Het heeft geleerd dat mensen een 0 soms als een hart tekenen', 'Het heeft nooit een hart gezien. Het kiest het cijfer dat er nog het best bij past.'], ['Het percentage is bij elk netwerk zomaar een willekeurig getal', 'Bij gewone cijfers klopt het juist goed. Het verliest zijn betekenis bij iets wat het nooit heeft geoefend.']] },
  { vraag: 'Een taalmodel heeft miljarden gewichten, een netwerk voor cijfers een paar duizend. Wat hebben ze gemeen?', naar: 'groot',
    goed: ['Ze doen een voorspelling en stellen bij als die fout is', 'Het ene voorspelt een cijfer, het andere het volgende stukje tekst. Bij allebei telt van wie de voorbeelden komen.'],
    fout: [['Ze zoeken allebei het goede antwoord op in een database', 'Ze zoeken niets op. Het antwoord komt uit een berekening met de gewichten.'], ['Ze werken allebei met regels die programmeurs hebben opgeschreven', 'De regels ontstaan juist niet met de hand. De gewichten zijn geleerd uit voorbeelden.']] }
] };
