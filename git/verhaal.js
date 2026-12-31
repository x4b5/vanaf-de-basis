/* Het verhaal: één verslag, van maandag tot vrijdag. Elk moment in MOMENTEN heeft tekst en keuzes.
   Een keuze verandert de stand S en gaat naar een volgend moment. De pagina bewaart van elk moment een kopie,
   zodat je terug kunt: hetzelfde idee als in Git. De nummers van de commits zijn echt, model.js rekent ze uit. Er gaat niets naar internet. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const { taart, tafel } = window.Tekening;
  const el = (naam, tekst, klas) => { const e = document.createElement(naam); if (tekst !== undefined) e.textContent = tekst; if (klas) e.className = klas; return e; };
  const veilig = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const kopie = v => JSON.parse(JSON.stringify(v));
  const BEWAAR = 'git-verslag-v2';

  /* ---- het verslag ---- */
  const BASIS = { proef1: '3 appels. Te droog.', proef2: '5 appels. Bijna goed.', proef3: '', appels: 5, suiker: 200, oven: 180, conclusie: 'Meer vulling geeft een beter resultaat.', wachtwoord: '' };
  const REGELS = [['titel', () => '# Appeltaart: vulling en temperatuur'], ['proef1', d => d.proef1 && 'Proef 1: ' + d.proef1], ['proef2', d => 'Proef 2: ' + d.proef2], ['proef3', d => d.proef3 && 'Proef 3: ' + d.proef3],
    ['appels', d => `Appels: ${d.appels} stuks`], ['suiker', d => `Suiker: ${d.suiker} gram`], ['oven', d => `Oven: ${d.oven} graden`], ['conclusie', d => 'Conclusie: ' + d.conclusie], ['wachtwoord', d => d.wachtwoord && 'Inlog portaal: anna, ' + d.wachtwoord]];
  const regelsVan = d => Object.fromEntries(REGELS.map(([k, f]) => [k, f(d)]).filter(r => r[1]));
  const tekstVan = d => Object.values(regelsVan(d)).join('\n') + '\n';
  const oordeel = d => d.oven > 210 ? 'Rand verbrand.' : d.oven < 160 ? 'Deeg niet gaar.' : d.suiker > 250 ? 'Te zoet.' : d.suiker < 75 ? 'Te zuur.' : d.appels < 4 ? 'Te droog.' : d.appels > 7 ? 'Vulling loopt over.' : 'Voldoet.';

  /* ---- begrippen en opdrachten: krijg je pas als je ze nodig hebt ---- */
  const GEREEDSCHAP = {
    commit: ['Commit', 'Een vastgelegde toestand van je hele map, met een bericht, een maker en een tijdstip.', 'Commit changes', 'git add .\ngit commit -m "bericht"', 'je geen volledige versie van het verslag meer had'],
    herstel: ['Terughalen', 'Zet de inhoud van een oude commit terug in je map. Leg je dat vast, dan komt er een commit bij en verdwijnt er geen.', 'History, boven een bestand', 'git log --oneline\ngit restore --source=nummer .', 'proef 4 mislukte'],
    push: ['Push', 'Stuurt de commits die GitHub nog niet heeft.', 'Push origin, in GitHub Desktop. In je browser gebeurt het bij het vastleggen', 'git push', 'je laptop kapotging'],
    clone: ['Clone', 'Haalt een repository op, met de volledige geschiedenis.', 'Code, en dan Open with GitHub Desktop', 'git clone adres', 'je op een andere laptop verder moest'],
    branch: ['Branch en merge', 'Een eigen lijn van commits, die je later weer samenvoegt met de hoofdlijn.', 'main, en dan Create branch', 'git switch -c naam\ngit merge naam', 'Anna en jij elkaars werk overschreven'],
    pull: ['Pull', 'Haalt op wat een ander heeft gestuurd en voegt het samen met jouw werk.', 'Fetch origin en Pull origin, in GitHub Desktop', 'git pull', 'GitHub je commit weigerde'],
    conflict: ['Conflict oplossen', 'Hebben jullie dezelfde regel veranderd, dan bepaal jij wat er komt te staan.', 'Resolve conflicts', 'git add .\ngit commit', 'jullie allebei de conclusie herschreven'],
    pr: ['Pull request', 'Een voorstel dat een ander beoordeelt voordat het wordt samengevoegd.', 'Pull requests, New pull request', '', 'je wijzigingen van een ander wilde controleren'],
    pages: ['Pages', 'Maakt van een repository een website.', 'Settings, Pages', '', 'de opdrachtgever een link vroeg']
  };

  /* ---- de stand ---- */
  const DAG = { maandag: 'ma', dinsdag: 'di', woensdag: 'wo', donderdag: 'do', vrijdag: 'vr' };
  const begin = () => ({ moment: 'schrap', doc: kopie(BASIS), fotos: [], hub: null, anna: null, tak: null, stuk: false, kelder: false, bestanden: [{ naam: 'verslag.md', doc: kopie(BASIS) }], open: 0, kijk: null, kist: [], melding: '', vers: 0, keus: {}, conflict: false });
  // spoor bewaart de stand bij het begin van elk moment
  let S = begin(), spoor = [], plek = 0, vorigDoc = null;

  // seconden sinds 1970, voor de week van maandag 21 december 2026
  const MAANDAG = Date.UTC(2026, 11, 20, 23) / 1000;
  const klok = () => { const [, dag, uur, min] = tijdVan(S).match(/^(\S+), (\d+)\.(\d+)/); return MAANDAG + Object.keys(DAG).indexOf(dag.toLowerCase()) * 86400 + uur * 3600 + min * 60; };
  // ouders: de plaatsen van de commits waarop deze volgt. Een samenvoeging heeft er twee.
  const versie = (bericht, van, doc, ouders) => ({ bericht, van, doc: kopie(doc), ouders, tijd: klok() });
  function maakFoto(bericht, ouders) { S.fotos.push(versie(bericht, 'jij', S.doc, ouders || (S.fotos.length ? [S.fotos.length - 1] : []))); S.vers = 1; }
  const push = () => { const oud = S.hub ? S.hub.length : 0; S.hub = kopie(S.fotos); S.vers = Math.max(1, S.hub.length - oud); krijg('push'); };
  const krijg = k => { if (!S.kist.includes(k)) S.kist.push(k); };
  const laatste = () => S.fotos[S.fotos.length - 1];
  const vaag = b => b.trim().length < 9 || /^(aanpass|wijzig|update|versie|test|foto|nieuw)\w*\W*\d*$/i.test(b.trim());
  const lek = () => S.fotos.findIndex(f => f.doc.wachtwoord);

  /* ---- de momenten ----
     tijd, tekst() als html, keuzes() als lijst van { t, code, vol, doe, naar }, paneel(vak) voor iets om in te vullen,
     diep: het blok met verdieping dat erbij hoort. */
  const MOMENTEN = {
    schrap: {
      tijd: 'Maandag, 14.00',
      tekst: () => S.keus.schrap
        ? '<p>Het verslag is korter en leest beter. Hoe sla je het op?</p>'
        : '<p>Anna en jij testen recepten voor appeltaart, in opdracht van een bakkerij. Vrijdag om 12.00 uur moet jullie verslag bij die opdrachtgever liggen.</p><p>Proef 1 is mislukt en zegt volgens jou niets over het eindrecept. Je haalt hem eruit.</p>',
      keuzes: () => S.keus.schrap ? [
        { t: 'Opslaan', vol: 1, naar: 'overschreven', doe: () => { S.keus.manier = 'opslaan'; S.bestanden = [{ naam: 'verslag.md', doc: kopie(S.doc) }]; } },
        { t: 'Opslaan als kopie', vol: 1, naar: 'kopieen', doe: () => {
          S.keus.manier = 'kopie';
          const v = d => ({ ...kopie(BASIS), ...d });
          S.bestanden = [{ naam: 'verslag.md', kort: ['verslag', '.md'], doc: v({ suiker: 250, conclusie: '' }) }, { naam: 'verslag_v2.md', kort: ['verslag', '_v2.md'], doc: v({ suiker: 250, conclusie: 'Volgt nog.' }) }, { naam: 'verslag_definitief.md', kort: ['verslag_', 'definitief.md'], doc: v({ proef1: '', conclusie: 'Volgt nog.' }) }, { naam: 'verslag_definitief_2.md', kort: ['verslag_', 'definitief_2'], doc: kopie(S.doc) }];
          S.open = 3;
        } }
      ] : [{ t: 'Verwijder proef 1', vol: 1, doe: () => { S.keus.schrap = 1; S.doc.proef1 = ''; } }]
    },
    overschreven: {
      tijd: 'Maandag, 16.30',
      tekst: () => S.keus.gok
        ? `<p>${S.keus.gok === 3 ? 'Het waren er inderdaad drie, maar dat was een gok.' : `Het waren er drie. In het verslag staat nu ${S.keus.gok}, en wie het leest, kan niet zien dat dat een gok is.`}</p><p>Opslaan vervangt de oude inhoud. Je wilt met één bestand werken en toch elke eerdere versie kunnen raadplegen.</p>`
        : '<p>De opdrachtgever mailt: <q>Rapporteer ook de mislukte proeven. Zonder die gegevens kunnen we de conclusie niet beoordelen.</q></p><p>Proef 1 moet terug, maar je hebt over het bestand heen opgeslagen. Hoeveel appels gebruikte je toen?</p>',
      keuzes: () => S.keus.gok ? [{ t: 'Zoek een betere manier', vol: 1, naar: 'aan', doe: heel }]
        : [2, 3, 4].map(n => ({ t: `${n} appels`, doe: () => { S.keus.gok = n; S.doc.proef1 = `${n} appels. Te droog.`; } }))
    },
    kopieen: {
      tijd: 'Maandag, 16.30',
      tekst: () => '<p>De opdrachtgever mailt: <q>Rapporteer ook de mislukte proeven. Zonder die gegevens kunnen we de conclusie niet beoordelen.</q></p><p>Proef 1 moet terug. Je hebt inmiddels vier bestanden. Open ze en bepaal welk verslag volledig is.</p>',
      keuzes: () => [...S.bestanden.map((b, i) => ({ t: b.naam, gedrukt: S.open === i, doe: () => { S.open = i; S.doc = kopie(b.doc); S.keus.gezien = [...new Set([...(S.keus.gezien || [3]), i])]; } })),
        { t: 'Dit bestand is volledig', vol: 1, doe: () => {
          const d = S.bestanden[S.open].doc;
          S.keus.fout = 1;
          S.melding = !d.proef1 ? 'Hier ontbreekt proef 1, en daar vraagt de opdrachtgever om.' : 'Proef 1 staat erin, maar de suiker staat nog op 250 gram. De correctie naar 200 staat in een ander bestand.';
        } },
        ...(S.keus.fout || (S.keus.gezien || []).length > 3 ? [{ t: 'Geen van vieren. Zoek een betere manier', naar: 'aan', doe: heel }] : [])]
    },
    aan: {
      tijd: 'Maandag, 17.00',
      tekst: () => S.kelder
        ? '<p>In je map zit nu een verborgen map <code>.git</code>, de <b>repository</b>. Daarin komt elke versie te liggen die je vastlegt. De tekening laat vanaf nu de inhoud van die verborgen map zien.</p><p>Leg de eerste versie vast. Het bericht erbij is voor wie later zoekt, meestal jijzelf.</p>'
        : '<p>Je reconstrueert proef 1 uit je aantekeningen. Het verslag klopt weer, en deze toestand wil je kunnen terugvinden.</p><p>Daarvoor bestaat <b>versiebeheer</b>. Het meest gebruikte programma heet <b>Git</b> en is gratis. Je werkt met één bestand, en Git bewaart de versies die je vastlegt.</p>',
      keuzes: () => S.kelder ? [] : [{ t: 'Zet Git aan in deze map', code: 'git init', vol: 1, doe: () => { S.kelder = true; } }],
      paneel: vak => { if (S.kelder) berichtVeld(vak, 'Verslag met twee proeven', b => { maakFoto(b); krijg('commit'); ga('proef'); }); },
      bijlage: 'linus', diep: 'diep-object'
    },
    proef: {
      tijd: 'Dinsdag, 10.00',
      tekst: () => `<p>Zo'n vastgelegde versie heet een <b>commit</b>. Git geeft hem een nummer, hier <code>${nummer(0)}</code>. Dat nummer wordt berekend uit de inhoud: verander één letter en het wordt een ander nummer.</p><p>Je kunt nu in hetzelfde bestand verder. Stel het recept in voor proef 3 en leg het resultaat vast.</p>`,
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
      },
      diep: 'diep-object'
    },
    plakken: {
      tijd: 'Dinsdag, 13.00',
      tekst: () => '<p>Anna stuurt het wachtwoord van het portaal van de opdrachtgever: <code>korst-4711</code>. Waar bewaar je het?</p>',
      keuzes: () => [
        { t: 'Voorlopig onderaan het verslag', vol: 1, naar: 'heet', doe: () => { S.doc.wachtwoord = 'korst-4711'; maakFoto('Inlog toegevoegd'); S.keus.geplakt = 1; } },
        { t: 'In een wachtwoordkluis', vol: 1, naar: 'heet', doe: () => { S.keus.geplakt = 0; } }]
    },
    heet: {
      tijd: 'Dinsdag, 15.00',
      tekst: () => '<p>Proef 4 test een hogere temperatuur. Volgens een artikel geeft dat een krokantere korst.</p>',
      keuzes: () => [{ t: 'Bak op 240 graden en leg het vast', code: 'git commit', vol: 1, naar: 'terug', doe: () => { S.doc.oven = 240; maakFoto('Proef 4 op 240 graden'); } }]
    },
    terug: {
      tijd: 'Dinsdag, 16.00',
      tekst: () => S.keus.hersteld
        ? `<p>De oude instellingen staan weer in je verslag. Er is niets gewist: de inhoud van toen is teruggezet en als nieuwe commit vastgelegd. Ook de commit met de mislukte proef blijft bewaard, dus je kunt die gegevens altijd nog opzoeken voor de opdrachtgever.</p>${S.keus.vaag ? `<p>Je zocht wel tussen berichten als <q>${veilig(S.keus.vaag)}</q>. Een bericht dat zegt wat er is veranderd en waarom, scheelt later zoekwerk.</p>` : ''}`
        : '<p>De korst is verbrand. Je wilt terug naar de instellingen die wel voldeden.</p><p>Kies een commit om het verslag van dat moment te lezen, en zet de juiste terug.</p>',
      fotolijst: () => !S.keus.hersteld,
      keuzes: () => S.keus.hersteld ? [{ t: 'Verder met het verslag', vol: 1, naar: 'koffie' }] : S.kijk === null ? [] : [{ t: `Zet commit ${S.kijk + 1} terug`, code: `git restore --source=${nummer(S.kijk)} .`, vol: 1, doe: () => {
        const f = S.fotos[S.kijk];
        if (f.doc.oven === 240) { S.melding = 'Dit is de verbrande proef. Kies een eerdere commit.'; return; }
        const v = S.fotos.find(x => vaag(x.bericht)), n = S.kijk + 1;
        S.doc = kopie(f.doc); S.keus.vaag = v ? v.bericht : ''; S.kijk = null; S.keus.hersteld = 1;
        maakFoto(`Terug naar commit ${n}`); krijg('herstel');
      } }],
      diep: 'diep-keten'
    },
    koffie: {
      tijd: 'Dinsdag, 21.00',
      tekst: () => S.keus.wijzer
        ? '<p>Het is weer 21.00 uur en de laptop werkt nog.</p><p>De repository staat op één apparaat. Hij moet ook ergens anders staan. <b>GitHub</b> is een dienst die een tweede exemplaar van je repository bewaart. Je maakt daar eerst een lege repository aan. Het formulier hieronder is in het Engels, net als op GitHub zelf. Bij Public kan iedereen je bestanden zien, bij Private alleen jij en wie je toelaat.</p>'
        : '<p>Het verslag is bijgewerkt. Je leest het nog één keer door, met een kop koffie naast de laptop.</p>',
      paneel: vak => { if (S.keus.wijzer) nieuweKast(vak); },
      keuzes: () => S.keus.wijzer ? [{ t: 'Maak geen tweede exemplaar en lees verder', naar: 'ramp', doe: mors }] : [{ t: 'Lees verder', vol: 1, naar: 'ramp', doe: mors }]
    },
    ramp: {
      tijd: 'Dinsdag, 21.05',
      tekst: () => `<p>${S.keus.wijzer ? 'Opnieuw gaat de koffie' : 'De koffie gaat'} over het toetsenbord. De laptop start niet meer.</p><p>Het verslag stond alleen daar, en de map <code>.git</code> met alle commits ook. Git beschermt tegen vergissingen, niet tegen een kapotte schijf.</p>`,
      keuzes: () => [{ t: 'Ga terug naar 21.00 uur', vol: 1, naar: 'koffie', doe: () => { S.stuk = false; S.keus.wijzer = 1; } }],
      stil: true
    },
    nogeen: {
      tijd: 'Dinsdag, 21.03',
      tekst: () => S.keus.conclusie
        ? (S.hub.length < S.fotos.length ? '<p>De nieuwe conclusie is vastgelegd in de repository op je laptop, maar op GitHub ontbreekt die commit nog. Vastleggen en versturen zijn twee aparte stappen.</p>' : '<p>De nieuwe conclusie is vastgelegd op je laptop en daarna verstuurd. De commit staat nu ook op GitHub.</p>')
        : '<p>Je commits staan nu ook op GitHub. Versturen heet <b>push</b>.</p><p>Je herschrijft de conclusie nog.</p>',
      keuzes: () => S.keus.conclusie ? [
        ...(S.hub.length < S.fotos.length ? [{ t: 'Stuur deze commit ook', code: 'git push', vol: 1, doe: () => { push(); S.melding = 'Beide exemplaren zijn nu gelijk.'; } }] : []),
        { t: 'Lees verder', vol: 1, naar: 'opnieuw', doe: () => { S.keus.kwijt = S.fotos.length - S.hub.length; S.stuk = true; } }
      ] : [{ t: 'Schrijf de conclusie en leg hem vast', code: 'git commit', vol: 1, doe: () => { S.keus.conclusie = 1; S.doc.conclusie = conclusie(); maakFoto('Conclusie herschreven'); } }],
      diep: 'diep-opslag'
    },
    opnieuw: {
      tijd: () => S.stuk ? 'Dinsdag, 21.05' : 'Dinsdag, 23.00',
      tekst: () => S.stuk ? '<p>De koffie valt alsnog over je laptop en die start niet meer. Maar nu staat er een tweede exemplaar van je repository op GitHub. Je leent een andere laptop.</p>'
        : S.keus.kwijt ? '<p>De map is terug, met de geschiedenis erbij. Alleen je laatste commit ontbreekt: die had je wel vastgelegd, maar niet verstuurd. De conclusie moet opnieuw.</p>'
          : '<p>De map is terug, met de volledige geschiedenis, ook de commit van twee minuten voor het ongeluk. Er is niets verloren.</p>',
      keuzes: () => S.stuk ? [{ t: 'Haal alles op', code: 'git clone', vol: 1, doe: () => { S.stuk = false; S.fotos = kopie(S.hub); S.doc = kopie(laatste().doc); S.vers = S.fotos.length; krijg('clone'); } }]
        : [{ t: S.keus.kwijt ? 'Herschrijf de conclusie, leg vast en verstuur' : 'Verder op woensdag', vol: 1, naar: 'samen', doe: () => { if (S.keus.kwijt) { S.doc.conclusie = conclusie(); maakFoto('Conclusie opnieuw geschreven'); push(); } S.anna = kopie(S.doc); S.keus.oven = S.doc.oven + (S.doc.oven > 200 ? -10 : 10); } }],
      bijlage: () => S.stuk ? '' : 'mijn'
    },
    samen: {
      tijd: 'Woensdag, 10.00',
      tekst: () => S.keus.mail
        ? `<p>${S.keus.mail === 'anna' ? 'De tekst van Anna staat erin, maar de oven staat weer op de oude waarde. Anna werkte in een oudere versie.' : 'Jouw oventemperatuur klopt, maar het werk van Anna ontbreekt.'}</p><p>Dit heet een <b>verloren wijziging</b>: van twee mensen die hetzelfde bestand bewerken, wint wie het laatst opslaat.</p>`
        : `<p>Anna heeft de repository ook opgehaald. Jij zet de oven op ${S.keus.oven} graden, terwijl Anna proef 2 herschrijft. Daarna mailt Anna het hele bestand.</p>`,
      keuzes: () => S.keus.mail ? [{ t: 'Laat Anna in een eigen reeks commits werken', code: 'git switch -c proef-2', vol: 1, naar: 'spoor', doe: () => {
        S.doc = kopie(laatste().doc); const a = { ...kopie(S.doc), proef2: ANNA2 }, vanaf = S.fotos.length - 1;
        S.doc.oven = S.keus.oven; maakFoto(`Oven op ${S.keus.oven}`); S.tak = versie('Proef 2 herschreven', 'anna', a, [vanaf]); S.anna = kopie(a);
      } }] : [
        { t: 'Gebruik het bestand van Anna', vol: 1, doe: () => { S.keus.mail = 'anna'; S.doc.proef2 = ANNA2; } },
        { t: 'Houd je eigen bestand', vol: 1, doe: () => { S.keus.mail = 'jij'; S.doc.oven = S.keus.oven; } }]
    },
    spoor: {
      tijd: 'Woensdag, 14.00',
      tekst: () => S.tak
        ? '<p>Een eigen lijn van commits heet een <b>branch</b>. Jij werkt op de hoofdlijn, <b>main</b>. Anna werkt op een aftakking, en geen van beiden overschrijft de ander.</p><p>Jullie zijn allebei klaar.</p>'
        : '<p>Beide wijzigingen staan erin. Git zocht de laatste versie die jullie gemeen hadden en keek per regel wie er iets aan had veranderd. Dat was steeds maar één van jullie, dus er viel niets te kiezen.</p><p>De nieuwe commit heeft twee voorgangers: die van jou en die van Anna.</p>',
      keuzes: () => S.tak ? [{ t: 'Voeg de lijnen samen', code: 'git merge proef-2', vol: 1, doe: () => { const n = S.fotos.length; S.fotos.push({ ...S.tak }); S.doc.proef2 = ANNA2; S.tak = null; maakFoto('Merge van proef-2', [n - 1, n]); S.anna = kopie(S.doc); push(); S.vers = 2; krijg('branch'); } }]
        : [{ t: 'Verder op donderdag', vol: 1, naar: 'weiger', doe: () => { S.hub.push(versie('Conclusie van Anna', 'anna', { ...S.doc, conclusie: ANNA3 }, [S.fotos.length - 1])); S.anna = kopie(S.hub[S.hub.length - 1].doc); S.vers = 0; } }],
      bijlage: 'wissel', diep: 'diep-merge'
    },
    weiger: {
      tijd: 'Donderdag, 11.00',
      tekst: () => S.keus.geweigerd
        ? '<p>GitHub weigert je commit. Er staat er al een van Anna die jij nog niet hebt. Als GitHub de jouwe zonder meer als nieuwste aannam, zou die van Anna uit beeld verdwijnen.</p><p>Haal daarom eerst op wat er al staat.</p>'
        : '<p>Je scherpt de conclusie aan en wilt hem versturen.</p>',
      keuzes: () => S.keus.geweigerd ? [{ t: 'Haal het werk van Anna op', code: 'git pull', vol: 1, naar: 'botsing', doe: () => { S.conflict = true; krijg('pull'); } }]
        : [{ t: 'Leg vast en verstuur', code: 'git push', vol: 1, doe: () => { S.doc.conclusie = MIJN3(); maakFoto('Conclusie aangescherpt'); S.keus.geweigerd = 1; } }],
      diep: 'diep-push'
    },
    botsing: {
      tijd: 'Donderdag, 11.05',
      tekst: () => S.conflict
        ? '<p>Jullie hebben allebei de conclusie herschreven. Uit de tekst is niet af te leiden welke de juiste is, dus zet Git ze allebei in het bestand, met markeringen ertussen. Dat heet een <b>conflict</b>. Er is niets beschadigd: Git legt de beslissing bij jou.</p>'
        : '<p>Het conflict is opgelost. Jouw keuze staat in een nieuwe commit, ook op GitHub. Wat je niet koos, blijft in de geschiedenis te vinden.</p>',
      paneel: vak => {
        if (!S.conflict) return;
        const f = el('form', undefined, 'veldrij'), l = el('label', 'Of schrijf een nieuwe conclusie'), i = el('input'), b = el('button', 'Gebruik deze');
        i.type = 'text'; i.id = 'eigen'; i.maxLength = 70; i.autocomplete = 'off'; l.htmlFor = 'eigen'; b.className = 'vol';
        f.append(l, i, b);
        f.addEventListener('submit', e => { e.preventDefault(); if (!i.value.trim()) { S.melding = 'De conclusie is nog leeg. Vul eerst een tekst in.'; return teken('eigen'); } losOp(i.value.trim()); teken(); });
        vak.append(f);
      },
      keuzes: () => S.conflict ? [
        { t: 'Houd die van jou', vol: 1, doe: () => losOp(MIJN3()) }, { t: 'Houd die van Anna', vol: 1, doe: () => losOp(ANNA3) },
        { t: 'Verstuur het zoals het er staat', doe: () => { S.melding = 'Dan staan de markeringen <<<<<<< en >>>>>>> in het verslag dat de opdrachtgever leest. Kies eerst een conclusie.'; } }]
        : [{ t: 'Verder', vol: 1, naar: 'voorstel', doe: () => { S.vers = 0; } }],
      diep: 'diep-merge'
    },
    voorstel: {
      tijd: 'Donderdag, 20.00',
      tekst: () => '<p>Anna heeft de laatste correcties. Die gaan niet rechtstreeks de hoofdlijn in, maar komen als voorstel: een <b>pull request</b>. Je ziet alleen de regels die veranderen. Rood is de oude tekst, groen de nieuwe.</p><p>Beoordeel het voorstel. Klik op een regel om er een opmerking bij te plaatsen. Met de knop Merge pull request neem je het voorstel over in de hoofdlijn.</p>',
      paneel: voorstel, diep: 'diep-diff'
    },
    tweeduizend: {
      tijd: 'Donderdag, 20.10',
      tekst: () => '<p>In het verslag staat nu 2.000 gram suiker. Dat was een typefout in het voorstel van Anna, en je hebt het goedgekeurd zonder die op te merken.</p><p>Je kunt een samenvoeging ongedaan maken met een commit die het omgekeerde doet.</p>',
      keuzes: () => [{ t: 'Draai het voorstel terug', code: 'git revert -m 1 HEAD', vol: 1, naar: 'online', doe: () => { S.doc = kopie(S.fotos[laatste().ouders[0]].doc); maakFoto('Correcties teruggedraaid'); push(); S.anna = kopie(S.doc); } }],
      diep: 'diep-diff'
    },
    online: {
      tijd: 'Vrijdag, 11.40',
      tekst: () => '<p>De opdrachtgever mailt: <q>Graag een link in plaats van een bijlage.</q> Er zijn nog twintig minuten.</p><p>GitHub kan een repository als website tonen. Dat heet <b>Pages</b>. Je stelt het in bij Settings, de instellingen van je repository. Kies daar wie de repository mag zien (Visibility) en uit welke branch de website komt, en klik op Save.</p>',
      paneel: pagesScherm,
      keuzes: () => S.doc.wachtwoord ? [{ t: 'Haal eerst de inlog uit het verslag', code: 'git commit', doe: () => { S.doc.wachtwoord = ''; maakFoto('Inlog verwijderd'); push(); S.keus.gewist = 1; S.melding = 'De regel staat niet meer in het verslag.'; } }] : []
    },
    inbraak: {
      tijd: 'Vrijdag, 11.48',
      tekst: () => S.keus.gevonden
        ? `<p>Het wachtwoord staat in commit ${lek() + 1}. ${S.doc.wachtwoord ? 'Het staat ook nog in het verslag van nu.' : 'Uit het verslag van nu is het verwijderd, uit de geschiedenis niet.'} Een openbare repository is openbaar met alle versies die erin zitten.</p><p>Wat doe je?</p>`
        : `<p>Het portaal meldt dat iemand anders met jullie account heeft ingelogd. ${S.doc.wachtwoord ? '' : 'Het wachtwoord staat niet meer in het verslag.'}</p><p>Zoek uit waar het vandaan komt. Bekijk de commits.</p>`,
      fotolijst: () => !S.keus.gevonden,
      naKijk: () => { if (S.fotos[S.kijk].doc.wachtwoord) { S.kijk = lek(); S.keus.gevonden = 1; } else S.melding = `In commit ${S.kijk + 1} staat het niet.`; },
      keuzes: () => S.keus.gevonden ? [
        !S.doc.wachtwoord ? { t: `Verwijder commit ${lek() + 1}`, doe: () => { S.melding = 'Dat kan, maar dan krijgen alle latere commits een ander nummer. En wie de repository al heeft gekopieerd, heeft deze commit nog.'; } } : { t: 'Haal de regel weg en leg dat vast', doe: () => { S.melding = `Dan ontbreekt hij in de nieuwe commit. In commit ${lek() + 1} staat hij nog.`; } },
        { t: 'Maak de repository weer Private', doe: () => { S.melding = 'Wie hem al heeft gekopieerd, houdt de kopie. En de opdrachtgever kan er dan niet meer bij.'; } },
        { t: 'Verander het wachtwoord', naar: 'klaar', doe: () => { S.kijk = null; S.doc.wachtwoord = ''; if (laatste().doc.wachtwoord) { maakFoto('Inlog verwijderd'); push(); } S.keus.veilig = 1; } }] : [],
      diep: 'diep-keten'
    },
    klaar: {
      tijd: 'Vrijdag, 11.58',
      tekst: () => `<p>${S.keus.veilig ? 'Het gelekte wachtwoord is ongeldig, dus het mag in de geschiedenis blijven staan. ' : 'De hele geschiedenis is nu openbaar, en er staat niets vertrouwelijks in. '}De link is twee minuten voor de deadline verstuurd.</p><p>Je hebt één bestand en ${S.fotos.length} commits. Daarin is na te gaan wat er is veranderd, wanneer en door wie.</p>`,
      keuzes: () => [{ t: 'Bekijk de begrippen', vol: 1, doe: () => { $('kist').scrollIntoView({ behavior: 'smooth' }); } }, { t: 'Opnieuw, met andere keuzes', doe: herstart }],
      stil: true
    }
  };
  const ANNA2 = '5 appels. Rand gaar, midden nog zacht.', ANNA3 = 'De taart is een dag na het bakken het stevigst.';
  const conclusie = () => `Met ${S.doc.appels} appels is de vulling stevig.`;
  const MIJN3 = () => `${S.doc.appels} appels bij ${S.doc.oven} graden voldoet.`;
  function mors() { S.stuk = true; }
  function heel() { S.doc = kopie(BASIS); S.bestanden = [{ naam: 'verslag.md', doc: kopie(BASIS) }]; S.open = 0; }
  function losOp(tekst) {
    const n = S.fotos.length;
    S.fotos.push(kopie(S.hub[S.hub.length - 1]));
    S.melding = ''; S.conflict = false; S.doc.conclusie = tekst;
    maakFoto('Conflict in conclusie opgelost', [n - 1, n]); push(); S.anna = kopie(S.doc); S.vers = 2; krijg('conflict');
  }
  // de commits zoals Git ze zou opslaan, met hun echte nummers
  const versies = () => S.fotos.map(f => ({ tekst: tekstVan(f.doc), bericht: f.bericht, van: f.van, tijd: f.tijd, ouders: f.ouders }));
  const nummer = i => window.Model.geschiedenis(versies())[i].commit.slice(0, 7);

  /* ---- dingen om in te vullen ---- */
  function berichtVeld(vak, voorstel, klaar) {
    const f = el('form', undefined, 'veldrij'), l = el('label', 'Bericht bij deze commit'), i = el('input'), b = el('button', 'Leg vast', 'vol');
    i.type = 'text'; i.id = 'bericht'; i.maxLength = 50; i.autocomplete = 'off'; i.placeholder = 'bijvoorbeeld: ' + voorstel; l.htmlFor = 'bericht';
    b.append(el('code', 'git commit'));
    f.append(l, i, b);
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (!i.value.trim()) { S.melding = 'Zonder bericht maakt Git geen commit. Beschrijf wat er is veranderd.'; return teken('bericht'); }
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
    const i = venster(vak, 'github.com/new', `<p class="t">Create a new repository</p><label for="k-naam">Repository name</label><input type="text" id="k-naam" maxlength="30" autocomplete="off" spellcheck="false" value="appeltaart">
      <div class="rij"><label><input type="radio" name="zicht" value="Public">Public</label><label><input type="radio" name="zicht" value="Private" checked>Private</label></div><div><button type="button" class="vol" id="k-maak">Create repository</button></div>`);
    i.querySelector('#k-maak').addEventListener('click', () => {
      const naam = streepjes(i.querySelector('#k-naam').value);
      if (!naam) { S.melding = 'Een repository heeft een naam nodig.'; return teken('k-naam'); }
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
      S.melding = !S.keus.bron ? 'GitHub Actions is bedoeld voor sites die eerst gebouwd moeten worden. Voor één bestand volstaat Deploy from a branch.'
        : !S.keus.bronTak ? 'Met None komt er geen site. Kies de branch die online moet.'
          : S.keus.zicht !== 'Public' ? 'De repository is Private. Met een gratis account werkt Pages alleen bij een repository die Public is.' : '';
      if (S.melding) return teken('p-save');
      S.keus.live = 1; krijg('pages');
      ga(lek() < 0 ? 'klaar' : 'inbraak');
    });
  }
  function voorstel(vak) {
    const d = S.doc, fout = !S.keus.opgemerkt;
    const REGEL = [['proef1', 'Proef 1: ' + d.proef1, 'Proef 1: 3 appels. Droog, ook na een uur.'], ['suiker', `Suiker: ${d.suiker} gram`, `Suiker: ${fout ? 2000 : d.suiker + 10} gram`], ['conclusie', 'Conclusie: ' + d.conclusie, 'Conclusie: ' + d.conclusie + ' Lauw serveren.']];
    const i = venster(vak, `${S.keus.naam} / Pull requests`, '<p class="t">Laatste correcties</p><div class="blad"></div><div><button type="button" class="vol" id="v-merge"></button></div>');
    for (const [k, oud, nieuw] of REGEL) {
      const b = el('button', undefined, 'diff'); b.type = 'button';
      b.append(el('span', oud, 'min'), el('span', nieuw, 'plus'));
      b.addEventListener('click', () => {
        S.keus.bevestig = 0;
        if (k === 'suiker' && fout) { S.keus.opgemerkt = 1; S.melding = `Je vraagt of 2.000 gram klopt. Het is een typefout. Anna verstuurt een correctie en het voorstel wordt bijgewerkt: ${d.suiker + 10} gram.`; }
        else S.melding = 'Deze wijziging klopt.';
        teken('v-merge');
      });
      i.querySelector('.blad').append(b);
    }
    const m = i.querySelector('#v-merge');
    m.textContent = S.keus.bevestig ? 'Confirm merge' : 'Merge pull request';
    m.addEventListener('click', () => {
      if (!S.keus.bevestig) { S.keus.bevestig = 1; S.melding = 'GitHub vraagt om een bevestiging. Heb je elke regel gelezen?'; return teken('v-merge'); }
      const n = S.fotos.length;
      d.proef1 = '3 appels. Droog, ook na een uur.'; d.suiker = fout ? 2000 : d.suiker + 10; d.conclusie += ' Lauw serveren.';
      S.fotos.push(versie('Laatste correcties', 'anna', d, [n - 1])); maakFoto('Merge pull request #1', [n - 1, n]); push(); S.anna = kopie(d); krijg('pr');
      ga(fout ? 'tweeduizend' : 'online');
    });
  }

  /* ---- het toneel ---- */
  const tijdVan = s => { const t = MOMENTEN[s.moment].tijd; if (typeof t === 'string') return t; const oud = S; S = s; const r = t(); S = oud; return r; };
  function tekenTafel() {
    const beeld = f => ({ ...f.doc, van: f.van, ouders: f.ouders }), toon = S.kijk === null ? S.doc : S.fotos[S.kijk].doc;
    tafel($('tafel'), { dag: DAG[tijdVan(S).split(',')[0].toLowerCase()], taart: toon, stuk: S.stuk, koffie: ['koffie', 'nogeen'].includes(S.moment), bestanden: S.bestanden, open: S.moment === 'kopieen' ? S.open : -1, kelder: S.kelder,
      fotos: S.fotos.map(beeld), tak: S.tak && beeld(S.tak), hub: S.hub && S.hub.map(beeld), anna: S.anna, kijk: S.kijk, vers: S.vers });
  }
  function tekenVerslag() {
    const oud = S.kijk !== null, d = S.stuk ? null : oud ? S.fotos[S.kijk].doc : S.doc, nu = d ? regelsVan(d) : {}, lijst = $('verslag-regels');
    $('verslag-naam').textContent = S.stuk ? 'verslag.md is verloren' : oud ? `verslag.md in commit ${S.kijk + 1}` : S.moment === 'kopieen' ? S.bestanden[S.open].naam : 'verslag.md';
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
    const diep = $('naar-diep'), blok = M.diep && $(M.diep); diep.hidden = !blok;
    if (blok) { diep.href = '#' + M.diep; diep.textContent = 'Verdieping: ' + blok.querySelector('summary').textContent; }
    const soort = typeof M.bijlage === 'function' ? M.bijlage() : M.bijlage;
    document.querySelectorAll('[data-bijlage]').forEach(b => { b.hidden = b.dataset.bijlage !== soort; });
    tekenVerslag(); tekenTafel(); tekenKist(); tekenSpoor();
    if (focus) $(focus)?.focus({ preventScroll: true });
    bewaar();
    dispatchEvent(new CustomEvent('verslag', { detail: versies() }));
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
      li.append(el('h3', naam), el('p', zin), el('p', `In het verhaal: toen ${toen}.`, 'toen'));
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
