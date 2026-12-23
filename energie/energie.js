/* Stuurt de plaat met de vier wegen aan, en de drie jaarrekeningen. Het rekenmodel is dat van ../thuisbatterij/model.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), B = window.Batterij;
  const getal = x => Math.round(x).toLocaleString('nl-NL');
  const euro = x => (Math.round(x) < 0 ? '-' : '') + '€\u00a0' + getal(Math.abs(x));
  const cent = x => getal(x) + '\u00a0cent';
  let weg = '', ding = 0;
  const gehad = new Set();

  /* ---- 1. Vier wegen voor één kWh. Wat een weg waard is, blijkt pas als je hem probeert. ---- */
  const prijzen = () => ({ koop: Number($('koop').value), verkoop: Number($('verkoop').value) });
  const WEGEN = [
    { id: 'meteen', naam: 'Meteen opmaken', kort: 'de wasmachine aan', kop: 'Hij is al op', ding: 2, waarde: p => p.koop, kaartjes: () => ['', ''],
      tekst: p => `De wasmachine draait terwijl de zon schijnt. De stroom hoeft nergens heen, en die was hoef je vanavond niet meer te doen. Dat scheelt ${cent(p.koop)}.` },
    { id: 'salderen', naam: 'Uitlenen aan het net', kort: 'kan tot en met 31 december 2026', kop: 'Je krijgt hem helemaal terug', ding: 3, waarde: p => p.koop, kaartjes: () => ['1 erop', '1 eraf'],
      tekst: p => `Je zet er overdag 1 op en haalt er 's avonds 1 af. Je energiebedrijf streept ze tegen elkaar weg. Dat heet salderen. Het scheelt ${cent(p.koop)}, en het net werkt als een gratis batterij.` },
    { id: 'winkel', naam: 'Verkopen aan het net', kort: 'zo gaat het vanaf 2027', kop: p => p.verkoop < p.koop ? 'Verkocht, en duur teruggekocht' : 'Verkocht, en je mist niets', ding: 3, waarde: p => p.verkoop, kaartjes: p => [`+${p.verkoop} ct`.replace('+-', '-'), `-${p.koop} ct`],
      tekst: p => (p.verkoop < 0 ? `Je moet ${cent(-p.verkoop)} bijbetalen om je stroom kwijt te raken.` : `Je houdt er ${cent(p.verkoop)} aan over.`) + ` En vanavond koop je er een terug voor ${cent(p.koop)}. ` + (p.verkoop < p.koop ? 'Het is dezelfde kabel als bij uitlenen, maar nu is het net een winkel.' : 'Zolang verkopen zoveel oplevert, is dat geen probleem.') },
    { id: 'batterij', naam: 'Zelf bewaren', kort: 'in een thuisbatterij', kop: 'Je krijgt hem bijna helemaal terug', ding: 4, waarde: p => p.koop * B.RENDEMENT, kaartjes: () => ['1 erin', '0,85 eruit'],
      tekst: p => `De stroom blijft bij je huis. Van 1 kWh krijg je er ongeveer 0,85 terug, want een batterij lekt een beetje. Dat scheelt ${cent(p.koop * B.RENDEMENT)}. Alleen moet je de batterij zelf ook betalen.` }
  ];
  const DINGEN = [
    'De zonnepanelen maken het meeste rond het middaguur. Als jij kookt, doen ze niets meer.',
    'De wasmachine kan wachten tot de zon schijnt. Dat geldt ook voor de vaatwasser en de auto.',
    'Het stroomnet neemt op wat jij over hebt en levert wat je tekortkomt.',
    'Een thuisbatterij bewaart stroom voor een paar uur, niet voor een paar maanden.',
    'Eten koken doe je als het donker wordt. Die stroom moet dus ergens vandaan komen.'
  ];

  function toonWeg() {
    const p = prijzen(), w = WEGEN.find(x => x.id === weg), hoogste = Math.max(1, ...WEGEN.map(x => x.waarde(p)));
    WEGEN.forEach(x => {
      const knop = $('wegen').querySelector(`[data-weg=${x.id}]`), bekend = gehad.has(x.id);
      knop.setAttribute('aria-pressed', x === w);
      knop.querySelector('b').textContent = bekend ? cent(x.waarde(p)) : '?';
      knop.querySelector('i').style.width = bekend ? Math.max(0, x.waarde(p)) / hoogste * 100 + '%' : 0;
    });
    $('o-koop').textContent = cent(p.koop);
    $('o-verkoop').textContent = cent(p.verkoop);
    $('weg-kop').textContent = !w ? 'Kies hierboven een weg' : typeof w.kop === 'function' ? w.kop(p) : w.kop;
    $('weg-tekst').textContent = !w ? 'Links in de tekening is het middag, rechts is het hetzelfde huis om negen uur \'s avonds. Raad eerst welke weg het meest oplevert.' : w.tekst(p);
    $('stand').textContent = !w ? '' : gehad.size < WEGEN.length ? `Je hebt ${gehad.size} van de ${WEGEN.length} wegen geprobeerd.`
      : p.verkoop < p.koop * B.RENDEMENT ? 'Je kent ze nu alle vier. Zelf opmaken wint, en het kost niets. Daarna komt bewaren. Verkopen levert het minst op.' : 'Je kent ze nu alle vier. Bij deze prijzen heeft bewaren geen zin.';
    $('waarde-vak').hidden = !w;
    if (w) $('weg-waarde').textContent = cent(w.waarde(p));
    document.querySelectorAll('.verder').forEach(v => { v.hidden = v.dataset.bij !== weg; });
    $('ding-tekst').textContent = ding ? DINGEN[ding - 1] : 'Klik op een cijfer in de tekening voor uitleg.';
    window.tekenBrug($('brug'), { weg, kaartjes: w ? w.kaartjes(p) : [], gekozen: ding });
  }

  $('wegen').innerHTML = WEGEN.map(w => `<button type="button" data-weg="${w.id}" aria-pressed="false"><span>${w.naam}<small>${w.kort}</small></span><b></b><i class="${w.id}"></i></button>`).join('');
  $('wegen').addEventListener('click', e => { const k = e.target.closest('button'); if (k) { weg = k.dataset.weg; gehad.add(weg); ding = WEGEN.find(w => w.id === weg).ding; toonWeg(); } });
  $('brug').addEventListener('click', e => { const g = e.target.closest('[data-cijfer]'); if (g) { ding = Number(g.dataset.cijfer); toonWeg(); } });

  /* ---- 2. Eén huis, drie rekeningen ---- */
  const PER_PANEEL = 350; // kWh per jaar, zoals het voorbeeldhuis op de pagina over de thuisbatterij
  function toonRekeningen() {
    const p = prijzen(), panelen = Number($('panelen').value), verbruik = Number($('verbruik').value), grootte = Number($('grootte').value), opwek = panelen * PER_PANEEL;
    $('o-panelen').textContent = panelen === 1 ? '1 paneel' : panelen + ' panelen';
    $('o-verbruik').textContent = getal(verbruik) + ' kWh';
    $('o-grootte').textContent = grootte + ' kWh';
    const kaal = B.loopJaar({ opwek, verbruik, grootte: 0 }), vol = B.loopJaar({ opwek, verbruik, grootte });
    const reken = j => (j.vanNet * p.koop - j.naarNet * p.verkoop) / 100, over = kaal.vanNet - kaal.naarNet;
    const met = over * (over > 0 ? p.koop : p.verkoop) / 100, zonder = reken(kaal), accu = reken(vol);
    const rijen = [['Met salderen (2026)', met, 'salderen'], ['Zonder salderen (2027)', zonder, 'winkel'], ['Zonder salderen, met batterij', accu, 'batterij']];
    const hoogste = Math.max(1, ...rijen.map(r => Math.abs(r[1])));
    $('staven').innerHTML = rijen.map(([naam, x, soort]) => `<div><dt>${naam}</dt><dd><i class="${soort}${x < 0 ? ' terug' : ''}" style="width:${Math.abs(x) / hoogste * 100}%"></i><b>${Math.round(x) < 0 ? 'je krijgt ' + euro(-x) : euro(x)}</b></dd></div>`).join('');
    const verschil = zonder - met, terug = zonder - accu;
    $('lab-tekst').textContent = panelen === 0 ? 'Zonder panelen zijn de rekeningen gelijk. Er is niets om weg te strepen en niets om te bewaren.'
      : Math.round(verschil) <= 0 ? 'Met deze getallen maakt het einde van salderen geen verschil.'
      : `Zonder salderen betaal je ${euro(verschil)} per jaar meer. ` + (Math.round(terug) > 0 ? `De batterij haalt daar ${euro(terug)} van terug, maar nooit alles: in de winter is er te weinig zon om hem te vullen.` : 'De batterij helpt hier niet.');
  }

  $('lab').addEventListener('submit', e => e.preventDefault());
  $('lab').addEventListener('input', toonRekeningen);
  for (const id of ['koop', 'verkoop']) $(id).addEventListener('input', () => { toonWeg(); toonRekeningen(); });
  for (const e of ['resize', 'load']) window.addEventListener(e, toonWeg);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', toonWeg);
  toonWeg();
  toonRekeningen();
})();
