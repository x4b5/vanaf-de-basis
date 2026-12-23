/* Het verhaal: één verslag, van maandag tot vrijdag. Elk moment in MOMENTEN heeft tekst en keuzes.
   Een keuze verandert de stand S en gaat naar een volgend moment. De pagina bewaart van elk moment een kopie,
   zodat je terug kunt: precies wat Git met je verslag doet. Er gaat niets echt naar internet. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const { taart, tafel } = window.Tekening;
  const el = (naam, tekst, klas) => { const e = document.createElement(naam); if (tekst !== undefined) e.textContent = tekst; if (klas) e.className = klas; return e; };
  const veilig = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const kopie = v => JSON.parse(JSON.stringify(v));
  const BEWAAR = 'git-verslag-v1';

  /* ---- het verslag ---- */
  const BASIS = { proef1: '3 appels. Droog.', proef2: '5 appels. Bijna.', proef3: '', appels: 5, suiker: 200, oven: 180, conclusie: 'Meer appels is beter.', wachtwoord: '' };
  const REGELS = [['titel', () => '# De beste appeltaart'], ['proef1', d => d.proef1 && 'Proef 1: ' + d.proef1], ['proef2', d => 'Proef 2: ' + d.proef2], ['proef3', d => d.proef3 && 'Proef 3: ' + d.proef3],
    ['appels', d => `Appels: ${d.appels} stuks`], ['suiker', d => `Suiker: ${d.suiker} gram`], ['oven', d => `Oven: ${d.oven} graden`], ['conclusie', d => 'Conclusie: ' + d.conclusie], ['wachtwoord', d => d.wachtwoord && 'Inlog wedstrijdsite: anna, ' + d.wachtwoord]];
  const regelsVan = d => Object.fromEntries(REGELS.map(([k, f]) => [k, f(d)]).filter(r => r[1]));
  const oordeel = d => d.oven > 210 ? 'Zwarte rand.' : d.oven < 160 ? 'Nog bleek.' : d.suiker > 250 ? 'Veel te zoet.' : d.suiker < 75 ? 'Zuur.' : d.appels < 4 ? 'Te droog.' : d.appels > 7 ? 'Loopt over.' : 'Precies goed.';

  /* ---- gereedschap: krijg je pas als je het nodig hebt ---- */
  const GEREEDSCHAP = {
    commit: ['Commit', 'Een foto van je hele map, met een bericht erbij.', 'Commit changes', 'git add .\ngit commit -m "bericht"', 'je proef 1 kwijt was'],
    herstel: ['Terughalen', 'Zet een oude foto terug. Dat wordt een nieuwe foto, dus er verdwijnt niets.', 'History, boven een bestand', 'git log --oneline\ngit restore --source=nummer .', 'de taart verbrandde'],
    push: ['Push', "Stuurt je nieuwe foto's naar GitHub.", 'Push origin, in GitHub Desktop. In je browser gaat het vanzelf', 'git push', 'er koffie over je laptop ging'],
    clone: ['Clone', 'Haalt een hele map op, met alle foto\'s erbij.', 'Code, en dan Open with GitHub Desktop', 'git clone adres', 'je een nieuwe laptop had'],
    branch: ['Branch en merge', 'Een eigen spoor om op te werken, en daarna weer samenvoegen.', 'main, en dan Create branch', 'git switch -c naam\ngit merge naam', 'Anna en jij elkaars werk wisten'],
    pull: ['Pull', 'Haalt op wat een ander intussen naar GitHub stuurde.', 'Fetch origin en Pull origin, in GitHub Desktop', 'git pull', 'GitHub je foto weigerde'],
    conflict: ['Conflict oplossen', 'Veranderden jullie dezelfde regel, dan kies jij welke blijft.', 'Resolve conflicts', 'git add .\ngit commit', 'jullie allebei de conclusie herschreven'],
    pr: ['Pull request', 'Een voorstel dat je eerst bekijkt en dan pas samenvoegt.', 'Pull requests, New pull request', '', 'je geen fout van een ander wilde overnemen'],
    pages: ['Pages', 'Maakt van je map een website.', 'Settings, Pages', '', 'de jury een link wilde']
  };

  /* ---- de stand ---- */
  const DAG = { maandag: 'ma', dinsdag: 'di', woensdag: 'wo', donderdag: 'do', vrijdag: 'vr' };
  const begin = () => ({ moment: 'schrap', doc: kopie(BASIS), fotos: [], hub: null, anna: null, tak: null, stuk: false, kelder: false, bestanden: [{ naam: 'verslag.md', doc: kopie(BASIS) }], open: 0, kijk: null, kist: [], melding: '', vers: 0, keus: {}, conflict: false });
  // spoor bewaart de stand bij het begin van elk moment
  let S = begin(), spoor = [], plek = 0, vorigDoc = null;

  function maakFoto(bericht, extra = {}) {
    S.fotos.push({ bericht, van: 'jij', doc: kopie(S.doc), ...extra });
    S.vers = 1;
  }
  const push = () => { const oud = S.hub ? S.hub.length : 0; S.hub = kopie(S.fotos); S.vers = Math.max(1, S.hub.length - oud); krijg('push'); };
  const krijg = k => { if (!S.kist.includes(k)) S.kist.push(k); };
  const laatste = () => S.fotos[S.fotos.length - 1];
  const vaag = b => b.trim().length < 9 || /^(aanpass|wijzig|update|versie|test|foto|nieuw)\w*\W*\d*$/i.test(b.trim());
  const lek = () => S.fotos.findIndex(f => f.doc.wachtwoord);

  /* ---- de momenten ----
     tijd, tekst() als html, keuzes() als lijst van { t, code, vol, doe, naar }, paneel(vak) voor iets om in te vullen. */
  const MOMENTEN = {
    schrap: {
      tijd: 'Maandag, 14.00',
      tekst: () => S.keus.schrap
        ? '<p>Weg ermee. Dat leest een stuk beter. Hoe bewaar je het?</p>'
        : '<p>Dit is jullie verslag voor de bakwedstrijd. Vrijdag om 12.00 uur moet het bij de jury liggen.</p><p>Proef 1 was een mislukking. Die hoeft de jury niet te zien.</p>',
      keuzes: () => S.keus.schrap ? [
        { t: 'Opslaan', vol: 1, naar: 'overschreven', doe: () => { S.keus.manier = 'opslaan'; S.bestanden = [{ naam: 'verslag.md', doc: kopie(S.doc) }]; } },
        { t: 'Opslaan als kopie', vol: 1, naar: 'kopieen', doe: () => {
          S.keus.manier = 'kopie';
          const v = d => ({ ...kopie(BASIS), ...d });
          S.bestanden = [{ naam: 'verslag.md', kort: ['verslag', '.md'], doc: v({ suiker: 250, conclusie: '' }) }, { naam: 'verslag_v2.md', kort: ['verslag', '_v2.md'], doc: v({ suiker: 250, conclusie: 'Volgt nog.' }) }, { naam: 'verslag_definitief.md', kort: ['verslag_', 'definitief.md'], doc: v({ proef1: '', conclusie: 'Volgt nog.' }) }, { naam: 'verslag_definitief_echt.md', kort: ['verslag_def', '_echt.md'], doc: kopie(S.doc) }];
          S.open = 3;
        } }
      ] : [{ t: 'Schrap proef 1', vol: 1, doe: () => { S.keus.schrap = 1; S.doc.proef1 = ''; } }]
    },
    overschreven: {
      tijd: 'Maandag, 16.30',
      tekst: () => S.keus.gok
        ? `<p>${S.keus.gok === 3 ? 'Drie. Dat klopt, maar je gokte het.' : `Het waren er drie. In je verslag staat nu ${S.keus.gok}, en niemand die het merkt.`}</p><p>Opslaan gooit de oude tekst weg. Je wilt één bestand houden en toch terug kunnen kijken.</p>`
        : '<p>De jury mailt: <q>Laat ook zien wat er mislukte. Daar leren we het meest van.</q></p><p>Proef 1 moet terug. Maar je hebt over het oude bestand heen opgeslagen. Hoeveel appels zaten er ook alweer in?</p>',
      keuzes: () => S.keus.gok ? [{ t: 'Dit moet anders', vol: 1, naar: 'aan', doe: heel }]
        : [2, 3, 4].map(n => ({ t: `${n} appels`, doe: () => { S.keus.gok = n; S.doc.proef1 = `${n} appels. Droog.`; } }))
    },
    kopieen: {
      tijd: 'Maandag, 16.30',
      tekst: () => '<p>De jury mailt: <q>Laat ook zien wat er mislukte. Daar leren we het meest van.</q></p><p>Proef 1 moet terug. Je hebt inmiddels vier bestanden. Klik ze open. Welk verslag is goed?</p>',
      keuzes: () => [...S.bestanden.map((b, i) => ({ t: b.naam, gedrukt: S.open === i, doe: () => { S.open = i; S.doc = kopie(b.doc); S.keus.gezien = [...new Set([...(S.keus.gezien || [3]), i])]; } })),
        { t: 'Dit bestand is goed', vol: 1, doe: () => {
          const d = S.bestanden[S.open].doc;
          S.keus.fout = 1;
          S.melding = !d.proef1 ? 'Hier staat proef 1 niet in. De jury wil hem juist zien.' : 'Proef 1 staat erin, maar de suiker staat nog op 250 gram. Dat had je verbeterd naar 200, in een ander bestand.';
        } },
        ...(S.keus.fout || (S.keus.gezien || []).length > 3 ? [{ t: 'Geen van vieren. Dit moet anders', naar: 'aan', doe: heel }] : [])]
    },
    aan: {
      tijd: 'Maandag, 17.00',
      tekst: () => S.kelder
        ? '<p>Onder je map zit nu een kelder: een verborgen map met de naam <code>.git</code>. Daar komen je foto\'s te liggen.</p><p>Maak de eerste. Schrijf erbij wat erop staat, voor als je hem ooit terugzoekt.</p>'
        : '<p>Uit je hoofd typ je proef 1 weer over. Nu klopt alles, en dat wil je zo houden.</p><p>Daar is <b>Git</b> voor. Dat is een gratis programma dat foto\'s van je map maakt. Je houdt één bestand, en Git bewaart hoe het eruitzag bij elke foto.</p>',
      keuzes: () => S.kelder ? [] : [{ t: 'Zet Git aan in deze map', code: 'git init', vol: 1, doe: () => { S.kelder = true; } }],
      paneel: vak => { if (S.kelder) berichtVeld(vak, 'Verslag met twee proeven', b => { maakFoto(b); krijg('commit'); ga('proef'); }); },
      bijlage: 'linus'
    },
    proef: {
      tijd: 'Dinsdag, 10.00',
      tekst: () => '<p>Zo\'n foto heet een <b>commit</b>. Ga gerust verder in hetzelfde bestand, de vorige versie ligt veilig.</p><p>Tijd voor proef 3. Draai aan het recept tot je tevreden bent en maak er een foto van.</p>',
      paneel: vak => {
        const d = S.doc, rij = el('div', undefined, 'recept'), D = [['appels', 'Appels', 1, 1, 8, ''], ['suiker', 'Suiker', 25, 0, 300, ' g'], ['oven', 'Oven', 10, 140, 230, '°']];
        for (const [k, naam, stap, min, max, eenheid] of D) {
          const r = el('div', undefined, 'regel'), a = el('button', '−'), w = el('span', d[k] + eenheid), b = el('button', '+');
          a.type = b.type = 'button'; a.ariaLabel = naam + ' minder'; b.ariaLabel = naam + ' meer'; a.id = k + '-min'; b.id = k + '-plus';
          a.disabled = d[k] <= min; b.disabled = d[k] >= max;
          const zet = n => { d[k] += n; d.proef3 = `${d.appels} appels. ${oordeel(d)}`; S.keus.gebakken = 1; teken((n < 0 ? a : b).id); };
          a.addEventListener('click', () => zet(-stap)); b.addEventListener('click', () => zet(stap));
          r.append(el('span', naam), a, w, b); rij.append(r);
        }
        vak.append(rij);
        if (S.keus.gebakken) berichtVeld(vak, `Proef 3 met ${d.appels} appels`, b => { maakFoto(b); ga('plakken'); });
      }
    },
    plakken: {
      tijd: 'Dinsdag, 13.00',
      tekst: () => '<p>Anna appt het wachtwoord van de wedstrijdsite: <code>kruimel42</code>. Ze vraagt of jij het ergens wilt bewaren.</p>',
      keuzes: () => [
        { t: 'Even onderaan het verslag', vol: 1, naar: 'heet', doe: () => { S.doc.wachtwoord = 'kruimel42'; maakFoto('Inlog erbij gezet'); S.keus.geplakt = 1; } },
        { t: 'In mijn wachtwoordkluis', vol: 1, naar: 'heet', doe: () => { S.keus.geplakt = 0; } }]
    },
    heet: {
      tijd: 'Dinsdag, 15.00',
      tekst: () => '<p>Proef 4. Op internet staat dat een heel hete oven een krokante korst geeft.</p>',
      keuzes: () => [{ t: 'Oven op 240 graden, en een foto ervan', vol: 1, naar: 'terug', doe: () => { S.doc.oven = 240; maakFoto('Extra krokant'); } }]
    },
    terug: {
      tijd: 'Dinsdag, 16.00',
      tekst: () => S.keus.hersteld
        ? `<p>De oude instellingen zijn terug. Kijk in de kelder: er is niets weggegooid. Git maakte een nieuwe foto en de verbrande taart ligt er ook nog, voor als de jury ernaar vraagt.</p>${S.keus.vaag ? `<p>Je zocht wel tussen berichten als <q>${veilig(S.keus.vaag)}</q>. Schrijf je op wat je deed, dan vind je het sneller terug.</p>` : ''}`
        : '<p>Verbrand. En hoe stond de oven ook alweer toen het wel lukte?</p><p>Klik een foto aan, dan zie je het verslag van toen. Zet terug wat je wilt hebben.</p>',
      fotolijst: () => !S.keus.hersteld,
      keuzes: () => S.keus.hersteld ? [{ t: 'Verder met het verslag', vol: 1, naar: 'koffie' }] : S.kijk === null ? [] : [{ t: `Zet foto ${S.kijk + 1} terug`, code: `git restore --source=${nummer(S.kijk)} .`, vol: 1, doe: () => {
        const f = S.fotos[S.kijk];
        if (f.doc.oven === 240) { S.melding = 'Dat is de verbrande taart. Kies een eerdere foto.'; return; }
        const v = S.fotos.find(x => vaag(x.bericht)), n = S.kijk + 1;
        S.doc = kopie(f.doc); S.keus.vaag = v ? v.bericht : ''; S.kijk = null; S.keus.hersteld = 1;
        maakFoto(`Terug naar foto ${n}`); krijg('herstel');
      } }]
    },
    koffie: {
      tijd: 'Dinsdag, 21.00',
      tekst: () => S.keus.wijzer
        ? '<p>Het is weer 21.00 uur. De koffie staat naast je laptop en er is nog niets gebeurd.</p><p>Al je foto\'s liggen op één plek. Ze moeten ook ergens anders liggen. <b>GitHub</b> is een website die een kopie van je kelder bewaart. Je maakt er eerst een lege kast voor.</p>'
        : '<p>Alles staat erin. Nog één keer doorlezen, met een kop koffie erbij.</p>',
      paneel: vak => { if (S.keus.wijzer) nieuweKast(vak); },
      keuzes: () => S.keus.wijzer ? [{ t: 'Laat maar, het gaat vast goed', naar: 'ramp', doe: mors }] : [{ t: 'Pak je koffie', vol: 1, naar: 'ramp', doe: mors }]
    },
    ramp: {
      tijd: 'Dinsdag, 21.05',
      tekst: () => `<p>${S.keus.wijzer ? 'Weer.' : 'Oeps.'} Je laptop doet niets meer.</p><p>Je verslag stond erop. De kelder ook, met al je foto's. Git bewaart alles, maar alleen op deze laptop. Je kunt opnieuw beginnen.</p>`,
      keuzes: () => [{ t: 'Draai de klok vijf minuten terug', vol: 1, naar: 'koffie', doe: () => { S.stuk = false; S.keus.wijzer = 1; } }],
      stil: true
    },
    nogeen: {
      tijd: 'Dinsdag, 21.03',
      tekst: () => S.keus.conclusie
        ? '<p>Er ligt een nieuwe foto in je kelder. Kijk ook even naar de kast van GitHub: daar ligt hij nog niet. En je koffie wordt koud.</p>'
        : '<p>Je foto\'s liggen nu ook op GitHub. Opsturen heet <b>push</b>.</p><p>Je krijgt nog een goed idee voor de conclusie.</p>',
      keuzes: () => S.keus.conclusie ? [
        ...(S.hub.length < S.fotos.length ? [{ t: 'Stuur deze foto ook op', code: 'git push', vol: 1, doe: () => { push(); S.melding = 'Nu liggen ze er allebei.'; } }] : []),
        { t: 'Pak je koffie', vol: 1, naar: 'opnieuw', doe: () => { S.keus.kwijt = S.fotos.length - S.hub.length; S.stuk = true; } }
      ] : [{ t: 'Schrijf de conclusie en maak een foto', code: 'git commit', vol: 1, doe: () => { S.keus.conclusie = 1; S.doc.conclusie = conclusie(); maakFoto('Conclusie geschreven'); } }]
    },
    opnieuw: {
      tijd: () => S.stuk ? 'Dinsdag, 21.05' : 'Dinsdag, 23.00',
      tekst: () => S.stuk ? '<p>Koffie. Overal. Maar deze keer staat er een kast op GitHub. Je leent een laptop van de buren.</p>'
        : S.keus.kwijt ? '<p>Je map is terug, met de hele kelder erbij. Alleen je laatste foto ontbreekt. Die had je nog niet opgestuurd, dus de conclusie schrijf je opnieuw.</p>'
          : '<p>Je map is terug, met de hele kelder erbij. Zelfs de foto van drie minuten voor de koffie. Je bent niets kwijt.</p>',
      keuzes: () => S.stuk ? [{ t: 'Haal alles op', code: 'git clone', vol: 1, doe: () => { S.stuk = false; S.fotos = kopie(S.hub); S.doc = kopie(laatste().doc); S.vers = S.fotos.length; krijg('clone'); } }]
        : [{ t: S.keus.kwijt ? 'Schrijf de conclusie, maak een foto en stuur hem op' : 'Naar bed', vol: 1, naar: 'samen', doe: () => { if (S.keus.kwijt) { S.doc.conclusie = conclusie(); maakFoto('Conclusie opnieuw geschreven'); push(); } S.anna = kopie(S.doc); S.keus.oven = S.doc.oven + (S.doc.oven > 200 ? -10 : 10); } }],
      bijlage: () => S.stuk ? '' : 'mijn'
    },
    samen: {
      tijd: 'Woensdag, 10.00',
      tekst: () => S.keus.mail
        ? `<p>${S.keus.mail === 'anna' ? 'De tekst van Anna staat erin. Maar jouw oven staat weer op de oude stand, want Anna had een oudere versie.' : 'Jouw oven staat goed. Maar het werk van Anna is weg.'}</p><p>Twee mensen, één bestand: wie het laatst opslaat, wist de ander.</p>`
        : `<p>Anna helpt mee en heeft jullie map ook opgehaald. Jij zet de oven op ${S.keus.oven} graden. Tegelijk herschrijft Anna proef 2. Dan mailt Anna het hele bestand.</p>`,
      keuzes: () => S.keus.mail ? [{ t: 'Geef Anna een eigen spoor', code: 'git switch -c proef-2', vol: 1, naar: 'spoor', doe: () => {
        S.doc = kopie(laatste().doc); const a = { ...kopie(S.doc), proef2: ANNA2 };
        S.doc.oven = S.keus.oven; maakFoto(`Oven op ${S.keus.oven}`); S.tak = { bericht: 'Proef 2 herschreven', van: 'anna', doc: a }; S.anna = kopie(a);
      } }] : [
        { t: 'Gebruik het bestand van Anna', vol: 1, doe: () => { S.keus.mail = 'anna'; S.doc.proef2 = ANNA2; } },
        { t: 'Houd je eigen bestand', vol: 1, doe: () => { S.keus.mail = 'jij'; S.doc.oven = S.keus.oven; } }]
    },
    spoor: {
      tijd: 'Woensdag, 14.00',
      tekst: () => S.tak
        ? '<p>Een eigen spoor heet een <b>branch</b>. Jij werkt door op het hoofdspoor, <b>main</b>. Anna werkt op een zijspoor en zit je niet in de weg.</p><p>Jullie zijn allebei klaar.</p>'
        : '<p>Allebei erin. Git legde de versies regel voor regel naast elkaar. Jullie veranderden elk een andere regel, dus er viel niets te kiezen.</p>',
      keuzes: () => S.tak ? [{ t: 'Voeg de sporen samen', code: 'git merge proef-2', vol: 1, doe: () => { S.fotos.push({ ...S.tak }); S.doc.proef2 = ANNA2; S.tak = null; maakFoto('Spoor van Anna samengevoegd', { samen: 1 }); S.anna = kopie(S.doc); push(); S.vers = 2; krijg('branch'); } }]
        : [{ t: 'Tot morgen', vol: 1, naar: 'weiger', doe: () => { S.hub.push({ bericht: 'Conclusie van Anna', van: 'anna', doc: { ...kopie(S.doc), conclusie: ANNA3 } }); S.anna = kopie(S.hub[S.hub.length - 1].doc); S.vers = 0; } }],
      bijlage: 'wissel'
    },
    weiger: {
      tijd: 'Donderdag, 11.00',
      tekst: () => S.keus.geweigerd
        ? '<p>GitHub weigert je foto. In de kast ligt er een van Anna die jij nog niet hebt. Zou GitHub de jouwe gewoon aannemen, dan was die van Anna weg.</p><p>Haal dus eerst op wat er al ligt.</p>'
        : '<p>Je scherpt de conclusie aan. Klaar om op te sturen.</p>',
      keuzes: () => S.keus.geweigerd ? [{ t: 'Haal op wat Anna deed', code: 'git pull', vol: 1, naar: 'botsing', doe: () => { S.conflict = true; krijg('pull'); } }]
        : [{ t: 'Maak een foto en stuur hem op', code: 'git push', vol: 1, doe: () => { S.doc.conclusie = MIJN3(); maakFoto('Conclusie aangescherpt'); S.keus.geweigerd = 1; } }]
    },
    botsing: {
      tijd: 'Donderdag, 11.05',
      tekst: () => S.conflict
        ? '<p>Jullie hebben allebei de conclusie herschreven. Git kan niet weten welke de goede is, dus zet hij ze allebei in je verslag, met streepjes en pijltjes ertussen. Dat heet een <b>conflict</b>. Er is niets stuk: jij moet kiezen.</p>'
        : '<p>Opgelost. Jouw keuze ligt als nieuwe foto in de kelder, en op GitHub. De andere conclusie kun je altijd nog terugvinden.</p>',
      paneel: vak => {
        if (!S.conflict) return;
        const f = el('form', undefined, 'veldrij'), l = el('label', 'Of schrijf zelf een conclusie'), i = el('input'), b = el('button', 'Gebruik deze');
        i.type = 'text'; i.id = 'eigen'; i.maxLength = 70; i.autocomplete = 'off'; l.htmlFor = 'eigen'; b.className = 'vol';
        f.append(l, i, b);
        f.addEventListener('submit', e => { e.preventDefault(); if (!i.value.trim()) { S.melding = 'Een lege conclusie is ook een keuze, maar de jury vindt er iets van. Schrijf er een.'; return teken('eigen'); } losOp(i.value.trim()); teken(); });
        vak.append(f);
      },
      keuzes: () => S.conflict ? [
        { t: 'Houd die van jou', vol: 1, doe: () => losOp(MIJN3()) }, { t: 'Houd die van Anna', vol: 1, doe: () => losOp(ANNA3) },
        { t: 'Laat het zo staan en stuur het op', doe: () => { S.melding = 'Dan leest de jury straks <<<<<<< en >>>>>>> in je verslag. Kies er eerst een.'; } }]
        : [{ t: 'Verder', vol: 1, naar: 'voorstel', doe: () => { S.vers = 0; } }]
    },
    voorstel: {
      tijd: 'Donderdag, 20.00',
      tekst: () => '<p>Anna wil nog een paar puntjes op de i zetten. Zomaar in het verslag schrijven doen jullie niet meer. Anna stuurt eerst een voorstel, een <b>pull request</b>. Alleen de regels die anders zijn, staan erin.</p><p>Neem je het over? Klik op een regel om er iets over te zeggen.</p>',
      paneel: voorstel
    },
    tweeduizend: {
      tijd: 'Donderdag, 20.10',
      tekst: () => '<p>Je zei snel ja. In het verslag staat nu 2.000 gram suiker. Een nul te veel, en je zag hem niet.</p><p>Gelukkig ligt er een foto van tien minuten geleden.</p>',
      keuzes: () => [{ t: 'Draai het voorstel terug', code: 'git revert -m 1 HEAD', vol: 1, naar: 'online', doe: () => { S.doc.suiker = S.keus.suiker; maakFoto('Suiker weer goed'); push(); S.anna = kopie(S.doc); } }]
    },
    online: {
      tijd: 'Vrijdag, 11.40',
      tekst: () => '<p>De jury mailt: <q>Geen bijlagen alstublieft. Stuur een link.</q> Je hebt nog twintig minuten.</p><p>GitHub kan van je map een website maken. Dat heet <b>Pages</b>. Dit scherm vind je bij Settings.</p>',
      paneel: pagesScherm,
      keuzes: () => S.doc.wachtwoord ? [{ t: 'Haal eerst de inlog uit het verslag', code: 'git commit', doe: () => { S.doc.wachtwoord = ''; maakFoto('Inlog weggehaald'); push(); S.keus.gewist = 1; S.melding = 'De regel staat niet meer in je verslag.'; } }] : []
    },
    inbraak: {
      tijd: 'Vrijdag, 11.48',
      tekst: () => S.keus.gevonden
        ? `<p>Daar staat het: foto ${lek() + 1}. ${S.doc.wachtwoord ? 'En in je verslag van nu staat het ook nog.' : 'In je verslag is de regel weg, maar in de kelder niet.'} Maak je een map openbaar, dan is de hele kelder openbaar.</p><p>Wat doe je?</p>`
        : `<p>Een mail van de wedstrijdsite: iemand anders is net ingelogd op jullie account. ${S.doc.wachtwoord ? '' : 'Maar het wachtwoord staat toch niet meer in het verslag?'}</p><p>Hoe komt een vreemde daaraan? Kijk eens in je foto's.</p>`,
      fotolijst: () => !S.keus.gevonden,
      naKijk: () => { if (S.fotos[S.kijk].doc.wachtwoord) { S.kijk = lek(); S.keus.gevonden = 1; } else S.melding = `Foto ${S.kijk + 1} is schoon. Kijk verder.`; },
      keuzes: () => S.keus.gevonden ? [
        !S.doc.wachtwoord ? { t: `Gooi foto ${lek() + 1} weg`, doe: () => { S.melding = 'Dat kan, maar het is een heel karwei. En wie je map al heeft gekopieerd, heeft die foto nog.'; } } : { t: 'Haal de regel weg en maak een nieuwe foto', doe: () => { S.melding = `Dan staat hij niet in de nieuwe foto. In foto ${lek() + 1} nog wel.`; } },
        { t: 'Zet de map weer op Private', doe: () => { S.melding = 'Wie hem al heeft gekopieerd, houdt hem. En de jury kan er dan niet meer bij.'; } },
        { t: 'Verander het wachtwoord', naar: 'klaar', doe: () => { S.kijk = null; S.doc.wachtwoord = ''; if (laatste().doc.wachtwoord) { maakFoto('Inlog weggehaald'); push(); } S.keus.veilig = 1; } }] : []
    },
    klaar: {
      tijd: 'Vrijdag, 11.58',
      tekst: () => `<p>${S.keus.veilig ? 'Het oude wachtwoord werkt nergens meer. Laat vreemden het maar lezen. ' : 'Iedereen kan nu ook je oude foto\'s bekijken. Er staat niets geheims in. '}De link is verstuurd, met twee minuten over.</p><p>Je hebt één bestand. En ${S.fotos.length} foto's van hoe het zo geworden is.</p>`,
      keuzes: () => [{ t: 'Bekijk wat je nu kunt', vol: 1, doe: () => { $('kist').scrollIntoView({ behavior: 'smooth' }); } }, { t: 'Opnieuw, met andere keuzes', doe: herstart }],
      stil: true
    }
  };
  const ANNA2 = '5 appels. Rand goed, midden nog zacht.', ANNA3 = 'Bak hem de dag ervoor, dan smaakt hij beter.';
  const conclusie = () => `Met ${S.doc.appels} appels lukt het.`;
  const MIJN3 = () => `${S.doc.appels} appels en ${S.doc.oven} graden. Klaar.`;
  function mors() { S.stuk = true; }
  function heel() { S.doc = kopie(BASIS); S.bestanden = [{ naam: 'verslag.md', doc: kopie(BASIS) }]; S.open = 0; }
  function losOp(tekst) {
    S.fotos.push(kopie(S.hub[S.hub.length - 1]));
    S.melding = ''; S.conflict = false; S.doc.conclusie = tekst;
    maakFoto('Conclusies samengevoegd', { samen: 1 }); push(); S.anna = kopie(S.doc); S.vers = 2; krijg('conflict');
  }
  // een nepnummer dat vast bij een foto hoort
  const nummer = i => [...S.fotos[i].bericht].reduce((h, t) => (h * 31 + t.codePointAt(0)) >>> 0, i * 7919 + 17).toString(16).padStart(7, '0').slice(0, 7);

  /* ---- dingen om in te vullen ---- */
  function berichtVeld(vak, voorstel, klaar) {
    const f = el('form', undefined, 'veldrij'), l = el('label', 'Wat staat er op de foto?'), i = el('input'), b = el('button', 'Maak de foto', 'vol');
    i.type = 'text'; i.id = 'bericht'; i.maxLength = 50; i.autocomplete = 'off'; i.placeholder = 'bijvoorbeeld: ' + voorstel; l.htmlFor = 'bericht';
    b.append(el('code', 'git commit'));
    f.append(l, i, b);
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (!i.value.trim()) { S.melding = 'Zonder bericht maakt Git geen foto. Schrijf op wat je deed.'; return teken('bericht'); }
      klaar(i.value.trim());
    });
    vak.append(f);
  }
  // een nagetekend GitHub-scherm; de knoppen heten zoals op GitHub zelf
  function venster(vak, adres, inhoud) {
    const v = el('div', undefined, 'venster'), balk = el('p', undefined, 'balk');
    balk.append(el('i'), el('i'), el('i'), el('span', adres));
    const i = el('div', undefined, 'inhoud'); i.innerHTML = inhoud;
    v.append(balk, i); vak.append(v);
    return i;
  }
  const streepjes = t => t.trim().replace(/\s+/g, '-').replace(/[^\p{L}\p{N}._-]/gu, '');
  function nieuweKast(vak) {
    const i = venster(vak, 'github.com/new', `<p class="t">Create a new repository</p><label for="k-naam">Repository name</label><input type="text" id="k-naam" maxlength="30" autocomplete="off" spellcheck="false" value="bakwedstrijd">
      <div class="rij"><label><input type="radio" name="zicht" value="Public">Public</label><label><input type="radio" name="zicht" value="Private" checked>Private</label></div><div><button type="button" class="vol" id="k-maak">Create repository</button></div>`);
    i.querySelector('#k-maak').addEventListener('click', () => {
      const naam = streepjes(i.querySelector('#k-naam').value);
      if (!naam) { S.melding = 'Een kast zonder naam vindt niemand terug.'; return teken('k-naam'); }
      S.keus.naam = naam; S.keus.zicht = i.querySelector('input[name=zicht]:checked').value;
      push(); ga('nogeen');
    });
  }
  function pagesScherm(vak) {
    const i = venster(vak, `${S.keus.naam} / Settings`, `<label for="p-zicht">Visibility</label><select id="p-zicht"><option>Private</option><option>Public</option></select>
      <label for="p-bron">Pages: Source</label><select id="p-bron"><option value="">GitHub Actions</option><option value="1">Deploy from a branch</option></select><label for="p-tak">Branch</label><div class="rij"><select id="p-tak"><option value="">None</option><option>main</option></select><button type="button" class="vol" id="p-save">Save</button></div>`);
    const q = id => i.querySelector('#' + id);
    q('p-zicht').value = S.keus.zicht; q('p-bron').value = S.keus.bron || ''; q('p-tak').value = S.keus.bronTak || '';
    i.addEventListener('change', () => { S.keus.zicht = q('p-zicht').value; S.keus.bron = q('p-bron').value; S.keus.bronTak = q('p-tak').value; S.melding = ''; $('melding').hidden = true; bewaar(); });
    q('p-save').addEventListener('click', () => {
      S.melding = !S.keus.bron ? 'GitHub Actions is voor sites die eerst nog gebouwd moeten worden. Jij hebt gewoon een bestand. Kies Deploy from a branch.'
        : !S.keus.bronTak ? 'None betekent: geen site. Welk spoor moet online?'
          : S.keus.zicht !== 'Public' ? 'Je map is Private. Met een gratis account werkt Pages alleen als hij Public is.' : '';
      if (S.melding) return teken('p-save');
      S.keus.live = 1; krijg('pages');
      ga(lek() < 0 ? 'klaar' : 'inbraak');
    });
  }
  function voorstel(vak) {
    const d = S.doc, fout = !S.keus.opgemerkt;
    const REGEL = [['proef1', 'Proef 1: ' + d.proef1, 'Proef 1: 3 appels. Droog, ook na een uur.'], ['suiker', `Suiker: ${d.suiker} gram`, `Suiker: ${fout ? 2000 : d.suiker + 10} gram`], ['conclusie', 'Conclusie: ' + d.conclusie, 'Conclusie: ' + d.conclusie + ' Lauw serveren.']];
    const i = venster(vak, `${S.keus.naam} / Pull requests`, '<p class="t">Puntjes op de i</p><div class="blad"></div><div><button type="button" class="vol" id="v-merge"></button></div>');
    for (const [k, oud, nieuw] of REGEL) {
      const b = el('button', undefined, 'diff'); b.type = 'button';
      b.append(el('span', oud, 'min'), el('span', nieuw, 'plus'));
      b.addEventListener('click', () => {
        S.keus.bevestig = 0;
        if (k === 'suiker' && fout) { S.keus.opgemerkt = 1; S.melding = `Je schrijft erbij: twee kilo suiker? Anna schrikt en verbetert het. Het voorstel werkt zichzelf bij: het wordt ${d.suiker + 10} gram.`; }
        else S.melding = 'Aan deze regel is niets mis.';
        teken('v-merge');
      });
      i.querySelector('.blad').append(b);
    }
    const m = i.querySelector('#v-merge');
    m.textContent = S.keus.bevestig ? 'Confirm merge' : 'Merge pull request';
    m.addEventListener('click', () => {
      if (!S.keus.bevestig) { S.keus.bevestig = 1; S.melding = 'GitHub vraagt het nog een keer. Heb je alles gelezen?'; return teken('v-merge'); }
      S.keus.suiker = d.suiker + 10;
      d.proef1 = '3 appels. Droog, ook na een uur.'; d.suiker = fout ? 2000 : d.suiker + 10; d.conclusie += ' Lauw serveren.';
      maakFoto('Puntjes op de i', { van: 'anna' }); push(); S.anna = kopie(d); krijg('pr');
      ga(fout ? 'tweeduizend' : 'online');
    });
  }

  /* ---- het toneel ---- */
  const tijdVan = s => { const t = MOMENTEN[s.moment].tijd; if (typeof t === 'string') return t; const oud = S; S = s; const r = t(); S = oud; return r; };
  function tekenTafel() {
    const beeld = f => ({ ...f.doc, van: f.van, samen: f.samen }), toon = S.kijk === null ? S.doc : S.fotos[S.kijk].doc;
    tafel($('tafel'), { dag: DAG[tijdVan(S).split(',')[0].toLowerCase()], taart: toon, stuk: S.stuk, koffie: ['koffie', 'nogeen'].includes(S.moment), bestanden: S.bestanden, open: S.moment === 'kopieen' ? S.open : -1, kelder: S.kelder,
      fotos: S.fotos.map(beeld), tak: S.tak && beeld(S.tak), hub: S.hub && S.hub.map(beeld), anna: S.anna, kijk: S.kijk, vers: S.vers });
  }
  function tekenVerslag() {
    const oud = S.kijk !== null, d = S.stuk ? null : oud ? S.fotos[S.kijk].doc : S.doc, nu = d ? regelsVan(d) : {}, lijst = $('verslag-regels');
    $('verslag-naam').textContent = S.stuk ? 'verslag.md is weg' : oud ? `verslag.md op foto ${S.kijk + 1}` : S.moment === 'kopieen' ? S.bestanden[S.open].naam : 'verslag.md';
    $('verslag').classList.toggle('oud', oud); $('verslag').classList.toggle('leeg', S.stuk);
    const rijen = [];
    for (const [k] of REGELS) {
      if (k === 'conclusie' && S.conflict && d) {
        for (const [t, klas] of [['<<<<<<< jij', 'merk'], ['Conclusie: ' + d.conclusie, 'jij'], ['=======', 'merk'], ['Conclusie: ' + ANNA3, 'anna'], ['>>>>>>> anna', 'merk']]) rijen.push(el('li', t, klas));
      } else if (nu[k]) rijen.push(el('li', nu[k], vorigDoc && vorigDoc[k] !== nu[k] ? 'nieuw' : ''));
      else if (d && vorigDoc?.[k]) { const li = el('li', undefined, 'weg'); li.append(el('del', vorigDoc[k])); rijen.push(li); }
    }
    lijst.replaceChildren(...rijen);
    if (d) vorigDoc = nu;
  }
  function doeKeuze(k) {
    S.melding = ''; S.vers = 0;
    const hier = S.moment;
    k.doe?.();
    if (k.naar) ga(k.naar); else if (S.moment === hier) teken();
  }
  function teken(focus) {
    const M = MOMENTEN[S.moment];
    $('tijd').textContent = tijdVan(S);
    $('tekst').innerHTML = M.tekst();
    $('melding').textContent = S.melding; $('melding').hidden = !S.melding;
    const paneel = $('paneel'); paneel.replaceChildren();
    if (M.fotolijst?.()) {
      const ol = el('ol', undefined, 'fotos');
      S.fotos.forEach((f, i) => {
        const li = el('li'), b = el('button'); b.type = 'button'; b.id = 'foto-' + i; b.setAttribute('aria-pressed', String(S.kijk === i));
        b.innerHTML = `<svg viewBox="0 0 200 130" aria-hidden="true">${taart(f.doc, 0.3)}</svg>`; b.append(el('b', i + 1), el('span', f.bericht));
        b.addEventListener('click', () => kijk(i)); li.append(b); ol.append(li);
      });
      paneel.append(ol);
    }
    M.paneel?.(paneel);
    $('keuzes').replaceChildren(...(M.keuzes?.() || []).map((k, i) => {
      const b = el('button', k.t, k.vol ? 'vol' : ''); b.type = 'button'; b.id = 'keus-' + i;
      if (k.code) b.append(el('code', k.code));
      if (k.gedrukt !== undefined) b.setAttribute('aria-pressed', String(k.gedrukt));
      b.addEventListener('click', () => doeKeuze(k));
      return b;
    }));
    const soort = typeof M.bijlage === 'function' ? M.bijlage() : M.bijlage;
    document.querySelectorAll('[data-bijlage]').forEach(b => { b.hidden = b.dataset.bijlage !== soort; });
    tekenVerslag(); tekenTafel(); tekenKist(); tekenSpoor();
    if (focus) $(focus)?.focus({ preventScroll: true });
    bewaar();
  }
  function kijk(i) {
    S.melding = ''; S.vers = 0; S.kijk = S.kijk === i ? null : i;
    if (S.kijk !== null) MOMENTEN[S.moment].naKijk?.();
    teken('foto-' + i);
  }
  function ga(naar) {
    spoor.length = plek + 1;
    S.moment = naar; S.melding = ''; S.kijk = null;
    spoor.push(kopie(S)); plek++;
    teken();
    // op een telefoon staat de knop ver onder de tekening: terug naar boven
    const top = $('spel').getBoundingClientRect().top;
    if (top < -40) window.scrollTo({ top: scrollY + top - 8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    $('tijd').focus({ preventScroll: true });
  }
  function tekenKist() {
    $('kist').hidden = !S.kist.length;
    $('kist-lijst').replaceChildren(...S.kist.map(k => {
      const [naam, zin, knop, code, toen] = GEREEDSCHAP[k], li = el('li');
      li.append(el('h3', naam), el('p', zin), el('p', `Nodig toen ${toen}.`, 'toen'));
      const dl = el('dl'); dl.append(el('dt', 'Knop'), el('dd', knop));
      if (code) { const dd = el('dd'); dd.append(el('code', code)); dl.append(el('dt', 'Opdracht'), dd); }
      li.append(dl);
      return li;
    }));
    document.querySelectorAll('.na-afloop').forEach(e => { e.hidden = S.moment !== 'klaar'; });
    $('site').hidden = S.moment !== 'klaar';
    if (S.moment === 'klaar') { $('site-adres').textContent = `jouwnaam.github.io/${S.keus.naam}/verslag.html`; $('site-taart').innerHTML = taart(S.doc, 0.9); $('site-tekst').replaceChildren(...Object.values(regelsVan(S.doc)).map((r, i) => el(i ? 'p' : 'h3', r.replace(/^# /, '')))); }
  }
  function tekenSpoor() {
    $('spoor').hidden = spoor.length < 2;
    $('spoor-lijst').replaceChildren(...spoor.map((s, i) => {
      const li = el('li'), b = el('button', tijdVan(s).replace(/^(..)\S*, /, (_, d) => d.toLowerCase() + ' ')); b.type = 'button';
      if (i === plek) b.setAttribute('aria-current', 'step');
      b.addEventListener('click', () => { plek = i; S = kopie(spoor[i]); S.vers = 0; vorigDoc = null; teken(); });
      li.append(b); return li;
    }));
    const nu = $('spoor-lijst').children[plek]; if (nu) $('spoor-lijst').scrollLeft = nu.offsetLeft - $('spoor-lijst').clientWidth / 2;
  }
  function herstart() { S = begin(); spoor = [kopie(S)]; plek = 0; vorigDoc = null; teken(); $('spel').scrollIntoView(); }
  // onthoud waar de lezer was; zonder opslag werkt alles ook
  function bewaar() { try { localStorage.setItem(BEWAAR, JSON.stringify({ spoor, plek, nu: S })); } catch { /* geen opslag */ } }
  function haalOp() {
    try { const b = JSON.parse(localStorage.getItem(BEWAAR)); if (b && b.spoor.every(s => MOMENTEN[s.moment]) && b.spoor[b.plek] && MOMENTEN[b.nu?.moment]) { spoor = b.spoor; plek = b.plek; S = b.nu; return; } } catch { /* begin gewoon vooraan */ }
    spoor = [kopie(S)];
  }

  $('tafel').addEventListener('click', e => {
    const f = e.target.closest('[data-foto]'), b = e.target.closest('[data-bestand]');
    if (f && MOMENTEN[S.moment].fotolijst?.()) kijk(Number(f.dataset.foto));
    if (b && S.moment === 'kopieen') doeKeuze(MOMENTEN.kopieen.keuzes()[Number(b.dataset.bestand)]);
  });
  $('herstart').addEventListener('click', herstart);
  haalOp();
  teken();
  new ResizeObserver(tekenTafel).observe($('tafel'));
  window.addEventListener('resize', tekenTafel);
})();
