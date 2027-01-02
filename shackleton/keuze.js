/* Beslissingen: de lezer kiest eerst, daarna staat er wat zij deden en wat er daarna gebeurde. */
(function () {
  'use strict';
  const K = {
    lopen: { zij: [0, 1], o: ['Lopen naar het eiland, met de sloepen op sleden', 'Kamp maken en laten drijven', 'Verspreiden: een snelle groep vooruit'], r: [
      '<b>Dat probeerden ze ook.</b> Reken mee. Het doel lag 557 kilometer weg. Na drie dagen trekken waren ze ongeveer 3 kilometer verder. In dat tempo ben je anderhalf jaar onderweg. Shackleton stopte en zette de tenten op.',
      '<b>Daar kwamen ze op uit, na drie dagen trekken.</b> In die dagen legden ze ongeveer 3 kilometer af van de 557. Intussen dreef het ijs vanzelf naar het noorden, naar open water en dichter bij land. Wachten bracht hen dus sneller vooruit dan lopen, maar het was zwaar om maandenlang vol te houden.',
      '<b>Dat wilde Shackleton beslist niet.</b> Wie de groep splitst, moet later twee groepen redden. Bijna een half jaar hield hij iedereen op één schots. Pas op Elephant Island splitste hij de ploeg wel, toen er niets anders op zat.'],
      na: 'In december wilde hij toch weer lopen. Het werden zeven dagen en 12 kilometer. Timmerman Harry McNish weigerde verder te gaan. De sloepen die hij had opgeknapt, gingen kapot op het ruwe ijs, en volgens hem gold zijn contract niet meer nu het schip weg was. Shackleton las hem het contract voor: hij moest nog steeds bevelen opvolgen. Volgens sommige bronnen dreigde hij ook om hem neer te schieten, andere noemen dat niet. McNish gaf toe. Een paar dagen later gaf hij de mars zelf op.<a class="noot" href="#n-mcnish"></a><a class="noot" href="#n-nzhist"></a>' },
    mee: { zij: [0, 1], o: ['De drie sterkste en vrolijkste mannen', 'De timmerman, die op het ijs een bevel weigerde', 'Frank Wild, zijn rechterhand', 'Een van de artsen'], r: [
      '<b>Deels.</b> Tom Crean smeekte of hij mee mocht en was ijzersterk. Matroos Timothy McCarthy was opgewekt, ook als er een golf in zijn nek liep. John Vincent was sterk en lag slecht in de groep.',
      '<b>Ja, McNish ging mee.</b> Hij kon de boot onderweg repareren. Vaak wordt een tweede reden genoemd, al schreef Shackleton die zelf niet op. Hij nam de lastigste mannen liever zelf mee dan dat hij ze achterliet bij 22 mensen die maandenlang niets konden doen dan wachten.',
      '<b>Nee, Wild moest juist blijven.</b> Op het eiland was hij harder nodig dan in de boot. Iemand moest 22 mannen bij elkaar houden zonder te weten of er ooit hulp kwam. Shackleton gaf hem het volledige bevel.',
      '<b>Nee.</b> Er lagen zieken op het strand. De jongste, Perce Blackborow, had bevroren voeten. Beide artsen bleven.'],
      na: 'In de boot zaten uiteindelijk Shackleton, navigator Frank Worsley, Crean, McNish, McCarthy en Vincent.' },
    landing: { zij: [1], o: ['Om de noordkant heen, naar de walvisvaarders', 'Recht op de lege westkust af'], r: [
      '<b>Dat wilde Worsley.</b> Daar woonden mensen, dus daar was hulp. Eerder die dag had hij gezegd dat hij de plek van de boot niet nauwkeuriger wist dan op 10 zeemijl, bijna 20 kilometer. Een fout naar het noorden betekent dan dat je het eiland mist. De wind waait daar naar het oosten, en de volgende kust is Afrika. Shackleton vond dat te gevaarlijk.',
      '<b>Dat koos Shackleton.</b> Worsley wist hun plek niet nauwkeuriger dan op 10 zeemijl, bijna 20 kilometer. Op het midden van een lang eiland mag je er zoveel naast zitten, langs de punt niet. De prijs was hoog: aan die kant woonde niemand, en de mensen zaten achter de bergen.'],
      na: 'Dit is een goede regel voor elke gok met een grote onzekerheid: richt niet op de mooiste uitkomst, richt op de plek waar een fout je niet de kop kost.' },
    glijden: { zij: [2], o: ['Voorzichtig treden hakken, stap voor stap', 'Terug naar de laatste rots en daar wachten', 'Op het touw gaan zitten en naar beneden glijden'], r: [
      '<b>Daar begonnen ze mee.</b> Na een tijdje rekende Shackleton het uit. Het was bijna donker en ze zaten hoog. In dat tempo zouden ze doodvriezen voor ze beneden waren.',
      '<b>Dat was hun dood geweest.</b> Ze hadden geen tent en geen slaapzak bij zich. Stilzitten op die hoogte betekent bevriezen.',
      '<b>Dat deden ze.</b> Drie mannen achter elkaar op een opgerold touw, benen om de voorste heen, het donker in. Onderaan lag een sneeuwbank. Shackleton schatte later 900 voet in twee of drie minuten, ongeveer 275 meter omlaag. Ze stonden op en gaven elkaar een hand.'],
      na: 'Het liep goed af, maar daarmee was het nog geen veilige keuze. Het was de minst slechte van drie slechte.<a class="noot" href="#n-south10"></a>' }
  };
  document.querySelectorAll('[data-keuze]').forEach(e => {
    const k = K[e.dataset.keuze], uit = document.createElement('div'), kies = document.createElement('div'); kies.className = 'kies'; uit.className = 'uit'; uit.hidden = true; uit.setAttribute('aria-live', 'polite');
    kies.innerHTML = k.o.map((o, i) => `<button type="button" data-i="${i}" aria-pressed="false">${o}</button>`).join('');
    e.append(kies, uit);
    kies.addEventListener('click', v => { const b = v.target.closest('button'); if (!b) return; kies.querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', q === b)); window.Logboek?.zet(e.dataset.keuze, k.o[b.dataset.i], k.zij.includes(+b.dataset.i)); uit.hidden = false; uit.innerHTML = `<p>${k.r[b.dataset.i]}</p><p>${k.na}</p>`; });
  });
})();
