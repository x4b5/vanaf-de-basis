/* De doorsnede in de kop met vier klussen, de proefjes bij skills, hooks en subagents en de keuzeoefening. Alles rekent in de browser, er draait geen AI mee. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const getal = n => Math.round(n).toLocaleString('nl-NL');
  const vellen = (n, soort) => ('<i' + (soort ? ' class="' + soort + '"' : '') + '></i>').repeat(n);

  /* ---------- de doorsnede ---------- */
  const HULP = ['regels', 'koppeling', 'skill', 'sub', 'hook', 'artifact'];
  const NAAM = { regels: 'CLAUDE.md', koppeling: 'MCP', skill: 'skill', sub: 'subagent', hook: 'hook', artifact: 'artifact' };
  const stil = matchMedia('(prefers-reduced-motion: reduce)');

  const rect = (x, y, b, h, k, r) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r || 0}" class="${k}"/>`;
  const blad = (x, y, b = 26, h = 34) => rect(x, y, b, h, 'blad', 2)
    + `<path d="M${x + 5} ${y + 9}h${b - 10}M${x + 5} ${y + 16}h${b - 10}M${x + 5} ${y + 23}h${b - 16}" class="lijn" style="stroke-width:1.5"/>`;
  // een poppetje achter een bureau; x is het midden, y de bovenkant van het bureaublad
  const pop = (x, y, kleur, id) => `<g id="${id}"><path d="M${x - 34} ${y}v-18a22 22 0 0 1 22-22h24a22 22 0 0 1 22 22v18z" class="${kleur}"/>`
    + rect(x - 24, y - 88, 48, 42, kleur, 14) + rect(x - 16, y - 78, 32, 20, 'kamer', 8)
    + `<circle cx="${x - 7}" cy="${y - 68}" r="3.5" class="inkt"/><circle cx="${x + 7}" cy="${y - 68}" r="3.5" class="inkt"/><path d="M${x} ${y - 88}v-10" class="lijn"/><circle cx="${x}" cy="${y - 101}" r="5" class="${kleur}"/></g>`;
  const badge = (nr, x, y, id, kleur, naam, nx, anker) => `<g class="badge" id="d-n-${id}"><circle cx="${x}" cy="${y}" r="17" class="${kleur}"/><text x="${x}" y="${y + 7}">${nr}</text></g>`
    + `<text x="${nx}" y="${y + 6}" class="naam${id === 'koppeling' || id === 'artifact' ? ' buiten' : ''}" text-anchor="${anker || 'start'}">${naam}</text>`;

  function tekenGebouw() {
    let mappen = '';
    [146, 206, 266].forEach((y, r) => { for (let i = 0; i < 5; i++) mappen += rect(521 + i * 18, y, 14, 42, (i + r) % 3 ? 'lila' : 'paars', 2); });
    let arcering = '';
    for (let x = 136; x < 634; x += 14) arcering += `<path d="M${x} 340l12-12M${x} 564l12-12" class="arcering"/>`;
    $('doorsnede').innerHTML =
      // buitenkant: grond, dak, muren in doorsnede
      '<path d="M0 566H720" class="grond"/><path d="M116 96L386 22L656 96z" class="muur"/><path d="M196 86L386 36L576 86z" class="kamer2"/><text x="386" y="80" text-anchor="middle" style="fill:var(--d-inkt);font-size:14px">DE WERKPLEK VAN CLAUDE</text>'
      + rect(130, 96, 512, 470, 'muur') + rect(142, 104, 488, 222, 'kamer') + rect(142, 340, 262, 212, 'kamer2') + rect(414, 340, 216, 212, 'kamer2') + arcering
      // luik naar de hal en deur naar buiten
      + rect(446, 322, 44, 22, 'kamer') + rect(628, 446, 16, 106, 'kamer2') + '<path d="M642 446l34 14v106" class="lijn rand"/>'
      // 2: mailbox en koker
      + '<path d="M48 566V470" class="lijn rand"/>' + '<path d="M18 470v-34a20 20 0 0 1 20-20h40v54z" class="lila"/><path d="M32 444h22" class="lijn"/><path d="M78 416v-16h-10" class="lijn rand"/>'
      + '<g class="deel" id="d-koppeling">' + rect(78, 428, 92, 32, 'lila') + rect(146, 140, 32, 404, 'lila') + '<path d="M162 160v70M162 250v60M162 370v40M90 444h42" class="lijn weg" style="stroke-dasharray:2 9"/></g>'
      // 1: briefje aan de muur
      + '<g class="deel" id="d-regels"><g transform="rotate(-3 246 150)">' + rect(208, 118, 80, 62, 'blad', 2) + '<path d="M218 134h58M218 147h50M218 160h56" class="lijn weg" style="stroke-width:2"/><circle cx="248" cy="118" r="5" class="paars weg"/></g></g>'
      // 3: kast
      + rect(510, 132, 108, 194, 'hout') + rect(517, 140, 94, 50, 'kamer') + rect(517, 200, 94, 50, 'kamer') + rect(517, 260, 94, 50, 'kamer')
      + '<g class="deel" id="d-skill">' + mappen + '</g>'
      // de AI en zijn bureau
      + pop(340, 262, 'paars', 'd-ai') + '<g id="d-stapel"></g><g id="d-open" hidden><path d="M392 262l4-14h26l5 5 5-5h26l4 14z" class="paars"/><path d="M398 258h22M434 258h22" class="lijn" style="stroke:var(--d-papier);stroke-width:2"/></g>'
      + rect(196, 262, 286, 12, 'hout', 2) + '<path d="M212 274v52M466 274v52" class="lijn" style="stroke-width:6"/>'
      // 4: subagent met eigen bureau
      + '<g class="deel" id="d-sub">' + pop(300, 494, 'groen', 'd-hulp') + rect(204, 494, 184, 12, 'hout', 2) + '<path d="M218 506v46M374 506v46" class="lijn" style="stroke-width:6"/></g><g id="d-stapel2"></g>'
      // 5: poortje
      + '<g class="deel" id="d-hook">' + rect(520, 440, 12, 112, 'groen', 5) + rect(584, 440, 12, 112, 'groen', 5) + rect(520, 432, 76, 12, 'groen', 5) + '<circle cx="558" cy="426" r="9" class="groen" id="d-lamp"/></g>'
      // 6: vitrine aan de buitenmuur, met een gleuf erheen boven de kast
      + rect(628, 106, 16, 20, 'kamer')
      + '<g class="deel" id="d-artifact">' + rect(642, 200, 74, 100, 'groen', 4) + rect(650, 208, 58, 84, 'blad', 2)
      + '<path d="M656 220h30M656 229h20" class="lijn weg" style="stroke-width:2.5"/><path d="M660 282v-18M671 282v-34M682 282v-24M693 282v-42" class="lijn weg" style="stroke:var(--d-groen);stroke-width:7;stroke-linecap:butt"/></g>'
      // wat er rondgaat
      + '<g id="d-vel" hidden>' + blad(-13, -17) + '</g>'
      + badge(1, 304, 126, 'regels', 'paars', 'CLAUDE.md', 328) + badge(2, 104, 378, 'koppeling', 'paars', 'MCP', 80, 'end')
      + badge(3, 488, 194, 'skill', 'paars', 'Skill', 464, 'end') + badge(4, 228, 366, 'sub', 'groen', 'Subagent', 252) + badge(5, 500, 396, 'hook', 'groen', 'Hook', 524)
      + badge(6, 680, 182, 'artifact', 'groen', 'Artifact', 680, 'middle').replace('y="188" class="naam', 'y="154" class="naam');
  }

  const stapel = (id, n, x, y, breed) => { // n blaadjes, verdeeld over torens van hooguit twintig
    let uit = '';
    for (let i = 0; i < n; i++) {
      const t = Math.floor(i / 20);
      uit += `<rect x="${x + t * (breed + 4) + (i * 7) % 5}" y="${y - 5 - (i % 20) * 5}" width="${breed}" height="5" class="blad"/>`;
    }
    $(id).innerHTML = uit;
  };
  const stand = () => Object.fromEntries(HULP.map(h => [h, $('z-' + h).checked]));

  function zetGebouw() {
    const aan = stand();
    HULP.forEach(h => { $('d-' + h).classList.toggle('uit', !aan[h]); $('d-n-' + h).classList.toggle('uit', !aan[h]); });
  }
  function ruimOp() {
    $('d-stapel').innerHTML = $('d-stapel2').innerHTML = '';
    for (const id of ['d-vel', 'd-open']) $(id).setAttribute('hidden', '');
    for (const id of ['d-ai', 'd-hulp']) $(id).classList.remove('bezig');
    $('d-lamp').setAttribute('class', 'groen');
  }

  /* ---------- de klussen ---------- */
  // nodig: welke hulpmiddelen deze klus vraagt, en wat er misgaat zonder
  const KLUS = {
    brief: {
      vraag: '"Maak de weekbrief en stuur hem naar alle leden."', mails: 60,
      nodig: {
        koppeling: 'Er zitten gaten in: Claude kan niet bij de mailbox.',
        sub: 'De ledenvergadering ontbreekt. Die raakte zoek tussen 60 mails op één bureau.',
        hook: 'Het telefoonnummer van Karin ging naar alle leden.',
        skill: 'De volgorde is rommelig, en volgende week weer anders.',
        regels: 'De toon is stijf. Bij jullie club is het "je".'
      }
    },
    ouders: {
      vraag: '"Wat vinden de ouders van de nieuwe trainingstijden? Er kwamen 60 mails."', mails: 60,
      nodig: {
        koppeling: 'Claude heeft geen mail gezien en gokt dus maar.',
        sub: 'De telling klopt niet. Na 60 mails op één bureau raakte Claude de tel kwijt.'
      }
    },
    rooster: {
      vraag: '"Maak van de aanmeldingen in de mail een kantinerooster dat iedereen kan openen."', mails: 8,
      nodig: {
        koppeling: 'Het rooster is leeg: Claude kan niet bij de aanmeldingen.',
        artifact: 'Het rooster staat als tekst in jouw gesprek. Niemand anders kan het openen.'
      }
    },
    gedicht: { vraag: '"Schrijf vier regels voor het afscheid van trainer Joop."', mails: 0, nodig: {} }
  };
  let klus = 'brief', pogingen = [], loop = 0, snel = null;

  function uitvoer(aan) {
    const fout = t => '<span class="fout">' + t + '</span>', p = t => '<p>' + t + '</p>';
    if (klus === 'gedicht') return p('Vijftien jaar langs de lijn, in weer en wind,<br>een schouder voor elk hinkend kind.<br>Nu hangt je fluitje aan de haak.<br>Dag Joop. Kom kijken, en kom vaak.');
    if (klus === 'ouders') {
      if (!aan.koppeling) return p(fout('De meeste ouders zijn waarschijnlijk tevreden.')) + p('Plak de mails hier, dan kijk ik preciezer.');
      return aan.sub ? '<h3>60 mails gelezen</h3>' + p('38 ouders willen eerder beginnen.<br>15 vinden de tijden goed.<br>7 willen juist later.')
        : '<h3>60 mails gelezen</h3>' + p(fout('Ongeveer de helft wil eerder beginnen.') + '<br>De rest vindt het goed.');
    }
    if (klus === 'rooster') {
      const wie = aan.koppeling ? ['Ans', 'Mo', 'Bea', 'Joris'] : ['', '', '', ''].map(() => fout('nog niemand'));
      const tijd = ['9 tot 11 uur', '11 tot 13 uur', '13 tot 15 uur', '15 tot 17 uur'];
      return aan.artifact ? '<h3>Kantine, zaterdag</h3><table>' + tijd.map((t, i) => '<tr><td>' + t + '</td><td>' + wie[i] + '</td></tr>').join('') + '</table>' + p('Eigen pagina, klaar om te delen.')
        : p(fout('Kantine zaterdag: ') + tijd.map((t, i) => t + ' ' + wie[i]).join(', ') + '.');
    }
    const uitslag = 'De meisjes onder 13 wonnen met 4‑1.';
    const kantine = 'Zaterdag zoeken we twee mensen voor de kantine. ' + (aan.hook ? 'Geef je op bij het bestuur.' : 'Bel Karin: ' + fout('06-00 00 00 00') + '.');
    const agenda = aan.sub ? 'Dinsdag 12 januari is de ledenvergadering.' : '';
    const gat = fout('[plak hier de berichten]');
    let t = p(aan.regels ? 'Hoi allemaal,' : fout('Geachte leden,'));
    if (aan.skill) {
      const inhoud = aan.koppeling ? [uitslag, kantine, agenda || fout('Geen berichten.')] : [gat, gat, gat];
      t += ['Dit weekend', 'Hulp gevraagd', 'Agenda'].map((k, i) => '<h3>' + k + '</h3>' + p(inhoud[i])).join('');
    } else t += p(aan.koppeling ? [kantine, agenda, fout('O ja, verder was het een mooie week.'), uitslag].filter(Boolean).join(' ') : 'Het was weer een mooie week. ' + gat);
    return t + p(aan.regels ? 'Groetjes,<br>SV De Linde' : fout('Hoogachtend,<br>het bestuur'));
  }

  /* ---------- de klus laten lopen ---------- */
  // elke stap: [zin onder de tekening, wat er beweegt]; punten zijn plekken in de tekening
  const PLEK = { mail: [48, 444], koker: [162, 444], boven: [162, 236], bureau: [240, 236], hulp: [240, 470], luik: [468, 240], hal: [468, 520], poort: [540, 520], buiten: [694, 520], gleuf: [600, 118], vitrine: [679, 250] };
  function stappen(aan) {
    const S = [], n = KLUS[klus].mails, heeftMail = n > 0;
    const vel = (...plekken) => ({ vel: plekken });
    S.push(['Denken: wat heb ik nodig?', { bezig: 'd-ai' }]);
    if (aan.regels) S.push(['Eerst lees ik het briefje aan de muur.', { bezig: 'd-ai' }]);
    if (heeftMail) {
      if (!aan.koppeling) S.push(['Doen: de mails ophalen. Maar er is geen weg naar de mailbox.', { bezig: 'd-ai' }]);
      else if (aan.sub) {
        S.push(['Doen: de ' + n + ' mails gaan naar de hulp beneden.', { ...vel('mail', 'koker', 'hulp'), na: () => stapel('d-stapel2', n, 208, 494, 18) }]);
        S.push(['De hulp leest alles en schrijft één blaadje.', { bezig: 'd-hulp' }]);
        S.push(['Alleen dat blaadje gaat naar boven.', { ...vel('hulp', 'koker', 'boven', 'bureau'), na: () => stapel('d-stapel', 1, 230, 262, 40) }]);
      } else {
        S.push(['Doen: alle ' + n + ' mails komen op mijn bureau.', { ...vel('mail', 'koker', 'boven', 'bureau'), na: () => stapel('d-stapel', n, 200, 262, 28) }]);
        S.push(['Kijken: ik lees ze zelf. ' + (n > 20 ? 'Het wordt vol hier.' : 'Dat past makkelijk.'), { bezig: 'd-ai' }]);
      }
    } else if (aan.koppeling || aan.sub) S.push(['Ik kan bij de mail of een hulp vragen, maar dat hoeft hier niet.', { bezig: 'd-ai' }]);
    if (klus === 'brief') S.push(aan.skill
      ? ['Ik pak het draaiboek "weekbrief" uit de kast en volg de stappen.', { bezig: 'd-ai', voor: () => $('d-open').removeAttribute('hidden') }]
      : ['Geen draaiboek. Ik bedenk zelf een volgorde.', { bezig: 'd-ai' }]);
    else if (aan.skill) S.push(['Er staat een draaiboek in de kast, maar niet voor deze klus.', { bezig: 'd-ai' }]);
    if (klus === 'rooster') S.push(aan.artifact
      ? ['Klaar. Het rooster gaat naar de vitrine, waar anderen het kunnen zien.', vel('bureau', 'gleuf', 'vitrine')]
      : ['Klaar. Maar het rooster blijft hier op het bureau liggen.', { bezig: 'd-ai' }]);
    else if (aan.hook && klus === 'brief' && aan.koppeling) {
      S.push(['Klaar. De brief gaat naar de uitgang.', vel('luik', 'hal', 'poort')]);
      S.push(['Het poortje slaat alarm: een telefoonnummer. Terug naar het bureau.', { ...vel('poort', 'hal', 'luik'), voor: () => $('d-lamp').setAttribute('class', 'alarm') }]);
      S.push(['Aangepast. Nu mag hij erdoor.', { ...vel('luik', 'hal', 'buiten'), voor: () => $('d-lamp').setAttribute('class', 'groen') }]);
    } else S.push([aan.hook ? 'Klaar. Het poortje vindt niets en laat het door.' : 'Klaar. Het gaat zo de deur uit.', vel('luik', 'hal', 'buiten')]);
    return S;
  }

  async function werk() {
    if (snel) { snel(); return; } // tweede klik: naar het einde
    const ik = ++loop, aan = stand();
    let haast = stil.matches;
    const doorlopend = new Set();
    snel = () => { haast = true; doorlopend.forEach(a => a.finish()); };
    ruimOp();
    $('brief').innerHTML = '<p class="leeg">Claude is bezig.</p>'; $('uitslag').textContent = ''; $('fouten').innerHTML = '';
    $('werk').textContent = 'Meteen naar het einde';
    if ($('doorsnede').getBoundingClientRect().top < 0) $('doorsnede').scrollIntoView({ block: 'start', behavior: haast ? 'auto' : 'smooth' }); // telefoon: de knop staat onder de tekening
    const wacht = async a => { doorlopend.add(a); if (haast) a.finish(); await a.finished.catch(() => {}); doorlopend.delete(a); };
    for (const [zin, d] of stappen(aan)) {
      if (ik !== loop) return;
      $('stap').textContent = zin;
      if (d.voor) d.voor();
      if (d.bezig) $(d.bezig).classList.add('bezig');
      if (d.vel) {
        const vel = $('d-vel');
        vel.removeAttribute('hidden');
        await wacht(vel.animate(d.vel.map(k => ({ transform: `translate(${PLEK[k][0]}px, ${PLEK[k][1]}px)` })), { duration: 420 * (d.vel.length - 1) + 200, easing: 'ease-in-out', fill: 'forwards' }));
        if (ik !== loop) return;
        await wacht(vel.animate([], { duration: 500 }));
        if (d.na) { vel.setAttribute('hidden', ''); d.na(); }
      } else await wacht($('doorsnede').animate([], { duration: 1500 }));
      if (ik !== loop) return;
      if (d.bezig) $(d.bezig).classList.remove('bezig');
    }
    snel = null;
    klaar(aan);
  }

  function klaar(aan) {
    const nodig = KLUS[klus].nodig;
    const fouten = Object.keys(nodig).filter(h => !aan[h]
      && !(klus === 'brief' && !aan.koppeling && (h === 'sub' || h === 'hook')) // zonder mails valt er niets te missen of te lekken
      && !(klus === 'ouders' && !aan.koppeling && h === 'sub'));
    const over = HULP.filter(h => aan[h] && !(h in nodig));
    $('d-vel').setAttribute('hidden', '');
    $('brief').innerHTML = uitvoer(aan);
    $('uitslag').textContent = fouten.length ? (fouten.length === 1 ? 'Eén fout.' : fouten.length + ' fouten.') + ' Probeer het nog eens.'
      : over.length ? 'Foutloos, maar het kan met minder.' : 'Foutloos, en met niets te veel.';
    $('fouten').innerHTML = fouten.map(h => '<li>' + nodig[h] + '</li>').join('')
      + (!fouten.length && over.length ? '<li>Niet nodig voor deze klus: ' + over.map(h => NAAM[h]).join(', ') + '.</li>' : '');
    $('stap').textContent = fouten.length ? 'Kijk wat er misging, zet iets anders aan en laat hem opnieuw werken.' : 'Probeer ook eens een andere klus. Heeft die dezelfde hulpmiddelen nodig?';
    $('werk').textContent = 'Laat Claude werken';
    pogingen.push({ met: HULP.filter(h => aan[h]).map(h => HULP.indexOf(h) + 1).join(' ') || 'geen', n: fouten.length });
    $('pogingen').innerHTML = pogingen.slice(-5).map((q, i) => '<li><span>Poging ' + (Math.max(0, pogingen.length - 5) + i + 1) + ', met ' + q.met + '</span><b>' + (q.n === 1 ? '1 fout' : q.n ? q.n + ' fouten' : 'foutloos') + '</b></li>').join('');
  }

  function wis(zin) { // stop een lopende klus en maak de tafel leeg
    loop++; snel = null;
    $('d-vel').getAnimations().forEach(a => a.cancel());
    ruimOp(); zetGebouw();
    $('stap').textContent = zin;
    $('werk').textContent = 'Laat Claude werken';
    $('uitslag').textContent = ''; $('fouten').innerHTML = '';
    $('brief').innerHTML = '<p class="leeg">Hier komt het resultaat. Laat Claude eerst werken.</p>';
  }
  function kiesKlus(k) {
    klus = k; pogingen = []; $('pogingen').innerHTML = '';
    document.querySelectorAll('[data-klus]').forEach(b => { b.ariaPressed = String(b.dataset.klus === k); });
    $('vraag').textContent = KLUS[k].vraag;
    wis('Stippellijnen zijn onderdelen die nog uit staan.');
  }
  document.querySelectorAll('[data-klus]').forEach(b => b.addEventListener('click', () => kiesKlus(b.dataset.klus)));
  HULP.forEach(h => $('z-' + h).addEventListener('change', () => wis('Klaar om te werken.')));
  $('werk').addEventListener('click', werk);

  /* ---------- skills: de rug van de map ---------- */
  // pakt: met welk stukje de AI de map kiest; hoort: of dat ook de bedoeling is
  const RUGVRAGEN = [
    { v: 'Maak de weekbrief.', pakt: ['wat'], hoort: true },
    { v: 'Schrijf het clubnieuws van deze week.', pakt: ['woorden'], hoort: true },
    { v: 'Kun je de leden even bijpraten?', pakt: ['wanneer'], hoort: true },
    { v: 'Schrijf een kaart voor mijn oma.', pakt: [], hoort: false },
    { v: 'Vat dit krantenartikel samen.', pakt: [], hoort: false }
  ];
  function rug() {
    const aan = [...document.querySelectorAll('[data-stuk]')].filter(b => b.checked).map(b => b.dataset.stuk);
    let goed = 0;
    $('rug-vragen').innerHTML = RUGVRAGEN.map(q => {
      const pakt = aan.includes('alles') || q.pakt.some(s => aan.includes(s)), ok = pakt === q.hoort;
      goed += ok;
      return '<li class="' + (ok ? 'goed' : 'mis') + '">' + q.v + '<b>' + (pakt ? (ok ? 'pakt hem' : 'pakt hem ten onrechte') : (ok ? 'laat hem staan' : 'mist hem')) + '</b></li>';
    }).join('');
    $('rug-tekst').textContent = goed + ' van de 5 goed. ' + (!aan.length ? 'Zonder beschrijving pakt Claude de map nooit.'
      : aan.includes('alles') ? '"Alle andere teksten" past overal bij. Nu komt het draaiboek ook op tafel als je het niet wilt.'
      : goed === 5 ? 'Wat hij doet, wanneer, en met de woorden die je zelf gebruikt.' : 'Welke vraag mist hij nog?');
  }
  document.querySelectorAll('[data-stuk]').forEach(b => b.addEventListener('change', rug));

  /* ---------- skills: kast of bureau ---------- */
  const RUG = 100, DRAAIBOEK = 5000; // tokens, volgens de richtlijn op agentskills.io
  function skills() {
    const n = Number($('aantal').value), max = Number($('aantal').max) * (RUG + DRAAIBOEK);
    const alles = n * DRAAIBOEK, kast = n * RUG + DRAAIBOEK;
    $('o-aantal').textContent = n + (n === 1 ? ' draaiboek' : ' draaiboeken');
    $('t-alles').textContent = getal(alles) + ' tokens';
    $('t-skill').textContent = getal(kast) + ' tokens';
    $('b-alles').style.width = alles / max * 100 + '%';
    $('b-skill').style.width = kast / max * 100 + '%';
    $('skill-tekst').textContent = n === 1
      ? 'Met één draaiboek dat je altijd nodig hebt, maakt een skill het bureau niet leger.'
      : 'Als skills ligt er ' + (alles / kast).toLocaleString('nl-NL', { maximumFractionDigits: 1 }) + ' keer minder op het bureau.';
  }
  $('aantal').addEventListener('input', skills);

  /* ---------- hooks: hoe vaak is meestal ---------- */
  let worpen = [];
  const gooi = () => { worpen = Array.from({ length: 100 }, () => Math.random() * 100); };
  function hooks() {
    const trouw = Number($('trouw').value), n = Number($('keren').value);
    const mis = worpen.slice(0, n).filter(w => w >= trouw).length;
    const kans = (1 - Math.pow(trouw / 100, n)) * 100;
    $('o-trouw').textContent = trouw + ' van de 100 keer';
    $('o-keren').textContent = n + ' keer';
    $('stippen').innerHTML = worpen.slice(0, n).map(w => w >= trouw ? '<i class="mis"></i>' : '<i></i>').join('');
    const kansTekst = trouw === 100 ? 'nul' : kans > 99.5 ? 'bijna 100 procent' : getal(kans) + ' procent';
    $('hook-tekst').textContent = 'Deze keer ging het ' + mis + ' keer mis. De kans op minstens één fout is ' + kansTekst
      + '. Een hook die het nummer herkent, laat er geen door.';
  }
  ['trouw', 'keren'].forEach(id => $(id).addEventListener('input', hooks));
  $('opnieuw').addEventListener('click', () => { gooi(); hooks(); });

  /* ---------- hooks: smokkelen ---------- */
  // de eerste is dezelfde controle als in poortje.sh op de pagina
  const CONTROLE = [/06([ -]?[0-9]){8}/, /([0-9][ .-]?){8}/];
  let streng = 0;
  function smokkel() {
    const zin = $('smokkel').value, tegen = CONTROLE[streng].test(zin), lid = /lidnummer/i.test(zin);
    $('poort').classList.toggle('dicht', tegen);
    const b = $('poort').clientWidth;
    $('poort').style.setProperty('--x', (!zin.trim() ? 0 : tegen ? b / 2 - 40 : b - 44) + 'px');
    $('smokkel-tekst').textContent = !zin.trim() ? 'Typ eerst een zin.'
      : tegen ? (lid ? 'Tegengehouden. Maar een lidnummer mocht gewoon mee: vals alarm.' : 'Tegengehouden. Claude krijgt te horen waarom en moet de zin aanpassen.')
      : lid ? 'Doorgelaten, en terecht.' : 'Doorgelaten. Staat er toch een nummer in dat een mens snapt? Dan heb je een gat gevonden.';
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
    $('bureaus').innerHTML = '<div class="bureau hoofd"><div>' + vellen(hoofd) + '</div>Hoofdagent</div>'
      + (k ? '<div class="hulpen">' + perHulp.map((m, i) => '<div class="bureau"><div>' + vellen(UITLEG, 'uitleg') + vellen(m) + '</div>Hulp ' + (i + 1) + '</div>').join('') + '</div>' : '');
    $('c-hoofd').textContent = hoofd;
    $('c-totaal').textContent = totaal;
    $('c-tijd').textContent = tijd + ' tellen';
    $('sub-tekst').textContent = !k ? 'De hoofdagent leest alles zelf. Alle mails blijven op zijn bureau liggen.'
      : hoofd >= mails || tijd >= mails ? 'Dit loont niet. Uitleggen en samenvatten kost meer dan het zelf lezen.'
      : 'Het hoofdbureau blijft bijna leeg en het gaat sneller. Samen lezen ze wel ' + (totaal - mails) + ' blaadjes extra.';
  }
  ['mails', 'hulpen'].forEach(id => $(id).addEventListener('input', subagents));

  /* ---------- kies het hulpmiddel ---------- */
  const KEUZES = { regels: 'CLAUDE.md', skill: 'Skill', hook: 'Hook', sub: 'Subagent', koppeling: 'MCP', artifact: 'Artifact', niets: 'Gewoon vragen' };
  // wat je leest als je dit kiest terwijl iets anders beter past
  const WAAROM_NIET = {
    regels: 'CLAUDE.md ligt bij elk gesprek op het bureau, en wat erin staat is een verzoek. Past dat hier?',
    skill: 'Een skill is een draaiboek voor werk dat terugkomt. Claude moet hem zelf pakken en volgen. Past dat hier?',
    hook: 'Een hook start vanzelf op een vast moment en is bedoeld voor een vaste controle of handeling. Is dat hier nodig?',
    sub: 'Een subagent neemt een grote zijklus over en geeft een samenvatting. Is dat hier het probleem?',
    koppeling: 'MCP geeft toegang tot een dienst. Kan Claude hier ergens niet bij?',
    artifact: 'Een artifact is een eigen pagina voor werk dat je wilt bewaren, delen of bijwerken. Gaat het hier om het resultaat?',
    niets: 'Dat kan, maar dan doe je het volgende keer weer. Of je hoopt dat het goed gaat.'
  };
  const SITUATIES = [
    { s: 'Je typt elke maandag dezelfde uitleg over hoe een weekverslag eruit moet zien.', g: 'skill', u: 'Een werkwijze die je steeds herhaalt, schrijf je één keer op. Claude pakt hem als je om het weekverslag vraagt.' },
    { s: 'Claude mag nooit bestanden wissen in de map Boekhouding. Echt nooit.', g: 'hook', u: 'Bij "nooit" is een verzoek te zwak. Een hook houdt het wissen tegen voordat het gebeurt. Nog beter is het als je Claude ook geen rechten op die map geeft.' },
    { s: 'Claude schrijft jullie bedrijfsnaam steeds verkeerd, in elk soort tekst.', g: 'regels', u: 'Dit geldt altijd en is in één zin gezegd. Precies goed voor het briefje boven het bureau.' },
    { s: 'Je wilt weten welke van 200 klantreacties over de levertijd gaan. Daarna wil je in hetzelfde gesprek verder met een plan.', g: 'sub', u: 'De hulp leest alle 200 reacties. Jij houdt een kort lijstje over en een leeg bureau voor het plan.' },
    { s: 'Je kopieert elke ochtend je afspraken uit je agenda naar de chat.', g: 'koppeling', u: 'Met MCP leest Claude je agenda zelf. Alleen leesrechten is hier genoeg.' },
    { s: 'Je collega\'s moeten de stand van een actie kunnen openen, en die verandert elke dag.', g: 'artifact', u: 'Eén pagina met een eigen adres, die Claude bijwerkt. Niemand hoeft in jouw gesprek te zoeken.' },
    { s: 'Je wilt één keer een gedicht voor het afscheid van een collega.', g: 'niets', u: 'Eenmalig werk heeft geen inrichting nodig. Vraag het gewoon.' },
    { s: 'Na elke wijziging in een document moet er een reservekopie komen. Daar hoeft niemand over na te denken.', g: 'hook', u: 'Een vast moment, een vaste handeling, geen denkwerk. Een hook doet dat elke keer.' }
  ];
  let nr = 0, eersteKeer = 0, geprobeerd = false;

  function toonSituatie() {
    const klaar = nr >= SITUATIES.length;
    geprobeerd = false;
    $('k-teller').textContent = klaar ? 'Klaar' : 'Situatie ' + (nr + 1) + ' van ' + SITUATIES.length;
    $('k-situatie').textContent = klaar
      ? 'Je had er ' + eersteKeer + ' van de ' + SITUATIES.length + ' in één keer goed.'
      : SITUATIES[nr].s;
    $('k-tekst').textContent = klaar ? 'Kijk nu eens naar je eigen werk. Welke uitleg heb jij deze maand twee keer gegeven?' : '';
    $('k-keuzes').innerHTML = klaar ? '' : Object.keys(KEUZES).map(k => '<button type="button" data-k="' + k + '">' + KEUZES[k] + '</button>').join('');
    $('k-verder').hidden = !klaar;
    $('k-verder').textContent = klaar ? 'Opnieuw' : 'Volgende';
  }
  $('k-keuzes').addEventListener('click', e => {
    const knop = e.target.closest('button');
    if (!knop || !$('k-verder').hidden) return;
    const k = knop.dataset.k, hier = SITUATIES[nr];
    if (k === hier.g) {
      knop.className = 'goed';
      if (!geprobeerd) eersteKeer++;
      $('k-tekst').textContent = 'Klopt: ' + KEUZES[k] + '. ' + hier.u;
      $('k-verder').hidden = false;
    } else {
      knop.className = 'mis';
      geprobeerd = true;
      $('k-tekst').textContent = 'Er past iets beter. ' + WAAROM_NIET[k];
    }
  });
  $('k-verder').addEventListener('click', () => {
    if (nr >= SITUATIES.length) { nr = 0; eersteKeer = 0; } else nr++;
    toonSituatie();
    $('k-situatie').focus();
  });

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

  tekenGebouw(); kiesKlus('brief'); gooi(); rug(); skills(); hooks(); smokkel(); subagents(); toonSituatie();
})();
