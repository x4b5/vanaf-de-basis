/* De proeven: het fort dat je zelf bouwt, en de schuiven en knoppen in de hoofdstukken.
   Elk blok doet niets als zijn proef niet op de pagina staat. Niets hiervan wordt bewaard. */
(function () {
  'use strict';
  const getal = (n) => n.toLocaleString('nl-NL');
  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wacht = (ms) => new Promise((klaar) => setTimeout(klaar, rustig ? 0 : ms));
  const proef = (naam, bouw) => {
    const el = document.querySelector('[data-' + naam + ']');
    if (el) bouw(el, (sel) => el.querySelector(sel), (sel) => Array.from(el.querySelectorAll(sel)));
  };
  const maak = (tag, klasse, tekst) => Object.assign(document.createElement(tag), { className: klasse || '', textContent: tekst || '' });
  const SVG = 'http://www.w3.org/2000/svg';
  const teken = (tag, kenmerken, tekst) => {
    const el = document.createElementNS(SVG, tag);
    Object.entries(kenmerken).forEach(([k, v]) => el.setAttribute(k, v));
    if (tekst) el.textContent = tekst;
    return el;
  };

  /* ---- Bouw je fort (voorkant) ---- */
  proef('fort', (el, $, $$) => {
    const BUDGET = 5;
    const DELEN = [
      { id: 'hek', naam: 'Het hek', wat: 'je wifi-kastje een eigen wachtwoord geven' },
      { id: 'gracht', naam: 'De gracht', wat: 'een app die je wachtwoorden onthoudt, en ze niet invult op een nepsite' },
      { id: 'brug', naam: 'De ophaalbrug', wat: 'een geheim woord met je familie' },
      { id: 'muur', naam: 'De muur', wat: 'overal een ander wachtwoord' },
      { id: 'toren', naam: 'De torenwacht', wat: 'updates op automatisch' },
      { id: 'poort', naam: 'De poort', wat: 'een lang wachtwoord op je e-mail' },
      { id: 'sloten', naam: 'De twee sloten', wat: 'inloggen met een passkey of extra code' },
      { id: 'luiken', naam: 'De luiken', wat: 'een browser die reclame en meekijkers weert' },
      { id: 'schild', naam: 'Het wapenschild', wat: 'zuinig zijn op je BSN en je kopie-ID' },
      { id: 'schat', naam: 'De schatkamer', wat: 'een extra kopie van je bestanden, buiten huis' },
    ];
    // `stopt`: elk van deze delen houdt hem tegen. `redt`: hij komt binnen, maar de schade valt mee.
    const AANVALLEN = [
      { naam: 'Hergebruikt wachtwoord', doet: 'Een aanvaller probeert een wachtwoord dat bij een gehackte webwinkel is gestolen', stopt: ['muur', 'sloten'], mis: 'Overal hetzelfde wachtwoord? Dan werkt het ook bij je andere accounts.' },
      { naam: 'Wachtwoord raden', doet: 'Een programma raadt het korte wachtwoord van je e-mail', stopt: ['poort', 'sloten'], mis: 'Met je e-mail kan hij bijna elk ander wachtwoord laten vervangen.' },
      { naam: 'Phishing', doet: 'Een bericht lokt je naar een nagemaakte inlogpagina', stopt: ['gracht', 'sloten'], mis: 'Je typt je wachtwoord zelf in op de pagina van de oplichter.' },
      { naam: 'Nagemaakte stem', doet: 'Iemand belt met een nagemaakte stem en vraagt om geld', stopt: ['brug'], mis: 'Hier helpt geen slot: je maakt het geld zelf over.' },
      { naam: 'Gijzelsoftware', doet: 'Een programma komt binnen via verouderde software en zet je bestanden op slot', stopt: ['toren'], redt: ['schat'], gered: 'Het programma is binnen, maar je hebt buiten huis nog een kopie van al je bestanden (de schatkamer).', mis: 'Je foto’s en papieren zijn onleesbaar.' },
      { naam: 'Routerkaping', doet: 'Een aanvaller neemt je router over met het wachtwoord uit de fabriek', stopt: ['hek'], mis: 'Je router valt nu andere mensen aan, vanuit jouw huis.' },
      { naam: 'Nepadvertentie', doet: 'Een oplichter zet een nepadvertentie boven aan je scherm', stopt: ['luiken'], mis: 'Je klikt op de advertentie in plaats van op de echte winkel.' },
      { naam: 'Identiteitsfraude', doet: 'Iemand sluit een abonnement af met jouw kopie-ID', stopt: ['schild'], mis: 'De rekening komt op jouw naam.' },
    ];
    // waar de inbreker stopt, per deel van het fort
    const PLEK = { hek: -2, gracht: 66, brug: 66, muur: 166, toren: 66, poort: 166, sloten: 216, luiken: 216, schild: 216 };
    const gebouwd = new Set(['muur', 'poort', 'toren']); // een begin, bewust niet het slimste
    let bezig = false;
    let beste = -1;
    const dief = $('[data-dief]');
    const lijst = $('[data-bouwlijst]');
    const verslag = $('[data-aanvallen]');

    DELEN.forEach((d, i) => {
      const li = maak('li');
      const knop = maak('button', 'bouwknop');
      knop.type = 'button';
      knop.dataset.bouw = d.id;
      knop.append(maak('b', '', String(i + 1)), maak('span', '', d.naam), maak('small', '', d.wat));
      li.append(knop);
      lijst.append(li);
      const deel = $('.deel[data-deel="' + d.id + '"]');
      deel.setAttribute('aria-label', d.naam + ': ' + d.wat);
      const licht = (aan) => { deel.classList.toggle('licht-op', aan); knop.classList.toggle('licht-op', aan); };
      [deel, knop].forEach((x) => {
        x.addEventListener('mouseenter', () => licht(true));
        x.addEventListener('mouseleave', () => licht(false));
        x.addEventListener('click', () => zet(d.id));
      });
      deel.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zet(d.id); } });
    });

    function zet(id) {
      if (bezig) return;
      if (gebouwd.has(id)) gebouwd.delete(id);
      else if (gebouwd.size < BUDGET) gebouwd.add(id);
      else { $('[data-budget]').textContent = 'Je hebt er al vijf. Haal eerst een onderdeel weg.'; el.classList.add('te-veel'); return; }
      toon();
    }
    function toon() {
      el.classList.remove('te-veel');
      DELEN.forEach((d) => {
        const staat = gebouwd.has(d.id);
        $('.deel[data-deel="' + d.id + '"]').classList.toggle('staat', staat);
        $('.deel[data-deel="' + d.id + '"]').setAttribute('aria-pressed', String(staat));
        $('[data-bouw="' + d.id + '"]').setAttribute('aria-pressed', String(staat));
      });
      const over = BUDGET - gebouwd.size;
      $('[data-budget]').textContent = over ? 'Nog ' + over + ' van de ' + BUDGET + ' te kiezen' : 'Vijf gekozen. Je kunt nu testen.';
      $('[data-aanval]').disabled = gebouwd.size === 0;
      verslag.replaceChildren();
      $('[data-uit]').textContent = '';
    }
    const loop = async (x, ms) => {
      dief.style.transitionDuration = (rustig ? 0 : ms) + 'ms';
      dief.style.transform = 'translate(' + x + 'px, 418px)';
      await wacht(ms);
    };

    async function aanval() {
      bezig = true;
      const beeld = $('.doorsnede');
      const vak = beeld.getBoundingClientRect();
      if (vak.top < 0 || vak.bottom > innerHeight) beeld.scrollIntoView({ block: 'center' });
      el.classList.add('aangevallen');
      $('[data-aanval]').disabled = true;
      $('[data-opnieuw]').disabled = true;
      verslag.replaceChildren();
      $('[data-uit]').textContent = '';
      let buiten = 0;
      for (const a of AANVALLEN) {
        const door = a.stopt.find((id) => gebouwd.has(id));
        const gered = !door && a.redt && a.redt.some((id) => gebouwd.has(id));
        await loop(-60, 0);
        await wacht(30);
        await loop(door ? PLEK[door] : 350, door ? 420 : 760);
        const li = maak('li', door ? 'buiten' : gered ? 'half' : 'binnen');
        li.append(maak('b', '', a.naam + '. ' + a.doet + '. '));
        if (door) {
          buiten += 1;
          const deel = $('.deel[data-deel="' + door + '"]');
          deel.classList.add('houdt');
          li.append('Tegengehouden door ' + DELEN.find((d) => d.id === door).naam.toLowerCase() + ': ' + DELEN.find((d) => d.id === door).wat + '.');
          await wacht(260);
          deel.classList.remove('houdt');
        } else {
          li.append(gered ? a.gered : 'Binnen. ' + a.mis);
          el.classList.add('schrik');
          await wacht(260);
          el.classList.remove('schrik');
        }
        verslag.append(li);
      }
      await loop(-60, 0);
      const vorige = beste;
      beste = Math.max(beste, buiten);
      const gemist = AANVALLEN.filter((a) => !a.stopt.some((id) => gebouwd.has(id)));
      const tip = !gebouwd.has('sloten') ? ' Eén onderdeel dekt drie van deze aanvallen af. Welk?' : buiten < 7 ? ' De twee sloten houden al drie aanvallen tegen: hergebruik, raden en phishing. Kies daarnaast onderdelen die tegen een andere aanval helpen.' : '';
      $('[data-uit]').textContent = buiten + ' van de 8 tegengehouden' + (vorige >= 0 ? ', je beste is ' + beste : '') + '. '
        + (buiten === 7 ? 'Met vijf onderdelen is dit het hoogst haalbare. Open blijft: ' + gemist[0].naam.toLowerCase() + '.' : 'Kies andere onderdelen en test opnieuw.' + tip);
      el.classList.remove('aangevallen');
      bezig = false;
      $('[data-aanval]').disabled = false;
      $('[data-opnieuw]').disabled = false;
    }
    $('[data-aanval]').addEventListener('click', aanval);
    $('[data-opnieuw]').addEventListener('click', () => { gebouwd.clear(); toon(); });
    toon();
  });

  /* ---- Anatomie van een nepbericht ---- */
  proef('anatomie', (el, $, $$) => {
    const ZONDER = {
      masker: 'Zonder masker staat er een onbekend nummer. Dan vraag je je meteen af wie dit is.',
      angst: 'Zonder angst is er niets aan de hand. Waarom zou je dan inloggen?',
      haast: 'Zonder haast doe je het morgen wel. Of je vraagt het eerst aan iemand.',
      haak: 'Zonder haak, hier de link, kun je nergens iets invullen. De oplichter krijgt dan niets van je los.',
      stilte: 'Zonder stilte bel je gewoon je bank. Die weet van niets, en de truc is voorbij.',
    };
    const vakjes = $$('input');
    function toon(laatst) {
      const uit = vakjes.filter((v) => !v.checked);
      vakjes.forEach((v) => {
        $('[data-stuk="' + v.value + '"]').classList.toggle('weg', !v.checked);
        $('[data-lijn="' + v.value + '"]').classList.toggle('weg', !v.checked);
      });
      const regel = laatst && !laatst.checked ? laatst : uit[0];
      $('[data-uit]').textContent = !uit.length ? 'Alle vijf de onderdelen staan aan. Zo ziet het bericht eruit als je het op je telefoon krijgt.'
        : uit.length === 5 ? 'Er is niets meer over. Een oplichter heeft deze onderdelen echt nodig.'
        : ZONDER[regel.value];
    }
    vakjes.forEach((v) => v.addEventListener('change', () => toon(v)));
    toon();
  });

  /* ---- Van wie is dit webadres? ---- */
  proef('webadres', (el, $) => {
    // stukken van het adres; `goed` is het stukje dat de eigenaar aanwijst
    const ADRESSEN = [
      { stukken: ['https://', 'www.', 'jebank.nl', '/inloggen'], goed: 2, nep: false, uitleg: 'Klopt: jebank.nl. Dit is de echte site van de bank.' },
      { stukken: ['https://', 'jebank.', 'nl-veilig.info', '/inloggen'], goed: 2, nep: true, uitleg: 'Klopt: nl-veilig.info. Vóór de streep eindigt het op .info, dus “jebank” is alleen een voorvoegsel. Nep.' },
      { stukken: ['https://', 'veilig.', 'mijn.', 'jebank.nl', '/nieuws'], goed: 3, nep: false, uitleg: 'Klopt: jebank.nl. Lang en onhandig, maar wel echt: wat ervoor staat, bepaalt de bank zelf.' },
      { stukken: ['https://', 'inlog-controle.com', '/jebank.nl', '/mijn'], goed: 1, nep: true, uitleg: 'Klopt: inlog-controle.com. “jebank.nl” staat na de streep en is dus alleen een map op zijn site. Nep.' },
      { stukken: ['https://', 'www.', 'jebank.nl.', 'klant-hulp.net', '/start'], goed: 3, nep: true, uitleg: 'Klopt: klant-hulp.net. Het echte adres zit erin, maar niet als laatste vóór de streep. Nep.' },
    ];
    let nu = 0;
    let missers = 0;
    let inEenKeer = 0;
    function toon() {
      const a = ADRESSEN[nu];
      missers = 0;
      $('[data-uit]').textContent = '';
      $('[data-volgende]').hidden = true;
      $('[data-stand]').textContent = 'Adres ' + (nu + 1) + ' van ' + ADRESSEN.length;
      $('[data-adres]').replaceChildren(...a.stukken.map((tekst, i) => {
        const knop = maak('button', '', tekst);
        knop.type = 'button';
        knop.addEventListener('click', () => kies(i, knop));
        return knop;
      }));
    }
    function kies(i, knop) {
      const a = ADRESSEN[nu];
      if (!$('[data-volgende]').hidden) return;
      if (i !== a.goed) {
        missers += 1;
        knop.classList.add('mis');
        $('[data-uit]').textContent = a.stukken[i].startsWith('/') ? 'Nee. Wat na de streep komt, is een map. Die naam mag iedereen kiezen.'
          : i === 0 ? 'Nee. Dit zegt alleen dat de verbinding op slot zit. Ook een nepsite heeft zo’n slotje.'
          : 'Nee. Dit is een voorvoegsel. Kijk verder naar rechts, tot vlak voor de streep.';
        return;
      }
      if (!missers) inEenKeer += 1;
      knop.classList.add(a.nep ? 'nep' : 'echt');
      $('[data-uit]').textContent = a.uitleg;
      const volgende = $('[data-volgende]');
      volgende.hidden = false;
      volgende.textContent = nu === ADRESSEN.length - 1 ? 'Nog een ronde' : 'Volgende adres';
      if (nu === ADRESSEN.length - 1) $('[data-stand]').textContent = inEenKeer + ' van de ' + ADRESSEN.length + ' in één keer goed';
    }
    $('[data-volgende]').addEventListener('click', () => {
      nu = (nu + 1) % ADRESSEN.length;
      if (nu === 0) inEenKeer = 0;
      toon();
    });
    toon();
  });

  /* ---- De ladder ---- */
  proef('ladder', (el, $) => {
    // twee woorden komen onder elkaar, dan past de naam op een telefoon boven zijn staaf
    const naam = (x, y, woorden) => {
      const el = teken('text', { x, y, 'text-anchor': 'middle' });
      const delen = woorden.split(' ');
      delen.forEach((w, i) => el.append(teken('tspan', { x, dy: i ? '1.05em' : (1 - delen.length) * 1.05 + 'em' }, w)));
      return el;
    };
    const TREDEN = ['Eén wachtwoord voor alles', 'Een ander wachtwoord per site', 'Een wachtwoordmanager', 'Een code per sms', 'Een code uit een app', 'Een passkey', 'Een sleutel in je hand', 'Twee sleutels en herstelcodes'];
    // `reikt`: de hoogste trede waarop deze aanval nog werkt
    const AANVALLEN = [
      { naam: 'Gestolen lijst', reikt: 1, zin: 'een gestolen wachtwoord van een andere site' },
      { naam: 'Raden', reikt: 2, zin: 'het raden van een zelfbedacht wachtwoord' },
      { naam: 'Gekaapt nummer', reikt: 4, zin: 'iemand die je telefoonnummer kaapt' },
      { naam: 'Nepsite', reikt: 5, zin: 'een nepsite waar je zelf je wachtwoord of code intypt' },
      { naam: 'Zelf betalen', reikt: 8, zin: 'iemand die jou overhaalt om zelf te betalen' },
    ];
    const y = (t) => 440 - t * 48;
    AANVALLEN.forEach((a, i) => {
      const x = 250 + i * 122;
      const g = teken('g', { 'data-reikt': a.reikt });
      g.append(teken('rect', { x, y: y(a.reikt) - 14, width: 86, height: 460 - (y(a.reikt) - 14) }), naam(x + 43, y(a.reikt) - 24, a.naam));
      $('[data-aanvallen]').append(g);
    });
    TREDEN.forEach((naam, i) => $('[data-treden]').append(teken('path', { class: 'sport', d: 'M92 ' + y(i + 1) + ' H188' }), teken('text', { class: 'nr', x: 62, y: y(i + 1) + 6, 'text-anchor': 'middle' }, String(i + 1))));
    const schuif = $('#trede-schuif');
    function toon() {
      const t = Number(schuif.value);
      $('#trede-uit').textContent = t + ': ' + TREDEN[t - 1].toLowerCase();
      $('[data-pop]').style.transform = 'translateY(' + y(t) + 'px)';
      el.querySelectorAll('[data-reikt]').forEach((g) => g.classList.toggle('raakt', Number(g.dataset.reikt) >= t));
      const raak = AANVALLEN.filter((a) => a.reikt >= t).map((a) => a.zin);
      $('[data-uit]').textContent = raak.length === 1 ? 'Er blijft één aanval over: ' + raak[0] + '. Daar helpt geen slot tegen.'
        : 'Je bent nog te raken door ' + raak.slice(0, -1).join(', ') + ' en ' + raak.at(-1) + '.';
    }
    schuif.addEventListener('input', toon);
    toon();
  });

  /* ---- Het doorgezaagde slot ---- */
  proef('slot', (el, $, $$) => {
    const KLEUREN = [['blauw', '#57b1f2'], ['paars', '#a78bea'], ['roze', '#f58fb4'], ['oranje', '#ff9a5c'], ['cyaan', '#2fb5c4']];
    const HOOGTES = 6;
    const STAP = 14;
    const LIJN = 190; // hoogte van de scheidslijn in de tekening
    const x = (i) => 306 + i * 92;
    const tand = (h) => 312 - h * STAP; // bovenkant van de sleutel bij hoogte h
    const ONDERDELEN = [
      ['Veer', 'De veer duwt alles naar beneden, zodat de pinnen altijd op de sleutel rusten.', 128, 26, x(0), 66],
      ['Stalen pin', 'Boven elke gekleurde pin zit een stalen pin. Steekt die door de rode lijn, dan zit de binnenkant vast en draait er niets.', 128, 84, x(0) - 14, 128],
      ['Rode lijn', 'Hier zit de snede tussen de vaste buitenkant en het draaibare binnenste. Alleen als geen enkele pin hier doorheen steekt, kan het slot draaien.', 128, 142, 250, LIJN],
      ['Gekleurde pin', 'Elke gekleurde pin heeft een andere lengte. Dat verschil is het geheim van dit slot.', 690, 392, x(4) + 8, 250],
      ['Sleutel', 'Elke tand tilt één pin op. Een klein beetje te hoog of te laag is al genoeg om vast te zitten.', 128, 392, 180, 322],
    ];
    const tekening = $('[data-snede]');
    const smal = matchMedia('(max-width: 700px)');
    // op een telefoon vallen het oog van de sleutel en de namen weg, zodat de pinnen groter worden
    const SMAL = [[196, 60], [196, 112], [196, LIJN], [724, 326], [196, 356]];
    const dicht = $('[data-dekplaat]');
    let geheim = [];
    let tanden = [];
    let open = false;
    let pogingen = 0;
    let gekozen = 0;

    function vorm() {
      const punten = tanden.map((h, i) => 'L' + (x(i) - 14) + ' ' + tand(h) + 'H' + (x(i) + 14)).join('');
      return 'M150 306H252' + punten + 'L' + (x(4) + 44) + ' 318L' + (x(4) + 30) + ' 336H150Z';
    }
    const vak = (vx, vy, b, h, kleur, extra) => '<rect x="' + vx + '" y="' + vy + '" width="' + b + '" height="' + h + '" fill="' + kleur + '" stroke="var(--ti)" stroke-width="2.6" ' + (extra || '') + '/>';
    function teken() {
      tekening.setAttribute('viewBox', smal.matches ? '156 10 624 382' : '0 0 800 420');
      let s = '<path d="M236 24H770V376H236Z" fill="#9db4bd"/><path d="M236 24H770V44H236Z" fill="#cfdce1"/>'
        + '<path d="M236 ' + LIJN + 'H770V352H236Z" fill="#ffdc8a"/><path d="M236 296H770V352H236Z" fill="#e0921a"/><path d="M236 300H752V342H236Z" fill="#7a4a12"/>';
      tanden.forEach((h, i) => {
        const top = tand(h) - (tand(geheim[i]) - LIJN); // bovenkant van de gekleurde pin
        s += '<path d="M' + (x(i) - 20) + ' 44H' + (x(i) + 20) + 'V300H' + (x(i) - 20) + 'Z" fill="#f4f8f9"/>';
        const onder = open ? LIJN : top;
        const veerlengte = onder - 50 - 44;
        const slag = Array.from({ length: 6 }, (_, k) => 'L' + (x(i) + (k % 2 ? -12 : 12)) + ' ' + (44 + veerlengte * (k + 0.5) / 6).toFixed(1)).join('');
        s += '<path d="M' + x(i) + ' 44' + slag + 'L' + x(i) + ' ' + (onder - 50) + '" fill="none" stroke="var(--ti)" stroke-width="3" stroke-linejoin="round"/>';
        s += vak(x(i) - 16, onder - 50, 32, 50, '#cfdce1');
        s += '<path d="M' + (x(i) - 16) + ' ' + top + 'h32V' + (tand(h) - 10) + 'l-10 10h-12l-10 -10Z" fill="' + KLEUREN[i][1] + '" stroke="var(--ti)" stroke-width="2.6" stroke-linejoin="round"/>';
        if (top - LIJN === 0) s += '<path d="M' + (x(i) - 6) + ' ' + (LIJN + 14) + 'l5 6l9 -11" fill="none" stroke="var(--ti)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>';
      });
      s += '<path d="' + vorm() + '" fill="#ffc23d" stroke="var(--ti)" stroke-width="2.6" stroke-linejoin="round"/>';
      s += '<path d="M236 ' + LIJN + 'H770" stroke="#d7372a" stroke-width="4" stroke-dasharray="' + (open ? 'none' : '12 7') + '"/>';
      s += '<path d="M236 24H770V376H236Z" fill="none" stroke="var(--ti)" stroke-width="3.4" stroke-linejoin="round"/>';
      if (dicht.checked && !open) s += '<path d="M236 24H770V376H236Z" fill="#cfdce1" stroke="var(--ti)" stroke-width="3.4"/><path d="M236 24H770V44H236Z" fill="#e6eef1"/><circle cx="503" cy="200" r="62" fill="#ffc23d" stroke="var(--ti)" stroke-width="3"/><text x="503" y="222" text-anchor="middle" class="vraagteken">?</text>';
      // het oog van de sleutel; is het slot open, dan is hij gedraaid en zie je hem van opzij
      s += open
        ? '<path d="M74 312H150V330H74Z" fill="#e0921a" stroke="var(--ti)" stroke-width="2.6" stroke-linejoin="round"/>'
        : '<circle cx="104" cy="318" r="52" fill="#ffc23d" stroke="var(--ti)" stroke-width="2.6"/><path d="M56 334a52 52 0 0 0 96 0a60 60 0 0 1 -96 0Z" fill="#e0921a"/><circle cx="92" cy="318" r="17" fill="#fff" stroke="var(--ti)" stroke-width="2.6"/>';
      // voorkant van het slot: het binnenste draait echt
      s += '<g transform="translate(60 208)"><circle r="40" fill="#9db4bd" stroke="var(--ti)" stroke-width="2.6"/><g transform="rotate(' + (open ? 90 : 0) + ')"><circle r="26" fill="#ffdc8a" stroke="var(--ti)" stroke-width="2.6"/><path d="M0 -14V14" stroke="var(--ti)" stroke-width="7" stroke-linecap="round"/></g></g>';
      if (!dicht.checked || open) {
        ONDERDELEN.forEach(([naam, , ox, oy, nx, ny], i) => {
          const [bx, by] = smal.matches ? SMAL[i] : [ox, oy];
          const breed = naam.length * 8.2 + 46;
          s += '<g data-cijfer="' + i + '" class="' + (i === gekozen ? 'aan' : '') + '"><path class="wijzer" d="M' + bx + ' ' + by + 'L' + nx + ' ' + ny + '"/><circle class="wijzer-punt" cx="' + nx + '" cy="' + ny + '" r="4"/>'
            + '<g class="nummer" transform="translate(' + bx + ' ' + by + ')"><g class="schaal"><g class="naambord"><rect x="' + (14 - breed) + '" y="-14" width="' + breed + '" height="28" rx="14"/><text x="-20" dy=".35em" text-anchor="end">' + naam + '</text></g><circle class="rondje" r="14"/><text class="nr" dy=".35em" text-anchor="middle">' + (i + 1) + '</text></g></g></g>';
        });
      }
      tekening.innerHTML = s;
    }
    function kies(i) {
      gekozen = i;
      $$('[data-uitlegknoppen] button').forEach((k, j) => k.setAttribute('aria-pressed', String(j === i)));
      $('[data-uitlegtekst]').textContent = ONDERDELEN[i][1];
      teken();
    }
    function toon() {
      $$('[data-hoogte]').forEach((o, i) => { o.textContent = tanden[i]; });
      $$('.tand button').forEach((k) => {
        const h = tanden[Number(k.dataset.pin)] + Number(k.dataset.stap);
        k.disabled = h < 1 || h > HOOGTES;
      });
      teken();
    }
    function begin() {
      geheim = KLEUREN.map(() => 1 + Math.floor(Math.random() * HOOGTES));
      // alle tanden beginnen gelijk; past dat toevallig al ergens, dan is dat mooi meegenomen
      tanden = KLEUREN.map(() => 3);
      if (geheim.every((g) => g === 3)) geheim[0] = 5;
      open = false;
      pogingen = 0;
      $('[data-uit]').textContent = 'De sleutel zit erin, maar draait nog niet.';
      toon();
    }
    KLEUREN.forEach(([naam, kleur], i) => {
      const vakje = maak('div', 'tand');
      vakje.style.setProperty('--pin', kleur);
      [['hoger', 1, '▲'], ['lager', -1, '▼']].forEach(([woord, stap, teken_], k) => {
        const knop = maak('button', '', teken_);
        knop.type = 'button';
        knop.dataset.pin = i;
        knop.dataset.stap = stap;
        knop.setAttribute('aria-label', 'Tand onder de pin ' + naam + ' ' + woord);
        knop.addEventListener('click', () => {
          tanden[i] += stap;
          if (open) $('[data-uit]').textContent = 'Een andere tand: het slot zit weer vast.';
          open = false;
          toon();
        });
        if (k) { const stand = maak('output', ''); stand.dataset.hoogte = ''; vakje.append(stand); }
        vakje.append(knop);
      });
      vakje.append(maak('span', '', naam));
      $('[data-tanden]').append(vakje);
    });
    ONDERDELEN.forEach(([naam], i) => {
      const knop = maak('button');
      knop.type = 'button';
      knop.append(maak('b', '', String(i + 1)), naam);
      knop.addEventListener('click', () => kies(i));
      $('[data-uitlegknoppen]').append(knop);
    });
    tekening.addEventListener('click', (e) => { const g = e.target.closest('[data-cijfer]'); if (g) kies(Number(g.dataset.cijfer)); });
    $('[data-draai]').addEventListener('click', () => {
      if (open) return;
      pogingen += 1;
      const mis = geheim.filter((g, i) => g !== tanden[i]).length;
      open = !mis;
      const keer = pogingen === 1 ? 'in één poging' : 'na ' + getal(pogingen) + ' pogingen';
      $('[data-uit]').textContent = open ? 'Open. Alle pinnen staan op de rode lijn en het slot draait, ' + keer + '. Er waren 7.776 sleutels mogelijk.'
        : dicht.checked ? 'Hij draait niet. Poging ' + getal(pogingen) + ' van hooguit 7.776. Welke tand er fout is, zegt het slot niet.'
        : 'Hij draait niet: ' + (mis === 1 ? 'één pin staat' : mis + ' pinnen staan') + ' niet op de rode lijn. Zoek de pinnen zonder vinkje.';
      toon();
    });
    $('[data-nieuw]').addEventListener('click', begin);
    dicht.addEventListener('change', toon);
    smal.addEventListener('change', teken);
    begin();
    kies(0);
  });

  /* ---- Hoe lang raadt een computer? ---- */
  proef('wachtwoord', (el, $, $$) => {
    const PER_SECONDE = 1e11;
    const SOORT = { letters: { ruimte: 26, max: 20, een: 'tekens' }, alles: { ruimte: 94, max: 20, een: 'tekens' }, woorden: { ruimte: 7776, max: 8, een: 'woorden' } };
    const WOORDEN = ['kaars', 'tractor', 'wolk', 'banaan', 'sleutel', 'vijver', 'trompet', 'jas'];
    const LETTERS = 'qvmzkxhtwbajfrdpgucy';
    const ALLES = 'k7%Qx!r2Lw&9Zt@4mP#e';
    const schuif = $('#ww-lengte');
    const JAAR = 31557600;
    function tijd(s) {
      if (s < 1) return 'minder dan een seconde';
      const stap = [[60, 1, 'seconde', 'seconden'], [3600, 60, 'minuut', 'minuten'], [86400, 3600, 'uur', 'uur'], [JAAR, 86400, 'dag', 'dagen'], [1e6 * JAAR, JAAR, 'jaar', 'jaar']].find(([tot]) => s < tot);
      if (stap) { const n = Math.round(s / stap[1]); return 'ongeveer ' + getal(n) + ' ' + (n === 1 ? stap[2] : stap[3]); }
      const jaren = s / JAAR;
      return jaren > 1.38e10 ? 'langer dan het heelal bestaat' : jaren >= 1e9 ? 'ongeveer ' + getal(Math.round(jaren / 1e9)) + ' miljard jaar' : 'ongeveer ' + getal(Math.round(jaren / 1e6)) + ' miljoen jaar';
    }
    function toon() {
      const naam = $$('input[name=ww-soort]').find((r) => r.checked).value;
      const soort = SOORT[naam];
      schuif.min = naam === 'woorden' ? 1 : 4;
      schuif.max = soort.max;
      const n = Number(schuif.value);
      $('[data-eenheid]').textContent = 'Aantal ' + soort.een;
      $('#ww-uit').textContent = n;
      $('[data-voorbeeld]').textContent = naam === 'woorden' ? WOORDEN.slice(0, n).join(' ') : (naam === 'letters' ? LETTERS : ALLES).slice(0, n);
      // gemiddeld is het halverwege raak
      const s = Math.pow(soort.ruimte, n) / PER_SECONDE / 2;
      $('[data-vul]').style.width = Math.max(1, Math.min(100, (Math.log10(s) + 3) / 24.6 * 100)) + '%';
      $('[data-vul]').dataset.sterk = s > 100 * JAAR ? '1' : '';
      $('[data-uit]').textContent = 'Zo lang doet de computer erover: ' + tijd(s) + '.';
    }
    $$('input[name=ww-soort]').forEach((r) => r.addEventListener('change', () => {
      schuif.max = 20;
      schuif.min = 1;
      schuif.value = r.value === 'woorden' ? 4 : 8;
      toon();
    }));
    schuif.addEventListener('input', toon);
    toon();
  });

  /* ---- Hoe lang moet het geheim blijven? ---- */
  proef('geheim', (el, $) => {
    const BEGIN = 2026;
    const x = (jaar) => 20 + (Math.min(jaar, 2066) - BEGIN) * 17;
    function toon() {
      const jaren = Number($('#geheim-jaren').value);
      const komst = Number($('#komst').value);
      const tot = BEGIN + jaren;
      $('#geheim-uit').textContent = jaren === 0 ? 'tot morgen' : jaren + ' jaar, tot ' + tot;
      $('#komst-uit').textContent = komst;
      const lijn = $('[data-lijn]');
      lijn.replaceChildren(
        teken('rect', { class: 'kans', x: x(2030), y: 20, width: x(2040) - x(2030), height: 92 }),
        teken('text', { x: x(2035), y: 14, 'text-anchor': 'middle' }, 'verwacht: 2030 tot 2040'),
        teken('rect', { class: 'geheim' + (tot > komst ? ' open' : ''), x: x(BEGIN), y: 46, width: Math.max(4, x(tot) - x(BEGIN)), height: 30, rx: 6 }),
        teken('path', { class: 'komst', d: 'M' + x(komst) + ' 20 V112' }),
        teken('path', { class: 'as', d: 'M20 112 H700' }),
        ...[2026, 2036, 2046, 2056, 2066].map((j) => teken('text', { x: x(j), y: 136, 'text-anchor': j === 2026 ? 'start' : j === 2066 ? 'end' : 'middle' }, String(j))),
      );
      $('[data-uit]').textContent = tot > komst
        ? 'Te laat: als de quantumcomputer er is, moeten deze gegevens nog ' + (tot - komst) + ' jaar geheim blijven. Zulke gegevens moeten nu al anders worden versleuteld.'
        : 'Op tijd. Tegen de tijd dat de computer er is, hoeft dit niet meer geheim te zijn. Dat geldt voor de meeste dingen die je verstuurt.';
    }
    ['#geheim-jaren', '#komst'].forEach((s) => $(s).addEventListener('input', toon));
    toon();
  });

  /* ---- DDoS ---- */
  proef('ddos', (el, $) => {
    const ECHT = 5; // echte bezoekers per seconde
    const doek = $('[data-doek]');
    const ctx = doek.getContext('2d');
    const DEUR = 1080;
    let bezoekers = [];
    let vorige = 0;
    let spaarEcht = 0;
    let spaarNep = 0;
    let spaarDeur = 0;
    let inBeeld = false;
    let stand;
    const waarde = (s) => Number($(s).value);
    function lees() {
      const nep = waarde('#nep') * 50;
      const deur = waarde('#deur-breed') * 5;
      const doorgelaten = $('#filter').checked ? nep / 10 : nep;
      stand = { nep, deur, doorgelaten };
      $('#nep-uit').textContent = getal(nep);
      $('#deur-uit').textContent = deur;
      // wie er aan de beurt komt is toeval: echt en nep staan in dezelfde rij
      const echt = ECHT * 10;
      const kans = Math.min(1, deur / (echt + doorgelaten));
      const binnen = Math.round(kans * 100);
      $('[data-uit]').textContent = binnen === 100 ? 'Al het gewone bezoek wordt verwerkt.'
        : binnen >= 50 ? 'Het wordt druk: ' + binnen + ' van de 100 echte bezoekers komen binnen.'
        : 'De site ligt eruit voor de meeste mensen: ' + binnen + ' van de 100 echte bezoekers komen nog binnen.';
    }
    const kleur = (naam) => getComputedStyle(el).getPropertyValue(naam).trim();
    function tekenDoek() {
      const { width: b, height: h } = doek;
      const gat = 40 + stand.deur * 1.4;
      ctx.clearRect(0, 0, b, h);
      ctx.fillStyle = kleur('--ti');
      ctx.fillRect(DEUR, 0, 18, h / 2 - gat / 2);
      ctx.fillRect(DEUR, h / 2 + gat / 2, 18, h / 2 - gat / 2);
      ctx.font = '600 ' + Math.max(28, 13 * b / (doek.clientWidth || b)) + 'px Inter, sans-serif';
      ctx.fillText('de website', DEUR + 34, 54);
      if ($('#filter').checked) { ctx.fillStyle = '#e0921a'; ctx.fillRect(556, 20, 16, h - 40); ctx.fillStyle = kleur('--ti'); ctx.fillText('filter', 584, 50); }
      bezoekers.forEach((p) => {
        ctx.fillStyle = p.nep ? '#ff7564' : '#1f8f61';
        ctx.beginPath();
        if (p.nep) ctx.rect(p.x - 8, p.y - 8, 16, 16); else ctx.arc(p.x, p.y, 11, 0, 7);
        ctx.fill();
      });
    }
    function nieuw(nep) { bezoekers.push({ nep, x: -20, y: 30 + Math.random() * 360, v: 260 + Math.random() * 120, langs: false }); }
    function stap(nu) {
      if (!inBeeld) return;
      const dt = Math.min(0.05, (nu - vorige) / 1000);
      vorige = nu;
      // de tekening toont een tiende van de echte aantallen
      spaarEcht += ECHT * dt;
      spaarNep += stand.nep / 10 * dt;
      while (spaarEcht >= 1) { nieuw(false); spaarEcht -= 1; }
      while (spaarNep >= 1) { if (bezoekers.length < 420) nieuw(true); spaarNep -= 1; }
      spaarDeur = Math.min(3, spaarDeur + stand.deur / 10 * dt);
      const rij = bezoekers.filter((p) => !p.binnen).length;
      bezoekers.forEach((p) => {
        if (p.binnen) { p.x += p.v * 1.4 * dt; return; }
        if ($('#filter').checked && p.nep && !p.langs && p.x > 540) { if (Math.random() < 0.9) p.weg = true; p.langs = true; }
        const grens = DEUR - 20 - Math.min(480, rij * 1.6) * p.v / 380 * (0.2 + (p.y % 80) / 80);
        if (p.x < grens) p.x = Math.min(grens, p.x + p.v * dt);
      });
      const wachtend = bezoekers.filter((p) => !p.binnen && p.x > DEUR - 520);
      while (spaarDeur >= 1 && wachtend.length) {
        const p = wachtend.splice(Math.floor(Math.random() * wachtend.length), 1)[0];
        p.binnen = true; p.x = Math.max(p.x, DEUR - 10); p.y = doek.height / 2 + (Math.random() - 0.5) * 40;
        spaarDeur -= 1;
      }
      bezoekers = bezoekers.filter((p) => !p.weg && p.x < doek.width + 30);
      tekenDoek();
      requestAnimationFrame(stap);
    }
    ['#nep', '#deur-breed', '#filter'].forEach((s) => $(s).addEventListener('input', () => { lees(); if (rustig) stil(); }));
    // bij 'minder beweging' één stilstaand beeld in plaats van een film
    function stil() {
      bezoekers = Array.from({ length: Math.min(300, 6 + (stand.doorgelaten / 8)) }, (_, i) => ({ nep: i > 5, x: DEUR - 30 - Math.random() * 480, y: 30 + Math.random() * 360 }));
      tekenDoek();
    }
    lees();
    if (rustig) stil();
    else new IntersectionObserver(([t]) => {
      const begon = !inBeeld && t.isIntersecting;
      inBeeld = t.isIntersecting;
      if (begon) { vorige = performance.now(); requestAnimationFrame(stap); }
    }).observe(doek);
  });

  /* ---- Geld terug ---- */
  proef('geldkaart', (el, $) => {
    const VRAGEN = {
      start: { vraag: 'Wie drukte op akkoord?', keuzes: [['Iemand anders, zonder dat ik het wist', 'inbraak'], ['Ik zelf', 'zelf'], ['Er is geld afgeschreven door een bedrijf', 'incasso']] },
      zelf: { vraag: 'Hoe betaalde je?', keuzes: [['Overboeking of iDEAL', 'wie'], ['Creditcard', 'creditcard']] },
      wie: { vraag: 'Deed de oplichter zich voor als jouw eigen bank?', keuzes: [['Ja, hij zei dat hij van mijn bank was', 'helpdesk'], ['Nee, iemand anders', 'niet']] },
      incasso: { vraag: 'Gaf je dat bedrijf ooit toestemming?', keuzes: [['Ja, maar het klopt niet', 'acht'], ['Nee, nooit', 'dertien']] },
    };
    const EINDES = {
      inbraak: ['groen', 'Meestal wel', 'De bank moet het in beginsel terugbetalen. Alleen als je heel erg onvoorzichtig was, hoeft dat niet, en die lat ligt hoog. Bel direct.', '#iemand-anders-haalde-het-geld-weg-krijg-ik-het-terug'],
      helpdesk: ['oranje', 'Misschien', 'Dit heet bankhelpdeskfraude. Banken betalen dan soms uit vrije wil. Doe aangifte en verzamel bewijs dat hij zich voordeed als je bank. Er komt een Europese wet die dit verplicht maakt, maar die geldt nog niet.', '#ik-heb-het-zelf-overgemaakt-krijg-ik-het-terug'],
      niet: ['rood', 'Meestal niet', 'Je drukte zelf op akkoord. Dan hoeft de bank niet terug te betalen, ook niet als je bent bedrogen. Bel toch meteen: soms is de betaling nog tegen te houden.', '#ik-heb-het-zelf-overgemaakt-krijg-ik-het-terug'],
      creditcard: ['oranje', 'Misschien', 'Vraag het eerst aan de verkoper. Lukt dat niet, vraag dan je creditcardmaatschappij om een terugbetaling. Dat heet chargeback.', '#welke-betalingen-kan-ik-zelf-terugdraaien'],
      acht: ['groen', 'Ja, binnen acht weken', 'Een incasso kun je zelf terugboeken in je bankapp. Je hoeft geen reden te geven.', '#welke-betalingen-kan-ik-zelf-terugdraaien'],
      dertien: ['groen', 'Ja, tot dertien maanden', 'Zonder geldige toestemming kan het veel langer. Vraag je bank om het terug te halen.', '#welke-betalingen-kan-ik-zelf-terugdraaien'],
    };
    let route = [];
    function toon(focus) {
      const id = route.length ? route.at(-1).naar : 'start';
      $('[data-pad]').replaceChildren(...route.map((r, i) => {
        const li = maak('li');
        const knop = maak('button', '', r.tekst);
        knop.type = 'button';
        knop.title = 'Terug naar deze vraag';
        knop.addEventListener('click', () => { route = route.slice(0, i); toon(true); });
        li.append(knop);
        return li;
      }));
      const vak = $('[data-vraag]');
      if (EINDES[id]) {
        const [kleur, kop, tekst, href] = EINDES[id];
        const blok = maak('div', 'einde ' + kleur);
        const lees = Object.assign(maak('a', '', 'Lees hoe het precies zit'), { href });
        const p = maak('p');
        p.append(lees);
        blok.append(maak('p', 'einde-kop', kop), maak('p', '', tekst), p);
        vak.replaceChildren(blok);
      } else {
        const kop = maak('p', 'vraagkop', VRAGEN[id].vraag);
        const rij = maak('div', 'keuzerij');
        VRAGEN[id].keuzes.forEach(([tekst, naar]) => {
          const knop = maak('button', 'knop licht', tekst);
          knop.type = 'button';
          knop.addEventListener('click', () => { route.push({ tekst, naar }); toon(true); });
          rij.append(knop);
        });
        vak.replaceChildren(kop, rij);
      }
      if (focus) { vak.tabIndex = -1; vak.focus({ preventScroll: true }); }
    }
    toon();
  });

  /* ---- Twaalf deuren ---- */
  proef('soms', (el, $, $$) => {
    const DEUREN = ['Bank', 'E-mail', 'WhatsApp', 'Foto’s', 'Webwinkel', 'Zorg', 'Muziek', 'Werk', 'Forum', 'Spelletjes', 'Energie', 'Reisbureau'];
    const DICHT = [true, false, false, false, false, false, false, false, false, false, false, false];
    let bezig = false;
    // een deur in de tekenstijl: dicht met een hangslot, of op een kier met het donker erachter
    const lijn = 'stroke="var(--ti)" stroke-width="2.4" stroke-linejoin="round"';
    const DEUR = '<svg viewBox="0 0 74 104" aria-hidden="true"><path d="M2 98H72" ' + lijn + '/><rect x="10" y="6" width="54" height="92" fill="#fff" ' + lijn + '/>'
      + '<g class="op-slot"><rect x="15" y="11" width="44" height="87" fill="#3dbf88" ' + lijn + '/><path d="M21 18H53V46H21ZM21 54H53V90H21Z" fill="#9fe0c2"/>'
      + '<path d="M40 63v-6a7 7 0 0 1 14 0v6" fill="none" stroke="var(--ti)" stroke-width="6"/><path d="M40 63v-6a7 7 0 0 1 14 0v6" fill="none" stroke="#9db4bd" stroke-width="2.6"/>'
      + '<rect x="35" y="62" width="24" height="19" rx="3" fill="#ffc23d" ' + lijn + '/><path d="M47 69v5" stroke="var(--ti)" stroke-width="4" stroke-linecap="round"/></g>'
      + '<g class="op-een-kier"><rect x="15" y="11" width="44" height="87" fill="#44626d" ' + lijn + '/><path d="M15 98V11L42 20V103Z" fill="#ff7564" ' + lijn + '/><path d="M21 48V21L36 26V51ZM21 91V58L36 60V94Z" fill="#ffb3a8"/><circle cx="37" cy="55.5" r="2.6" fill="#ffc23d"/></g></svg>';
    const rij = $('[data-deuren]');
    DEUREN.forEach((naam, i) => {
      const knop = maak('button', 'deurtje');
      knop.type = 'button';
      knop.innerHTML = DEUR;
      knop.append(maak('span', '', naam));
      knop.addEventListener('click', () => { if (bezig) return; DICHT[i] = !DICHT[i]; toon(); });
      rij.append(knop);
    });
    function toon() {
      $$('.deurtje').forEach((k, i) => { k.className = 'deurtje' + (DICHT[i] ? ' dicht' : ''); k.setAttribute('aria-pressed', String(DICHT[i])); });
      const n = DICHT.filter(Boolean).length;
      $('[data-uit]').textContent = n + ' van de 12 deuren op slot. ' + (n === 0 ? 'Je gebruikt dus nergens twee-staps-inloggen.' : n === 12 ? 'Gebruik je het overal? Ja. Volgens het CBS kan ongeveer een kwart van de mensen dat zeggen.' : 'Op de vraag of je twee-staps-inloggen gebruikt, zeg je nu eerlijk ja. Toch staan de andere deuren nog open.');
    }
    $('[data-stuur]').addEventListener('click', async () => {
      if (bezig) return;
      bezig = true;
      toon();
      const volgorde = DEUREN.map((_, i) => i).sort(() => Math.random() - 0.5);
      let pogingen = 0;
      let raak = -1;
      for (const i of volgorde) {
        const deur = $$('.deurtje')[i];
        pogingen += 1;
        deur.classList.add('voelt');
        await wacht(170);
        deur.classList.remove('voelt');
        if (!DICHT[i]) { raak = i; deur.classList.add('open-gegaan'); break; }
      }
      $('[data-uit]').textContent = raak === -1 ? 'Twaalf accounts geprobeerd, geen enkel open.'
        : 'Binnen bij poging ' + pogingen + ', via ' + DEUREN[raak].toLowerCase() + '.' + (raak === 1 ? ' En met je e-mail kan hij de andere wachtwoorden laten vervangen.' : ' Eén open deur is genoeg.');
      bezig = false;
    });
    $('[data-alles]').addEventListener('click', () => { if (!bezig) { DICHT.fill(true); toon(); } });
    $('[data-leeg]').addEventListener('click', () => { if (!bezig) { DICHT.fill(false); toon(); } });
    toon();
  });

  /* ---- Reservekopieën ---- */
  proef('kopie', (el, $, $$) => {
    const vak = (w) => $$('input').find((v) => v.value === w);
    const heeft = (w) => vak(w).checked;
    function toon() {
      if (!heeft('schijf')) vak('vast').checked = false;
      vak('vast').disabled = !heeft('schijf');
      ['laptop', 'schijf', 'internet', 'familie'].forEach((p) => { const g = $('[data-plek="' + p + '"]'); g.classList.toggle('staat', heeft(p)); g.classList.remove('stuk'); });
      $('[data-snoer]').classList.toggle('staat', heeft('vast'));
      const n = ['laptop', 'schijf', 'internet', 'familie'].filter(heeft).length;
      $('[data-uit]').textContent = n === 1 ? 'Eén exemplaar, op één plek. Laat er nu iets misgaan.' : 'Je hebt ' + n + ' exemplaren. Laat er nu iets misgaan.';
    }
    const RAMPEN = {
      stuk: { weg: () => ['laptop'], zin: 'De laptop doet niets meer.' },
      gijzel: { weg: () => heeft('vast') ? ['laptop', 'schijf'] : ['laptop'], zin: 'Gijzelsoftware zet alles op slot wat aan de laptop hangt.' },
      brand: { weg: () => ['laptop', 'schijf'], zin: 'Alles in huis is weg.' },
    };
    $$('[data-ramp]').forEach((k) => k.addEventListener('click', () => {
      toon();
      const ramp = RAMPEN[k.dataset.ramp];
      const weg = ramp.weg();
      weg.filter(heeft).forEach((p) => $('[data-plek="' + p + '"]').classList.add('stuk'));
      const over = ['laptop', 'schijf', 'internet', 'familie'].filter((p) => heeft(p) && !weg.includes(p));
      const NAAM = { laptop: 'op de laptop', schijf: 'op de losse schijf', internet: 'op internet', familie: 'bij familie' };
      $('[data-uit]').textContent = ramp.zin + ' ' + (over.length ? 'Je foto’s staan nog ' + over.map((p) => NAAM[p]).join(' en ') + '.' + (over.length === 1 ? ' Dat is wel je laatste exemplaar.' : ' Er is ook nog een reserve.') : 'Er is geen exemplaar over.');
    }));
    $$('input').forEach((v) => v.addEventListener('change', toon));
    toon();
  });

  /* ---- Telefoon in de gracht ---- */
  proef('kwijt', (el, $, $$) => {
    const heeft = (w) => $$('input').find((v) => v.value === w).checked;
    const terug = () => { $('[data-telefoon]').classList.remove('gevallen'); $('[data-deur]').classList.remove('open'); $('[data-uit]').textContent = ''; $('[data-gooi]').textContent = 'Neem de telefoon weg'; };
    $('[data-gooi]').addEventListener('click', async () => {
      if ($('[data-telefoon]').classList.contains('gevallen')) { terug(); return; }
      $('[data-telefoon]').classList.add('gevallen');
      $('[data-gooi]').textContent = 'Zet de telefoon terug';
      await wacht(900);
      const ww = heeft('sync') && heeft('hoofd');
      const slot = heeft('codes') || heeft('tweede');
      $('[data-deur]').classList.toggle('open', ww && slot);
      $('[data-uit]').textContent = ww && slot ? 'Je bent weer binnen. Je wachtwoorden staan nog in de kluis, en ' + (heeft('tweede') ? 'je tweede toestel of beveiligingssleutel' : 'een herstelcode') + ' opent het tweede slot.'
        : ww ? 'Je komt er niet in. Je hebt je wachtwoorden nog, maar het tweede slot vraagt om een code van de telefoon die je niet meer hebt. Met herstelcodes op papier was dat wel gelukt.'
        : slot ? 'Je komt er niet in. Het tweede slot kan wel open, maar je kunt niet bij je wachtwoorden: ze stonden alleen op je telefoon, of je weet het wachtwoord van de kluis niet.'
        : 'Je staat buiten. Nu moet je bij elk bedrijf apart bewijzen dat jij het bent. Dat kan dagen duren, en soms lukt het niet.';
    });
    $$('input').forEach((v) => v.addEventListener('change', terug));
  });

  /* ---- Een echt fort: zoek de onderdelen op de foto ---- */
  proef('echtfort', (el, een) => {
    const LAGEN = [
      { naam: 'Gracht', vraag: 'Waar houdt het fort iedereen op afstand?', tekst: 'De gracht. Wie wil inbreken, moet eerst het water over. Bij jou doet een app dat die voor elk account een ander wachtwoord onthoudt: één gestolen sleutel brengt de inbreker dan niet verder.', x: 380, y: 590, vlak: 'M20 440 L230 388 L262 398 L690 512 L668 545 L820 610 L1080 700 L1165 722 L1200 690 L1206 540 L1100 460 L1190 365 L1280 350 V797 H560 L440 700 L120 490 Z M470 345 L606 310 L606 370 L770 402 L925 338 L836 326 L836 356 L770 378 L606 348 Z' },
      { naam: 'Wal', vraag: 'Wat beschermt het fort tegen kanonskogels van buiten?', tekst: 'De wal. Een dikke, schuine laag aarde die kogels smoort. Bij jou zijn dat de updates: ze maken zwakke plekken dicht voordat iemand ze gebruikt.', x: 1010, y: 590, vlak: 'M262 398 L305 345 L830 440 L1090 455 L1206 540 L1200 690 L1165 722 L820 610 L668 545 L690 512 Z' },
      { naam: 'Brug', vraag: 'Waar mag je wél naar binnen?', tekst: 'De brug. Er is maar één smalle weg naar binnen, dus de bewakers hoeven maar op één plek op te letten. Bij jou is dat het geheime woord dat je met je familie afspreekt: wie belt om geld, moet dat eerst noemen.', x: 112, y: 330, vlak: 'M28 412 L228 362 L236 392 L46 442 Z' },
      { naam: 'Poort', vraag: 'Waar word je gecontroleerd?', tekst: 'De poort. Hier staat iemand die vraagt wie je bent. Bij jou is dat het inloggen op je e-mail: een lang wachtwoord, met een code als tweede slot erbij.', x: 262, y: 232, vlak: 'M186 326 L304 326 L304 350 L264 392 L228 384 L186 360 Z' },
      { naam: 'Kasteel', vraag: 'Waar ligt wat echt niet weg mag?', tekst: 'Het kasteel, met nog een eigen gracht. Zelfs binnen de wal ligt het kostbaarste apart. Bij jou is dat een extra kopie van je foto’s en papieren, op een andere plek.', x: 720, y: 270, vlak: 'M604 352 V232 L630 182 L664 138 L692 184 L772 190 L800 158 L836 216 V352 L770 378 L712 368 Z' },
    ];
    const laag = een('[data-lagen]');
    const uit = een('[data-uit]');
    const vraag = een('[data-vraag]');
    const verder = een('[data-verder]');
    let nu = 0;
    let fouten = 0;
    LAGEN.forEach((l, i) => {
      l.vorm = teken('path', { class: 'laag', d: l.vlak, tabindex: 0, role: 'button', 'aria-label': 'Onderdeel ' + (i + 1) });
      l.vorm.addEventListener('click', () => kies(i));
      l.vorm.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          kies(i);
        }
      });
      l.bord = teken('g', { class: 'laagnaam' });
      l.bord.append(teken('rect', {}), teken('text', { x: l.x, y: l.y }, l.naam));
      l.bord.style.display = 'none';
    });
    laag.append(...LAGEN.map((l) => l.vorm), ...LAGEN.map((l) => l.bord));
    function toon(l) {
      l.vorm.classList.add('gevonden');
      l.vorm.setAttribute('aria-label', l.naam);
      l.bord.style.display = '';
      const maten = l.bord.lastChild.getBBox();
      Object.entries({ x: maten.x - 14, y: maten.y - 9, width: maten.width + 28, height: maten.height + 18, rx: 6 }).forEach(([k, v]) => l.bord.firstChild.setAttribute(k, v));
    }
    function stel() {
      fouten = 0;
      verder.hidden = true;
      uit.textContent = 'Tik het aan op de foto.';
      vraag.textContent = nu + 1 + ' van ' + LAGEN.length + '. ' + LAGEN[nu].vraag;
    }
    function slot() {
      nu = LAGEN.length;
      vraag.textContent = 'Vijf lagen, en toch ontsnapte er iemand';
      uit.textContent = 'De rechtsgeleerde Hugo de Groot zat hier om zijn politieke rol levenslang gevangen. Op 22 maart 1621 liet hij zich naar buiten dragen in een boekenkist. De bewakers hadden die kist al zo vaak zien gaan dat ze niet meer keken. De muren hielden stand, maar de bewakers letten niet meer op. Daarom gaat deze site niet alleen over beveiliging, maar ook over de trucs waarmee mensen worden misleid.';
      verder.hidden = false;
      verder.textContent = 'Zoek opnieuw';
    }
    function kies(i) {
      if (nu >= LAGEN.length || !verder.hidden) return;
      if (i !== nu) {
        fouten += 1;
        uit.textContent = i < 0 ? 'Daar zit het niet.' : LAGEN[i].vorm.classList.contains('gevonden') ? 'Dat was de ' + LAGEN[i].naam.toLowerCase() + ' al. Kijk verder.' : 'Nee, dat is iets anders. Kijk nog eens.';
        if (fouten >= 2) uit.textContent += ' Tip: zoek ' + (LAGEN[nu].naam === 'Kasteel' ? 'het ' : 'de ') + LAGEN[nu].naam.toLowerCase() + '.';
        return;
      }
      toon(LAGEN[i]);
      uit.textContent = LAGEN[i].tekst;
      verder.textContent = nu === LAGEN.length - 1 ? 'En hield het fort stand?' : 'Volgende laag';
      verder.hidden = false;
    }
    een('[data-mis]').addEventListener('click', () => kies(-1));
    verder.addEventListener('click', () => {
      if (nu >= LAGEN.length) {
        nu = 0;
        LAGEN.forEach((l) => {
          l.vorm.classList.remove('gevonden');
          l.bord.style.display = 'none';
        });
        stel();
      } else if (nu === LAGEN.length - 1) slot();
      else {
        nu += 1;
        stel();
      }
    });
    een('[data-toon]').addEventListener('click', () => {
      LAGEN.forEach(toon);
      slot();
    });
    stel();
  });
})();
