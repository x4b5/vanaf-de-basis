/* De proefjes na de maandag: het voordeel verdelen, vroeger, de starters, het CBS en UWV, de torens en je eigen stapel. */
(function () {
  'use strict';
  const { blok, pop, doos, plank, woord, teken, op, komma, TRUI, $ } = window.Blokken;
  const kleuren = Object.values(TRUI);
  const druk = (vak, f) => vak.addEventListener('click', e => { const b = e.target.closest('button'); if (b) f(b); });

  /* Wat doe je met het voordeel? Werk per bestelling wordt 1 / m. Bij een lagere prijs groeit de vraag met m ^ trek. */
  let voordeel = 'prijs';
  function vraag() {
    const snel = Number($('s-snel').value) / 100, trek = Number($('s-trek').value), m = 1 / (1 - snel), groei = voordeel === 'prijs' ? Math.pow(m, trek) : 1;
    const mensen = voordeel === 'week' ? 10 : Math.round(10 * groei / m), orders = Math.round(100 * groei);
    $('o-snel').textContent = Math.round(snel * 100) + '%';
    $('o-trek').textContent = trek < 0.4 ? 'nauwelijks' : trek < 0.95 ? 'een beetje' : trek < 1.1 ? 'precies genoeg' : trek < 1.6 ? 'hard' : 'heel hard';
    $('vak-trek').hidden = voordeel !== 'prijs';

    const svg = $('vraagplaat'), klein = svg.clientWidth < 700, B = klein ? 390 : 1180, maat = klein ? 16 : 18, dm = klein ? 25 : 36, per = klein ? 13 : 25, n = Math.round(orders / 25);
    let s = woord(12, 28, `${orders} bestellingen per dag`, maat, 'class="vet"');
    for (let i = 0; i < n; i++) s += doos(12 + (i % per) * (dm + (klein ? 3 : 9)), 42 + Math.floor(i / per) * (dm * 0.8 + 5), dm);
    const y1 = 42 + (klein ? 2 : 1) * (dm * 0.8 + 5) + 34, week = voordeel === 'week' ? `, elk ${komma(5 / m)} dagen per week` : '';
    s += woord(12, y1, `${mensen} mensen${week}`, maat, 'class="vet"');
    const pp = klein ? 9 : 25, pw = (B - 24) / pp, ph = klein ? 62 : 80, tot = Math.max(10, mensen), rh = ph + 18;
    for (let r = 0; r < (klein ? 3 : 1); r++) s += plank(6, y1 + 14 + ph + r * rh, B - 12, 9);
    for (let i = 0; i < tot; i++) s += pop(12 + (i % pp + 0.5) * pw, y1 + 14 + ph + Math.floor(i / pp) * rh, ph, kleuren[i % 5], i >= mensen);
    op(svg, B, y1 + 14 + (klein ? 3 : 1) * rh + 4, s);

    const t = snel === 0 ? 'Nog geen AI, dus er verandert niets. Schuif de bovenste schuif naar rechts.'
      : voordeel === 'winst' ? `Je houdt de prijs gelijk en steekt het verschil in je zak. Er komen geen klanten bij, dus voor hetzelfde werk heb je nog ${mensen} mensen nodig. De vraag wordt nu wie er van die winst profiteert.`
        : voordeel === 'week' ? `Niemand hoeft weg. Iedereen werkt ${komma(5 / m)} dagen voor hetzelfde loon. Dat kan, maar dan moet je concurrent niet met hetzelfde voordeel zijn prijs verlagen.`
          : mensen < 10 ? `Je bent goedkoper, maar daar komen te weinig klanten op af. Je hebt nog ${mensen} van de 10 mensen nodig. Iedereen heeft maar één ketting nodig.`
            : mensen > 10 ? `Je bent zo veel goedkoper dat het storm loopt. Elke bestelling kost minder werk, en toch heb je nu ${mensen} mensen nodig in plaats van 10.`
              : trek === 1 ? 'Hier ligt het kantelpunt. Er komen net genoeg klanten bij om iedereen aan het werk te houden.' : 'Het verschil is nog te klein voor een hele baan.';
    $('vraag-tekst').textContent = t;
  }
  druk($('voordeel'), b => { voordeel = b.dataset.v; [...$('voordeel').children].forEach(k => k.setAttribute('aria-pressed', k === b)); vraag(); });
  ['s-snel', 's-trek'].forEach(i => $(i).addEventListener('input', vraag));
  teken(vraag);

  /* Vroeger: eerst raden, dan lezen */
  const verhalen = [...document.querySelectorAll('.vroeger article')];
  verhalen.forEach(a => {
    const vak = a.querySelector('.gok');
    vak.innerHTML = '<button type="button" data-g="bij">Banen erbij</button><button type="button" data-g="af">Banen eraf</button>';
    druk(vak, b => {
      const goed = a.dataset.goed, ja = goed === b.dataset.g;
      vak.innerHTML = `<p class="gegokt">Jij zei ‘${b.textContent.toLowerCase()}’. ${goed === 'beide' ? 'Het ligt eraan wanneer je kijkt.' : ja ? 'Klopt.' : 'Het ging anders.'}</p>`;
      a.querySelector('.antwoord').hidden = false; a.classList.add('open');
      if (verhalen.every(v => v.classList.contains('open'))) $('vroeger-les').hidden = false;
    });
  });

  /* Tien jaar met of zonder starters */
  const NODIG = 6, LEER = 3, nieuw = Array(10).fill(0), jaren = $('jaren');
  const stand = t => ({ ervaren: Math.max(0, 8 - t + nieuw.reduce((n, a, k) => n + (k + LEER <= t ? a : 0), 0)), starters: nieuw.reduce((n, a, k) => n + (k <= t && k + LEER > t ? a : 0), 0) });
  function tienJaar() {
    const klein = jaren.clientWidth < 700, per = klein ? 5 : 10, B = klein ? 390 : 1180, vak = (B - 16) / per, ph = klein ? 34 : 38, rh = ph * 1.02, H = 7 * rh + 110, maat = klein ? 15 : 17;
    let s = '';
    for (let t = 0; t < 10; t++) {
      const { ervaren, starters } = stand(t), x = 8 + (t % per) * vak, y0 = Math.floor(t / per) * H, voet = y0 + 7 * rh, mid = x + vak / 2, tekort = ervaren < NODIG;
      s += `<rect x="${x + 2}" y="${y0 + 4}" width="${vak - 4}" height="${H - 10}" rx="10" fill="${tekort ? '#ffd9d1' : '#fff'}"/>`;
      // ervaren in twee kolommen links, starters klein rechts
      const st = ph * 0.66;
      for (let i = 0; i < ervaren; i++) s += pop(x + vak * (0.24 + 0.26 * (i % 2)), voet - Math.floor(i / 2) * rh, ph, '#4d9df0');
      for (let i = ervaren; i < NODIG; i++) s += pop(x + vak * (0.24 + 0.26 * (i % 2)), voet - Math.floor(i / 2) * rh, ph, '', true);
      for (let i = 0; i < starters; i++) s += pop(x + vak * 0.8, voet - i * (st + 2), st, TRUI.starter);
      s += woord(mid, y0 + 26, tekort ? `${NODIG - ervaren} te kort` : 'genoeg', maat, `text-anchor="middle"${tekort ? ' class="vet"' : ''}`);
      s += plank(x + 6, voet, vak - 12, 7) + woord(mid, voet + 28, `jaar ${t + 1}`, maat, 'text-anchor="middle" class="vet"');
      s += `<g class="neem" role="button" tabindex="0" data-t="${t}" aria-label="Jaar ${t + 1}: ${nieuw[t]} starters aangenomen. Klik voor meer."><rect x="${mid - 33}" y="${voet + 40}" width="66" height="44" rx="10"/>${woord(mid, voet + 68, nieuw[t] ? '+' + nieuw[t] : '+', 20, 'text-anchor="middle"')}</g>`;
    }
    op(jaren, B, H * (10 / per), s);
    const kort = nieuw.map((_, t) => stand(t).ervaren < NODIG ? t + 1 : 0).filter(Boolean), som = nieuw.reduce((a, b) => a + b, 0);
    $('jaren-tekst').textContent = som === 0 ? 'Je bespaart, en drie jaar lang is er niets aan de hand. In jaar 4 kom je ineens mensen te kort. Wie dan pas starters aanneemt, moet nog drie jaar wachten.'
      : kort.length ? `Je komt iemand te kort in jaar ${kort.join(', ').replace(/, (\d+)$/, ' en $1')}. Een starter telt pas na drie jaar mee, dus je moet eerder beginnen.`
        : som > 7 ? `Nooit te kort, met ${som} starters. Kan het ook met minder?` : `Gelukt, met ${som} starters. Het tekort kwam pas in jaar 4, maar je moest er in jaar 1 al iets aan doen.`;
  }
  const neem = t => { nieuw[t] = (nieuw[t] + 1) % 3; tienJaar(); };
  jaren.addEventListener('click', e => { const g = e.target.closest('.neem'); if (g) neem(Number(g.dataset.t)); });
  jaren.addEventListener('keydown', e => { const g = e.target.closest('.neem'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const t = g.dataset.t; neem(Number(t)); jaren.querySelector(`[data-t="${t}"]`).focus(); } });
  $('leeg').addEventListener('click', () => { nieuw.fill(0); tienJaar(); });
  $('elk').addEventListener('click', () => { nieuw.fill(1); tienJaar(); });
  teken(tienJaar);

  /* CBS, november 2026: van de bedrijven die AI gebruiken. Een bedrijf kon meer antwoorden geven. */
  const CBS = [[54, 'productiever'], [30, 'het werk zelf veranderde'], [25, 'geen effect'], [16, 'minder personeel nodig'], [4, 'nieuwe functies nodig']];
  function honderd(n) { $('honderd').innerHTML = Array.from({ length: 100 }, (_, i) => blok(8 + (i % 10) * 41, 8 + Math.floor(i / 10) * 41, 35, 35, i < n ? 'a' : '')).join(''); }
  function gok() { const n = Number($('s-gok').value); $('o-gok').textContent = `${n} van de 100`; honderd(n); }
  $('s-gok').addEventListener('input', gok); gok();
  function toon(i, eerst = '') {
    const [n, t] = CBS[i]; honderd(n);
    [...$('antwoorden').children].forEach((k, j) => k.setAttribute('aria-pressed', i === j));
    $('honderd-tekst').textContent = eerst + (i === 3 ? '16 van de 100 bedrijven met AI zeggen dat ze minder personeel nodig hebben.' : `${i === 2 ? 'Ongeveer ' : ''}${n} van de 100 kozen ‘${t}’.`) + (eerst ? ' Bekijk ook de andere antwoorden. Een bedrijf mocht er meer dan één geven.' : i === 4 ? ' Dat is een kwart van het aantal dat minder mensen nodig heeft.' : '');
  }
  $('antwoorden').innerHTML = CBS.map(([n, t]) => `<button type="button" aria-pressed="false">${t[0].toUpperCase() + t.slice(1)}</button>`).join('');
  druk($('antwoorden'), b => toon([...$('antwoorden').children].indexOf(b)));
  $('gok-klaar').addEventListener('click', () => {
    const n = Number($('s-gok').value); $('gokvak').hidden = true; $('antwoorden').hidden = false;
    toon(3, `Jij zei ${n}. ${Math.abs(n - 16) < 4 ? 'Heel dichtbij! ' : n > 16 ? 'Het zijn er minder. ' : 'Het zijn er meer. '}`);
  });

  /* UWV, 9 december 2026 */
  const PLANKEN = [
    { kop: 'AI is duidelijk te zien', soort: 'a', wie: [
      ['Klantcontact', 'Sinds 2024 komen er opvallend veel mensen uit dit beroep in de WW, en sinds halverwege dat jaar dalen de vacatures harder dan gemiddeld.'],
      ['Vertalers', 'Aan de WW-cijfers zie je weinig, want veel vertalers zijn zzp’er en krijgen geen WW. Voor tolken is het effect beperkt, onder meer vanwege de privacy van wat er gezegd wordt.'],
      ['Auteurs', 'Het aantal werkenden daalde met 8 procent tussen 2022/2023 en 2024/2025.'],
      ['Fotografen', 'Het aantal werkenden daalde met ongeveer 10 procent tussen 2022/2023 en 2024/2025.'],
      ['Grafisch ontwerpers', 'Het aantal ontwerpers in de WW steeg tussen juni 2022 en februari 2024 met de helft. Ongeveer 40 procent van de ontwerpers werkt als zzp’er.'],
      ['Reclame en marketing', 'Het aantal WW-uitkeringen is sinds eind 2022 ruim verdubbeld. Het aantal vacatures daalde met een vijfde.'],
      ['Financieel analisten', 'Net als bij controllers stijgt de WW en is er minder vraag. UWV ziet sterke aanwijzingen dat dit voor een groot deel door AI komt.']] },
    { kop: 'AI speelt mee, maar niet alleen', soort: 's', wie: [
      ['ICT’ers', 'De WW steeg tussen januari 2023 en juli 2026 met 94 procent, tegen 30 procent bij iedereen samen. Toch werken er nu 5 procent méér ICT’ers dan in 2023. De groei gaat alleen langzamer.'],
      ['Juristen', 'Er zitten 80 procent meer juristen in de WW dan begin 2023. Reorganisaties en bezuinigingen spelen ook mee.'],
      ['Transportplanners', 'De WW steeg met ruim 60 procent, naar 445 mensen. Dat is een kleine groep, dus het cijfer schommelt snel.'],
      ['Financieel adviseurs', 'Hier lijkt AI iets te versnellen wat al bezig was, zoals reorganisaties.']] },
    { kop: 'Geen duidelijk effect', soort: 'h', wie: [
      ['Administratie', 'Verrassend, want AI kan hier juist veel. UWV denkt dat de grote klap al eerder viel: gewone software nam dit werk al jaren over, dus er was minder te halen.'],
      ['Data-invoer', 'Ook hier was het meeste al geautomatiseerd voordat de AI van nu er was.'],
      ['Salarisadministratie', 'Het aantal banen daalde wel, maar dat was al langer bezig.'],
      ['Advocaten', 'De vraag naar advocaten is sinds 2023 alleen maar gestegen.']] }
  ];
  $('planken').innerHTML = PLANKEN.map((p, i) => `<div class="plankvak ${p.soort}"><h4>${p.kop}</h4><div>${p.wie.map((w, j) => `<button type="button" aria-pressed="false" data-i="${i}" data-j="${j}">${w[0]}</button>`).join('')}</div></div>`).join('');
  druk($('planken'), b => {
    $('planken').querySelectorAll('button').forEach(k => k.setAttribute('aria-pressed', k === b));
    const [n, t] = PLANKEN[b.dataset.i].wie[b.dataset.j]; $('beroep-tekst').innerHTML = `<b>${n}.</b> ${t}`;
  });

  /* Twee schattingen op dezelfde schaal: één blok is één procent */
  teken(() => {
    const svg = $('torens'), klein = svg.clientWidth < 700, B = klein ? 390 : 900, bh = 21, bb = klein ? 110 : 170, voet = 15 * bh + 24, xs = [B * 0.27, B * 0.73], maat = klein ? 16 : 18;
    let s = plank(8, voet, B - 16, 12) + blok(xs[0] - bb / 2, voet - 0.66 * bh, bb, 0.66 * bh, 'a');
    for (let i = 1; i <= 15; i++) s += blok(xs[1] - bb / 2 + (i % 2 ? 2 : -2), voet - i * bh, bb, bh, 'a');
    s += woord(xs[0], voet - 34, 'hoogstens 0,66%', maat + 2, 'text-anchor="middle" class="vet"') + woord(xs[1] - bb / 2 - 14, 46, klein ? '15%' : 'ongeveer 15%', maat + 2, 'text-anchor="end" class="vet"');
    s += woord(xs[0], voet + 38, 'Acemoglu', maat, 'text-anchor="middle"') + woord(xs[1], voet + 38, 'Goldman Sachs', maat, 'text-anchor="middle"');
    op(svg, B, voet + 52, s);
  });

  /* Je eigen stapel */
  const SLEUTEL = 'ai-en-werk-stapel', VRAGEN = [['scherm', 'Het gebeurt op een scherm'], ['zicht', 'Een fout zie je meteen'], ['mens', 'Er moet echt iemand bij zijn of voor instaan']];
  const IDEE = [['Mail beantwoorden', 1, 1, 0], ['Vergaderen', 0, 0, 1], ['Notulen maken', 1, 1, 0], ['Iemand verzorgen', 0, 1, 1], ['Lesgeven', 0, 0, 1], ['Koken', 0, 1, 0], ['Cijfers uitzoeken', 1, 0, 0]];
  let mijn = [];
  try { const b = JSON.parse(localStorage.getItem(SLEUTEL)); if (Array.isArray(b)) mijn = b.filter(k => k && typeof k.naam === 'string').slice(0, 8); } catch (e) { /* geen opslag: dan begin je leeg */ }
  const soort = k => !k.scherm ? 'h' : k.zicht && !k.mens ? 'a' : 's';
  function stapel() {
    const svg = $('mijn'), H = 8 * 34 + 150; let s = plank(20, H - 24, 320, 12) + pop(180, H - 24, 112, TRUI.starter);
    mijn.forEach((k, i) => { s += blok(110 + (i % 2 ? 2 : -2), H - 24 - 112 - (i + 1) * 34, 140, 34, soort(k)); });
    op(svg, 360, H, s);
    const tel = x => mijn.filter(k => soort(k) === x), namen = l => l.map(k => k.naam).join(', ');
    $('mijn-tekst').textContent = !mijn.length ? 'Je stapel is nog leeg.'
      : [tel('a').length ? `Dit kun je als eerste uitproberen met AI: ${namen(tel('a'))}. Bedenk ook wat je met de vrije tijd doet, voordat iemand anders dat bedenkt.` : '', tel('s').length ? `Hier helpt AI, maar moet jij kunnen zien of het klopt: ${namen(tel('s'))}. Blijf het dus ook zelf oefenen.` : '', tel('h').length ? `Dit blijft voorlopig van jou: ${namen(tel('h'))}.` : ''].filter(Boolean).join(' ');
    $('klus').disabled = mijn.length >= 8; $('klus').placeholder = mijn.length >= 8 ? 'Je stapel is vol' : 'Bijvoorbeeld: offertes maken';
    try { localStorage.setItem(SLEUTEL, JSON.stringify(mijn)); } catch (e) { /* niet erg */ }
  }
  function lijst() {
    const vak = $('mijn-lijst'); vak.textContent = '';
    mijn.forEach((k, i) => {
      const li = document.createElement('li'), kop = document.createElement('p'), weg = document.createElement('button');
      kop.append(Object.assign(document.createElement('b'), { textContent: k.naam }));
      weg.type = 'button'; weg.textContent = 'Haal weg'; weg.setAttribute('aria-label', 'Haal weg: ' + k.naam); weg.onclick = () => { mijn.splice(i, 1); lijst(); }; kop.append(weg); li.append(kop);
      VRAGEN.forEach(([v, t]) => { const l = document.createElement('label'), c = document.createElement('input'); c.type = 'checkbox'; c.checked = !!k[v]; c.onchange = () => { k[v] = c.checked; stapel(); }; l.append(c, ' ' + t); li.append(l); });
      vak.append(li);
    });
    stapel();
  }
  const erbij = (naam, scherm = 1, zicht = 0, mens = 0) => { if (naam && mijn.length < 8) { mijn.push({ naam, scherm: !!scherm, zicht: !!zicht, mens: !!mens }); lijst(); } };
  $('nieuw').addEventListener('submit', e => { e.preventDefault(); erbij($('klus').value.trim()); $('klus').value = ''; });
  $('ideeen').innerHTML = IDEE.map((d, i) => `<button type="button" data-i="${i}">${d[0]}</button>`).join('');
  druk($('ideeen'), b => erbij(...IDEE[b.dataset.i]));
  lijst();
})();
