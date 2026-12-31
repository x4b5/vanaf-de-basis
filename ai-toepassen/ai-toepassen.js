/* De route van deze pagina: fouten in het resultaat aanwijzen, de inrichting uitbreiden, en onderdelen van de werkplek openen.
   Daarna de proefjes bij skills, hooks en subagents. Alles rekent in de browser, er draait geen AI mee. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const getal = n => Math.round(n).toLocaleString('nl-NL');
  const vellen = (n, soort) => ('<i' + (soort ? ' class="' + soort + '"' : '') + '></i>').repeat(n);

  /* ---------- de werkplek ---------- */
  const HULP = ['regels', 'koppeling', 'skill', 'sub', 'hook', 'artifact']; // in de volgorde van de cijfers
  const NAAM = { regels: 'CLAUDE.md', koppeling: 'MCP', skill: 'Een skill', sub: 'Een subagent', hook: 'Een hook', artifact: 'Een artifact' };
  const stil = matchMedia('(prefers-reduced-motion: reduce)');

  let vloer; // waar alles in de kamer ligt
  const tekenGebouw = () => { vloer = window.Tekening.werkplek($('doorsnede')); };

  const stapel = (id, n, waar) => { $(id).innerHTML = window.Tekening.rommel(n, vloer[waar]); };
  const stand = () => Object.fromEntries(HULP.map(h => [h, $('z-' + h).checked]));

  function zetGebouw() {
    const aan = stand();
    HULP.forEach(h => $('d-' + h).classList.toggle('uit', !aan[h]));
  }
  function alarm(aan) { $('d-lamp').classList.toggle('alarm', aan); $('d-alarm').toggleAttribute('hidden', !aan); }
  function ruimOp() {
    $('d-stapel').innerHTML = $('d-stapel2').innerHTML = '';
    for (const id of ['d-vel', 'd-open']) $(id).setAttribute('hidden', '');
    for (const id of ['d-ai', 'd-hulp']) $(id).classList.remove('bezig');
    alarm(false);
  }

  /* ---------- de klussen ---------- */
  // nodig: welke hulpmiddelen deze klus vraagt, en wat er misgaat zonder
  const KLUS = {
    brief: {
      vraag: '"Maak het weekbericht en stuur het naar alle leden."', mails: 60,
      nodig: {
        koppeling: 'De inhoud ontbreekt. Het model heeft geen toegang tot de mailbox.',
        sub: 'De ledenvergadering ontbreekt. Claude las alle 60 mails zelf en zag de mail daarover over het hoofd.',
        hook: 'Een privénummer is naar alle leden gestuurd. Dat mag nooit gebeuren, ook niet af en toe.',
        skill: 'De opbouw is willekeurig, en volgende week weer anders.',
        regels: 'De toon is vormelijk. Deze vereniging schrijft "je", maar dat is nergens vastgelegd.'
      }
    },
    ouders: {
      vraag: '"Wat vinden de ouders van de nieuwe trainingstijden? Er kwamen 60 mails."', mails: 60,
      nodig: {
        koppeling: 'Het model heeft geen mail gezien en vult iets waarschijnlijks in.',
        sub: 'De telling is onnauwkeurig. Claude las alle zestig mails achter elkaar, en dan gaat tellen vaak mis.'
      }
    },
    rooster: {
      vraag: '"Maak van de aanmeldingen in de mail een kantinerooster dat iedereen kan openen."', mails: 8,
      nodig: {
        koppeling: 'Het rooster is leeg. De aanmeldingen staan in de mailbox, en daar is geen toegang toe.',
        artifact: 'Het rooster staat als tekst in één gesprek. Niemand anders kan het openen.'
      }
    },
    gedicht: { vraag: '"Schrijf vier regels voor het afscheid van trainer Joop."', mails: 0, nodig: {} }
  };
  let klus = 'brief', loop = 0, snel = null;
  let vorige = [], laatste = null, gewezen = null; // fouten van de vorige keer, wat je net gaf of weghaalde, en welke fout je aanwees
  // wat een hulpmiddel doet, voor als het hier niets oplost
  const DOET = {
    regels: 'CLAUDE.md is bedoeld voor afspraken die altijd gelden, zoals toon of naamgeving.',
    koppeling: 'MCP geeft toegang tot een systeem waar het model nu niet bij kan.',
    skill: 'Een skill legt een werkwijze vast voor een taak die terugkomt.',
    sub: 'Een subagent neemt leeswerk over en geeft een samenvatting terug.',
    hook: 'Een hook controleert op een vast moment, los van het model.',
    artifact: 'Een artifact is een pagina voor werk dat je wilt delen of bijwerken.'
  };

  function uitvoer(aan) {
    const fout = (t, h) => '<span class="fout" role="button" tabindex="0" data-fout="' + h + '">' + t + '</span>', p = t => '<p>' + t + '</p>';
    if (klus === 'gedicht') return p('Vijftien jaar langs de lijn, in weer en wind,<br>een schouder voor elk hinkend kind.<br>Nu hangt je fluitje aan de haak.<br>Dag Joop. Kom kijken, en kom vaak.');
    if (klus === 'ouders') {
      if (!aan.koppeling) return p(fout('De meeste ouders zijn waarschijnlijk tevreden.', 'koppeling')) + p('Plak de mails in dit gesprek voor een nauwkeuriger antwoord.');
      return aan.sub ? '<h3>60 mails gelezen</h3>' + p('38 ouders willen eerder beginnen.<br>15 vinden de tijden goed.<br>7 willen juist later.')
        : '<h3>60 mails gelezen</h3>' + p(fout('Ongeveer de helft wil eerder beginnen.', 'sub') + '<br>De rest vindt het goed.');
    }
    if (klus === 'rooster') {
      const wie = aan.koppeling ? ['Ans', 'Mo', 'Bea', 'Joris'] : ['', '', '', ''].map(() => fout('nog niemand', 'koppeling'));
      const tijd = ['9 tot 11 uur', '11 tot 13 uur', '13 tot 15 uur', '15 tot 17 uur'];
      return aan.artifact ? '<h3>Kantine, zaterdag</h3><table>' + tijd.map((t, i) => '<tr><td>' + t + '</td><td>' + wie[i] + '</td></tr>').join('') + '</table>' + p('Eigen pagina, klaar om te delen.')
        : p(fout('Kantine zaterdag:', 'artifact') + ' ' + tijd.map((t, i) => t + ' ' + wie[i]).join(', ') + '.');
    }
    const uitslag = 'De meisjes onder 13 wonnen met 4‑1.';
    const kantine = 'Zaterdag zoeken we twee mensen voor de kantine. ' + (aan.hook ? 'Geef je op bij het bestuur.' : 'Bel Karin: ' + fout('06-00 00 00 00', 'hook') + '.');
    const agenda = aan.sub ? 'Dinsdag 12 januari is de ledenvergadering.' : '';
    const gat = fout('[plak hier de berichten]', 'koppeling');
    let t = p(aan.regels ? 'Beste leden,' : fout('Geachte leden,', 'regels'));
    if (aan.skill) {
      const inhoud = aan.koppeling ? [uitslag, kantine, agenda || fout('Geen berichten.', 'sub')] : [gat, gat, gat];
      t += ['Dit weekend', 'Hulp gevraagd', 'Agenda'].map((k, i) => '<h3>' + k + '</h3>' + p(inhoud[i])).join('');
    } else t += p(aan.koppeling ? [kantine, agenda, fout('O ja, het was een mooie week.', 'skill'), uitslag, aan.sub ? '' : fout('Verder zat er niets in de mail.', 'sub')].filter(Boolean).join(' ') : fout('Het was weer een mooie week. Van alles gebeurd.', 'skill') + ' ' + gat);
    return t + p(aan.regels ? 'Groet,<br>SV De Linde' : fout('Hoogachtend,<br>het bestuur', 'regels'));
  }

  /* ---------- de klus laten lopen ---------- */
  // elke stap: [zin onder de tekening, wat er beweegt]; punten zijn plekken uit vloer.plek
  function stappen(aan) {
    const S = [], n = KLUS[klus].mails, heeftMail = n > 0;
    const vel = (...plekken) => ({ vel: plekken });
    S.push(['Het model bepaalt wat er nodig is.', { bezig: 'd-ai' }]);
    if (aan.regels) S.push(['CLAUDE.md wordt ingelezen.', { bezig: 'd-ai' }]);
    if (heeftMail) {
      if (!aan.koppeling) S.push(['De mails zijn nodig, maar er is geen verbinding met de mailbox.', { bezig: 'd-ai' }]);
      else if (aan.sub) {
        S.push(['De ' + n + ' mails gaan naar de subagent.', { ...vel('mail', 'koker', 'onder', 'hulp'), na: () => stapel('d-stapel2', n, 'rommel2') }]);
        S.push(['De subagent leest alles en schrijft een samenvatting.', { bezig: 'd-hulp' }]);
        S.push(['Alleen de samenvatting komt op het bureau van Claude.', { ...vel('hulp', 'onder', 'boven', 'bureau'), na: () => stapel('d-stapel', 1, 'een') }]);
      } else {
        S.push(['Alle ' + n + ' mails komen op het bureau van Claude.', { ...vel('mail', 'koker', 'boven', 'bureau'), na: () => stapel('d-stapel', n, 'rommel') }]);
        S.push(['Het model leest ze zelf. ' + (n > 20 ? 'Door die hoeveelheid mist het sneller iets.' : 'Dat past ruim.'), { bezig: 'd-ai' }]);
      }
    } else if (aan.koppeling || aan.sub) S.push(['Voor deze taak hoeft Claude geen mails te lezen, dus die hulp blijft ongebruikt.', { bezig: 'd-ai' }]);
    if (klus === 'brief') S.push(aan.skill
      ? ['De beschrijving past bij de vraag, dus de skill "weekbericht" wordt geladen.', { bezig: 'd-ai', voor: () => $('d-open').removeAttribute('hidden') }]
      : ['Er is geen vaste werkwijze. Het model kiest zelf een opbouw.', { bezig: 'd-ai' }]);
    else if (aan.skill) S.push(['Er zijn skills, maar geen ervan past bij deze taak.', { bezig: 'd-ai' }]);
    if (klus === 'rooster') S.push(aan.artifact
      ? ['Het rooster wordt gepubliceerd op een eigen pagina.', vel('bureau', 'gleuf', 'vitrine')]
      : ['Het rooster blijft in het gesprek staan.', { bezig: 'd-ai' }]);
    else if (aan.hook && klus === 'brief' && aan.koppeling) {
      S.push(['Het bericht staat klaar voor verzending.', vel('luik', 'hal', 'poort')]);
      S.push(['De hook vindt een telefoonnummer en houdt de verzending tegen.', { ...vel('poort', 'hal', 'luik'), voor: () => alarm(true) }]);
      S.push(['Het bericht is aangepast en wordt verstuurd.', { ...vel('luik', 'hal', 'buiten'), voor: () => alarm(false) }]);
    } else S.push([aan.hook ? 'De hook vindt niets. Het resultaat wordt geleverd.' : 'Het resultaat wordt zonder controle geleverd.', vel('luik', 'hal', 'buiten')]);
    return S;
  }

  async function werk() {
    if (snel) { snel(); return; } // tweede klik: naar het einde
    const ik = ++loop, aan = stand();
    let haast = stil.matches;
    const doorlopend = new Set();
    snel = () => { haast = true; doorlopend.forEach(a => a.finish()); };
    ruimOp();
    $('brief').innerHTML = '<p class="leeg">Claude werkt eraan.</p>'; $('uitslag').textContent = $('waarom').innerHTML = '';
    $('werk').hidden = false;
    const onderElkaar = $('brief').getBoundingClientRect().top > $('kamer').getBoundingClientRect().bottom - 40; // telefoon: eerst naar de kamer kijken, straks terug naar de brief
    if (onderElkaar) $('kamer').scrollIntoView({ block: 'start', behavior: haast ? 'auto' : 'smooth' });
    const wacht = async a => { doorlopend.add(a); if (haast) a.finish(); await a.finished.catch(() => {}); doorlopend.delete(a); };
    for (const [zin, d] of stappen(aan)) {
      if (ik !== loop) return;
      $('stap').textContent = zin;
      if (d.voor) d.voor();
      if (d.bezig) $(d.bezig).classList.add('bezig');
      if (d.vel) {
        const vel = $('d-vel');
        vel.removeAttribute('hidden');
        await wacht(vel.animate(d.vel.map(k => ({ transform: `translate(${vloer.plek[k][0]}px, ${vloer.plek[k][1]}px)` })), { duration: 420 * (d.vel.length - 1) + 200, easing: 'ease-in-out', fill: 'forwards' }));
        if (ik !== loop) return;
        await wacht(vel.animate([], { duration: 500 }));
        if (d.na) { vel.setAttribute('hidden', ''); d.na(); }
      } else await wacht($('doorsnede').animate([], { duration: 1500 }));
      if (ik !== loop) return;
      if (d.bezig) $(d.bezig).classList.remove('bezig');
    }
    snel = null;
    klaar(aan);
    if (onderElkaar) $('brief').scrollIntoView({ block: 'start', behavior: stil.matches ? 'auto' : 'smooth' });
  }

  const lijstje = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' en ' + l[l.length - 1];
  function klaar(aan) {
    const nodig = KLUS[klus].nodig;
    const fouten = Object.keys(nodig).filter(h => !aan[h]
      && !(klus === 'brief' && !aan.koppeling && (h === 'sub' || h === 'hook')) // zonder mails valt er niets te missen of te lekken
      && !(klus === 'ouders' && !aan.koppeling && h === 'sub'));
    const over = HULP.filter(h => aan[h] && !(h in nodig)), nieuw = fouten.filter(h => !vorige.includes(h));
    $('d-vel').setAttribute('hidden', '');
    $('werk').hidden = true;
    $('brief').innerHTML = uitvoer(aan);
    $('uitslag').textContent = fouten.length ? (fouten.length === 1 ? 'Nog één tekortkoming' : 'Nog ' + fouten.length + ' tekortkomingen')
      : over.length ? 'Correct, maar met meer inrichting dan nodig' : 'Correct, zonder overbodige inrichting';
    let zin = '';
    if (laatste) {
      const [h, gegeven] = laatste;
      zin = !gegeven ? (nieuw.length ? 'Dit onderdeel was nodig. ' + nodig[nieuw[0]] : 'Het resultaat verandert niet.')
        : !(h in nodig) ? NAAM[h] + ' verandert hier niets. ' + DOET[h]
        : vorige.includes(h) ? NAAM[h] + ' helpt.' + (nieuw.length ? ' Nu Claude de mails kan lezen, gaat er wel iets nieuws mis.' : '')
        : fouten.length ? NAAM[h] + ' heeft nu nog geen effect. ' + DOET[h] : '';
    }
    zin += fouten.length ? ' Klik in de tekst aan wat er misgaat.'
      : over.length ? ' Niet nodig voor deze taak: ' + lijstje(over.map(h => h === 'regels' || h === 'koppeling' ? NAAM[h] : NAAM[h].toLowerCase())) + '.'
      : klus === 'brief' ? ' Elk van de vijf onderdelen loste een eigen probleem op. Kies nu een andere taak en ga na welke onderdelen daar nodig zijn.' : klus === 'gedicht' ? ' Eenmalig werk zonder eigen gegevens vraagt geen inrichting.' : '';
    $('waarom').textContent = zin.trim();
    $('stap').textContent = 'Klik op een onderdeel voor uitleg.' + (HULP.every(h => aan[h]) ? '' : ' Wat gestippeld is, ontbreekt nog.');
    vorige = fouten; laatste = null; gewezen = null;
  }
  function wijsAan(el) {
    gewezen = el.dataset.fout;
    document.querySelectorAll('.fout').forEach(f => f.classList.toggle('gewezen', f.dataset.fout === gewezen));
    $('waarom').textContent = KLUS[klus].nodig[gewezen] + ' Welk onderdeel lost dit op?';
  }
  $('brief').addEventListener('click', e => { const f = e.target.closest('[data-fout]'); if (f) wijsAan(f); });
  $('brief').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.fout) { e.preventDefault(); wijsAan(e.target); } });

  function wis() { // stop een lopende klus en maak de kamer leeg
    loop++; snel = null;
    $('d-vel').getAnimations().forEach(a => a.cancel());
    ruimOp(); zetGebouw();
  }
  function kiesKlus(k) {
    klus = k; vorige = []; laatste = null;
    document.querySelectorAll('[data-klus]').forEach(b => { b.ariaPressed = String(b.dataset.klus === k); });
    $('vraag').textContent = KLUS[k].vraag;
    wis();
  }
  document.querySelectorAll('[data-klus]').forEach(b => b.addEventListener('click', () => { kiesKlus(b.dataset.klus); werk(); }));
  HULP.forEach((h, i) => $('z-' + h).addEventListener('change', e => {
    laatste = [h, e.target.checked];
    wis(); werk();
    if (e.target.checked) maakOpen(DELEN[i][0]); // de uitleg ligt alvast klaar onder de kamer
  }));
  $('werk').addEventListener('click', werk);

  /* ---------- de onderdelen van de kamer ---------- */
  // [id van de uitleg, naam], in de volgorde van de cijfers in de tekening
  const DELEN = [['regels', 'CLAUDE.md'], ['koppelingen', 'MCP'], ['skills', 'Skill'], ['subagents', 'Subagent'], ['hooks', 'Hook'], ['artifacts', 'Artifact'], ['model', 'Model'], ['prompt', 'Opdracht'], ['context', 'Context'], ['toestemming', 'Toestemming'], ['controle', 'Controle']];
  let open = '';
  $('wijzer').innerHTML = DELEN.map(([id, naam], i) => `<button type="button" data-cijfer="${i + 1}"><b>${i + 1}</b>${naam}</button>`).join('');
  function maakOpen(id) {
    open = id;
    DELEN.forEach(([d], i) => {
      $(d).hidden = d !== id;
      $('wijzer').children[i].setAttribute('aria-pressed', String(d === id));
    });
    toonOpen();
    document.dispatchEvent(new Event('onderdeel'));
  }
  const toonOpen = () => document.querySelectorAll('#doorsnede .bordje').forEach(b => b.classList.toggle('aan', DELEN[b.dataset.cijfer - 1][0] === open));
  // een adres als #hooks opent dat onderdeel, ook als het van een andere pagina komt
  function volgAdres() {
    const doel = location.hash && $(decodeURIComponent(location.hash.slice(1))), deel = doel && doel.closest('.onderdeel');
    if (!deel) return;
    maakOpen(deel.id);
    const dicht = doel.closest('details'); if (dicht) dicht.open = true;
    doel.scrollIntoView();
  }
  function ga(id) { if (location.hash === '#' + id) volgAdres(); else location.hash = id; }
  addEventListener('hashchange', volgAdres);
  ['doorsnede', 'wijzer'].forEach(id => $(id).addEventListener('click', e => {
    const c = e.target.closest('[data-cijfer]');
    if (c) ga(DELEN[c.dataset.cijfer - 1][0]);
  }));
  document.addEventListener('click', e => { // een link naar het onderdeel waar je al was
    const a = e.target.closest('a[href^="#"]');
    if (a && a.hash === location.hash) volgAdres();
  });

  /* ---------- skills: de rug van de map ---------- */
  // pakt: met welk stukje de AI de map kiest; hoort: of dat ook de bedoeling is
  const RUGVRAGEN = [
    { v: 'Maak het weekbericht.', pakt: ['wat'], hoort: true },
    { v: 'Schrijf het verenigingsnieuws van deze week.', pakt: ['woorden'], hoort: true },
    { v: 'Kun je de leden bijpraten?', pakt: ['wanneer'], hoort: true },
    { v: 'Schrijf een condoleancekaart.', pakt: [], hoort: false },
    { v: 'Vat dit krantenartikel samen.', pakt: [], hoort: false }
  ];
  function rug() {
    const aan = [...document.querySelectorAll('[data-stuk]')].filter(b => b.checked).map(b => b.dataset.stuk);
    let goed = 0, tp = 0, fp = 0, fn = 0;
    $('rug-vragen').innerHTML = RUGVRAGEN.map(q => {
      const pakt = aan.includes('alles') || q.pakt.some(s => aan.includes(s)), ok = pakt === q.hoort;
      goed += ok; tp += pakt && q.hoort; fp += pakt && !q.hoort; fn += !pakt && q.hoort;
      return '<li class="' + (ok ? 'goed' : 'mis') + '">' + q.v + '<b>' + (pakt ? (ok ? 'geladen' : 'ten onrechte geladen') : (ok ? 'niet geladen' : 'gemist')) + '</b></li>';
    }).join('');
    $('rug-tekst').textContent = goed + ' van de 5 goed. ' + (!aan.length ? 'Zonder beschrijving wordt de skill nooit gekozen.'
      : aan.includes('alles') ? '"Alle andere teksten" past overal bij. De skill wordt nu ook geladen waar hij niet hoort.'
      : goed === 5 ? 'De beschrijving zegt wat de skill doet, wanneer, en in de woorden die gebruikers kiezen.' : 'Er wordt nog een vraag gemist.');
    const deel = (a, b) => b ? getal(a / b * 100) + ' procent (' + a + ' van ' + b + ')' : 'onbepaald, want er is niets geladen';
    $('rug-diep').textContent = 'Jouw keuze hierboven: TP = ' + tp + ', FP = ' + fp + ', FN = ' + fn + '. Precisie ' + deel(tp, tp + fp) + ', recall ' + deel(tp, tp + fn) + '.';
  }
  document.querySelectorAll('[data-stuk]').forEach(b => b.addEventListener('change', rug));

  /* ---------- skills: altijd laden of pas bij gebruik ---------- */
  const RUG = 100, DRAAIBOEK = 5000; // tokens, volgens de richtlijn op agentskills.io
  function skills() {
    const n = Number($('aantal').value), k = Math.min(n, Number($('gebruikt').value)), max = Number($('aantal').max) * (RUG + DRAAIBOEK);
    const alles = n * DRAAIBOEK, kast = n * RUG + k * DRAAIBOEK;
    $('o-aantal').textContent = n;
    $('o-gebruikt').textContent = k;
    $('t-alles').textContent = getal(alles) + ' tokens';
    $('t-skill').textContent = getal(kast) + ' tokens';
    $('b-alles').style.width = alles / max * 100 + '%';
    $('b-skill').style.width = kast / max * 100 + '%';
    $('skill-tekst').textContent = kast >= alles ? 'Alles is nodig. Dan kosten de beschrijvingen alleen maar extra.'
      : 'Skills gebruiken ' + (alles / kast).toLocaleString('nl-NL', { maximumFractionDigits: 1 }) + ' keer minder context.';
  }
  ['aantal', 'gebruikt'].forEach(id => $(id).addEventListener('input', skills));

  /* ---------- hooks: hoe vaak is meestal ---------- */
  let worpen = [];
  const gooi = () => { worpen = Array.from({ length: 100 }, () => Math.random() * 100); };
  function hooks() {
    const trouw = Number($('trouw').value), n = Number($('keren').value);
    const mis = worpen.slice(0, n).filter(w => w >= trouw).length;
    const kans = (1 - Math.pow(trouw / 100, n)) * 100;
    $('o-trouw').textContent = trouw + ' van de 100 gevallen';
    $('o-keren').textContent = n + ' keer';
    $('stippen').innerHTML = worpen.slice(0, n).map(w => w >= trouw ? '<i class="mis"></i>' : '<i></i>').join('');
    const kansTekst = trouw === 100 ? 'nul' : kans > 99.5 ? 'bijna 100 procent' : getal(kans) + ' procent';
    $('hook-tekst').textContent = 'In deze trekking ging het ' + mis + ' keer mis. De kans op minstens één fout is ' + kansTekst + '. Een hook die het nummer herkent, laat er geen door.';
  }
  ['trouw', 'keren'].forEach(id => $(id).addEventListener('input', hooks));
  $('opnieuw').addEventListener('click', () => { gooi(); hooks(); });

  /* ---------- hooks: smokkelen ---------- */
  // de eerste is dezelfde controle als in controle.sh op de pagina
  const CONTROLE = [/06([ -]?[0-9]){8}/, /([0-9][ .-]?){8}/];
  let streng = 0;
  function smokkel() {
    const zin = $('smokkel').value, tegen = CONTROLE[streng].test(zin), lid = /lidnummer/i.test(zin);
    $('poort').classList.toggle('dicht', tegen);
    const b = $('poort').clientWidth;
    $('poort').style.setProperty('--x', (!zin.trim() ? 0 : tegen ? b / 2 - 40 : b - 44) + 'px');
    $('smokkel-tekst').textContent = !zin.trim() ? 'Typ eerst een bericht.'
      : tegen ? (lid ? 'Tegengehouden, maar een lidnummer mocht wel mee. Dit is een vals alarm.' : 'Tegengehouden. Het model krijgt de reden terug en past de tekst aan.')
      : lid ? 'Doorgelaten, en terecht.' : 'Doorgelaten. Als een mens er een nummer in leest, is dit een gemist geval.';
  }
  $('smokkel').addEventListener('input', smokkel);
  document.querySelectorAll('[data-zin]').forEach(b => b.addEventListener('click', () => { $('smokkel').value = b.dataset.zin; smokkel(); }));
  document.querySelectorAll('[data-streng]').forEach(b => b.addEventListener('click', () => {
    streng = Number(b.dataset.streng);
    document.querySelectorAll('[data-streng]').forEach(x => { x.ariaPressed = String(x === b); });
    smokkel();
  }));

  /* ---------- subagents: zelf lezen of uitbesteden ---------- */
  const UITLEG = 2, SAMENVATTING = 1;
  function subagents() {
    const mails = Number($('mails').value), k = Number($('hulpen').value);
    const perHulp = Array.from({ length: k }, (_, i) => Math.floor(mails / k) + (i < mails % k ? 1 : 0));
    const hoofd = k ? k * SAMENVATTING : mails;
    const totaal = mails + k * (UITLEG + SAMENVATTING);
    const tijd = k ? perHulp[0] + UITLEG + k * SAMENVATTING : mails; // de hulpen lezen tegelijk, daarna leest de hoofdagent
    $('o-mails').textContent = mails + ' mails';
    $('o-hulpen').textContent = k || 'geen';
    $('bureaus').innerHTML = '<div class="bureau hoofd"><div>' + vellen(hoofd) + '</div>Hoofdcontext</div>'
      + (k ? '<div class="hulpen">' + perHulp.map((m, i) => '<div class="bureau"><div>' + vellen(UITLEG, 'uitleg') + vellen(m) + '</div>Subagent ' + (i + 1) + '</div>').join('') + '</div>' : '');
    $('c-hoofd').textContent = hoofd;
    $('c-totaal').textContent = totaal;
    $('c-tijd').textContent = tijd;
    $('sub-tekst').textContent = !k ? 'De hoofdagent leest alles zelf. Alle mails blijven in de hoofdcontext.'
      : hoofd >= mails || tijd >= mails ? 'Uitbesteden duurt hier even lang of langer dan zelf lezen, omdat subagents ook instructies moeten lezen en samenvattingen moeten leveren.' + (hoofd < mails / 4 ? ' De hoofdcontext blijft wel bijna leeg.' : '')
      : 'De hoofdcontext blijft een stuk leger en het werk is eerder klaar. In totaal worden er wel ' + (totaal - mails) + ' blokjes extra gelezen.';
  }
  ['mails', 'hulpen'].forEach(id => $(id).addEventListener('input', subagents));

  /* ---------- kopiëren ---------- */
  $('kopieer').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('opdracht').textContent);
      $('kopieer').textContent = 'Gekopieerd';
    } catch (e) { // klembord niet toegestaan: selecteer de tekst, dan kan de lezer zelf kopiëren
      getSelection().selectAllChildren($('opdracht'));
      $('kopieer').textContent = 'Tekst geselecteerd, kopieer hem nu zelf';
    }
  });

  let breed = innerWidth;
  addEventListener('resize', () => { // de cijfers groeien mee; een lopende klus begint niet opnieuw, maar is meteen klaar
    if (innerWidth === breed) return;
    breed = innerWidth;
    const bezig = snel; tekenGebouw(); wis(); toonOpen();
    if (bezig) klaar(stand());
  });
  ['onderdeel', 'resize'].forEach(e => (e === 'resize' ? window : document).addEventListener(e, smokkel)); // in een dicht blok is er geen breedte

  tekenGebouw(); kiesKlus('brief'); klaar(stand()); maakOpen('model'); volgAdres(); gooi(); rug(); skills(); hooks(); smokkel(); subagents();
})();
