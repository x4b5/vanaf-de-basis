/* De vragen voor de toets onder aan de pagina. Het onderdeel zelf staat in stijl/eindtoets.js, de vorm in stijl/README.md. */
window.EINDTOETS = { pagina: 'git', vragen: [
  { vraag: 'Je schrijft aan een verslag en slaat elke dag op in hetzelfde bestand. Welk probleem lost Git, een programma voor versiebeheer, op?', naar: 'spel', kop: 'Het verhaal van maandag tot vrijdag',
    goed: ['Je kunt altijd terug naar een eerdere versie', 'Gewoon opslaan vervangt de oude inhoud. Git bewaart elke versie die je vastlegt, terwijl je met één bestand blijft werken.'],
    fout: [['Je bestand wordt automatisch op spelfouten nagekeken', 'Dat doet je tekstprogramma. Git bewaart versies en laat zien wat er veranderd is.'], ['Je kunt niet meer per ongeluk iets weggooien uit het bestand', 'Dat kan nog steeds. Alleen kun je het daarna terughalen, als je het eerder had vastgelegd.']] },
  { vraag: 'Een vastgelegde versie heet in Git een commit. Bij elke commit schrijf je een bericht. Welk bericht helpt later het meest?', naar: 'spel', kop: 'Het verhaal van maandag tot vrijdag',
    goed: ['Suiker terug naar 200 gram, want 250 was te zoet', 'Dit vertelt wat er veranderde en waarom. Als je over een maand zoekt, vind je het meteen.'],
    fout: [['Wijzigingen van dinsdagmiddag', 'Dat het dinsdag was, bewaart Git zelf al. Wat er veranderde, lees je hier niet.'], ['Nieuwe en verbeterde versie van het hele verslag, nu definitief', 'Dat klinkt compleet, maar je weet nog niet wat er anders is. De volgende versie is vaak weer definitief.']] },
  { vraag: 'Je hebt je werk vastgelegd met Git. Dan valt er koffie over je laptop en die is stuk. Ben je alles kwijt?', naar: 'spel', kop: 'Het verhaal van maandag tot vrijdag',
    goed: ['Ja, tenzij je het ook naar een andere plek had gestuurd', 'Vastleggen gebeurt op je eigen laptop. Pas als je het verstuurt, bijvoorbeeld naar GitHub, staat er een tweede exemplaar.'],
    fout: [['Nee, want Git bewaart alles vanzelf op internet', 'Git werkt op je eigen computer. Versturen is een aparte stap, die push heet.'], ['Nee, want oude versies kunnen niet beschadigd raken', 'Ze staan op dezelfde schijf. Gaat die stuk, dan zijn ze ook weg.']] },
  { vraag: 'Jij en een collega veranderen tegelijk hetzelfde bestand, maar allebei een andere regel. Wat doet Git als je het samenvoegt?', naar: 'spel', kop: 'Het verhaal van maandag tot vrijdag',
    goed: ['Het neemt beide veranderingen over', 'Git vergelijkt per regel met de laatste versie die jullie gemeen hadden. Omdat steeds maar één van jullie iets veranderde, valt er niets te kiezen.'],
    fout: [['Het bewaart alleen het werk van wie het laatst klaar was', 'Zo gaat het als je bestanden heen en weer mailt. Git voorkomt dat juist.'], ['Het weigert, want er mag maar één persoon tegelijk aan een bestand werken', 'Dat mag wel. Alleen als jullie dezelfde regel veranderen, moet iemand kiezen.']] },
  { vraag: 'Twee mensen hebben dezelfde zin allebei anders herschreven. Git meldt een conflict. Wat betekent dat?', naar: 'spel', kop: 'Het verhaal van maandag tot vrijdag',
    goed: ['Git vraagt jou welke zin moet blijven', 'Het programma kan niet weten welke zin beter is. Het zet ze allebei neer en er is niets beschadigd.'],
    fout: [['Een van jullie heeft iets fout gedaan', 'Dit hoort bij samenwerken. Jullie werkten toevallig aan dezelfde zin.'], ['Het bestand is beschadigd en je moet terug naar een oude versie', 'Beide zinnen zijn er nog. Je kiest er één, of schrijft een nieuwe.']] },
  { vraag: 'Er stond een wachtwoord in je bestand. Je haalt het weg, legt dat vast en maakt alles openbaar. Is het wachtwoord nu veilig?', naar: 'spel', kop: 'Het verhaal van maandag tot vrijdag',
    goed: ['Nee, het staat nog in de oude versies', 'Wie het project openbaar maakt, deelt ook de hele geschiedenis. Verander daarom het wachtwoord zelf.'],
    fout: [['Ja, want in het bestand staat het niet meer', 'In de nieuwste versie niet, maar oude versies blijven bewaard. Daar is Git voor gemaakt.'], ['Ja, als je er een bericht bij schrijft dat het geheim is', 'Dan wijs je er juist naar. Alleen een nieuw wachtwoord helpt.']] },
  { vraag: 'Bij Pixar wiste iemand per ongeluk bijna de hele film Toy Story 2. De reservekopie bleek mislukt. Wat redde de film?', naar: 'film',
    goed: ['Een volledige kopie op de computer van een medewerker thuis', 'Zij werkte thuis en had alles daar staan. Met Git heeft iedereen die meewerkt vanzelf zo’n volledige kopie.'],
    fout: [['Een programma dat gewiste bestanden terughaalt van de schijf', 'Dat was er niet. Zonder die ene thuiscomputer was het meeste weg geweest.'], ['De reservekopie, die na een weekend zoeken toch bleek te werken', 'Die was niet goed gelukt, en niemand had dat gemerkt. Test dus ook je reservekopie.']] }
] };
