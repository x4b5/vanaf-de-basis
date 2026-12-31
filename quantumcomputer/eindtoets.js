/* De vragen voor de toets onder aan de pagina. Het onderdeel zelf staat in stijl/eindtoets.js, de vorm in stijl/README.md. */
window.EINDTOETS = { pagina: 'quantumcomputer', vragen: [
  { vraag: 'Een quantumcomputer rekent met qubits. Voor elke uitkomst zijn er meerdere paden. Hoe krijg je de goede uitkomst te zien?', naar: 'interferentie',
    goed: ['Door te zorgen dat paden naar foute uitkomsten elkaar wegstrepen', 'Paden kunnen elkaar versterken of uitdoven, net als golven in water. Dat heet interferentie, en daar draait een quantumprogramma om.'],
    fout: [['Door alle uitkomsten na elkaar te proberen en de beste te bewaren', 'Zo werkt een gewone computer. Dan is er geen winst.'], ['Door heel vaak tussendoor te kijken hoe het ervoor staat', 'Kijken verstoort de berekening. Dan strepen de paden elkaar niet meer weg.']] },
  { vraag: 'Vaak hoor je dat een quantumcomputer alle antwoorden tegelijk uitrekent. Wat klopt daar niet aan?', naar: 'toestandsruimte',
    goed: ['Je krijgt bij het meten maar één uitkomst te zien', 'De rest ben je dan kwijt. Het kunstje is om de goede uitkomst vóór het meten heel waarschijnlijk te maken.'],
    fout: [['Een quantumcomputer werkt juist met één mogelijkheid tegelijk', 'Hij beschrijft wel veel mogelijkheden tegelijk. Je kunt ze alleen niet allemaal uitlezen.'], ['Hij rekent ze wel allemaal uit, maar het duurt jaren om ze te lezen', 'Het gaat niet om tijd. Na één meting is de rest verdwenen.']] },
  { vraag: 'Twee deeltjes zijn verstrengeld: hun uitkomsten passen altijd bij elkaar, ook op grote afstand. Kun je daarmee een bericht versturen?', naar: 'verstrengeling',
    goed: ['Nee, want elke kant ziet op zichzelf alleen toeval', 'Pas als je de lijstjes naast elkaar legt, zie je dat ze passen. Daarvoor moet je alsnog gewoon contact hebben.'],
    fout: [['Ja, en zelfs sneller dan het licht', 'Je kunt niet kiezen welke uitkomst er komt. Dus kun je er ook geen boodschap in stoppen.'], ['Nee, want na een paar meter houdt het verband op', 'In Delft bleef het bestaan over 1,3 kilometer. Er zit alleen geen bericht in.']] },
  { vraag: 'Veel beveiliging op internet steunt op een som die gewone computers niet snel kunnen omkeren. Waarom kan een grote quantumcomputer dat wel?', naar: 'shor',
    goed: ['In die som zit een herhaling, en die kan hij snel vinden', 'Wie weet hoe lang de herhaling is, kan het grote getal splitsen. Interferentie laat alleen over wat bij de herhaling past.'],
    fout: [['Hij probeert alle sleutels tegelijk en ziet meteen welke past', 'Blind zoeken levert veel minder op. Het lukt hier omdat er een patroon in de som zit.'], ['Hij rekent gewoon veel sneller dan een gewone computer', 'Elke stap duurt juist langer. Hij heeft er alleen veel minder nodig.']] },
  { vraag: 'Qubits maken fouten, en als je kijkt om ze te controleren, verstoor je de berekening. Hoe kun je een fout toch herstellen?', naar: 'ruis',
    goed: ['Door alleen te vragen of buren bij elkaar passen', 'Je verdeelt de informatie over veel qubits. De controles verraden waar het misging, maar niet wat er is opgeslagen.'],
    fout: [['Door vooraf van elke qubit een reservekopie te maken', 'Een onbekende quantumtoestand kun je niet kopiëren. Dat is een natuurwet.'], ['Door de berekening uit te voeren met zo weinig mogelijk qubits', 'Voor het herstellen zijn er juist veel extra nodig. Die helpen alleen als elke qubit goed genoeg is.']] },
  { vraag: 'Waar is een quantumcomputer straks waarschijnlijk het nuttigst voor?', naar: 'nut',
    goed: ['Voor een paar soorten problemen, zoals rekenen aan moleculen', 'Die volgen zelf de regels van de quantummechanica. Hij helpt alleen als een probleem de juiste structuur heeft.'],
    fout: [['Voor alles, want hij is een snellere versie van je laptop', 'Voor mail, filmpjes en de meeste sommen is hij juist veel langzamer.'], ['Voor niets, want er zal nooit een grote machine komen', 'Dat weet niemand zeker. Onderzoekers verbeteren de machines, en de schattingen van wat er nodig is dalen.']] },
  { vraag: 'Er bestaat nog geen quantumcomputer die de beveiliging van internet kan breken. Waarom wordt die beveiliging nu dan al vervangen?', naar: 'hoe-ver',
    goed: ['Gegevens kunnen nu worden bewaard en later gelezen', 'Wie vandaag iets onderschept, kan wachten tot de machine er is. Een medisch dossier moet dan misschien nog steeds geheim zijn.'],
    fout: [['De huidige beveiliging is al door hackers gebroken', 'Met gewone computers is dat niet gelukt. Het gaat om gegevens die lang geheim moeten blijven.'], ['De nieuwe beveiliging werkt alleen op een quantumcomputer', 'Zij werkt gewoon op je telefoon. Zij is alleen gemaakt om ook een quantumcomputer te weerstaan.']] }
] };
