/* Tijdlijn, groeigrafiek en slotenrace. Alle datums van de tijdlijn staan in SPOREN; de bronnen staan op de pagina. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const { pad, vak, blok, licht, KLEUR, MODEL } = window.Teken, { bordje, wijd } = window.Helder;
  const komma = x => String(x).replace('.', ',');

  // t: moment als jaartal met breuk, tot: einde van een periode, soort: vast, plan of gok
  const SPOREN = [
    { naam: 'AI', id: 'ai', items: [
      { t: 2026.92, soort: 'vast', tekst: 'Vanaf 2 december moeten ook AI-systemen die al op de markt waren, laten merken dat hun tekst of beeld door AI is gemaakt.' },
      { t: 2027.45, soort: 'gok', tekst: 'Rond juli haalt AI klussen van 200 uur, als de groei van nu zo doorgaat.' },
      { t: 2027.92, soort: 'vast', tekst: 'Vanaf 2 december gelden strenge regels voor AI die meebeslist over mensen.' },
      { t: 2028.58, soort: 'vast', tekst: 'Vanaf 2 augustus gelden die regels ook voor AI in producten, zoals machines.' }] },
    { naam: 'Stroomnet', id: 'stroom', items: [
      { t: 2026.5, soort: 'vast', tekst: 'Sinds 1 juli staan huizen en bedrijven in één wachtrij voor het stroomnet.' },
      { t: 2030.5, soort: 'gok', tekst: 'Datacenters gebruiken wereldwijd twee keer zoveel stroom als in 2025.' },
      { t: 2033.1, tot: 2035.9, soort: 'gok', tekst: 'Ergens tussen 2033 en 2035 is de wachtrij in Utrecht opgelost, verwacht de gemeente.' }] },
    { naam: 'Batterijen', id: 'batterijen', items: [
      { t: 2027.05, soort: 'vast', tekst: 'Op 1 januari stopt salderen. Zonnestroom zelf bewaren levert dan meer op.' },
      { t: 2027.6, soort: 'gok', tekst: 'Batterijen worden weer goedkoper, na een stijging in 2026.' }] },
    { naam: 'Afslankmedicijnen', id: 'afslanken', items: [
      { t: 2026.39, soort: 'vast', tekst: 'In mei kreeg de eerste afslankpil van dit type een positief Europees oordeel.' },
      { t: 2027.5, soort: 'plan', tekst: 'Het Zorginstituut gaat verder met zijn advies over vergoeding. Een datum is er nog niet.' }] },
    { naam: 'Nieuwe digitale sloten', id: 'quantum', items: [
      { t: 2026.92, soort: 'plan', tekst: 'Eind dit jaar moeten alle EU-landen met de overstap zijn begonnen.' },
      { t: 2030.92, soort: 'plan', tekst: 'Eind dit jaar hebben vitale diensten, zoals energie en zorg, nieuwe sloten.' },
      { t: 2035.85, soort: 'plan', tekst: 'Eind dit jaar is de overstap overal klaar.' }] },
    { naam: 'Digitale portemonnee en euro', id: 'portemonnee', items: [
      { t: 2026.92, soort: 'vast', tekst: 'Eind dit jaar verloopt de Europese deadline voor de digitale portemonnee. Nederland haalt die niet.' },
      { t: 2027.4, soort: 'plan', tekst: 'Vóór de zomer mag iedereen reageren op de Nederlandse wet voor de portemonnee.' },
      { t: 2027.87, soort: 'plan', tekst: 'De Europese Centrale Bank begint een proef met de digitale euro.' },
      { t: 2028.5, soort: 'plan', tekst: 'Inloggen bij de overheid kan met de digitale portemonnee, is het streven.' },
      { t: 2029.5, soort: 'plan', tekst: 'De digitale euro wordt mogelijk ingevoerd.' }] }
  ];
  const SOORT = { vast: 'Staat vast', plan: 'Gepland', gok: 'Schatting' };
  const EERSTE = 2026, LAATSTE = 2035, JAREN = LAATSTE - EERSTE + 1;

  /* De tafel met zes modellen. Wat in het gekozen jaar speelt, staat in volle kleur. */
  const KORT = ['AI', 'Stroomnet', 'Batterijen', 'Afslankmedicijnen', 'Digitale sloten', 'Portemonnee en euro'];
  const speelt = (spoor, jaar) => spoor.items.some(e => Math.floor(e.t) <= jaar && jaar <= Math.floor(e.tot || e.t));
  function tekenTafel() {
    const svg = $('tafel'), smal = svg.clientWidth < 640, B = smal ? 600 : 1180, H = smal ? 540 : 300, per = smal ? 3 : 6, maat = Math.max(16, 14.5 / ((svg.clientWidth || B) / B)), jaar = Number($('jaar').value);
    let s = '';
    for (let r = 0; r < 6 / per; r++) {
      const y = 226 + r * 256;
      s += pad(`M14 ${y}L64 ${y - 66}H${B - 6}L${B - 56} ${y}Z`, '#ffe3cf') + pad(`M${B - 56} ${y}L${B - 6} ${y - 66}v18L${B - 56} ${y + 20}Z`, '#d98f6a') + vak(14, y, B - 70, 20, '#f2b48f');
      for (let k = 0; k < per; k++) {
        const i = r * per + k, spoor = SPOREN[i], cx = (B - 60) / per * (k + .5) + 24, aan = speelt(spoor, jaar), naam = smal ? '' : KORT[i], b = naam ? wijd(naam, 600) * maat + maat * 1.2 : 0;
        s += `<g class="model${aan ? ' aan' : ''}" data-cijfer="${i + 1}"><path d="M${cx - 62} ${y - 16}l22 -16h112l-22 16Z" fill="#e2a680" opacity=".45"/><g transform="translate(${cx} ${y - 20})"><g class="til">${MODEL[spoor.id]()}</g></g></g>` + bordje({ x: cx - b / 2, y: y + 44 - (smal ? 6 : 0), n: i + 1, naam, maat, aan });
      }
    }
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`);
    svg.innerHTML = s;
  }

  function tekenTijdlijn() {
    const svg = $('tijdlijn'), w = svg.clientWidth, gekozen = Number($('jaar').value), stap = w / JAREN;
    const x = t => (t - EERSTE) * stap;
    let s = `<rect class="kolomvlak" x="${x(gekozen)}" y="0" width="${stap}" height="400" rx="10"/>`;
    for (let j = EERSTE; j <= LAATSTE; j++) {
      s += `<text x="${x(j + .5)}" y="24" text-anchor="middle"${j === gekozen ? ' class="vet"' : ''}>${w < 560 ? '’' + String(j).slice(2) : j}</text>`;
    }
    SPOREN.forEach((spoor, k) => {
      const y = 92 + k * 57;
      s += bordje({ x: 26, y: y - 25, n: k + 1, maat: 14.5 }) + `<text class="vet" x="48" y="${y - 20}">${spoor.naam}</text><rect x="8" y="${y - 3}" width="${w - 16}" height="6" rx="3" fill="${licht(KLEUR[spoor.id], .62)}"/>`;
      spoor.items.forEach(e => {
        // een vol blok staat vast, een leeg blok is gepland, een stippellijn is een schatting
        const k = KLEUR[spoor.id], g = w < 560 ? 12 : 15, a = Math.min(x(e.t), w - g - 8) - (e.tot ? 0 : g / 2);
        s += e.soort === 'vast' ? blok(a, y - g / 2 - 1, g, g, g * .8, k)
          : `<rect x="${a}" y="${y - g / 2 - 1}" width="${e.tot ? Math.min(x(e.tot), w - 8) - a : g}" height="${g}" rx="3" fill="${e.soort === 'plan' ? licht(k, .6) : '#ffffff'}" stroke="${e.soort === 'plan' ? k : window.Teken.INKT}" stroke-width="${e.soort === 'plan' ? 3 : 2.2}"${e.soort === 'gok' ? ' stroke-dasharray="3 3.4"' : ''}/>`;
      });
    });
    svg.innerHTML = s;
  }

  function kiesJaar(jaar) {
    $('jaar').value = jaar;
    $('o-jaar').textContent = jaar;
    const raak = SPOREN.flatMap(spoor => spoor.items
      .filter(e => Math.floor(e.t) <= jaar && jaar <= Math.floor(e.tot || e.t))
      .map(e => ({ ...e, spoor })));
    $('gebeurt').innerHTML = raak.length
      ? raak.map(e => `<li><i class="teken ${e.soort}"></i><span><a href="#${e.spoor.id}">${e.spoor.naam}</a> (${SOORT[e.soort].toLowerCase()}). ${e.tekst}</span></li>`).join('')
      : '<li><i></i><span>Voor dit jaar staat er niets op de kaart. Dat betekent niet dat er niets gebeurt. Hoe verder weg, hoe minder er te plannen valt.</span></li>';
    tekenTijdlijn();
    tekenTafel();
  }

  // Groei van AI-klussen, in uren mensenwerk. Maanden geteld vanaf november 2026.
  const GEMETEN = [[-21, 1], [-12, 5.3], [0, 40]], TWIJFEL = [13, 2645], EIND = 25; // 25 = december 2028
  const LIJNEN = [[1, '1 uur'], [8, '1 dag'], [40, '1 week'], [170, '1 maand'], [2000, '1 jaar'], [20000, '10 jaar']];

  function duur(uren) {
    const rond = (n, een, meer) => { const r = n < 10 ? Math.round(n * 2) / 2 : Math.round(n); return komma(r) + ' ' + (r === 1 ? een : meer); };
    return uren < 170 ? rond(uren / 40, 'werkweek', 'werkweken') : uren < 2000 ? rond(uren / 170, 'maand werk', 'maanden werk') : rond(uren / 2000, 'jaar werk', 'jaar werk');
  }

  function tekenGroei() {
    const dubbel = Number($('dubbel').value), houdt = Number($('houdt').value);
    $('o-dubbel').textContent = komma(dubbel) + ' maanden';
    $('o-houdt').textContent = houdt === EIND ? 'tot eind 2028' : houdt === 0 ? 'niet meer' : houdt === 1 ? '1 maand' : houdt + ' maanden';
    const top = 40 * 2 ** (houdt / dubbel);
    $('groei-tekst').textContent = `Eind 2028 maakt AI dan in de helft van de gevallen een klus af van ongeveer ${duur(top)} voor een mens.` + (top > 200000 ? ' Zo ver doortrekken zegt eigenlijk niets meer.' : '');

    const svg = $('groei'), w = svg.clientWidth, h = 300, l = 82, r = 14, max = 60000;
    const x = m => l + (m + 22) / (EIND + 22) * (w - l - r);
    const y = u => h - 30 - Math.log(Math.min(u, max) / .7) / Math.log(max / .7) * (h - 44);
    const lijn = p => 'M' + p.map(([m, u]) => x(m).toFixed(1) + ' ' + y(u).toFixed(1)).join('L');
    // boven de rand van de grafiek kappen we de lijn af waar hij de rand raakt
    const knik = Math.min(houdt, dubbel * Math.log2(max / 40));
    svg.innerHTML =
      LIJNEN.map(([u, t]) => `<path class="rooster" d="M${l} ${y(u)}H${w - r}"/><text x="${l - 8}" y="${y(u) + 5}" text-anchor="end">${t}</text>`).join('') +
      [[-22, 'jan 2025', 'start'], [0, 'nov 2026', 'middle'], [EIND, 'dec 2028', 'end']].map(([m, t, a]) => `<text class="stil" x="${x(m)}" y="${h - 6}" text-anchor="${a}">${t}</text>`).join('') +
      `<path class="onder" d="${lijn([[0, 40], [knik, top], [EIND, top]])}L${x(EIND)} ${h - 30}L${x(-21)} ${h - 30}L${x(-21)} ${y(1)}L${x(-12)} ${y(5.3)}Z"/>` +
      `<path class="twijfel" d="M${x(0)} ${y(TWIJFEL[0])}V${y(TWIJFEL[1])}M${x(0) - 6} ${y(TWIJFEL[0])}h12M${x(0) - 6} ${y(TWIJFEL[1])}h12"/>` +
      `<path class="gemeten" d="${lijn(GEMETEN)}"/>` +
      `<path class="verwacht" d="${lijn([[0, 40], [knik, top], [EIND, top]])}"/>` +
      GEMETEN.map(([m, u]) => `<circle class="punt" cx="${x(m)}" cy="${y(u)}" r="6"/>`).join('') +
      `<circle class="eind" cx="${x(EIND)}" cy="${y(top)}" r="6"/>` +
      `<text class="vet" x="${x(-12) + 4}" y="${y(5.3) + 22}">gemeten</text>`;
  }

  // Wie wint: het geheim (overstap plus geheimhouding) of de quantumcomputer?
  function tekenSlot() {
    const v = Object.fromEntries(['geheim', 'overstap', 'komst'].map(id => [id, Number($(id).value)]));
    for (const id in v) {
      $('o-' + id).textContent = v[id] + ' jaar';
      $('race').querySelector('.b-' + id).style.setProperty('--jaren', v[id]);
    }
    const teLaat = v.overstap + v.geheim - v.komst;
    const gat = v.overstap - v.komst; // het oude slot breekt al terwijl het nog in gebruik is
    $('slot-tekst').classList.toggle('laat', teLaat > 0 || gat > 0);
    // wat al met het nieuwe slot is bewaard, blijft veilig; het gaat om wat vlak voor de overstap nog met het oude slot werd verstuurd
    $('slot-tekst').textContent = gat > 0
      ? `Te laat. Het oude slot breekt ${gat} jaar voordat de nieuwe sloten er zijn.`
      : teLaat > 0
      ? `Te laat. Wat je vlak voor de overstap verstuurt, kan ${teLaat} jaar te vroeg worden gelezen.`
      : 'Op tijd. Tegen de tijd dat het oude slot breekt, hoeft niets van wat erachter zat nog geheim te zijn.';
  }

  // CBS, elektriciteit geleverd aan datacenters, 2017 tot en met 2025
  $('staven').innerHTML = [1.5, 2.1, 2.4, 2.8, 3.3, 4.0, 4.2, 4.6, 5.0]
    .map((p, k) => `<li><b>${komma(p.toFixed(1))}</b><i style="--deel:${p}"></i><span><span class="eeuw">20</span>${17 + k}</span></li>`).join('');

  $('jaar').addEventListener('input', e => kiesJaar(Number(e.target.value)));
  $('tafel').addEventListener('click', e => { const c = e.target.closest('[data-cijfer]'); if (c) location.hash = SPOREN[c.dataset.cijfer - 1].id; });
  $('tijdlijn').addEventListener('click', e => {
    const c = e.target.closest('[data-cijfer]'); // een cijfer brengt je naar het verhaal erachter
    if (c) { location.hash = SPOREN[c.dataset.cijfer - 1].id; return; }
    const vak = $('tijdlijn').getBoundingClientRect();
    kiesJaar(Math.max(EERSTE, Math.min(LAATSTE, EERSTE + Math.floor((e.clientX - vak.left) / vak.width * JAREN))));
  });
  ['dubbel', 'houdt'].forEach(id => $(id).addEventListener('input', tekenGroei));
  ['geheim', 'overstap', 'komst'].forEach(id => $(id).addEventListener('input', tekenSlot));

  kiesJaar(Number($('jaar').value));
  tekenGroei();
  tekenSlot();
  window.addEventListener('resize', () => { tekenTijdlijn(); tekenTafel(); tekenGroei(); });
})();
