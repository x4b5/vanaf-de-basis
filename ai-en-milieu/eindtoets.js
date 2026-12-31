/* De vragen voor de toets onder aan de pagina. Het onderdeel zelf staat in stijl/eindtoets.js, de vorm in stijl/README.md. */
window.EINDTOETS = { pagina: 'ai-en-milieu', vragen: [
  { vraag: 'Waarom gebruikt een datacenter, een hal vol computers, vaak water?', naar: 'datacenter',
    goed: ['Om warmte af te voeren', 'Alle stroom die een computer gebruikt, wordt warmte. Water dat verdampt, neemt veel van die warmte mee.'],
    fout: [['Om stroom op te wekken voor de computers in de hal', 'De stroom komt van het net of van een centrale. Het water koelt.'], ['Om de computers schoon te houden', 'Het water komt niet bij de computers zelf. Het koelt de lucht in de hal, of de leidingen die de warmte van de computers afvoeren.']] },
  { vraag: 'Vaak lees je dat één vraag aan AI ongeveer 0,3 wattuur stroom kost. Waarom mag je dat getal niet voor alles gebruiken?', naar: 'taken-op-schaal',
    goed: ['Het geldt voor een kort antwoord, en andere taken kosten veel meer', 'Een video, of een programma dat lang zelfstandig doorwerkt, kost honderden keren zoveel.'],
    fout: [['Het getal is bedacht door tegenstanders van AI', 'Het komt onder meer uit metingen van een bedrijf dat zelf AI maakt. Het geldt alleen niet voor elke taak.'], ['Het getal geldt alleen als je telefoon aan de lader ligt', 'Het rekenwerk gebeurt in het datacenter. Je telefoon verstuurt alleen tekst.']] },
  { vraag: 'Iemand stelt AI elke dag tien korte vragen en wil minder CO₂ uitstoten. Wat helpt het meest?', naar: 'jouw-jaar',
    goed: ['Eén vliegreis minder maken', 'Tien korte vragen per dag geven in een jaar nog geen halve kilo CO₂. Een retour Barcelona geeft honderden kilo’s.'],
    fout: [['Helemaal stoppen met AI', 'Dat scheelt minder dan een halve kilo per jaar, op een gemiddelde van 8.500 kilo per Nederlander.'], ['De vragen korter maken', 'Dat scheelt nog minder dan stoppen. Wie zwaar gebruik maakt van AI, bijvoorbeeld voor programmeren, kan er wel iets winnen.']] },
  { vraag: 'AI gebruikt ongeveer een half procent van alle stroom op aarde. Waarom maken mensen zich er dan toch zorgen over?', naar: 'wereld',
    goed: ['Het verbruik groeit heel snel', 'In 2025 kwam er de helft bij. Bijna geen andere bron groeit zo hard, en ook op één plek kan de druk groot zijn.'],
    fout: [['AI stoot nu al meer uit dan alle vliegtuigen', 'Dat klopt niet. AI is nu nog klein vergeleken met vliegen of veeteelt.'], ['Een half procent is meer dan alle huishoudens op aarde samen gebruiken', 'Huishoudens gebruiken veel meer. Het gaat om de snelheid waarmee het aandeel stijgt.']] },
  { vraag: 'Tel je alle vragen aan chatbots op, dan verklaar je maar een deel van de stroom voor AI. Waar gaat de rest heen?', naar: 'gat',
    goed: ['Naar AI waar je minder van merkt, zoals filmpjes en zoekmachines', 'Ook het onderzoek naar nieuwe modellen telt mee. Hoe het precies verdeeld is, maken de bedrijven niet openbaar.'],
    fout: [['Die gaat verloren in de kabels naar het datacenter', 'Daar gaat maar een klein deel verloren. Het meeste gaat naar andere soorten rekenwerk.'], ['Niemand gebruikt die, dus de meting moet wel fout zijn', 'De stroom wordt echt gebruikt. Wij weten alleen niet precies waarvoor.']] },
  { vraag: 'Het watergebruik van alle datacenters is klein vergeleken met dat van de veeteelt. Kan een datacenter dan nergens een waterprobleem geven?', naar: 'plek',
    goed: ['Jawel, in een droog gebied kan één datacenter te veel zijn', 'Water en stroom zijn plaatselijk. Een wereldcijfer zegt weinig over de mensen die ernaast wonen.'],
    fout: [['Nee, want het water verdampt en komt overal weer als regen terug', 'Die regen valt vaak ergens anders. In een droge zomer heb je er ter plekke niets aan.'], ['Nee, want het totaal is te klein om ergens iets te merken', 'Het totaal is klein, maar het gebruik zit op een paar plekken bij elkaar.']] },
  { vraag: 'Wie heeft de meeste invloed op hoeveel AI het milieu belast?', naar: 'wat-telt',
    goed: ['Overheden, bedrijven en grote klanten', 'Zij bepalen waar een datacenter komt, op welke stroom het draait en wat er openbaar wordt. Als burger of klant kun je daar wel op aandringen.'],
    fout: [['Gebruikers, door minder korte vragen te stellen', 'Dat scheelt per persoon bijna niets. De grote keuzes gaan over stroom, plek en regels.'], ['Niemand, want het verbruik ligt technisch vast', 'Het verbruik hangt af van keuzes: welk model, welke stroom en welke koeling.']] }
] };
