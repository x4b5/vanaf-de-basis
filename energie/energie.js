/* Stuurt de plaat met de vier wegen aan, en de drie jaarrekeningen. Het rekenmodel is dat van ../thuisbatterij/model.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), B = window.Batterij;
  const getal = x => Math.round(x).toLocaleString('nl-NL');
  const euro = x => (Math.round(x) < 0 ? '-' : '') + '€\u00a0' + getal(Math.abs(x));
  const cent = x => getal(x) + '\u00a0cent';
  let weg = 'salderen', ding = 3;

  /* ---- 1. Vier wegen voor één kWh ---- */
  const prijzen = () => ({ koop: Number($('koop').value), verkoop: Number($('verkoop').value) });
  const WEGEN = [
    { id: 'meteen', naam: 'Meteen gebruiken', ding: 2, waarde: p => p.koop, kaartjes: () => ['', ''],
      tekst: p => `De wasmachine draait terwijl de zon schijnt. De stroom hoeft nergens heen. Je hoeft die kWh dus niet te kopen, en dat scheelt ${cent(p.koop)}.` },
    { id: 'salderen', naam: 'Salderen, tot en met 2026', ding: 3, waarde: p => p.koop, kaartjes: () => ['1 erop', '1 eraf'],
      tekst: p => `Je zet overdag 1 kWh op het net en haalt er 's avonds 1 af. Je energiebedrijf streept ze tegen elkaar weg. Ook dat scheelt ${cent(p.koop)}. Het net werkt als een gratis batterij.` },
    { id: 'winkel', naam: 'Verkopen en terugkopen, vanaf 2027', ding: 3, waarde: p => p.verkoop, kaartjes: p => [`+${p.verkoop} ct`.replace('+-', '-'), `-${p.koop} ct`],
      tekst: p => `Overdag verkoop je 1 kWh en houd je ${cent(p.verkoop)} over. 's Avonds koop je er een voor ${cent(p.koop)}. ${p.verkoop < 0 ? 'Je moet dus bijbetalen om je eigen stroom kwijt te raken.' : p.verkoop < p.koop ? 'Dezelfde weg als bij salderen, maar nu is het net een winkel.' : 'Zolang verkopen zoveel oplevert, mis je niets.'}` },
    { id: 'batterij', naam: 'Bewaren in een batterij', ding: 4, waarde: p => p.koop * B.RENDEMENT, kaartjes: () => ['1 erin', '0,85 eruit'],
      tekst: p => `De stroom blijft bij je huis. Van 1 kWh krijg je er ongeveer 0,85 terug, want een batterij lekt een beetje. Dat scheelt ${cent(p.koop * B.RENDEMENT)}. Alleen moet je de batterij zelf ook betalen.` }
  ];
  const DINGEN = [
    ['Zonnepanelen', 'Ze maken het meeste rond het middaguur. Als jij kookt, doen ze niets meer.'],
    ['Wasmachine', 'Hij kan wachten tot de zon schijnt. Dat geldt ook voor de vaatwasser en de auto. Schuiven kost niets.'],
    ['Stroomnet', 'Het neemt op wat jij over hebt en levert wat je tekortkomt. Tot en met 2026 gebeurt dat gratis door weg te strepen. Daarna betaal je het verschil.'],
    ['Thuisbatterij', 'Hij bewaart stroom voor een paar uur, niet voor een paar maanden. Een nacht overbruggen lukt, een winter niet.'],
    ['Fornuis', 'Eten koken doe je als het donker wordt. Die stroom moet dus ergens vandaan komen.']
  ];

  function toonWeg() {
    const p = prijzen(), w = WEGEN.find(x => x.id === weg), hoogste = Math.max(1, ...WEGEN.map(x => x.waarde(p)));
    WEGEN.forEach(x => {
      const knop = $('wegen').querySelector(`[data-weg=${x.id}]`);
      knop.setAttribute('aria-pressed', x === w);
      knop.querySelector('b').textContent = cent(x.waarde(p));
      knop.querySelector('i').style.width = Math.max(0, x.waarde(p)) / hoogste * 100 + '%';
    });
    $('o-koop').textContent = cent(p.koop);
    $('o-verkoop').textContent = cent(p.verkoop);
    $('weg-tekst').textContent = w.tekst(p);
    $('weg-waarde').textContent = cent(w.waarde(p));
    [...$('dingen').children].forEach((k, i) => k.setAttribute('aria-pressed', i + 1 === ding));
    $('ding-tekst').textContent = DINGEN[ding - 1][1];
    window.tekenBrug($('brug'), { weg, kaartjes: w.kaartjes(p), gekozen: ding });
  }

  $('wegen').innerHTML = WEGEN.map(w => `<button type="button" data-weg="${w.id}"><span>${w.naam}</span><b></b><i class="${w.id}"></i></button>`).join('');
  $('wegen').addEventListener('click', e => { const k = e.target.closest('button'); if (k) { weg = k.dataset.weg; ding = WEGEN.find(w => w.id === weg).ding; toonWeg(); } });
  $('dingen').innerHTML = DINGEN.map((d, i) => `<button type="button" data-n="${i + 1}"><b>${i + 1}</b>${d[0]}</button>`).join('');
  const kiesDing = n => { ding = n; toonWeg(); };
  $('dingen').addEventListener('click', e => { const k = e.target.closest('button'); if (k) kiesDing(Number(k.dataset.n)); });
  $('brug').addEventListener('click', e => { const g = e.target.closest('[data-cijfer]'); if (g) kiesDing(Number(g.dataset.cijfer)); });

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
    $('lab-tekst').textContent = Math.round(verschil) <= 0 ? 'Met deze getallen maakt het einde van salderen geen verschil.'
      : `Zonder salderen betaal je ${euro(verschil)} per jaar meer. ` + (Math.round(terug) > 0 ? `De batterij haalt daar ${euro(terug)} van terug.` : 'De batterij helpt hier niet.');
  }

  $('lab').addEventListener('submit', e => e.preventDefault());
  $('lab').addEventListener('input', toonRekeningen);
  for (const id of ['koop', 'verkoop']) $(id).addEventListener('input', () => { toonWeg(); toonRekeningen(); });
  window.addEventListener('resize', toonWeg);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', toonWeg);
  toonWeg();
  toonRekeningen();
})();
