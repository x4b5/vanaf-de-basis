/* De getekende taart, de aanklikbare doorsneden en drie oefeningen: versies bewaren, waar staat je werk, samenvoegen.
   Daarna een nagebouwde GitHub en een oefenterminal. Er gaat niets echt naar internet. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const op = (id, f) => $(id).addEventListener('click', f);
  const el = (naam, tekst) => { const e = document.createElement(naam); e.textContent = tekst; return e; };

  /* De taart in doorsnede: meer appels is een hogere taart, meer suiker meer korrels, een hetere oven een donkerder korst */
  const KORST = [[140, 246, 222, 176], [180, 221, 159, 75], [210, 160, 92, 38], [240, 62, 36, 24]];
  function korst(oven) {
    const i = Math.max(1, KORST.findIndex(k => oven <= k[0])), [a, b] = [KORST[i - 1], KORST[i]], f = (oven - a[0]) / (b[0] - a[0]);
    return `rgb(${[1, 2, 3].map(n => Math.round(a[n] + (b[n] - a[n]) * f)).join()})`;
  }
  function taart({ appels, suiker, oven }) {
    const top = 62 - appels * 3.5, k = korst(oven), rand = '#1f1235';
    let o = `<ellipse cx="100" cy="121" rx="92" ry="6" fill="${rand}" opacity=".18"/>`;
    o += `<path d="M10 ${top + 6}L28 118H172L190 ${top + 6}Z" fill="${k}" stroke="${rand}" stroke-width="2" stroke-linejoin="round"/>`;
    o += `<path d="M23 ${top + 8}L37 108H163L177 ${top + 8}Z" fill="#f2b75c"/>`;
    // appelpartjes: eerst de onderste laag, dan de bovenste
    for (let i = 0; i < appels; i++) {
      const laag = i >= 4 ? 1 : 0, x = 52 + (i % 4) * 31 + laag * 3, y = laag ? 72 - (appels - 4) * 1.5 : 96;
      o += `<g transform="translate(${x} ${y}) rotate(${[-14, 9, -6, 16][(i + laag) % 4]})"><path d="M-15 -5A15 13 0 0 0 15 -5Q0 1 -15 -5Z" fill="#fff3c9" stroke="#c8402f" stroke-width="2.5" stroke-linejoin="round"/></g>`;
    }
    for (let i = 0; i < 7; i++) o += `<rect x="${7 + i * 27}" y="${top - 6 + (i % 2) * 3}" width="25" height="15" rx="6" fill="${k}" stroke="${rand}" stroke-width="2"/>`;
    for (let i = 0; i < suiker / 6; i++) o += `<rect x="${12 + (i * 47) % 176}" y="${top - 10 + (i * 7) % 11}" width="3.4" height="3.4" fill="#fff" stroke="${rand}" stroke-width=".6"/>`;
    if (oven >= 220) for (const x of [60, 100, 140]) o += `<path d="M${x} ${top - 14}q-8 -7 0 -13t0 -12" fill="none" stroke="#8c8199" stroke-width="3" stroke-linecap="round"/>`;
    return o;
  }
  const taartSvg = v => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); e.setAttribute('viewBox', '0 0 200 130'); e.setAttribute('aria-hidden', 'true'); e.innerHTML = taart(v); return e; };
  document.querySelectorAll('[data-taart]').forEach(e => { const [appels, suiker, oven] = e.dataset.taart.split(',').map(Number); e.innerHTML = taart({ appels, suiker, oven }); });

  /* Doorsneden: tik een onderdeel aan en de rest wordt donker */
  document.querySelectorAll('.anatomie').forEach(a => {
    let gekozen = null;
    a.addEventListener('click', e => {
      const doel = e.target.closest('[data-kies], [data-deel]');
      if (!doel) return;
      const n = doel.dataset.kies || doel.dataset.deel;
      gekozen = gekozen === n ? null : n;
      a.classList.toggle('kiest', gekozen !== null);
      a.querySelectorAll('[data-deel]').forEach(g => g.classList.toggle('aan', g.dataset.deel === gekozen));
      a.querySelectorAll('[data-kies]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.kies === gekozen)));
    });
  });

  /* 1. Versies bewaren en terughalen */
  const DELEN = [
    { k: 'appels', naam: 'Appels', eenheid: 'stuks', stap: 1, min: 1, max: 8 },
    { k: 'suiker', naam: 'Suiker', eenheid: 'gram', stap: 25, min: 0, max: 300 },
    { k: 'oven', naam: 'Oven', eenheid: 'graden', stap: 10, min: 140, max: 240 }];
  const versies = [
    { bericht: 'Recept van oma overgetypt', appels: 3, suiker: 200, oven: 160 },
    { bericht: 'Meer appels, minder suiker', appels: 6, suiker: 100, oven: 180 }];
  // kijk: index van de oude versie die je bekijkt, of null als je in het heden werkt
  let nu = { ...versies[1] }, kijk = null;
  const laatste = () => versies[versies.length - 1];
  const anders = (a, b) => DELEN.filter(d => a[d.k] !== b[d.k]);
  const verschil = (van, naar) => anders(van, naar).map(d => `${d.naam} van ${van[d.k]} naar ${naar[d.k]} ${d.eenheid}`).join(', ');

  const regels = DELEN.map(d => {
    const rij = document.createElement('div');
    rij.className = 'regel';
    const min = el('button', '−'), waarde = el('span', ''), plus = el('button', '+');
    min.type = plus.type = 'button';
    min.ariaLabel = d.naam + ' minder'; plus.ariaLabel = d.naam + ' meer';
    min.addEventListener('click', () => { nu[d.k] -= d.stap; tekenTijd(); });
    plus.addEventListener('click', () => { nu[d.k] += d.stap; tekenTijd(); });
    rij.append(el('span', d.naam), min, waarde, plus);
    $('t-regels').append(rij);
    return { d, min, waarde, plus };
  });

  function tekenTijd(status) {
    const oud = kijk !== null, toon = oud ? versies[kijk] : nu, open = anders(laatste(), nu);
    $('t-taart').innerHTML = taart(toon);
    $('t-naam').textContent = oud ? `appeltaart.txt, versie ${kijk + 1}` : 'appeltaart.txt';
    for (const { d, min, waarde, plus } of regels) {
      waarde.textContent = `${toon[d.k]} ${d.eenheid}`;
      waarde.className = toon[d.k] !== laatste()[d.k] ? 'anders' : '';
      min.disabled = oud || toon[d.k] <= d.min;
      plus.disabled = oud || toon[d.k] >= d.max;
    }
    $('t-bericht').disabled = oud || !open.length;
    $('t-bericht').placeholder = open.length ? verschil(laatste(), nu) : 'Verander eerst iets';
    $('t-bewaar').hidden = oud;
    $('t-bewaar').disabled = !open.length;
    $('t-zet').hidden = $('t-nu').hidden = !oud;
    const actief = oud ? kijk : versies.length - 1;
    $('t-lijst').replaceChildren(...versies.map((v, i) => {
      const li = document.createElement('li'), b = el('button', v.bericht);
      b.type = 'button';
      if (i === actief) b.setAttribute('aria-current', 'true');
      b.prepend(taartSvg(v));
      b.addEventListener('click', () => bekijk(i));
      li.append(b);
      return li;
    }));
    $('t-status').textContent = status || (open.length
      ? 'Deze wijziging is nog niet bewaard. Schrijf erbij wat je deed, of laat de voorgestelde tekst staan.'
      : 'Verander een hoeveelheid, of klik op een oude versie.');
  }
  function bekijk(i) {
    if (anders(laatste(), nu).length) return tekenTijd('Je hebt iets veranderd dat nog niet bewaard is. Bewaar dat eerst, anders raak je het kwijt.');
    kijk = i === versies.length - 1 ? null : i;
    const v = kijk === null ? '' : verschil(laatste(), versies[i]);
    tekenTijd(kijk === null ? '' : v ? `Dit is het recept van toen. Verschil met nu: ${v}.` : 'Dit is het recept van toen. Het is gelijk aan dat van nu.');
    // de lijst is opnieuw getekend: zet de focus terug op dezelfde versie
    $('t-lijst').children[i].firstChild.focus({ preventScroll: true });
  }
  function toonNieuwste() {
    $('t-lijst').lastChild.classList.add('kom');
    $('t-lijst').scrollLeft = $('t-lijst').scrollWidth;
  }
  function bewaar() {
    const bericht = $('t-bericht').value.trim() || verschil(laatste(), nu);
    versies.push({ ...nu, bericht });
    $('t-bericht').value = '';
    tekenTijd(`Bewaard als versie ${versies.length}. Alle vorige versies zijn er nog.`);
    toonNieuwste();
  }
  op('t-bewaar', bewaar);
  $('t-bericht').addEventListener('keydown', e => { if (e.key === 'Enter') bewaar(); });
  op('t-nu', () => { kijk = null; tekenTijd(); });
  op('t-zet', () => {
    const n = kijk + 1, gelijk = !anders(laatste(), versies[kijk]).length;
    nu = { ...versies[kijk] };
    kijk = null;
    if (gelijk) return tekenTijd('Dit is al hoe het recept nu is. Er valt niets terug te zetten.');
    versies.push({ ...nu, bericht: `Versie ${n} teruggezet` });
    tekenTijd(`Versie ${n} is terug, als nieuwe versie ${versies.length}. Wat je daartussen deed, is niet gewist.`);
    toonNieuwste();
  });
  tekenTijd();

  /* 2. Waar staat je werk? Per plek het aantal commits; jij is null als de laptop stuk is */
  const VOL = 6;
  const plek = { jij: 2, hub: 2, anna: 2 };
  const TAARTEN = [[3, 200, 160], [6, 100, 180], [6, 150, 180], [8, 150, 180], [8, 150, 210], [8, 250, 210]].map(([appels, suiker, oven]) => ({ appels, suiker, oven }));
  const WAAR = { jij: 'Jouw laptop', hub: 'GitHub', anna: 'De laptop van Anna' };
  const vorig = {};
  function tekenPlek(status) {
    const { jij, hub, anna } = plek;
    for (const k of ['jij', 'hub', 'anna']) {
      const n = plek[k];
      // GitHub is een kast met planken, de andere twee zijn laptops
      let o = k === 'hub'
        ? '<rect class="rand" x="22" y="4" width="156" height="196" rx="8"/><rect class="glas" x="30" y="12" width="140" height="180" rx="3"/><path class="rand" d="M30 68H170V74H30ZM30 130H170V136H30Z"/>'
        : '<rect class="rand" x="18" y="4" width="164" height="182" rx="10"/><rect class="glas" x="26" y="12" width="148" height="166" rx="3"/><path class="rand" d="M2 186H198L190 202H10Z"/>';
      for (let i = 0; i < n; i++) {
        const x = 38 + (i % 2) * 66, y = (k === 'hub' ? 15 : 16) + Math.floor(i / 2) * (k === 'hub' ? 62 : 54);
        o += `<g class="${i >= (vorig[k] ?? n) ? 'kom' : ''}"><rect class="papier" x="${x}" y="${y}" width="58" height="50" rx="3"/><svg x="${x + 4}" y="${y + 3}" width="38" height="25" viewBox="0 0 200 130">${taart(TAARTEN[i])}</svg><text x="${x + 52}" y="${y + 45}" text-anchor="end">${i + 1}</text></g>`;
      }
      if (n === null) o += '<path class="koffie" d="M18 30C40 10 70 44 96 26S150 8 182 40V120C176 150 164 128 158 112S138 104 134 140 116 176 108 146 92 104 78 122 62 172 50 150 40 108 30 126 18 132 18 120Z"/><circle class="koffie" cx="66" cy="180" r="7"/><circle class="koffie" cx="146" cy="172" r="9"/>';
      $('p-' + k).innerHTML = o;
      $('p-' + k).setAttribute('aria-label', `${WAAR[k]}: ${n === null ? 'kapot' : 'versie 1 tot en met ' + n}`);
      vorig[k] = n ?? 0;
    }
    $('k-commit').disabled = jij === null || jij >= VOL;
    $('k-push').disabled = jij === null || jij === hub;
    $('k-pull').disabled = anna === hub;
    $('k-stuk').hidden = jij === null;
    $('k-clone').hidden = jij !== null;
    $('p-status').textContent = status;
  }
  const versiesTekst = n => n === 1 ? '1 versie' : `${n} versies`;
  op('k-commit', () => {
    plek.jij++;
    tekenPlek(`Versie ${plek.jij} is bewaard, maar alleen op jouw laptop.` + (plek.jij === VOL ? ' De laptop is vol voor deze oefening.' : ''));
  });
  op('k-push', () => { plek.hub = plek.jij; tekenPlek('Alles staat nu ook op GitHub. Anna heeft het pas als zij het ophaalt.'); });
  op('k-pull', () => { plek.anna = plek.hub; tekenPlek('Anna heeft nu dezelfde versies als GitHub.'); });
  op('k-stuk', () => {
    const kwijt = plek.jij - plek.hub;
    plek.jij = null;
    tekenPlek(kwijt ? `Je laptop is stuk. ${versiesTekst(kwijt)} stond${kwijt === 1 ? '' : 'en'} alleen daar en ${kwijt === 1 ? 'is' : 'zijn'} weg.` : 'Je laptop is stuk, maar alles stond al op GitHub. Je bent niets kwijt.');
    $('k-clone').focus();
  });
  op('k-clone', () => {
    plek.jij = plek.hub;
    tekenPlek(`Je nieuwe laptop heeft ${versiesTekst(plek.hub)} opgehaald, met de hele geschiedenis erbij.`);
    $('k-commit').focus();
  });
  tekenPlek('Alle drie hebben nu dezelfde twee versies.');

  /* 3. Samenvoegen. NIEUW: wat ieder ervan maakt; op dezelfde regel botst het */
  const NIEUW = { jij: { suiker: 200, oven: 200 }, anna: { suiker: 100, oven: 160 } };
  const OUD = { suiker: 150, oven: 180 };
  // stand: open, conflict of klaar
  let stand = 'open', uitkomst = {};
  const keuze = wie => document.querySelector(`input[name=${wie}]:checked`).value;
  const regel = (k, v) => k === 'suiker' ? `Suiker: ${v} gram` : `Oven: ${v} graden`;

  function tekenSporen() {
    const svg = $('sporen'), W = svg.clientWidth;
    if (!W) return;
    const M = 165, b = Math.min(104, W * .27), links = b / 2, midden = W / 2, rechts = W - b / 2, straks = stand === 'klaar' ? '' : ' straks';
    const basis = { appels: 5, ...OUD };
    // foto van een taart, met het midden op (x, y); zonder taart is het een lege plek
    const foto = (x, y, v, kleur, teken) => `<rect x="${x - b / 2}" y="${y - b * .37}" width="${b}" height="${b * .74}" rx="5" fill="${v ? '#fff' : 'var(--vlak)'}" stroke="${kleur}" stroke-width="3"/>` +
      (v ? `<svg x="${x - b * .42}" y="${y - b * .3}" width="${b * .84}" height="${b * .56}" viewBox="0 0 200 130">${taart(v)}</svg>` : `<text x="${x}" y="${y + 12}" text-anchor="middle" style="font-size:34px">${teken}</text>`);
    const tak = (wie, y) => `<path class="${wie}" d="M${links} ${M}C${links + 30} ${y} ${midden - 60} ${y} ${midden} ${y}"/><path class="${wie}${straks}" d="M${midden} ${y}C${midden + 60} ${y} ${rechts - 30} ${y} ${rechts} ${M}"/>`;
    const k = { jij: keuze('jij'), anna: keuze('anna') };
    const van = wie => foto(midden, wie === 'jij' ? 62 : 268, { ...basis, [k[wie]]: NIEUW[wie][k[wie]] }, `var(--${wie})`);
    svg.innerHTML = `<path class="main${straks}" d="M${links} ${M}H${rechts}"/>` + tak('jij', 62) + tak('anna', 268) +
      foto(links, M, basis, 'var(--ink)') + van('jij') + van('anna') +
      foto(rechts, M, stand === 'klaar' ? { ...basis, ...uitkomst } : null, 'var(--ink)', stand === 'conflict' ? '!' : '?') +
      `<text class="jij" x="${midden}" y="15" text-anchor="middle">jij: ${regel(k.jij, NIEUW.jij[k.jij]).toLowerCase()}</text>` +
      `<text class="anna" x="${midden}" y="326" text-anchor="middle">Anna: ${regel(k.anna, NIEUW.anna[k.anna]).toLowerCase()}</text>` +
      `<text x="${midden}" y="${M - 8}" text-anchor="middle">main</text>`;
  }
  function tekenSamen(status) {
    const j = keuze('jij'), n = keuze('anna'), uit = [];
    const zet = (tekst, klas) => { const s = el('span', tekst + '\n'); if (klas) s.className = klas; uit.push(s); };
    const deel = k => {
      if (stand === 'conflict' && k === j) {
        zet('<<<<<<< anna'); zet(regel(k, NIEUW.anna[k]), 'anna'); zet('======='); zet(regel(k, NIEUW.jij[k]), 'jij'); zet('>>>>>>> main');
      } else {
        const v = uitkomst[k] ?? OUD[k];
        zet(regel(k, v), v === OUD[k] ? '' : v === NIEUW.jij[k] ? 'jij' : 'anna');
      }
    };
    zet('Appels: 5 stuks'); deel('suiker'); zet('Boter: 125 gram'); zet('Kaneel: 2 theelepels'); deel('oven');
    $('s-bestand').replaceChildren(...uit);
    $('s-merge').textContent = stand === 'open' ? 'Voeg samen' : 'Opnieuw';
    $('s-kies').hidden = stand !== 'conflict';
    $('s-status').textContent = status || 'Dit staat nu op main. Voeg de twee sporen samen.';
    tekenSporen();
  }
  function opnieuw() { stand = 'open'; uitkomst = {}; tekenSamen(); }
  document.querySelectorAll('.keuzes input').forEach(i => i.addEventListener('change', opnieuw));
  op('s-merge', () => {
    if (stand !== 'open') return opnieuw();
    const j = keuze('jij'), n = keuze('anna');
    if (j === n) {
      stand = 'conflict';
      return tekenSamen('Conflict. Jouw wijziging staat al op main en Anna veranderde dezelfde regel. Git zet beide versies in het bestand en vraagt jou te kiezen.');
    }
    uitkomst = { [j]: NIEUW.jij[j], [n]: NIEUW.anna[n] };
    stand = 'klaar';
    tekenSamen('Gelukt. Jullie veranderden elk een andere regel, dus Git neemt ze allebei over.');
  });
  $('s-kies').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const k = keuze('jij');
    uitkomst = { [k]: Number(b.dataset[k]) };
    stand = 'klaar';
    tekenSamen('Opgelost. Jij koos, en Git bewaart jouw keuze als nieuwe versie op main.');
    $('s-merge').focus();
  });
  tekenSamen();
  new ResizeObserver(tekenSporen).observe($('sporen'));

  /* 4. Oefen-GitHub. main en tak zijn de regels van README.md op dat spoor */
  let g;
  const streepjes = t => t.trim().replace(/\s+/g, '-').replace(/[^\p{L}\p{N}._-]/gu, '');
  const zeg = (nr, tekst, soort) => { const e = $('g-s' + nr); e.textContent = tekst; e.className = 'status ' + (soort || ''); };
  const zicht = () => document.querySelector('input[name=g-zicht]:checked').value;
  const vul = (e, regels) => e.replaceChildren(...regels.map(([tekst, klas]) => { const r = el('p', tekst); r.className = klas || ''; return r; }));

  function tekenHub() {
    const nieuw = $('g-regel').value.trim(), basis = g.tak ? g.regels : g.main;
    $('g-naam').disabled = $('g-readme').disabled = $('g-maak').disabled = !!g.naam;
    for (const id of ['g-tak', 'g-maaktak']) $(id).disabled = !g.naam || !!g.tak;
    $('g-regel').disabled = $('g-commit').disabled = !g.naam || g.merged;
    $('g-nu').textContent = g.tak || 'main';
    vul($('g-blad'), g.naam ? [...basis.map(r => [r]), ...(nieuw ? [[nieuw, 'plus']] : [])] : []);
    $('g-van').textContent = g.tak || '?';
    vul($('g-diff'), g.pr ? [...g.main.map(r => [r]), ...g.regels.slice(g.main.length).map(r => [r, 'plus'])] : []);
    $('g-pr').disabled = !g.naam || g.pr;
    $('g-merge').disabled = !g.pr || g.merged;
    $('g-merge').textContent = g.bevestig && !g.merged ? 'Confirm merge' : 'Merge pull request';
    $('g-save').disabled = !g.naam;
    const n = g.naam || 'recepten';
    $('g-s2-adres').textContent = n + ' / README.md';
    $('g-s3-adres').textContent = n + ' / Pull requests';
    $('g-s4-adres').textContent = n + ' / Settings / Pages';
    $('g-site').hidden = !g.live;
    $('g-url').textContent = `jouwnaam.github.io/${n}`;
    vul($('g-inhoud'), g.main.map((r, i) => [r.replace(/^# /, ''), i ? '' : 't']));
  }
  function beginHub() {
    g = { naam: '', main: [], regels: [], tak: '', pr: false, bevestig: false, merged: false, live: false };
    for (const id of ['g-naam', 'g-tak', 'g-regel', 'g-pbranch']) $(id).value = '';
    $('g-bron').value = 'actions';
    $('g-readme').checked = false;
    document.querySelector('input[name=g-zicht][value=prive]').checked = true;
    zeg(1, 'Vul het formulier in en klik op de groene knop.');
    zeg(2, 'Maak eerst in stap 1 een repository.');
    zeg(3, 'Hier verschijnt straks je voorstel.');
    zeg(4, 'Hier zet je straks je site aan.');
    tekenHub();
  }
  op('g-maak', () => {
    const invoer = $('g-naam').value, naam = streepjes(invoer);
    if (!naam) return zeg(1, 'Zonder naam gaat het niet. Vul er een in.', 'fout');
    if (!$('g-readme').checked) return zeg(1, 'Dat mag, maar dan is je repository helemaal leeg en valt er in stap 2 niets te openen. Zet de README aan en probeer het nog eens.', 'fout');
    g.naam = $('g-naam').value = naam;
    g.main = ['# ' + naam];
    g.regels = [...g.main];
    zeg(1, (naam !== invoer.trim() ? `Spaties en vreemde tekens mogen niet in een naam. Het is ${naam} geworden. ` : '') + (zicht() === 'prive' ? 'Gelukt. Alleen jij kunt erbij.' : 'Gelukt. Iedereen kan meekijken.'), 'goed');
    zeg(2, 'Je staat op main, het hoofdspoor. Wat doe je eerst?');
    tekenHub();
  });
  document.querySelectorAll('input[name=g-zicht]').forEach(i => i.addEventListener('change', () => {
    if (!g.naam) return;
    if (zicht() === 'openbaar') return zeg(1, 'Je repository is nu openbaar. Op GitHub zelf verander je dit bij Settings.', 'goed');
    zeg(1, 'Je repository is nu alleen voor jou.' + (g.live ? ' Je site is daardoor offline.' : ''), g.live ? 'fout' : 'goed');
    if (g.live) { g.live = false; zeg(4, 'Met een gratis account werkt Pages alleen bij een openbare repository.', 'fout'); }
    tekenHub();
  }));
  op('g-maaktak', () => {
    const tak = streepjes($('g-tak').value);
    if (!tak) return zeg(2, 'Geef je branch een naam die zegt wat je gaat doen, zoals minder-suiker.', 'fout');
    if (tak === 'main') return zeg(2, 'Die bestaat al: main is het hoofdspoor. Kies een andere naam.', 'fout');
    g.tak = $('g-tak').value = tak;
    g.regels = [...g.main];
    zeg(2, `Je werkt nu op ${tak}. Wat je hier doet, verandert main niet.`, 'goed');
    tekenHub();
  });
  $('g-regel').addEventListener('input', tekenHub);
  op('g-commit', () => {
    const regel = $('g-regel').value.trim();
    if (!regel) return zeg(2, 'Er is niets veranderd, dus er valt niets te bewaren. Schrijf eerst een regel.', 'fout');
    $('g-regel').value = '';
    if (!g.tak) {
      g.main.push(regel);
      g.regels = [...g.main];
      zeg(2, 'Dit staat nu direct op main' + (g.live ? ' en dus ook op je site' : '') + '. Dat mag, maar niemand kon het eerst bekijken. Maak een branch en probeer het nog eens.', 'fout');
    } else {
      g.regels.push(regel);
      zeg(2, g.pr ? 'Bewaard. Je open pull request is vanzelf bijgewerkt.' : `Bewaard op ${g.tak}. Op main is nog niets te zien. Ga naar stap 3.`, 'goed');
      if (!g.pr) zeg(3, `Er staat een verschil klaar tussen main en ${g.tak}.`);
    }
    tekenHub();
  });
  op('g-pr', () => {
    if (!g.tak || g.regels.length === g.main.length) return zeg(3, 'Er is geen verschil met main, dus er valt niets voor te stellen. Maak in stap 2 een branch en doe daar een commit.', 'fout');
    g.pr = true;
    zeg(3, 'Je voorstel staat open. Groen komt erbij. Op main is nog steeds niets veranderd.', 'goed');
    tekenHub();
  });
  op('g-merge', () => {
    if (!g.bevestig) { g.bevestig = true; zeg(3, 'GitHub vraagt het nog een keer, zodat je dit niet per ongeluk doet.'); return tekenHub(); }
    g.merged = true;
    g.main = [...g.regels];
    zeg(3, 'Samengevoegd. Je regel staat nu op main' + (g.live ? ' en op je site.' : '. Door naar stap 4.'), 'goed');
    tekenHub();
  });
  op('g-save', () => {
    if ($('g-bron').value !== 'branch') return zeg(4, 'GitHub Actions is voor sites die eerst nog gebouwd moeten worden. Jij hebt alleen een bestand. Kies Deploy from a branch.', 'fout');
    if (!$('g-pbranch').value) return zeg(4, 'None betekent: geen site. Kies het spoor dat online moet.', 'fout');
    if (zicht() === 'prive') return zeg(4, 'Je repository is Private. Met een gratis account werkt Pages alleen als hij openbaar is. Zet hem in stap 1 op Public.', 'fout');
    g.live = true;
    zeg(4, g.merged ? 'Je site staat online. In het echt duurt dat tot tien minuten.' : 'Je site staat online, maar hij toont main. Wat nog op een branch staat, zie je hier niet. Voeg je pull request samen en kijk wat er gebeurt.', g.merged ? 'goed' : '');
    tekenHub();
  });
  op('g-opnieuw', () => { beginHub(); $('g-naam').focus(); });
  beginHub();

  /* 5. Oefenterminal. Per branch het aantal commits hier en op GitHub (ver); de antwoorden lijken op die van Git zelf */
  let c;
  const TIPS = ['git status', 'git add .', 'git commit -m "Minder suiker"', 'git switch -c minder-suiker', 'git push', 'git push -u origin minder-suiker', 'git log --oneline'];
  function schrijf(klas, tekst) { const r = el('div', tekst); r.className = klas; $('c-uit').append(r); $('c-uit').scrollTop = $('c-uit').scrollHeight; }
  function beginTerm() {
    c = { tak: 'main', hier: { main: ['Recept van oma overgetypt'] }, ver: { main: 1 }, los: true, klaar: false };
    $('c-uit').replaceChildren();
    schrijf('uitleg', 'Begin eens met git status. Dan vertelt Git hoe het ervoor staat.');
    doelen();
  }
  function doelen() {
    const eigen = Object.keys(c.hier).filter(t => t !== 'main');
    const lijst = [['Eigen branch', eigen.length], ['Wijziging in een commit', eigen.some(t => c.hier[t].length > 1)], ['Branch op GitHub', eigen.some(t => c.ver[t] > 1)]];
    $('c-doelen').replaceChildren(...lijst.map(([t, ja]) => { const li = el('li', t); li.className = ja ? 'ja' : ''; return li; }));
    $('c-prompt').textContent = `recepten (${c.tak}) $`;
    return lijst.every(d => d[1]);
  }
  // geeft [antwoord van Git, uitleg in gewone taal]
  function voerUit(regel) {
    const commits = c.hier[c.tak], w = regel.split(/\s+/);
    if (w[0] !== 'git') return ['', 'Deze oefening kent alleen opdrachten die beginnen met het woord git.'];
    const wat = w[1], rest = w.slice(2);
    if (!wat) return ['usage: git <command>', 'Zet er nog achter wat Git moet doen, bijvoorbeeld git status.'];
    if (wat === 'status') {
      const kop = `On branch ${c.tak}\n`;
      if (c.klaar && c.los) return [kop + 'Changes to be committed:\n  modified: taart.txt\nChanges not staged for commit:\n  modified: taart.txt', 'Een deel ligt op de klaarzetplank. Wat je daarna veranderde nog niet.'];
      if (c.klaar) return [kop + 'Changes to be committed:\n  modified: taart.txt', 'De wijziging ligt op de klaarzetplank, maar de foto is nog niet gemaakt.'];
      if (c.los) return [kop + 'Changes not staged for commit:\n  modified: taart.txt', 'Je hebt taart.txt veranderd, maar nog niet klaargezet.'];
      const voor = c.ver[c.tak] === undefined ? 0 : commits.length - c.ver[c.tak];
      return [kop + (voor ? `Your branch is ahead of 'origin/${c.tak}' by ${voor} commit${voor > 1 ? 's' : ''}.\n` : '') + 'nothing to commit, working tree clean', 'Alles is bewaard.' + (voor || c.ver[c.tak] === undefined ? ' GitHub weet er alleen nog niets van.' : '')];
    }
    if (wat === 'add') {
      if (!rest.length) return ['Nothing specified, nothing added.', 'Zeg erbij wat je klaarzet. Een punt betekent: alles in deze map.'];
      if (!['.', '-A', '--all', 'taart.txt'].includes(rest[0])) return [`fatal: pathspec '${rest[0]}' did not match any files`, 'Dat bestand is er niet. Probeer git add .'];
      if (!c.los) return ['', 'Er is niets nieuws om klaar te zetten.'];
      c.klaar = true; c.los = false;
      return ['', 'Git zegt niets terug, en dat is goed nieuws. Je wijziging ligt op de klaarzetplank.'];
    }
    if (wat === 'commit') {
      if (!c.klaar) return c.los
        ? ['no changes added to commit', 'De klaarzetplank is leeg, dus er is niets om op de foto te zetten. Eerst git add .']
        : ['nothing to commit, working tree clean', 'Er is niets veranderd sinds de vorige foto.'];
      const m = regel.match(/\s-m\s+(?:"([^"]+)"|'([^']+)'|([^\s"']+)$)/);
      if (!m) return ['', 'Schrijf erbij wat je deed: git commit -m "Minder suiker". Zonder -m opent Git een tekstprogramma, dat doen we hier niet.'];
      const bericht = m[1] || m[2] || m[3];
      commits.push(bericht);
      c.klaar = false;
      return [`[${c.tak} ${nummer(commits.length, bericht)}] ${bericht}\n 1 file changed`, c.tak === 'main' ? 'Bewaard, maar wel op main. Op een eigen branch had iemand eerst kunnen meekijken.' : 'De foto is gemaakt. Hij staat alleen nog op jouw computer.'];
    }
    if (wat === 'switch' || wat === 'checkout' || wat === 'branch') {
      const maak = ['-c', '-b', '--create'].includes(rest[0]), naam = maak ? rest[1] : rest[0];
      if (wat === 'branch' && !naam) return [Object.keys(c.hier).map(t => (t === c.tak ? '* ' : '  ') + t).join('\n'), 'Dit zijn je branches. Het sterretje staat bij waar je nu bent.'];
      if (!naam) return ['fatal: missing branch or commit argument', 'Welke branch bedoel je?'];
      if (maak && rest.length > 2) return [`fatal: invalid reference: ${rest[2]}`, 'Git leest dit als twee namen. Gebruik een streepje in plaats van een spatie: minder-suiker.'];
      if (!/^\w[\w./-]*$/.test(naam)) return [`fatal: '${naam}' is not a valid branch name`, 'Gebruik letters, cijfers en streepjes, zoals minder-suiker.'];
      const bestaat = Object.hasOwn(c.hier, naam);
      if (maak || wat === 'branch') {
        if (bestaat) return [`fatal: a branch named '${naam}' already exists`, `Die heb je al. Ga erheen met git switch ${naam}.`];
        c.hier[naam] = [...commits];
        if (wat === 'branch') return ['', `De branch ${naam} bestaat nu, maar je staat er nog niet op. Dat doe je met git switch ${naam}.`];
        c.tak = naam;
        return [`Switched to a new branch '${naam}'`, 'Je zit nu op een eigen spoor. Wat je nog niet bewaard had, is meegekomen.'];
      }
      if (!bestaat) return [`fatal: invalid reference: ${naam}`, `Die branch is er nog niet. Maken doe je met git switch -c ${naam}.`];
      if (naam === c.tak) return [`Already on '${naam}'`, 'Hier was je al.'];
      if ((c.los || c.klaar) && c.hier[naam].join('|') !== commits.join('|')) return ['error: Your local changes to the following files would be overwritten by checkout:\n  taart.txt\nAborting', 'Git beschermt je. Bewaar je wijziging eerst in een commit, anders zou je haar kwijtraken.'];
      c.tak = naam;
      return [`Switched to branch '${naam}'`, 'De bestanden in je map horen nu bij deze branch.'];
    }
    if (wat === 'push') {
      const u = rest[0] === '-u' || rest[0] === '--set-upstream', doel = u ? rest[2] : rest[1];
      if (u ? rest[1] !== 'origin' : rest[0] && rest[0] !== 'origin') return [`fatal: '${(u ? rest[1] : rest[0]) || ''}' does not appear to be a git repository`, 'Origin is de bijnaam voor jouw plek op GitHub. Probeer git push -u origin ' + c.tak + '.'];
      const naam = doel || c.tak;
      if (!Object.hasOwn(c.hier, naam)) return [`error: src refspec ${naam} does not match any`, 'Die branch bestaat nog niet op jouw computer. Maak hem eerst met git switch -c.'];
      if (c.ver[naam] === undefined && !doel) return [`fatal: The current branch ${naam} has no upstream branch.`, `GitHub kent deze branch nog niet. Zeg de eerste keer waar hij heen moet: git push -u origin ${naam}.`];
      if (c.ver[naam] === c.hier[naam].length) return ['Everything up-to-date', 'GitHub heeft alles al.' + (c.los || c.klaar ? ' Je laatste wijziging zit nog niet in een commit, dus die gaat niet mee.' : '')];
      const leeg = c.ver[naam] === undefined && c.hier[naam].length === 1;
      c.ver[naam] = c.hier[naam].length;
      return [`To github.com:jij/recepten.git\n   ${naam} -> ${naam}`, leeg ? 'De branch staat op GitHub, maar er zit nog geen nieuwe commit in.' : naam === 'main' ? 'Verstuurd, meteen naar main. Anna ziet het pas achteraf.' : 'Je branch staat op GitHub.'];
    }
    if (wat === 'pull') return c.ver[c.tak] === undefined ? ['There is no tracking information for the current branch.', 'GitHub kent deze branch nog niet, dus er valt niets op te halen.'] : ['Already up to date.', 'Anna heeft niets nieuws gestuurd.'];
    if (wat === 'log') return [commits.map((b, i) => `${nummer(i + 1, b)} ${b}`).reverse().join('\n'), 'De geschiedenis van deze branch, de nieuwste bovenaan.'];
    if (wat === 'clone') return ['', 'Dat is hier al gebeurd. Je zit in de map recepten.'];
    return [`git: '${wat}' is not a git command. See 'git --help'.`, 'Die opdracht ken ik in deze oefening niet. Kijk naar de knoppen hieronder.'];
  }
  // een nepnummer dat vast hoort bij de plek en het bericht
  const nummer = (i, tekst) => [...tekst].reduce((h, t) => (h * 31 + t.codePointAt(0)) >>> 0, i * 7919 + 17).toString(16).padStart(7, '0').slice(0, 7);
  function doe(regel) {
    if (!regel) return;
    const was = doelen();
    schrijf('invoer', `$ ${regel}`);
    const [antwoord, uitleg] = voerUit(regel);
    if (antwoord) schrijf('', antwoord);
    schrijf('uitleg', uitleg);
    if (doelen() && !was) schrijf('uitleg', 'Gelukt. Nu kun je op GitHub een pull request openen.');
  }
  $('c-form').addEventListener('submit', e => { e.preventDefault(); doe($('c-in').value.trim()); $('c-in').value = ''; });
  $('c-tips').append(...TIPS.map(t => { const b = el('button', t); b.type = 'button'; b.addEventListener('click', () => doe(t)); return b; }));
  op('c-wijzig', () => { c.los = true; schrijf('uitleg', 'Je hebt taart.txt weer veranderd.'); });
  op('c-opnieuw', beginTerm);
  beginTerm();
})();
