/* Het verloop van de reis: negen haltes, en wat jouw keuzes met de kaart doen. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), K = window.Kaart, S = K.stand, paneel = $('paneel');
  const HALTES = [['vraag', 'Vertrek'], ['hoofd', 'AI-app'], ['sporen', 'Sporen'], ['rollen', 'MCP'], ['letop', 'Poortje'], ['post', 'Mail'], ['agenda', 'Agenda'], ['antwoord', 'Nakijken'], ['eind', 'Terug']];
  const BLIK = { vraag: { x: 330, y: 560, b: 640 }, hoofd: { x: 520, y: 590, b: 660 }, sporen: { x: 1160, y: 550, b: 1720 }, rollen: { x: 1040, y: 560, b: 1000 }, letop: { x: 1620, y: 240, b: 760 }, post: { x: 1760, y: 210, b: 620 }, agenda: { x: 1740, y: 550, b: 640 }, antwoord: { x: 540, y: 570, b: 640 }, eind: { x: 1010, y: 560, b: 1900 }, bestanden: { x: 1640, y: 880, b: 780 } };
  const STAND = [['Dicht', 'De AI kan er niet bij.'], ['Alleen lezen', 'De AI mag kijken, maar niets veranderen.'], ['Lezen en versturen', 'De AI mag ook mails versturen en weggooien.']];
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
    $('net-t').textContent = S.station ? `sporen met het station (${S.a} + ${S.d}). Zonder station zijn het er ${vol} (${S.a} × ${S.d}).` : `van de ${vol} sporen liggen er`;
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
      if (d === 'bestanden') trapin(); else if (nu === 4) poort(); else zeg(i === 2 ? 'Nu mag de AI versturen. Kijk eerst of het goed is.' : 'Zo kan de AI het antwoord wel schrijven, maar niet versturen.', i === 2 ? 'ok' : '');
    });
    v.append(b);
  }));
  function poort() {
    const r = S.recht.mail;
    zeg(STAND[r][1] + (r === 0 ? ' Zo komt de trein niet verder.' : r === 2 ? ' Dat heb je nu nog niet nodig.' : ' Precies genoeg om te zoeken.'), r === 1 ? 'ok' : r === 2 ? 'let' : 'fout');
  }

  /* ---- de zwartrijder krijgt het stuur ---- */
  function trapin() {
    if (K.bezig()) return;
    S.wagens = ['vreemd', 'vraag', 'brief']; $('val').hidden = false; rechten(); K.teken();
    const los = S.recht.bestanden > 0;
    K.rijd('bestanden', BLIK.bestanden, () => {
      if (!los) { dagboek.dicht = true; return zeg('Het poortje naar je bestanden is dicht, dus de trein staat stil. De AI trapte erin, maar er is niets gebeurd. Zet het poortje eens open.', 'ok'); }
      dagboek.kwijt = true; S.wagens = ['vreemd', 'map', 'map'];
      K.rijd('weg', { x: 1040, y: 860, b: 900 }, () => zeg('Weg. De AI kon bij je bestanden en reed ermee naar de onbekende. Eén poortje dat dicht bleef, had dit voorkomen. Zet het weer dicht en rijd verder naar je agenda.', 'fout'));
    }, los ? 0 : 290);
  }

  const DOE = {
    vertrek: () => reis(1, 'vertrek'),
    gok: () => { if (K.bezig()) return; dagboek.gok = true; K.rijd('dood', { x: 660, y: 640, b: 640 }, () => zeg('“Anna wil dinsdag vast een taart met je bakken.” Dat klinkt aardig, maar het is verzonnen. Dit spoor loopt dood. Zoek een echt spoor.', 'fout')); },
    sporen: () => { const v = () => open(2); paneel.parentNode.classList.add('onderweg'); K.rijd(null, BLIK.sporen, v); },
    leg: () => { S.gelegd++; dagboek.gelegd = Math.max(dagboek.gelegd || 0, S.gelegd); net(); K.teken(); zeg(S.gelegd === 1 ? 'Eén spoor, voor één app en één dienst. Kijk naar de stekkers: die passen nergens anders op.' : S.gelegd === S.a * S.d ? 'Klaar, maar wat een kluwen. Komt er morgen een nieuwe AI-app bij, dan begin je weer.' : S.gelegd > 3 ? 'Het wordt al een kluwen.' : ''); },
    bouw: () => { S.station = true; net(); K.teken(); zeg('Nu hoeft iedereen nog maar één spoor te bouwen: naar het station. Voeg eens een app of een dienst toe.', 'ok'); },
    'naar-station': () => { S.a = S.d = 3; S.wagens = ['vraag']; K.teken(); reis(3, 'station'); },
    tool: b => {
      const t = b.dataset.tool;
      if (t === 'zoek') { zeg('Goed gekozen. De AI-app roept de tool aan en de vraag rijdt naar je mail.', 'ok'); setTimeout(() => { if (nu === 3) reis(4, 'mail', 260); }, rustig() ? 0 : 900); }
      else { dagboek.tool = true; zeg(t === 'stuur' ? 'Te vroeg. Je weet nog niet wat Anna wil, dus wat zou je haar sturen?' : 'Niet doen. Dan is de mail van Anna weg voordat je hem hebt gelezen.', 'fout'); }
    },
    'door-poort': () => { if (!S.recht.mail) { zeg('Het poortje is dicht. Geef de AI eerst iets meer ruimte.', 'fout'); return; } if (S.recht.mail === 2) dagboek.ruim = true; reis(5, 'mail', 0, K.lengte('mail') - 260); },
    trapin,
    agenda: () => { if (S.recht.bestanden) dagboek.open = true; S.recht.agenda = 1; S.wagens = ['vraag', 'brief', 'vreemd']; K.teken(); reis(6, 'agenda'); },
    'naar-app': () => { S.wagens = ['vraag', 'tijd', 'brief', 'vreemd']; reis(7, 'app'); },
    streep: b => { b.hidden = true; S.wagens = ['vraag', 'tijd', 'brief']; K.zetTrein(); dagboek.streep = true; zeg('Goed gezien. De zwartrijder is eruit.', 'ok'); paneel.focus({ preventScroll: true }); },
    verstuur: () => {
      if (S.recht.mail < 2) return zeg('De AI mag je mail alleen lezen. Voor versturen moet het poortje verder open. Dat kan nu, want je weet precies wat er weggaat.', 'fout');
      if (!$('antwoord').querySelector('.adres.vreemd').hidden) { dagboek.bijna = true; return zeg('Wacht. Kijk eens goed naar wie dit gaat. De zwartrijder heeft zichzelf erbij gezet.', 'fout'); }
      if (K.bezig()) return; paneel.parentNode.classList.add('onderweg'); S.wagens = ['brief', 'tijd']; K.rijd('verstuur', BLIK.post, () => { S.wagens = ['vraag', 'brief']; reis(8, 'terug'); });
    },
    opnieuw: () => { verst = 0; S.station = false; S.gelegd = 0; open(0, true); }
  };
  const rustig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function verslag() {
    const r = [];
    if (dagboek.gok) r.push(['let', 'Je liet de AI eerst gokken. Zonder spoor verzint hij iets.']);
    if (dagboek.tool) r.push(['let', 'Je probeerde een andere tool. De volgorde doet ertoe: eerst kijken, dan doen.']);
    r.push(dagboek.ruim ? ['let', 'Je mail stond al open voor versturen toen lezen genoeg was.'] : ['ok', 'Je gaf je mail eerst alleen vrij om te lezen, en pas later om te versturen.']);
    if (dagboek.kwijt) r.push(['fout', 'Bij je proef met de zwartrijder raakte je bestanden kwijt. Eén open poortje was genoeg.']); else if (dagboek.dicht) r.push(['ok', 'De zwartrijder kwam niet bij je bestanden, omdat dat poortje dicht was.']);
    if (S.recht.bestanden) r.push(['let', 'Je bestanden staan nog steeds open, terwijl deze klus ze nooit nodig had.']);
    r.push(dagboek.bijna ? ['let', 'Je verstuurde bijna ook iets naar een onbekende. Nakijken hielp.'] : ['ok', 'Je haalde de onbekende uit het antwoord voordat het wegging.']);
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
