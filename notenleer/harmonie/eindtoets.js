/* De vragen voor de toets onder aan de pagina. Het onderdeel zelf staat in stijl/eindtoets.js, de vorm in stijl/README.md. */
window.EINDTOETS = { pagina: 'notenleer/harmonie', vragen: [
  { vraag: 'Een akkoord is een groep tonen die samen klinkt. Hoe bepaal je of een akkoord als rust klinkt, of als spanning die verder wil?', naar: 'trappen',
    goed: ['Door te kijken welke plek het heeft in de rij akkoorden', 'Hetzelfde akkoord kan in de ene toonsoort rust geven en in de andere spanning. Het hangt af van wat ervoor en erna komt.'],
    fout: [['Door te kijken of het majeur of mineur is', 'Ook een akkoord in majeur kan spanning geven. In C groot wil het akkoord G terug naar C.'], ['Door te tellen hoeveel tonen erin zitten', 'Meer tonen geven kleur, maar de plek in de rij bepaalt de taak.']] },
  { vraag: 'Een pianist speelt eerst het akkoord C en dan F. Hoe klinkt die overgang het soepelst?', naar: 'stemvoering',
    goed: ['Als elke vinger de kortste weg neemt', 'De c zit in beide akkoorden, dus die vinger blijft liggen. De andere twee schuiven één toets op.'],
    fout: [['Als de hele hand in dezelfde vorm opschuift', 'Dan springen alle tonen tegelijk, en hoor je twee losse blokken.'], ['Als alle vingers een andere toets krijgen', 'Een gedeelde toon mag juist blijven liggen. Dat bindt de akkoorden aan elkaar.']] },
  { vraag: 'Het akkoord G7 wil graag naar C. Waar komt die trek vandaan?', naar: 'spanning',
    goed: ['Twee tonen in G7 liggen vlak naast tonen van C', 'De b ligt een halve toon onder c, en de f een halve toon boven e. Ze hoeven maar een klein stapje te doen.'],
    fout: [['G7 heeft meer tonen, en dat klinkt altijd onaf', 'Ook een akkoord met vier tonen kan rustig klinken. Het gaat om de tonen b en f.'], ['G en C hebben geen enkele toon gemeen', 'Ze delen juist de toon g. De trek zit in de tonen die net moeten opschuiven.']] },
  { vraag: 'Jazzmuzikanten vervangen G7 soms door Des7, een akkoord dat ver weg lijkt te liggen. Waarom werkt dat?', naar: 'spanning',
    goed: ['In beide akkoorden zit hetzelfde paar tonen dat voor de spanning zorgt', 'Die twee tonen liggen precies een half octaaf uit elkaar. Daardoor past het paar in twee akkoorden.'],
    fout: [['Des7 en G7 hebben dezelfde laagste toon', 'De laagste toon is juist anders: des in plaats van g. De twee tonen b en f zijn gelijk.'], ['In de jazz mag elk akkoord een ander akkoord vervangen', 'Er is hier een goede reden voor. De spanning blijft, omdat twee tonen gelijk blijven.']] },
  { vraag: 'Een liedje in C groot gebruikt even een akkoord uit c klein, en gaat dan terug. Wat gebeurt er met thuis, de toon waar alles om draait?', naar: 'lenen',
    goed: ['Die blijft C, alleen de kleur wordt even donkerder', 'C groot en c klein hebben hetzelfde thuis. Daarom kun je een akkoord lenen zonder te verhuizen.'],
    fout: [['Die verschuift naar een nieuwe toon', 'Dat heet moduleren: het stuk verhuist dan naar een andere toonsoort. Lenen is maar een bezoek.'], ['Die verdwijnt, zodat het liedje blijft zweven', 'Een geleend akkoord trekt juist terug naar C, met een toon die van bovenaf zakt.']] },
  { vraag: 'Bij negatieve harmonie spiegel je akkoorden rond een punt midden tussen de grondtoon en de kwint, de vijfde toon van de ladder. Wat gebeurt er met een majeurakkoord?', naar: 'negatief',
    goed: ['Het wordt een mineurakkoord', 'Mineur is majeur op zijn kop: de grote en de kleine stap wisselen van plaats.'],
    fout: [['Het wordt vals, omdat de tonen naast de toetsen vallen', 'Alle gespiegelde tonen liggen gewoon op de piano.'], ['Het wordt somber, en daarom heet het negatief', 'Negatief betekent hier hetzelfde als bij een foto: dezelfde vormen, maar omgekeerd.']] },
  { vraag: 'Op papier is een gespiegeld slot even goed als het gewone slot van G7 naar C. Waarom klinkt het voor de meeste mensen toch anders?', naar: 'klopt',
    goed: ['Je oor zoekt de grondtoon altijd onderaan', 'De bas spiegelt dus niet mee. Ook heb je het gewone slot al duizenden keren gehoord.'],
    fout: [['In het gespiegelde slot zit geen spanning meer', 'De spanning blijft, want het paar tonen dat wringt zit er ook in.'], ['De stappen tussen de tonen worden groter', 'Alle stappen blijven even groot. Alleen de richting draait om.']] }
] };
