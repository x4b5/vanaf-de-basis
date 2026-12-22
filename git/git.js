/* Drie oefeningen: versies bewaren, waar staat je werk, en samenvoegen met of zonder conflict. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const op = (id, f) => $(id).addEventListener('click', f);
  const el = (naam, tekst) => { const e = document.createElement(naam); e.textContent = tekst; return e; };

  /* 1. Versies bewaren en terughalen */
  const DELEN = [
    { k: 'suiker', naam: 'Suiker', eenheid: 'gram', stap: 25, min: 0, max: 400 },
    { k: 'boter', naam: 'Boter', eenheid: 'gram', stap: 25, min: 0, max: 400 },
    { k: 'oven', naam: 'Oven', eenheid: 'graden', stap: 10, min: 100, max: 250 }];
  const versies = [
    { bericht: 'Recept van oma overgetypt', suiker: 200, boter: 125, oven: 180 },
    { bericht: 'Minder suiker dan bij oma', suiker: 150, boter: 125, oven: 180 }];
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
      b.addEventListener('click', () => bekijk(i));
      li.append(b);
      return li;
    }).reverse());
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
    $('t-lijst').children[versies.length - 1 - i].firstChild.focus({ preventScroll: true });
  }
  function bewaar() {
    const bericht = $('t-bericht').value.trim() || verschil(laatste(), nu);
    versies.push({ ...nu, bericht });
    $('t-bericht').value = '';
    tekenTijd(`Bewaard als versie ${versies.length}. Alle vorige versies zijn er nog.`);
    $('t-lijst').scrollTop = 0;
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
    $('t-lijst').scrollTop = 0;
  });
  tekenTijd();

  /* 2. Waar staat je werk? Per plek het aantal commits; jij is null als de laptop stuk is */
  const VOL = 6;
  const plek = { jij: 2, hub: 2, anna: 2 };
  function tekenPlek(status) {
    const { jij, hub, anna } = plek;
    for (const k of ['jij', 'hub', 'anna']) {
      const leeg = el('li', 'Kapot');
      leeg.className = 'leeg';
      $('p-' + k).replaceChildren(...plek[k] === null ? [leeg] : Array.from({ length: plek[k] }, (_, i) => el('li', `Versie ${i + 1}`)));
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
    const a = 14, b = W * .3, c = W * .66, e = W - 14, straks = stand === 'klaar' ? '' : ' straks';
    const tak = (wie, y) => `<path class="${wie}" d="M${a} 95C${a + 40} 95 ${b - 50} ${y} ${b} ${y}H${W / 2}"/>` +
      `<path class="${wie}${straks}" d="M${W / 2} ${y}H${c}C${c + 50} ${y} ${e - 40} 95 ${e} 95"/><circle class="${wie}" cx="${W / 2}" cy="${y}" r="7" stroke="var(--${wie})"/>`;
    svg.innerHTML = `<path class="main${straks}" d="M${a} 95H${e}"/>` + tak('jij', 40) + tak('anna', 150) +
      `<circle class="dicht" cx="${a}" cy="95" r="7" stroke="var(--ink)"/>` +
      `<circle class="${stand === 'klaar' ? 'dicht' : ''}" cx="${e}" cy="95" r="7" stroke="var(--ink)"/>` +
      `<text class="jij" x="${W / 2}" y="22" text-anchor="middle">jij: ${regel(keuze('jij'), NIEUW.jij[keuze('jij')]).toLowerCase()}</text>` +
      `<text class="anna" x="${W / 2}" y="180" text-anchor="middle">Anna: ${regel(keuze('anna'), NIEUW.anna[keuze('anna')]).toLowerCase()}</text>` +
      `<text x="${W / 2}" y="87" text-anchor="middle">main</text>`;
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
    zet('Appels: 1 kilo'); deel('suiker'); zet('Boter: 125 gram'); zet('Kaneel: 2 theelepels'); deel('oven');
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
})();
