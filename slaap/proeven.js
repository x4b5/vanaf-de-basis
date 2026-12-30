/* Alles wat de lezer zelf kan doen, en wat de tekening ervan laat zien. S is de stand waar platen.js en nacht.js naar kijken.
   Eén nacht wordt op één plek uitgerekend (reken()), zodat elke proef met dezelfde cijfers werkt. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), alle = (s, in_ = document) => [...in_.querySelectorAll(s)];
  const M = window.Model, T = window.Teken, C = T.C, P = window.Platen;
  const klem = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { maximumFractionDigits: d, minimumFractionDigits: d });
  const uur = u => { const h = Math.floor(((u % 24) + 24) % 24), m = Math.round((u % 1) * 60); return `${h}:${String(m).padStart(2, '0')}`; };
  const duur = u => { const h = Math.floor(u), m = Math.round((u - h) * 60); return m ? `${h} uur en ${m} minuten` : `${h} uur`; };

  const S = {
    plaat: 'kamer', uur: 23, druk: 0.6, mel: 0, lux: 90, blok: 0, slaapt: false, lamp: true, scherm: true, gordijn: false,
    deel: 0, breed: innerWidth > 900, waak: 1, dut: 0, dutuur: 14, fase: 0, half: 5
  };
  const kopjes = [];
  let N = null;   // de laatst uitgerekende nacht

  /* ---- de nacht uitrekenen en alles bijwerken ---- */
  function reken() {
    const bed = Number($('bed').value), op = Number($('op').value);
    const lijst = kopjes.slice();
    N = M.nacht({ bed, op, kopjes: lijst, halfwaarde: S.half, S0: 0.25, wakkerOm: 7, licht: S.lux });
    if (S.dut) {
      // een dutje: de druk zakt tijdens het dutje met de slaapconstante en loopt daarna weer op
      N = nachtMetDutje(bed, op, lijst);
    }
    const nu = N.rij.find(p => p.t >= S.uur) || N.rij[N.rij.length - 1];
    S.druk = nu.S; S.blok = nu.blok; S.slaapt = nu.slaapt; S.waak = nu.slaapt ? 0 : 1;
    S.mel = klem((1 - M.onderdrukking(S.lux)) * (S.uur >= 21.5 || S.uur < 7.5 ? 1 : 0));
    teken();
    return N;
  }
  // Dezelfde simulatie, maar met een dutje erin: we knippen de dag in tweeën.
  function nachtMetDutje(bed, op, lijst) {
    const voor = M.nacht({ bed: S.dutuur, op: S.dutuur + S.dut, kopjes: lijst, halfwaarde: S.half, S0: 0.25, wakkerOm: 7 });
    const na = M.nacht({ bed, op, kopjes: lijst, halfwaarde: S.half, S0: voor.S_eind, wakkerOm: S.dutuur + S.dut });
    return { ...na, rij: voor.rij.concat(na.rij), dut: true };
  }

  const KADER = { kamer: ['0 0 1000 660', '110 60 800 580'], hersenen: ['0 0 1000 700', '150 80 800 580'], oog: ['0 0 1000 700', '60 120 860 560'] };
  function teken() {
    S.breed = innerWidth > 900;
    $('plaat').setAttribute('viewBox', KADER[S.plaat][S.breed ? 0 : 1]);
    $('plaat').innerHTML = P.PLATEN[S.plaat](S);
    $('band').innerHTML = window.Nacht.teken(N, { nu: S.uur });
    if (!$('aflees-tekst').dataset.vast) {
      $('aflees-tekst').innerHTML = N.inslaap === null
        ? `Om ${uur(S.uur)} lig je wakker. Je valt deze nacht niet in slaap.`
        : `Om ${uur(S.uur)}: slaapdruk ${Math.round(S.druk * 100)}%${S.blok > 0.02 ? `, receptoren bezet ${Math.round(S.blok * 100)}%` : ''}. Je slaapt ${duur(N.duur)}.`;
    }
  }
  // klikken op een label in de tekening
  const UITLEG = {
    kamer: ['De slaapdruk in je hoofd, als percentage van het maximum dat dit model kent.', 'Het licht dat op je ogen valt, in lux. Een woonkamer haalt 100 tot 200 lux, buiten op een bewolkte dag 10.000.', 'Melatonine: het bericht dat het nacht is. Licht houdt het tegen.', 'Cafeïne die op de ontvangers voor adenosine is gaan zitten.', 'De wekker staat vast; je lichaam weet dat niet.'],
    hersenen: ['De slaapkern vooraan: zet hij aan, dan gaan de wakkernen uit.', 'De kernen in de hersenstam die je wakker houden. Ze remmen op hun beurt de slaapkern.', 'De ontvanger waar adenosine op past, en cafeïne dus ook.', 'De grote hersenen, waar de trage golven van de diepe slaap ontstaan.', 'De biologische klok: een kern van zo’n twintigduizend cellen, vlak boven de kruising van de oogzenuwen.'],
    oog: ['Licht op het netvlies. Alleen licht zet je klok gelijk.', 'Een cel die niet ziet maar alleen meet hoeveel licht er is. Ze reageert het sterkst op blauwachtig licht.', 'De zenuwbaan van het netvlies rechtstreeks naar de klok.', 'De klok, die de pijnappelklier aanstuurt.', 'Melatonine, dat de klier in je bloed afgeeft zodra de klok nacht aanwijst.']
  };
  $('plaat').addEventListener('click', e => {
    const b = e.target.closest('[data-cijfer]'); if (!b) return;
    const n = Number(b.dataset.cijfer); S.deel = S.deel === n ? 0 : n;
    const el = $('aflees-tekst');
    if (S.deel) { el.dataset.vast = '1'; el.innerHTML = `<b>${P.NAMEN[S.plaat][n - 1]}.</b> ${UITLEG[S.plaat][n - 1]}`; } else delete el.dataset.vast;
    teken();
  });

  /* ---- welke plaat bij welk stuk tekst hoort ---- */
  const vakken = alle('.tekst > section');
  const waar = new IntersectionObserver(ins => {
    const zicht = ins.filter(i => i.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!zicht) return;
    const plaat = zicht.target.dataset.plaat;
    const uurtje = { stadia: 2, tekort: 7.5, licht: 22, helpt: 22.5 }[zicht.target.id];
    const bed = Number($('bed').value);
    S.uur = uurtje === undefined ? bed - 1 : (uurtje < 7 ? uurtje + 24 : uurtje);
    S.lamp = !['stadia', 'helpt'].includes(zicht.target.id);
    S.scherm = !['stadia', 'helpt'].includes(zicht.target.id);
    S.gordijn = zicht.target.id === 'helpt';
    if (plaat && plaat !== S.plaat) { S.plaat = plaat; S.deel = 0; delete $('aflees-tekst').dataset.vast; }
    reken();
  }, { threshold: [0.1, 0.5, 0.9], rootMargin: '-10% 0px -40% 0px' });
  vakken.forEach(v => waar.observe(v));

  /* ---- 1. jouw nacht ---- */
  function twee() {
    const bed = Number($('bed').value), op = Number($('op').value);
    $('bed-uit').textContent = uur(bed); $('op-uit').textContent = uur(op);
    if (S.plaat === 'kamer' && !['stadia', 'tekort', 'licht', 'helpt'].includes(huidig())) S.uur = bed - 1;
    reken();
    const diep = N.cycli.reduce((s, c) => s + c.n3, 0), rem = N.cycli.reduce((s, c) => s + c.rem, 0);
    const zin = N.inslaap === null ? 'Je valt niet in slaap: de druk komt deze nacht niet boven de drempel.'
      : `Je ligt om ${uur(bed)} in bed en slaapt na <b>${Math.round(N.latentie)} minuten</b>. De wekker gaat om ${uur(op)}, dus je slaapt <b>${duur(N.duur)}</b>: ongeveer ${getal(diep, 1)} uur diepe slaap en ${getal(rem, 1)} uur REM.`;
    const bij = N.duur < 6 ? ' Dat is kort: je mist vooral de REM-slaap aan het eind van de nacht.' : N.duur > 9 ? ' Langer in bed levert hier weinig meer op: de druk is al weg.' : '';
    $('twee-tekst').innerHTML = zin + bij;
    verboden(); stadia(); window.Diep?.bij();
  }
  const huidig = () => (vakken.find(v => { const r = v.getBoundingClientRect(); return r.top < innerHeight * 0.6 && r.bottom > 0; }) || vakken[0]).id;
  ['bed', 'op'].forEach(i => $(i).addEventListener('input', twee));

  /* ---- 2. de verboden zone ---- */
  function verboden() {
    const op = Number($('op').value), fase = S.fase;
    const punten = [];
    for (let t = 12; t <= 32; t += 0.5) {
      const n = M.nacht({ bed: t, op: Math.max(t + 1, op), kopjes: [], S0: 0.25, wakkerOm: 7, halfwaarde: S.half });
      punten.push([t, n.latentie === null ? 115 : Math.min(115, n.latentie)]);
    }
    const x = t => 36 + (t - 12) / 20 * 352, y = v => 142 - v / 120 * 120;
    const kies = Number($('probeer').value), hier = punten.find(p => p.t === kies) || punten[Math.round((kies - 12) * 2)];
    $('probeer-uit').textContent = uur(kies);
    $('latentie').innerHTML = `<rect x="36" y="${T.f1(y(120))}" width="352" height="${T.f1(y(115) - y(120))}" fill="${C.fout}" fill-opacity=".1"/><text x="382" y="${T.f1(y(118)) + 4}" text-anchor="end" font-size="11" fill="${C.fout}">je valt niet in slaap</text>` + [0, 30, 60, 90, 120].map(v => `<path d="M36 ${T.f1(y(v))}H388" stroke="${C.lijn}" stroke-opacity=".3"/><text x="30" y="${T.f1(y(v)) + 5}" text-anchor="end" font-size="12">${v}</text>`).join('')
      + [12, 16, 20, 24, 28, 32].map(t => `<text x="${T.f1(x(t))}" y="164" text-anchor="middle" font-size="12">${((t % 24) + 24) % 24}u</text>`).join('')
      + `<path d="M${punten.map(p => `${T.f1(x(p[0]))} ${T.f1(y(p[1]))}`).join('L')}" fill="none" stroke="${C.druk}" stroke-width="4" stroke-linejoin="round"/>`
      + `<circle cx="${T.f1(x(kies))}" cy="${T.f1(y(hier[1]))}" r="7" fill="${C.licht}" stroke="${C.inkt}" stroke-width="3"/>`;
    const min = Math.round(hier[1]);
    $('verboden-tekst').innerHTML = min >= 115
      ? `Om ${uur(kies)} val je niet in slaap. Je klok houdt de drempel zo hoog dat de druk er niet bij komt.`
      : `Om ${uur(kies)} duurt inslapen ongeveer <b>${min} minuten</b>. ${min < 14 ? 'Hier werken druk en klok allebei mee.' : 'De klok laat los, en de druk die de hele dag is opgelopen doet de rest.'}`;
  }
  $('probeer').addEventListener('input', verboden);

  /* ---- 3. het dutje ---- */
  function dut() {
    $('dutuur-uit').textContent = uur(S.dutuur);
    const zonder = M.nacht({ bed: Number($('bed').value), op: Number($('op').value), kopjes: kopjes.slice(), S0: 0.25, wakkerOm: 7, halfwaarde: S.half });
    reken();
    if (!S.dut) { $('dut-tekst').innerHTML = `Zonder dutje val je na ${Math.round(zonder.latentie)} minuten in slaap en slaap je ${duur(zonder.duur)}.`; return; }
    const extra = Math.round(N.latentie - zonder.latentie), verlies = (zonder.duur - N.duur) * 60;
    $('dut-tekst').innerHTML = `Een dutje van ${S.dut < 1 ? '20 minuten' : '90 minuten'} om ${uur(S.dutuur)} haalt de druk omlaag. ’s Avonds duurt inslapen daardoor <b>${extra > 0 ? extra + ' minuten langer' : 'niet langer'}</b>, en je slaapt ${verlies > 2 ? `<b>${Math.round(verlies)} minuten korter</b>` : 'ongeveer even lang'}. Opgeteld sliep je ${duur(N.duur + S.dut)}.`;
  }
  alle('#dutje button').forEach(b => b.addEventListener('click', () => {
    S.dut = Number(b.dataset.dut); alle('#dutje button').forEach(k => k.setAttribute('aria-pressed', k === b)); dut();
  }));
  $('dutuur').addEventListener('input', dut);

  /* ---- 4. koffie ---- */
  function koffie() {
    $('kopuur-uit').textContent = uur(Number($('kopuur').value));
    reken();
    $('koplijst').innerHTML = kopjes.length ? kopjes.map(k => `<li>${uur(k.t)} — kop koffie, ${k.mg} mg</li>`).join('') : '';
    const zonder = M.nacht({ bed: Number($('bed').value), op: Number($('op').value), kopjes: [], S0: 0.25, wakkerOm: 7, halfwaarde: S.half });
    if (!kopjes.length) { $('caf-tekst').innerHTML = 'Zonder koffie: ' + `je valt na ${Math.round(zonder.latentie)} minuten in slaap en slaapt ${duur(zonder.duur)}.`; return; }
    const mg = kopjes.reduce((s, k) => s + k.mg, 0), bij = M.cafeine(kopjes, Number($('bed').value), S.half);
    const piek = Math.max(...N.rij.map(p => p.blok));
    const verlies = (zonder.duur - N.duur) * 60, later = N.latentie - zonder.latentie;
    $('caf-tekst').innerHTML = `${kopjes.length} ${kopjes.length === 1 ? 'kop' : 'koppen'}, samen ${mg} mg. Hoogste bezetting van de dag: <b>${Math.round(piek * 100)}%</b>. Bij het naar bed gaan zit er nog ${getal(bij, 1)} mg per liter in je bloed.` +
      (later > 2 || verlies > 2
        ? ` Je valt ${Math.round(later)} minuten later in slaap${verlies > 2 ? ` en slaapt ${Math.round(verlies)} minuten korter` : ', maar de wekker bepaalt verder je nacht'}.`
        : ' Op je nacht is dat in dit model niet te zien.') +
      (mg > 400 ? ' <b>Let op:</b> boven de 400 mg per dag komt volgens de EFSA het punt waarop ook andere effecten gaan tellen.' : '');
  }
  $('kop-erbij').addEventListener('click', () => { if (kopjes.length < 8) kopjes.push({ mg: 90, t: Number($('kopuur').value) }); kopjes.sort((a, b) => a.t - b.t); koffie(); });
  $('kop-weg').addEventListener('click', () => { kopjes.pop(); koffie(); });
  $('kop-leeg').addEventListener('click', () => { kopjes.length = 0; koffie(); });
  $('kopuur').addEventListener('input', koffie);

  /* ---- 5. licht ---- */
  function licht() {
    S.lux = Number($('lux').value);
    $('lux-uit').textContent = S.lux + ' lux';
    reken();
    const o = M.onderdrukking(S.lux), gevoelig = M.onderdrukking(S.lux * 24.6 / 6), stug = M.onderdrukking(S.lux * 24.6 / 350);
    $('licht-tekst').innerHTML = `Bij ${S.lux} lux houdt een gemiddeld mens <b>${Math.round(o * 100)}%</b> van de melatonine tegen. Bij de gevoeligste deelnemer uit het onderzoek is dat ${Math.round(gevoelig * 100)}% en bij de ongevoeligste ${Math.round(stug * 100)}%. ` +
      (S.lux < 15 ? 'Zo donker is het in huis bijna nooit, behalve bij kaarslicht.' : S.lux > 300 ? 'Dit is het niveau van een felle keuken of badkamer. Voor je klok is dat avondlicht van betekenis.' : '');
  }
  $('lux').addEventListener('input', licht);
  alle('#lichtvoorbeeld button').forEach(b => b.addEventListener('click', () => { $('lux').value = b.dataset.lux; licht(); }));

  /* de faseresponscurve */
  let wanneer = 'ochtend';
  function prc() {
    const x = u => 36 + u / 24 * 352, y = v => 92 - v / 2 * 72;
    let d = '';
    for (let u = 0; u <= 24; u += 0.5) d += (u ? 'L' : 'M') + `${T.f1(x(u))} ${T.f1(y(M.verschuiving(u, 8000)))}`;
    const punt = { ochtend: 12, avond: 1, nacht: 9 }[wanneer];
    const v = M.verschuiving(punt, 8000);
    $('prc').innerHTML = `<path d="M36 ${T.f1(y(0))}H388" stroke="${C.inkt}" stroke-width="2"/>` +
      [-1.5, 0, 1.5].map(w => `<text x="30" y="${T.f1(y(w)) + 5}" text-anchor="end" font-size="12">${getal(w, 1)}</text>`).join('') +
      `<text x="212" y="174" text-anchor="middle" font-size="12">uren na het begin van je melatonine</text>` +
      [0, 6, 12, 18, 24].map(u => `<text x="${T.f1(x(u))}" y="156" text-anchor="middle" font-size="12">${u}</text>`).join('') +
      `<path d="${d}" fill="none" stroke="${C.klokD}" stroke-width="4" stroke-linejoin="round"/>` +
      `<circle cx="${T.f1(x(punt))}" cy="${T.f1(y(v))}" r="7" fill="${C.licht}" stroke="${C.inkt}" stroke-width="3"/>`;
    const woord = v > 0.05 ? `<b>${Math.round(v * 60)} minuten later</b>` : v < -0.05 ? `<b>${Math.round(-v * 60)} minuten vroeger</b>` : 'nauwelijks';
    $('prc-tekst').innerHTML = {
      ochtend: `Licht kort na het opstaan zet je klok ${woord}. Je wordt de volgende dag iets eerder slaperig.`,
      avond: `Licht vlak voor bedtijd zet je klok ${woord}. Doe je dat elke avond, dan schuift je slaap mee naar achteren terwijl de wekker blijft staan.`,
      nacht: `Licht op dit uur zet je klok ${woord}: hier ligt het omslagpunt. Een paar uur eerder duwt hetzelfde licht je klok naar achteren, een paar uur later trekt het hem naar voren.`
    }[wanneer];
    window.Diep?.bij();
  }
  alle('#wanneer button').forEach(b => b.addEventListener('click', () => {
    wanneer = b.dataset.wanneer; alle('#wanneer button').forEach(k => k.setAttribute('aria-pressed', k === b)); prc();
  }));
  window.Proeven = { get wanneer() { return wanneer; } };

  /* ---- 6. de stadia ---- */
  function stadia() {
    const bed = Number($('bed').value), wek = Number($('wek').value);
    $('wek-uit').textContent = uur(wek);
    const n = M.nacht({ bed, op: wek, kopjes: kopjes.slice(), S0: 0.25, wakkerOm: 7, halfwaarde: S.half });
    const cycli = n.cycli, breed = 376, x = u => 14 + u / Math.max(4, n.duur) * breed;
    const rij = { 'diepe slaap': [100, C.drukD], 'lichte slaap': [70, C.druk], 'REM-slaap': [34, C.mel] };
    let s = '', t = 0, blokken = [];
    cycli.forEach(c => {
      blokken.push(['diepe slaap', t, t + c.n3], ['lichte slaap', t + c.n3, t + c.n3 + c.licht], ['REM-slaap', t + c.n3 + c.licht, t + c.lang]);
      t += c.lang;
    });
    blokken.forEach(([naam, a, b]) => { const [yy, k] = rij[naam]; s += T.vak(x(a), yy, Math.max(1.5, x(b) - x(a)), 26, k, 'none', 0, 4); });
    for (let u = 0; u <= n.duur; u++) s += `<text x="${T.f1(x(u))}" y="152" text-anchor="middle" font-size="12">${u}</text>`;
    s += `<text x="212" y="172" text-anchor="middle" font-size="12">uren na het inslapen</text>`;
    s += `<path d="M${T.f1(x(n.duur))} 24V134" stroke="${C.fout}" stroke-width="3"/>`;
    $('hypno').innerHTML = s;
    const st = M.stadiumOp(n.duur, Math.max(0, n.duur - 0.02));
    const diep = cycli.reduce((a, c) => a + c.n3, 0), rem = cycli.reduce((a, c) => a + c.rem, 0);
    $('stadia-tekst').innerHTML = `Je slaapt ${duur(n.duur)}: ${getal(diep, 1)} uur diep en ${getal(rem, 1)} uur REM. De wekker haalt je uit <b>${st}</b>. ` +
      (st === 'diepe slaap' ? 'Reken op een half uur waarin alles minder goed gaat.' : st === 'REM-slaap' ? 'Daar word je meestal vlot wakker uit, en je herinnert je soms een droom.' : 'Daar word je het makkelijkst uit wakker.');
  }
  $('wek').addEventListener('input', stadia);

  /* ---- 7. twee weken te kort ---- */
  function tekort() {
    const u = Number($('uren').value), d = Number($('hoeveel').value);
    $('uren-uit').textContent = duur(u) + ' slaap'; $('hoeveel-uit').textContent = d + (d === 1 ? ' nacht' : ' nachten');
    const x = i => 36 + i / 14 * 352, y = v => 132 - klem(v / 16) * 112;
    let a = '', b = '';
    for (let i = 0; i <= 14; i++) {
      const t = M.tekort(u, i);
      a += (i ? 'L' : 'M') + `${T.f1(x(i))} ${T.f1(y(t.lapses))}`;
      b += (i ? 'L' : 'M') + `${T.f1(x(i))} ${T.f1(y(M.gevoel(t.op)))}`;
    }
    const nu = M.tekort(u, d);
    $('lapse').innerHTML = [0, 4, 8, 12, 16].map(v => `<path d="M36 ${T.f1(y(v))}H388" stroke="${C.lijn}" stroke-opacity=".3"/><text x="30" y="${T.f1(y(v)) + 5}" text-anchor="end" font-size="12">${v}</text>`).join('')
      + [[0, 'start'], [7, 'middle'], [14, 'end']].map(([i, a]) => `<text x="${T.f1(x(i))}" y="156" text-anchor="${a}" font-size="12">dag ${i}</text>`).join('')
      + `<path d="M36 ${T.f1(y(11.7))}H388" stroke="${C.fout}" stroke-width="2.5" stroke-dasharray="6 6"/><text x="388" y="${T.f1(y(11.7)) - 8}" text-anchor="end" font-size="12" fill="${C.fout}">één nacht doorhalen</text>`
      + `<path d="${b}" fill="none" stroke="${C.klokD}" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/>`
      + `<path d="${a}" fill="none" stroke="${C.druk}" stroke-width="4" stroke-linejoin="round"/>`
      + `<circle cx="${T.f1(x(d))}" cy="${T.f1(y(nu.lapses))}" r="7" fill="${C.licht}" stroke="${C.inkt}" stroke-width="3"/>`;
    $('tekort-tekst').innerHTML = nu.per < 0.05
      ? `Bij ${duur(u)} per nacht loopt er niets op: je zit boven de grens van ongeveer 8 uur en 10 minuten waarbij het model geen tekort rekent.`
      : `Bij ${duur(u)} per nacht bouw je elke dag ${getal(nu.per, 1)} uur extra wakkere tijd op. Na ${d} ${d === 1 ? 'nacht' : 'nachten'} is dat ${getal(nu.op, 0)} uur bij elkaar: ongeveer zoveel uitval in de reactietest als na <b>${nu.nachten < 0.75 ? 'een halve nacht' : nu.nachten < 1.35 ? 'één nacht' : getal(nu.nachten, 1) + ' nachten'} helemaal niet slapen</b>. Wat je er zelf van merkt, blijft intussen steken rond "wel moe".`;
  }
  ['uren', 'hoeveel'].forEach(i => $(i).addEventListener('input', tekort));

  /* ---- 8. wat helpt ---- */
  const ADVIES = {
    later: ['ok', 'Dit is de kern van CBT-I, de best onderzochte behandeling bij langdurige slapeloosheid: breng de tijd in bed terug tot wat je werkelijk slaapt, en houd de opstatijd vast. De druk loopt dan hoger op en de slaap wordt aaneengesloten. De eerste week is zwaar, en daarom doe je het met begeleiding.'],
    ochtend: ['ok', 'Licht in het eerste uur na het opstaan trekt je klok naar voren, en buiten haal je ook op een bewolkte dag tien keer zoveel lux als binnen. Van alle maatregelen die niets kosten, is dit de sterkste.'],
    koffie: ['ok', 'Verstandig als je gevoelig bent: met een halfwaardetijd van vijf uur zit een kop van twaalf uur \u2019s middags om elf uur nog voor een kwart in je bloed. In de proef van 2025 was 100 mg vier uur voor bedtijd niet meetbaar, maar 400 mg twaalf uur van tevoren kostte nog wel diepe slaap.'],
    pil: ['', 'Melatonine is geen slaapmiddel maar een tijdsein. Een lage dosis een paar uur voor bedtijd kan de klok naar voren halen, bijvoorbeeld bij een verschoven ritme of jetlag; een hoge dosis vlak voor het slapen werkt averechts, omdat je klok dan het verkeerde moment leert. Bij gewone slapeloosheid is het effect klein: gemiddeld val je er een kwartier eerder door in slaap.'],
    alcohol: ['fout', 'Je valt er sneller door in slaap en dat voelt als winst. In de tweede helft van de nacht keert het om: de REM-slaap komt ingehaald, je wordt vaker wakker en je slaapt per saldo slechter. Hetzelfde geldt voor een zware maaltijd laat op de avond.']
  };
  alle('#advies button').forEach(b => b.addEventListener('click', () => {
    alle('#advies button').forEach(k => k.setAttribute('aria-pressed', k === b));
    const [soort, tekst] = ADVIES[b.dataset.advies];
    const e = $('advies-tekst'); e.className = 'gevolg ' + soort; e.innerHTML = tekst;
  }));

  /* ---- opstarten ---- */
  addEventListener('resize', () => { S.breed = innerWidth > 900; teken(); verboden(); prc(); stadia(); tekort(); });
  twee(); dut(); koffie(); licht(); prc(); tekort();
  window.Stand = { S, get N() { return N; }, reken, teken, twee, koffie, licht, prc, kopjes };
})();
