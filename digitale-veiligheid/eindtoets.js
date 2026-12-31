/* De vragen voor de toets onder aan de pagina. Het onderdeel zelf staat in stijl/eindtoets.js, de vorm in stijl/README.md. */
window.EINDTOETS = { pagina: 'digitale-veiligheid', vragen: [
  { vraag: 'Je telefoon gaat en op het scherm staat de naam van je bank. Weet je dan dat het je bank is?', naar: 'spel', kop: 'Je bank belt',
    goed: ['Nee, een oplichter kan een ander nummer laten zien', 'Die truc heet spoofing. Hang op en bel zelf, met het nummer dat op je pas staat.'],
    fout: [['Ja, want alleen de bank zelf kan dat nummer gebruiken', 'Het nummer op je scherm is te vervalsen. Het bewijst dus niets.'], ['Ja, als de beller ook je adres en rekeningnummer weet', 'Zulke gegevens komen vaak van een bedrijf waar ze gestolen zijn. Ook dat bewijst niets.']] },
  { vraag: 'Iemand aan de telefoon vraagt je een code voor te lezen die net op je telefoon binnenkwam. Waar is die code voor?', naar: 'spel', kop: 'Je bank belt',
    goed: ['Om binnen te komen in een account van jou', 'De beller heeft bij jouw account op ‘wachtwoord vergeten’ gedrukt. De code komt bij jou, dus moet hij die uit je zien te krijgen.'],
    fout: [['Om te controleren of hij de goede persoon aan de lijn heeft', 'Dat zegt hij, maar daar is de code niet voor. Bij de code staat meestal dat je hem met niemand mag delen.'], ['Om je telefoon tegen een virus te beschermen', 'Een code beschermt alleen zolang jij hem voor jezelf houdt.']] },
  { vraag: 'De beller zegt: zet uw geld nu snel op een kluisrekening van de bank, dan is het veilig. Wat is er aan de hand?', naar: 'spel', kop: 'Je bank belt',
    goed: ['Dit is oplichting, want zo’n rekening bestaat niet', 'Een bank vraagt nooit om geld over te maken naar een veilige rekening. De rekening is van de oplichters.'],
    fout: [['Dit kan kloppen, als er echt iemand op je rekening zit', 'Dan blokkeert de bank zelf je rekening. Jij hoeft daar geen geld voor over te maken.'], ['Dit klopt, maar je moet eerst om een bevestiging per sms vragen', 'Die sms stuurt de oplichter ook. Hang op en bel zelf je bank.']] },
  { vraag: 'Waar worden Nederlanders online vaker het slachtoffer van?', naar: 'eerst',
    goed: ['Van oplichting', 'Ongeveer 10 op de 100 mensen in 2025. Inbraak op een account of computer trof er 6 op de 100. Trucs herkennen levert dus veel op.'],
    fout: [['Van inbraak op hun computer', 'Dat komt voor, maar minder vaak. Meestal wordt iemand overgehaald om zelf iets te doen.'], ['Van virussen die een computer langzaam maken', 'Daar merk je misschien iets van, maar de meeste schade komt door oplichting.']] },
  { vraag: 'Waarom kun je beter een paar gewone beveiligingen combineren dan één heel sterke kiezen?', naar: 'fort',
    goed: ['Elke beveiliging houdt iets anders tegen', 'Een sterk wachtwoord helpt niet als je het op een nepsite invult. Een passkey als tweede slot werkt niet op een nepsite en houdt de dader dan alsnog buiten.'],
    fout: [['Eén sterke beveiliging maakt je telefoon of computer te langzaam', 'Snelheid is de reden niet. Geen enkele maatregel houdt alles tegen.'], ['Met genoeg lagen ben je honderd procent veilig', 'Dat bestaat niet. Lagen maken de kans op schade wel veel kleiner.']] },
  { vraag: 'Criminelen zetten in 2019 de computers van de Universiteit Maastricht op slot, met reservekopieën erbij. Wat leer je daarvan voor thuis?', naar: 'maastricht',
    goed: ['Bewaar een reservekopie los van je computer', 'De kopieën zaten aan hetzelfde netwerk vast en gingen dus mee op slot. Een schijf die je loskoppelt, blijft buiten bereik.'],
    fout: [['Reservekopieën hebben geen zin tegen criminelen', 'Een losse kopie helpt juist wel. Dan hoef je niet te betalen om je bestanden terug te krijgen.'], ['Klik nooit op een link, dan kan er niets gebeuren', 'Iedereen klikt weleens verkeerd. Er waren ook oude software en een gemiste waarschuwing. Meer lagen vangen zo’n vergissing op.']] }
] };
