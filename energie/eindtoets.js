/* De vragen voor de toets onder aan de pagina. Het onderdeel zelf staat in stijl/eindtoets.js, de vorm in stijl/README.md. */
window.EINDTOETS = { pagina: 'energie', vragen: [
  { vraag: 'Een kilowattuur stroom om drie uur ’s middags bevat evenveel energie als een kilowattuur om acht uur ’s avonds. Waarom zijn ze toch niet evenveel waard?', naar: 'achter-kop',
    goed: ['Een stroomnet bewaart niets, dus het moment telt', '’s Middags is er veel zonnestroom en weinig vraag, en ’s avonds is dat andersom. Het net kan stroom wel verplaatsen, maar niet bewaren tot later.'],
    fout: [['Een deel van de middagstroom lekt in de kabels weg voordat het avond is', 'Er blijft geen stroom in de kabels zitten. Wat op dit moment wordt gemaakt, moet ook op dit moment worden gebruikt.'], ['Stroom van de zon is van mindere kwaliteit', 'Uit het stopcontact komt altijd dezelfde stroom. Alleen het moment verschilt.']] },
  { vraag: 'In 2021 viel in Texas door de kou veel stroomproductie uit. De mensen in de controlekamer sloten toen met opzet hele wijken af. Waarom?', naar: 'achter-kop',
    goed: ['Om te voorkomen dat het hele net uitviel', 'Er werd meer stroom gevraagd dan gemaakt. Zonder ingrijpen hadden ook de laatste centrales zichzelf uitgeschakeld, en dan zit iedereen zonder.'],
    fout: [['Om de stroom voor een hogere prijs te kunnen verkopen', 'Het ging om minuten en om de veiligheid van het net. Het verbruik moest omlaag tot het weer paste bij wat er werd gemaakt.'], ['Om de kabels te beschermen tegen bevriezen', 'Door de kou vielen centrales uit. Wijken gingen eraf om vraag en aanbod weer gelijk te maken.']] },
  { vraag: 'Je hebt zonnepanelen en stroom over. Vanaf 2027 mag je die niet meer wegstrepen tegen stroom die je later koopt. Wat levert dan het meeste op?', naar: 'wegen', kop: 'De vier routes voor je stroom',
    goed: ['De stroom meteen zelf gebruiken', 'Elke kilowattuur die je zelf gebruikt, hoef je niet te kopen. Kopen kost ongeveer 30 cent, terwijl verkopen maar een paar cent opbrengt.'],
    fout: [['De stroom verkopen aan je energiebedrijf', 'Daar houd je na kosten maar een paar cent aan over. Zelf gebruiken scheelt de volle koopprijs.'], ['De panelen overdag uitzetten', 'Dan levert de stroom helemaal niets op, terwijl je haar ook zelf had kunnen gebruiken.']] },
  { vraag: 'Waarom is de prijs die je voor stroom betaalt zo veel hoger dan wat je krijgt als je zelf stroom verkoopt?', naar: 'achter-kop',
    goed: ['Bij kopen betaal je belasting, bij verkopen gaan er kosten af', 'Bijna de helft van de koopprijs is belasting. Van wat je verkoopt, haalt de leverancier nog kosten af.'],
    fout: [['Zelfgemaakte stroom is zwakker dan stroom uit een centrale', 'De stroom is precies hetzelfde. Het verschil zit in belasting en kosten.'], ['Het energiebedrijf mag voor zonnestroom wettelijk niets betalen', 'Leveranciers betalen er wel voor. Tot 2030 moet dat zelfs minstens de helft zijn van wat de stroom zelf kost.']] },
  { vraag: 'Een huis met zonnepanelen maakt in een jaar evenveel stroom als het gebruikt. Heeft het dan geen stroomnet meer nodig?', naar: 'rekeningen',
    goed: ['Jawel, want in de zomer is er te veel en in de winter te weinig', 'Over een jaar opgeteld klopt het, maar op de meeste uren niet. Op die uren komt of gaat de stroom via het net.'],
    fout: [['Nee, want de panelen dekken het hele verbruik', 'Alleen op papier. ’s Nachts en in december komt er weinig of niets van het dak.'], ['Nee, als er een thuisbatterij bij staat', 'Een thuisbatterij overbrugt een nacht. Voor de winter is hij veel te klein.']] }
] };
