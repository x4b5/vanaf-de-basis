/* De rekenmodellen: foutkans, vraag, starters, CBS en UWV, de schatting voor de hele economie, en een eigen werkweek. */
(function () {
  'use strict';
  const { blok, plank, woord, lijn, punt, pad, assen, teken, op, komma, druk, kies, AI, AI2, ROOD, T, $ } = window.Blokken;
  const v = id => Number($(id).value), zet = (id, t) => { $('o-' + id).textContent = t; }, ZACHT = 'color-mix(in srgb, var(--ti) 38%, #fff)';
  const reken = (ids, f) => { ids.forEach(i => $(i).addEventListener('input', f)); teken(f); }, reeks = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

  /* Uitbesteden of zelf doen: 10 minuten zelf, 1 minuut controle */
  reken(['s-fout', 's-herstel'], () => {
    const p = v('s-fout') / 100, h = v('s-herstel'), t = q => 1 + q * h, grens = 9 / h, top = 40, a = assen($('foutplaat'), 260, { x: [0, 0.6], y: [0, top], xs: [0, 0.2, 0.4, 0.6], ys: [0, 10, 20, 30, 40], fx: x => Math.round(x * 100) + '%', xn: 'kans op een fout', yn: 'verwachte minuten' }), eind = Math.min(0.6, (top - 1) / h);
    zet('s-fout', Math.round(p * 100) + '%'); zet('s-herstel', h + ' minuten');
    let s = a.s + lijn(`M${a.X(0)} ${a.Y(10)}H${a.X(0.6)}`, T, 2.5, 'stroke-dasharray="7 7"') + woord(a.X(0.6), a.Y(10) - 8, 'zelf doen', 14, 'text-anchor="end" class="vet halo"') + lijn(pad([[a.X(0), a.Y(1)], [a.X(eind), a.Y(t(eind))]]), AI2, 5);
    if (grens < 0.6) s += lijn(`M${a.X(grens)} ${a.Y(10)}V${a.Y(0)}`, T, 1.6, 'stroke-dasharray="3 5"');
    s += punt(a.X(p), a.Y(Math.min(top, t(p))), t(p) < 10 ? AI : ROOD) + (t(p) > top ? woord(a.X(p) - 14, a.Y(top) + 22, 'hoger dan 40', 15, 'text-anchor="end" class="halo"') : '');
    op($('foutplaat'), a.B, 260, s);
    $('fout-tekst').textContent = `Verwacht: 1 + ${komma(p, 2)} × ${h} = ${komma(t(p))} minuten. ` + (grens >= 1 ? 'Herstel is zo snel dat uitbesteden altijd loont.' : `Het kantelpunt ligt bij een foutkans van 9 / ${h} = ${Math.round(grens * 100)} procent. `) + (grens < 1 ? t(p) < 9.95 ? 'Uitbesteden loont.' : t(p) > 10.05 ? 'Zelf doen is sneller.' : 'Beide keuzes zijn even duur.' : '');
  });

  /* De vraag: banen = 10 × q^(ε − 1) */
  let voordeel = 'prijs';
  const L = (b, e) => 10 * Math.pow(1 / (1 - b), e - 1);
  function vraag() {
    const b = v('s-snel') / 100, e = v('s-trek'), q = 1 / (1 - b), eps = voordeel === 'prijs' ? e : 0, week = voordeel === 'week', banen = week ? 10 : L(b, eps), n = Math.round(banen) === 10 && Math.abs(banen - 10) > 0.04 ? komma(banen) : Math.round(banen);
    zet('s-snel', Math.round(b * 100) + '%'); zet('s-trek', (e < 0.45 ? 'laag' : e < 0.95 ? 'matig' : e < 1.05 ? 'evenwicht' : e < 1.55 ? 'hoog' : 'zeer hoog') + ', ' + komma(e));
    $('vak-trek').hidden = voordeel !== 'prijs';
    const a = assen($('vraagplaat'), 340, { x: [0, 0.7], y: [0, 35], xs: [0, 0.2, 0.4, 0.6], ys: [0, 5, 10, 15, 20, 25, 30, 35], fx: x => Math.round(x * 100) + '%', xn: 'besparing op arbeid per bestelling', yn: 'banen' });
    const kromme = z => { const d = []; for (let i = 0; i <= 70; i++) { const y = L(i / 100, z); if (y <= 35) d.push([a.X(i / 100), a.Y(y)]); } return pad(d); };
    let s = a.s;
    if (voordeel === 'prijs') {
      s += [0, 0.5, 1.5, 2].map(z => lijn(kromme(z), ZACHT, 1.8)).join('') + lijn(kromme(1), T, 2, 'stroke-dasharray="7 7"');
      s += woord(a.X(0.7), a.Y(10) + (e > 0.95 ? 20 : -8), 'vraag en besparing in evenwicht', 14, 'text-anchor="end" class="halo"') + lijn(kromme(e), AI2, 5);
    } else s += lijn(week ? `M${a.X(0)} ${a.Y(10)}H${a.X(0.7)}` : kromme(0), AI2, 5);
    if (banen <= 35) s += punt(a.X(b), a.Y(banen), banen < 9.95 ? ROOD : AI) + woord(a.X(b), a.Y(banen) + (banen < 9.95 ? 30 : -18), `${n} banen`, 16, `text-anchor="${b > 0.55 ? 'end' : b < 0.1 ? 'start' : 'middle'}" class="vet halo"`);
    op($('vraagplaat'), a.B, 340, s);
    const meer = Math.round((Math.pow(q, eps) - 1) * 100);
    $('vraag-tekst').textContent = b === 0 ? 'Zonder besparing verandert er niets: tien banen.'
      : voordeel === 'winst' ? `De prijs blijft gelijk en er komen geen klanten bij. Voor dezelfde bestellingen zijn ${n} van de 10 mensen nodig. De opbrengst gaat naar de eigenaar.`
        : week ? `Alle tien banen blijven. Iedereen werkt ${komma(5 / q)} dagen per week in plaats van vijf, voor hetzelfde loon. Een concurrent die wel de prijs verlaagt, kan dan klanten weglokken.`
          : Math.abs(e - 1) < 0.01 ? `Er zijn ${meer} procent meer bestellingen. Dat is precies genoeg om alle tien banen te houden. Bij deze gevoeligheid blijft dat zo, hoe groot de besparing ook is.`
            : `De lagere prijs levert ${meer} procent meer bestellingen op. Om alle tien banen te houden, was ${Math.round((q - 1) * 100)} procent extra nodig. Het zijn er dus ${e < 1 ? 'te weinig' : 'meer dan genoeg'}: het aantal banen gaat van 10 naar ongeveer ${n}.`;
    $('vraag-diep').textContent = `Met de huidige schuiven: q = ${komma(q, 2)} en ε = ${komma(eps)}. ${week ? 'Bij een kortere werkweek daalt het aantal uren per persoon met factor q en blijft L gelijk aan 10.' : `L = 10 × ${komma(q, 2)}^(${komma(eps - 1)}) = ${komma(banen)} banen.`}`;
  }
  druk($('voordeel'), b => { voordeel = b.dataset.v; kies($('voordeel'), b); vraag(); });
  reken(['s-snel', 's-trek'], vraag);

  /* Starters: E(t+1) = (1 − u) E(t) + h(t + 1 − d) */
  const NODIG = 15, EIND = 15;
  reken(['s-start', 's-vanaf', 's-uit', 's-leer'], () => {
    const h = v('s-start'), vanaf = v('s-vanaf') - 1, u = v('s-uit') / 100, d = v('s-leer'), E = [20];
    for (let t = 0; t < EIND; t++) E.push(E[t] * (1 - u) + (t + 1 - d >= vanaf ? h : 0));
    zet('s-start', komma(h, h % 1 ? 2 : 0)); zet('s-vanaf', `jaar ${vanaf + 1}`); zet('s-uit', Math.round(u * 100) + '%'); zet('s-leer', `${d} jaar`);
    const top = 30, a = assen($('jaren'), 340, { x: [0, EIND], y: [0, top], xs: a0(), ys: [0, 5, 10, 15, 20, 25, 30], fx: x => x + 1, xn: 'jaar', yn: 'ervaren mensen' }), P = E.map((e, t) => [a.X(t), a.Y(Math.min(top, e))]);
    // rood vlak tussen de lijn en wat nodig is, alleen waar het tekort is
    let vlak = ''; for (let t = 0; t < EIND; t++) { let [x0, e0, x1, e1] = [t, E[t], t + 1, E[t + 1]]; if (e0 >= NODIG && e1 >= NODIG) continue; const k = t + (e0 - NODIG) / (e0 - e1); if (e0 > NODIG) { x0 = k; e0 = NODIG; } if (e1 > NODIG) { x1 = k; e1 = NODIG; } vlak += `<path d="${pad([[a.X(x0), a.Y(NODIG)], [a.X(x1), a.Y(NODIG)], [a.X(x1), a.Y(e1)], [a.X(x0), a.Y(e0)]])}Z" fill="#ffc9be"/>`; }
    op($('jaren'), a.B, 340, vlak + a.s + lijn(`M${a.X(0)} ${a.Y(NODIG)}H${a.X(EIND)}`, T, 2.5, 'stroke-dasharray="7 7"') + woord(a.X(EIND), a.Y(NODIG) - 8, 'nodig: 15', 14, 'text-anchor="end" class="vet halo"') + lijn(pad(P), '#2f7fd0', 5) + P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#fff" stroke="#2f7fd0" stroke-width="3"/>`).join(''));
    const kort = E.map((e, t) => e < NODIG - 0.01 ? t + 1 : 0).filter(Boolean), diepst = Math.min(...E);
    $('jaren-tekst').textContent = !kort.length ? `Er is nooit een tekort.${h * EIND > 0 && E[EIND] > 19 ? ' Er ontstaat wel een ruime reserve, en die kost geld.' : ''}`
      : h === 0 ? `De loonkosten dalen meteen. Het tekort begint pas in jaar ${kort[0]}. Wie dan begint met aannemen, heeft de eerste ervaren kracht ${d} jaar later.`
        : `Vanaf jaar ${kort[0]} zijn er te weinig ervaren mensen, op het laagste punt ${komma(NODIG - diepst)} te weinig. ${E[EIND] >= NODIG - 0.01 ? 'Later herstelt het.' : h < u * NODIG - 0.001 ? 'Met zo weinig starters blijft dat ook later zo.' : 'Na vijftien jaar is het nog niet hersteld.'}`;
    const ster = u * NODIG;
    $('voorraad-diep').textContent = `h* = ${komma(u, 2)} × 15 = ${komma(ster, 2)} starters per jaar. Met ${komma(h, 2)} starters per jaar gaat de groep op den duur naar h / u = ${komma(h / u)} ervaren mensen. Het gat tussen besluit en gevolg is de leertijd: ${d} jaar.`;
  });
  function a0() { return [0, 2, 4, 6, 8, 10, 12, 14]; }

  /* Stanford, augustus 2026, tabel 1: 22 tot 25 jaar, meest tegen minst blootgestelde vijfde. Schatting en standaardfout in procenten. */
  teken(() => {
    const R = [['zonder correctie', -17.9, 3.6], ['rente', -17.8, 4.1], ['thuiswerken', -15.2, 4.6], ['opleiding', -9.1, 5.3], ['alles samen', -8, 5.7]], svg = $('bos'), B = Math.max(260, svg.clientWidth), smal = B < 560, L0 = smal ? 14 : 170, X = p => L0 + (p + 30) / 36 * (B - L0 - 14), rij = smal ? 58 : 42, H = R.length * rij + 46;
    let s = lijn(`M${X(0)} 6V${H - 34}`, T, 2) + [-30, -20, -10, 0].map(p => woord(X(p), H - 12, komma(p, 0) + '%', 14, `text-anchor="${p === -30 ? 'start' : 'middle'}"`)).join('');
    R.forEach(([naam, m, se], i) => { const y = 24 + i * rij + (smal ? 18 : 0), nul = m + 1.96 * se > 0; s += woord(smal ? 4 : 8, smal ? y - 16 : y + 5, naam, 15, 'class="vet"') + lijn(`M${X(m - 1.96 * se)} ${y}H${X(m + 1.96 * se)}`, nul ? ZACHT : AI2, 6) + punt(X(m), y, nul ? '#fff' : AI); });
    op(svg, B, H, s);
  });

  /* CBS, november 2026: aandeel van de bedrijven die AI gebruiken. Een bedrijf kon meer gevolgen noemen. */
  const CBS = [[16, 'Minder personeel nodig', '16 procent zegt minder personeel nodig te hebben.'], [54, 'Productiever', '54 procent noemt een hogere productiviteit. Dat zijn ruim drie keer zoveel bedrijven als de bedrijven die minder personeel nodig hebben.'], [30, 'Ander werk', 'Bij 30 procent veranderde de inhoud van het werk.'], [4, 'Nieuwe functies', 'Bij 4 procent zijn nieuwe functies nodig. Het aantal bedrijven dat juist minder personeel nodig heeft, is vier keer zo groot.'], [25, 'Geen gevolg', 'Ongeveer een kwart merkt geen gevolg.']];
  $('antwoorden').innerHTML = CBS.map(c => `<button type="button">${c[1]}</button>`).join('');
  function cbs(i) { $('honderd').innerHTML = reeks(99, k => blok(8 + Math.round(k * 99) % 10 * 41, 8 + Math.floor(Math.round(k * 99) / 10) * 41, 35, 35, Math.round(k * 99) < CBS[i][0] ? 'a' : '')).join(''); kies($('antwoorden'), $('antwoorden').children[i]); $('honderd-tekst').textContent = CBS[i][2]; }
  druk($('antwoorden'), b => cbs([...$('antwoorden').children].indexOf(b))); cbs(0);

  /* UWV, 9 december 2026 */
  const PLANKEN = [
    { kop: 'Sterke aanwijzingen voor AI', soort: 'a', wie: [
      ['Klantcontact', 'Sinds 2024 stijgt het aantal mensen met een WW-uitkering uit dit beroep relatief sterk. Sinds halverwege dat jaar dalen ook de vacatures meer dan gemiddeld.'],
      ['Vertalers', 'Het aantal WW-uitkeringen en vacatures is redelijk stabiel. Dat zegt hier weinig, want veel vertalers zijn zelfstandig en vallen buiten deze cijfers. Hun beroepsvereniging NGTV meldt dat opdrachten wegvallen, omdat klanten vertalingen door AI laten doen. Bij tolken is het effect beperkt, onder meer door eisen aan privacy.'],
      ['Auteurs', 'Het aantal werkenden daalde met 8 procent tussen 2022/2023 en 2024/2025.'],
      ['Fotografen', 'Het aantal werkenden daalde met ongeveer 10 procent tussen 2022/2023 en 2024/2025.'],
      ['Ontwerpers', 'Het aantal WW-uitkeringen steeg tussen juni 2022 en februari 2024 met de helft. Ongeveer 40 procent van de ontwerpers werkt als zelfstandige.'],
      ['Reclame en marketing', 'Het aantal WW-uitkeringen is sinds eind 2022 ruim verdubbeld. Het aantal vacatures daalde met een vijfde.'],
      ['Financieel analisten', 'UWV ziet sterke aanwijzingen dat het in dit beroep slechter gaat en dat AI daar voor een groot deel de oorzaak van is. Dat geldt ook voor controllers, die de geldstromen van een bedrijf bewaken.']] },
    { kop: 'AI naast andere oorzaken', soort: 's', wie: [
      ['ICT', 'De WW steeg tussen januari 2023 en juli 2026 met 94 procent, tegen 30 procent gemiddeld. Toch groeide het aantal werkenden sinds 2023 met 5 procent.'],
      ['Juristen', 'Het aantal WW-uitkeringen steeg met 80 procent sinds begin 2023, tegen 26 procent gemiddeld. Reorganisaties en bezuinigingen spelen mee.'],
      ['Transportplanners', 'Tussen medio 2023 en medio 2026 steeg het aantal WW-uitkeringen met ruim 60 procent, naar 445. Bij zo’n kleine groep schommelt het percentage snel.'],
      ['Financieel adviseurs', 'In dit beroep was al van alles aan het veranderen. AI lijkt dat vooral te versnellen, en lijkt niet de oorzaak te zijn.']] },
    { kop: 'Geen duidelijk effect van AI', soort: 'h', wie: [
      ['Administratie', 'UWV ziet hier geen duidelijk effect van AI. Dat is opvallend, want AI kan veel van dit werk doen. Een mogelijke verklaring van UWV is dat computers al jaren eerder veel van dit werk overnamen, waardoor AI minder toevoegt.'],
      ['Data-invoer', 'Ook hier was een groot deel van het werk al geautomatiseerd voordat er taalmodellen waren.'],
      ['Loonadministratie', 'Samen met de financiële administratie daalde het aantal werkenden tussen 2022 en 2025 met ruim 16 procent. UWV schrijft dat niet duidelijk aan AI toe.'],
      ['Advocaten', 'De vraag naar advocaten is sinds 2023 alleen maar gestegen.']] }
  ];
  $('planken').innerHTML = PLANKEN.map((p, i) => `<div class="plankvak ${p.soort}"><h4>${p.kop}</h4><div>${p.wie.map((w, j) => `<button type="button" data-i="${i}" data-j="${j}">${w[0]}</button>`).join('')}</div></div>`).join('');
  const beroep = b => { kies($('planken'), b); const [n, t] = PLANKEN[b.dataset.i].wie[b.dataset.j]; $('beroep-tekst').innerHTML = `<b>${n}.</b> ${t}`; };
  druk($('planken'), beroep); beroep($('planken').querySelector('[data-i="2"]'));

  /* De hele economie: TFP = taken × besparing × aandeel arbeid */
  function macro() {
    const t = v('s-taken'), b = v('s-spaar'), knop = [...$('schatting').children].find(k => Number(k.dataset.t) === t && Number(k.dataset.b) === b), al = knop && b === 27 ? 0.535 : 0.57, tfp = t * b / 100 * al;
    kies($('schatting'), knop); zet('s-taken', komma(t) + '%'); zet('s-spaar', Math.round(b) + '%');
    const a = assen($('macro'), 320, { x: [0, 50], y: [0, 60], xs: [0, 10, 20, 30, 40, 50], ys: [0, 20, 40, 60], fx: x => x + '%', fy: y => y + '%', xn: 'deel van de taken', yn: 'besparing' }), vak = (x, y, vul, o = '') => `<rect x="${a.X(0)}" y="${a.Y(y)}" width="${a.X(x) - a.X(0)}" height="${a.Y(0) - a.Y(y)}" ${vul} ${o}/>`;
    op($('macro'), a.B, 320, a.s + vak(t, b, `fill="${AI}" stroke="${T}" stroke-width="2.6"`) + vak(30, 40, `fill="none" stroke="${ZACHT}" stroke-width="2" stroke-dasharray="6 6"`) + vak(4.6, 27, `fill="none" stroke="${T}" stroke-width="2" stroke-dasharray="6 6"`) + woord(Math.min(a.X(Math.min(t, 30)) + 12, a.B - 170), a.Y(b) - 10 < 34 ? 52 : a.Y(b) - 10, `+${komma(tfp, tfp < 1 ? 2 : 1)}% in tien jaar`, 17, 'class="vet halo"'));
    $('macro-tekst').textContent = `De economie haalt na tien jaar ${komma(tfp, tfp < 1 ? 2 : 1)} procent meer uit dezelfde mensen en machines, ofwel ${komma(tfp / 10, 2)} procentpunt per jaar.` + (knop ? b === 27 ? ' Dat is de schatting van Acemoglu, die hij als bovengrens ziet.' : ' Dat is de middelste schatting van Aghion en Bunel, ongeveer tien keer zo hoog.' : '');
    $('macro-diep').textContent = `Met de huidige schuiven: b · r = ${komma(t)} procent, s = ${Math.round(b)} procent en α = ${komma(al, al === 0.57 ? 2 : 3)}. Samen ${komma(t / 100, 3)} × ${komma(b / 100, 2)} × ${komma(al, 3)} = ${komma(tfp, 2)} procent.`;
  }
  druk($('schatting'), k => { $('s-taken').value = k.dataset.t; $('s-spaar').value = k.dataset.b; macro(); });
  reken(['s-taken', 's-spaar'], macro);

  /* Een eigen werkweek */
  const SLEUTEL = 'ai-en-werk-stapel', VRAGEN = [['scherm', 'Het is werk op een scherm'], ['zicht', 'Een fout is meteen zichtbaar'], ['mens', 'Een mens moet aanwezig of verantwoordelijk zijn']];
  const IDEE = [['Mail beantwoorden', 1, 1, 0], ['Vergaderen', 0, 0, 1], ['Notulen maken', 1, 1, 0], ['Zorg verlenen', 0, 1, 1], ['Lesgeven', 0, 0, 1], ['Cijfers analyseren', 1, 0, 0], ['Contracten beoordelen', 1, 0, 1]];
  let mijn = [];
  try { const b = JSON.parse(localStorage.getItem(SLEUTEL)); if (Array.isArray(b)) mijn = b.filter(k => k && typeof k.naam === 'string').slice(0, 8); } catch (e) { /* geen opslag: dan begin je leeg */ }
  const soort = k => !k.scherm ? 'h' : k.zicht && !k.mens ? 'a' : 's';
  function stapel() {
    const H = 8 * 36 + 40; let s = plank(20, H - 22, 320);
    mijn.forEach((k, i) => { s += blok(100, H - 22 - (i + 1) * 36, 160, 36, soort(k)); });
    op($('mijn'), 360, H, s);
    const lijst = x => mijn.filter(k => soort(k) === x).map(k => k.naam).join(', '), [a, b, c] = ['a', 's', 'h'].map(lijst);
    $('mijn-tekst').textContent = !mijn.length ? 'Nog geen taken ingevoerd.'
      : [a && `Goed te automatiseren, met controle: ${a}.`, b && `AI kan helpen, maar een mens beslist: ${b}. Voor die beslissing is vakkennis nodig. Wie dit werk helemaal aan AI overlaat, kan die kennis kwijtraken.`, c && `Voorlopig mensenwerk: ${c}.`].filter(Boolean).join(' ');
    $('klus').disabled = mijn.length >= 8; $('klus').placeholder = mijn.length >= 8 ? 'Maximaal acht taken' : 'Bijvoorbeeld: offertes maken';
    try { localStorage.setItem(SLEUTEL, JSON.stringify(mijn)); } catch (e) { /* niet erg */ }
  }
  function lijst() {
    const vak = $('mijn-lijst'); vak.textContent = '';
    mijn.forEach((k, i) => {
      const li = document.createElement('li'), kop = document.createElement('p'), weg = document.createElement('button');
      kop.append(Object.assign(document.createElement('b'), { textContent: k.naam }));
      weg.type = 'button'; weg.textContent = 'Verwijder'; weg.setAttribute('aria-label', 'Verwijder: ' + k.naam); weg.onclick = () => { mijn.splice(i, 1); lijst(); }; kop.append(weg); li.append(kop);
      VRAGEN.forEach(([w, t]) => { const l = document.createElement('label'), c = document.createElement('input'); c.type = 'checkbox'; c.checked = !!k[w]; c.onchange = () => { k[w] = c.checked; stapel(); }; l.append(c, ' ' + t); li.append(l); });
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
