/* Het verloop van de reis: negen haltes, en wat jouw keuzes met de kaart doen. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), K = window.Kaart, S = K.stand, paneel = $('paneel');
  const HALTES = [['vraag', 'Opdracht'], ['hoofd', 'AI-app'], ['sporen', 'Koppelen'], ['rollen', 'MCP'], ['letop', 'Toegang'], ['post', 'Mail'], ['agenda', 'Agenda'], ['antwoord', 'Controle'], ['eind', 'Resultaat']];
  const BLIK = { vraag: { x: 330, y: 560, b: 640 }, hoofd: { x: 520, y: 590, b: 660 }, sporen: { x: 1160, y: 550, b: 1720 }, rollen: { x: 1040, y: 560, b: 1000 }, letop: { x: 1620, y: 240, b: 760 }, post: { x: 1760, y: 210, b: 620 }, agenda: { x: 1740, y: 550, b: 640 }, antwoord: { x: 540, y: 570, b: 640 }, eind: { x: 1010, y: 560, b: 1900 }, bestanden: { x: 1640, y: 880, b: 780 } };
  const STAND = [['Dicht', 'De AI kan er niet bij.'], ['Alleen lezen', 'De AI mag kijken, maar niets veranderen.'], ['Lezen en versturen', 'De AI mag je mails lezen en ook zelf mails versturen.']];
  const NAAM = { mail: 'mail', agenda: 'agenda', bestanden: 'bestanden' };
  let nu = 0, verst = 0, dagboek = {};

  const hier = () => $(HALTES[nu][0]);
  const zeg = (tekst, soort = '') => { const g = hier().querySelector('.gevolg'); g.textContent = tekst; g.className = 'gevolg ' + soort; if (innerWidth <= 860 && tekst) g.scrollIntoView({ block: 'nearest', behavior: rustig() ? 'auto' : 'smooth' }); };
  const knop = (doe, aan) => { const b = hier().querySelector(`[data-doe="${doe}"]`); if (b) b.hidden = !aan; };

  /* de lijn bovenaan: waar je was, waar je bent en wat nog komt */
  function tekenLijn() {
    $('lijn').innerHTML = HALTES.map(([id, naam], i) => `<button type="button" data-halte="${i}"${i > verst ? ' disabled' : ''}${i === nu ? ' aria-current="step"' : ''}><i></i><span>${naam}</span></button>`).join('');
  }
  function wagens() {
    S.wagens = nu === 2 ? [] : nu < 5 ? ['vraag'] : nu === 5 ? ['vraag', 'brief', 'vreemd'] : nu === 6 ? ['vraag', 'brief', 'vreemd'] : nu === 7 ? ['vraag', 'tijd', 'brief', 'vreemd'] : ['vraag', 'brief'];
  }
  function richtIn() {
    S.net = nu === 2; S.station = nu > 2 || (nu === 2 && S.station); S.rollen = nu === 3; S.poorten = nu > 2;
    if (nu !== 2) { S.a = 3; S.d = 3; } if (nu < 2) S.gelegd = 0;
    if (nu > 4 && !S.recht.mail) S.recht.mail = 1; if (nu > 5) S.recht.agenda = 1;
    if (nu === 0) { S.recht = { mail: 0, agenda: 0, bestanden: 0 }; dagboek = {}; }
  }
  function open(halte, zonderRit) {
    nu = halte; verst = Math.max(verst, nu); richtIn(); wagens();
    document.querySelectorAll('.paneel article').forEach(a => a.classList.toggle('open', a.id === HALTES[nu][0]));
    const g = hier().querySelector('.gevolg'); if (g) { g.textContent = ''; g.className = 'gevolg'; }
    if (nu === 2) net(); if (nu === 4) poort(); if (nu === 5) $('val').hidden = true; if (nu === 6) { knop('naar-app', false); hier().querySelectorAll('[data-uur]').forEach(b => b.setAttribute('aria-pressed', false)); }
    if (nu === 7) { $('antwoord').querySelector('.adres.vreemd').hidden = false; } if (nu === 8) verslag();
    rechten(); tekenLijn(); K.teken();
    if (zonderRit) K.staan(['vertrek', 'vertrek', 'vertrek', 'station', 'mail', 'mail', 'agenda', 'app', 'terug'][nu], BLIK[HALTES[nu][0]], nu === 0 ? K.lengte('vertrek') : nu === 4 ? 260 : 0); else if (nu === 2) K.parkeer('vertrek'); else K.zetTrein();
    paneel.parentNode.classList.remove('onderweg');
    if (innerWidth <= 860) scrollTo({ top: 0 });
    if (!zonderRit) paneel.focus({ preventScroll: true });
  }
  /* rijden: het paneel wacht tot de trein er is */
  function reis(halte, route, stop = 0, start = 0) { if (K.bezig()) return; paneel.parentNode.classList.add('onderweg'); K.rijd(route, BLIK[HALTES[halte][0]], () => open(halte), stop, start); }

  /* ---- halte Sporen ---- */
  function net() {
    const vol = S.a * S.d;
    $('net-a').textContent = S.a; $('net-d').textContent = S.d; $('net-stap').hidden = !S.station;
    $('net-n').textContent = S.station ? S.a + S.d : S.gelegd;
    $('net-t').textContent = S.station ? `aansluitingen op de standaard (${S.a} + ${S.d}). Zonder standaard zijn er ${vol} losse koppelingen nodig (${S.a} × ${S.d}).` : `van de ${vol} koppelingen gebouwd`;
    knop('leg', !S.station && S.gelegd < vol); knop('bouw', !S.station); knop('naar-station', S.station);
  }

  /* ---- poortjes ---- */
  function rechten() {
    document.querySelectorAll('.rechten').forEach(v => v.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', S.recht[v.dataset.dienst] === i)));
  }
  document.querySelectorAll('.rechten').forEach(v => STAND.forEach(([naam], i) => {
    const b = document.createElement('button'), d = v.dataset.dienst;
    b.type = 'button'; b.innerHTML = `<i></i>${d === 'bestanden' && i === 2 ? 'Lezen en wijzigen' : naam}`;
    b.addEventListener('click', () => {
      S.recht[d] = i; rechten(); K.teken();
      if (d === 'bestanden') trapin(); else if (nu === 4) poort(); else zeg(i === 2 ? 'De AI mag nu versturen. Controleer eerst aan wie de mail gaat.' : 'Zo kan de AI het antwoord wel schrijven, maar niet versturen.', i === 2 ? 'ok' : '');
    });
    v.append(b);
  }));
  function poort() {
    const r = S.recht.mail;
    zeg(STAND[r][1] + (r === 0 ? ' De opdracht kan zo niet verder.' : r === 2 ? ' Voor zoeken is dat meer dan nodig.' : ' Dat is genoeg om te zoeken.'), r === 1 ? 'ok' : r === 2 ? 'let' : 'fout');
  }

  /* ---- de zwartrijder krijgt het stuur ---- */
  function trapin() {
    if (K.bezig()) return;
    S.wagens = ['vreemd', 'vraag', 'brief']; $('val').hidden = false; rechten(); K.teken();
    const los = S.recht.bestanden > 0;
    K.rijd('bestanden', BLIK.bestanden, () => {
      if (!los) { dagboek.dicht = true; return zeg('Het model volgde de verborgen opdracht, maar heeft geen toegang tot je bestanden. Er is niets gelekt. Geef hierboven wel toegang om het verschil te zien, of ga verder met de knop ‘Het model negeert de verborgen opdracht’.', 'ok'); }
      dagboek.kwijt = true; S.wagens = ['vreemd', 'map', 'map'];
      K.rijd('weg', { x: 1040, y: 860, b: 900 }, () => zeg('De AI had toegang tot je bestanden en stuurde ze naar de onbekende. Daar is geen mail voor nodig: ook als een AI-app een webadres opent, kan ze gegevens meesturen. Zonder toegang tot je bestanden had het model dezelfde fout gemaakt, maar was er niets gelekt. Ga verder met de knop ‘Het model negeert de verborgen opdracht’.', 'fout'));
    }, los ? 0 : 290);
  }

  const DOE = {
    vertrek: () => reis(1, 'vertrek'),
    gok: () => { if (K.bezig()) return; dagboek.gok = true; K.rijd('dood', { x: 660, y: 640, b: 640 }, () => zeg('“Anna wil dinsdag het projectplan bespreken.” Dat klinkt aannemelijk, maar het is verzonnen. Het model had de mail niet en vulde het gat met waarschijnlijke tekst.', 'fout')); },
    sporen: () => { const v = () => open(2); paneel.parentNode.classList.add('onderweg'); K.rijd(null, BLIK.sporen, v); },
    leg: () => { S.gelegd++; dagboek.gelegd = Math.max(dagboek.gelegd || 0, S.gelegd); net(); K.teken(); zeg(S.gelegd === 1 ? 'Eén koppeling, voor één app en één dienst. De vorm van de aansluiting past nergens anders op.' : S.gelegd === S.a * S.d ? 'Alles is verbonden. Een nieuwe AI-app vraagt nu weer een koppeling per dienst.' : S.gelegd > 3 ? 'Elke koppeling moet ook worden onderhouden als een dienst verandert.' : ''); },
    bouw: () => { S.station = true; net(); K.teken(); zeg('Elke app en elke dienst heeft nu één aansluiting nodig. Voeg een app of dienst toe en vergelijk de twee aantallen.', 'ok'); },
    'naar-station': () => { S.a = S.d = 3; S.wagens = ['vraag']; K.teken(); reis(3, 'station'); },
    tool: b => {
      const t = b.dataset.tool;
      if (t === 'zoek') { zeg('Dat klopt. De AI-app roept de tool aan en stuurt het verzoek naar de MCP-server van je mail.', 'ok'); setTimeout(() => { if (nu === 3) reis(4, 'mail', 260); }, rustig() ? 0 : 900); }
      else { dagboek.tool = true; zeg(t === 'stuur' ? 'Dat kan nog niet: het model weet nog niet wat Anna vroeg.' : 'Dan is de mail van Anna weg voordat iemand hem heeft gelezen.', 'fout'); }
    },
    'door-poort': () => { if (!S.recht.mail) { zeg('Zonder toegang kan de server geen mails ophalen. Kies eerst een ruimer recht.', 'fout'); return; } if (S.recht.mail === 2) dagboek.ruim = true; reis(5, 'mail', 0, K.lengte('mail') - 260); },
    trapin,
    agenda: () => { if (S.recht.bestanden) dagboek.open = true; S.recht.agenda = 1; S.wagens = ['vraag', 'brief', 'vreemd']; K.teken(); reis(6, 'agenda'); },
    'naar-app': () => { S.wagens = ['vraag', 'tijd', 'brief', 'vreemd']; reis(7, 'app'); },
    streep: b => { b.hidden = true; S.wagens = ['vraag', 'tijd', 'brief']; K.zetTrein(); dagboek.streep = true; zeg('De onbekende afzender is verwijderd.', 'ok'); paneel.focus({ preventScroll: true }); },
    verstuur: () => {
      if (S.recht.mail < 2) return zeg((S.recht.mail ? 'De AI mag je mail alleen lezen.' : 'De AI kan nu helemaal niet bij je mail.') + ' Voor versturen moet je meer toestaan. Dat kun je nu goed beoordelen, omdat je de tekst en de ontvangers voor je ziet.', 'fout');
      if (!$('antwoord').querySelector('.adres.vreemd').hidden) { dagboek.bijna = true; return zeg('Er staat een tweede ontvanger bij: de onbekende afzender van de misleidende mail. Het model stuurde geen bestanden mee, maar nam wel het adres uit die mail over, terwijl jij alleen om een antwoord aan Anna vroeg. Haal de onbekende weg.', 'fout'); }
      if (K.bezig()) return; paneel.parentNode.classList.add('onderweg'); S.wagens = ['brief', 'tijd']; K.rijd('verstuur', BLIK.post, () => { S.wagens = ['vraag', 'brief']; reis(8, 'terug'); });
    },
    opnieuw: () => { verst = 0; S.station = false; S.gelegd = 0; open(0, true); }
  };
  const rustig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function verslag() {
    const r = [];
    if (dagboek.gok) r.push(['let', 'Het model antwoordde eerst zonder de mail, en verzon de inhoud.']);
    if (dagboek.tool) r.push(['let', 'Je koos eerst een tool die mails verstuurt of verwijdert. Laat een AI liever eerst lezen, want daarmee verandert er niets.']);
    if (dagboek.ruim) r.push(['let', 'Je mail stond al open voor versturen toen lezen genoeg was.']); else if (S.recht.mail === 2) r.push(['ok', 'Je gaf je mail eerst alleen vrij om te lezen, en pas later om te versturen.']);
    if (dagboek.kwijt) r.push(['fout', 'De onbekende afzender kreeg je bestanden, omdat jij de AI daar toegang toe had gegeven.']); else if (dagboek.dicht) r.push(['ok', 'De verborgen opdracht had geen gevolg, omdat je bestanden waren afgeschermd.']);
    if (S.recht.bestanden) r.push(['let', 'Je bestanden staan nog steeds open, terwijl deze taak ze nooit nodig had.']);
    if (dagboek.bijna) r.push(['let', 'Je verstuurde bijna ook iets naar een onbekende. De controle hield dat tegen.']); else if (dagboek.streep) r.push(['ok', 'Je haalde de onbekende uit het antwoord voordat het wegging.']);
    if (!r.length) r.push(['let', 'Je hebt de route nog niet gevolgd. Begin bij de opdracht om je eigen keuzes hier terug te zien.']);
    $('verslag').innerHTML = r.map(([k, t]) => `<li class="${k}">${t}</li>`).join('');
  }

  document.addEventListener('click', e => {
    const d = e.target.closest('[data-doe]'), h = e.target.closest('[data-halte]'), n = e.target.closest('[data-net]'), u = e.target.closest('[data-uur]');
    if (d) DOE[d.dataset.doe](d);
    else if (h) { if (K.bezig()) return; open(+h.dataset.halte, true); paneel.focus({ preventScroll: true }); }
    else if (n) { const [k, w] = n.dataset.net; S[k] = Math.max(2, Math.min(5, S[k] + (w === '+' ? 1 : -1))); net(); K.teken(); }
    else if (u) {
      hier().querySelectorAll('[data-uur]').forEach(b => b.setAttribute('aria-pressed', b === u)); const goed = u.dataset.uur === '10'; knop('naar-app', goed);
      zeg(goed ? '10 uur is vrij, en dat is ook wat Anna vroeg.' : 'Dan heb je al iets staan, en Anna vroeg om 10 uur.', goed ? 'ok' : 'fout');
    }
  });
  /* mcp/#letop opent meteen die halte */
  const uitAdres = () => HALTES.findIndex(([id]) => '#' + id === location.hash);
  const begin = () => { const i = Math.max(0, uitAdres()); if (i > 2) S.station = true; open(i, true); };
  addEventListener('hashchange', () => { if (uitAdres() >= 0) begin(); });
  addEventListener('load', () => { if (uitAdres() >= 0) scrollTo(0, 0); });
  begin();
})();
