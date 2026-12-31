/* Stuurt de plaat met de vier wegen aan, en de drie jaarrekeningen. Het rekenmodel is dat van ../thuisbatterij/model.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), B = window.Batterij;
  const getal = x => Math.round(x).toLocaleString('nl-NL');
  const euro = x => (Math.round(x) < 0 ? '-' : '') + '€\u00a0' + getal(Math.abs(x));
  const cent = x => getal(x) + '\u00a0cent';
  let weg = '', ding = 0;

  /* ---- 1. Vier wegen voor één kWh. ---- */
  const prijzen = () => ({ koop: Number($('koop').value), verkoop: Number($('verkoop').value) });
  const WEGEN = [
    { id: 'meteen', naam: 'Direct gebruiken', kort: 'de wasmachine aan', kop: 'Direct gebruikt', ding: 2, waarde: p => p.koop, kaartjes: () => ['', ''],
      tekst: p => `De wasmachine draait terwijl de zon schijnt. De stroom blijft in huis en vervangt een kilowattuur die anders 's avonds was gekocht. Dat bespaart ${cent(p.koop)}.` },
    { id: 'salderen', naam: 'Verrekenen met het net', kort: 'kan tot en met 31 december 2026', kop: 'Volledig verrekend', ding: 3, waarde: p => p.koop, kaartjes: () => ['1 erop', '1 eraf'],
      tekst: p => `Overdag gaat er 1 kWh het net op, 's avonds komt er 1 vanaf. Het energiebedrijf streept ze tegen elkaar weg. Dat heet salderen. Het bespaart ${cent(p.koop)}. Voor je rekening is het alsof je de stroom zonder verlies hebt bewaard.` },
    { id: 'winkel', naam: 'Verkopen aan het net', kort: 'zo gaat het vanaf 2027', kop: p => p.verkoop < p.koop ? 'Verkocht, en duurder teruggekocht' : 'Verkocht zonder nadeel', ding: 3, waarde: p => p.verkoop, kaartjes: p => [`+${p.verkoop} ct`.replace('+-', '-'), `-${p.koop} ct`],
      tekst: p => (p.verkoop < 0 ? `Je moet ${cent(-p.verkoop)} bijbetalen om je stroom kwijt te raken.` : `Je houdt er ${cent(p.verkoop)} aan over.`) + ` Vanavond koop je een kilowattuur terug voor ${cent(p.koop)}. ` + (p.verkoop < p.koop ? 'De stroom loopt door dezelfde kabel als bij verrekenen. Alleen de afrekening is anders.' : 'Omdat verkopen minstens zoveel oplevert als kopen kost, verlies je daar niets mee.') },
    { id: 'batterij', naam: 'Zelf bewaren', kort: 'in een thuisbatterij', kop: 'Bewaard, met 15 procent verlies', ding: 4, waarde: p => p.koop * B.RENDEMENT, kaartjes: () => ['1 erin', '0,85 eruit'],
      tekst: p => `De stroom blijft bij je huis. Van 1 kWh komt ongeveer 0,85 terug; de rest gaat als warmte verloren bij het laden en ontladen. Dat bespaart ${cent(p.koop * B.RENDEMENT)}. De aanschaf van de batterij is hier niet meegeteld.` }
  ];
  const DINGEN = [
    'De zonnepanelen maken de meeste stroom rond het middaguur. Als de zon onder is, leveren ze niets.',
    'De wasmachine kan wachten tot de zon schijnt. Dat geldt ook voor de vaatwasser en de auto.',
    'Het stroomnet neemt op wat jij over hebt en levert wat je tekortkomt.',
    'Een thuisbatterij bewaart stroom voor een paar uur, niet voor een paar maanden.',
    'De meeste mensen koken aan het eind van de dag, als de panelen weinig of niets leveren. De stroom voor het fornuis komt dan van het net of uit een batterij.'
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
    $('weg-kop').textContent = !w ? 'Kies een route' : typeof w.kop === 'function' ? w.kop(p) : w.kop;
    $('weg-tekst').textContent = !w ? 'Klik boven de tekening op een van de vier routes. Je leest hier dan wat er met de kilowattuur gebeurt en wat hij je oplevert.' : w.tekst(p);
    $('stand').textContent = !w ? ''
      : p.verkoop < p.koop * B.RENDEMENT ? 'Vanaf 2027 kun je niet meer verrekenen. Direct gebruiken levert dan het meeste op, en je hoeft er niets voor te kopen. Bewaren in een batterij levert iets minder op, en verkopen het minst.' : 'Bij deze prijzen levert bewaren niet meer op dan verkopen.';
    $('waarde-vak').hidden = !w;
    if (w) $('weg-waarde').textContent = cent(w.waarde(p));
    document.querySelectorAll('.verder[data-bij]').forEach(v => { v.hidden = v.dataset.bij !== weg; });
    $('ding-tekst').textContent = ding ? DINGEN[ding - 1] : 'Klik op een cijfer in de tekening voor uitleg.';
    window.tekenBrug($('brug'), { weg, kaartjes: w ? w.kaartjes(p) : [], gekozen: ding });
  }

  $('wegen').innerHTML = WEGEN.map(w => `<button type="button" data-weg="${w.id}" aria-pressed="false"><span>${w.naam}<small>${w.kort}</small></span><b></b><i class="${w.id}"></i></button>`).join('');
  $('wegen').addEventListener('click', e => { const k = e.target.closest('button'); if (k) { weg = k.dataset.weg; ding = WEGEN.find(w => w.id === weg).ding; toonWeg(); } });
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
      : Math.round(verschil) < 0 ? `Bij deze prijzen betaal je zonder salderen ${euro(-verschil)} per jaar minder, omdat verkopen meer oplevert dan kopen kost.`
      : Math.round(verschil) === 0 ? 'Met deze getallen maakt het einde van salderen geen verschil.'
      : `Zonder salderen betaal je ${euro(verschil)} per jaar meer. ` + (Math.round(terug) > 0 ? `Met de batterij betaal je ${euro(terug)} per jaar minder dan zonder batterij. Die besparing is beperkt, omdat bij het opslaan stroom verloren gaat en er in de winter te weinig zonnestroom is om de batterij te vullen. In de zomer kan hij juist zo snel vol zijn dat de rest van de stroom alsnog naar het net gaat.` : 'De batterij maakt de rekening bij deze prijzen niet lager.');
  }

  $('lab').addEventListener('submit', e => e.preventDefault());
  $('lab').addEventListener('input', toonRekeningen);
  for (const id of ['koop', 'verkoop']) $(id).addEventListener('input', () => { toonWeg(); toonRekeningen(); });
  for (const e of ['resize', 'load']) window.addEventListener(e, toonWeg);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', toonWeg);
  toonWeg();
  toonRekeningen();
})();
